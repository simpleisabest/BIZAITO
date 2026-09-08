param(
  [string]$ProjectRoot = 'C:\CodexProjects\bizaito',
  [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$TaskName = 'BIZAITO_HOURLY_EXTERNAL_DUAL_BACKUP'
$LocalBackupRoot = 'C:\BIZAITO_BACKUP'
$LogPath = Join-Path $LocalBackupRoot 'logs\external-backup.log'
$ConfigPath = Join-Path $ProjectRoot 'scripts\recovery\external-dual-backup-targets.json'
$StartedAt = Get-Date

function Write-BackupLog([string]$Message) {
  $logDirectory = Split-Path -Parent $LogPath
  if (-not (Test-Path -LiteralPath $logDirectory)) {
    New-Item -ItemType Directory -Path $logDirectory -Force | Out-Null
  }
  $safe = $Message -replace '[\r\n]+', ' '
  Add-Content -LiteralPath $LogPath -Encoding UTF8 -Value ('{0} {1}' -f (Get-Date -Format 'o'), $safe)
}

function Get-TargetVolume($Expected) {
  $volumes = @(Get-Volume | Where-Object { $_.FileSystemLabel -eq $Expected.volumeLabel -and $_.DriveLetter })
  if ($volumes.Count -ne 1) { throw ('TARGET_LABEL_COUNT_{0}_{1}' -f $Expected.name, $volumes.Count) }
  $volume = $volumes[0]
  $partition = Get-Partition -DriveLetter $volume.DriveLetter
  $disk = Get-Disk -Number $partition.DiskNumber
  $serial = ([string]$disk.SerialNumber).Trim()
  $uniqueId = ([string]$disk.UniqueId).Trim()
  $identityHashAlgorithm = [Security.Cryptography.SHA256]::Create()
  try {
    $uniqueIdHash = ([BitConverter]::ToString($identityHashAlgorithm.ComputeHash([Text.Encoding]::UTF8.GetBytes($uniqueId)))).Replace('-', '').ToLowerInvariant()
  } finally {
    $identityHashAlgorithm.Dispose()
  }
  if ($serial -ne ([string]$Expected.diskSerialNumber).Trim()) { throw ('TARGET_SERIAL_MISMATCH_{0}' -f $Expected.name) }
  if ($uniqueIdHash -ne ([string]$Expected.diskUniqueIdSha256).Trim()) { throw ('TARGET_DISK_ID_MISMATCH_{0}' -f $Expected.name) }
  if ($disk.BusType -ne 'USB') { throw ('TARGET_NOT_USB_{0}' -f $Expected.name) }
  return [pscustomobject]@{
    Name = $Expected.name
    Label = $volume.FileSystemLabel
    Drive = ('{0}:' -f $volume.DriveLetter)
    FileSystem = $volume.FileSystem
    Size = [int64]$volume.Size
    Free = [int64]$volume.SizeRemaining
    DiskNumber = $disk.Number
    DiskSerialNumber = $serial
    DiskUniqueIdSha256 = $uniqueIdHash
  }
}

function Test-ForbiddenRelativePath([string]$RelativePath) {
  $normalized = $RelativePath.Replace('\', '/')
  if ($normalized -match '(^|/)(node_modules|\.next|\.git|cache|caches|temp|tmp|artifacts|System Volume Information)(/|$)') { return $true }
  if ($normalized -match '^docs/reports/screenshots(/|$)') { return $true }
  if ($normalized -match '^supabase/\.temp(/|$)') { return $true }
  if ([IO.Path]::GetFileName($normalized) -match '^\.env($|\.)') { return $true }
  if ($normalized -match '\.(pem|key|p12|pfx)$') { return $true }
  if ($normalized -match '(^|/)(credentials?|secrets?)(\.|/|$)') { return $true }
  return $false
}

function Get-SourceFiles {
  $roots = @(
    '.project-memory', 'docs\project-reference', 'docs\reports', 'scripts', 'src',
    'supabase\migrations', 'supabase\proposals', 'public'
  )
  $rootFiles = @(
    'package.json', 'pnpm-lock.yaml', 'tsconfig.json', 'next.config.ts',
    'eslint.config.mjs', 'postcss.config.mjs', 'AGENTS.md', '.gitignore'
  )
  $files = New-Object System.Collections.Generic.List[System.IO.FileInfo]
  foreach ($relativeRoot in $roots) {
    $absoluteRoot = Join-Path $ProjectRoot $relativeRoot
    if (Test-Path -LiteralPath $absoluteRoot) {
      foreach ($file in Get-ChildItem -LiteralPath $absoluteRoot -File -Recurse -Force) {
        $relative = $file.FullName.Substring($ProjectRoot.Length).TrimStart('\')
        if (-not (Test-ForbiddenRelativePath $relative)) { $files.Add($file) }
      }
    }
  }
  foreach ($relativeFile in $rootFiles) {
    $absoluteFile = Join-Path $ProjectRoot $relativeFile
    if (Test-Path -LiteralPath $absoluteFile) { $files.Add((Get-Item -LiteralPath $absoluteFile)) }
  }
  return @($files | Sort-Object FullName -Unique)
}

function Get-Sha256([string]$Path) {
  $stream = [IO.File]::OpenRead($Path)
  $algorithm = [Security.Cryptography.SHA256]::Create()
  try {
    return ([BitConverter]::ToString($algorithm.ComputeHash($stream))).Replace('-', '').ToLowerInvariant()
  } finally {
    $algorithm.Dispose()
    $stream.Dispose()
  }
}

function Test-StagedSecrets([string]$Root) {
  $patterns = @(
    '-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
    '\b(?:sk|pk)_(?:live|test)_[A-Za-z0-9]{16,}',
    '\bage-secret-key-[A-Za-z0-9]+'
  )
  $textExtensions = @('.js', '.jsx', '.mjs', '.cjs', '.ts', '.tsx', '.json', '.md', '.txt', '.sql', '.ps1', '.css', '.html', '.yaml', '.yml', '.toml')
  $files = Get-ChildItem -LiteralPath $Root -File -Recurse -Force | Where-Object {
    $relative = $_.FullName.Substring($Root.Length).TrimStart('\').Replace('\', '/')
    $_.Extension.ToLowerInvariant() -in $textExtensions -and $relative -notin @(
      'SOURCE/scripts/recovery/external-dual-backup.ps1',
      'SOURCE/scripts/recovery/readable-snapshot.mjs',
      'SOURCE/scripts/test-external-dual-backup.mjs'
    )
  }
  foreach ($pattern in $patterns) {
    $matches = @($files | Select-String -Pattern $pattern -List)
    if ($matches.Count -gt 0) {
      $relativeMatches = @($matches | ForEach-Object { $_.Path.Substring($Root.Length).TrimStart('\').Replace('\', '/') })
      throw ('STAGED_SECRET_SCAN_FAILED files={0}' -f ($relativeMatches -join ','))
    }
  }
}

function New-RecoveryStage([System.IO.FileInfo[]]$SourceFiles, [string]$StageRoot) {
  New-Item -ItemType Directory -Path $StageRoot -Force | Out-Null
  foreach ($file in $SourceFiles) {
    $relative = $file.FullName.Substring($ProjectRoot.Length).TrimStart('\')
    $destination = Join-Path $StageRoot ('SOURCE\' + $relative)
    $destinationDirectory = Split-Path -Parent $destination
    if (-not (Test-Path -LiteralPath $destinationDirectory)) {
      New-Item -ItemType Directory -Path $destinationDirectory -Force | Out-Null
    }
    Copy-Item -LiteralPath $file.FullName -Destination $destination -Force
  }

  $metadataRoot = Join-Path $StageRoot 'RECOVERY_METADATA'
  New-Item -ItemType Directory -Path $metadataRoot -Force | Out-Null
  $branch = (& git -C $ProjectRoot branch --show-current).Trim()
  $head = (& git -C $ProjectRoot rev-parse HEAD).Trim()
  (& git -C $ProjectRoot status --short --branch) | Set-Content -LiteralPath (Join-Path $metadataRoot 'GIT_STATUS.txt') -Encoding UTF8
  (& git -C $ProjectRoot log -10 --date=iso-strict '--pretty=format:%H`t%ad`t%s') | Set-Content -LiteralPath (Join-Path $metadataRoot 'GIT_LOG.txt') -Encoding UTF8
  (& git -C $ProjectRoot remote -v) | Set-Content -LiteralPath (Join-Path $metadataRoot 'GIT_REMOTES.txt') -Encoding UTF8

  $readableRoot = Join-Path $LocalBackupRoot 'readable'
  foreach ($pointerName in @('LATEST.md', 'LATEST.json', 'START_HERE.md')) {
    $pointer = Join-Path $readableRoot $pointerName
    if (Test-Path -LiteralPath $pointer) { Copy-Item -LiteralPath $pointer -Destination (Join-Path $metadataRoot $pointerName) -Force }
  }

  Test-StagedSecrets $StageRoot
  $payloadFiles = @(Get-ChildItem -LiteralPath $StageRoot -File -Recurse -Force | Where-Object { $_.Name -ne 'MANIFEST.json' })
  $totalPayloadBytes = [int64](($payloadFiles | Measure-Object Length -Sum).Sum)
  $manifestEntries = @($payloadFiles | Sort-Object FullName | ForEach-Object {
    [ordered]@{
      path = $_.FullName.Substring($StageRoot.Length).TrimStart('\').Replace('\', '/')
      size = [int64]$_.Length
      sha256 = Get-Sha256 $_.FullName
    }
  })
  $fingerprintInput = ($manifestEntries | ForEach-Object { '{0}:{1}:{2}' -f $_.path, $_.size, $_.sha256 }) -join "`n"
  $fingerprintBytes = [Text.Encoding]::UTF8.GetBytes($fingerprintInput)
  $sha = [Security.Cryptography.SHA256]::Create()
  try { $sourceFingerprint = ([BitConverter]::ToString($sha.ComputeHash($fingerprintBytes))).Replace('-', '').ToLowerInvariant() } finally { $sha.Dispose() }
  $manifest = [ordered]@{
    schemaVersion = 1
    createdAt = (Get-Date).ToString('o')
    mode = 'RECOVERY_CORE_WITH_SOURCE'
    projectRoot = $ProjectRoot
    branch = $branch
    gitHead = $head
    sourceFingerprint = $sourceFingerprint
    fileCount = $manifestEntries.Count
    totalBytes = $totalPayloadBytes
    secretScan = 'PASS'
    files = $manifestEntries
  }
  $manifest | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $StageRoot 'MANIFEST.json') -Encoding UTF8
  return $manifest
}

function Test-Backup([string]$BackupRoot) {
  $manifestPath = Join-Path $BackupRoot 'MANIFEST.json'
  if (-not (Test-Path -LiteralPath $manifestPath)) { throw 'MANIFEST_MISSING' }
  $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
  $missing = 0
  $checksumFailures = 0
  foreach ($entry in $manifest.files) {
    $path = Join-Path $BackupRoot ([string]$entry.path).Replace('/', '\')
    if (-not (Test-Path -LiteralPath $path)) { $missing++; continue }
    if ((Get-Sha256 $path) -ne $entry.sha256) { $checksumFailures++ }
  }
  return [pscustomobject]@{
    FileCount = $manifest.fileCount
    TotalBytes = $manifest.totalBytes
    Missing = $missing
    ChecksumFailures = $checksumFailures
    Pass = ($missing -eq 0 -and $checksumFailures -eq 0)
  }
}

$temporaryRoot = Join-Path $env:TEMP ('bizaito-external-backup-' + [guid]::NewGuid().ToString('N'))
try {
  if (-not (Test-Path -LiteralPath $ProjectRoot)) { throw 'SOURCE_NOT_AVAILABLE' }
  if (-not (Test-Path -LiteralPath $ConfigPath)) { throw 'TARGET_CONFIG_NOT_FOUND' }
  $config = Get-Content -LiteralPath $ConfigPath -Raw | ConvertFrom-Json
  $identified = @()
  foreach ($expected in $config.targets) {
    try { $identified += Get-TargetVolume $expected }
    catch {
      Write-BackupLog ('BIZAITO_{0}: DEVICE NOT AVAILABLE reason={1}' -f $expected.name, $_.Exception.Message)
      Write-Output ('BIZAITO_{0}: DEVICE NOT AVAILABLE' -f $expected.name)
    }
  }
  if ($identified.Count -eq 0) { exit 0 }

  $sourceFiles = @(Get-SourceFiles)
  $sourceBytes = [int64](($sourceFiles | Measure-Object Length -Sum).Sum)
  if ($sourceFiles.Count -eq 0) { throw 'SOURCE_FILE_SET_EMPTY' }
  foreach ($target in $identified) {
    if ($target.Free -lt ($sourceBytes * 3)) { throw ('CAPACITY_GATE_FAILED_{0}' -f $target.Name) }
  }
  if ($DryRun) {
    $identified | ConvertTo-Json -Depth 4
    Write-Output ('DRY_RUN PASS files={0} bytes={1} mode=RECOVERY_CORE_WITH_SOURCE' -f $sourceFiles.Count, $sourceBytes)
    Write-BackupLog ('DRY_RUN PASS source={0} targets={1} files={2} bytes={3}' -f $ProjectRoot, (($identified | ForEach-Object { $_.Label }) -join ','), $sourceFiles.Count, $sourceBytes)
    exit 0
  }

  $stageRoot = Join-Path $temporaryRoot 'payload'
  $manifest = New-RecoveryStage $sourceFiles $stageRoot
  $results = @()
  foreach ($target in $identified | Sort-Object Name) {
    $targetRoot = Join-Path ($target.Drive + '\') 'BIZAITO_BACKUP'
    $latestRoot = Join-Path $targetRoot 'LATEST'
    $dailyRoot = Join-Path $targetRoot ('DAILY\' + (Get-Date -Format 'yyyy-MM-dd'))
    $latestManifestPath = Join-Path $latestRoot 'MANIFEST.json'
    $latestMatches = $false
    if (Test-Path -LiteralPath $latestManifestPath) {
      try {
        $existingLatestManifest = Get-Content -LiteralPath $latestManifestPath -Raw | ConvertFrom-Json
        $latestMatches = $existingLatestManifest.sourceFingerprint -eq $manifest.sourceFingerprint
      } catch {
        $latestMatches = $false
      }
    }
    if (-not $latestMatches) {
      New-Item -ItemType Directory -Path $latestRoot -Force | Out-Null
      Copy-Item -Path (Join-Path $stageRoot '*') -Destination $latestRoot -Recurse -Force
    }
    $latestVerification = Test-Backup $latestRoot
    if (-not $latestVerification.Pass) { throw ('LATEST_VERIFY_FAILED_{0}' -f $target.Name) }
    if (-not (Test-Path -LiteralPath $dailyRoot)) {
      New-Item -ItemType Directory -Path $dailyRoot -Force | Out-Null
      Copy-Item -Path (Join-Path $stageRoot '*') -Destination $dailyRoot -Recurse -Force
    }
    $dailyVerification = Test-Backup $dailyRoot
    if (-not $dailyVerification.Pass) { throw ('DAILY_VERIFY_FAILED_{0}' -f $target.Name) }
    $pointer = [ordered]@{
      updatedAt = (Get-Date).ToString('o')
      latest = $latestRoot
      daily = $dailyRoot
      sourceFingerprint = $manifest.sourceFingerprint
      fileCount = $latestVerification.FileCount
      totalBytes = $latestVerification.TotalBytes
      missing = $latestVerification.Missing
      checksumFailures = $latestVerification.ChecksumFailures
      verified = $true
    }
    $pointer | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath (Join-Path $targetRoot 'LATEST.json') -Encoding UTF8
    @("# BIZAITO External Backup", '', "- Updated: $($pointer.updatedAt)", "- Volume: $($target.Label)", "- Latest: $latestRoot", "- Daily: $dailyRoot", "- Files: $($pointer.fileCount)", "- Bytes: $($pointer.totalBytes)", '- Verification: PASS') | Set-Content -LiteralPath (Join-Path $targetRoot 'LATEST.md') -Encoding UTF8
    $copyStatus = if ($latestMatches) { 'UNCHANGED_VERIFIED' } else { 'PASS' }
    $results += [pscustomobject]@{ Name=$target.Name; Label=$target.Label; Drive=$target.Drive; Root=$targetRoot; FileCount=$pointer.fileCount; Bytes=$pointer.totalBytes; Missing=0; ChecksumFailures=0; Status=$copyStatus }
  }
  $duration = [math]::Round(((Get-Date) - $StartedAt).TotalSeconds, 2)
  Write-BackupLog ('PASS source={0} targets={1} files={2} bytes={3} checksum=PASS durationSeconds={4}' -f $ProjectRoot, (($results | ForEach-Object { $_.Label }) -join ','), $manifest.fileCount, $manifest.totalBytes, $duration)
  $results | ConvertTo-Json -Depth 4
}
catch {
  Write-BackupLog ('FAIL source={0} reason={1}' -f $ProjectRoot, $_.Exception.Message)
  throw
}
finally {
  if (Test-Path -LiteralPath $temporaryRoot) { Remove-Item -LiteralPath $temporaryRoot -Recurse -Force -ErrorAction SilentlyContinue }
}
