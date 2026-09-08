param(
  [string]$ProjectRoot = 'C:\CodexProjects\bizaito',
  [ValidateSet('A', 'B')][string]$Target = 'A'
)

$ErrorActionPreference = 'Stop'
$configPath = Join-Path $ProjectRoot 'scripts\recovery\external-dual-backup-targets.json'
$config = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
$expected = @($config.targets | Where-Object name -eq $Target)
if ($expected.Count -ne 1) { throw "TARGET_CONFIG_INVALID_$Target" }

$volume = @(Get-Volume | Where-Object { $_.FileSystemLabel -eq $expected[0].volumeLabel -and $_.DriveLetter })
if ($volume.Count -ne 1) { throw "TARGET_LABEL_COUNT_$Target`_$($volume.Count)" }
$partition = Get-Partition -DriveLetter $volume[0].DriveLetter
$disk = Get-Disk -Number $partition.DiskNumber
$serial = ([string]$disk.SerialNumber).Trim()
$uniqueId = ([string]$disk.UniqueId).Trim()
$sha = [Security.Cryptography.SHA256]::Create()
try { $uniqueHash = ([BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($uniqueId)))).Replace('-', '').ToLowerInvariant() } finally { $sha.Dispose() }
if ($serial -ne ([string]$expected[0].diskSerialNumber).Trim()) { throw "TARGET_SERIAL_MISMATCH_$Target" }
if ($uniqueHash -ne ([string]$expected[0].diskUniqueIdSha256).Trim()) { throw "TARGET_DISK_ID_MISMATCH_$Target" }
if ($disk.BusType -ne 'USB') { throw "TARGET_NOT_USB_$Target" }
if ($volume[0].HealthStatus -ne 'Healthy' -or @($volume[0].OperationalStatus) -notcontains 'OK') { throw "TARGET_HEALTH_BLOCKER_$Target" }

function Get-Sha256([string]$Path) {
  return (Get-FileHash -LiteralPath $Path -Algorithm SHA256).Hash.ToLowerInvariant()
}

