'use strict';
/* ===== 문자열 표 (한국어 · English) =====
   화면에 보이는 글자는 모두 여기 STR 한 곳에 둔다. [한국어, English]
   _t('키', {n: 3}) 로 읽고, HTML 고정 글자는 data-i18n="키" 로 둔다.
   다른 파일보다 먼저 읽는다(데이터 표가 tr 로 이름을 여기에 건다). */
const STR = {
  'app.title': ['산행 — 사계절 등산 여행', 'Sanhaeng · A Four-Season Hike'],
  'app.rotate': ['폰을 <b>가로로</b> 돌려 주세요', 'Please turn your phone <b>sideways</b>'],
  'app.back': ['뒤로', 'Back'], 'app.sound': ['소리', 'Sound'], 'app.pause': ['일시정지', 'Pause'],

  'title.loading': ['불러오는 중…', 'Loading…'], 'title.start': ['시작하기', 'Start'], 'title.sub': ['산행 · 사계절 등산 여행', 'Sanhaeng · A Four-Season Hike'],

  'set.open': ['⚙ 설정', '⚙ Settings'], 'set.title': ['설정', 'Settings'], 'set.sound': ['소리 (효과음·음악)', 'Sound (all)'], 'set.music': ['배경음악', 'Music'],
  'set.on': ['켬', 'On'], 'set.privacy': ['안내', 'Info'], 'set.off': ['끔', 'Off'], 'set.lang': ['언어', 'Language'], 'set.stats': ['익명 플레이 통계', 'Anonymous play stats'], 'set.help': ['조작법 다시 보기', 'How to play'], 'set.close': ['닫기', 'Close'],
  'help.title': ['산길에서 이렇게 움직여요', 'How to move on the trail'], 'help.sub.keys': ['키보드 두 개면 충분해요', 'Two keys are all you need'], 'help.sub.touch': ['왼손은 점프, 오른손은 슬라이드', 'Left thumb jumps, right thumb slides'],
  'help.jumpKey.keys': ['Space 또는 ↑', 'Space or ↑'], 'help.jumpKey.touch': ['왼쪽 탭', 'Tap left'], 'help.jump': ['점프 · 두 번 누르면 2단 점프', 'Jump · press twice to double jump'],
  'help.slideKey.keys': ['↓ 누르고 있기', 'Hold ↓'], 'help.slideKey.touch': ['오른쪽 길게 누르기', 'Hold right'], 'help.slide': ['슬라이드', 'Slide'],
  'help.forkKey.keys': ['갈림길에서 ↑ 또는 ↓', '↑ or ↓ at a fork'], 'help.forkKey.touch': ['갈림길에서 위아래로 쓸기', 'Swipe up or down at a fork'], 'help.fork': ['경로 선택', 'Choose a path'],

  'trail.book': ['산행 수첩', 'Trail Journal'], 'trail.today': ['오늘의 산행', "Today's hike"], 'trail.controls': ['조작법', 'Controls'], 'trail.toMap': ['지도로', 'To map'],
  'trail.stat': ['정복한 산 {n} / {all}　·　매일 자정에 도전 갱신', 'Peaks climbed {n} / {all} · New goals every midnight'],
  'trail.goal0': ['도토리 15개 줍기', 'Pick up 15 acorns'], 'trail.goal1': ['분리수거 1개 성공', 'Recycle 1 item'], 'trail.goal2': ['정상에 도착하기', 'Reach a summit'],
  'trail.paid': ['✓ 지급 완료', '✓ Paid'], 'trail.reward': ['+{n} 도토리', '+{n} acorns'], 'trail.auto': ['한 판 안에 달성하면 결과 화면에서 자동 지급돼요.', 'Finish a goal in one run and it is paid on the result screen.'],
  'trail.note': ['오늘의 산행 {n}/3', "Today's hike {n}/3"], 'trail.bonus': [' · 추가 보상 +{n} 도토리', ' · bonus +{n} acorns'], 'trail.all': ['모두 완료!', 'All done!'],
  'trail.counter': ['도토리  {n} / 15', 'Acorns  {n} / 15'], 'trail.counterDone': ['✓ 도토리 15개', '✓ 15 acorns'],

  'season.spring': ['봄', 'Spring'], 'season.summer': ['여름', 'Summer'], 'season.fall': ['가을', 'Autumn'], 'season.winter': ['겨울', 'Winter'],
  'place.spring': ['벚꽃 언덕', 'Blossom Hills'], 'place.summer': ['푸른 계곡', 'Green Valley'], 'place.fall': ['단풍 능선', 'Maple Ridge'], 'place.winter': ['눈꽃 봉우리', 'Snow Peaks'],
  'gimmick.spring': ['꽃샘바람이 가끔 뒤로 밀고, 해빙기 진흙이 점프를 무겁게 해요', 'Cold spring gusts push you back and thaw mud weighs down jumps'],
  'gimmick.summer': ['질척 진흙·젖은 바위·징검다리, 그리고 폭염! 물병을 챙기세요', 'Mud, wet rocks, stepping stones and heat waves. Bring water!'],
  'gimmick.fall': ['낙엽 길은 미끄럽고, 낙엽 속 구덩이와 이른 일몰을 조심해요', 'Fallen leaves are slippery. Watch for hidden pits and early sunsets'],
  'gimmick.winter': ['빙판·깊은 눈·눈보라! 상고대 가지는 숙여서 지나가요', 'Ice, deep snow and blizzards! Slide under frosted branches'],
  'gimmick.sunny': ['쨍쨍한 한여름! 폭염이 잦아요. 물병을 챙기세요', 'Blazing midsummer! Heat waves are frequent. Bring water'],
  'tunnel.spring': ['무지개 터널', 'Rainbow Tunnel'], 'tunnel.summer': ['무지개 터널', 'Rainbow Tunnel'], 'tunnel.fall': ['단풍 터널', 'Maple Tunnel'], 'tunnel.winter': ['눈꽃 터널', 'Snow Tunnel'],

  'mtn.bukhan': ['북한산', 'Mt. Bukhan'], 'mtn.byeonsan': ['변산반도', 'Mt. Byeonsan'], 'mtn.wolchul': ['월출산', 'Mt. Wolchul'], 'mtn.sobaek': ['소백산', 'Mt. Sobaek'], 'mtn.jiri': ['지리산', 'Mt. Jiri'],
  'mtn.gyeryong': ['계룡산', 'Mt. Gyeryong'], 'mtn.juwang': ['주왕산', 'Mt. Juwang'], 'mtn.hallyeo': ['한려해상', 'Hallyeo Coast'], 'mtn.gaya': ['가야산', 'Mt. Gaya'], 'mtn.woraksan': ['월악산', 'Mt. Worak'],
  'mtn.naejang': ['내장산', 'Mt. Naejang'], 'mtn.mudeung': ['무등산', 'Mt. Mudeung'], 'mtn.songni': ['속리산', 'Mt. Songni'], 'mtn.chiak': ['치악산', 'Mt. Chiak'], 'mtn.seorak': ['설악산', 'Mt. Seorak'],
  'mtn.taebaek': ['태백산', 'Mt. Taebaek'], 'mtn.gyeongju': ['경주', 'Gyeongju'], 'mtn.odae': ['오대산', 'Mt. Odae'], 'mtn.deogyu': ['덕유산', 'Mt. Deogyu'], 'mtn.halla': ['한라산', 'Mt. Halla'],
  'peak.bukhan': ['백운대', 'Baegundae'], 'peak.byeonsan': ['관음봉', 'Gwaneumbong'], 'peak.wolchul': ['천황봉', 'Cheonhwangbong'], 'peak.sobaek': ['비로봉', 'Birobong'], 'peak.jiri': ['천왕봉', 'Cheonwangbong'],
  'peak.gyeryong': ['천황봉', 'Cheonhwangbong'], 'peak.juwang': ['주봉', 'Jubong'], 'peak.hallyeo': ['금산 정상', 'Geumsan'], 'peak.gaya': ['상왕봉', 'Sangwangbong'], 'peak.woraksan': ['영봉', 'Yeongbong'],
  'peak.naejang': ['신선봉', 'Sinseonbong'], 'peak.mudeung': ['천왕봉', 'Cheonwangbong'], 'peak.songni': ['천왕봉', 'Cheonwangbong'], 'peak.chiak': ['비로봉', 'Birobong'], 'peak.seorak': ['대청봉', 'Daecheongbong'],
  'peak.taebaek': ['장군봉', 'Janggunbong'], 'peak.gyeongju': ['토함산', 'Tohamsan'], 'peak.odae': ['비로봉', 'Birobong'], 'peak.deogyu': ['향적봉', 'Hyangjeokbong'], 'peak.halla': ['백록담', 'Baengnokdam'],

  'animal.hare': ['산토끼', 'Hare'], 'animal.roe': ['고라니', 'Water deer'], 'animal.magpie': ['까치', 'Magpie'], 'animal.tit': ['박새', 'Great tit'], 'animal.frog': ['청개구리', 'Tree frog'], 'animal.boar': ['멧돼지', 'Wild boar'],
  'animal.squirrel': ['반달가슴곰', 'Moon bear'], 'animal.fox': ['여우', 'Fox'], 'animal.owl': ['부엉이', 'Owl'], 'animal.goat': ['산양', 'Goral'], 'animal.deer': ['사슴', 'Deer'], 'animal.badger': ['오소리', 'Badger'],
  'note.hare': ['귀를 쫑긋! 봄 언덕을 폴짝폴짝', 'Ears up, hopping on the hills'], 'note.roe': ['날카로운 송곳니 대신 순한 눈망울', 'Gentle eyes and tiny fangs'], 'note.magpie': ['아침부터 까악까악 소식 전하는 새', 'Brings the morning news'],
  'note.tit': ['작지만 노래는 크게, 숲의 가수', 'Small bird, big song'], 'note.frog': ['비 오는 날이면 더 신나요', 'Happiest on rainy days'], 'note.boar': ['꿀꿀! 가을 도토리를 제일 좋아해요', 'Oink! Loves acorns most'],
  'note.squirrel': ['도토리 숲을 어슬렁, 가슴의 하얀 반달이 매력', 'White crescent on its chest'], 'note.fox': ['꼬리 끝이 하얀 영리한 길잡이', 'A clever white-tipped guide'], 'note.owl': ['밤의 등산로를 지키는 눈 큰 파수꾼', 'Big-eyed night watcher'],
  'note.goat': ['가파른 바위도 가볍게 오르는 산악 대장', 'Master of steep rocks'], 'note.deer': ['눈 덮인 숲에서 만나는 뿔 달린 친구', 'Antlered friend of the snow'], 'note.badger': ['줄무늬 얼굴이 매력, 겨울잠 준비 중', 'Striped face, nearly asleep'],

  'diff.easy': ['쉬움', 'Easy'], 'diff.normal': ['보통', 'Normal'], 'diff.hard': ['어려움', 'Hard'], 'diff.dawn': ['일출 산행', 'Sunrise Hike'], 'diff.night': ['야간 산행', 'Night Hike'],

  'terr.dirt': ['산길', 'Trail'], 'terr.woodStairs': ['나무 계단', 'Wooden stairs'], 'terr.stoneStairs': ['돌계단', 'Stone stairs'], 'terr.thawMud': ['해빙기 진흙', 'Thaw mud'], 'terr.rainMud': ['질척 진흙', 'Deep mud'],
  'terr.wetRock': ['젖은 바위', 'Wet rock'], 'terr.stones': ['징검다리', 'Stepping stones'], 'terr.leaf': ['낙엽 미끄럼', 'Slippery leaves'], 'terr.ice': ['빙판', 'Ice'], 'terr.deepSnow': ['깊은 눈', 'Deep snow'], 'terr.gate': ['필수 구간', 'Gear section'],

  'gate.label.spring': ['등산 장갑', 'Hiking gloves'], 'gate.label.summer': ['등산화', 'Hiking boots'], 'gate.label.fall': ['헤드랜턴', 'Headlamp'], 'gate.label.winter': ['아이젠', 'Crampons'],
  'gate.where.spring': ['바위 밧줄', 'Rock rope'], 'gate.where.summer': ['젖은 암반', 'Wet slab'], 'gate.where.fall': ['어두운 능선', 'Dark ridge'], 'gate.where.winter': ['빙판 급경사', 'Icy slope'],
  'gate.msg.spring': ['장갑 없이는 이 바위 밧줄을 못 잡아요… 하산합니다', "Can't hold this rock rope without gloves… heading down"],
  'gate.msg.summer': ['등산화가 없으면 이 젖은 암반은 못 올라가요… 하산합니다', "Can't climb this wet slab without boots… heading down"],
  'gate.msg.fall': ['헤드랜턴이 없으면 이 어두운 능선은 못 가요… 하산합니다', "Can't cross this dark ridge without a headlamp… heading down"],
  'gate.msg.winter': ['아이젠이 없으면 이 빙벽은 못 올라가요… 하산합니다', "Can't climb this ice without crampons… heading down"],

  'slot.hat': ['모자', 'Hat'], 'slot.top': ['상의', 'Top'], 'slot.bottom': ['하의', 'Bottom'], 'slot.shoes': ['신발', 'Shoes'], 'slot.pack': ['배낭', 'Pack'], 'slot.tool': ['도구', 'Tool'],
  'grade.normal': ['일반', 'Common'], 'grade.good': ['고급', 'Fine'], 'grade.rare': ['희귀', 'Rare'], 'grade.epic': ['영웅', 'Epic'], 'grade.legend': ['전설', 'Legendary'],
  'tag.gloves': ['장갑', 'Gloves'], 'tag.boots': ['등산화', 'Boots'], 'tag.lamp': ['헤드랜턴', 'Headlamp'], 'tag.spikes': ['아이젠', 'Crampons'], 'tag.rain': ['우비', 'Raincoat'],
  'cur.acorn': ['도토리가 {n}개 모자라요', 'You need {n} more acorns'], 'cur.shard': ['별조각이 {n}개 모자라요', 'You need {n} more star shards'],

  'item.hat_base': ['첫 산행 모자', 'Starter Cap'], 'item.hat_breeze': ['산들 꽃모자', 'Breeze Flower Hat'], 'item.hat_splash': ['밀짚 물놀이 모자', 'Straw Splash Hat'], 'item.hat_reed': ['억새 밀짚모자', 'Silver Grass Hat'],
  'item.hat_pompom': ['털방울 비니', 'Pompom Beanie'], 'item.hat_cherry': ['벚꽃 구름 후드', 'Blossom Cloud Hood'], 'item.hat_bear': ['흰곰 귀 후드', 'Polar Bear Hood'],
  'item.top_base': ['첫 산행 티셔츠', 'Starter Tee'], 'item.top_vest': ['튼튼 등산 조끼', 'Sturdy Hiking Vest'], 'item.top_wind': ['바람막이 재킷', 'Windbreaker'], 'item.top_rain': ['우비', 'Raincoat'],
  'item.top_maple': ['단풍 니트', 'Maple Sweater'], 'item.top_snowman': ['눈사람 패딩', 'Snowman Parka'], 'item.top_spray': ['물보라 수호대 조끼', 'Splash Guard Vest'],
  'item.bot_base': ['첫 산행 멜빵바지', 'Starter Overalls'], 'item.bot_knee': ['무릎 보호 등산바지', 'Knee-Guard Pants'], 'item.bot_creek': ['계곡 반바지', 'Creek Shorts'], 'item.bot_fleece': ['기모 털바지', 'Fleece Pants'],
  'item.bot_blossom': ['벚꽃 나들이 바지', 'Blossom Picnic Pants'], 'item.bot_trek': ['튼튼 트레킹 바지', 'Sturdy Trek Pants'], 'item.bot_pine': ['솔방울 탐정 멜빵바지', 'Pinecone Overalls'],
  'item.sho_base': ['첫 산행 운동화', 'Starter Sneakers'], 'item.sho_boots': ['등산화', 'Hiking Boots'], 'item.sho_yellow': ['노랑 장화', 'Yellow Rain Boots'], 'item.sho_spikeboots': ['아이젠 등산화', 'Crampon Boots'],
  'item.sho_sprout': ['새싹 레인저 장화', 'Sprout Ranger Boots'], 'item.sho_skate': ['얼음꽃 스케이트 부츠', 'Frost Skate Boots'],
  'item.pak_base': ['첫 산행 배낭', 'Starter Backpack'], 'item.pak_flask': ['보온병 배낭', 'Thermos Pack'], 'item.pak_lunch': ['도시락 배낭', 'Lunchbox Pack'], 'item.pak_azalea': ['진달래 소풍 가방', 'Azalea Picnic Bag'],
  'item.pak_firefly': ['반딧불 탐험 가방', 'Firefly Explorer Bag'], 'item.pak_sunset': ['붉은 노을 날개 가방', 'Sunset Wing Pack'],
  'item.tol_gloves': ['등산 장갑', 'Hiking Gloves'], 'item.tol_lamp': ['헤드랜턴', 'Headlamp'], 'item.tol_spikes': ['휴대용 아이젠', 'Pocket Crampons'], 'item.tol_poles': ['등산 스틱', 'Trekking Poles'],
  'item.tol_hotpack': ['핫팩', 'Heat Pack'], 'item.tol_tongs': ['쓰레기 집게', 'Litter Tongs'],

  'fx.hpMax': ['최대 체력', 'Max energy'], 'fx.drainCut': ['기본 체력 소모', 'Energy use'], 'fx.stairMul': ['계단 체력 감소', 'Stair energy use'], 'fx.windSpeed': ['꽃샘바람 속도', 'Speed in gusts'], 'fx.windDrain': ['꽃샘바람 체력 감소', 'Gust energy use'],
  'fx.showerDrain': ['소나기 체력 감소', 'Rain energy use'], 'fx.rainCut': ['소나기 추가 체력 감소', 'Extra rain drain'], 'fx.pitClue': ['구덩이 단서', 'Pit warning'], 'fx.leafJump': ['낙엽 미끄럼 점프 힘', 'Jump on leaves'],
  'fx.snowSpeed': ['깊은 눈 속도', 'Speed in deep snow'], 'fx.snowJump': ['깊은 눈 점프 힘', 'Jump in deep snow'], 'fx.blizDrain': ['눈보라 체력 감소', 'Blizzard energy use'], 'fx.heatDrain': ['폭염 체력 감소', 'Heat energy use'],
  'fx.thawJump': ['해빙기 진흙 점프 힘', 'Jump in thaw mud'], 'fx.wetJump': ['젖은 바위 점프 힘', 'Jump on wet rock'], 'fx.iceJump': ['빙판 점프 힘', 'Jump on ice'], 'fx.mudSpeed': ['질척 진흙 속도', 'Speed in mud'],
  'fx.slipCut': ['미끄러운 바닥 점프 감소분', 'Slippery jump penalty'], 'fx.rollCut': ['굴러오는 돌·밤송이 피해', 'Rolling hazard damage'], 'fx.hazardCut': ['바위·낙석·굴러오는 돌 피해', 'Rock damage'], 'fx.coldCut': ['꽃샘바람·눈보라 추가 체력 감소', 'Extra cold drain'],
  'fx.shelterHeal': ['쉼터 회복', 'Rest stop healing'], 'fx.pickupHeal': ['물·간식 회복', 'Water & snack healing'], 'fx.springHeal': ['물·약수터 회복', 'Water & spring healing'], 'fx.acornBonus': ['봄 산 도토리', 'Spring acorns'],
  'fx.viewBonus': ['일몰·눈보라 시야', 'View at dusk & blizzard'], 'fx.reach': ['줍는 범위', 'Pickup reach'], 'fx.glide': ['공중 활공(숙이기 유지)', 'Glide (hold slide)'], 'fx.reviveHp': ['판당 1회 부활 체력', 'Revive once with energy'],
  'fx.frostGuard': ['숙이기 중 부딪힘 무효', 'Slide blocks hits'], 'fx.splashGuard': ['징검다리 낙하 방지', 'Stepping stone save'],
  'fxv.before': ['{n}초 전', '{n}s early'], 'fxv.upto': ['최대 {n}초', 'up to {n}s'], 'fxv.perRun': ['판당 {n}회', '{n} per run'],

  'map.gear': ['🎒 장비·상점', '🎒 Gear Shop'], 'map.lockNormal': ['이 계절 쉬운 산을 하나 깨면 열려요', 'Clear one easy peak this season to unlock'], 'map.lockHard': ['이 계절 쉬운 산을 모두 깨면 열려요', 'Clear all easy peaks this season to unlock'],
  'map.keys': ['← → 산 · ↑ ↓ 계절 · Enter 선택', '← → peak · ↑ ↓ season · Enter select'],

  'camp.sunny': ['☀️ 한여름 · ', '☀️ Midsummer · '], 'camp.rainy': ['🌧️ 장마 · ', '🌧️ Monsoon · '],
  'camp.info': ['{pre}{peak} · 해발 {top}m  ·  {sec}초  ·  🎒 {cap}칸', '{pre}{peak} · {top} m · {sec}s · 🎒 {cap} slots'],
  'camp.locked': ['🔒 산 {n}곳 더', '🔒 {n} more peaks'], 'camp.bonus': ['최고 난이도 도전', 'Top challenge'],
  'camp.lockNormal': ['🔒 이 계절 쉬운 산을 하나 깨면 열려요', '🔒 Clear one easy peak this season'], 'camp.lockHard': ['🔒 이 계절 쉬운 산을 모두 깨면 열려요', '🔒 Clear all easy peaks this season'],
  'camp.noteHard': ['장거리 · 필수 장비 구간', 'Long route · gear section'], 'camp.noteNormal': ['오르내림 많은 본격 코스', 'A real climb with ups and downs'], 'camp.noteEasy': ['완만한 둘레길 · 초보 코스', 'Gentle loop trail · for beginners'],
  'camp.back': ['← 지도', '← Map'], 'camp.go': ['오르기 시작', 'Start climbing'], 'camp.needPrev': ['앞 단계 산을 먼저 깨요', 'Clear the earlier peaks first'], 'camp.needAll': ['모든 산을 한 번씩 오르면 열려요', 'Climb every peak once to unlock'],

  'gear.back': ['← 뒤로', '← Back'], 'gear.title': ['장비', 'Gear'], 'gear.own': ['내 장비', 'My gear'], 'gear.shop': ['상점', 'Shop'], 'gear.all': ['전체', 'All'],
  'gear.hp': ['최대 체력 <b>{n}</b>', 'Max energy <b>{n}</b>'], 'gear.drain': [' · 체력 소모 −{n}%', ' · energy use −{n}%'], 'gear.req': ['필수 장비: {list}', 'Key gear: {list}'], 'gear.reqNone': ['없음 (어려움 산 전에 챙기세요)', 'none (get some before hard peaks)'],
  'gear.emptySlot': ['아직 이 칸의 장비가 없어요. 상점에서 골라 보세요!', 'Nothing in this slot yet. Try the shop!'], 'gear.soldOut': ['이 칸의 상품을 모두 샀어요!', 'You own everything here!'],
  'gear.season': [' · {s} 전용', ' · {s} only'], 'gear.noFx': ['능력은 없지만 기본 장비예요.', 'Basic gear with no bonus.'], 'gear.key': ['🔑 필수 장비: {list}', '🔑 Key gear: {list}'],
  'gear.close': ['닫기', 'Close'], 'gear.unequip': ['해제', 'Remove'], 'gear.equip': ['장착', 'Equip'], 'gear.upgrade': ['강화 🌰{n}', 'Upgrade 🌰{n}'], 'gear.upgraded': ['Lv {n} 강화 성공!', 'Upgraded to Lv {n}!'],
  'gear.max': ['최대 레벨', 'Max level'], 'gear.buy': ['구매 {c}{n}', 'Buy {c}{n}'], 'gear.bought': ['{name} 장착!', '{name} equipped!'],

  'hud.hp': ['체력 {n}', 'Energy {n}'], 'hud.alt': ['해발 {a}m  /  {top}m', 'Elevation {a} m  /  {top} m'], 'hud.combo': ['{n} 콤보', '{n} combo'],
  'fork.key.up.keys': ['↑ 키', '↑ Key'], 'fork.key.up.touch': ['↑ 위로 쓸기', '↑ Swipe up'], 'fork.key.down.keys': ['↓ 키', '↓ Key'], 'fork.key.down.touch': ['↓ 아래로 쓸기', '↓ Swipe down'],
  'fork.short': ['계단 지름길 · 빠르지만 체력이 많이 들어요', 'Stair shortcut · faster but tiring'], 'fork.loop': ['둘레길(기본) · 느리지만 도토리가 많아요', 'Loop trail (default) · longer, more acorns'],
  'fork.banner.keys': ['갈림길! ↑ 키 = 지름길 / ↓ 키 = 둘레길', 'Fork! ↑ shortcut / ↓ loop trail'], 'fork.banner.touch': ['갈림길! 위로 쓸기 = 지름길 / 아래로 쓸기 = 둘레길', 'Fork! Swipe up: shortcut / down: loop'],
  'fork.tookShort': ['갈림길: 가파른 지름길 (-20%)', 'Fork: steep shortcut'], 'fork.short.banner': ['지름길! 계단이 이어져요', 'Shortcut! Stairs ahead'], 'fork.tookLoop': ['갈림길: 완만한 둘레길', 'Fork: gentle loop trail'], 'fork.loop.banner': ['둘레길! 숲이 편안해요', 'Loop trail! A calm forest'],
  'hint.touch': ['왼쪽 화면 탭 : 점프 (두 번 = 2단) &nbsp;·&nbsp; 오른쪽 화면 꾹 : 슬라이드', 'Tap left: jump (twice = double) &nbsp;·&nbsp; Hold right: slide'],
  'zone.jump.keys': ['Space · ↑ : 점프<br><small>두 번 누르면 2단 점프</small>', 'Space · ↑ : Jump<br><small>Press twice to double jump</small>'], 'zone.slide.keys': ['↓ 누르고 있기 : 슬라이드', 'Hold ↓ : Slide'],
  'zone.jump.touch': ['👆 탭 : 점프<br><small>두 번 탭 = 2단 점프</small>', '👆 Tap : Jump<br><small>Tap twice = double jump</small>'], 'zone.slide.touch': ['👇 꾹 누르기 : 슬라이드', '👇 Hold : Slide'],
  'pause.title': ['잠깐 쉬는 중', 'Taking a break'], 'pause.resume': ['계속하기', 'Resume'], 'pause.quit': ['포기하고 지도로', 'Give up & go to map'],

  'banner.night': ['🔦 헤드랜턴 불빛 앞만 보여요!', '🔦 You only see what your headlamp lights!'], 'banner.dawn': ['🌅 해 뜨기 전에 정상까지!', '🌅 Reach the top before sunrise!'],
  'banner.sunny': ['☀️ 쨍쨍한 한여름! 햇볕을 조심해요', '☀️ Blazing midsummer! Mind the sun'], 'banner.rainy': ['🌧️ 장마철 계곡! 바닥이 질척해요', '🌧️ Monsoon valley! Muddy ground'],

  'rest.gimbap': ['김밥', 'Gimbap'], 'rest.water': ['시원한 물', 'Cold water'], 'rest.cocoa': ['따뜻한 코코아', 'Hot cocoa'], 'rest.drink': ['물', 'Water'],
  'rest.gimbapDesc': ['체력 +30', 'Energy +30'], 'rest.waterDesc': ['체력 +12', 'Energy +12'], 'rest.cocoaDesc': ['25초간 체력 덜 닳음', 'Less drain for 25s'],
  'rest.title': ['🍜 쉼터', '🍜 Rest Stop'], 'rest.info': ['체력 {hp} / {max} ({pct}%) &nbsp;·&nbsp; 수입 <b>{money}원</b>', 'Energy {hp} / {max} ({pct}%) &nbsp;·&nbsp; Earnings <b>₩{money}</b>'],
  'rest.rest': ['🍜 푹 쉬기<small>체력 +{n} · 잠깐 멈춰요</small>', '🍜 Take a rest<small>Energy +{n} · short stop</small>'], 'rest.shop': ['🛒 간식 사기<small>수입으로 사 먹어요</small>', '🛒 Buy snacks<small>Spend your earnings</small>'], 'rest.go': ['🏃 그냥 간다!<small>쉬지 않고 바로 출발해요</small>', '🏃 Keep going!<small>Start again right away</small>'],
  'rest.ramen': ['라면 한 그릇~ 후루룩!', 'A bowl of ramen. Slurp!'], 'rest.skip': ['쉬지 않고 출발!', 'Off we go!'], 'rest.arrive': ['쉼터예요! 어떻게 할까요?', 'Rest stop! What now?'],
  'money': ['{n}원', '₩{n}'],

  'litter.can': ['캔', 'Can'], 'litter.bottle': ['병', 'Bottle'], 'litter.bag': ['비닐봉지', 'Plastic bag'], 'bin.can': ['캔통', 'Cans'], 'bin.bottle': ['병통', 'Bottles'], 'bin.bag': ['비닐통', 'Plastic'],
  'sort.empty': ['분리수거장 · 들고 온 게 없어요', 'Recycling · nothing to sort'], 'sort.found': ['분리수거장 발견! 맞는 통에 넣어요', 'Recycling station! Pick the right bin'], 'sort.title': ['♻ 분리수거장', '♻ Recycling Station'],
  'sort.ask': ['이 쓰레기는 어느 통에 넣을까요?', 'Which bin does this go in?'], 'sort.left': ['{name} · 남은 쓰레기 {n}개', '{name} · {n} left'], 'sort.skip': ['그냥 지나가기 · 쓰레기는 계속 들고 가요', 'Walk on · keep carrying it'],
  'sort.gain': ['분리수거 +{n}원', 'Recycling +₩{n}'], 'sort.fail': ['분리수거 실패…', 'Sorting failed…'], 'sort.done': ['분리수거 끝! 맞춘 {ok}개{bad} · +{sum}원', 'Sorted! {ok} right{bad} · +₩{sum}'], 'sort.bad': [' · 틀린 {n}개', ' · {n} wrong'],
  'sort.log': ['분리수거 {ok}개 성공{bad} · {sum}원', 'Recycled {ok}{bad} · ₩{sum}'], 'sort.logBad': [' / {n}개 오분리', ' / {n} wrong'],
  'sort.right': ['딩동! {name} +{n}원{streak}', 'Correct! {name} +₩{n}{streak}'], 'sort.streak': [' ({n}연속!)', ' ({n} in a row!)'], 'sort.wrong': ['앗! {name}은(는) {bin}이에요 · 0원', 'Oops! {name} goes in {bin} · ₩0'],

  'lost.glove': ['한 짝 장갑', 'A single glove'], 'lost.necklace': ['목걸이', 'Necklace'], 'lost.wallet': ['지갑', 'Wallet'], 'lost.hat': ['꽃무늬 모자', 'Flowery hat'], 'lost.camera': ['카메라', 'Camera'], 'lost.key': ['자동차 열쇠', 'Car key'],
  'who.glove': ['할아버지', 'Grandpa'], 'who.necklace': ['아주머니', 'Lady'], 'who.wallet': ['청년', 'Young man'], 'who.hat': ['할머니', 'Grandma'], 'who.camera': ['꼬마', 'Kid'], 'who.key': ['아저씨', 'Mister'],
  'say.glove': ['장갑 한 짝을 잃어버렸는데…', 'I lost one of my gloves…'], 'say.necklace': ['소중한 목걸이가 없어졌어요!', 'My precious necklace is gone!'], 'say.wallet': ['지갑이 안 보여요 ㅠㅠ', "I can't find my wallet…"],
  'say.hat': ['꽃무늬 모자가 바람에 날아갔어요', 'The wind took my flowery hat'], 'say.camera': ['아빠 카메라를 떨어뜨렸어요!', "I dropped Dad's camera!"], 'say.key': ['차 열쇠가 어디 갔지…', 'Where did my car key go…'],
  'lost.find': ['분실물 주인을 찾아 주세요!', 'Find the owners of the lost items!'], 'lost.title': ['🔎 분실물 센터', '🔎 Lost & Found'], 'lost.ask': ['이 물건의 주인은 누구일까요?', 'Who does this belong to?'], 'lost.left': ['{name} · 남은 분실물 {n}개', '{name} · {n} left'],
  'lost.later': ['다음에 돌려줄게요 · 계속 들고 가요', 'Return it later · keep carrying'], 'lost.pay': ['사례금 +{n}원', 'Reward +₩{n}'], 'lost.done': ['분실물 {ok}건 돌려줌 · 사례금 +{sum}원', 'Returned {ok} · reward +₩{sum}'], 'lost.log': ['분실물 {ok}건 직접 전달 · 사례금 {sum}원', 'Returned {ok} lost items · ₩{sum}'],
  'lost.thanks': ['고맙습니다! {who} 사례금 +{n}원', 'Thank you! {who} Reward +₩{n}'], 'lost.wrong': ['앗! {who} 물건이 아니에요', "Oops! That isn't the {who}'s"],

  'pop.slip': ['앗! 실족! -{n}', 'Slipped! -{n}'], 'pop.airlift': ['헬기 운송비 -{n}원', 'Helicopter fee -₩{n}'], 'log.airlift': ['실족 추락 · 헬기 운송비 {n}원', 'Fell off a ledge · helicopter ₩{n}'],
  'banner.retry': ['다시 도전! 이번엔 조심해서~', 'Try again, carefully this time!'], 'canvas.aid': ['♥ 응급처치!', '♥ First aid!'], 'sign.cliff': ['벼랑 주의', 'Cliff ahead'],
  'sign.rest': ['쉼터', 'Rest stop'], 'sign.sort': ['분리수거', 'Recycling'], 'sign.sortHint': ['쓰레기를 분리해요!', 'Sort your litter!'], 'sign.required': ['{label} 필수', 'Need {label}'],
  'sign.fork': ['갈림길', 'Fork'], 'sign.alarm': ['낙석 경보', 'Rockfall'], 'sign.trash': ['줍기 챌린지', 'Pickup time'], 'sign.spring': ['약수터', 'Spring'], 'sticker.seen': ['관찰!', 'Spotted!'],
  'pop.immune': ['무효!', 'Blocked!'], 'pop.revive': ['벚꽃 구름 부활!', 'Blossom revival!'], 'pop.splash': ['물보라 점프!', 'Splash jump!'], 'pop.plunge': ['풍덩! -{n}', 'Splash! -{n}'],
  'banner.wind': ['꽃샘바람!', 'Cold gust!'], 'banner.heat': ['폭염! 체력이 빨리 닳아요', 'Heat wave! Energy drains faster'], 'banner.blizz': ['눈보라! 시야가 좁아져요', 'Blizzard! Hard to see'],
  'banner.downFall': ['앗! 실족 추락! 구조 헬기 출동!', 'You fell! Rescue chopper on the way!'], 'banner.down': ['체력이 바닥났어요! 구조대 출동!', 'Out of energy! Rescue on the way!'],
  'banner.ledge': ['⚠ 돌담 구간! 떨어지면 헬기 운송비 {n}원', '⚠ Stone ledges! A fall costs ₩{n}'],
  'banner.pass': ['{label} 착용! 통과', '{label} on! Passed'], 'log.pass': ['필수 구간 통과: {label}', 'Passed with {label}'], 'banner.noGear': ['{label}이(가) 없어서 미끄러져요!', 'Slipping without {label}!'],
  'coach.jump.keys': ['바위예요! <b>Space</b> 로 점프', 'A rock! Press <b>Space</b> to jump'], 'coach.jump.touch': ['바위예요! <b>왼쪽을 탭</b>해서 점프', 'A rock! <b>Tap the left side</b> to jump'],
  'coach.slide.keys': ['낮은 가지! <b>↓ 를 누르고 있어요</b>', 'Low branch! <b>Hold ↓</b> to slide'], 'coach.slide.touch': ['낮은 가지! <b>오른쪽을 꾹 누르고 있어요</b>', 'Low branch! <b>Hold the right side</b> to slide'], 'coach.good': ['좋아요!', 'Nice!'],
  'banner.goal': ['정상 {peak}까지 올라가요!', 'Climb to the top, {peak}!'], 'banner.energy': ['체력은 조금씩 줄어요 · 물과 김밥으로 채워요', 'Energy drains slowly · refill with water and gimbap'], 'banner.low': ['체력이 얼마 없어요! 물과 김밥을 주워요', 'Low energy! Grab water or gimbap'],
  'banner.ledgeHow.keys': ['돌담! 끝에서 점프, 모자라면 한 번 더', 'Stone ledges! Jump at the edge, press again if short'], 'banner.ledgeHow.touch': ['돌담! 끝에서 탭, 모자라면 한 번 더 탭', 'Stone ledges! Tap at the edge, tap again if short'],
  'pop.hop': ['폴짝!', 'Hop!'], 'pop.duck': ['쏙!', 'Duck!'], 'pop.comboPay': ['{n} 콤보! +{p}', '{n} combo! +{p}'], 'down.skip.keys': ['Space 를 누르면 넘어가요', 'Press Space to skip'], 'down.skip.touch': ['탭하면 넘어가요', 'Tap to skip'],
  'next.left': ['정상까지 {n}m 남았어요', '{n} m to the summit'], 'next.record': ['최고 기록!', 'New best!'], 'next.tired': ['부딪히진 않았는데 지쳤어요. 물과 김밥을 놓치지 마세요', 'No hits, just worn out. Grab every water and gimbap'],
  'next.hitRock': ['{n}번 부딪혔어요. 바위는 조금 일찍 점프!', 'Hits taken: {n}. Jump a little earlier at rocks!'], 'next.hitLow': ['{n}번 부딪혔어요. 낮은 가지는 꾹 눌러 슬라이드!', 'Hits taken: {n}. Hold slide under low branches!'], 'next.gear': ['{label}만 있으면 지나갈 수 있어요', 'You only need: {label}'],
  'next.star': ['별 하나만 더!', 'One more star to go!'], 'next.starHp': ['다음 별: 체력 50% 이상으로 도착 (이번 {n}%)', 'Next star: arrive with 50%+ energy (now {n}%)'], 'next.starAc': ['다음 별: 쓰레기 80% 이상 분리수거 (이번 {n}%)', 'Next star: recycle 80%+ of the litter (now {n}%)'],
  'next.open': ['새 산이 열렸어요: {name}', 'New peak unlocked: {name}'], 'next.go': ['별 3개 완성! 다음은 {name}', 'All 3 stars! Next up: {name}'], 'next.all': ['모든 산을 올랐어요!', 'Every peak climbed!'], 'res.next': ['다음 산', 'Next peak'], 'res.combo': ['🔥 최고 콤보', '🔥 Best combo'],
  'camp.needGear': ['{label} 없이는 끝까지 못 가요', "You can't finish without: {label}"], 'camp.getGear': ['장비 보기', 'Get gear'],
  'pop.full': ['배낭이 가득! 분리수거장으로', 'Bag full! Find a recycling station'], 'pop.lost': ['분실물! {name}', 'Lost item! {name}'], 'pop.rolling.fall': ['굴러오는 밤송이!', 'Rolling chestnut burr!'], 'pop.rolling': ['굴러오는 돌!', 'Rolling rock!'],
  'ev.shower': ['갑작스런 소나기', 'Sudden shower'], 'banner.shower': ['소나기! 바닥이 미끄러워요', 'Shower! The ground is slippery'],
  'ev.spring': ['약수터에서 물 한 모금', 'A sip at the mountain spring'], 'banner.spring': ['약수터! 시원해요', 'Mountain spring! Refreshing'],
  'banner.helper.keys': ['다친 등산객! ↓ 를 누른 채 곁을 지나요', 'Hurt hiker! Hold ↓ as you pass'], 'banner.helper.touch': ['다친 등산객! 오른쪽을 꾹 누른 채 지나요', 'Hurt hiker! Hold the right side as you pass'],
  'log.helped': ['다친 등산객을 도왔어요 (감사 배지)', 'Helped a hurt hiker (badge)'], 'pop.thanks': ['고마워요! +{n}', 'Thank you! +{n}'], 'log.passed': ['다친 등산객을 그냥 지나쳤어요', 'Walked past a hurt hiker'],
  'banner.trash': ['쓰레기 줍기! 10초 안에 12개', 'Litter pickup! 12 in 10 seconds'], 'pop.trashOk': ['줍기 성공! +{n}', 'Cleanup done! +{n}'], 'log.trash': ['쓰레기 줍기 {n}/{all}{ok}', 'Litter pickup {n}/{all}{ok}'], 'log.ok': [' 성공', ' success'],
  'banner.alarm': ['낙석 경보! 위를 조심하세요', 'Rockfall alert! Look up'], 'pop.dodged': ['모두 피했어요! +{n}', 'All dodged! +{n}'], 'log.dodged': ['낙석 경보 모두 피함', 'Rockfall alert: all dodged'], 'log.hitRock': ['낙석 경보 일부 맞음', 'Rockfall alert: got hit'],
  'banner.tunnel': ['{name}! 잠깐 숨 고르기', '{name}! Catch your breath'],
  'banner.animal': ['동물 발견! 점프하지 말고 조용히', "Animal ahead! Stay quiet, don't jump"], 'pop.hid': ['앗, 숨었어요', 'Oh, it hid'], 'log.animal': ['동물 만남: {name} 관찰 스티커', '{name} sticker collected'], 'log.animalFail': ['동물 만남: 놀라서 숨었어요', 'An animal got scared and hid'],

  'res.clear': ['정상 인증!', 'Summit reached!'], 'res.rescue': ['구조대 호출!', 'Rescued!'], 'res.retreat': ['하산했어요', 'Headed down'],
  'res.rescueSub': ['체력이 바닥났어요<br><small>모은 도토리의 절반은 가져가요</small>', 'You ran out of energy<br><small>You keep half of your acorns</small>'],
  'res.retreatSub': ['준비가 부족했어요<br><small>모은 도토리는 모두 가져가요</small>', 'Not enough gear<br><small>You keep all of your acorns</small>'],
  'res.none': ['없음', 'None'], 'res.hp': ['체력 50%↑ {mark} ({n}%)', 'Energy 50%+ {mark} ({n}%)'], 'res.ac': ['분리수거 80%↑ {mark} ({n}%)', 'Recycled 80%+ {mark} ({n}%)'],
  'res.work': ['♻ 분리수거 <b>{a}/{b}</b>', '♻ Recycled <b>{a}/{b}</b>'], 'res.found': ['🎒 분실물 <b>{a}/{b}건</b>', '🎒 Lost items <b>{a}/{b}</b>'],
  'res.gain': ['💰 오늘 수입', '💰 Earnings'], 'res.shards': ['⭐ 별조각', '⭐ Star shards'], 'res.badge': [' · 🏅 감사 배지 {n}', ' · 🏅 Badges {n}'],
  'res.stickers': ['관찰 스티커', 'Stickers'], 'res.events': ['이번 판 이벤트', 'This run'], 'res.more': ['외 {n}', '+{n} more'],
  'res.again': ['다시 오르기', 'Climb again'], 'res.map': ['지도로', 'Map'], 'res.dex': ['도감', 'Animals'], 'res.shop': ['상점', 'Shop'],
  'res.ad2': ['(광고 2배!)', '(x2 ad bonus!)'], 'res.adBtn': ['📺 광고 보고 2배', '📺 Watch ad for x2'], 'res.adFail': ['지금은 광고를 볼 수 없어요', 'No ad available right now'],
  'res.time': ['{m}분 {s}초', '{m}m {s}s'], 'res.kindRescue': ['구조', 'Rescue'], 'res.kindRetreat': ['하산', 'Retreat'],

  'dex.title': ['야생동물 도감', 'Wildlife Album'], 'dex.tip': ['점프하면 도망가요 · 조용히(점프하지 않고) 지나가면 사진이 남습니다', 'Jumping scares them · pass quietly to keep a photo'], 'dex.unseen': ['{ic} {s}에 만나요 · 아직 못 봤어요', '{ic} Meet in {s}'], 'dex.close': ['닫기', 'Close'],

  'gender.title': ['어떤 등산객으로 시작할까요?', 'Which hiker will you be?'], 'gender.sub': ['나중에 바꿀 수 있어요', 'You can change this later'], 'gender.m': ['남자 등산객', 'Boy hiker'], 'gender.f': ['여자 등산객', 'Girl hiker']
};

