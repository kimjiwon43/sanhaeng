'use strict';
/* 공통: 유틸, 저장, 오디오, 캔버스, 화면 레지스트리·라우터, fit, 게임 시계, 입력 */
/* ===== 유틸 ===== */
const $ = s => document.querySelector(s);
/* 키보드로 하는 기기인지: 안내 문구를 키 이름으로 바꾼다 */
const KEYS = !matchMedia('(pointer:coarse)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
function hex(c) { const n = parseInt(c.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function mix(a, b, t) { const A_ = hex(a), B_ = hex(b); return `rgb(${A_.map((v, i) => Math.round(lerp(v, B_[i], t))).join(',')})`; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
function makeRng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ===== 저장 v2 (SCREENS 1-4, G-16) ===== */
const SAVE_KEY = 'sanhaeng_app_v2', SAVE_KEY_V1 = 'sanhaeng_app_v1';
let NOSAVE = false;
const slotOf = id => { const m = /^([a-z]{3})_[a-z0-9]+$/.exec(id); return m ? SLOT_PREFIX[m[1]] || null : null; };
function freshSave() {
  const items = {}; for (const k in BASE_ITEMS) items[BASE_ITEMS[k]] = 1;
  return { v: 2, gender: null, acorns: BAL.startAcorns, shards: BAL.startStars, items, equip: Object.assign({}, BASE_ITEMS, { tool: null }), equipped: { set: 'base', gear: [] }, cleared: {}, stickers: [], badges: 0, lastPlay: null, seenZones: ['spring'] };
}
function validClear(c) { if (!c || typeof c !== 'object') return false; for (const k in c) { if (!MTN[k]) return false; const d = c[k]; if (!d || typeof d !== 'object') return false; for (const dd in d) { if (!DIFF[dd] || !(d[dd] >= 0 && d[dd] <= 3)) return false; } } return true; }
function validSave(o) {
  try {
    if (!o || o.v !== 2) return false;
    if (!(o.gender === null || o.gender === 'm' || o.gender === 'f')) return false;
    if (!Number.isFinite(o.acorns) || !Number.isFinite(o.shards) || o.acorns < 0 || o.shards < 0) return false;
    if (!o.items || typeof o.items !== 'object') return false;
    for (const id in o.items) { const lv = o.items[id]; if (!slotOf(id) || !Number.isInteger(lv) || lv < 1 || lv > ITEM_MAX_LV) return false; if (typeof ITEMS !== 'undefined' && !ITEMS[id]) return false; }
    for (const k in BASE_ITEMS) if (o.items[BASE_ITEMS[k]] !== 1) return false;
    if (!o.equip) return false;
    for (const sl of SLOT_IDS) { const id = o.equip[sl]; if (id === null && sl === 'tool') continue; if (!id || !o.items[id] || slotOf(id) !== sl) return false; }
    if (!validClear(o.cleared)) return false;
    if (!Array.isArray(o.stickers) || !(o.badges >= 0)) return false;
    if (o.lastPlay !== null && !(o.lastPlay && MTN[o.lastPlay.mid] && DIFF[o.lastPlay.diff])) return false;
    if (!Array.isArray(o.seenZones) || !o.seenZones.every(z => SEASONS[z])) return false;
    return true;
  } catch (e) { return false; }
}
function validV1(o) {
  try {
    if (!o || o.v !== 1) return false;
    if (!(o.gender === null || o.gender === 'm' || o.gender === 'f')) return false;
    if (!Number.isFinite(o.acorns) || !Number.isFinite(o.stars) || o.acorns < 0 || o.stars < 0) return false;
    if (!Array.isArray(o.owned) || !o.owned.every(id => SET[id])) return false;
    if (!Array.isArray(o.gear) || !o.gear.every(id => GEARBY[id])) return false;
    const e = o.equipped; if (!e || !SET[e.set] || !Array.isArray(e.gear) || !validClear(o.cleared)) return false;
    return true;
  } catch (e) { return false; }
}
/* v1 → v2 (한 번). v1 키는 지우지 않는다 */
function migrateV1(o) {
  const n = freshSave(); n.gender = o.gender; n.acorns = o.acorns; n.shards = o.stars; n.cleared = o.cleared;
  n.stickers = Array.isArray(o.stickers) ? o.stickers : []; n.badges = o.badges > 0 ? o.badges : 0;
  const add = id => { if (id && !n.items[id]) n.items[id] = 1; };
  o.owned.forEach(sid => add(V1_SET_TO_ITEM[sid])); o.gear.forEach(gid => add(V1_GEAR_TO_ITEM[gid]));
  const es = V1_SET_TO_ITEM[o.equipped.set]; if (es) n.equip[slotOf(es)] = es;
  o.equipped.gear.forEach(gid => { const id = V1_GEAR_TO_ITEM[gid], sl = id && slotOf(id); if (sl && (n.equip[sl] === null || n.equip[sl] === BASE_ITEMS[sl]) && n.items[id]) n.equip[sl] = id; });
  n.seenZones = SEASON_IDS.filter(z => z === 'spring' || stars(MOUNTAINS.find(m => m.season === SEASON_IDS[SEASON_IDS.indexOf(z) - 1] && m.idx === 4).id, 'easy', n) >= 1);
  return n;
}
function readJson(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
/* 화면 코드 일부가 아직 v2 이전 필드(save.equipped)를 읽는다: 없으면 채워 넣는다 */
function compatSave(s) {
  if (!s.equipped || !SET[s.equipped.set]) s.equipped = { set: 'base', gear: [] };
  if (!Array.isArray(s.equipped.gear)) s.equipped.gear = [];
  /* 난이도가 산 고정으로 바뀌기 전 저장값: 그 산의 최고 기록을 그 산 난이도로 옮긴다 */
  for (const id in s.cleared) {
    const m = MTN[id]; if (!m) continue;
    const rec = s.cleared[id], best = Math.max(rec[m.diff] || 0, ...Object.values(rec).map(v => +v || 0));
    if (best > (rec[m.diff] || 0)) rec[m.diff] = best;
  }
  return s;
}
function loadSave() {
  const v2 = readJson(SAVE_KEY); if (validSave(v2)) return compatSave(v2);
  const v1 = readJson(SAVE_KEY_V1);
  if (!v2 && validV1(v1)) { const n = migrateV1(v1); if (validSave(n)) { try { localStorage.setItem(SAVE_KEY, JSON.stringify(n)); } catch (e) { } return n; } }
  return freshSave();
}
function persist() { if (NOSAVE) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(state.save)); } catch (e) { } }
function resetSave() { state.save = freshSave(); persist(); }
const stars = (mid, d, sv) => { const c = (sv || state.save).cleared[mid]; return (c && c[d]) || 0; };
const DBG = { unlockAll: false, sheet: false };
/* 보너스 산행(일출·야간): 모든 산을 한 번씩 오르면 열린다 */
const bonusOpen = () => DBG.unlockAll || MOUNTAINS.every(m => { const c = state.save.cleared[m.id]; return c && Object.values(c).some(v => v > 0); });
const bonusLeft = () => MOUNTAINS.filter(m => { const c = state.save.cleared[m.id]; return !(c && Object.values(c).some(v => v > 0)); }).length;
const prevOf = m => m.idx > 0 ? MOUNTAINS.find(x => x.season === m.season && x.idx === m.idx - 1) : null;
/* 산마다 고정 난이도(m.diff). 한 계절 안 진행: 쉬움 → 보통 → 어려움.
   계절은 모두 처음부터 열려 있고, 보통은 쉬운 산 1곳, 어려움은 그 계절 쉬운 산을 모두 깨면 열린다. */
function zoneOpen(season) { return true; }   /* 사계절 모두 처음부터 열려 있다 */
function mountainOpen(m) {
  if (DBG.unlockAll) return true;
  if (m.diff === 'easy') return true;
  const easy = MOUNTAINS.filter(x => x.season === m.season && x.diff === 'easy');
  if (m.diff === 'normal') return easy.some(x => stars(x.id, 'easy') >= 1);      /* 쉬운 산을 하나라도 깨면 */
  return easy.every(x => stars(x.id, 'easy') >= 1);                              /* 어려운 산: 그 계절 쉬운 산을 모두 깨면 */
}
/* 화면 호환: 그 산의 고정 난이도만 연다 */
function diffOpen(m, d) { return d === m.diff && mountainOpen(m); }
/* 난이도 티어 이름 */
const tierOf = m => DIFF[m.diff];
/* 열렸는데 아직 구름 걷힘 연출을 안 본 계절(봄 제외 순서대로) */
const unseenZones = () => SEASON_IDS.filter(z => zoneOpen(z) && !state.save.seenZones.includes(z));
const state = { screen: 'title', save: loadSave(), season: 'spring', args: null, busy: false };
const heroEquip = () => Object.assign({}, state.save.equip);

/* ===== 오디오 (WebAudio 합성) ===== */
let AC = null, muted = false;
try { muted = localStorage.getItem('sanhaeng_app_mute') === '1'; } catch (e) { }
let musicOff = false;
try { musicOff = localStorage.getItem('sanhaeng_app_music') === '0'; } catch (e) { }
function audioWake() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); }
function tone(f, d, type = 'sine', v = 0.12, slide = 0, delay = 0) {
  if (!AC || muted) return; const t0 = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t0 + d);
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.001, t0 + d); o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + d + 0.02);
}
function noise(d, v = 0.15, lp = 800) {
  if (!AC || muted) return; const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; g.gain.value = v;
  s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
}
const SFX = {
  click: () => tone(660, 0.06, 'triangle', 0.08),
  jump: () => tone(380, 0.16, 'square', 0.06, 380),
  jump2: () => tone(560, 0.16, 'square', 0.06, 380),
  /* 콤보가 이어질수록 음이 올라간다 */
  coin: n => { const k = Math.pow(2, [0, 2, 4, 7, 9, 12][Math.min(5, Math.floor((n || 0) / 2))] / 12); tone(988 * k, 0.06, 'square', 0.05); tone(1480 * k, 0.1, 'square', 0.05, 0, 0.05); },
  dodge: n => tone(520 + Math.min(12, n || 0) * 40, 0.09, 'triangle', 0.09, 260),
  combo: () => { [784, 988, 1175, 1568].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, 0, i * 0.05)); },
  hit: () => { noise(0.25, 0.25, 600); tone(150, 0.25, 'sawtooth', 0.12, -90); },
  heal: () => { tone(520, 0.1, 'sine', 0.1); tone(780, 0.14, 'sine', 0.1, 0, 0.08); },
  buy: () => { [660, 880, 1100, 1320].forEach((f, i) => tone(f, 0.12, 'triangle', 0.09, 0, i * 0.07)); },
  nope: () => tone(180, 0.2, 'sawtooth', 0.08, -60),
  summit: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.28, 'triangle', 0.1, 0, i * 0.12)); },
  rumble: () => noise(0.5, 0.2, 300),
  warn: () => tone(880, 0.12, 'square', 0.05),
  sticker: () => { tone(700, 0.08, 'sine', 0.1); tone(1050, 0.12, 'sine', 0.1, 0, 0.07); },
  fall: () => { noise(0.3, 0.2, 500); tone(110, 0.3, 'sine', 0.15, -50); },
  splash: () => noise(0.3, 0.18, 1800),
  bark: () => { tone(420, 0.09, 'square', 0.07, -120); tone(380, 0.1, 'square', 0.07, -100, 0.12); },
  wipe: () => noise(0.5, 0.1, 1200),
  pop: () => tone(520, 0.1, 'triangle', 0.08, 260)
};
function sfx(n, a) { try { SFX[n] && SFX[n](a); } catch (e) { } }

