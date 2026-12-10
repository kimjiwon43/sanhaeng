'use strict';
/* 수치·색 표 (G-06, G-07). 화면 코드는 여기 값을 읽기만 한다. */
/* ===== 수치 테이블 (G-06) : 밸런스는 PITCH 7장 기준 ===== */
const BAL = {
  W: 960, H: 540, dtMax: 0.05,
  speedByLv: [280, 295, 310, 325, 340],
  gravity: 2400, jumpV: 900, jump2V: 760, maxJumps: 2,
  bigW: 64, bigH: 72, standH: 78, slideH: 39, halfW: 15, slideSpeed: 0.8, slideMin: 0.28,
  hpMax: 100, drain: 1.25, hit: 10, rockfallHit: 20, rollHit: 10, frostHit: 10, invuln: 1.0, stumbleT: 0.3,
  shakeT: 0.25, shakeAmp: 7,
  water: 6, snack: 15, spring: 20, restHeal: 40, restTime: 1.5, flaskRest: 1.3, snackMul: 1.3,
  waterEvery: 1800, snackEvery: 4500, summerWaterMul: 2,
  baseLen: 14000, pxPerM: 14, gapByLv: [900, 800, 700, 600, 520],
  startFree: 1400, endFree: 900, restClear: 700, restPos: 0.5, gatePos: 0.75, gateLen: 1500,
  acornPer: 110, clearAcorns: 20, perStar: 10, shardPerStar: 2, failKeep: 0.5,
  stairMul: 1.5, stairLen: 1500, stairLenHard: 2500, stairPole: 1.2, stairStepW: 46, stairStepH: 12,
  rollSpeed: 150, rollTrig: 900, rockWarn: 1.0, rockLead: 1.6, fallSpeed: 1500,
  windT: 4, windSpeed: 0.85, windJump: 0.9, windDrain: 1.2, windEvery: [9, 14], hotpackCut: 0.4,
  thawJump: 0.8, mudSpeed: 0.65, mudSpeedBoots: 0.85, wetJump: 0.8, stoneGap: 140, stoneLen: 160, stoneFall: 20, fallHp: 8, airFee: 80,
  heatT: 8, heatDrain: 1.4, heatEvery: [14, 22],
  leafJump: 0.8, pitClue: 0.5, pitHit: 15, pitStop: 1.0, sunsetFrom: 0.7, sunsetView: 0.7,
  iceJump: 0.65, snowSpeed: 0.8, snowJump: 0.85, blizT: 5, blizDrain: 1.6, blizView: 0.6, blizEvery: [16, 24],
  bootsHalf: 0.5, reductionCap: 0.7,
  showerT: 6, showerDrain: 1.5, showerWetJump: 0.8, rainCut: 0.5,
  forkWindow: 1.5, forkShort: 0.8, forkAcorn: 1.5,
  helpTime: 1.0, helpAcorns: 30, trashTime: 10, trashN: 12, trashNeed: 10, trashAcorns: 40,
  alarmT: 15, alarmN: 3, alarmAcorns: 30, tunnelT: 8, animalLen: 600, eventGap: 2000, eventExcl: 1000,
  gateSlideT: 1.8, summitT: 2.8, downT: 1.6,
  magnetBase: 34, tongsRange: 40,
  /* 수입 활동: 쓰레기 분리수거 · 분실물 사례금 */
  payCan: 15, payBottle: 25, payBag: 35, lostPay: 60,
  litterEvery: 820, litterMax: 12, litterCapLv: 1, stationPos: 0.63, stationW: 300, lostN: 2,
  /* 배낭 종류별 쓰레기 수납 칸 (강화 1레벨당 +litterCapLv) */
  PACK_CAP: { pak_base: 16, pak_flask: 18, pak_lunch: 20, pak_azalea: 22, pak_firefly: 25, pak_sunset: 28 },
  startAcorns: 3000, startStars: 30,
  starHp: 0.5, starAcorn: 0.8,
  camLead: 270, camBaseY: 390, camSmooth: 6, slope: 0.14,
  playScale: 0.72, swipeMin: 30, swipeSlide: 0.6
};
/* == art (hero/play) == */
const PAL = {
  line: '#4a2c1a', skin: '#ffe3cc', blush: 'rgba(255,130,150,.6)', eye: '#3a2214', hairM: '#7a4a35', hairF: '#9a5a3c',
  boot: '#8a5b45', pack: '#ff9d5c', packD: '#d9763a',
  rock: '#c4c0d0', rockD: '#9d98b2', wood: '#b98a5e', woodD: '#8f6a46', stone: '#b6bcc8', leafG: '#78c97a',
  rar: { '일반': '#a9a4b8', '레어': '#4a9bff', '에픽': '#a05cff', '전설': '#ffb800' },
  water: '#5bb8f0', ice: '#cdeaff', warn: '#ffd23f', ui: '#4a2c1a', soft: 'rgba(74,44,26,.2)'
};
/* == /art == */
const FONT = "'Jua','BM JUA_TTF','Malgun Gothic','Apple SD Gothic Neo','Noto Sans KR',sans-serif";
const DIFF = {
  easy:   { id: 'easy',   name: '쉬움',   gap: 1.0,  speed: 1.0,  drain: 1.0,  len: 1.0,  events: 1, acorn: 1.0, stairN: 1, terrN: 1, weather: true,  roll: true,  fall: false, gate: false, star: '🌱' }, /* 쉬움: 낙석은 경보 이벤트로만, 굴러오는 돌·날씨는 상시 */
  normal: { id: 'normal', name: '보통',   gap: 0.8,  speed: 1.08, drain: 1.15, len: 1.05, events: 2, acorn: 1.5, stairN: 2, terrN: 2, weather: true,  roll: true,  fall: true,  gate: false, star: '🌿' },
  hard:   { id: 'hard',   name: '어려움', gap: 0.65, speed: 1.15, drain: 1.3,  len: 1.1,  events: 3, acorn: 2.0, stairN: 2, terrN: 9, weather: true,  roll: true,  fall: true,  gate: true,  star: '🌲' }
};
/* 보너스: 모든 산을 오르면 열리는 일출·야간 산행. 단계는 최고 난이도(어려움)보다 한 칸 위 */
DIFF.dawn  = { id: 'dawn',  name: '일출 산행', gap: 0.58, speed: 1.2,  drain: 1.35, len: 1.12, events: 3, acorn: 3.0, stairN: 2, terrN: 9, weather: true, roll: true, fall: true, gate: true, star: '🌅', bonus: true };
DIFF.night = { id: 'night', name: '야간 산행', gap: 0.55, speed: 1.22, drain: 1.4,  len: 1.12, events: 3, acorn: 3.5, stairN: 2, terrN: 9, weather: true, roll: true, fall: true, gate: true, star: '🌙', bonus: true };
const DIFFS = ['easy', 'normal', 'hard'];
const isHardish = d => d === 'hard' || d === 'dawn' || d === 'night';
/* 지형 표: 속도·점프·체력·미끄럼을 데이터로 */
const TERRAIN = {
  dirt:       { name: '산길' },
  woodStairs: { name: '나무 계단', drain: 1.5, stairs: 'wood' },
  stoneStairs:{ name: '돌계단',   drain: 1.5, stairs: 'stone' },
  thawMud:    { name: '해빙기 진흙', jump: 0.8, slip: true, color: '#9b7b55' },
  rainMud:    { name: '질척 진흙',  speed: 0.65, slip: true, rain: true, color: '#8a6a4a' },
  wetRock:    { name: '젖은 바위',  jump: 0.8, slip: true, rain: true, color: '#7f94a8' },
  stones:     { name: '징검다리',   water: true },
  leaf:       { name: '낙엽 미끄럼', jump: 0.8, slip: true, color: '#e8863a' },
  ice:        { name: '빙판',     jump: 0.75, slip: true, color: '#bfe6ff' },
  deepSnow:   { name: '깊은 눈',   speed: 0.8, jump: 0.85, color: '#ffffff' },
  gate:       { name: '필수 구간', color: '#d9d2e6' }
};
const GATES = {
  spring: { gear: 'gloves', label: '등산 장갑', icon: '🧤', where: '바위 밧줄', msg: '장갑 없이는 이 바위 밧줄을 못 잡아요… 하산합니다' },
  summer: { gear: 'boots', label: '등산화', icon: '🥾', where: '젖은 암반', msg: '등산화가 없으면 이 젖은 암반은 못 올라가요… 하산합니다' },
  fall:   { gear: 'lamp', label: '헤드랜턴', icon: '🔦', where: '어두운 능선', msg: '헤드랜턴이 없으면 이 어두운 능선은 못 가요… 하산합니다' },
  winter: { gear: 'spikes', label: '아이젠', icon: '⛓️', where: '빙판 급경사', msg: '아이젠이 없으면 이 빙벽은 못 올라가요… 하산합니다' }
};
const EVENTS = {
  fork:   { name: '갈림길', icon: '🔀', when: () => true },
  shower: { name: '갑작스런 소나기', icon: '🌧️', when: (s) => s !== 'winter' },
  helper: { name: '다친 등산객 돕기', icon: '🩹', when: () => true },
  spring: { name: '약수터', icon: '💧', when: () => true },
  trash:  { name: '쓰레기 줍기', icon: '🗑️', when: () => false }, /* 쓰레기는 이제 길에 흩어져 있다(상시) */
  alarm:  { name: '낙석 경보', icon: '🚨', when: (s, d) => d === 'hard' || s === 'spring' },
  tunnel: { name: '보너스 터널', icon: '🌈', when: () => true },
  animal: { name: '동물 만남', icon: '🐾', when: () => true }
};

