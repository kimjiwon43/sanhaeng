# 산행 2 · Build 52 RC12

Android 빌드와 검증 기록은 [출시 점검](../RELEASE-52.md)을 참고하세요.

**다섯 산 종주**에서 태백산·오대산·속리산·내장산·금강산을 오릅니다. 퍼즐 없이 50코스 4,800구간이 이어집니다. 화면 터치, 마우스 또는 스페이스로 조작합니다.

깃발 발판 중앙은 안전줄, 양쪽 끝은 6구간 특별 도전입니다. 4회 이상 성공하면 광석 2개와 800점을 받습니다. 마을이나 종주 화면의 의상 공방에서 모자·망토·장신구를 한 개씩 착용할 수 있습니다. 기본 산행 완등과 종주 코스 첫 완등이 누적되면 Lv.15까지 성장하고 일부 도안에는 종주 수집 기록이 필요합니다. 이미 시작한 코스에는 출발 당시 장비가 적용됩니다.

Five Ranges adds 50 puzzle-free climbs. Tap, click or press Space. Each mountain has a different timing rule.

五山穿越新增50条纯登山路线。点击屏幕或按空格，各座山的操作时机不同。

**등불 대장정**에서 120개 길의 등불을 밝히고 15번의 산행에 도전하세요. 방향키·스와이프·옆 칸 탭으로 이동하며, 최단 경로를 찾으면 별을 받습니다.

Lantern Trek adds 120 trails and 15 ascents. Swipe, tap a neighboring tile or use arrow keys. Earn a star by matching the shortest path.

灯火远征包含120条小径与15次登山。滑动、点击邻格或使用方向键移动，按最短路径通关即可获得星星。

시작 화면에서 한국어, English, 中文을 선택합니다. 일반 산행의 12·24구간에서 숨은 길 탐험을 열고 별 두 개를 모으세요. 출구 전에 보석을 찾으면 보상을 두 배 받습니다. 공방에서 같은 산의 보석 4개, 8개로 안전줄을 두 단계까지 늘릴 수 있습니다.

Choose English on the title screen. At steps 12 and 24, collect both stars and visit the hidden gem before the flag. Tap adjacent tiles, swipe, or use the arrow keys. Craft gems at the workshop to gain safety lines.

在标题画面选择中文。第12和24段可以探索秘径。收集两颗星，先找到宝石再到达旗帜。点击相邻格、滑动或使用方向键移动。在工坊加工宝石可增加安全绳。

Run `python3 -m http.server 8388` here and open http://localhost:8388. The playable ZIP is at the root of this branch.

### Build 42 · 전망대 수첩

일반 산행에서 빛나는 섬을 클릭하거나 F 키를 누르세요. 첫 전망대는 4구간(설악산 7구간), 두 번째는 솔숲길 15구간 또는 암벽길 16구간, 마지막은 28구간입니다. 산행 여권에서 수첩을 열 수 있습니다. 기존 산행을 이어 하면 원래 코스가 유지됩니다.

### Build 39
12구간에서 능선 릴레이를 켜면 별 하나당 2초가 단축됩니다. 완등 후 수첩에서 수호전에 다시 도전하세요. 힌트 없이 세 라운드를 마치면 최소 터치 기록이 저장됩니다.

Enable Ridge Relay at step 12. Each star takes two seconds off your time. After reaching a summit, replay its guardian challenge from your journal. Finish all three rounds without hints to record your fewest taps.

在第12段开启山脊接力，每颗星可减时2秒。登顶后可在手册中再次挑战守护者。全程不使用提示完成三轮，即可记录最少点击次数。

### Build 40 · 별빛 지도
산 선택 → 별빛 지도에서 산마다 20개씩 도전합니다. 첫 5개 이후에는 해당 산 완등이 필요합니다. 5개마다 공방 보석을 받고 100개를 마치면 지도 엔딩이 열립니다. 화면 방향으로 밀거나 E 키로 산별 기술을 사용합니다. 상승기류 두 번째 입력 안내는 첫 성공 뒤 사라집니다.

Trails → Starlight Atlas. Each peak has 20 puzzles. Summit that mountain to continue past puzzle five. Earn gems every five clears and finish all 100 for the atlas finale. Swipe in the indicated direction or press E for mountain skills.

选山 → 星光地图。每座山有20关，第6关起需要先登顶。每完成5关获得宝石，通关100关解锁地图结局。按箭头方向滑动或按 E 施展技能。
