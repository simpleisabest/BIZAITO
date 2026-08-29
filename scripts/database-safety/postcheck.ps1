[CmdletBinding()] param([Parameter(Mandatory)][string]$TargetMigration)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
$preflight=Invoke-BizaitoPreflight
$snapshot=New-BizaitoBackup -Tier manual -Reason 'post-apply validation snapshot' -TargetMigration $TargetMigration -IncludeStorage
[ordered]@{ok=$true;targetMigration=$TargetMigration;currentState=$preflight;postChangeSnapshot=$snapshot;authChecksRequired=@('signup/login','required/optional Consent','MY self-read/update','protected-field denial','avatar path','account deletion')}|ConvertTo-Json -Depth 12
