#requires -Version 5.1
$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\..'))
$testId = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss') + '-' + [Guid]::NewGuid().ToString('N').Substring(0, 8)
$fixture = Join-Path $projectRoot "output\deploy-tests\package-$testId"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Put-FixtureFile {
    param([string]$Root, [string]$RelativePath, [string]$Text)
    $path = Join-Path $Root $RelativePath
    New-Item -ItemType Directory -Path (Split-Path -Parent $path) -Force | Out-Null
    [System.IO.File]::WriteAllText($path, $Text, $utf8NoBom)
}

function New-Artifact {
    param([string]$Root)
    Put-FixtureFile $Root 'package.json' '{"private":true}'
    Put-FixtureFile $Root 'package-lock.json' '{}'
    Put-FixtureFile $Root 'packages\web\package.json' '{"name":"@feelcurve/web"}'
    Put-FixtureFile $Root 'packages\web\uncommitted-source.ts' 'export const savedSource = "current-working-copy";'
    Put-FixtureFile $Root 'packages\web\.next\BUILD_ID' 'test-build'
    Put-FixtureFile $Root 'packages\web\.next\required-server-files.json' '{}'
    Put-FixtureFile $Root 'packages\web\.next\server\app.js' '// server'
    Put-FixtureFile $Root 'packages\web\.next\static\chunk.js' '// static'
    Put-FixtureFile $Root 'packages\web\.next\node_modules\virtual\dist\index.js' '// virtual'
    Put-FixtureFile $Root 'node_modules\next\dist\bin\next' '#!/usr/bin/env node'
    Put-FixtureFile $Root 'node_modules\next\package.json' '{"name":"next"}'
    Put-FixtureFile $Root 'node_modules\runtime\dist\index.js' '// runtime dist'
    Put-FixtureFile $Root 'deploy\ecosystem.config.cjs' 'module.exports = {};'
    $deploy = Join-Path $Root 'deploy'
    New-Item -ItemType Directory -Path $deploy -Force | Out-Null
    Copy-Item -LiteralPath (Join-Path $projectRoot 'deploy\update.ps1') -Destination (Join-Path $deploy 'update.ps1')
    Copy-Item -LiteralPath (Join-Path $projectRoot 'deploy\build-web-artifact.sh') -Destination (Join-Path $deploy 'build-web-artifact.sh')
    Copy-Item -LiteralPath (Join-Path $projectRoot 'deploy\update-server.sh') -Destination (Join-Path $deploy 'update-server.sh')
}

function New-Archive {
    param([string]$Root, [string]$Archive)
    & tar -czf $Archive -C $Root package.json package-lock.json packages deploy node_modules
    if ($LASTEXITCODE -ne 0) { throw 'Cannot create test artifact archive.' }
}

function Invoke-PackageOnly {
    param([string]$Artifact)
    $output = & powershell.exe -NoProfile -ExecutionPolicy Bypass -File (Join-Path $fixture 'deploy\update.ps1') -ArtifactPath $Artifact -PackageOnly 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host ($output | Out-String)
    }
    return $LASTEXITCODE
}

New-Item -ItemType Directory -Path $fixture -Force | Out-Null
New-Artifact $fixture
$valid = Join-Path $fixture 'valid-artifact.tar.gz'
New-Archive $fixture $valid

if ((Invoke-PackageOnly $valid) -ne 0) { throw 'Artifact package-only validation failed.' }
$archives = @(Get-ChildItem -LiteralPath (Join-Path $fixture 'output\deploy') -Filter source.tar.gz -Recurse -File)
if ($archives.Count -ne 1) { throw 'Expected one verified package-only output.' }
$entries = @(& tar -tzf $archives[0].FullName)
if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect test archive.' }
if ($entries -notcontains 'packages/web/.next/BUILD_ID') { throw 'Build output missing from artifact.' }
if ($entries -notcontains 'node_modules/next/dist/bin/next') { throw 'Bundled Next runtime missing from artifact.' }
$metadata = Get-Content -LiteralPath (Join-Path (Split-Path -Parent $archives[0].FullName) 'release.json') -Raw | ConvertFrom-Json
if ($metadata.buildMode -ne 'artifact' -or -not $metadata.includesBuildOutput) { throw 'Release metadata does not describe an artifact.' }
Write-Host 'PASS: self-contained artifact is accepted, including bundled node_modules and .next virtual modules.'

# A development cache directory must not be accepted in an artifact.
$invalidCache = Join-Path $fixture 'cases\bad-cache'
New-Artifact $invalidCache
Put-FixtureFile $invalidCache 'packages\web\.next\cache\cache.js' '// cache'
$badArchive = Join-Path $fixture 'bad-cache.tar.gz'
New-Archive $invalidCache $badArchive
if ((Invoke-PackageOnly $badArchive) -eq 0) { throw 'Development .next cache was unexpectedly accepted.' }
Write-Host 'PASS: development .next cache is rejected before upload.'

# Private environment files must not be accepted inside a bundled dependency.
$invalidSecret = Join-Path $fixture 'cases\bad-secret'
New-Artifact $invalidSecret
Put-FixtureFile $invalidSecret 'node_modules\runtime\.env.production' 'TEST SENTINEL'
$badSecret = Join-Path $fixture 'bad-secret.tar.gz'
New-Archive $invalidSecret $badSecret
if ((Invoke-PackageOnly $badSecret) -eq 0) { throw 'Private file was unexpectedly accepted.' }
Write-Host 'PASS: private files are rejected before upload.'

if (Test-Path -LiteralPath $badArchive) {
    Write-Host "Test artifacts retained at: $fixture"
}
