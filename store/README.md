# 산행 2 배포 묶음 (1.0.0)

| 배포처 | 형태 | 올릴 파일 |
|---|---|---|
| Google Play | 앱 | `google-play/sanhaeng2-1.0.0.aab` |
| 원스토어 | 웹 + 광고 | `onestore/listing.md`, 실행 URL https://kimjiwon43.github.io/sanhaeng2-play/onestore/ . "AI를 활용한 게임: 예"는 웹만 등록된다 |
| 갤럭시 스토어 | 앱 | `galaxy/sanhaeng2-1.0.0.apk` |
| itch.io (공개 중: https://kimjiwon43.itch.io/sanhaeng2), Newgrounds, Game Jolt 등 | 웹 | `web/sanhaeng2-web-demo.zip` (무료 체험판) |
| GitHub Pages | 웹 | 공개 중: https://kimjiwon43.github.io/sanhaeng2-play/ |

앱은 무료이고, 종주 4~10번 코스를 인앱 상품 `full_pass` 한 번 결제로 연다. GitHub Pages와 itch.io는 같은 코스를 잠근 무료 체험판이고, 전에 하던 기록이 있는 사람은 모두 열린다. 원스토어와 PC 정식판(스토브 1,100원)은 잠그지 않는다.
**APK의 결제는 Google Play에서만 동작한다.** 원스토어나 갤럭시 스토어에 APK를 내려면 그 스토어의 결제로 바꿔야 한다.

AAB와 APK는 `sign.ps1`(Windows)이나 `sign.sh`(Mac)를 실행해야 생긴다. 비밀번호는 실행할 때 직접 입력하고 어디에도 저장되지 않는다.
**`내 폴더\sanhaeng2-key\upload.jks`와 비밀번호를 꼭 따로 보관할 것.** 잃어버리면 원스토어와 갤럭시 스토어의 업데이트가 막힌다. 공개 저장소에 올리지 않는다.

- 아이콘 `icon-512.png`, 대표 이미지 `feature-1024x500.png`, itch.io 표지 `web/cover-630x500.png`
- 화면 사진 7장씩(1080x1920)과 소개글: `ko-KR/`, `en-US/`, `zh-CN/`
- Play Console 질문 답안: `google-play/form-answers.md`

## itch.io 설정

Kind of project: HTML / 파일에서 "This file will be played in the browser" 선택 / 크기 960 x 640 / Mobile friendly, Fullscreen button 켜기.
브라우저 게임은 후원만 받을 수 있고, 유료로 팔려면 Downloadable로 올려야 한다.

## 원스토어 광고

- 광고 지면 ID가 발급되면 `sanhaeng2/onestore.js` 맨 위 `PLACE`에 넣는다. 비어 있으면 광고 선물 단추가 나오지 않는다. 보상형 지면만 쓴다.
- 배포: `node store/web.cjs <웹 저장소 폴더>`가 게임 파일을 복사하고, 체험판 표시를 하고, `onestore/index.html`과 itch.io용 zip을 만든다. 검사는 `node qa/demo.cjs`.
- 채널별 홍보 묶음: 글은 `promo/posts/`, 영상과 사진을 붙인 폴더는 `python store/promo/packs.py <소개 페이지 폴더>`로 `promo/산행2/`에 만든다.
- 검사: `node qa/ads.cjs`
