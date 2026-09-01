[CmdletBinding()] param([Parameter(Mandatory)][string]$TargetMigration,[Parameter(Mandatory)][string]$ApprovalToken,[switch]$CredentialPropagationTest)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
function Test-InteractiveSafeApplyPrompt {
  return [Environment]::UserInteractive -and -not [Console]::IsInputRedirected
}
function Read-TransientDbPassword {
  if(-not (Test-InteractiveSafeApplyPrompt)){throw 'SAFE_APPLY_RESULT: BLOCKER. REASON: SUPABASE_DB_PASSWORD unavailable in non-interactive environment.'}
  Write-Host 'Clean TEST database password required. Enter password securely:'
  return ,(Read-Host -AsSecureString)
}
function Write-CredentialTrace { param([string]$Name,[bool]$Value) Write-Host ("{0}: {1}" -f $Name, $(if($Value){'YES'}else{'NO'})) }
$root=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$config=Get-Content -LiteralPath (Join-Path $root 'config\database-backup.json') -Raw | ConvertFrom-Json
$transientPassword=$null
$transientBstr=[IntPtr]::Zero
$transientPasswordInjected=$false
if([string]::IsNullOrWhiteSpace($env:SUPABASE_DB_PASSWORD)){
  Write-CredentialTrace 'PROMPT_REACHED' $true
  $securePassword=Read-TransientDbPassword
  try {
    Write-CredentialTrace 'SECURESTRING_CREATED' ($null -ne $securePassword)
    $transientBstr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
    Write-CredentialTrace 'BSTR_CREATED' ($transientBstr -ne [IntPtr]::Zero)
    $transientPassword=[System.Net.NetworkCredential]::new('', $securePassword).Password
    Write-CredentialTrace 'PLAINTEXT_CONVERSION_SUCCEEDED' (-not [string]::IsNullOrWhiteSpace($transientPassword))
    if([string]::IsNullOrWhiteSpace($transientPassword)){throw 'SAFE_APPLY_RESULT: BLOCKER. REASON: SUPABASE_DB_PASSWORD unavailable.'}
    $env:SUPABASE_DB_PASSWORD=$transientPassword
    $transientPasswordInjected=$true
    Write-CredentialTrace 'PARENT_ENV_SET' $true
  } finally {
    if($transientBstr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($transientBstr);$transientBstr=[IntPtr]::Zero}
    $securePassword=$null
  }
}
try {
if($CredentialPropagationTest){
  $childPresent=& powershell -NoProfile -Command "if([string]::IsNullOrWhiteSpace(`$env:SUPABASE_DB_PASSWORD)){'NO'}else{'YES'}"
  Write-CredentialTrace 'CHILD_ENV_AVAILABLE' ($childPresent -eq 'YES')
  return
}
$projectRef=Get-LinkedProjectRef
if($ApprovalToken -cne "APPLY:$TargetMigration`:$projectRef"){throw 'Explicit approval token is missing or invalid. APPLY IS BLOCKED.'}
$targetPath=Join-Path $root "supabase\migrations\$TargetMigration"
if(-not(Test-Path -LiteralPath $targetPath)-or $TargetMigration -notmatch '^\d{14}_[a-z0-9_]+\.sql$'){throw 'Target migration is missing or invalid.'}
$targetSql=Get-Content -LiteralPath $targetPath -Raw
$targetGuard=[regex]::Match($targetSql,'(?m)^--\s*target-project-ref:\s*([a-z0-9]{20})\s*$')
if($targetSql -match '(?m)^--\s*target-project-ref:' -and -not $targetGuard.Success){throw 'Target project ref guard is malformed. APPLY IS BLOCKED.'}
if($targetGuard.Success -and $targetGuard.Groups[1].Value -cne $projectRef){throw 'Target project ref guard does not match the linked project. APPLY IS BLOCKED.'}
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
$applyResult=Invoke-SafeExternal -FilePath $cli -Arguments @('db','push','--linked','--yes')
try{
  $postCheck=& (Join-Path $PSScriptRoot 'postcheck.ps1') -TargetMigration $TargetMigration|Out-String
}catch{
  throw "APPLY completed but POST-CHECK failed. Automatic rollback is forbidden; use the approved rollback proposal after review. $($_.Exception.Message)"
}
[ordered]@{ok=$true;targetMigration=$TargetMigration;backup=$backup;applyOutput=(Protect-LogText $applyResult.Output);postCheck=$postCheck.Trim()}|ConvertTo-Json -Depth 12
} finally {
  if($transientPasswordInjected){Remove-Item Env:SUPABASE_DB_PASSWORD -ErrorAction SilentlyContinue}
  $transientPassword=$null
  Write-CredentialTrace 'CLEANUP_EXECUTED' $true
}
