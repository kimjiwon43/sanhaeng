#!/bin/bash
# Mac version of sign.ps1. Makes the upload key once, then builds the signed files. The password is typed here and never saved.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; tools="$HOME/android-tools"; key="$HOME/sanhaeng2-key/upload.jks"
export JAVA_HOME="$(ls -d "$tools"/jdk21/*/Contents/Home | head -1)" ANDROID_HOME="$tools/sdk"
new=; [ -f "$key" ] || new=1
# --window asks in a window that shows a dot for every key; without it the terminal asks and shows nothing.
ask() {
  if [ "${window:-}" ]; then osascript -e 'on run a' -e 'activate' -e 'text returned of (display dialog (item 1 of a) default answer "" with hidden answer with title "산행 2 업로드 키" buttons {"취소", "확인"} default button "확인" cancel button "취소")' -e 'end run' "$1"
  else printf '%s: ' "$1" >&2; read -rs REPLY; echo >&2; printf '%s' "$REPLY"; fi
}
window=; [ "${1:-}" = --window ] && window=1
note=
while :; do
  SANHAENG_PASS="$(ask "${note}업로드 키 비밀번호 (영문·숫자 6자 이상)")" || { echo '취소했습니다.'; exit 1; }
  [ -n "$new" ] || break
  [[ "$SANHAENG_PASS" =~ ^[A-Za-z0-9]{6,}$ ]] || { note='영문과 숫자만 6자 이상으로 정해 주세요. '; continue; }
  again="$(ask '같은 비밀번호를 한 번 더 입력해 주세요')" || { echo '취소했습니다.'; exit 1; }
  [ "$SANHAENG_PASS" != "$again" ] || break
  note='두 비밀번호가 달랐습니다. 다시 정해 주세요. '
done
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
