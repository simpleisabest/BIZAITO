[CmdletBinding(SupportsShouldProcess)] param([string]$ProjectPath='',[string]$TaskName='BIZAITO Database Backup',[string]$DailyAt='03:00')
$ErrorActionPreference='Stop'
if([string]::IsNullOrWhiteSpace($ProjectPath)){$ProjectPath=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path}
$script=Join-Path $ProjectPath 'scripts\database-safety\scheduled-backup.ps1'
if($WhatIfPreference){
  [ordered]@{taskName=$TaskName;schedule="Daily $DailyAt";script=$script;registered=$false;mode='WHATIF'}|ConvertTo-Json
  return
}
$action=New-ScheduledTaskAction -Execute (Get-Command powershell.exe).Source -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$script`"" -WorkingDirectory $ProjectPath
$trigger=New-ScheduledTaskTrigger -Daily -At $DailyAt
$settings=New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopIfGoingOnBatteries
if($PSCmdlet.ShouldProcess($TaskName,'Register Windows scheduled backup task')){Register-ScheduledTask -TaskName $TaskName -Action $action -Trigger $trigger -Settings $settings -Description 'BIZAITO verified remote schema and migration-history backup' -Force}
