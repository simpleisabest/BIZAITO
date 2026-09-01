Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

function Get-BizaitoRoot { return (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path }

function Get-BizaitoConfig {
  $path = Join-Path (Get-BizaitoRoot) 'config\database-backup.json'
  if (-not (Test-Path -LiteralPath $path)) { throw "Backup config not found: $path" }
  return Get-Content -LiteralPath $path -Raw | ConvertFrom-Json
}

function Get-BizaitoBackupRoot {
  param($Config)
  $configured = [string]$Config.backupRoot
  if ([IO.Path]::IsPathRooted($configured)) { return [IO.Path]::GetFullPath($configured) }
  return [IO.Path]::GetFullPath((Join-Path (Get-BizaitoRoot) $configured))
}

function Initialize-BizaitoBackupDirectories {
  param([string]$BackupRoot)
  @(
    'database\schema\pre-apply','database\schema\manual','database\schema\daily','database\schema\weekly','database\schema\monthly',
    'database\storage\pre-apply','database\storage\manual','database\storage\daily','database\storage\weekly','database\storage\monthly',
    'database\data','migration-history','manifests','checksums','logs'
  ) |
    ForEach-Object { New-Item -ItemType Directory -Force -Path (Join-Path $BackupRoot $_) | Out-Null }
}

function Get-SupabaseCli {
  $local = Join-Path (Get-BizaitoRoot) 'node_modules\.bin\supabase.cmd'
  if (Test-Path -LiteralPath $local) { return $local }
  $command = Get-Command supabase -ErrorAction SilentlyContinue
  if ($null -eq $command) { throw 'Supabase CLI not found.' }
  return $command.Source
}

function Protect-LogText {
  param([AllowEmptyString()][string]$Text)
  if ($null -eq $Text) { return '' }
  $safe = $Text -replace '(?i)(postgres(?:ql)?://)[^\s]+', '$1[REDACTED]'
  return $safe -replace '(?i)((?:password|token|secret|service[_-]?role[_-]?key)\s*[=:]\s*)[^\s,;]+', '$1[REDACTED]'
}

function Invoke-SafeExternal {
  param([Parameter(Mandatory)][string]$FilePath,[Parameter(Mandatory)][string[]]$Arguments,[switch]$AllowFailure)
  $previousPreference = $ErrorActionPreference
  try {
    $ErrorActionPreference = 'Continue'
    $output = & $FilePath @Arguments 2>&1 | Out-String
    $exitCode = $LASTEXITCODE
  } finally {
    $ErrorActionPreference = $previousPreference
  }
  $safeOutput = Protect-LogText $output
  if ($exitCode -ne 0 -and -not $AllowFailure) { throw "Command failed ($exitCode): $FilePath $($Arguments -join ' ')`n$safeOutput" }
  return [pscustomobject]@{ ExitCode = $exitCode; Output = $safeOutput }
}

function Get-LinkedProjectRef {
  $path = Join-Path (Get-BizaitoRoot) 'supabase\.temp\project-ref'
  if (-not (Test-Path -LiteralPath $path)) { throw 'Supabase project is not linked: project-ref is missing.' }
  $ref = (Get-Content -LiteralPath $path -Raw).Trim()
  if ($ref -notmatch '^[a-z0-9]{20}$') { throw 'Linked project ref has an unexpected format.' }
  return $ref
}

function Get-GitMetadata {
  $root = Get-BizaitoRoot
  $branch = (& git -C $root branch --show-current 2>$null | Out-String).Trim()
  $commit = (& git -C $root rev-parse HEAD 2>$null | Out-String).Trim()
  $status = (& git -C $root status --short 2>$null | Out-String).TrimEnd()
  return [ordered]@{ branch=$branch; commit=$commit; dirty=(-not [string]::IsNullOrWhiteSpace($status)); status=$status }
}

function Assert-DockerReady {
  $result = Invoke-SafeExternal -FilePath 'docker' -Arguments @('version','--format','{{.Server.Version}}') -AllowFailure
  if ($result.ExitCode -ne 0 -or [string]::IsNullOrWhiteSpace($result.Output)) { throw 'Docker engine is not ready. Backup/apply is blocked.' }
  return $result.Output.Trim()
}

function Get-MigrationHistorySnapshot {
  $result = Invoke-SafeExternal -FilePath (Get-SupabaseCli) -Arguments @('migration','list','--linked','--output-format','json')
  $match = [regex]::Match($result.Output, '(?m)^\{"migrations":.*\}\s*$')
  if (-not $match.Success) { throw 'Remote migration history JSON payload was not found.' }
  try { $null = $match.Value | ConvertFrom-Json } catch { throw 'Remote migration history JSON is invalid.' }
  return [pscustomobject]@{ ExitCode = 0; Output = $match.Value.Trim() }
}

function Invoke-BizaitoPreflight {
  $config = Get-BizaitoConfig
  $projectRef = Get-LinkedProjectRef
  if ($projectRef -ne [string]$config.expectedProjectRef) { throw "Linked project mismatch. Expected $($config.expectedProjectRef), got $projectRef." }
  $dockerVersion = Assert-DockerReady
  $cliVersion = (Invoke-SafeExternal -FilePath (Get-SupabaseCli) -Arguments @('--version')).Output.Trim().Split([Environment]::NewLine)[0]
  $history = Get-MigrationHistorySnapshot
  if ($history.ExitCode -ne 0 -or [string]::IsNullOrWhiteSpace($history.Output)) { throw 'Remote migration history query failed.' }
  return [ordered]@{ ok=$true; checkedAt=(Get-Date).ToUniversalTime().ToString('o'); projectRef=$projectRef; environment=[string]$config.environment; dockerVersion=$dockerVersion; supabaseCliVersion=$cliVersion; git=(Get-GitMetadata); migrationHistory=$history.Output.Trim() }
}

function Get-FileEvidence {
  param([Parameter(Mandatory)][string]$Path,[int64]$MinimumBytes=1)
  if (-not (Test-Path -LiteralPath $Path)) { throw "Backup file missing: $Path" }
  $item = Get-Item -LiteralPath $Path
  if ($item.Length -lt $MinimumBytes) { throw "Backup file is too small: $Path ($($item.Length) bytes)" }
  $hash = Get-FileHash -LiteralPath $Path -Algorithm SHA256
  return [ordered]@{ file=$item.Name; path=$item.FullName; size=$item.Length; sha256=$hash.Hash }
}

function Save-JsonFile {
  param([Parameter(Mandatory)][string]$Path,[Parameter(Mandatory)]$Value)
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $Path) | Out-Null
  $Value | ConvertTo-Json -Depth 12 | Set-Content -LiteralPath $Path -Encoding UTF8
}

