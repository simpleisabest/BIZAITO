[CmdletBinding(SupportsShouldProcess)] param([switch]$Execute)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'Bizaito.DatabaseSafety.psm1') -Force
$root=(Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
$config=Get-Content -LiteralPath (Join-Path $root 'config\database-backup.json') -Raw|ConvertFrom-Json
$backupRoot=[IO.Path]::GetFullPath((Join-Path $root ([string]$config.backupRoot))).TrimEnd('\')
$results=@()
foreach($tier in @('daily','weekly','monthly')){
  $tierPath=[IO.Path]::GetFullPath((Join-Path $backupRoot "database\schema\$tier"))
  if(-not $tierPath.StartsWith($backupRoot+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Unsafe retention path.'}
  $expired=@(Get-ChildItem -LiteralPath $tierPath -Directory -ErrorAction SilentlyContinue|Sort-Object Name -Descending|Select-Object -Skip ([int]$config.retention.$tier))
  foreach($directory in $expired){
    $backupId=$directory.Name
    $centralManifest=[IO.Path]::GetFullPath((Join-Path $backupRoot "manifests\$backupId.json"))
    try{Test-BizaitoBackup -ManifestPath $centralManifest|Out-Null;$manifestData=Get-Content -LiteralPath $centralManifest -Raw|ConvertFrom-Json;$valid=$true}catch{$valid=$false}
    if(-not $valid){$results+=[ordered]@{path=$directory.FullName;action='SKIP';reason='checksum verification failed'};continue}
    $historySnapshot=[IO.Path]::GetFullPath([string]$manifestData.migrationHistorySnapshot)
    $storageDirectory=[IO.Path]::GetFullPath((Join-Path $backupRoot "database\storage\$tier\$backupId"))
    $checksumFile=[IO.Path]::GetFullPath([string]$manifestData.checksumFile.path)
    foreach($candidate in @($centralManifest,$historySnapshot,$storageDirectory,$checksumFile)){if(-not $candidate.StartsWith($backupRoot+'\',[StringComparison]::OrdinalIgnoreCase)){throw 'Unsafe associated retention path.'}}
    if($Execute -and $PSCmdlet.ShouldProcess($directory.FullName,'Delete expired verified backup')){
      Remove-Item -LiteralPath $directory.FullName -Recurse -Force
      Remove-Item -LiteralPath $storageDirectory -Recurse -Force -ErrorAction SilentlyContinue
      Remove-Item -LiteralPath $centralManifest -Force -ErrorAction SilentlyContinue
      Remove-Item -LiteralPath $historySnapshot -Force -ErrorAction SilentlyContinue
      Remove-Item -LiteralPath $checksumFile -Force -ErrorAction SilentlyContinue
      $results+=[ordered]@{path=$directory.FullName;action='DELETED'}
    }else{$results+=[ordered]@{path=$directory.FullName;action='WOULD_DELETE'}}
  }
}
ConvertTo-Json -InputObject @($results) -Depth 6
