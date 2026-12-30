#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9.-]*$')]
    [string]$Server = '47.116.63.161',

    [ValidateRange(1, 65535)]
    [int]$Port = 22,

    [string]$KeyPath,

    [switch]$PackageOnly,

    # Legacy server-side build mode is intentionally retired: it could exhaust
    # the small production ECS host's memory and take down the whole machine.
    [switch]$SourceBuild,

    [string]$WslDistro = 'Ubuntu-24.04',

    [string]$ArtifactPath
)

$ErrorActionPreference = 'Stop'
$projectRoot = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$originalLocation = Get-Location

function Invoke-Native {
    param([string]$Program, [string[]]$Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "$Program failed (exit $LASTEXITCODE). Deployment stopped."
    }
}

function ConvertTo-WslPath {
    param([string]$Distro, [string]$WindowsPath)
    # WSL command-line interop strips backslashes from raw Windows paths; a
    # drive-letter path with forward slashes is accepted by wslpath on both sides.
    $portablePath = $WindowsPath.Replace('\', '/')
    $result = @(& wsl.exe -d $Distro -- wslpath -u $portablePath)
    if ($LASTEXITCODE -ne 0) {
        throw "WSL distribution '$Distro' is not available or wslpath failed."
    }
    $value = ($result | Select-Object -Last 1)
    if (-not $value -or -not $value.Trim().StartsWith('/')) {
        throw "Could not convert path to WSL: $WindowsPath"
    }
    return $value.Trim()
}

function Assert-Archive {
    param(
        [string]$ArchivePath,
        [switch]$Artifact
    )

    $entries = @(& tar -tzf $ArchivePath)
    if ($LASTEXITCODE -ne 0) { throw 'Cannot read the release archive.' }

    $required = @(
        'package.json',
        'package-lock.json',
        'packages/web/package.json',
        'deploy/ecosystem.config.cjs',
        'deploy/update-server.sh'
    )
    if ($Artifact) {
        $required += @(
            'packages/web/.next/BUILD_ID',
            'packages/web/.next/required-server-files.json',
            'node_modules/next/dist/bin/next',
            'node_modules/next/package.json'
        )
    }
    $normalized = @()
    foreach ($entry in $entries) {
        $name = $entry -replace '^\./', ''
        if ($name -match '(^/|\\|^[A-Za-z]:|(^|/)\.\.(/|$))') {
            throw "Unsafe archive path: $name"
        }
        $allowedRoot = '^((package\.json|package-lock\.json|README\.md|\.gitignore|update\.cmd)$|packages(/|$)|deploy(/|$))'
        if ($Artifact) {
            $allowedRoot = '^((package\.json|package-lock\.json|README\.md|\.gitignore|update\.cmd)$|packages(/|$)|deploy(/|$)|node_modules(/|$))'
        }
        if ($name -notmatch $allowedRoot) {
            throw "Unexpected archive entry: $name"
        }
        $isRootNodeModules = $name -match '^node_modules(/|$)'
        $isWebNodeModules = $name -match '^packages/web/node_modules(/|$)'
        $isVirtualNextModules = $name -match '^packages/web/\.next/node_modules(/|$)'
        if ($Artifact) {
            if (-not ($isRootNodeModules -or $isWebNodeModules -or $isVirtualNextModules) -and $name -match '(^|/)node_modules(/|$)') {
                throw "Unexpected node_modules entry: $name"
            }
        }
        elseif ($name -match '(^|/)node_modules(/|$)') {
            throw "Excluded node_modules entry found in archive: $name"
        }
        if ($Artifact -and ($isRootNodeModules -or $isWebNodeModules -or $isVirtualNextModules)) {
            # Runtime dependencies live under node_modules (including Next's virtual modules);
            # their internal dist folders are expected.
        }
        elseif ($name -match '(^|/)dist(/|$)') {
            throw "Excluded dist entry found in archive: $name"
        }
        if ($name -match '(^|/)\.git(/|$)|(^|/)\.secrets(/|$)|(^|/)\.env|\.(pem|key|pfx|p12|db)(/|$)|\.db-(journal|wal|shm)(/|$)') {
            throw "Excluded private file found in archive: $name"
        }
        if ($name -match '(^|/)\.next(/|$)') {
            if (-not $Artifact) {
                throw "Excluded .next entry found in archive: $name"
            }
            if ($name -notmatch '^packages/web/\.next(/|$)') {
                throw "Unexpected .next entry: $name"
            }
            if ($name -match '^packages/web/\.next/(cache|dev|diagnostics|types|trace|trace-build)(/|$)') {
                throw "Development .next entry found in archive: $name"
            }
        }
        $normalized += $name.TrimEnd('/')
    }
    foreach ($name in $required) {
        if ($normalized -notcontains $name) { throw "Required release file missing: $name" }
    }

    $details = @(& tar -tvzf $ArchivePath)
    if ($LASTEXITCODE -ne 0) { throw 'Cannot inspect archive entry types.' }
    foreach ($detail in $details) {
        if ($detail -notmatch '^[-d]') {
            throw 'Archive contains a link or unsupported file type.'
        }
    }
}

try {
    if ($SourceBuild) {
        throw 'Server-side builds were removed. Use the default WSL artifact build; the production server must not run npm install or Next.js builds.'
    }
    if ($ArtifactPath -and $WslDistro -and $PSBoundParameters.ContainsKey('WslDistro')) {
        Write-Warning '-WslDistro is ignored when -ArtifactPath is supplied.'
    }
    if ($ArtifactPath) {
        if (-not (Test-Path -LiteralPath $ArtifactPath -PathType Leaf)) {
            throw "Release artifact not found: $ArtifactPath"
        }
        $ArtifactPath = (Resolve-Path -LiteralPath $ArtifactPath).Path
    }

    Set-Location -LiteralPath $projectRoot
    $programs = @('tar')
    if (-not $ArtifactPath) { $programs += 'wsl.exe' }
    if (-not $PackageOnly) { $programs += @('ssh', 'scp') }
    foreach ($program in $programs) {
        if (-not (Get-Command $program -ErrorAction SilentlyContinue)) {
            throw "Required command not found: $program"
        }
    }

    if (-not $KeyPath) { $KeyPath = Join-Path $projectRoot '.secrets\_feelcurve-ecs.pem' }
    if (-not $PackageOnly) {
        if (-not (Test-Path -LiteralPath $KeyPath -PathType Leaf)) {
            throw "SSH private key not found: $KeyPath"
        }
        $KeyPath = (Resolve-Path -LiteralPath $KeyPath).Path
    }

    $releaseId = [DateTime]::UtcNow.ToString('yyyyMMdd-HHmmss') + '-' + [Guid]::NewGuid().ToString('N').Substring(0, 8)
    $outputDir = Join-Path $projectRoot "output\deploy\$releaseId"
    New-Item -ItemType Directory -Path $outputDir | Out-Null
    $archivePath = Join-Path $outputDir 'source.tar.gz'
    $serverScript = Join-Path $projectRoot 'deploy\update-server.sh'
    if (-not (Test-Path -LiteralPath $serverScript -PathType Leaf)) {
        throw 'deploy/update-server.sh is missing.'
    }
    $buildScript = Join-Path $projectRoot 'deploy\build-web-artifact.sh'
    if (-not $ArtifactPath -and -not (Test-Path -LiteralPath $buildScript -PathType Leaf)) {
        throw 'deploy/build-web-artifact.sh is missing.'
    }

    $buildMode = 'artifact'
    if ($ArtifactPath) {
        Write-Host '[1/4] Using the supplied release artifact...'
        Copy-Item -LiteralPath $ArtifactPath -Destination $archivePath -Force
        $artifactSource = 'supplied'
        $apiUrl = 'supplied'
    }
    else {
        Write-Host '[1/4] Building the Linux Web artifact inside WSL...'
        $env:NEXT_TELEMETRY_DISABLED = '1'
        $apiUrl = if ($env:NEXT_PUBLIC_API_URL) { $env:NEXT_PUBLIC_API_URL } else { 'https://feelcurve.com' }
        Write-Host "NEXT_PUBLIC_API_URL=$apiUrl"
        $wslProject = ConvertTo-WslPath -Distro $WslDistro -WindowsPath $projectRoot
        $wslOutputDir = ConvertTo-WslPath -Distro $WslDistro -WindowsPath $outputDir
        Invoke-Native -Program 'wsl.exe' -Arguments @(
            '-d', $WslDistro, '--', 'bash', "$wslProject/deploy/build-web-artifact.sh",
            "$wslOutputDir/source.tar.gz", $apiUrl
        )
        $artifactSource = "wsl:$WslDistro"
    }
    if (-not (Test-Path -LiteralPath $archivePath -PathType Leaf)) {
        throw 'The Web artifact was not produced.'
    }

    Write-Host '[2/4] Verifying the self-contained release artifact...'
    Assert-Archive -ArchivePath $archivePath -Artifact
    $hashStream = [System.IO.File]::OpenRead($archivePath)
    $hashAlgorithm = [System.Security.Cryptography.SHA256]::Create()
    try {
        $sha256 = [System.BitConverter]::ToString($hashAlgorithm.ComputeHash($hashStream)).Replace('-', '').ToLowerInvariant()
    }
    finally {
        $hashStream.Dispose()
        $hashAlgorithm.Dispose()
    }

    $metadata = [ordered]@{
        releaseId = $releaseId
        createdAtUtc = [DateTime]::UtcNow.ToString('o')
        archiveSha256 = $sha256
        archiveBytes = (Get-Item -LiteralPath $archivePath).Length
        server = $Server
        buildMode = $buildMode
        builtInWsl = $WslDistro
        artifactSource = $artifactSource
        apiUrl = $apiUrl
        includesUncommittedSavedFiles = $true
        includesBuildOutput = $true
    }
    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText((Join-Path $outputDir 'release.json'), ($metadata | ConvertTo-Json), $utf8NoBom)
    Write-Host "Archive: $archivePath"
    if ($PackageOnly) {
        Write-Host 'Package verified. No server connection was made.'
        return
    }

    $sshOptions = @(
        '-i', $KeyPath,
        '-o', 'IdentitiesOnly=yes',
        '-o', 'StrictHostKeyChecking=yes',
        '-o', 'BatchMode=yes',
        '-o', 'ConnectTimeout=15',
        '-o', 'ServerAliveInterval=15',
        '-o', 'ServerAliveCountMax=4'
    )
    $remote = "root@$Server"
    $remoteDir = "/root/feelcurve-uploads/$releaseId"
    Write-Host '[3/4] Uploading the release and switching with automatic rollback...'
    Invoke-Native -Program 'ssh' -Arguments ($sshOptions + @('-p', "$Port", $remote, "umask 077 && install -d -m 700 /root/feelcurve-uploads && mkdir -m 700 '$remoteDir'"))

    # Upload an LF-only, BOM-free helper even when Windows checks out CRLF files.
    $scriptText = [System.IO.File]::ReadAllText($serverScript).TrimStart([char]0xFEFF).Replace("`r`n", "`n").Replace("`r", "`n")
    $uploadScript = Join-Path $outputDir 'update-server.sh'
    [System.IO.File]::WriteAllText($uploadScript, $scriptText, $utf8NoBom)
    Invoke-Native -Program 'scp' -Arguments ($sshOptions + @('-P', "$Port", $archivePath, $uploadScript, "${remote}:$remoteDir/"))

    $remoteCommand = "bash '$remoteDir/update-server.sh' '$remoteDir/source.tar.gz' '$releaseId' '$sha256' '$buildMode'"
    Invoke-Native -Program 'ssh' -Arguments ($sshOptions + @('-p', "$Port", $remote, $remoteCommand))

    Write-Host '[4/4] Deployment complete.'
    Write-Host "Website: https://feelcurve.com/"
    Write-Host "Release: $releaseId"
}
catch {
    Write-Host "ERROR: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
finally {
    Set-Location -LiteralPath $originalLocation.Path
}