function Test-Forbidden([string]$Relative) {
  $value = $Relative.Replace('\', '/')
  if ($value -match '(^|/)(node_modules|\.next|\.git|cache|caches|temp|tmp|artifacts|System Volume Information)(/|$)') { return $true }
  if ($value -match '^docs/reports/screenshots(/|$)|^supabase/\.temp(/|$)') { return $true }
  if ([IO.Path]::GetFileName($value) -match '^\.env($|\.)') { return $true }
  if ($value -match '\.(pem|key|p12|pfx)$|(^|/)(credentials?|secrets?)(\.|/|$)') { return $true }
  return $false
}

$roots = @('.project-memory', 'docs\project-reference', 'docs\reports', 'scripts', 'src', 'supabase\migrations', 'supabase\proposals', 'public')
$rootFiles = @('package.json', 'pnpm-lock.yaml', 'tsconfig.json', 'next.config.ts', 'eslint.config.mjs', 'postcss.config.mjs', 'AGENTS.md', '.gitignore')
$sourceFiles = New-Object System.Collections.Generic.List[System.IO.FileInfo]
foreach ($root in $roots) {
  $absolute = Join-Path $ProjectRoot $root
  if (Test-Path -LiteralPath $absolute) {
    foreach ($file in Get-ChildItem -LiteralPath $absolute -File -Recurse -Force) {
      $relative = $file.FullName.Substring($ProjectRoot.Length).TrimStart('\')
      if (-not (Test-Forbidden $relative)) { $sourceFiles.Add($file) }
    }
  }
}
foreach ($relative in $rootFiles) {
  $absolute = Join-Path $ProjectRoot $relative
  if (Test-Path -LiteralPath $absolute) { $sourceFiles.Add((Get-Item -LiteralPath $absolute)) }
}
$sourceFiles = @($sourceFiles | Sort-Object FullName -Unique)
if ($sourceFiles.Count -eq 0) { throw 'SOURCE_FILE_SET_EMPTY' }

$temporaryRoot = Join-Path $env:TEMP ('bizaito-isolated-recovery-' + [guid]::NewGuid().ToString('N'))
$stageRoot = Join-Path $temporaryRoot 'payload'
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
$targetRoot = Join-Path ("$($volume[0].DriveLetter):\BIZAITO_RECOVERY_NEW") $stamp
if (Test-Path -LiteralPath $targetRoot) { throw 'APPEND_ONLY_TARGET_ALREADY_EXISTS' }

try {
  foreach ($file in $sourceFiles) {
    $relative = $file.FullName.Substring($ProjectRoot.Length).TrimStart('\')
    $destination = Join-Path $stageRoot ('SOURCE\' + $relative)
    New-Item -ItemType Directory -Path (Split-Path -Parent $destination) -Force | Out-Null
    Copy-Item -LiteralPath $file.FullName -Destination $destination
  }
  $metadata = Join-Path $stageRoot 'RECOVERY_METADATA'
  New-Item -ItemType Directory -Path $metadata -Force | Out-Null
  (& git -C $ProjectRoot status --short --branch) | Set-Content -LiteralPath (Join-Path $metadata 'GIT_STATUS.txt') -Encoding UTF8
  (& git -C $ProjectRoot log -10 --date=iso-strict '--pretty=format:%H`t%ad`t%s') | Set-Content -LiteralPath (Join-Path $metadata 'GIT_LOG.txt') -Encoding UTF8
  foreach ($name in @('LATEST.md', 'LATEST.json', 'START_HERE.md')) {
    $pointer = Join-Path 'C:\BIZAITO_BACKUP\readable' $name
    if (Test-Path -LiteralPath $pointer) { Copy-Item -LiteralPath $pointer -Destination (Join-Path $metadata $name) }
  }

  $textFiles = Get-ChildItem -LiteralPath $stageRoot -File -Recurse | Where-Object Extension -in @('.js','.jsx','.mjs','.cjs','.ts','.tsx','.json','.md','.txt','.sql','.ps1','.css','.html','.yaml','.yml','.toml')
  $scanFiles = @($textFiles | Where-Object FullName -notmatch 'scripts\\recovery\\|scripts\\test-external-dual-backup\.mjs$')
  foreach ($pattern in @('-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----','\b(?:sk|pk)_(?:live|test)_[A-Za-z0-9]{16,}','\bage-secret-key-[A-Za-z0-9]+')) {
    if (@($scanFiles | Select-String -Pattern $pattern -List).Count) { throw 'STAGED_SECRET_SCAN_FAILED' }
  }

  $payload = @(Get-ChildItem -LiteralPath $stageRoot -File -Recurse | Sort-Object FullName)
  $entries = @($payload | ForEach-Object { [ordered]@{ path=$_.FullName.Substring($stageRoot.Length).TrimStart('\').Replace('\','/'); size=[int64]$_.Length; sha256=Get-Sha256 $_.FullName } })
  $manifest = [ordered]@{ schemaVersion=1; createdAt=(Get-Date).ToString('o'); mode='ISOLATED_APPEND_ONLY_RECOVERY_CORE_WITH_SOURCE'; volumeLabel=$volume[0].FileSystemLabel; diskNumber=$disk.Number; diskSerialNumber=$serial; projectRoot=$ProjectRoot; branch=(& git -C $ProjectRoot branch --show-current).Trim(); gitHead=(& git -C $ProjectRoot rev-parse HEAD).Trim(); fileCount=$entries.Count; totalBytes=[int64](($payload|Measure-Object Length -Sum).Sum); secretScan='PASS'; files=$entries }
  $manifest | ConvertTo-Json -Depth 6 | Set-Content -LiteralPath (Join-Path $stageRoot 'MANIFEST.json') -Encoding UTF8
  $required = [int64](($manifest.totalBytes + (($manifest.fileCount + 1) * 8192)) * 2)
  if ($volume[0].SizeRemaining -lt $required) { throw "CAPACITY_GATE_FAILED_$Target" }

  New-Item -ItemType Directory -Path $targetRoot | Out-Null
  Copy-Item -Path (Join-Path $stageRoot '*') -Destination $targetRoot -Recurse
  $copiedManifest = Get-Content -LiteralPath (Join-Path $targetRoot 'MANIFEST.json') -Raw | ConvertFrom-Json
  $missing = 0; $checksumFailures = 0
  foreach ($entry in $copiedManifest.files) {
    $file = Join-Path $targetRoot ([string]$entry.path).Replace('/', '\')
    if (-not (Test-Path -LiteralPath $file)) { $missing++; continue }
    if ((Get-Sha256 $file) -ne $entry.sha256) { $checksumFailures++ }
  }
  if ($missing -or $checksumFailures) { throw "RECOVERY_VERIFY_FAILED missing=$missing checksumFailures=$checksumFailures" }
  [pscustomobject]@{ Status='PASS'; Target=$Target; Label=$volume[0].FileSystemLabel; DiskNumber=$disk.Number; Path=$targetRoot; FileCount=$copiedManifest.fileCount; Bytes=$copiedManifest.totalBytes; RequiredCapacity=$required; FreeBefore=$volume[0].SizeRemaining; Missing=$missing; ChecksumFailures=$checksumFailures; SecretScan=$copiedManifest.secretScan } | ConvertTo-Json
}
finally {
  if (Test-Path -LiteralPath $temporaryRoot) { Remove-Item -LiteralPath $temporaryRoot -Recurse -Force -ErrorAction SilentlyContinue }
}