/* ===== 렌더링 공통 ===== */
const cv = $('#cv'), cx = cv.getContext('2d'), STAGE = $('#stage');
let RES = 1;
let PT = false, W = BAL.W, H = BAL.H, OX = 0, CAMLEAD = BAL.camLead, CAMBASE = BAL.camBaseY, viewOf = 'title'; /* 논리 높이 540, 논리 폭 W = clamp(540×창비, 960, 1170) (SCREENS 1-1). 세로 화면의 타이틀·놀이만 H 가 창 전체 높이다 */
/* safe-area 논리 좌표: L/R/C/T/B 는 safe 경계(배경은 무시, 버튼·글자·HUD 는 이 안). 전역 T 는 게임 시계라 SAF 로 묶는다 */
const SAF = { L: 0, R: 960, C: 480, T: 0, B: 540, l: 0, r: 0, t: 0, b: 0 };
const fitHooks = [], stepHooks = [], screenHooks = [];
/* 캔버스 글자: 긴 언어는 폭에 맞게 크기를 줄인다 */
function fitFont(c, text, weight, size, maxW) { c.font = `${weight} ${size}px ${FONT}`; const w = c.measureText(text).width; if (w > maxW) c.font = `${weight} ${Math.floor(size * maxW / w)}px ${FONT}`; }
function outlineFill(c, fill, lw) { c.fillStyle = fill; c.fill(); c.lineWidth = lw || 4; c.strokeStyle = PAL.line; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }

