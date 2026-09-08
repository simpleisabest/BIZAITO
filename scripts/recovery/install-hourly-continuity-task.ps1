param(
  [string]$TaskName = 'BIZAITO Daily Encrypted Backup',
  [string]$ProjectRoot = 'C:\CodexProjects\bizaito'
)

$ErrorActionPreference = 'Stop'
$wrapper = Join-Path $ProjectRoot 'scripts\recovery\run-hourly-continuity.ps1'
$existing = Get-ScheduledTask -TaskName $TaskName -ErrorAction Stop
$existingInfo = Get-ScheduledTaskInfo -TaskName $TaskName

if (-not (Test-Path -LiteralPath $wrapper)) { throw "Continuity wrapper not found: $wrapper" }
if ($existing.TaskName -ne $TaskName) { throw 'Existing task identity mismatch.' }

$backup = [ordered]@{
  capturedAt = (Get-Date).ToString('o')
  taskName = $existing.TaskName
  taskPath = $existing.TaskPath
  action = @($existing.Actions | ForEach-Object { @{ execute = $_.Execute; arguments = $_.Arguments; workingDirectory = $_.WorkingDirectory } })
  triggers = @($existing.Triggers | ForEach-Object { @{ startBoundary = $_.StartBoundary; enabled = $_.Enabled; repetitionInterval = $_.Repetition.Interval; repetitionDuration = $_.Repetition.Duration } })
  lastRunTime = $existingInfo.LastRunTime.ToString('o')
  nextRunTime = $existingInfo.NextRunTime.ToString('o')
  lastTaskResult = $existingInfo.LastTaskResult
}

$evidenceRoot = 'C:\BIZAITO_BACKUP\scheduler-history'
New-Item -ItemType Directory -Force -Path $evidenceRoot | Out-Null
$evidencePath = Join-Path $evidenceRoot ("{0}-before-continuity.json" -f (Get-Date -Format 'yyyyMMdd-HHmmss'))
$backup | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath $evidencePath -Encoding UTF8

$powerShell = "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe"
$action = New-ScheduledTaskAction -Execute $powerShell -Argument "-NoProfile -ExecutionPolicy Bypass -File `"$wrapper`""
Set-ScheduledTask -TaskName $TaskName -Action $action | Out-Null

Write-Output "Updated existing task only: $TaskName"
Write-Output "Previous configuration: $evidencePath"
Write-Output 'Trigger was preserved; no duplicate task was created.'