function Test-SchemaDumpContent {
  param([Parameter(Mandatory)][string]$Path,[Parameter(Mandatory)][string]$Schema)
  $content = Get-Content -LiteralPath $Path -Raw
  if ($content -notmatch 'SET statement_timeout') { throw "Not a recognizable PostgreSQL schema dump: $Path" }
  if ($content -notmatch [regex]::Escape($Schema)) { throw "$Schema schema marker is missing from dump." }
}

function Protect-BizaitoBackupDataFile {
  param([Parameter(Mandatory)][string]$Path)
  $result = Invoke-SafeExternal -FilePath 'cipher.exe' -Arguments @('/e','/a',$Path)
  if ($result.ExitCode -ne 0) { throw "EFS protection failed: $Path" }
  return $Path
}

function New-BizaitoBackup {
  param([ValidateSet('pre-apply','manual','daily','weekly','monthly')][string]$Tier='manual',[string]$Reason='manual backup',[string]$TargetMigration='',[switch]$IncludeStorage,[switch]$IncludeData)
  $config = Get-BizaitoConfig
  $preflight = Invoke-BizaitoPreflight
  $backupRoot = Get-BizaitoBackupRoot $config
  Initialize-BizaitoBackupDirectories $backupRoot
  $stamp = (Get-Date).ToUniversalTime().ToString('yyyyMMddTHHmmssZ')
  $backupId = "$stamp-$Tier"
  $schemaDirectory = Join-Path $backupRoot ("database\schema\$Tier\$backupId")
  $storageDirectory = Join-Path $backupRoot ("database\storage\$Tier\$backupId")
  $dataDirectory = Join-Path $backupRoot ("database\data\$Tier\$backupId")
  New-Item -ItemType Directory -Force -Path $schemaDirectory | Out-Null
  $historyPath = Join-Path $backupRoot "migration-history\$backupId.json"
  Set-Content -LiteralPath $historyPath -Value $preflight.migrationHistory -Encoding UTF8
  $historyEvidence = Get-FileEvidence -Path $historyPath -MinimumBytes 2
  $schemas = @($config.schemas | Where-Object { $_ -ne 'storage' })
  if ($schemas -notcontains 'public') { $schemas = @('public') + $schemas }
  if ($IncludeStorage -or $config.schemas -contains 'storage') { $schemas += 'storage' }
  if ($IncludeData) {
    if (-not [bool]$config.dataBackup.enabled) { throw 'Data backup is disabled by configuration.' }
    $schemas += 'auth'
    New-Item -ItemType Directory -Force -Path $dataDirectory | Out-Null
  }
  $files = @()
  try {
    foreach ($schema in ($schemas | Select-Object -Unique)) {
      if ($schema -eq 'storage') {
        New-Item -ItemType Directory -Force -Path $storageDirectory | Out-Null
        $dumpPath = Join-Path $storageDirectory 'storage-schema.sql'
      } else {
        $dumpPath = Join-Path $schemaDirectory "$schema-schema.sql"
      }
      Invoke-SafeExternal -FilePath (Get-SupabaseCli) -Arguments @('db','dump','--linked','--schema',$schema,'--file',$dumpPath) | Out-Null
      Test-SchemaDumpContent -Path $dumpPath -Schema $schema
      $files += Get-FileEvidence -Path $dumpPath -MinimumBytes ([int64]$config.minimumSchemaBytes)
    }
    if ($IncludeData) {
      foreach ($schema in @('public','auth')) {
        $dataPath = Join-Path $dataDirectory "$schema-data.sql"
        Invoke-SafeExternal -FilePath (Get-SupabaseCli) -Arguments @('db','dump','--linked','--schema',$schema,'--data-only','--file',$dataPath) | Out-Null
        $protectedPath = Protect-BizaitoBackupDataFile -Path $dataPath
        $evidence = Get-FileEvidence -Path $protectedPath -MinimumBytes 1
        $evidence['kind'] = 'encrypted-data'
        $evidence['schema'] = $schema
        $files += $evidence
      }
    }
    $files += $historyEvidence
    $checksumPath = Join-Path $backupRoot "checksums\$backupId.sha256.json"
    Save-JsonFile -Path $checksumPath -Value ([ordered]@{ backupId=$backupId; algorithm='SHA256'; generatedAt=(Get-Date).ToUniversalTime().ToString('o'); files=$files })
    $checksumEvidence = Get-FileEvidence -Path $checksumPath -MinimumBytes 2
    $manifest = [ordered]@{ version=2; backupId=$backupId; timestamp=$preflight.checkedAt; projectRef=$preflight.projectRef; environment=$preflight.environment; supabaseCliVersion=$preflight.supabaseCliVersion; gitBranch=$preflight.git.branch; gitCommit=$preflight.git.commit; gitDirty=$preflight.git.dirty; gitStatus=$preflight.git.status; backupType=$Tier; reason=$Reason; targetMigration=$TargetMigration; files=$files; migrationHistorySnapshot=$historyEvidence.path; containsData=[bool]$IncludeData; containsSensitiveAuthData=[bool]$IncludeData; dataEncryption=if($IncludeData){'windows-efs-current-user'}else{$null}; containsSecrets=$false; verificationStatus='VERIFIED'; verifiedAt=(Get-Date).ToUniversalTime().ToString('o') }
    $manifest['checksumFile'] = $checksumEvidence
    $manifestPath = Join-Path $backupRoot "manifests\$backupId.json"
    Save-JsonFile -Path $manifestPath -Value $manifest
    if ($Tier -eq 'pre-apply') { Copy-Item -LiteralPath $manifestPath -Destination (Join-Path $backupRoot 'manifests\latest-verified-pre-apply.json') -Force }
    return [ordered]@{ ok=$true; backupId=$backupId; schemaDirectory=$schemaDirectory; storageDirectory=if(Test-Path -LiteralPath $storageDirectory){$storageDirectory}else{$null}; manifest=$manifestPath; checksum=$checksumPath; files=$files }
  } catch {
    Save-JsonFile -Path (Join-Path $backupRoot "logs\$backupId-failed.json") -Value ([ordered]@{ backupId=$backupId; failedAt=(Get-Date).ToUniversalTime().ToString('o'); error=(Protect-LogText $_.Exception.Message); applyBlocked=$true })
    throw "Backup failed. APPLY IS BLOCKED. $($_.Exception.Message)"
  }
}

