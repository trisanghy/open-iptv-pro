param(
    [ValidateSet('electron', 'rust')]
    [string]$Edition = 'electron'
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

if (-not [Environment]::Is64BitOperatingSystem -or
    $env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or
    $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64') {
    throw 'Open IPTV Pro Windows Stable currently supports Windows x64 only.'
}

$repo = 'trisanghy/open-iptv-pro'
$headers = @{
    'User-Agent' = 'Open-IPTV-Pro-Stable-Installer'
    'Accept' = 'application/vnd.github+json'
    'Cache-Control' = 'no-cache'
}

$release = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers
if ($release.draft -or $release.prerelease -or $release.tag_name -notmatch '^v\d+\.\d+\.\d+$') {
    throw 'No published Stable Open IPTV Pro release is available.'
}

$product = 'Open IPTV Pro'
$executableNames = @('Open IPTV Pro.exe')
if ($Edition -eq 'rust') {
    $releases = Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases?per_page=100" -Headers $headers
    $release = @($releases | Where-Object {
        -not $_.draft -and -not $_.prerelease -and
        @($_.assets | Where-Object {
            $_.name -match '^OpenIPTVPro-RustLab-v\d+(\.\d+)+-Windows-Setup-x64\.exe$' -and $_.size -gt 0
        }).Count -gt 0
    } | Select-Object -First 1)
    if ($release.Count -ne 1) {
        throw 'No published Stable Rust Lab Windows installer is available.'
    }
    $product = 'Open IPTV Pro Rust Lab'
    $executableNames = @('open-iptv-pro-tauri.exe', 'Open IPTV Pro Rust Lab.exe')
}

$version = $release.tag_name.Substring(1)
if ($Edition -eq 'electron') {
    $assetName = "Open-IPTV-Pro-Setup-$version-x64.exe"
} else {
    $assetName = @($release.assets | Where-Object {
        $_.name -match '^OpenIPTVPro-RustLab-v\d+(\.\d+)+-Windows-Setup-x64\.exe$'
    } | Select-Object -First 1).name
}
$asset = @($release.assets | Where-Object {
    $_.name -eq $assetName -and $_.size -gt 0
})
if ($asset.Count -ne 1) {
    throw "Stable $Edition Windows installer is missing from $($release.tag_name)."
}
$asset = $asset[0]
if ($asset.digest -notmatch '^sha256:[a-fA-F0-9]{64}$') {
    throw 'Stable installer has no SHA-256 digest.'
}

$base = "https://github.com/$repo/releases/download/$($release.tag_name)"
$expectedUrl = "$base/$assetName"
if ($asset.browser_download_url -ne $expectedUrl) {
    throw 'Unexpected Stable installer URL.'
}
$sha = $asset.digest.Substring(7)

function Stop-RunningProduct([string[]]$names) {
    $running = @($names | ForEach-Object { Get-Process -Name $_ -ErrorAction SilentlyContinue })
    foreach ($process in $running) {
        if (-not $process.HasExited) {
            try { [void]$process.CloseMainWindow() } catch { }
        }
    }
    $deadline = (Get-Date).AddSeconds(15)
    do {
        $remaining = @($names | ForEach-Object { Get-Process -Name $_ -ErrorAction SilentlyContinue })
        if ($remaining.Count -eq 0) { return }
        Start-Sleep -Milliseconds 250
    } while ((Get-Date) -lt $deadline)
    foreach ($process in $remaining) {
        try { Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue } catch { }
    }
    Start-Sleep -Milliseconds 500
    if (@($names | ForEach-Object { Get-Process -Name $_ -ErrorAction SilentlyContinue }).Count -gt 0) {
        throw "$product could not be closed for the update."
    }
}
Stop-RunningProduct @($executableNames | ForEach-Object { [IO.Path]::GetFileNameWithoutExtension($_) })

$tmp = Join-Path ([IO.Path]::GetTempPath()) ('oip-install-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp -Force | Out-Null

try {
    $setup = Join-Path $tmp $assetName
    Write-Host "Downloading $($release.tag_name) / $Edition"
    Invoke-WebRequest -UseBasicParsing -Uri $asset.browser_download_url -OutFile $setup

    $actualSize = (Get-Item -LiteralPath $setup).Length
    $actualHash = (Get-FileHash -LiteralPath $setup -Algorithm SHA256).Hash
    if ($actualSize -ne [long]$asset.size -or $actualHash -ne $sha) {
        throw 'SHA-256 or size mismatch.'
    }

    $signature = Get-AuthenticodeSignature -FilePath $setup
    if ($signature.Status -notin @('Valid', 'NotSigned')) {
        throw "Installer signature validation failed: $($signature.Status)"
    }
    if ($signature.Status -eq 'NotSigned') {
        Write-Host 'SHA-256 verified. Installer is unsigned; Windows may show a security prompt.'
    }

    $process = Start-Process -FilePath $setup -Wait -PassThru
    if ($process.ExitCode -ne 0) {
        throw "Installer exited with code $($process.ExitCode)."
    }

    $roots = @($env:LOCALAPPDATA, $env:ProgramFiles, [Environment]::GetEnvironmentVariable('ProgramFiles(x86)')) |
        Where-Object { $_ }
    $directories = @()
    foreach ($root in $roots) {
        $directories += Join-Path $root $product
        $directories += Join-Path (Join-Path $root 'Programs') $product
    }

    foreach ($key in @(
        'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
        'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*'
    )) {
        foreach ($entry in @(Get-ItemProperty -Path $key -ErrorAction SilentlyContinue |
            Where-Object { $_.DisplayName -eq $product -and $_.InstallLocation })) {
            $directories += $entry.InstallLocation.Trim('"')
        }
    }

    $app = $null
    foreach ($directory in ($directories | Select-Object -Unique)) {
        foreach ($name in $executableNames) {
            $candidate = Join-Path $directory $name
            if (Test-Path -LiteralPath $candidate -PathType Leaf) {
                $app = (Get-Item -LiteralPath $candidate).FullName
                break
            }
        }
        if ($app) { break }
    }

    if (-not $app) {
        Write-Warning 'Installer completed. Application path was not found; open it from the Start menu.'
        return
    }

    $desktop = [Environment]::GetFolderPath('DesktopDirectory')
    if ($desktop -and (Test-Path -LiteralPath $desktop)) {
        $link = Join-Path $desktop "$product.lnk"
        $shell = New-Object -ComObject WScript.Shell
        $shortcut = $shell.CreateShortcut($link)
        if ((Test-Path -LiteralPath $link) -and $shortcut.TargetPath -ne $app) {
            Write-Warning "Existing shortcut preserved: $link"
        } else {
            $shortcut.TargetPath = $app
            $shortcut.WorkingDirectory = Split-Path -Parent $app
            $shortcut.IconLocation = "$app,0"
            $shortcut.Save()
        }
    }

    Write-Host "Installed $product : $app"
    if (-not (Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($app)) -ErrorAction SilentlyContinue)) {
        Start-Process -FilePath $app
    }
} finally {
    Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
