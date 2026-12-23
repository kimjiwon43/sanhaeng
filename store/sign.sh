#!/bin/bash
# Mac version of sign.ps1. Makes the upload key once, then builds the signed files. The password is typed here and never saved.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; tools="$HOME/android-tools"; key="$HOME/sanhaeng2-key/upload.jks"
export JAVA_HOME="$(ls -d "$tools"/jdk21/*/Contents/Home | head -1)" ANDROID_HOME="$tools/sdk"
new=; [ -f "$key" ] || new=1
printf '업로드 키 비밀번호 (영문·숫자 6자 이상, 화면에 보이지 않음): '; read -rs SANHAENG_PASS; echo
if [ -n "$new" ]; then
  [[ "$SANHAENG_PASS" =~ ^[A-Za-z0-9]{6,}$ ]] || { echo '영문과 숫자만 6자 이상으로 정해 주세요.'; exit 1; }
  printf '한 번 더: '; read -rs again; echo
  [ "$SANHAENG_PASS" = "$again" ] || { echo '두 비밀번호가 다릅니다. 다시 실행해 주세요.'; exit 1; }
fi
export SANHAENG_PASS
if [ -n "$new" ]; then
  (umask 077; mkdir -p "$(dirname "$key")"
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$key" -storetype PKCS12 -alias upload -keyalg RSA -keysize 4096 -validity 10950 -dname 'CN=Sanhaeng2' -storepass:env SANHAENG_PASS)
fi
"$JAVA_HOME/bin/keytool" -list -keystore "$key" -alias upload -storepass:env SANHAENG_PASS >/dev/null || { echo '비밀번호가 맞지 않습니다.'; exit 1; }
export SANHAENG_KEY="$key"
cd "$here/../android"
"$tools"/gradle/gradle-*/bin/gradle --no-daemon assembleRelease bundleRelease
mkdir -p "$here/google-play" "$here/galaxy"
cp build/outputs/bundle/release/*-release.aab "$here/google-play/sanhaeng2-1.0.0.aab"
cp build/outputs/apk/release/*-release.apk "$here/galaxy/sanhaeng2-1.0.0.apk"
echo "완료. 이 파일과 비밀번호를 따로 백업하세요: $key"
