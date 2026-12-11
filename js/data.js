'use strict';
/* 콘텐츠 표: 계절·산·세트 의상·장비·동물 */
const SEASONS = {
  spring: { id: 'spring', name: '봄', place: '벚꽃 언덕', icon: '🌸', particle: 'petal',
    pal: { skyTop: '#3fa9f5', skyBot: '#b5e6ff', far: '#86c9a0', near: '#5fd16a', ground: '#58d65a', groundD: '#34a34a', accent: '#ff6f9c', soft: '#ffd1dc' },
    gimmick: '꽃샘바람이 가끔 뒤로 밀고, 해빙기 진흙이 점프를 무겁게 해요', rec: ['boots', 'poles', 'hotpack'], terr: ['thawMud'], stairT: 'woodStairs', tunnel: '무지개 터널' },
  summer: { id: 'summer', name: '여름', place: '푸른 계곡', icon: '☀️', particle: 'rain',
    pal: { skyTop: '#2f9ff0', skyBot: '#b0e6ff', far: '#5aa9c8', near: '#30bf70', ground: '#45d070', groundD: '#25995a', accent: '#ffe066', soft: '#e8f7ff' },
    gimmick: '질척 진흙·젖은 바위·징검다리, 그리고 폭염! 물병을 챙기세요', rec: ['boots', 'rain', 'snack'], terr: ['rainMud', 'wetRock', 'stones'], stairT: 'woodStairs', tunnel: '무지개 터널' },
  fall:   { id: 'fall', name: '가을', place: '단풍 능선', icon: '🍁', particle: 'leaf',
    pal: { skyTop: '#52b4f0', skyBot: '#ffe8b8', far: '#e0894f', near: '#f2902c', ground: '#d4d840', groundD: '#9bab2a', accent: '#e8505b', soft: '#ffd56b' },
    gimmick: '낙엽 길은 미끄럽고, 낙엽 속 구덩이와 이른 일몰을 조심해요', rec: ['boots', 'lamp', 'snack'], terr: ['leaf'], stairT: 'stoneStairs', tunnel: '단풍 터널' },
  winter: { id: 'winter', name: '겨울', place: '눈꽃 봉우리', icon: '❄️', particle: 'snow',
    pal: { skyTop: '#4a8ee0', skyBot: '#d2eaff', far: '#8aaee8', near: '#c8e0fa', ground: '#f4f9ff', groundD: '#a3c4ec', accent: '#ff6a90', soft: '#ffffff' },
    gimmick: '빙판·깊은 눈·눈보라! 상고대 가지는 숙여서 지나가요', rec: ['spikes', 'hotpack', 'lamp'], terr: ['ice', 'deepSnow'], stairT: 'stoneStairs', tunnel: '눈꽃 터널' }
};
const SEASON_IDS = ['spring', 'summer', 'fall', 'winter'];
/* 산: 이름·정상 고도·출발 고도는 기존 데이터(이름만 재사용) */
const MTN_RAW = {
  spring: [['bukhan', '북한산', '백운대', 836, 120], ['byeonsan', '변산반도', '관음봉', 424, 30], ['wolchul', '월출산', '천황봉', 809, 40], ['sobaek', '소백산', '비로봉', 1439, 520], ['jiri', '지리산', '천왕봉', 1915, 420]],
  summer: [['gyeryong', '계룡산', '천황봉', 845, 100], ['juwang', '주왕산', '주봉', 720, 200], ['hallyeo', '한려해상', '금산 정상', 681, 30], ['gaya', '가야산', '상왕봉', 1430, 650], ['woraksan', '월악산', '영봉', 1097, 250]],
  fall:   [['naejang', '내장산', '신선봉', 763, 90], ['mudeung', '무등산', '천왕봉', 1187, 330], ['songni', '속리산', '천왕봉', 1058, 300], ['chiak', '치악산', '비로봉', 1288, 350], ['seorak', '설악산', '대청봉', 1708, 800]],
  winter: [['taebaek', '태백산', '장군봉', 1567, 900], ['gyeongju', '경주', '토함산', 745, 80], ['odae', '오대산', '비로봉', 1563, 680], ['deogyu', '덕유산', '향적봉', 1614, 700], ['halla', '한라산', '백록담', 1947, 750]]
};
/* 산마다 고정 난이도 — 실제 코스 난이도(고도·등산로)를 기준으로 잡았다
   쉬움: 400~900m·완만한 둘레길 / 보통: 800~1650m·오름내내 오르고 내려가 / 어려움: 1400m 이상·장거리·필수 장비 */
