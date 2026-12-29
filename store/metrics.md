# 플레이 지표

`sanhaeng2/metrics.js`(스튜디오 공용 모듈)와 `sanhaeng2/stats.js`(산행 2의 기록)가 익명 기록을 파이어베이스 프로젝트 **jiwon-games**로 보낸다. 검사: `node qa/metrics.cjs`

- 웹: 측정 ID `G-YJ2WB3Q6NX` (모든 웹 게임이 함께 쓰고 `game` 값으로 나눈다)
- 안드로이드: 앱 ID는 `android/build.gradle`의 `google_app_id`. 페이지는 인터넷을 못 쓰므로 `Metrics.java`가 대신 보낸다. 디버그 빌드는 보내지 않고 로그에만 쓴다.
- 이 값들은 공개돼도 된다. 서비스 계정 키(`private_key`)는 절대 넣지 않는다.
- 배포: `store/web.cjs`는 `privacy.html`에 Google Analytics 안내가 없으면 멈춘다. 앱은 빌드 63부터.

## 기록

모든 기록에 붙는 값: 게임 이름(`game`), 임의 번호, 판(`edition`: android, onestore, web, itch), 버전, 언어, 처음 실행한 뒤 지난 날(`day`).

| 이름 | 언제 | 함께 적는 값 |
|---|---|---|
| `app_open` | 게임을 열 때 | 새 이용자인지, 완등 수 |
| `play_time` | 화면을 떠날 때 | 머문 시간(초) |
| `tutorial` | 튜토리얼을 끝내거나 건너뛸 때 | 결과(done, skip), 끝낸 단계 수, 시간, 설정에서 다시 한 것인지 |
| `hike_start` / `hike_win` / `hike_lost` | 산행 출발 / 완등 / 실패 | 산, 종류, 험한 정도, 도달한 칸, 시간, 실수, 점수, 실패 이유 |
| `range_start` / `range_fall` / `range_out` | 종주 출발 / 떨어짐 / 체력 소진 | 산, 코스, 칸, 이유, 안전줄이 막아 줬는지, 광고를 제안했는지 |
| `range_win` / `range_quit` | 종주 완등 / 포기 | 시간, 떨어진 횟수, 등급 / 칸 |
| `lantern_clear` | 등불 퍼즐 완료 | 판, 걸음, 최단 걸음 |
| `pass_view` / `trail_open` | 코스 여는 화면 / 도토리로 코스를 열 때 | 어디서 왔는지 / 산, 코스 |
| `gear_buy` | 전용 장비를 사거나 강화할 때 | 장비, 단계 |
| `stamp` / `legend` | 출석 / 전설의 동료를 부를 때 | 누적 출석 / 동료 |
| `heart_empty` | 하트가 없어 시작하지 못할 때 | 화면 |
| `heart_buy` | 도토리로 하트를 살 때 | 개수 |
| `ad_offer` | 광고 선물 단추가 보일 때 (한 판에 화면마다 한 번) | 화면 |
| `ad` | 광고가 끝날 때 | 종류(rewarded), 결과, 화면(routes 배낭, spent 이어 오르기, win 도토리 3배, stamp 출석, rangeSpent, rangeWin) |

보내지 않는 곳: PC판, 검사 페이지(`?qa`), 내 컴퓨터, 디버그 앱, 구글 검토용 코드를 쓴 기기. 유럽 시간대와 추적 거부 브라우저는 설정에서 켤 때만 보낸다.

## 먼저 볼 표

1. **첫 산행 완등률**: `hike_start` → `hike_win` (kind = first)
2. **어느 코스가 어려운가**: `range_out`을 mountain, trail, ledge로 나누기. 이유는 `range_fall`의 why
3. **다시 오는가**: `app_open`을 day로 나누기 (1, 7일)
4. **사는가**: `pass_view` → `pass_tap` → `pass_buy`(result = owned)
5. **광고**: `ad_offer` → `ad`(result = paid)를 place로 나누기. 보는 사람이 적은 자리부터 보상이나 문구를 고친다

숫자는 사람이 충분히 모인 뒤에만 믿는다. 테스터 12명으로는 비율보다 어디서 멈췄는지를 본다.

## 보는 곳

https://console.firebase.google.com/project/jiwon-games/analytics 에서 실시간, 이벤트를 본다. 표의 값(mountain, trail, why 등)으로 나누어 보려면 애널리틱스의 맞춤 측정기준에 등록되어 있어야 하고, 등록한 뒤의 기록부터 나온다. 개인정보 문구 원본은 웹 저장소의 `privacy.html`.
