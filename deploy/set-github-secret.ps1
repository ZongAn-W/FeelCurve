param(
    [ValidatePattern('^[A-Za-z0-9][A-Za-z0-9.-]*$')]
    [string]$Server = '47.116.63.161'
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$key = Join-Path $PSScriptRoot '..\.secrets\_feelcurve-ecs.pem'
if (-not (Test-Path -LiteralPath $key)) {
    throw "SSH key not found: $key"
}

$secure = Read-Host -AsSecureString 'GitHub Client Secret (input hidden)'
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $secret = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
}
finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

try {
    if ([string]::IsNullOrWhiteSpace($secret)) {
        throw 'Secret is empty.'
    }
    if ($secret -notmatch '^[A-Za-z0-9]+$') {
        throw 'Unexpected secret format. GitHub client secrets are normally alphanumeric.'
    }

    $remoteHost = "root@$Server"
    $remoteScript = @'
set -e
s=$(printf "%s" "$s" | tr -d "\r")
case "$s" in ""|*[!A-Za-z0-9]*) echo "invalid secret input" >&2; exit 1;; esac
pid=$(pm2 pid feelcurve-api | head -n 1)
case "$pid" in ""|*[!0-9]*) echo "feelcurve-api is not running" >&2; exit 1;; esac
app_dir=$(readlink -f "/proc/$pid/cwd")
test -f "$app_dir/.env" || { echo "missing $app_dir/.env" >&2; exit 1; }
cd "$app_dir" || exit 1
grep -q "^GITHUB_CLIENT_SECRET=" .env || { echo "GITHUB_CLIENT_SECRET line missing in $app_dir/.env" >&2; exit 1; }
sed -i "s|^GITHUB_CLIENT_SECRET=.*|GITHUB_CLIENT_SECRET=$s|" .env
pm2 restart feelcurve-api --update-env
echo "UPDATED:$app_dir"
'@
    # The secret goes over stdin first; the rest of stdin is the remote script.
    $payload = $secret + "`n" + ($remoteScript -replace "`r", '')
    $payload | ssh -o BatchMode=yes -o ConnectTimeout=10 -i $key $remoteHost "IFS= read -r s; export s; bash -s"
    if ($LASTEXITCODE -ne 0) {
        throw "SSH failed with exit code $LASTEXITCODE."
    }

    Write-Host 'Secret written. Checking the GitHub authorization redirect...'
    Start-Sleep -Seconds 3
    $result = & ssh -o BatchMode=yes -o ConnectTimeout=10 -i $key $remoteHost "curl -sS -o /dev/null -w '%{http_code} %{redirect_url}' 'https://feelcurve.com/api/auth/github?next=%2F'"
    if ($LASTEXITCODE -ne 0) {
        throw "Redirect check failed with exit code $LASTEXITCODE."
    }
    Write-Host $result
    if ($result -notmatch '^302 https://github\.com/login/oauth/authorize') {
        Write-Warning 'The API did not redirect to GitHub. Check GITHUB_CLIENT_ID and the PM2 environment.'
    }
    else {
        Write-Host 'GitHub authorization redirect looks correct. Complete one browser login to verify the token exchange.'
    }
}
finally {
    $secret = $null
}
