# Registers (or removes, with -Uninstall) a Startup-folder shortcut that
# starts this app at login. Not using Electron's app.setLoginItemSettings()
# here: that API assumes a packaged, signed .exe (Phase 5, not done yet) —
# for an unpackaged dev app it's unreliable. A shortcut pointed straight at
# this project's own electron.exe works today, from source, no packaging
# required, and launches with no visible console window (electron.exe is a
# GUI subsystem executable).

param(
  [switch]$Uninstall
)

$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ElectronExe = Join-Path $ProjectRoot "node_modules\electron\dist\electron.exe"
$StartupDir = [Environment]::GetFolderPath('Startup')
$ShortcutPath = Join-Path $StartupDir "Water Reminder.lnk"

if ($Uninstall) {
  if (Test-Path $ShortcutPath) {
    Remove-Item $ShortcutPath
    Write-Host "Removed $ShortcutPath — the app will no longer auto-start at login."
  } else {
    Write-Host "Nothing to remove — no autostart shortcut was found."
  }
  exit 0
}

if (-not (Test-Path $ElectronExe)) {
  Write-Host "Error: Electron binary not found at:"
  Write-Host "  $ElectronExe"
  Write-Host "Run 'npm install' in $ProjectRoot first (see README.md)."
  exit 1
}

$WScriptShell = New-Object -ComObject WScript.Shell
$Shortcut = $WScriptShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $ElectronExe
$Shortcut.Arguments = "`"$ProjectRoot`""
$Shortcut.WorkingDirectory = $ProjectRoot
$Shortcut.Save()

Write-Host "Created $ShortcutPath"
Write-Host "The app will now start automatically at every login."