const MTN_DIFF = {
  bukhan: 'easy', byeonsan: 'easy', wolchul: 'normal', sobaek: 'normal', jiri: 'hard',
  gyeryong: 'easy', hallyeo: 'easy', juwang: 'normal', woraksan: 'normal', gaya: 'hard',
  naejang: 'easy', songni: 'normal', mudeung: 'normal', chiak: 'hard', seorak: 'hard',
  gyeongju: 'easy', odae: 'normal', taebaek: 'normal', deogyu: 'hard', halla: 'hard'
};
const MOUNTAINS = [];
SEASON_IDS.forEach(s => MTN_RAW[s].forEach((r, i) => MOUNTAINS.push({ id: r[0], name: r[1], peak: r[2], top: r[3], start: r[4], season: s, lv: i + 1, idx: i, diff: MTN_DIFF[r[0]] || 'easy' })));
const MTN = Object.fromEntries(MOUNTAINS.map(m => [m.id, m]));
function stageLen(m, d) { return Math.round((BAL.baseLen + (m.top - m.start) * BAL.pxPerM) * DIFF[d].len); }
function stageSpeed(m, d) { return BAL.speedByLv[m.idx] * DIFF[d].speed; }
function stageSec(m, d) { return Math.round(stageLen(m, d) / stageSpeed(m, d)); }
/* 세트 의상 16 + 기본 1 (PITCH 5) */
const A = (type, value, text) => ({ type, value, text });
const SETS = [
  { id: 'base', name: '첫 산행 세트', rarity: '일반', price: 0, currency: 'acorn', season: null, colors: { hat: '#5fbf6a', top: '#fff3d6', bottom: '#6b8fd6', accent: '#ffb347' }, hatStyle: 'cap', ability: A('none', 0, '능력 없음 · 모든 산에서 입어요') },
  { id: 'sp1', name: '산들 나들이 세트', rarity: '일반', price: 600, currency: 'acorn', season: 'spring', colors: { hat: '#ffc8dd', top: '#ffe3ee', bottom: '#7fb77e', accent: '#ff8fb1' }, hatStyle: 'flower', ability: A('wind', 0.95, '꽃샘바람 감속이 줄어요') },
  { id: 'sp2', name: '진달래 소풍 세트', rarity: '레어', price: 1800, currency: 'acorn', season: 'spring', colors: { hat: '#f06ea9', top: '#fff0f5', bottom: '#f7a6c8', accent: '#ffe27a' }, hatStyle: 'bucket', ability: A('acorn', 1.15, '봄 산 도토리 +15%') },
  { id: 'sp3', name: '새싹 레인저 세트', rarity: '에픽', price: 4500, starPrice: 80, currency: 'acorn', season: 'spring', colors: { hat: '#8ed081', top: '#fff3b0', bottom: '#5c9b62', accent: '#d9733c' }, hatStyle: 'cap', ability: A('mud', 0.95, '해빙기 진흙 점프가 가벼워요') },
  { id: 'sp4', name: '벚꽃 구름 세트', rarity: '전설', price: 200, currency: 'star', season: 'spring', colors: { hat: '#ffb7c5', top: '#fdf6f0', bottom: '#ffd1dc', accent: '#ff8fb1' }, hatStyle: 'hood', ability: A('revive', 30, '판당 1회, 체력 0이면 30으로 부활') },
  { id: 'su1', name: '계곡 물놀이 세트', rarity: '일반', price: 600, currency: 'acorn', season: 'summer', colors: { hat: '#7ed6df', top: '#ffffff', bottom: '#3b9fd0', accent: '#ffe066' }, hatStyle: 'straw', ability: A('shower', 1.25, '소나기 체력 감소가 줄어요') },
  { id: 'su2', name: '노랑 장화 세트', rarity: '레어', price: 1800, currency: 'acorn', season: 'summer', colors: { hat: '#ffd23f', top: '#ffe98a', bottom: '#3d7dd8', accent: '#ff7a6b' }, hatStyle: 'bucket', ability: A('wet', 0.95, '젖은 바위 점프가 가벼워요') },
  { id: 'su3', name: '반딧불 탐험 세트', rarity: '에픽', price: 4500, starPrice: 80, currency: 'acorn', season: 'summer', colors: { hat: '#2e5e4e', top: '#4a8c6f', bottom: '#2e5e4e', accent: '#f7f48b' }, hatStyle: 'beanie', ability: A('water', 1.4, '물·약수터 회복 +40%') },
  { id: 'su4', name: '물보라 수호대 세트', rarity: '전설', price: 200, currency: 'star', season: 'summer', colors: { hat: '#4fc3f7', top: '#ffffff', bottom: '#4fc3f7', accent: '#ffffff' }, hatStyle: 'hood', ability: A('splash', 1, '판당 1회, 징검다리 틈에서 튀어 올라요') },
  { id: 'fa1', name: '억새 산책 세트', rarity: '일반', price: 600, currency: 'acorn', season: 'fall', colors: { hat: '#e9d8a6', top: '#f4ead0', bottom: '#b5838d', accent: '#b5838d' }, hatStyle: 'straw', ability: A('clue', 1.0, '구덩이 단서가 더 일찍 보여요') },
  { id: 'fa2', name: '단풍 니트 세트', rarity: '레어', price: 1800, currency: 'acorn', season: 'fall', colors: { hat: '#e8505b', top: '#e8505b', bottom: '#ffe8c2', accent: '#ffe8c2' }, hatStyle: 'beanie', ability: A('leaf', 0.95, '낙엽 미끄럼 점프가 가벼워요') },
  { id: 'fa3', name: '솔방울 탐정 세트', rarity: '에픽', price: 4500, starPrice: 80, currency: 'acorn', season: 'fall', colors: { hat: '#8b5e3c', top: '#c79a6b', bottom: '#8b5e3c', accent: '#f4d58d' }, hatStyle: 'cap', ability: A('roll', 0.5, '굴러오는 돌·밤송이 피해 -50%') },
  { id: 'fa4', name: '붉은 노을 세트', rarity: '전설', price: 200, currency: 'star', season: 'fall', colors: { hat: '#ff7f50', top: '#ffd56b', bottom: '#ff7f50', accent: '#fff1dc' }, hatStyle: 'flower', ability: A('glide', 0.6, '공중에서 숙이기를 누르면 활공') },
  { id: 'wi1', name: '털방울 비니 세트', rarity: '일반', price: 600, currency: 'acorn', season: 'winter', colors: { hat: '#ff7b9c', top: '#f2f2f2', bottom: '#8c8fb8', accent: '#ffffff' }, hatStyle: 'beanie', ability: A('snow', 0.92, '깊은 눈 감속이 줄어요') },
  { id: 'wi2', name: '눈사람 패딩 세트', rarity: '레어', price: 1800, currency: 'acorn', season: 'winter', colors: { hat: '#ffffff', top: '#ffffff', bottom: '#5b8def', accent: '#ff9d5c' }, hatStyle: 'earflap', ability: A('blizzard', 1.2, '눈보라 체력 감소가 줄어요') },
  { id: 'wi3', name: '얼음꽃 스케이터 세트', rarity: '에픽', price: 4500, starPrice: 80, currency: 'acorn', season: 'winter', colors: { hat: '#a9d6f5', top: '#c9e6fa', bottom: '#7c8cd9', accent: '#ffffff' }, hatStyle: 'flower', ability: A('ice', 0.9, '빙판 점프가 가벼워요') },
  { id: 'wi4', name: '설산 흰곰 세트', rarity: '전설', price: 200, currency: 'star', season: 'winter', colors: { hat: '#f5f7fa', top: '#f5f7fa', bottom: '#6ec6ca', accent: '#4a3b47' }, hatStyle: 'hood', ability: A('frost', 3, '숙이기 중 부딪힘 무효 (판당 3회)') }
];
const SET = Object.fromEntries(SETS.map(s => [s.id, s]));
const GEAR = [
  { id: 'boots', name: '등산화', icon: '🥾', price: 800, desc: '미끄러운 바닥 점프 감소 절반, 진흙 감속 줄임' },
  { id: 'gloves', name: '등산 장갑', icon: '🧤', price: 900, desc: '바위·낙석 피해 -20%, 밧줄 구간 통과' },
  { id: 'lamp', name: '헤드랜턴', icon: '🔦', price: 700, desc: '일몰·눈보라 시야 +40%, 어두운 능선 통과' },
  { id: 'spikes', name: '아이젠', icon: '⛓️', price: 1000, desc: '빙판 점프 ×0.95, 빙판 급경사 통과' },
  { id: 'poles', name: '등산 스틱', icon: '🦯', price: 1200, desc: '계단 체력 ×1.2, 기본 체력 감소 -10%' },
  { id: 'rain', name: '우비', icon: '☔', price: 600, desc: '소나기 추가 체력 감소 -50%' },
  { id: 'flask', name: '보온병', icon: '🍵', price: 700, desc: '쉼터 회복 +30%' },
  { id: 'snack', name: '간식 주머니', icon: '🥜', price: 900, desc: '물·간식 회복 +30%' },
  { id: 'hotpack', name: '핫팩', icon: '🔥', price: 600, desc: '꽃샘바람·눈보라 추가 감소 -40%' },
  { id: 'tongs', name: '쓰레기 집게', icon: '🥢', price: 500, desc: '줍는 범위 +40px' }
];
const GEARBY = Object.fromEntries(GEAR.map(g => [g.id, g]));
/* 계절별로 만날 수 있는 동물(3종씩 12종). 처음 보는 동물을 우선해서 만난다. */
const ANIMALS = { spring: ['hare', 'roe', 'magpie'], summer: ['tit', 'frog', 'boar'], fall: ['squirrel', 'fox', 'owl'], winter: ['goat', 'deer', 'badger'] };
const ANIMAL_NAME = { hare: '산토끼', roe: '고라니', magpie: '까치', tit: '박새', frog: '청개구리', boar: '멧돼지', squirrel: '반달가슴곰', fox: '여우', owl: '부엉이', goat: '산양', deer: '사슴', badger: '오소리' };
const ANIMAL_NOTE = { hare: '귀를 쫑긋! 봄 언덕을 폴짝폴짝', roe: '날카로운 송곳니 대신 순한 눈망울', magpie: '아침부터 까악까악 소식 전하는 새', tit: '작지만 노래는 크게, 숲의 가수', frog: '비 오는 날이면 더 신나요', boar: '꿀꿀! 가을 도토리를 제일 좋아해요', squirrel: '도토리 숲을 어슬렁, 가슴의 하얀 반달이 매력', fox: '꼬리 끝이 하얀 영리한 길잡이', owl: '밤의 등산로를 지키는 눈 큰 파수꾼', goat: '가파른 바위도 가볍게 오르는 산악 대장', deer: '눈 덮인 숲에서 만나는 뿔 달린 친구', badger: '줄무늬 얼굴이 매력, 겨울잠 준비 중' };
const ANIMAL_LIST = [].concat(ANIMALS.spring, ANIMALS.summer, ANIMALS.fall, ANIMALS.winter);

