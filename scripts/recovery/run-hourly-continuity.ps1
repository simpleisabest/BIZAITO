param(
  [string]$ProjectRoot = 'C:\CodexProjects\bizaito',
  [string]$ReadableRoot = 'C:\BIZAITO_BACKUP\readable',
  [string]$SecureBackupScript = 'C:\BIZAITO_BACKUP\scripts\backup-bizaito.ps1'
)

$ErrorActionPreference = 'Stop'
$node = (Get-Command node -ErrorAction Stop).Source
$snapshotScript = Join-Path $ProjectRoot 'scripts\recovery\readable-snapshot.mjs'

if (-not (Test-Path -LiteralPath $snapshotScript)) { throw "Readable snapshot script not found: $snapshotScript" }
if (-not (Test-Path -LiteralPath $SecureBackupScript)) { throw "Secure backup script not found: $SecureBackupScript" }

Push-Location $ProjectRoot
try {
  & $node $snapshotScript "--output=$ReadableRoot" '--tests=true'
  if ($LASTEXITCODE -ne 0) { throw 'Readable snapshot failed. Secure backup was not started and LATEST remains unchanged.' }

  & powershell.exe -NoProfile -ExecutionPolicy Bypass -File $SecureBackupScript
  if ($LASTEXITCODE -ne 0) { throw 'Secure backup failed. Readable snapshot remains available with separate backup status.' }
}
finally {
  Pop-Location
}
