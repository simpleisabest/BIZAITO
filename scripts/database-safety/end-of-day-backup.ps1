[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force

$backup = New-BizaitoBackup `
  -Tier 'daily' `
  -Reason 'end-of-day' `
  -IncludeStorage

$verification = Test-BizaitoBackup -ManifestPath $backup.manifest
$manifest = Get-Content -LiteralPath $backup.manifest -Raw | ConvertFrom-Json

if (-not $backup.ok -or -not $verification.ok -or $manifest.verificationStatus -ne 'VERIFIED') {
  throw 'End-of-day backup or checksum verification failed. The backup is not successful.'
}

[ordered]@{
  ok = $true
  backupType = 'daily'
  reason = 'end-of-day'
  backupId = $backup.backupId
  timestamp = $manifest.timestamp
  backupRoot = (Split-Path -Parent (Split-Path -Parent $backup.manifest))
  schemaDirectory = $backup.schemaDirectory
  storageDirectory = $backup.storageDirectory
  migrationHistory = $manifest.migrationHistorySnapshot
  manifest = $backup.manifest
  checksum = $backup.checksum
  gitBranch = $manifest.gitBranch
  gitCommit = $manifest.gitCommit
  gitDirty = $manifest.gitDirty
  verificationStatus = $manifest.verificationStatus
  checksumVerification = 'PASS'
} | ConvertTo-Json -Depth 10