/* == map/camp (dev2) == 월드맵 좌표·구역·마을 데이터 (SCREENS 5-1, 6-1, 6-3) */
/* 산의 실제 위치(경도, 위도). 한반도 지도에 그대로 찍는다 */
const MTN_GEO = {
  bukhan: [126.98, 37.66], byeonsan: [126.57, 35.65], wolchul: [126.70, 34.76], sobaek: [128.46, 36.96], jiri: [127.73, 35.34],
  gyeryong: [127.21, 36.34], juwang: [129.17, 36.40], hallyeo: [128.07, 34.84], gaya: [128.03, 35.73], woraksan: [128.10, 36.89],
  naejang: [126.89, 35.48], mudeung: [126.99, 35.13], songni: [127.87, 36.54], chiak: [128.03, 37.36], seorak: [128.47, 38.12],
  taebaek: [128.92, 37.10], gyeongju: [129.30, 35.76], odae: [128.54, 37.79], deogyu: [127.75, 35.86], halla: [126.53, 33.36]
};
const MAP_POS = {
  bukhan: [1010, 980], byeonsan: [860, 1220], wolchul: [640, 1210], sobaek: [420, 1020], jiri: [680, 900],
  gyeryong: [1400, 980], juwang: [1640, 1160], hallyeo: [1860, 1200], gaya: [2000, 960], woraksan: [1740, 880],
  naejang: [1400, 660], mudeung: [1660, 520], songni: [1960, 640], chiak: [1760, 380], seorak: [1480, 300],
  taebaek: [1000, 660], gyeongju: [740, 700], odae: [460, 600], deogyu: [620, 400], halla: [940, 300]
};
/* 구역: rect = [x0,y0,x1,y1] 지도 좌표(섬 중심 (1200,820) 십자로 4등분), hut = 마을 입구 표시 */
const ZONES = {
  spring: { rect: [0, 820, 1200, 1700], hut: [980, 1150], roof: 'coral', where: '왼쪽 아래' },
  summer: { rect: [1200, 820, 2400, 1700], hut: [1460, 1120], roof: 'mint', where: '오른쪽 아래' },
  fall:   { rect: [1200, 0, 2400, 820], hut: [1460, 560], roof: 'sun', where: '오른쪽 위' },
  winter: { rect: [0, 0, 1200, 820], hut: [940, 560], roof: 'coral', where: '왼쪽 위' }
};
const ZONE_TITLE = { spring: '벚꽃 들판', summer: '계곡과 바다', fall: '단풍 숲', winter: '설원' };
/* 마을 '추천' 아이템 3개 (PITCH 4 표의 추천 아이템) */
const CAMP_REC = {
  spring: ['hat_breeze', 'bot_blossom', 'sho_boots'], summer: ['hat_splash', 'bot_creek', 'top_rain'],
  fall: ['hat_reed', 'top_maple', 'tol_lamp'], winter: ['top_snowman', 'hat_pompom', 'tol_spikes']
};
/* 주민 (SCREENS 0-10, 6-3). 말풍선 문장은 camp 에서 계절 기믹과 합친다 */
const NPCS = {
  doam:  { name: '도담 할아버지', line: '50% 지점 쉼터에서 밥 먹고 가요. 체력 +40!' },
  sol:   { name: '솔이', line: '필요한 게 있으면 들러요!' },
  haram: { name: '하람 레인저', line: '' }
};
/* == /map/camp == */
