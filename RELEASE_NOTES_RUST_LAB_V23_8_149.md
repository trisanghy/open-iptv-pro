# Rust Lab v23.8.149
Fix macOS / Windows screen sleep during TV playback.
Native macOS: caffeinate display and idle-sleep assertion while media is active.
Native Windows: SetThreadExecutionState held on one dedicated thread and released on Stop/Quit.
Tauri JavaScript preload now exposes powerPlayback IPC (the previous Rust native support was not reachable from the renderer).
Video events and periodic state check ensure playback activates the guard and pause/end/exit releases it.
Manual screen lock or closing laptop lid is not overridden. Stable/main unaffected.
