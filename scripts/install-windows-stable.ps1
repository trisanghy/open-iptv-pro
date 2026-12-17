param([ValidateSet('electron','rust')][string]$Edition='electron')
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
if(-not [Environment]::Is64BitOperatingSystem -or $env:PROCESSOR_ARCHITECTURE -eq 'ARM64' -or $env:PROCESSOR_ARCHITEW6432 -eq 'ARM64'){throw 'Windows x64 required.'}
$repo='trisanghy/open-iptv-pro'
$headers=@{'User-Agent'='Open-IPTV-Pro-Installer';'Cache-Control'='no-cache'}
$r=Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases/latest" -Headers $headers
if($r.draft -or $r.prerelease -or $r.tag_name -notmatch '^v\d+\.\d+\.\d+$'){throw 'No verified Stable release.'}
if($Edition -eq 'rust'){
 $releases=Invoke-RestMethod -Uri "https://api.github.com/repos/$repo/releases?per_page=100" -Headers $headers
 $r=$releases | Where-Object {-not $_.draft -and -not $_.prerelease -and $_.tag_name -match '^v\d+\.\d+\.\d+@($r.assets | Where-Object {$_.name -match '^OpenIPTVPro-RustLab-v\d+(\.\d+)+-Windows-Setup-x64\.exe$' -and $_.size -gt 0})
 $product='Open IPTV Pro Rust Lab'
 $exes=@('open-iptv-pro-tauri.exe','Open IPTV Pro Rust Lab.exe')
}else{
 $name='Open-IPTV-Pro-Setup-'+$r.tag_name.Substring(1)+'-x64.exe'
 $assets=@($r.assets | Where-Object {$_.name -eq $name -and $_.size -gt 0})
 $product='Open IPTV Pro'
 $exes=@('Open IPTV Pro.exe')
}
if($assets.Count -ne 1){throw 'No unique Stable installer for this edition. See GitHub Releases Latest.'}
$a=$assets[0]
if($a.digest -notmatch '^sha256:[a-fA-F0-9]{64}$'){throw 'Missing SHA-256 digest.'}
$sha=$a.digest.Substring(7)
$prefix="https://github.com/$repo/releases/download/$($r.tag_name)/"
if($a.browser_download_url -ne ($prefix+$a.name)){throw 'Unexpected asset URL.'}
foreach($exe in $exes){if(Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($exe)) -ErrorAction SilentlyContinue){throw "Quit $product before updating."}}
$tmp=Join-Path ([IO.Path]::GetTempPath()) ('oip-install-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
 $setup=Join-Path $tmp $a.name
 Write-Host "Downloading $($r.tag_name) / $Edition"
 Invoke-WebRequest -UseBasicParsing -Uri $a.browser_download_url -OutFile $setup
 if((Get-Item -LiteralPath $setup).Length -ne [long]$a.size -or (Get-FileHash -LiteralPath $setup -Algorithm SHA256).Hash -ne $sha){throw 'SHA-256 or size mismatch.'}
 $sig=Get-AuthenticodeSignature -FilePath $setup
 if($sig.Status -notin @('Valid','NotSigned')){throw "Installer signature validation failed: $($sig.Status)"}
 if($sig.Status -eq 'NotSigned'){Write-Host 'SHA-256 verified. Installer is unsigned; Windows security prompts may require confirmation.'}
 $p=Start-Process -FilePath $setup -Wait -PassThru
 if($p.ExitCode -ne 0){throw "Installer exited with code $($p.ExitCode)."}
 $dirs=@()
 foreach($root in @($env:LOCALAPPDATA,$env:ProgramFiles,[Environment]::GetEnvironmentVariable('ProgramFiles(x86)'))){
  if($root){$dirs+=Join-Path $root $product;$dirs+=Join-Path (Join-Path $root 'Programs') $product}
 }
 $keys=@('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*')
 foreach($key in $keys){
  foreach($entry in @(Get-ItemProperty -Path $key -ErrorAction SilentlyContinue | Where-Object {$_.DisplayName -eq $product -and $_.InstallLocation})){
   $dirs+=$entry.InstallLocation.Trim('"')
  }
 }
 $app=$null
 foreach($dir in ($dirs | Select-Object -Unique)){
  foreach($exe in $exes){
   $candidate=Join-Path $dir $exe
   if(Test-Path -LiteralPath $candidate -PathType Leaf){$app=(Get-Item -LiteralPath $candidate).FullName;break}
  }
  if($app){break}
 }
 if(-not $app){Write-Warning 'Installer completed. Application path not found; use the Start menu to open it.';return}
 $desktop=[Environment]::GetFolderPath('DesktopDirectory')
 if($desktop -and (Test-Path -LiteralPath $desktop)){
  $link=Join-Path $desktop ($product+'.lnk')
  $shell=New-Object -ComObject WScript.Shell
  $shortcut=$shell.CreateShortcut($link)
  if((Test-Path -LiteralPath $link) -and $shortcut.TargetPath -ne $app){Write-Warning "Existing shortcut preserved: $link"}
  else{$shortcut.TargetPath=$app;$shortcut.WorkingDirectory=Split-Path -Parent $app;$shortcut.IconLocation="$app,0";$shortcut.Save()}
 }
 Write-Host "Installed $product : $app"
 if(-not (Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($app)) -ErrorAction SilentlyContinue)){Start-Process -FilePath $app}
}finally{Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue}
 -and @($_.assets | Where-Object {$_.name -match '^OpenIPTVPro-RustLab-v\d+(\.\d+)+-Windows-Setup-x64\.exe@($r.assets | Where-Object {$_.name -match '^OpenIPTVPro-RustLab-v\d+(\.\d+)+-Windows-Setup-x64\.exe$' -and $_.size -gt 0})
 $product='Open IPTV Pro Rust Lab'
 $exes=@('open-iptv-pro-tauri.exe','Open IPTV Pro Rust Lab.exe')
}else{
 $name='Open-IPTV-Pro-Setup-'+$r.tag_name.Substring(1)+'-x64.exe'
 $assets=@($r.assets | Where-Object {$_.name -eq $name -and $_.size -gt 0})
 $product='Open IPTV Pro'
 $exes=@('Open IPTV Pro.exe')
}
if($assets.Count -ne 1){throw 'No unique Stable installer for this edition. See GitHub Releases Latest.'}
$a=$assets[0]
if($a.digest -notmatch '^sha256:[a-fA-F0-9]{64}$'){throw 'Missing SHA-256 digest.'}
$sha=$a.digest.Substring(7)
$prefix="https://github.com/$repo/releases/download/$($r.tag_name)/"
if($a.browser_download_url -ne ($prefix+$a.name)){throw 'Unexpected asset URL.'}
foreach($exe in $exes){if(Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($exe)) -ErrorAction SilentlyContinue){throw "Quit $product before updating."}}
$tmp=Join-Path ([IO.Path]::GetTempPath()) ('oip-install-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
 $setup=Join-Path $tmp $a.name
 Write-Host "Downloading $($r.tag_name) / $Edition"
 Invoke-WebRequest -UseBasicParsing -Uri $a.browser_download_url -OutFile $setup
 if((Get-Item -LiteralPath $setup).Length -ne [long]$a.size -or (Get-FileHash -LiteralPath $setup -Algorithm SHA256).Hash -ne $sha){throw 'SHA-256 or size mismatch.'}
 $sig=Get-AuthenticodeSignature -FilePath $setup
 if($sig.Status -notin @('Valid','NotSigned')){throw "Installer signature validation failed: $($sig.Status)"}
 if($sig.Status -eq 'NotSigned'){Write-Host 'SHA-256 verified. Installer is unsigned; Windows security prompts may require confirmation.'}
 $p=Start-Process -FilePath $setup -Wait -PassThru
 if($p.ExitCode -ne 0){throw "Installer exited with code $($p.ExitCode)."}
 $dirs=@()
 foreach($root in @($env:LOCALAPPDATA,$env:ProgramFiles,[Environment]::GetEnvironmentVariable('ProgramFiles(x86)'))){
  if($root){$dirs+=Join-Path $root $product;$dirs+=Join-Path (Join-Path $root 'Programs') $product}
 }
 $keys=@('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*')
 foreach($key in $keys){
  foreach($entry in @(Get-ItemProperty -Path $key -ErrorAction SilentlyContinue | Where-Object {$_.DisplayName -eq $product -and $_.InstallLocation})){
   $dirs+=$entry.InstallLocation.Trim('"')
  }
 }
 $app=$null
 foreach($dir in ($dirs | Select-Object -Unique)){
  foreach($exe in $exes){
   $candidate=Join-Path $dir $exe
   if(Test-Path -LiteralPath $candidate -PathType Leaf){$app=(Get-Item -LiteralPath $candidate).FullName;break}
  }
  if($app){break}
 }
 if(-not $app){Write-Warning 'Installer completed. Application path not found; use the Start menu to open it.';return}
 $desktop=[Environment]::GetFolderPath('DesktopDirectory')
 if($desktop -and (Test-Path -LiteralPath $desktop)){
  $link=Join-Path $desktop ($product+'.lnk')
  $shell=New-Object -ComObject WScript.Shell
  $shortcut=$shell.CreateShortcut($link)
  if((Test-Path -LiteralPath $link) -and $shortcut.TargetPath -ne $app){Write-Warning "Existing shortcut preserved: $link"}
  else{$shortcut.TargetPath=$app;$shortcut.WorkingDirectory=Split-Path -Parent $app;$shortcut.IconLocation="$app,0";$shortcut.Save()}
 }
 Write-Host "Installed $product : $app"
 if(-not (Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($app)) -ErrorAction SilentlyContinue)){Start-Process -FilePath $app}
}finally{Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue}
 -and $_.size -gt 0}).Count -gt 0} | Select-Object -First 1
 if(-not $r){throw 'No published compatible Rust package; see branch CI separately.'}
 $assets=@($r.assets | Where-Object {$_.name -match '^OpenIPTVPro-RustLab-v\d+(\.\d+)+-Windows-Setup-x64\.exe$' -and $_.size -gt 0})
 $product='Open IPTV Pro Rust Lab'
 $exes=@('open-iptv-pro-tauri.exe','Open IPTV Pro Rust Lab.exe')
}else{
 $name='Open-IPTV-Pro-Setup-'+$r.tag_name.Substring(1)+'-x64.exe'
 $assets=@($r.assets | Where-Object {$_.name -eq $name -and $_.size -gt 0})
 $product='Open IPTV Pro'
 $exes=@('Open IPTV Pro.exe')
}
if($assets.Count -ne 1){throw 'No unique Stable installer for this edition. See GitHub Releases Latest.'}
$a=$assets[0]
if($a.digest -notmatch '^sha256:[a-fA-F0-9]{64}$'){throw 'Missing SHA-256 digest.'}
$sha=$a.digest.Substring(7)
$prefix="https://github.com/$repo/releases/download/$($r.tag_name)/"
if($a.browser_download_url -ne ($prefix+$a.name)){throw 'Unexpected asset URL.'}
foreach($exe in $exes){if(Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($exe)) -ErrorAction SilentlyContinue){throw "Quit $product before updating."}}
$tmp=Join-Path ([IO.Path]::GetTempPath()) ('oip-install-'+[guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $tmp | Out-Null
try {
 $setup=Join-Path $tmp $a.name
 Write-Host "Downloading $($r.tag_name) / $Edition"
 Invoke-WebRequest -UseBasicParsing -Uri $a.browser_download_url -OutFile $setup
 if((Get-Item -LiteralPath $setup).Length -ne [long]$a.size -or (Get-FileHash -LiteralPath $setup -Algorithm SHA256).Hash -ne $sha){throw 'SHA-256 or size mismatch.'}
 $sig=Get-AuthenticodeSignature -FilePath $setup
 if($sig.Status -notin @('Valid','NotSigned')){throw "Installer signature validation failed: $($sig.Status)"}
 if($sig.Status -eq 'NotSigned'){Write-Host 'SHA-256 verified. Installer is unsigned; Windows security prompts may require confirmation.'}
 $p=Start-Process -FilePath $setup -Wait -PassThru
 if($p.ExitCode -ne 0){throw "Installer exited with code $($p.ExitCode)."}
 $dirs=@()
 foreach($root in @($env:LOCALAPPDATA,$env:ProgramFiles,[Environment]::GetEnvironmentVariable('ProgramFiles(x86)'))){
  if($root){$dirs+=Join-Path $root $product;$dirs+=Join-Path (Join-Path $root 'Programs') $product}
 }
 $keys=@('HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*','HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*')
 foreach($key in $keys){
  foreach($entry in @(Get-ItemProperty -Path $key -ErrorAction SilentlyContinue | Where-Object {$_.DisplayName -eq $product -and $_.InstallLocation})){
   $dirs+=$entry.InstallLocation.Trim('"')
  }
 }
 $app=$null
 foreach($dir in ($dirs | Select-Object -Unique)){
  foreach($exe in $exes){
   $candidate=Join-Path $dir $exe
   if(Test-Path -LiteralPath $candidate -PathType Leaf){$app=(Get-Item -LiteralPath $candidate).FullName;break}
  }
  if($app){break}
 }
 if(-not $app){Write-Warning 'Installer completed. Application path not found; use the Start menu to open it.';return}
 $desktop=[Environment]::GetFolderPath('DesktopDirectory')
 if($desktop -and (Test-Path -LiteralPath $desktop)){
  $link=Join-Path $desktop ($product+'.lnk')
  $shell=New-Object -ComObject WScript.Shell
  $shortcut=$shell.CreateShortcut($link)
  if((Test-Path -LiteralPath $link) -and $shortcut.TargetPath -ne $app){Write-Warning "Existing shortcut preserved: $link"}
  else{$shortcut.TargetPath=$app;$shortcut.WorkingDirectory=Split-Path -Parent $app;$shortcut.IconLocation="$app,0";$shortcut.Save()}
 }
 Write-Host "Installed $product : $app"
 if(-not (Get-Process -Name ([IO.Path]::GetFileNameWithoutExtension($app)) -ErrorAction SilentlyContinue)){Start-Process -FilePath $app}
}finally{Remove-Item -LiteralPath $tmp -Recurse -Force -ErrorAction SilentlyContinue}