/* == ui (dev1) == 공통 UI·전환·타이틀 수치와 색. CSS 쪽 짝은 css/base.css :root 변수 */
const ui = {
  wipeT: 0.3, popT: 0.22, popCloseT: 0.15, tabT: 0.18, tapSlop: 10, lockMs: 300, pressMs: 100, rollT: 0.4, bounceT: 0.3,
  titleLoadMin: 0.8, titleLoadMax: 3.0, titleDrop: 0.45, titleJump: 0.3, titleBlink: 1.2,
  genderPickT: 0.5, genderFade: 0.3, starGap: 0.25, starStart: 0.5,
  coinMax: 10, wipeClouds: 5, version: '0.2.0',
  /* 단일 정보원이 필요한 상태 이름 */
  firstMountain: 'bukhan', firstDiff: 'easy'
};
const BASE_ITEMS = { hat: 'hat_base', top: 'top_base', bottom: 'bot_base', shoes: 'sho_base', pack: 'pak_base' };
const SLOT_IDS = ['hat', 'top', 'bottom', 'shoes', 'pack', 'tool'];
const SLOT_NAME = { hat: '모자', top: '상의', bottom: '하의', shoes: '신발', pack: '배낭', tool: '도구' };
/* 아이템 id 접두사 → 부위. 접두사만으로 부위를 알 수 있다(PITCH 5-2) */
const SLOT_PREFIX = { hat: 'hat', top: 'top', bot: 'bottom', sho: 'shoes', pak: 'pack', tol: 'tool' };
/* v1 → v2 이전 대응표(PITCH 5-2 하단) */
const V1_SET_TO_ITEM = { sp1: 'hat_breeze', sp2: 'pak_azalea', sp3: 'sho_sprout', sp4: 'hat_cherry', su1: 'hat_splash', su2: 'sho_yellow', su3: 'pak_firefly', su4: 'top_spray', fa1: 'hat_reed', fa2: 'top_maple', fa3: 'bot_pine', fa4: 'pak_sunset', wi1: 'hat_pompom', wi2: 'top_snowman', wi3: 'sho_skate', wi4: 'hat_bear' };
const V1_GEAR_TO_ITEM = { boots: 'sho_boots', gloves: 'tol_gloves', lamp: 'tol_lamp', spikes: 'tol_spikes', poles: 'tol_poles', rain: 'top_rain', flask: 'pak_flask', snack: 'pak_lunch', hotpack: 'tol_hotpack', tongs: 'tol_tongs' };
const ITEM_MAX_LV = 7;
/* 색(캔버스용). 아트 바이블 0-4 ~ 0-9 */
const UIC = {
  ink: '#4a2c1a', outer: '#2a1d14', shadow: '#4a2c1a33', dim: '#4a2c1a99', muted: '#8a6e5c', white: '#ffffff', hi: '#ffffff73',
  skyTop: '#3fa9f5', skyBot: '#b5e6ff',
  cloud: '#ffffff', cloudD: '#d6e9fa', sun: '#ffe27a', sunD: '#ffc94d', sunL: '#fff6c8', sunGlow: '#fff6c866',
  grass: '#58d65a', grassD: '#34a34a', grassL: '#9bea8a', farHill: '#86c9a0', farHillD: '#6aae86',
  leaf: '#78c97a', leafD: '#4fa35a', leafL: '#a8e3a0', wood: '#b98a5e', woodD: '#8f6a46', woodL: '#d9b48a',
  rock: '#c4c0d0', rockD: '#9d98b2', rockL: '#e4e1ec', dirt: '#e8b77a', dirtD: '#c68a52', snow: '#f4f9ff', snowD: '#a3c4ec',
  coral: '#ff7a6b', coralD: '#d94f45', mint: '#4fd1b0', mintD: '#27a285', sunBtn: '#ffc94d', sunBtnD: '#e0992a', sky: '#6aa8ff', plum: '#b784ff',
  cream: '#fff3d6', creamD: '#ebd3a8', paper: '#fffdf6', blush: '#ff829699', flower: '#ff6f9c', petal: '#ffd1dc',
  logoTop: '#fff6c8', logoBot: '#ffc94d', logoThick: '#e0992a', ribbon: '#ff7a6b', ribbonD: '#d94f45',
  bush: '#4fa35a', furBlush: '#ff8f86'
};
/* 등급 테두리(PITCH 5-3, SCREENS 7-3). 키는 한글 등급명 */
const GRADE_UI = {
  '일반': { band: '#a9a4b8', inner: '#f1eff5' }, '고급': { band: '#4cc46a', inner: '#e6f8ea' }, '희귀': { band: '#4a9bff', inner: '#e4f0ff' },
  '영웅': { band: '#a05cff', inner: '#f1e6ff' }, '전설': { band: '#ff9a1f', inner: '#fff0dc' }
};
const GRADE_ALIAS = { normal: '일반', common: '일반', uncommon: '고급', good: '고급', rare: '희귀', epic: '영웅', hero: '영웅', legend: '전설', legendary: '전설' };
/* == items (dev3) == 장비·상점 수치. 아이템 정의(js/items.js)는 이 값만 읽는다(G-06). */
BAL.gear = {
  slots: ['hat', 'top', 'bottom', 'shoes', 'pack', 'tool'],
  maxLv: { normal: 3, good: 4, rare: 5, epic: 6, legend: 7 },
  upCostBase: { normal: 50, good: 100, rare: 200, epic: 400, legend: 500 },
  price: { normal: { acorn: 400 }, good: { acorn: 800 }, rare: { acorn: 1800 }, epic: { acorn: 4000, shard: 70 }, legend: { shard: 180 } },
  reductionCap: 0.7,
  lockMs: 300, flyMs: 300, tapSlop: 10
};
BAL.shop = {
  crateEnabled: false, cratePrice: 1000,
  crateOdds: { normal: 0.40, good: 0.40, rare: 0.15, epic: 0.05, legend: 0 }, crateDupRefund: 0.5
};
/* == /items == */