function Test-BizaitoBackup {
  param([string]$ManifestPath='')
  $config = Get-BizaitoConfig
  $backupRoot = Get-BizaitoBackupRoot $config
  if ([string]::IsNullOrWhiteSpace($ManifestPath)) { $ManifestPath = Join-Path $backupRoot 'manifests\latest-verified-pre-apply.json' }
  if (-not (Test-Path -LiteralPath $ManifestPath)) { throw "Manifest not found: $ManifestPath" }
  $manifest = Get-Content -LiteralPath $ManifestPath -Raw | ConvertFrom-Json
  if ($manifest.projectRef -ne [string]$config.expectedProjectRef -or $manifest.verificationStatus -ne 'VERIFIED') { throw 'Manifest identity or verification status is invalid.' }
  foreach ($file in $manifest.files) {
    $evidence = Get-FileEvidence -Path $file.path -MinimumBytes 1
    if ($evidence.size -ne [int64]$file.size -or $evidence.sha256 -ne [string]$file.sha256) { throw "Backup verification failed: $($file.path)" }
  }
  if ($null -eq $manifest.checksumFile) { throw 'Checksum file evidence is missing from manifest.' }
  $checksumEvidence = Get-FileEvidence -Path $manifest.checksumFile.path -MinimumBytes 2
  if ($checksumEvidence.size -ne [int64]$manifest.checksumFile.size -or $checksumEvidence.sha256 -ne [string]$manifest.checksumFile.sha256) { throw 'Checksum file verification failed.' }
  return [ordered]@{ ok=$true; backupId=$manifest.backupId; manifest=(Resolve-Path $ManifestPath).Path; verifiedAt=(Get-Date).ToUniversalTime().ToString('o') }
}

