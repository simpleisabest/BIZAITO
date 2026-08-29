[CmdletBinding()] param([string]$ManifestPath='')
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
Test-BizaitoBackup -ManifestPath $ManifestPath | ConvertTo-Json -Depth 10