/* ===== 화면 레지스트리 (G-03) =====
   Screens.register('id', { html?, enter?(life, args), exit?(), update?(dt), draw?(c, S), tick?(dt), season?(), back?(), primary?() })
   - html: 그 화면의 DOM. 등록 시 <section id="scr-id" class="scr"> 로 #modal 앞에 붙는다.
   - enter(life, args): 들어올 때. life.on(target, type, fn) / life.timeout(fn, ms) 로 건 것은 나갈 때 자동 해제.
   - update(dt)/draw(c,S): true 를 돌려주면 공통 갱신(날씨·FX·tick)/오버레이를 생략한다.
   - back(): Esc·뒤로 버튼. primary(): Enter/Space(버튼에 포커스가 없을 때). */
const Screens = (() => {
  const defs = {}; let cur = null, life = null;
  function makeLife() {
    const offs = [], timers = [];
    return {
      on(t, type, fn, opt) { t.addEventListener(type, fn, opt); offs.push(() => t.removeEventListener(type, fn, opt)); },
      timeout(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; },
      dispose() { offs.forEach(f => f()); timers.forEach(clearTimeout); offs.length = 0; timers.length = 0; }
    };
  }
  return {
    register(id, def) {
      if (defs[id]) throw new Error('화면 중복 등록: ' + id);
      defs[id] = def;
      if (def.html != null) { const s = document.createElement('section'); s.id = 'scr-' + id; s.className = 'scr'; s.innerHTML = def.html; $('#modal').before(s); def.root = s; }
    },
    get(id) { return defs[id]; },
    has(id) { return !!defs[id]; },
    each(fn) { for (const k in defs) fn(defs[k], k); },
    get current() { return cur; },
    leave() { if (cur && defs[cur].exit) defs[cur].exit(); if (life) life.dispose(); life = null; cur = null; },
    show(id) { if (!defs[id]) throw new Error('등록되지 않은 화면: ' + id); for (const k in defs) if (defs[k].root) defs[k].root.classList.toggle('on', k === id); },
    enter(id, args) { cur = id; life = makeLife(); if (defs[id].enter) defs[id].enter(life, args); }
  };
})();