function Get-BizaitoBackupStatus {
  $config = Get-BizaitoConfig; $backupRoot = Get-BizaitoBackupRoot $config; Initialize-BizaitoBackupDirectories $backupRoot
  $manifests = @(Get-ChildItem -LiteralPath (Join-Path $backupRoot 'manifests') -Filter '*.json' -File | Where-Object Name -ne 'latest-verified-pre-apply.json' | Sort-Object LastWriteTime -Descending)
  $latestPreApply = Join-Path $backupRoot 'manifests\latest-verified-pre-apply.json'
  return [ordered]@{ backupRoot=$backupRoot; latestManifest=if($manifests.Count){$manifests[0].FullName}else{$null}; latestVerifiedPreApply=if(Test-Path -LiteralPath $latestPreApply){$latestPreApply}else{$null}; backupCount=$manifests.Count; rollbackProposals=@(Get-ChildItem -LiteralPath (Join-Path (Get-BizaitoRoot) 'supabase\proposals') -Filter '*.rollback.sql' -File -ErrorAction SilentlyContinue | Select-Object -ExpandProperty FullName) }
}

Export-ModuleMember -Function *-Bizaito*,Get-SupabaseCli,Get-LinkedProjectRef,Get-MigrationHistorySnapshot,Invoke-SafeExternal,Protect-LogText,Get-FileEvidence,Save-JsonFile
