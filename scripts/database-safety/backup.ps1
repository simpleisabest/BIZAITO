[CmdletBinding()] param([ValidateSet('pre-apply','manual','daily','weekly','monthly')][string]$Tier='manual',[string]$Reason='manual backup',[string]$TargetMigration='',[switch]$IncludeStorage)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
New-BizaitoBackup -Tier $Tier -Reason $Reason -TargetMigration $TargetMigration -IncludeStorage:$IncludeStorage | ConvertTo-Json -Depth 10