/* ===== 화면 이동 (SCREENS 1-2, 10절 계약) =====
   go(screen, args?, opt?)  screen: title|gender|worldmap|camp|play|result|gear  (옛 이름 lobby·map → worldmap, shop → gear{tab:'shop'})
   args: { mid, diff, tab, filterTag, from }.  opt.tr: 'cloud'|'tab'|'cut' 로 전환을 고른다(생략하면 autoTr 표가 정한다). */
let T = 0;
const ALIAS = { lobby: 'worldmap', map: 'worldmap', shop: 'gear' };
const CLOUD_PAIRS = ['title>gender', 'title>worldmap', 'gender>play', 'worldmap>camp', 'camp>play', 'camp>worldmap', 'result>worldmap', 'result>camp', 'play>worldmap', 'play>camp'];
const TAB_PAIRS = ['worldmap>gear', 'gear>worldmap', 'gear>gear', 'camp>gear', 'gear>camp'];
function autoTr(from, to) { const k = from + '>' + to; return CLOUD_PAIRS.includes(k) ? 'cloud' : TAB_PAIRS.includes(k) ? 'tab' : 'cut'; }
let swapping = false;
function enterScreen(name, args) {
  Screens.leave(); state.screen = name; state.args = args || null; STAGE.dataset.screen = name; setView(name); Screens.show(name); CAM.x = CAM.y = 0; if (name !== 'play') FX.length = 0;
  screenHooks.forEach(f => f(name, args || {})); Screens.enter(name, args || {});
}
function go(name, args, opt) {
  opt = opt || {}; if (ALIAS[name]) { if (name === 'shop') args = Object.assign({ tab: 'shop' }, args); name = ALIAS[name]; }
  if (!Screens.has(name)) throw new Error('등록되지 않은 화면: ' + name);
  const run = () => { if (name === 'play' && args && args.mid) startPlay(args.mid, args.diff || 'easy'); else enterScreen(name, args); };
  const swap = () => { swapping = true; try { run(); } finally { swapping = false; } };
  if (swapping) return run();
  if (state.busy) return;
  const tr = opt.tr || autoTr(state.screen, name);
  if (tr === 'cloud' && !NOSAVE) return cloudWipe(swap);
  if (tr === 'tab' && !NOSAVE) return tabSwitch(swap, opt.dir || 1);
  swap();
}
function setSeason(id) { state.season = id; initWeather(SEASONS[id].particle); const s = Screens.get(state.screen); if (s && s.season) s.season(); sfx('click'); }
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
/* 토스트(1-5)는 kit.js 의 Toast. 옛 이름 유지 */
function toast(msg) { Toast(msg); }

