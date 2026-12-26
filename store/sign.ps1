# Makes the upload key once, then builds the signed files. The password is typed here and never saved.
$ErrorActionPreference = 'Stop'
$key = "$HOME\sanhaeng2-key\upload.jks"
$jdk = "$HOME\android-tools\jdk21\jdk-21.0.13.1+2"
$plain = { param($s) [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)) }
$new = -not (Test-Path $key)
$pass = & $plain (Read-Host "Key password - 6 or more letters and digits" -AsSecureString)
if ($new) {
  if ($pass -cnotmatch '^[A-Za-z0-9]{6,}$') { throw 'Use 6 or more English letters and digits.' }
  if ($pass -cne (& $plain (Read-Host 'Type it again' -AsSecureString))) { throw 'The two passwords differ.' }
}
$env:SANHAENG_PASS = $pass
try {
  if (-not $new) {
    for ($i = 1; $true; $i++) {
      & "$jdk\bin\keytool.exe" -list -keystore $key '-storepass:env' SANHAENG_PASS | Out-Null
      if (-not $LASTEXITCODE) { Write-Host 'Password OK. Building, about 1 to 3 minutes...' -ForegroundColor Green; break }
      if ($i -ge 10) { throw 'Wrong password 10 times.' }
      Write-Host 'WRONG PASSWORD. Try again.' -ForegroundColor Red
      $env:SANHAENG_PASS = & $plain (Read-Host 'Key password' -AsSecureString)
    }
  }
  if ($new) {
    New-Item -ItemType Directory -Force (Split-Path $key) | Out-Null
    & "$jdk\bin\keytool.exe" -genkeypair -keystore $key -storetype PKCS12 -alias upload -keyalg RSA -keysize 4096 -validity 10950 -dname 'CN=Sanhaeng2' '-storepass:env' SANHAENG_PASS
    if ($LASTEXITCODE) { throw 'Making the key failed.' }
  }
  $env:SANHAENG_KEY = $key; $env:JAVA_HOME = $jdk; $env:ANDROID_HOME = "$HOME\android-tools\sdk"
  $g = Get-ChildItem "$HOME\.gradle\wrapper\dists\gradle-9.8.2-all\*\*\bin\gradle.bat" | Select-Object -First 1
  Push-Location "$PSScriptRoot\..\android"
  try { & $g.FullName --no-daemon assembleRelease bundleRelease; if ($LASTEXITCODE) { throw 'Build failed.' } } finally { Pop-Location }
  $out = "$PSScriptRoot\..\android\build\outputs"
  Copy-Item "$out\bundle\release\Sanhaeng2-release.aab" "$PSScriptRoot\google-play\sanhaeng2-1.0.0.aab" -Force
  foreach ($d in 'onestore', 'galaxy') { New-Item -ItemType Directory -Force "$PSScriptRoot\$d" | Out-Null; Copy-Item "$out\apk\release\Sanhaeng2-release.apk" "$PSScriptRoot\$d\sanhaeng2-1.0.0.apk" -Force }
  Write-Host "DONE. Back up this file and remember the password: $key" -ForegroundColor Green
} finally { $env:SANHAENG_PASS = $null; $env:SANHAENG_KEY = $null }