const LANG_KEY = 'sanhaeng_app_lang';
let LANG = (() => {
  let v = new URLSearchParams(location.search).get('lang');
  if (v !== 'ko' && v !== 'en') { try { v = localStorage.getItem(LANG_KEY); } catch (e) { v = null; } }
  if (v !== 'ko' && v !== 'en') v = /^ko\b/i.test(navigator.language || '') ? 'ko' : 'en';
  return v;
})();
function _t(key, vars) {
  const e = STR[key]; if (!e) { console.error('문자열 없음: ' + key); return key; }
  let s = e[LANG === 'ko' ? 0 : 1];
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => k in vars ? vars[k] : m);
  return s;
}
/* 데이터 표의 이름 칸을 표의 키에 건다: 언어를 바꾸면 값도 따라 바뀐다 */
function tr(obj, prop, key) { Object.defineProperty(obj, prop, { get: () => _t(key), enumerable: true, configurable: true }); }
const langHooks = [];
function applyI18n(root) {
  document.documentElement.lang = LANG; document.title = _t('app.title');
  (root || document).querySelectorAll('[data-i18n]').forEach(n => { n.innerHTML = _t(n.dataset.i18n); });
  (root || document).querySelectorAll('[data-i18n-aria]').forEach(n => { n.setAttribute('aria-label', _t(n.dataset.i18nAria)); });
}
function setLang(v) {
  LANG = v; try { localStorage.setItem(LANG_KEY, v); } catch (e) { }
  applyI18n(); langHooks.forEach(f => f());
}