/* ===== 메인 루프 ===== */
/* 화면마다 그림 크기가 다르다(세로 화면) */
function setView(name) { if (viewOf === name) return; viewOf = name; if (PT) fit(); }
function fit() {
  const iw = innerWidth, ih = Math.max(1, innerHeight), ar = iw / ih, was = PT; PT = ar < 0.8;   /* 세로 화면: 그림은 720×540, 그 아래 빈 자리에 버튼(css/portrait.css) */
  const run = PT && viewOf === 'play', B = BAL.H;   /* 세로 놀이: 창을 꽉 채운다. 앞이 보이는 거리(W-CAMLEAD=570)는 그대로 두고 뒤쪽만 줄여 그림을 키운다 */
  W = run ? 660 : PT ? 720 : clamp(Math.round(B * ar), 960, 1170); OX = (W - 960) / 2; CAMLEAD = run ? 90 : PT ? 150 : W > 960 ? Math.round(W * 0.3) : BAL.camLead;
  const s = run ? iw / W : PT ? Math.min(iw / W, ih / 1220) : Math.min(iw / W, ih / B), VH = PT ? Math.round(ih / s) : B;
  H = PT && (run || viewOf === 'title') ? VH : B; CAMBASE = run ? Math.round(H * 0.64) : BAL.camBaseY; cv.style.height = H + 'px'; STAGE.style.width = W + 'px'; STAGE.style.height = VH + 'px'; STAGE.classList.toggle('pt', PT); STAGE.style.transform = `translate(-50%,-50%) scale(${s})`; cv.style.width = W + 'px';
  /* safe-area: 화면 가장자리 인셋 중 레터박스가 이미 먹은 만큼을 뺀 뒤 논리 px 로 (?safe=위,오,아래,왼 CSS px 로 흉내 낼 수 있다) */
  const pr = getComputedStyle($('#safeProbe')), ins = DBG.safe || [parseFloat(pr.paddingTop) || 0, parseFloat(pr.paddingRight) || 0, parseFloat(pr.paddingBottom) || 0, parseFloat(pr.paddingLeft) || 0];
  const mx = (iw - W * s) / 2, my = (ih - VH * s) / 2;
  SAF.t = Math.max(0, ins[0] - my) / s; SAF.r = Math.max(0, ins[1] - mx) / s; SAF.b = Math.max(0, ins[2] - my) / s; SAF.l = Math.max(0, ins[3] - mx) / s;
  SAF.L = SAF.l; SAF.R = W - SAF.r; SAF.C = W / 2; SAF.T = SAF.t; SAF.B = H - SAF.b;
  const rs = STAGE.style; rs.setProperty('--s', s); rs.setProperty('--ox', OX + 'px'); rs.setProperty('--W', W + 'px');
  rs.setProperty('--sal', SAF.l + 'px'); rs.setProperty('--sar', SAF.r + 'px'); rs.setProperty('--sat', SAF.t + 'px'); rs.setProperty('--sab', SAF.b + 'px');
  RES = Math.max(1, Math.min(2, s * (window.devicePixelRatio || 1), Math.sqrt(3.2e6 / (W * H)))); cv.width = Math.round(W * RES); cv.height = Math.round(H * RES);
  fitHooks.forEach(f => f());
  if (was !== PT) { if (state.screen === 'camp') renderCamp(); else if (state.screen === 'gear') gearRender(); else if (state.screen === 'result') fitResult(); }
}
function draw() {
  const c = cx; c.setTransform(RES, 0, 0, RES, 0, 0); c.clearRect(0, 0, W, H); const sc = state.screen, S = SEASONS[state.season];
  const scr = Screens.get(sc);
  if (scr && scr.draw && scr.draw(c, S) === true) return;
  CAM.x = CAM.y = 0;
  if (DBG.sheet) drawPoseSheet(c);
  drawWeather(c); drawFx(c);
}
let last = 0;
function frame(now) { requestAnimationFrame(frame); step(Math.min(BAL.dtMax, (now - last) / 1000 || 0)); last = now; draw(); }
function step(dt) {
  T += dt; stepHooks.forEach(f => f(dt));
  const scr = Screens.get(state.screen);
  if (!(scr && scr.update && scr.update(dt) === true)) { updateWeather(dt, 0, 1); updateFx(dt); Screens.each(s => s.tick && s.tick(dt)); }
}
/* ===== 입력 (SCREENS 1-3) ===== */
function bindHold(id, down, up) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); audioWake(); try { b.setPointerCapture(e.pointerId); } catch (x) { } down(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => b.addEventListener(ev, up)); }
/* 탭 = 뗀 위치가 누른 위치에서 ui.tapSlop(논리 px) 이내. 그보다 멀면 드래그라 fn 이 아니라 onDrag 로 간다 */
function onTap(target, fn, life, onDrag) {
  let p = null; const k = () => STAGE.getBoundingClientRect().width / W;
  const dn = e => { p = { id: e.pointerId, x: e.clientX, y: e.clientY, drag: false }; };
  const mv = e => { if (!p || e.pointerId !== p.id) return; if (Math.hypot(e.clientX - p.x, e.clientY - p.y) / k() > ui.tapSlop) { p.drag = true; if (onDrag) onDrag(e, p); } };
  const up = e => { if (!p || e.pointerId !== p.id) return; const was = p; p = null; if (!was.drag && Math.hypot(e.clientX - was.x, e.clientY - was.y) / k() <= ui.tapSlop && !state.busy) fn(e); };
  const cn = () => { p = null; };
  const add = life ? (t, ty, f) => life.on(t, ty, f) : (t, ty, f) => t.addEventListener(ty, f);
  add(target, 'pointerdown', dn); add(target, 'pointermove', mv); add(target, 'pointerup', up); add(target, 'pointercancel', cn);
}
addEventListener('keydown', e => {
  audioWake();
  if (e.repeat) { if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && state.screen === 'play') e.preventDefault(); return; }
  if (state.busy) { e.preventDefault(); return; }
  if (typeof Pop !== 'undefined' && Pop.top()) { if (e.code === 'Escape') { e.preventDefault(); Pop.top().close(); } return; }
  if (document.getElementById('settingsOv')) { if (e.code === 'Escape') { e.preventDefault(); closeSettings(); } return; }
  if (state.screen === 'play' && G) {
    if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); jumpPress(); }
    else if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); slideDown(true); }
    else if (e.code === 'Escape' || e.code === 'KeyP') togglePause();
    return;
  }
  const scr = Screens.get(state.screen); if (!scr) return;
  if (e.code === 'Escape') { e.preventDefault(); if (scr.back) scr.back(); else if (typeof Nav !== 'undefined') Nav.back(); }
  else if (scr.key && scr.key(e)) e.preventDefault();
  else if ((e.code === 'Enter' || e.code === 'Space') && scr.primary && !(document.activeElement && /^(BUTTON|A|INPUT)$/.test(document.activeElement.tagName))) { e.preventDefault(); scr.primary(); }
});
addEventListener('keyup', e => { if (e.code === 'ArrowDown' || e.code === 'KeyS') slideDown(false); });
addEventListener('pointerdown', audioWake, { passive: true });
document.addEventListener('visibilitychange', () => { if (document.hidden && state.screen === 'play' && G && !G.paused) togglePause(true); });
addEventListener('blur', () => { if (state.screen === 'play' && G && !G.paused) togglePause(true); });
addEventListener('resize', fit);
/* 앱 전환·복귀(원스토어 뒤로가기 등) 뒤에 눌림 상태가 남아 입력이 먹통이 되지 않게 비운다 */
function resetInput() { try { if (typeof TP !== 'undefined') TP.clear(); if (G) G.slideHeld = false; } catch (e) { } }
['pageshow', 'focus', 'os-resume'].forEach(n => addEventListener(n, resetInput));
document.addEventListener('visibilitychange', () => { if (!document.hidden) resetInput(); });
