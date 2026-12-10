# One-time setup for the repository owner. Never run from an untrusted checkout.
[CmdletBinding()]
param(
  [string]$BackupDirectory = (Join-Path $env:LOCALAPPDATA 'GudduPrepperSigningBackup')
)
$ErrorActionPreference = 'Stop'
$repo = 'bhoomik-codes/Guddu-Prepper'
if (!(Get-Command gh -ErrorAction SilentlyContinue)) { throw 'Install GitHub CLI (gh) first.' }
if (!(Get-Command keytool -ErrorAction SilentlyContinue)) { throw 'Install a JDK and add its bin directory to PATH first.' }
$login = & gh api user --jq .login
if ($LASTEXITCODE -ne 0 -or $login -ne 'bhoomik-codes') { throw 'Sign in to GitHub CLI as bhoomik-codes first.' }
$admin = & gh api "repos/$repo" --jq .permissions.admin
if ($LASTEXITCODE -ne 0 -or $admin -ne 'true') { throw "GitHub CLI needs admin access to $repo." }

$folder = [IO.Path]::GetFullPath($BackupDirectory)
$here = Split-Path $PSScriptRoot -Parent
if ($folder.Equals($here, [StringComparison]::OrdinalIgnoreCase) -or
    $folder.StartsWith($here + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)) {
  throw 'Keep your signing backup outside of the Git checkout.'
}
$certFile = Join-Path $folder 'guddu-release.der'
$keyFile = Join-Path $folder 'guddu-release.p12'
$expected = & gh api "repos/$repo/actions/variables" --paginate --jq '.variables[] | select(.name == "GUDDU_CERT_SHA256") | .value'
if ($LASTEXITCODE -ne 0) { throw 'Could not check the existing GitHub signing identity. No key was generated.' }
$hasExpected = ![string]::IsNullOrWhiteSpace($expected)
if ($hasExpected -and !(Test-Path -LiteralPath $keyFile)) { throw 'A signing identity is already registered. Restore that original key; do not generate a replacement.' }
$secret = Read-Host 'Enter a strong keystore password (save it in your password manager)' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret)
try {
  $pw = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
  if ($pw.Length -lt 16 -or $pw -notmatch '^[!-~]+$') { throw 'Use at least 16 printable ASCII characters, without spaces.' }
  $env:GUDDU_SETUP_KEY_PASSWORD = $pw
  if (!(Test-Path -LiteralPath $folder)) { New-Item -ItemType Directory -Path $folder | Out-Null }
  if (!(Test-Path -LiteralPath $keyFile)) {
    & keytool -genkeypair -noprompt -keystore $keyFile -storetype PKCS12 -alias guddu -keyalg RSA -keysize 3072 -validity 10950 -dname 'CN=Guddu Prepper Android' -storepass:env GUDDU_SETUP_KEY_PASSWORD
    if ($LASTEXITCODE -ne 0) { throw 'Signing key generation failed.' }
  }
  & keytool -exportcert -keystore $keyFile -storetype PKCS12 -alias guddu -file $certFile -storepass:env GUDDU_SETUP_KEY_PASSWORD
  if ($LASTEXITCODE -ne 0) { throw 'Certificate export failed. Check the password and key alias.' }
  $fingerprint = (Get-FileHash -LiteralPath $certFile -Algorithm SHA256).Hash.ToLowerInvariant()
  if ($hasExpected -and $expected.Trim().ToLowerInvariant() -ne $fingerprint) {
    throw 'This key does not match the original Android signing identity. No GitHub secrets were changed.'
  }

  [Convert]::ToBase64String([IO.File]::ReadAllBytes($keyFile)) | & gh secret set GUDDU_SIGNING_KEY_B64 -R $repo
  if ($LASTEXITCODE -ne 0) { throw 'GitHub rejected the keystore secret. The backup was kept.' }
  $pw | & gh secret set GUDDU_SIGNING_PASSWORD -R $repo
  if ($LASTEXITCODE -ne 0) { throw 'GitHub rejected the password secret. The backup was kept.' }
  & gh variable set GUDDU_CERT_SHA256 -R $repo --body $fingerprint
  if ($LASTEXITCODE -ne 0) { throw 'GitHub rejected the certificate fingerprint. The backup was kept.' }
  Write-Host "Signing ready. Back up $keyFile privately and keep the password separate."
  Write-Host 'Go to GitHub Actions, choose Android APK, and run the stable workflow from main.'
} finally {
  Remove-Item Env:GUDDU_SETUP_KEY_PASSWORD -ErrorAction SilentlyContinue
  $pw = $null
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
  $secret.Dispose()
}