/* == map/camp (dev2) == 월드맵·마을 수치와 색 (SCREENS 5·6절, 0-3~0-5). 화면 코드는 읽기만 한다. */
const MP = {
  ink: '#4a2c1a', shadow: '#4a2c1a33', hl: '#ffffff73', white: '#ffffff', outer: '#2a1d14', muted: '#8a6e5c',
  sea: '#5bb8f0', seaD: '#3b8fd0', seaL: '#e8f7ff', seaFoam: '#e8f7ff99',
  sand: '#ffe8b0', sandD: '#e8c27a', cliff: '#c68a52', cliffD: '#8f6a46',
  road: '#e8b77a', roadD: '#c68a52', roadL: '#f6d7a8',
  wood: '#b98a5e', woodD: '#8f6a46', woodL: '#d9b48a',
  rock: '#c4c0d0', rockD: '#9d98b2', rockL: '#e4e1ec',
  leaf: '#78c97a', leafD: '#4fa35a', leafL: '#a8e3a0',
  cloud: '#ffffff', cloudD: '#d6e9fa', sun: '#ffe27a', sunD: '#ffc94d', sunL: '#fff6c8', sunGlow: '#fff6c866',
  snow: '#f4f9ff', snowD: '#a3c4ec', ice: '#cdeaff', iceD: '#9cceeb',
  coral: '#ff7a6b', coralD: '#d94f45', mint: '#4fd1b0', mintD: '#27a285', roofSun: '#ffc94d', roofSunD: '#e0992a',
  cream: '#fff3d6', creamD: '#ebd3a8', paper: '#fffdf6', paperD: '#efe6d2', gold: '#ffe08a',
  glass: '#a3d8ff', glassD: '#76b9ee', blush: '#ff829699', warn: '#ffd23f', warnD: '#e0a800',
  lockBg: '#e9e4f0', lockBgD: '#cfc7de', lockIc: '#8a7f9e',
  pink: '#ff6f9c', pinkL: '#ffd1dc', petal: '#ffb7c5', petalD: '#f08aa5',
  suL: '#3fb68b', suD: '#2a8e6a', melon: '#ff6b6b', melonD: '#d94f55', seed: '#4a2c1a',
  faL: '#ff9f43', faD: '#e06a2a', faRed: '#e8505b', faRedD: '#c23a45', ginkgo: '#ffd23f', ginkgoD: '#e0a800', chestnut: '#8a5230', chestnutD: '#6b3d22',
  wiL: '#2e8f6b', wiD: '#1f6e50', scarf: '#ff6a90', scarfD: '#e04a72', ember: '#ff9f43', emberGlow: '#ff9f4366',
  dotEasy: '#4fd1b0', dotNormal: '#ffc94d', dotHard: '#ff7a6b',
  fur: '#e08f4f', furD: '#c47238', furCream: '#fbe9c6', furCreamD: '#ecd2a2', hatRed: '#e5483f', hatPink: '#ff7fa8',
  badger: '#a9a4a0', badgerD: '#8a8480', badgerDark: '#5f5a57', straw: '#e8c27a', strawD: '#c9a35a',
  hedge: '#8a5230', hedgeD: '#6b3d22', otter: '#b98a5e', otterD: '#8f6a46', ranger: '#4fd1b0', rangerD: '#27a285',
  vest: '#8f6a46', apron: '#ff7a6b', apronD: '#d94f45', nose: '#5a3320', tooth: '#fffaf0'
};
const WMC = {
  w: 2400, h: 1640, isl: { cx: 1200, cy: 820, rx: 1050, ry: 640, p: 1.6, n: 120, wob: 0.018 }, sandW: 24, cliffH: 40, roadW: 36, roadWob: 12,
  waveDx: 190, waveDy: 130, waveW: 38, seaMargin: 120,
  friction: 5, stopV: 20, rubber: 0.3, returnT: 0.25, camT: 0.6, seasonT: 0.5, camUp: 40, pressT: 0.15, pressS: 0.92, shakeT: 0.4, noteShakeT: 0.3,
  mw0: 110, mw1: 180, mtop0: 400, mtop1: 2000, mh: 0.8, snowCap: 1400,
  bw: 76, bh: 52, br: 16, tail: 12, tailGap: 14, bounceT: 0.8, bounceA: 4, labelH: 28, labelGap: 8, labelPad: 9,
  cloudW: [380, 460], cloudH: [250, 300], cloudBob: 3, cloudBobT: 4, cloudCells: [262, 213], revealT: 1.2, revealSpark: 20, revealPan: 0.6, leaveFar: 260,
  pathDot: 6, pathGap: 14, hutW: 74,
  counts: { spring: { tree: 12, bush: 10, flower: 46 }, summer: { tree: 10, parasol: 3, flower: 20 }, fall: { tree: 14, ginkgo: 4, pile: 8, flower: 16 }, winter: { tree: 12, snowman: 3, flower: 26 } },
  treeH: [62, 90], bushH: [34, 46], snowmanH: 58, parasolH: 74, pileW: 40
};
const CPC = {
  panelW: 356, panelPad: 16, signW: 300, signH: 96, signSwingT: 0.8, signSwing: 0.105,
  mtnW: 340, mtnH: 220, mtnX: 0.55, mtnBase: 300, groundY: 300, bldBase: 330, npcFoot: 404, npcH: 84, heroH: 180, heroX: 0.34, heroFoot: 500, petH: 64, petDx: 96, petFoot: 504,
  bldX: [0.20, 0.50, 0.80], dropPx: 20, dropT: 0.3, dropGap: 0.06, waveGap: 0.35, waveT: 1.4,
  bubbleT: 3, bubbleMaxW: 260, hopT: 0.5, petHopT: 1.2, runT: 0.5, runSpeed: 520, lockMs: 300,
  partMax: { spring: 20, summer: 14, fall: 20, winter: 30 }, skyT: 0.3, diffTargets: { easy: 0, normal: 2, hard: 3 }
};
/* == /map/camp == */
Object.assign(UIC, { fur: '#e08f4f', furD: '#c47238', belly: '#fbe9c6', bellyD: '#ecd2a2', capM: '#e5483f', capMD: '#c23631', capF: '#ff7fa8', capFD: '#e65f8a', bow: '#ff5c93', bowD: '#e03c75',
  acornBody: '#d6965a', acornCap: '#8f5a32', starY: '#ffd23f', starYD: '#e0a800', sunIcon: '#ffe066', mapleRed: '#e8505b', iceIcon: '#a9d6f5', empty: '#d9d2c4', packO: '#f0a830', packT: '#43b6a8', jacketM: '#4a8fe0', jacketF: '#ffc93c' });
