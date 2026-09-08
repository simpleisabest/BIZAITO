param(
  [string]$ProjectRoot = 'C:\CodexProjects\bizaito',
  [string]$TaskName = 'BIZAITO_HOURLY_EXTERNAL_DUAL_BACKUP'
)

$ErrorActionPreference = 'Stop'
$scriptPath = Join-Path $ProjectRoot 'scripts\recovery\external-dual-backup.ps1'
if (-not (Test-Path -LiteralPath $scriptPath)) { throw 'BACKUP_SCRIPT_NOT_FOUND' }
if (Get-ScheduledTask -TaskName $TaskName -ErrorAction SilentlyContinue) { throw 'TASK_ALREADY_EXISTS' }

$powerShell = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$arguments = '-NoProfile -ExecutionPolicy Bypass -File "{0}" -ProjectRoot "{1}"' -f $scriptPath, $ProjectRoot
$action = New-ScheduledTaskAction -Execute $powerShell -Argument $arguments -WorkingDirectory $ProjectRoot
$start = (Get-Date).Date.AddHours((Get-Date).Hour + 1)
$trigger = New-ScheduledTaskTrigger -Once -At $start -RepetitionInterval (New-TimeSpan -Hours 1) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -MultipleInstances IgnoreNew -ExecutionTimeLimit (New-TimeSpan -Minutes 20)
$userId = '{0}\{1}' -f $env:USERDOMAIN, $env:USERNAME
$principal = New-ScheduledTaskPrincipal -UserId $userId -LogonType Interactive -RunLevel Highest
Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Principal $principal -Description 'Hourly verified BIZAITO recovery-core backup to USB volumes BIZAITO_A and BIZAITO_B.' | Out-Null
Get-ScheduledTask -TaskName $TaskName | Select-Object TaskName,State,Author,Description
Get-ScheduledTaskInfo -TaskName $TaskName | Select-Object LastRunTime,NextRunTime,LastTaskResult
