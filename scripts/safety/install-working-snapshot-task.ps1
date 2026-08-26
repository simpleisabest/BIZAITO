param(
  [string]$ProjectPath = 'C:\CodexProjects\bizaito',
  [string]$NodePath = 'node'
)

$ErrorActionPreference = 'Stop'
$taskName = 'BIZAITO Working Snapshot'
$script = Join-Path $ProjectPath 'scripts\safety\safety.mjs'
$action = New-ScheduledTaskAction -Execute $NodePath -Argument "`"$script`" backup:snapshot" -WorkingDirectory $ProjectPath
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Hours 1)
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Description 'BIZAITO hourly non-secret working snapshot' -Force
Write-Output "Installed: $taskName"
