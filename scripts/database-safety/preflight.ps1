[CmdletBinding()] param()
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
Invoke-BizaitoPreflight | ConvertTo-Json -Depth 10
