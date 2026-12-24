# 플레이 지표

`sanhaeng2/metrics.js`가 익명 기록을 모아 PostHog(유럽 서버, 월 100만 건 무료)로 보낸다. **`KEY`가 비어 있으면 아무것도 보내지 않는다.** 검사: `node qa/metrics.cjs`

## 켜는 순서

1. https://eu.posthog.com 에서 가입하고 프로젝트를 만든다. 지역은 **EU**.
2. Project settings에서 프로젝트 토큰(`phc_`로 시작)을 복사한다. 공개돼도 되는 값이다. `phx_`로 시작하는 개인 키는 절대 넣지 않는다.
3. 같은 화면의 IP data capture가 꺼져 있는지 본다.
4. 웹 저장소 `privacy.html`에 아래 문구를 넣고 "분석 도구가 없습니다", "직접 수집하지 않습니다", 인터넷 권한 문장을 고친다.
5. `metrics.js`의 `KEY` 기본값에 토큰을 넣고 `store/web.cjs`로 웹을, `store/sign.ps1`로 앱(빌드 63부터)을 만든다. 문구가 없으면 `web.cjs`가 멈춘다.
6. Play 데이터 보안: 앱 상호작용과 기기 또는 기타 ID, 목적 "분석"은 이미 답해 두었다. 켜기 전에 한 번 더 대조한다.

## 기록

모든 기록에 붙는 값: 게임 이름(`game`, 다른 게임과 토큰을 함께 쓴다), 임의 번호, 접속 번호, 판(`edition`: android, onestore, web, itch), 버전, 언어, 처음 실행한 뒤 지난 날(`day`).

| 이름 | 언제 | 함께 적는 값 |
|---|---|---|
| `app_open` | 게임을 열 때 | 새 이용자인지, 완등 수, 구매 여부 |
| `play_time` | 화면을 떠날 때 | 머문 시간(초) |
| `hike_start` / `hike_win` / `hike_lost` | 산행 출발 / 완등 / 실패 | 산, 종류, 험한 정도, 도달한 칸, 시간, 실수, 점수, 실패 이유 |
| `range_start` / `range_fall` / `range_out` | 종주 출발 / 떨어짐 / 체력 소진 | 산, 코스, 칸, 이유, 안전줄이 막아 줬는지, 광고를 제안했는지 |
| `range_win` / `range_quit` | 종주 완등 / 포기 | 시간, 떨어진 횟수, 등급 / 칸 |
| `lantern_clear` | 등불 퍼즐 완료 | 판, 걸음, 최단 걸음 |
| `pass_view` / `pass_tap` / `pass_buy` / `pass_restore` | 구매 화면 / 단추 / 결과 | 어디서 왔는지, 결과, 가격 |
| `ad` | 광고가 끝날 때 | 종류, 결과, 화면 |

보내지 않는 곳: PC판, 검사 페이지(`?qa`), 내 컴퓨터, 디버그 앱, 구글 검토용 코드를 쓴 기기. 유럽 시간대와 추적 거부 브라우저는 설정에서 켤 때만 보낸다.

## 먼저 볼 표

1. **첫 산행 완등률**: `hike_start` → `hike_win` (kind = first)
2. **어느 코스가 어려운가**: `range_out`을 mountain, trail, ledge로 나누기. 이유는 `range_fall`의 why
3. **다시 오는가**: `app_open`을 day로 나누기 (1, 7일)
4. **사는가**: `pass_view` → `pass_tap` → `pass_buy`(result = owned)
5. **광고**: `ad`를 kind, result로 나누기

숫자는 사람이 충분히 모인 뒤에만 믿는다. 테스터 12명으로는 비율보다 어디서 멈췄는지를 본다.

## 개인정보처리방침에 넣을 문구

> **익명 플레이 통계.** 난이도와 오류를 고치려고 산행 시작·실패·완등, 플레이 시간, 구매 화면과 광고 결과, 게임 버전과 언어를 이 기기에서 만든 임의의 번호와 함께 수집합니다. 이름, 연락처, 위치, 광고 ID는 넣지 않습니다. 처리는 PostHog가 유럽 연합 서버에서 맡고 최대 1년 보관합니다. 전송 과정에서 IP 주소가 PostHog에 전달되지만 저장하지 않도록 설정했습니다. 게임 설정의 '익명 플레이 통계'에서 언제든 끌 수 있고, 끄면 임의의 번호가 지워집니다. 유럽에서는 켜기 전에는 보내지 않습니다.

> **Anonymous play statistics.** To fix difficulty and errors, the game collects hike starts, failures and summits, play time, results of the purchase screen and ads, and the game version and language, together with a random number made on your device. It includes no name, contact, location or advertising ID. PostHog processes it on servers in the European Union and keeps it for up to one year. Your IP address reaches PostHog during transfer but is set not to be stored. You can turn this off at any time under Settings > Anonymous statistics, which also deletes the random number. In Europe nothing is sent until you turn it on.
