[CmdletBinding()] param()
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
Get-BizaitoBackupStatus | ConvertTo-Json -Depth 10
