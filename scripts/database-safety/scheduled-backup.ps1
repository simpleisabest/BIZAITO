[CmdletBinding()] param()
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
$now=Get-Date;$results=@();$results+=New-BizaitoBackup -Tier daily -Reason 'scheduled daily backup' -IncludeStorage
if($now.DayOfWeek -eq [DayOfWeek]::Sunday){$results+=New-BizaitoBackup -Tier weekly -Reason 'scheduled weekly backup' -IncludeStorage}
if($now.Day -eq 1){$results+=New-BizaitoBackup -Tier monthly -Reason 'scheduled monthly backup' -IncludeStorage}
& (Join-Path $PSScriptRoot 'retention.ps1') -Execute
$results|ConvertTo-Json -Depth 10
