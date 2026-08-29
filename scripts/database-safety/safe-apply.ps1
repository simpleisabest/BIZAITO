[CmdletBinding()] param([Parameter(Mandatory)][string]$TargetMigration,[Parameter(Mandatory)][string]$ApprovalToken)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
$root=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$config=Get-Content -LiteralPath (Join-Path $root 'config\database-backup.json') -Raw | ConvertFrom-Json
$projectRef=Get-LinkedProjectRef
if($ApprovalToken -cne "APPLY:$TargetMigration`:$projectRef"){throw 'Explicit approval token is missing or invalid. APPLY IS BLOCKED.'}
$targetPath=Join-Path $root "supabase\migrations\$TargetMigration"
if(-not(Test-Path -LiteralPath $targetPath)-or $TargetMigration -notmatch '^\d{14}_[a-z0-9_]+\.sql$'){throw 'Target migration is missing or invalid.'}
$preflight=Invoke-BizaitoPreflight
$backup=New-BizaitoBackup -Tier pre-apply -Reason 'safe apply gate' -TargetMigration $TargetMigration -IncludeStorage
$verified=Test-BizaitoBackup -ManifestPath $backup.manifest
$manifest=Get-Content -LiteralPath $backup.manifest -Raw|ConvertFrom-Json
if(((Get-Date).ToUniversalTime()-[datetime]::Parse($manifest.verifiedAt).ToUniversalTime()).TotalMinutes -gt [double]$config.verifiedBackupMaxAgeMinutes){throw 'Verified backup is too old. APPLY IS BLOCKED.'}
$history=Get-MigrationHistorySnapshot
try{$parsed=$history.Output|ConvertFrom-Json}catch{throw 'Migration history is not machine-readable. APPLY IS BLOCKED.'}
$pending=@($parsed.migrations|Where-Object{-not[string]::IsNullOrWhiteSpace($_.local)-and[string]::IsNullOrWhiteSpace($_.remote)})
$targetVersion=$TargetMigration.Substring(0,14)
if([bool]$config.safeApply.requireSinglePendingMigration -and ($pending.Count -ne 1 -or $pending[0].local -ne $targetVersion)){throw "Remote history does not show exactly one pending target. APPLY IS BLOCKED. Pending: $($pending.Count)"}
$cli=Get-SupabaseCli
$dryRun=Invoke-SafeExternal -FilePath $cli -Arguments @('db','push','--linked','--dry-run')
if($dryRun.Output -notmatch [regex]::Escape($targetVersion)){throw 'Dry-run did not identify the approved target. APPLY IS BLOCKED.'}
# Sole mutation point; unreachable until all backup and approval gates pass.
$applyResult=Invoke-SafeExternal -FilePath $cli -Arguments @('db','push','--linked')
try{
  $postCheck=& (Join-Path $PSScriptRoot 'postcheck.ps1') -TargetMigration $TargetMigration|Out-String
}catch{
  throw "APPLY completed but POST-CHECK failed. Automatic rollback is forbidden; use the approved rollback proposal after review. $($_.Exception.Message)"
}
[ordered]@{ok=$true;targetMigration=$TargetMigration;backup=$backup;applyOutput=(Protect-LogText $applyResult.Output);postCheck=$postCheck.Trim()}|ConvertTo-Json -Depth 12
