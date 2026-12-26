'use strict';
/* 화면: 놀이(러너). 스테이지 생성, 규칙, 그리기, HUD, 일시정지, 결과 처리 */
Screens.register('play', {
  html: `
 <div id="touch"></div>
 <div id="hpWrap"><div id="hpBar"></div><div id="hpTxt"></div></div>
 <div id="comboTxt"></div>
 <div id="hudRow"><span class="pill"><svg class="ico" viewBox="0 0 32 32"><path d="M16 29c-6 0-9-5-9-10h18c0 5-3 10-9 10z" fill="#d6965a" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 18c0-6 5-10 11-10s11 4 11 10z" fill="#8f5a32" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 8V4" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 14q3-3 6-3" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="23" r="1.8" fill="#3b2a38"/><circle cx="20" cy="23" r="1.8" fill="#3b2a38"/><circle cx="9.4" cy="25.6" r="2" fill="#ff8a9a" opacity=".75"/><circle cx="22.6" cy="25.6" r="2" fill="#ff8a9a" opacity=".75"/><path d="M14.4 25.6q1.6 1.8 3.2 0" stroke="#3b2a38" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg><b id="hAc">0</b></span><span class="pill"><svg class="ico" viewBox="0 0 32 32"><rect x="3.5" y="9" width="25" height="18" rx="7" fill="#fff" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><rect x="10" y="5" width="9" height="6" rx="3" fill="#ff8fb1" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="16" cy="18" r="6.4" fill="#bfe6ff" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="14" cy="17" r="1.2" fill="#3b2a38"/><circle cx="18.2" cy="17" r="1.2" fill="#3b2a38"/><path d="M14.4 19.6q1.6 1.5 3.2 0" stroke="#3b2a38" stroke-width="1.3" fill="none" stroke-linecap="round"/><circle cx="25" cy="13" r="1.4" fill="#ffd23f"/></svg><b id="hSt">0</b></span><span class="pill" id="hEv" style="display:none">🏷<b id="hEvV"></b></span></div>
 <div id="prog"><div id="progLine"><div id="progFill"></div></div><span class="mk" style="left:14px">${glyphSvg('🚩', 26)}</span><span class="mk" id="mkRest">${glyphSvg('🍜', 26)}</span><span class="mk" style="right:-12px;left:auto;transform:none">${glyphSvg('⛰️', 28)}</span><svg id="progMe" viewBox="0 0 34 34"><circle cx="17" cy="19" r="12.5" fill="#ffe3cc" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M4.6 17c0-7 5-11 12.4-11s12.4 4 12.4 11z" fill="#5fbf6a" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="17" cy="5.4" r="3.2" fill="#ffb347" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="12.4" cy="20" r="1.8" fill="#3b2a38"/><circle cx="21.6" cy="20" r="1.8" fill="#3b2a38"/><circle cx="9.6" cy="23.2" r="2.2" fill="#ff8a9a" opacity=".8"/><circle cx="24.4" cy="23.2" r="2.2" fill="#ff8a9a" opacity=".8"/><path d="M15 23.4q2 2 4 0" stroke="#3b2a38" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg></div>
 <div id="alt"></div>
 <div id="banner"></div>
 <div id="forkUi"><div class="forkB l"><span data-i18n="fork.key.up.${KEYS ? 'keys' : 'touch'}"></span><small data-i18n="fork.short"></small></div><div class="forkB r"><span data-i18n="fork.key.down.${KEYS ? 'keys' : 'touch'}"></span><small data-i18n="fork.loop"></small></div></div>
 <div id="hint"><div style="animation:bob 1s infinite">${glyphSvg('👆', 70)}</div><div data-i18n="hint.touch"></div></div>
 <div id="gateMsg"><div style="font-size:90px" id="gateIcon">${glyphSvg('⛓️', 90)}</div><p id="gateTxt"></p></div>
 <div id="restUi"></div>
 <div id="sortUi"></div>
 <div id="zoneL" class="zoneTip" data-i18n="zone.jump.${KEYS ? 'keys' : 'touch'}"></div><div id="zoneR" class="zoneTip" data-i18n="zone.slide.${KEYS ? 'keys' : 'touch'}"></div>
 <div id="coach" role="status"></div>
 <div id="skipTip" data-i18n="down.skip.${KEYS ? 'keys' : 'touch'}"></div>
 <div id="pauseOv"><div class="title" style="font-size:52px" data-i18n="pause.title"></div><button id="pResume" class="btn mint" data-i18n="pause.resume"></button><button id="pSet" class="btn sun" data-i18n="set.open"></button><button id="pQuit" class="btn paper" data-i18n="pause.quit"></button></div>
`,
  update(dt) { if (!G) return false; if (DBG.auto) autopilot(); updatePlay(dt); if (G) { updateWeather(dt, G.wind > 0 ? 260 : 0, (G.shower > 0 || G.blizz > 0) ? 2 : 1); if (!G.paused) updateFx(dt * G.ts); updateHud(); } return true; },
  draw(c) { if (!G) return false; drawPlay(c); return true; }
});
/* ===== 스테이지 생성 ===== */
const ST_STEP_W = BAL.stairStepW, ST_STEP_H = BAL.stairStepH;
/* 수입 활동 이름표 */
const LITTER_NAME = {}, LITTER_PAY = { can: 'payCan', bottle: 'payBottle', bag: 'payBag' };
['can', 'bottle', 'bag'].forEach(k => tr(LITTER_NAME, k, 'litter.' + k));
let CUR = null; // 현재 스테이지(지형 함수가 참조)
function stairRise(x) {
  if (!CUR) return 0; let r = 0;
  for (const z of CUR.zones) { if (!TERRAIN[z.t].stairs || x <= z.x) continue; const s = (Math.min(x, z.x + z.w) - z.x) / ST_STEP_W, k = Math.floor(s), f = s - k, e = clamp(f / 0.25, 0, 1); r += (k + e * e * (3 - 2 * e)) * ST_STEP_H; }
  return r;
}
const gYbase = x => -x * BAL.slope + 16 * Math.sin(x * 0.0105) + 7 * Math.sin(x * 0.027 + 1.3);
const gY = x => gYbase(x) - stairRise(x);
const SUNNY_SUMMER = Object.assign(Object.defineProperties({}, Object.getOwnPropertyDescriptors(SEASONS.summer)), { particle: 'none', terr: ['stones'], pal: Object.assign({}, SEASONS.summer.pal, { skyTop: '#1a8cff', skyBot: '#bdeeff' }) });
tr(SUNNY_SUMMER, 'gimmick', 'gimmick.sunny');
const zoneAt = (x) => { if (!CUR) return null; for (const z of CUR.zones) if (x >= z.x && x <= z.x + z.w) return z; return null; };
function genStage(m, dk) {
  const sunny = m.season === 'summer' && m.idx % 2 === 1, S = sunny ? SUNNY_SUMMER : SEASONS[m.season], D = DIFF[dk], rng = makeRng(hashStr(m.id + dk)), len = stageLen(m, dk), speed = stageSpeed(m, dk);
  const st = { m, dk, S, D, sunny, len, speed, restX: len * BAL.restPos, gate: null, obs: [], picks: [], zones: [], decor: [], events: [], animals: [], acornTotal: 0 };
  CUR = st; const R = (a, b) => a + rng() * (b - a), pickOf = a => a[Math.floor(rng() * a.length)];
  /* 첫 산을 처음 오를 때: 앞부분은 정해진 연습 길, 분리수거장과 동물 만남도 1분 안에 만나게 앞당긴다 */
  const debut = m.id === ui.firstMountain && dk === ui.firstDiff && !stars(m.id, dk), free = debut ? BAL.debutFree : BAL.startFree; st.debut = debut;
  const blocked = [[0, free], [st.restX - BAL.restClear, st.restX + BAL.restClear], [len - BAL.endFree, len + 500]];
  const stationAt = [debut ? BAL.debutStationPos : BAL.stationPos, 0.86];
  stationAt.forEach(f => blocked.push([Math.round(len * f) - 560, Math.round(len * f) + 420])); /* 분리수거장 자리는 비워 둔다 */
  if (D.gate) { const g = GATES[m.season]; st.gate = Object.assign(Object.create(g), { x: len * BAL.gatePos, w: BAL.gateLen }); st.zones.push({ t: 'gate', x: st.gate.x, w: st.gate.w }); blocked.push([st.gate.x - 700, st.gate.x + st.gate.w + 300]); }
  const overl = (a, b, c, d) => a < d && c < b;
  const slot = (w, pad) => { for (let i = 0; i < 40; i++) { const x = R(free + 200, len - BAL.endFree - w - 200); if (blocked.some(b => overl(x - pad, x + w + pad, b[0], b[1])) || st.zones.some(z => overl(x - 300, x + w + 300, z.x, z.x + z.w))) continue; return x; } return null; };
  // 발판 코스: 바위 계단·단차 넘기·틈 건너뛰기 (틈에 빠지면 앞 발판으로 돌아가 체력이 깎인다)
  st.ledges = []; st.courses = [];
  { const nCourse = isHardish(dk) ? 3 : dk === 'normal' ? 2 : 1;
    for (let ci = 0; ci < nCourse; ci++) {
      const n = 3 + Math.min(2, m.idx) + (dk === 'easy' ? 0 : 1), x0 = slot(n * 440 + 300, 150); if (x0 == null) continue;
      let cx = x0 + 200, ph = 0; const list = [];
      for (let i = 0; i < n; i++) { const w = Math.round(R(170, 250)), up = i === 0 ? R(50, 90) : R(-60, 62), h = clamp(Math.round(ph + up), 50, 135), gap = Math.round(R(120, 175)); list.push({ x: Math.round(cx), w, h }); cx += w + gap; ph = h; }
      list.forEach(l => { l.ci = ci; st.ledges.push(l); });
      const last = list[list.length - 1]; st.courses.push({ x0: list[0].x, x1: last.x + last.w });
      blocked.push([x0 - 250, last.x + last.w + 250]);
    } }
  // 계단
  const sl = isHardish(dk) ? BAL.stairLenHard : BAL.stairLen;
  for (let i = 0; i < D.stairN; i++) { const w = (i === 0 && dk === 'easy') ? BAL.stairLen : sl; const x = slot(w, 0); if (x != null) st.zones.push({ t: S.stairT, x, w }); }
  // 계절 지형
  const terrKinds = S.terr.slice(0, D.terrN);
  terrKinds.forEach(t => {
    const n = isHardish(dk) ? 2 : 1;
    for (let i = 0; i < n; i++) { let w = 900; if (t === 'stones') { const gaps = dk === 'easy' ? 2 : dk === 'normal' ? 3 : 4; w = gaps * (BAL.stoneGap + BAL.stoneLen) + BAL.stoneLen; }
      const x = slot(w, 0); if (x != null) st.zones.push({ t, x, w, gaps: t === 'stones' ? w : 0 }); }
  });
  st.zones.sort((a, b) => a.x - b.x);
  // 이벤트
  const pool = Object.keys(EVENTS).filter(k => EVENTS[k].when(m.season, dk) && !(k === 'shower' && sunny)); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  if (debut) { pool.splice(pool.indexOf('animal'), 1); pool.unshift('animal'); }
  const slots = debut ? [BAL.debutAnimalPos, 0.22, 0.42, 0.6, 0.66, 0.9] : [0.13, 0.22, 0.33, 0.42, 0.6, 0.66, 0.9];
  const used = []; let tunnelDone = false;
  for (const id of pool) {
    if (st.events.length >= D.events) break;
    for (const f of slots) {
      const x = Math.round(f * len); const ext = id === 'tunnel' ? BAL.tunnelT * speed : id === 'alarm' ? BAL.alarmT * speed : id === 'animal' ? BAL.animalLen : id === 'trash' ? BAL.trashTime * speed : 700;
      if (used.some(u => Math.abs(u - x) < BAL.eventGap + 300)) continue;
      if (Math.abs(x - st.restX) < BAL.eventExcl + 300 || (st.gate && x > st.gate.x - BAL.eventExcl - ext && x < st.gate.x + st.gate.w + BAL.eventExcl)) continue;
      if (x + ext > len - BAL.endFree) continue;
      if (st.courses.some(q => overl(x - 150, x + ext + 150, q.x0, q.x1))) continue;
      if (st.zones.some(z => overl(x - 100, x + ext + 100, z.x, z.x + z.w) && (id === 'tunnel' || id === 'animal' || id === 'helper' || id === 'fork' || id === 'trash'))) continue;
      used.push(x); st.events.push({ id, x, ext, done: false, state: 0, t: 0, kind: id === 'animal' ? pickAnimal(S.id, rng) : null }); blocked.push([x - 100, id === 'tunnel' || id === 'animal' ? x + ext + 100 : x + 300]); break;
    }
  }
  st.events.sort((a, b) => a.x - b.x);
  // 장애물·도토리
  const gapBase = BAL.gapByLv[m.idx] * D.gap; let x = free;
  const addAcorn = (ax, az) => { st.picks.push({ k: 'acorn', x: Math.round(ax), z: az, got: false }); }; /* 도토리 길: 점프·숙이기 위치를 알려 준다 */
  const inBlocked = (xx) => blocked.some(b => xx > b[0] && xx < b[1]);
  while (x < len - BAL.endFree) {
    if (inBlocked(x)) { const b = blocked.find(b => x > b[0] && x < b[1]); x = b[1] + 40; continue; }
    const zn = zoneAt(x); const tz = zn && zn.t; let k;
    if (tz === 'stones') { x = zn.x + zn.w + gapBase * 0.4; continue; }
    const opts = ['rock', 'rock', 'root', 'branch', 'big', 'arc', 'line', 'combo', 'combo', 'triple'];
    if (D.roll) opts.push('roll'); if (D.fall || (m.season === 'spring' && dk !== 'easy')) opts.push('fall');
    if (m.season === 'fall' && tz === 'leaf') opts.push('pit', 'pit');
    k = pickOf(opts);
    if (k === 'big' && zn && TERRAIN[tz].slip) k = 'rock';
    if ((k === 'combo' || k === 'triple') && (tz || dk === 'easy' && m.idx === 0)) k = 'rock'; /* 연속 패턴은 지형 구간·첫 쉬운 산에는 없음 */
    if (k === 'pit' && !(tz === 'leaf')) k = 'rock';
    if (k === 'branch' && m.season === 'winter') k = 'frost';
    const mk = (o) => { st.obs.push(o); };
    if (k === 'rock') { mk({ k: 'rock', x, w: 50, z0: 0, z1: 60 }); for (let i = 0; i < 6; i++) addAcorn(x - 100 + i * 40, 28 + 85 * Math.sin(Math.PI * i / 5)); }
    else if (k === 'root') { mk({ k: 'rock', x, w: 74, z0: 0, z1: 42, root: true }); for (let i = 0; i < 5; i++) addAcorn(x - 80 + i * 40, 28 + 70 * Math.sin(Math.PI * i / 4)); }
    else if (k === 'big') { mk({ k: 'big', x, w: BAL.bigW, z0: 0, z1: BAL.bigH }); for (let i = 0; i < 5; i++) addAcorn(x - 80 + i * 40, BAL.bigH + 50); }
    else if (k === 'branch' || k === 'frost') { mk({ k, x, w: 130, z0: 60, z1: 140 }); for (let i = 0; i < 5; i++) addAcorn(x - 70 + i * 36, 22); }
    else if (k === 'roll') { mk({ k: 'roll', x: x + BAL.rollTrig + 500, trig: x, w: 44, z0: 0, z1: 78, vx: 0, on: false, rot: 0 }); for (let i = 0; i < 4; i++) addAcorn(x + 60 + i * 40, 24); }
    else if (k === 'fall') { mk({ k: 'fall', x: x + 100, w: 58, z0: 0, z1: 82, state: 0, t: 0, rz: 520 }); for (let i = 0; i < 4; i++) addAcorn(x - 100 + i * 36, 24); }
    else if (k === 'pit') { mk({ k: 'pit', x, w: 80, z0: 0, z1: 0 }); for (let i = 0; i < 5; i++) addAcorn(x - 70 + i * 35, 30 + 80 * Math.sin(Math.PI * i / 4)); }
    else if (k === 'combo') { /* 점프 → 곧바로 숙이기 */ mk({ k: 'rock', x, w: 50, z0: 0, z1: 60 }); for (let i = 0; i < 6; i++) addAcorn(x - 100 + i * 40, 28 + 85 * Math.sin(Math.PI * i / 5)); const bk = m.season === 'winter' ? 'frost' : 'branch'; mk({ k: bk, x: x + 400, w: 130, z0: 60, z1: 140 }); for (let i = 0; i < 5; i++) addAcorn(x + 330 + i * 36, 22); x += 420; }
    else if (k === 'triple') { /* 징검 점프 3연속 */ for (let j = 0; j < 3; j++) { mk({ k: 'rock', x: x + j * 270, w: 50, z0: 0, z1: 60 }); for (let i = 0; i < 4; i++) addAcorn(x + j * 270 - 60 + i * 40, 30 + 80 * Math.sin(Math.PI * i / 3)); } x += 560; }
    else if (k === 'arc') { for (let i = 0; i < 8; i++) addAcorn(x + i * 38, 26 + 100 * Math.sin(Math.PI * i / 7)); }
    else { for (let i = 0; i < 6; i++) addAcorn(x + i * 38, 26); }
    x += gapBase * (0.85 + rng() * 0.4);
  }
  // 출발하자마자 주울 도토리. 첫 산행은 점프 → 숙이기 → 혼자 점프 순서로 하나씩 만난다
  const lead = (x0, n) => { for (let i = 0; i < n; i++) st.picks.push({ k: 'acorn', x: x0 + i * 40, z: 26, got: false, bonus: true }); };
  lead(330, 7);
  if (debut) {
    const arc = x => { for (let i = 0; i < 6; i++) st.picks.push({ k: 'acorn', x: x - 100 + i * 40, z: 28 + 85 * Math.sin(Math.PI * i / 5), got: false, bonus: true }); };
    st.obs.push({ k: 'rock', x: 980, w: 50, z0: 0, z1: 60, teach: 'jump' }, { k: 'branch', x: 1720, w: 130, z0: 60, z1: 140, teach: 'slide' }, { k: 'rock', x: 2300, w: 50, z0: 0, z1: 60 }, { k: 'rock', x: 2760, w: 74, z0: 0, z1: 42, root: true });
    arc(980); lead(1240, 5); lead(1640, 5); lead(1960, 4); arc(2300); arc(2760);
  }
  // 발판 위·틈 위 도토리, 발판 근처 장애물 정리
  st.ledges.forEach((l, i, a) => { for (let j = 0; j < 3; j++) addAcorn(l.x + l.w * (0.2 + j * 0.3), l.h + 34); const nx = a[i + 1]; if (nx && nx.ci === l.ci) { const gx = l.x + l.w, gw = nx.x - gx, hh = Math.max(l.h, nx.h) + 70; for (let j = 0; j < 4; j++) addAcorn(gx + gw * (j + 0.5) / 4, hh + 40 * Math.sin(Math.PI * (j + 0.5) / 4)); } });
  st.obs = st.obs.filter(o => !st.courses.some(q => o.x > q.x0 - 200 && o.x < q.x1 + 200));
  // 징검다리 위 도토리
  st.zones.filter(z => z.t === 'stones').forEach(z => { const n = Math.round((z.w - BAL.stoneLen) / (BAL.stoneGap + BAL.stoneLen)); for (let i = 0; i < n; i++) for (let j = 0; j < 5; j++) addAcorn(z.x + BAL.stoneLen + i * (BAL.stoneGap + BAL.stoneLen) - 90 + j * 38, 30 + 90 * Math.sin(Math.PI * j / 4)); });
  // 낙엽 구덩이 외 가을 구간이 비면 구덩이 보강
  if (m.season === 'fall') st.zones.filter(z => z.t === 'leaf').forEach(z => { if (!st.obs.some(o => o.k === 'pit' && o.x > z.x && o.x < z.x + z.w)) st.obs.push({ k: 'pit', x: z.x + z.w * 0.5, w: 80, z0: 0, z1: 0 }); });
  // 필수 구간 안: 봄=작은 낙석
  if (st.gate && m.season === 'spring') for (let i = 0; i < 3; i++) st.obs.push({ k: 'fall', x: st.gate.x + 350 + i * 400, w: 52, z0: 0, z1: 78, state: 0, t: 0, rz: 520 });
  // 이벤트 소품·보너스
  const evT = st.events;
  evT.forEach(ev => {
    if (ev.id === 'tunnel') { const n = 30; for (let i = 0; i < n; i++) st.picks.push({ k: 'acorn', x: ev.x + 160 + i * (ev.ext - 320) / n, z: 30 + 70 * Math.sin(i * 0.6) + 40, got: false, bonus: true }); st.obs = st.obs.filter(o => !(o.x > ev.x - 100 && o.x < ev.x + ev.ext + 100)); }
    if (ev.id === 'animal') { st.obs = st.obs.filter(o => !(o.x > ev.x - 100 && o.x < ev.x + ev.ext + 100)); st.picks = st.picks.filter(p => !(p.x > ev.x - 100 && p.x < ev.x + ev.ext + 100)); ev.ax = ev.x + ev.ext * 0.5; }
    if (ev.id === 'helper') { ev.npc = ev.x + 500; st.obs = st.obs.filter(o => Math.abs(o.x - ev.npc) > 400); }
    if (ev.id === 'trash') { for (let i = 0; i < BAL.trashN; i++) st.picks.push({ k: 'trash', x: ev.x + 200 + i * ((BAL.trashTime * speed - 500) / BAL.trashN), z: i % 2 ? 30 : 120, got: false, bonus: true }); }
    if (ev.id === 'spring') { st.obs = st.obs.filter(o => Math.abs(o.x - ev.x) > 250); }
  });
  st.obs = st.obs.filter(o => !(Math.abs(o.x - st.restX) < BAL.restClear)); st.picks = st.picks.filter(p => Math.abs(p.x - st.restX) > BAL.restClear * 0.8 || p.bonus);
  clearOverlaps(st);
  // 도토리 수 정리: 길이 250px당 1개 기준으로 상한
  const accs = st.picks.filter(p => p.k === 'acorn' && !p.bonus); const target = Math.round(len / BAL.acornPer);
  if (accs.length > target) { const rm = new Set(); while (accs.length - rm.size > target) rm.add(Math.floor(rng() * accs.length)); const kill = new Set([...rm].map(i => accs[i])); st.picks = st.picks.filter(p => !kill.has(p)); }
  // 물·간식
  const waterEvery = BAL.waterEvery / (m.season === 'summer' ? BAL.summerWaterMul : 1);
  for (let wx = waterEvery * 0.6; wx < len - 800; wx += waterEvery) { const xx = wx + R(-150, 150); if (Math.abs(xx - st.restX) < 300 || (zoneAt(xx) && zoneAt(xx).t === 'stones')) continue; st.picks.push({ k: 'water', x: xx, z: 30, got: false }); }
  for (let sx = BAL.snackEvery * 0.55; sx < len - 800; sx += BAL.snackEvery) { const xx = sx + R(-150, 150); if (Math.abs(xx - st.restX) < 300) continue; st.picks.push({ k: 'snack', x: xx, z: 30, got: false }); }
  st.picks.forEach(p => { if (p.k === 'acorn' && !p.bonus) st.acornTotal++; });
  // 배경 소품
  /* 배경을 빽빽하게: 나무·덤불·꽃 + 길 위에 다른 등산객 */
  for (let dx = 150; dx < len + 700; dx += R(74, 165)) {
    const r = rng(), k = r < 0.40 ? 'tree' : r < 0.63 ? 'bush' : r < 0.80 || debut && dx < free ? 'flower' : 'hiker';   /* 연습 길에는 장애물로 헷갈릴 등산객을 세우지 않는다 */
    st.decor.push({ k, x: dx, s: k === 'tree' ? 0.9 + rng() * 0.6 : 0.7 + rng() * 0.5, v: Math.floor(rng() * 3), ph: rng() * 6.28, col: ['#6aa8ff', '#ff9d8c', '#4fd1b0', '#c98adf', '#ffd23f'][Math.floor(rng() * 5)] });
  }
  /* 장애물 둘레에는 덤불·등산객을 두지 않는다: 멀리서도 넘을 것만 보이게 */
  st.decor = st.decor.filter(d => d.k !== 'bush' && d.k !== 'hiker' || !st.obs.some(o => Math.abs((o.k === 'roll' ? o.x - 500 : o.x) - d.x) < 130));
  // ===== 수입 활동: 길에 흩어진 쓰레기 · 분실물 · 분리수거장 =====
  const LK = ['can', 'bottle', 'bag'];
  for (let tx = BAL.startFree + 500; tx < len - 900; tx += BAL.litterEvery * (0.75 + rng() * 0.55)) {
    if (Math.abs(tx - st.restX) < BAL.restClear * 0.7) continue;
    const kd = LK[Math.floor(rng() * LK.length)];
    st.picks.push({ k: 'litter', kind: kd, x: Math.round(tx), z: 24, got: false });
  }
  st.stations = stationAt.map(f => ({ x: Math.round(len * f), done: false }));
  st.station = st.stations[0]; /* 이벤트·그리기에서 쓰는 대표값 */
  st.stations.forEach(sc => { st.obs = st.obs.filter(o => !(o.x > sc.x - 260 && o.x < sc.x + 420)); });
  const LP = ['glove', 'necklace', 'wallet', 'hat', 'camera', 'key'];
  for (let i = LP.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [LP[i], LP[j]] = [LP[j], LP[i]]; }   /* 판마다 다른 물건·다른 주인 */
  for (let i = 0; i < BAL.lostN; i++) {
    const kd = LP[i % LP.length]; let lx = Math.round(len * (i === 0 ? 0.3 : 0.8) + R(-700, 700));
    if (Math.abs(lx - st.restX) < 500) lx += lx < st.restX ? -700 : 700;
    if (st.gate && Math.abs(lx - st.gate.x) < 900) lx = st.gate.x - 1100 - i * 300;
    if (lx < 600) continue;
    st.picks.push({ k: 'lost', kind: kd, x: lx, z: 30, got: false });
  }
  st.trashTotal = st.picks.filter(p => p.k === 'litter').length;
  st.lostTotal = st.picks.filter(p => p.k === 'lost').length;
  // 터널 구간(전체 구간 참조용)
  st.tunnels = evT.filter(e => e.id === 'tunnel').map(e => [e.x, e.x + e.ext]);
  return st;
}
/* 피할 수 없는 겹침 정리: 징검다리 둘레의 장애물을 치우고, 장애물 사이에 착지·반응할 거리를 남긴다.
   굴러오는 돌은 놓인 자리가 아니라 플레이어와 만나는 자리로 계산한다. */
function clearOverlaps(st) {
  const water = st.zones.filter(z => z.t === 'stones');
  const meet = o => o.k === 'roll' ? o.trig + (o.x - o.trig) * st.speed / (st.speed + BAL.rollSpeed) : o.x;
  const kept = []; let edge = -1e9, rolled = false;
  st.obs.slice().sort((a, b) => meet(a) - meet(b)).forEach(o => {
    const x = meet(o);
    if (water.some(z => x > z.x - BAL.waterClear && x < z.x + z.w + BAL.obsClear)) return;
    if (x - o.w / 2 - edge < (o.k === 'roll' || rolled ? BAL.rollClear : BAL.obsClear)) return;
    edge = x + o.w / 2; rolled = o.k === 'roll'; kept.push(o);
  });
  st.obs = kept;
}
/* 낙석 경보의 돌이 떨어질 자리: 다른 장애물·징검다리·돌담·쉼터와 겹치면 피할 수 없으니 더 앞의 빈 자리를 찾는다 */
function alarmSpot(st, x0) {
  for (let x = x0; x < x0 + 900; x += 60) {
    if (x > st.len - BAL.endFree || Math.abs(x - st.restX) < BAL.restClear || st.stations.some(s => Math.abs(s.x - x) < 420)) continue;
    if (st.zones.some(z => z.t === 'stones' && x > z.x - BAL.waterClear && x < z.x + z.w + BAL.obsClear)) continue;
    if (st.courses.some(q => x > q.x0 - 350 && x < q.x1 + 250)) continue;
    if (st.obs.some(o => Math.abs((o.k === 'roll' && !o.on ? o.trig + (o.x - o.trig) * 0.7 : o.x) - x) < 300)) continue;
    return x;
  }
  return 0;
}
/* ===== 능력치 ===== */
/* 배낭 수납 칸: 배낭 종류 + 강화 레벨(1레벨당 +1). 장비 화면 없이도 저장값을 그대로 읽는다 */
function bagCap() {
  const sv = state.save, id = (sv.equip && sv.equip.pack) || 'pak_base';
  const base = BAL.PACK_CAP[id] || BAL.litterMax, lv = (sv.items && sv.items[id]) || 1;
  return base + Math.max(0, lv - 1) * BAL.litterCapLv;
}
function calcStats(season) {
  const sv = state.save, set = SET[sv.equipped.set], on = set.season === season, g = new Set(sv.equipped.gear);
  const ns = Gear.calcStats(sv.equip, sv.items, season); ns.tags.forEach(t => g.add(t));
  let abt = on ? set.ability.type : 'none', abv = on ? set.ability.value : 0; const f = ns.fx;
  if (abt === 'none') { if (f.reviveHp) { abt = 'revive'; abv = f.reviveHp; } else if (f.glide) { abt = 'glide'; abv = f.glide; } else if (f.frostGuard) { abt = 'frost'; abv = f.frostGuard; } else if (f.splashGuard) { abt = 'splash'; abv = f.splashGuard; } }
  return { set, g, abt, abv, hpMax: ns.hpMax, fx: ns.fx, drainCut: ns.drainCut };
}
/* ===== 플레이 상태 ===== */
let G = null;
const keys = { jump: false, slide: false };
function startPlay(mid, dk) {
  setView('play');
  const m = MTN[mid], st = genStage(m, dk), ST = calcStats(m.season), rng = makeRng((Math.random() * 1e9) | 0);
  initWeather(st.S.particle); FX.length = 0;
  G = { m, dk, st, ST, S: st.S, D: st.D, speed: st.speed, px: 0, z: 0, vz: 0, jumps: 0, vx: 0, sliding: false, slideT: 0, slideHeld: false, hp: ST.hpMax, hpMax: ST.hpMax, money: 0, bonus: 0, bag: { trash: [], lost: [] }, bagCap: bagCap(), fullT: 0, sorted: 0, delivered: 0, stationDone: false, stickers: {}, badges: 0, evLog: [],
    invuln: 0, stumble: 0, slow: 0, shake: 0, flash: 0, t: 0, ts: 1, phase: 'run', phaseT: 0, paused: false, wind: 0, windWarn: 0, windNext: 6, heat: 0, heatNext: 12, blizz: 0, blizzNext: 14, shower: 0,
    slipBack: 0, slipFwd: 0, wasAir: false, hits: 0, revived: false, splashUsed: false, frostLeft: ST.abt === 'frost' ? ST.abv : 0, glide: ST.abt === 'glide' ? ST.abv : 0, forkT: 0, loopDrain: 1, tunnelOn: false,
    camX: -CAMLEAD, camY: gY(0) - CAMBASE, restTaken: false, swipeT: 0, gatePassed: false, banner: '', bannerT: 0, rng, pitStop: 0, ice: false, alarm: null, helpT: 0, trash: null, animalFail: false, msg: '', hasJumped: false, noHit: true, lastTerr: '', combo: 0, comboT: 0, comboBest: 0, dodges: 0, hitBy: {}, stop: 0, coach: null, coachOn: st.debut && !NOSAVE && !coachSeen() };
  hideCoach(); if (st.debut) G.windNext = 26;
  // 이른 일몰(가을)·폭염 등 시작 안내
  if (m.season === 'summer') { G.heatNext = st.sunny ? 4 : 8; banner(_t(st.sunny ? 'banner.sunny' : 'banner.rainy'), 2.4, st.sunny ? '#ffe27a' : '#bfe0ff'); }
  metrics.start(mid, { mode: dk, first: st.debut });
  state.screen = 'play'; go('play');
  banner(st.debut ? _t('banner.goal', { peak: m.peak }) : `${m.name} · ${DIFF[dk].name}`, st.debut ? 2.8 : 2); if (dk === 'night') setTimeout(() => G && G.dk === 'night' && banner(_t('banner.night'), 2.2, '#c8d0ff'), 2100); else if (dk === 'dawn') setTimeout(() => G && G.dk === 'dawn' && banner(_t('banner.dawn'), 2.2, '#ffd0a8'), 2100);
  $('#restUi').style.display = 'none'; $('#sortUi').style.display = 'none'; $('#forkUi').style.display = 'none'; $('#gateMsg').style.display = 'none'; $('#pauseOv').style.display = 'none';
  { let seen = tutDone('jump'); try { seen = seen || localStorage.getItem('sanhaeng_app_hint') === '1'; } catch (e) { } if (!seen && !NOSAVE) { const h = $('#hint'); h.style.display = 'flex'; setTimeout(() => h.style.display = 'none', 2800); try { localStorage.setItem('sanhaeng_app_hint', '1'); } catch (e) { } } }
  const mk = $('#mkRest'); mk.style.left = `calc(14px + (100% - 28px) * ${BAL.restPos})`;
  /* HUD: 도토리 → 수입(원) + 들고 있는 분리수거/분실물 */
  const p0 = document.querySelector('#hudRow .pill');
  if (p0) {
    p0.innerHTML = `<svg class="ico" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11.5" fill="#ffe27a" stroke="#4a2c1a" stroke-width="2.6"/><path d="M12.4 11.2 16 18.6 19.6 11.2M12.4 20.8 16 13.4 19.6 20.8" stroke="#8a5a2a" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><b id="hAc">0</b>`;
    if (!document.getElementById('hBag')) p0.insertAdjacentHTML('afterend', '<span class="pill" id="hBagP"><svg class="ico" viewBox="0 0 32 32"><path d="M9 12h14l-2 15H11z" fill="#cfe8ff" stroke="#4a2c1a" stroke-width="2.4" stroke-linejoin="round"/><path d="M12 12V9.4h8V12" stroke="#4a2c1a" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M14 17v7M18 17v7" stroke="#4a2c1a" stroke-width="1.6" stroke-linecap="round" opacity=".6"/></svg><b id="hBag">0</b></span>');
  }
}
/* ===== 쉼터: 쉬기 / 간식 사기 / 그냥 가기 ===== */
const REST_SHOP = [
  { id: 'gimbap', ico: '🍙', price: 30, ok: () => G.hp < G.hpMax, buy() { heal(30); } },
  { id: 'water', ico: '💧', price: 15, ok: () => G.hp < G.hpMax, buy() { heal(12); } },
  { id: 'cocoa', ico: '☕', price: 40, ok: () => true, buy() { G.coolT = 25; } }
];
REST_SHOP.forEach(it => { tr(it, 'name', 'rest.' + it.id); tr(it, 'desc', 'rest.' + it.id + 'Desc'); });
function showRestUi(shop) {
  const u = $('#restUi'); if (!G) return; u.style.display = 'flex';
  const pct = Math.round(G.hp / G.hpMax * 100);
  u.innerHTML = '<div class="rbox"><div class="rtitle">' + _t('rest.title') + '</div><div class="rinfo">' + _t('rest.info', { hp: Math.round(G.hp), max: Math.round(G.hpMax), pct, money: G.money }) + '</div>' +
    '<div class="rbtns"><button data-a="rest" class="rb a">' + _t('rest.rest', { n: BAL.restHeal }) + '</button>' +
    '<button data-a="shop" class="rb b">' + _t('rest.shop') + '</button>' +
    '<button data-a="go" class="rb c">' + _t('rest.go') + '</button></div>' +
    (shop ? '<div class="rshop">' + REST_SHOP.map(it => { const can = G.money >= it.price && it.ok(); return '<button data-b="' + it.id + '" class="si"' + (can ? '' : ' disabled') + '><span class="sico">' + it.ico + '</span><b>' + it.name + '</b><small>' + it.desc + '</small><em>' + _t('money', { n: it.price }) + '</em></button>'; }).join('') + '</div>' : '') + '</div>';
  u.dataset.shop = shop ? '1' : '';
}
$('#restUi').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || !G || G.phase !== 'rest' || G.restChoice) return;
  if (t.dataset.b) { const it = REST_SHOP.find(i => i.id === t.dataset.b); if (it && G.money >= it.price && it.ok()) { G.money -= it.price; it.buy(); sfx('coin'); } showRestUi(true); return; }
  const a = t.dataset.a;
  if (a === 'shop') { showRestUi(!$('#restUi').dataset.shop); sfx('click'); return; }
  if (a === 'rest') { G.restChoice = 'rest'; G.phaseT = 0; banner(_t('rest.ramen'), 1.4, '#ffe08a'); }
  else if (a === 'go') { G.restChoice = 'go'; enterRun(1); banner(_t('rest.skip'), 1.2, '#ffcf6a'); }
  $('#restUi').style.display = 'none'; sfx('click');
});
/* ===== 분리수거장: 들고 온 쓰레기를 내가 직접 맞는 통에 넣어야 돈이 된다 ===== */
const BIN_INFO = { can: { ico: '🥫' }, bottle: { ico: '🍾' }, bag: { ico: '🛍️' } }, BIN_ORDER = ['can', 'bottle', 'bag'], _sprUrl = {};
function spriteUrl(name, idx) { const k = name + idx; if (_sprUrl[k]) return _sprUrl[k]; const l = Sprites.get(name), im = l && l[idx]; if (!im) return ''; return (_sprUrl[k] = im.toDataURL()); }
const sortItemHtml = k => { const u = k === 'can' ? spriteUrl('props-items', 4) : k === 'bottle' ? spriteUrl('props-items', 3) : ''; return u ? '<img src="' + u + '" alt="">' : '<span>' + BIN_INFO[k].ico + '</span>'; };
function startSort(sc) {
  sc.done = true;
  if (!G.bag.trash.length) { popText(sc.x, gY(sc.x) - 150, _t('sort.empty'), '#cfe8ff', false, 22); return; }
  G.phase = 'sort'; haltPlayer(); G.sortSt = { ok: 0, bad: 0, sum: 0, streak: 0, msg: '' };
  sfx('click'); banner(_t('sort.found'), 1.6, '#dff3e4'); showSortUi();
}
function showSortUi() {
  const u = $('#sortUi'), s = G.sortSt, cur = G.bag.trash[0]; if (!s || !cur) return; u.style.display = 'flex';
  u.innerHTML = '<div class="sbox"><div class="stitle">' + _t('sort.title') + '</div><div class="sinfo' + (s.wrong ? ' bad' : '') + '">' + (s.msg || _t('sort.ask')) + '</div>' +
    '<div class="sitem">' + sortItemHtml(cur) + '<small>' + _t('sort.left', { name: LITTER_NAME[cur], n: G.bag.trash.length }) + '</small></div>' +
    '<div class="sbins">' + BIN_ORDER.map((k, i) => '<button class="sbin" data-bin="' + k + '"><img src="' + spriteUrl('bins', i) + '" alt=""><b>' + _t('bin.' + k) + '</b><em>+' + _t('money', { n: BAL[LITTER_PAY[k]] }) + '</em></button>').join('') + '</div>' +
    '<button class="sskip" data-skip="1">' + _t('sort.skip') + '</button></div>';
}
function endSort() {
  const s = G.sortSt; $('#sortUi').style.display = 'none'; enterRun(0.8); G.sortSt = null;
  if (s && (s.ok || s.bad)) {
    popText(G.px, gY(G.px) - 130, s.sum ? _t('sort.gain', { n: s.sum }) : _t('sort.fail'), s.sum ? '#7dffc1' : '#ffb3a7', false, 28); if (s.ok) burst(G.px, gY(G.px) - 60, 14, '#cfe8ff', 200, 'spark');
    banner(_t('sort.done', { ok: s.ok, bad: s.bad ? _t('sort.bad', { n: s.bad }) : '', sum: s.sum }), 2.2, '#dff3e4'); G.evLog.push(() => _t('sort.log', { ok: s.ok, bad: s.bad ? _t('sort.logBad', { n: s.bad }) : '', sum: s.sum }));
  }
}
$('#sortUi').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || !G || G.phase !== 'sort' || !G.sortSt) return; const s = G.sortSt;
  if (t.dataset.skip) { sfx('click'); endSort(); return; }
  const k = t.dataset.bin, cur = G.bag.trash[0]; if (!k || !cur) return;
  G.bag.trash.shift();
  if (k === cur) { s.streak++; const pay = (BAL[LITTER_PAY[cur]] || BAL.payCan) + Math.min(3, s.streak - 1) * 3; G.money += pay; s.sum += pay; s.ok++; G.sorted++; sfx('buy'); s.wrong = false; s.msg = _t('sort.right', { name: LITTER_NAME[cur], n: pay, streak: s.streak > 1 ? _t('sort.streak', { n: s.streak }) : '' }); }
  else { s.streak = 0; s.bad++; sfx('nope'); s.wrong = true; s.msg = _t('sort.wrong', { name: LITTER_NAME[cur], bin: _t('bin.' + cur) }); }
  if (!G.bag.trash.length) endSort(); else showSortUi();
});
function banner(text, t, color) { G.banner = text; G.bannerT = t || 2; const b = $('#banner'); b.textContent = text; b.style.display = 'block'; b.style.background = color || 'var(--sun)'; }
function terrFx(id) {
  const T = TERRAIN[id], ST = G.ST, g = ST.g; let speed = T.speed || 1, jump = T.jump || 1, drain = T.drain || 1;
  if (id === 'rainMud' && g.has('boots')) speed = BAL.mudSpeedBoots;
  if (T.slip && g.has('boots')) jump = 1 - (1 - jump) * BAL.bootsHalf;
  if (id === 'thawMud' && ST.abt === 'mud') jump = Math.max(jump, ST.abv);
  const F = ST.fx || {};
  if (id === 'thawMud' && F.thawJump) jump = Math.max(jump, F.thawJump);
  if (id === 'wetRock' && F.wetJump) jump = Math.max(jump, F.wetJump);
  if (id === 'leaf' && F.leafJump) jump = Math.max(jump, F.leafJump);
  if (id === 'ice' && F.iceJump) jump = Math.max(jump, F.iceJump);
  if (id === 'deepSnow') { if (F.snowSpeed) speed = Math.max(speed, F.snowSpeed); if (F.snowJump) jump = Math.max(jump, F.snowJump); }
  if (id === 'rainMud' && F.mudSpeed) speed = Math.max(speed, F.mudSpeed);
  if (T.slip && F.slipCut) jump = 1 - (1 - jump) * (1 - F.slipCut);
  if (id === 'wetRock' && ST.abt === 'wet') jump = Math.max(jump, ST.abv);
  if (id === 'leaf' && ST.abt === 'leaf') jump = Math.max(jump, ST.abv);
  if (id === 'ice') { if (ST.abt === 'ice') jump = Math.max(jump, ST.abv); if (g.has('spikes')) jump = Math.max(jump, 0.95); }
  if (id === 'deepSnow' && ST.abt === 'snow') speed = Math.max(speed, ST.abv);
  if (T.stairs) { drain = g.has('poles') ? BAL.stairPole : BAL.stairMul; if (F.stairMul) drain = Math.min(drain, F.stairMul); speed = 0.92; }
  if (id === 'gate') { if (G.S.id === 'summer') jump = 0.9; if (G.S.id === 'winter') jump = 0.95; }
  return { speed, jump, drain };
}
const cutF = (base, cut) => 1 + (base - 1) * cut;
function curJumpMul() {
  const z = zoneAt(G.px); let e = terrFx(z ? z.t : 'dirt'), j = e.jump;
  if (G.wind > 0) j = Math.min(j, BAL.windJump);
  if (G.shower > 0) { let w = BAL.showerWetJump; if (G.ST.g.has('boots')) w = 1 - (1 - w) * BAL.bootsHalf; if (G.ST.abt === 'wet') w = Math.max(w, G.ST.abv); if (G.ST.fx.wetJump) w = Math.max(w, G.ST.fx.wetJump); j = Math.min(j, w); }
  return j;
}
function jumpPress(src) {
  if (!G || G.paused) return;
  if (G.phase === 'down') { skipDown(); return; }
  if (G.coach) { if (G.coach.k !== 'jump') { coachNudge(); return; } G.coach.o.taught = true; coachDone('jump'); }
  if (G.phase === 'fork') { if (src !== 'tap') chooseFork('S'); return; }
  if (G.phase !== 'run') return;
  if (G.jumps > 0 && G.vz <= 0 && G.z <= floorAt(G.px) + 0.5) G.jumps = 0;   /* 땅에 서 있는데 점프 횟수가 남은 상태는 있을 수 없다 */
  if (G.jumps >= BAL.maxJumps) { G.jbuf = 0.22; return; }   /* 공중에서 연타한 탭은 버리지 않고 잠깐 들고 있다가 착지 직후 점프로 쓴다 */
  G.jbuf = 0; IN.jmp++; IN.dirty = true;
  G.slideHeld = false; G.swipeT = 0; for (const q of TP.values()) if (q.cls === 'hold') q.cls = 'spent';   /* 점프하면 얹어 둔 슬라이드 누름은 풀어서 점프가 잘리지 않게 한다 */
  const first = G.jumps === 0, mul = curJumpMul();
  G.vz = (first ? BAL.jumpV : BAL.jump2V) * Math.sqrt(mul); G.jumps++; G.sliding = false; G.hasJumped = true;
  const sy = gY(G.px);
  if (first) { burst(G.px, sy, 6, '#fff', 90, 'puff'); sfx('jump'); } else { fx({ x: G.px, y: sy - G.z, kind: 'ring', size: 16, color: '#fff', life: 0.35 }); sfx('jump2'); }
  if (G.ev && G.ev.id === 'animal') G.animalFail = true;
}
/* 쉼터·분리수거장처럼 멈추는 구간에 들어갈 때: 땅에 서서 속도·점프 횟수·숙이기를 모두 비운다(공중에서 들어와도 jumps 가 남지 않게) */
function haltPlayer() { G.vx = 0; G.vz = 0; G.z = floorAt(G.px); G.jumps = 0; G.sliding = false; G.slideHeld = false; G.slideT = 0; G.swipeT = 0; G.glide = G.ST.abt === 'glide' ? G.ST.abv : 0; }
/* 멈춘 구간 → 달리기로 돌아오는 단 하나의 문. 입력 잔상(숙이기 유지·쓸기 타이머·눌린 손가락)을 비우고 무적 시간을 준다 */
function enterRun(inv) { haltPlayer(); TP.clear(); G.phase = 'run'; G.invuln = Math.max(G.invuln, inv); }
function slideDown(v) { if (!G) return; if (v && G.coach && G.coach.k === 'jump') { coachNudge(); return; } if (v && G.phase === 'fork') { chooseFork('L'); return; } if (v && G.phase !== 'run') return; G.slideHeld = v; if (v) G.slideT = 0; }
/* ===== 첫 산행 안내: 첫 바위와 첫 나뭇가지 앞에서 시간을 멈추고, 맞는 조작을 하면 이어진다 ===== */
function coachSeen() { try { return localStorage.getItem('sanhaeng_coach') === '1'; } catch (e) { return false; } }
function hideCoach() { $('#coach').style.display = 'none'; delete STAGE.dataset.coach; if (G) G.coach = null; }
function coachNudge() { sfx('nope'); $('#coach').animate([{ marginLeft: '-14px' }, { marginLeft: '14px' }, { marginLeft: '-8px' }, { marginLeft: '0' }], 260); }
function coachDone(k) {
  hideCoach(); metrics.log('tutorial', { step: k, result: 'done' }); popText(G.px, gY(G.px) - G.z - 130, _t('coach.good'), '#7dffc1', false, 34); sfx('heal');
  if (k === 'slide') { G.coachOn = false; try { localStorage.setItem('sanhaeng_coach', '1'); } catch (e) { } }
}
function coachStep() {
  const o = G.st.obs.find(o => o.teach && !o.taught); if (!o) return false;
  const jump = o.teach === 'jump', d = o.x - G.px;
  if (d < -(o.w / 2 + BAL.halfW + 4)) { o.taught = true; if (!jump) coachDone('slide'); return false; }
  if (d > (jump ? BAL.coachJump : BAL.coachSlide)) return false;
  if (jump ? G.z > 0 : G.slideHeld) { if (G.coach) hideCoach(); return false; }
  if (!G.coach) {
    G.coach = { k: o.teach, o }; const c = $('#coach'); c.innerHTML = _t('coach.' + o.teach + (KEYS ? '.keys' : '.touch')); c.style.display = 'block'; G.bannerT = 0; $('#banner').style.display = 'none'; STAGE.dataset.coach = o.teach; sfx('warn');
    if (!o.shown) { o.shown = true; metrics.log('tutorial', { step: o.teach, result: 'shown' }); }
  }
  return true;
}
/* ===== 콤보: 도토리를 줍거나 장애물을 넘길 때마다 이어지고, 부딪히거나 쉬면 끊긴다 ===== */
function addCombo() {
  G.combo++; G.comboT = BAL.comboT; G.comboBest = Math.max(G.comboBest, G.combo);
  if (G.combo % BAL.comboStep) return;
  G.money += BAL.comboPay; sfx('combo'); const sy = gY(G.px) - G.z; popText(G.px + 40, sy - 150, _t('pop.comboPay', { n: G.combo, p: BAL.comboPay }), '#ff9a3c', false, 32); burst(G.px, sy - 60, 14, '#ffe27a', 230, 'spark');
}
function dodge(o) {
  G.dodges++; addCombo(); sfx('dodge', G.combo); const low = o.k === 'branch' || o.k === 'frost', sy = gY(G.px) - G.z;
  popText(G.px, sy - 112, _t(low ? 'pop.duck' : 'pop.hop'), '#fff', false, 24); burst(G.px, sy - 30, 5, low ? '#bfe6ff' : '#ffe27a', 130, 'spark');
}
/* 구조 장면은 한 번 본 뒤 넘길 수 있다: 바로 다시 뛰게 */
function skipDown() {
  if (!G || G.phase !== 'down' || G.phaseT < BAL.skipAfter) return;
  if (G.fallRes) { if (!(G.rs && G.rs.c)) payAirlift(); endFallRescue(); } else finishPlay('rescue');
}
function hitP(dmg, kind, o) {
  if (G.invuln > 0 || G.phase !== 'run') return;
  if (o && o.teach && G.coachOn) { G.invuln = 0.6; return; }   /* 연습 장애물은 아프지 않다 */
  if (o) o.hit = true;
  G.combo = 0;
  if (G.ST.abt === 'frost' && G.sliding && G.frostLeft > 0 && (kind === 'frost' || kind === 'rock' || kind === 'branch')) { G.frostLeft--; G.invuln = 0.5; popText(G.px, gY(G.px) - 100, _t('pop.immune'), '#a9d6f5'); sfx('heal'); return; }
  let mul = 1; { const F = G.ST.fx; if (F.hazardCut && (kind === 'rock' || kind === 'fall' || kind === 'roll')) mul -= F.hazardCut; if (F.rollCut && kind === 'roll') mul -= F.rollCut; } if (G.ST.abt === 'roll' && (kind === 'roll')) mul -= 0.5;
  mul = Math.max(1 - BAL.reductionCap, mul);
  const d = dmg * mul; G.hp -= d; G.invuln = BAL.invuln; G.stumble = BAL.stumbleT; G.shake = BAL.shakeT; G.hits++; G.noHit = false; if (G.alarm) G.alarm.hit = true; G.stop = BAL.hitStop; G.hitBy[kind] = (G.hitBy[kind] || 0) + 1;
  if (kind === 'frost') G.flash = 0.5;
  sfx('hit'); const sy = gY(G.px) - G.z; burst(G.px, sy - 40, 8, '#ffd23f', 180, 'spark'); popText(G.px, sy - 110, '-' + Math.round(d), '#ff6b7a');
  if (G.hp <= 0) onHpZero(kind);
}
/* why: 마지막에 체력을 0으로 만든 것(플레이 지표) */
function onHpZero(why) {
  if (G.ST.abt === 'revive' && !G.revived) { G.revived = true; G.hp = G.ST.abv; G.invuln = 2; popText(G.px, gY(G.px) - 120, _t('pop.revive'), '#ffb7c5', false, 30); sfx('summit'); return; }
  G.why = why; G.hp = 0; G.phase = 'down'; G.phaseT = 0; sfx('nope');
}
function heal(v) {
  v = Math.round(v); G.hp = Math.min(G.hpMax, G.hp + v); sfx('heal'); const sy = gY(G.px) - G.z - 100;
  for (let i = 0; i < 3; i++) fx({ x: G.px - 20 + i * 20, y: sy + 40, vy: -70 - i * 15, kind: 'heart', size: 8, life: 0.8 }); popText(G.px, sy, '+' + v, '#7dffc1');
}
/* 지름길: 갈림길 뒤의 빈 구간만 줄인다. 돌담 발판·징검다리는 모양 그대로 앞으로 당겨야 건널 수 있다 */
function shortcutMap(st, f) {
  const rigid = st.courses.map(q => [q.x0 - 350, q.x1 + 250]).concat(st.zones.filter(z => z.t === 'stones').map(z => [z.x - 300, z.x + z.w + 100])).sort((a, b) => a[0] - b[0]);
  return x => {
    if (x <= f) return x;
    let free = x - f, done = f;
    for (const [a, b] of rigid) { const lo = Math.max(a, done), hi = Math.min(b, x); if (hi > lo) { free -= hi - lo; done = hi; } }
    return x - free * (1 - BAL.forkShort);
  };
}
function chooseFork(c) {
  const ev = G.ev; if (!ev) return; const f = ev.x, st = G.st; G.ev = null; G.ts = 1; G.phase = 'run'; $('#forkUi').style.display = 'none'; ev.done = true;
  if (c === 'S') {
    const sc = shortcutMap(st, f);
    st.courses.forEach((q, ci) => { const dx = sc(q.x0) - q.x0; q.x0 += dx; q.x1 += dx; st.ledges.forEach(l => { if (l.ci === ci) l.x += dx; }); });
    st.stations.forEach(s => { s.x = sc(s.x); });
    st.obs.forEach(o => { o.x = sc(o.x); if (o.trig) o.trig = sc(o.trig); }); st.picks.forEach(p => p.x = sc(p.x)); st.zones.forEach(z => { z.x = sc(z.x); });
    st.events.forEach(e => { if (!e.done && e !== ev) { e.x = sc(e.x); if (e.npc) e.npc = sc(e.npc); if (e.ax) e.ax = sc(e.ax); } }); st.restX = sc(st.restX); if (st.gate) st.gate.x = sc(st.gate.x); st.len = sc(st.len); st.decor.forEach(d => d.x = sc(d.x));
    const extra = []; st.picks.forEach(p => { if (p.k === 'acorn' && p.x > f && p.x < f + 3000 && Math.random() < 0.5) extra.push({ k: 'acorn', x: p.x + 20, z: p.z + 20, got: false, bonus: true }); }); st.picks.push(...extra);
    st.zones = st.zones.filter(z => z.t === 'gate' || !(z.x > f + 100 && z.x < f + 1700)); st.zones.push({ t: G.S.stairT, x: f + 300, w: BAL.stairLen }); st.zones.sort((a, b) => a.x - b.x);
    st.tunnels = st.events.filter(e => e.id === 'tunnel').map(e => [e.x, e.x + e.ext]);
    clearOverlaps(st);
    G.evLog.push(() => _t('fork.tookShort')); banner(_t('fork.short.banner'), 2, '#ff9d8c');
  } else {
    G.loopDrain = 0.9; const ax = f + 1800;
    if (ax < st.len - 2500 && !st.courses.some(q => ax - 150 < q.x1 && ax + BAL.animalLen + 150 > q.x0) && Math.abs(ax - st.restX) > 1200 && !(st.gate && ax > st.gate.x - 1200)) { st.obs = st.obs.filter(o => !(o.x > ax - 100 && o.x < ax + BAL.animalLen + 100)); st.picks = st.picks.filter(p => !(p.x > ax - 100 && p.x < ax + BAL.animalLen + 100)); st.events.push({ id: 'animal', x: ax, ext: BAL.animalLen, ax: ax + BAL.animalLen / 2, done: false, state: 0, t: 0, extra: true }); st.events.sort((a, b) => a.x - b.x); }
    G.evLog.push(() => _t('fork.tookLoop')); banner(_t('fork.loop.banner'), 2, '#8ae8cf');
  }
  sfx('click');
}
/* ===== 업데이트 ===== */
/* 처음 안내는 산행 수첩(trail.js)이 맡는다 */
function tutDone(k) { try { return (localStorage.getItem('sanhaeng_tut') || '').split(',').includes(k); } catch (e) { return false; } }
function updatePlay(rdt) {
  if (!G || G.paused) return;
  const dt = rdt * G.ts; G.t += dt; const st = G.st, ST = G.ST, S = G.S;
  if (G.bannerT > 0) { G.bannerT -= rdt; if (G.bannerT <= 0) $('#banner').style.display = 'none'; }
  G.fullT = Math.max(0, (G.fullT || 0) - dt);
  G.landV = Math.max(0, (G.landV || 0) - dt * 5); G.invuln = Math.max(0, G.invuln - dt); G.stumble = Math.max(0, G.stumble - dt); G.shake = Math.max(0, G.shake - rdt); G.flash = Math.max(0, G.flash - rdt); G.slow = Math.max(0, G.slow - dt);
  if (G.phase === 'fork') { G.forkT -= rdt; if (G.forkT <= 0) chooseFork('L'); }
  if (G.phase === 'sort') { updateCam(rdt); return; }
  if (G.phase === 'rest') { if (!G.restChoice) { updateCam(rdt); return; } G.phaseT += dt; if (G.phaseT >= BAL.restTime) { const hv = BAL.restHeal * (ST.g.has('flask') ? BAL.flaskRest : 1) * (1 + (ST.fx.shelterHeal || 0)); heal(hv); enterRun(0.8); } updateCam(rdt); return; }
  if (G.phase === 'summit') { G.phaseT += dt; if (G.phaseT < 1.6 && Math.random() < 0.7) { const cs = ['#ff7a6b', '#ffc94d', '#4fd1b0', '#6aa8ff', '#b784ff']; fx({ x: G.px + (Math.random() - 0.5) * 360, y: gY(G.px) - 360 - Math.random() * 60, vx: (Math.random() - 0.5) * 120, vy: 60, g: 140, kind: 'conf', size: 12, color: cs[Math.floor(Math.random() * 5)], vr: 6, life: 2.2 }); } if (G.phaseT >= BAL.summitT) finishPlay('clear'); updateCam(rdt); return; }
  if (G.phase === 'down') { G.phaseT += dt * (G.fallRes ? 1.25 : 1); const rt = G.phaseT; G.rs = G.rs || {}; if (!G.rs.a) { G.rs.a = 1; G.vx = 0; sfx('siren'); banner(_t(G.fallRes ? 'banner.downFall' : 'banner.down'), 2.6, '#ffb3a7'); } if (rt > 0.9 && !G.rs.b) { G.rs.b = 1; sfx('heli'); } if (rt > 3.1 && !G.rs.b2) { G.rs.b2 = 1; sfx('heli'); } if (rt > 4.0 && !G.rs.h) { G.rs.h = 1; heal(0.001); for (let i = 0; i < 6; i++) fx({ x: G.px - 30 + i * 12, y: gY(G.px) - 80, vy: -90 - i * 12, kind: 'heart', size: 9, life: 1 }); } if (rt > 4.4 && !G.rs.c) { G.rs.c = 1; sfx('rescued'); if (G.fallRes) payAirlift(); } if (rt >= 6.2) { if (G.fallRes) endFallRescue(); else finishPlay('rescue'); } updateCam(rdt); return; }
  if (G.phase === 'retreat') { G.phaseT += dt; G.vx = -170; G.px = Math.max(0, G.px + G.vx * dt); if (G.phaseT > BAL.gateSlideT && !G.msgShown) { G.msgShown = true; $('#gateIcon').innerHTML = glyphSvg(st.gate.icon, 90); $('#gateTxt').textContent = st.gate.msg; $('#gateMsg').style.display = 'flex'; sfx('nope'); } if (G.phaseT > BAL.gateSlideT + 2.6) finishPlay('retreat'); updateCam(rdt); return; }
  // ----- run / fork -----
  if (G.stop > 0) { G.stop -= rdt; updateCam(rdt); return; }
  if (G.coachOn && G.phase === 'run' && coachStep()) { updateCam(rdt); return; }
  if (st.debut && !G.told && G.px > 1950) { G.told = true; banner(_t('banner.energy'), 3.2, '#c9f5e6'); }
  if (!G.lowTold && G.hp < G.hpMax * 0.3) { G.lowTold = true; banner(_t('banner.low'), 2.6, '#ffb3a7'); sfx('warn'); }
  const zone = zoneAt(G.px), tid = zone ? zone.t : 'dirt', e = terrFx(tid);
  if (tid !== G.lastTerr) { G.lastTerr = tid; if (tid !== 'dirt' && tid !== 'gate') banner(TERRAIN[tid].name, 1.6, tid.includes('Stairs') ? '#ffe08a' : '#fff'); }
  // 날씨 타이머
  const D = G.D, dk = G.dk;
  if (S.id === 'spring' && !G.wind && G.windWarn <= 0) { G.windNext -= dt; if (G.windNext <= 0) { G.windWarn = 0.7; banner(_t('banner.wind'), 1.4, '#ffd1dc'); sfx('warn'); } }
  if (G.windWarn > 0) { G.windWarn -= dt; if (G.windWarn <= 0) { G.wind = BAL.windT * (dk === 'easy' ? 0.6 : 1); G.windNext = BAL.windEvery[0] + Math.random() * (BAL.windEvery[1] - BAL.windEvery[0]); } }
  if (G.wind > 0) G.wind -= dt;
  if (S.id === 'summer' && D.weather) { G.heatNext -= dt; if (G.heat <= 0 && G.heatNext <= 0) { G.heat = BAL.heatT * (st.sunny ? 1.3 : 1); banner(_t('banner.heat'), 2, '#ffcf8a'); } if (G.heat > 0) { G.heat -= dt; if (G.heat <= 0) G.heatNext = (BAL.heatEvery[0] + Math.random() * (BAL.heatEvery[1] - BAL.heatEvery[0])) * (st.sunny ? 0.55 : 1); } }
  if (S.id === 'winter' && D.weather) { G.blizzNext -= dt; if (G.blizz <= 0 && G.blizzNext <= 0) { G.blizz = BAL.blizT; banner(_t('banner.blizz'), 2, '#dbe9fa'); sfx('warn'); } if (G.blizz > 0) { G.blizz -= dt; if (G.blizz <= 0) G.blizzNext = BAL.blizEvery[0] + Math.random() * (BAL.blizEvery[1] - BAL.blizEvery[0]); } }
  if (G.shower > 0) { G.shower -= dt; if (G.shower <= 0) initWeather(G.S.particle); }
  // 이벤트
  updateEvents(dt, rdt);
  // 슬라이드 상태
  const fl0 = floorAt(G.px), grounded = G.z <= fl0 + 0.5 && G.vz <= 0; const sh = G.slideHeld || G.swipeT > 0; if (grounded) G.swipeT = Math.max(0, G.swipeT - dt);
  if (sh && grounded && G.phase === 'run') { if (!G.sliding) { G.sliding = true; G.slideT = 0; burst(G.px, gY(G.px), 4, '#fff', 70, 'puff'); } G.slideT += dt; }
  else if (G.sliding) { G.slideT += dt; if (G.slideT >= BAL.slideMin || !grounded) G.sliding = false; }
  if (!grounded && sh) { if (G.ST.abt === 'glide' && G.glide > 0 && G.vz < 0) { G.vz = Math.max(G.vz, -BAL.gravity * 0.1); G.glide -= dt; } else if (G.vz > -900 && G.vz < 200) G.vz = Math.max(-900, G.vz - 3600 * dt); }
  // 속도
  let target = G.speed * e.speed;
  if (G.wind > 0 && !(false)) { const wk = Math.max(ST.abt === 'wind' ? ST.abv : BAL.windSpeed, ST.fx.windSpeed || 0); target *= wk; target -= 60 * (ST.abt === 'wind' ? 0.4 : 1) * (ST.g.has('poles') ? 0.6 : 1); }
  if (G.shower > 0) target *= 0.92;
  if (G.sliding) target *= BAL.slideSpeed;
  if (G.stumble > 0) target *= 0.55;
  if (G.slow > 0) target *= 0.5;
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  if (G.pitStop > 0) { G.pitStop -= dt; target = 0; }
  if (G.slipBack > 0) { G.slipBack -= dt; target -= 110; } if (G.slipFwd > 0) { G.slipFwd -= dt; target += 120; }
  const k = (TERRAIN[tid].slip ? 6 : 16) * (ST.g.has('boots') && TERRAIN[tid].slip ? 2 : 1) * (tid === 'ice' && !ST.g.has('spikes') ? 0.5 : 1);
  G.vx += (target - G.vx) * Math.min(1, k * dt);
  G.px = Math.max(0, G.px + G.vx * dt);
  const fl = floorAt(G.px);
  if (fl > 0 && G.z < fl - 12 && G.phase === 'run') { const Lg = st.ledges.find(l => G.px >= l.x && G.px <= l.x + l.w); if (Lg) { G.px = Lg.x - 14; G.vx = -40; } hitP(BAL.hit, 'rock'); }
  // 수직
  const wasAir = !grounded;
  if (!grounded || G.z > fl + 0.5) { G.vz -= BAL.gravity * dt; G.z += G.vz * dt; if (G.z <= fl) { G.z = fl; if (fl > 0) sfx('land'); G.vz = 0; G.jumps = 0; G.landV = 1; G.glide = ST.abt === 'glide' ? ST.abv : 0;
    burst(G.px, gY(G.px), 7, '#fff', 110, 'puff'); const zl = zoneAt(G.px); const lt = zl ? zl.t : 'dirt';
    if (lt === 'ice' && !ST.g.has('spikes')) G.slipBack = ST.g.has('boots') ? 0.2 : 0.4; if ((lt === 'wetRock' || G.shower > 0) && !ST.g.has('boots')) G.slipFwd = 0.2;
    if (lt === 'rainMud' || lt === 'thawMud') for (let i = 0; i < 5; i++) fx({ x: G.px, y: gY(G.px), vx: (Math.random() - 0.3) * 160, vy: -120 - Math.random() * 80, g: 600, kind: 'puff', size: 4, color: TERRAIN[lt].color, life: 0.5 }); } }
  else if (G.z < fl) G.z = fl;
  /* 바닥 0.5px 위에서 멈춘 채 '땅에 섰다'로 판정되면 위 착지 처리가 건너뛰어져 jumps 가 남는다(v1.0.6 수정: 이 경우에도 착지로 친다) */
  if (G.jumps > 0 && G.z <= fl + 0.5 && G.vz <= 0) { G.z = fl; G.vz = 0; G.jumps = 0; G.landV = 1; }
  if (G.jbuf > 0) { G.jbuf -= dt; if (G.phase === 'run' && G.jumps < BAL.maxJumps && G.jbuf > 0) jumpPress('buf'); }
  if (grounded && !G.sliding && (tid === 'rainMud') && Math.floor(G.t * 8) !== Math.floor((G.t - dt) * 8)) fx({ x: G.px - 10, y: gY(G.px), vx: -40, vy: -80, g: 500, kind: 'puff', size: 3.5, color: TERRAIN.rainMud.color, life: 0.4 });
  if (grounded && !G.sliding && Math.floor(G.t * 9) !== Math.floor((G.t - dt) * 9) && Math.abs(G.vx) > 100) fx({ x: G.px - 14, y: gY(G.px) - 2, kind: 'puff', size: 3, color: 'rgba(255,255,255,.7)', vx: -30, vy: -20, life: 0.35 });
  // 체력
  G.coolT = Math.max(0, (G.coolT || 0) - dt); let dps = (G.coolT > 0 ? 0.5 : 1) * BAL.drain * D.drain * G.loopDrain * e.drain * (ST.g.has('poles') ? 0.9 : 1) * (1 - (ST.drainCut || 0)); const F = ST.fx;
  if (G.heat > 0) dps *= F.heatDrain ? Math.min(BAL.heatDrain, F.heatDrain) : BAL.heatDrain; if (G.shower > 0) { let sh = ST.abt === 'shower' ? ST.abv : BAL.showerDrain; if (F.showerDrain) sh = Math.min(sh, F.showerDrain); if (F.rainCut) sh = cutF(sh, 1 - F.rainCut); else if (ST.g.has('rain')) sh = cutF(sh, 0.5); dps *= sh; }
  if (G.wind > 0) { let w = BAL.windDrain; if (F.windDrain) w = Math.min(w, F.windDrain); if (F.coldCut) w = cutF(w, 1 - F.coldCut); else if (ST.g.has('hotpack')) w = cutF(w, 1 - BAL.hotpackCut); dps *= w; }
  if (G.blizz > 0) { let b = ST.abt === 'blizzard' ? ST.abv : BAL.blizDrain; if (F.blizDrain) b = Math.min(b, F.blizDrain); if (F.coldCut) b = cutF(b, 1 - F.coldCut); else if (ST.g.has('hotpack')) b = cutF(b, 1 - BAL.hotpackCut); dps *= b; }
  const inTunnel = st.tunnels.some(t => G.px > t[0] && G.px < t[1]); G.tunnelOn = inTunnel; if (inTunnel) dps = 0;
  G.hp -= dps * dt; if (G.hp <= 0 && G.phase === 'run') onHpZero('tired');
  // 충돌
  const h = G.sliding ? BAL.slideH : BAL.standH, pz0 = G.z, pz1 = G.z + h;
  for (const o of st.obs) {
    if (o.k === 'roll') { if (!o.on && G.px >= o.trig) { o.on = true; o.vx = -BAL.rollSpeed; sfx('rumble'); G.shake = Math.max(G.shake, 0.35); banner(_t(S.id === 'fall' ? 'pop.rolling.fall' : 'pop.rolling'), 1.4, '#ffd1a0'); } if (o.on) { o.x += o.vx * dt; o.rot -= o.vx * dt / 28; if (o.x < G.px - 700) { o.dead = true; } } if (!o.on || o.dead) continue; }
    if (o.k === 'fall') { if (o.state === 0 && G.px >= o.x - G.speed * (BAL.rockWarn + BAL.rockLead)) { o.state = 1; o.t = 0; sfx('warn'); }
      if (o.state === 1) { o.t += dt; if (Math.floor(o.t * 10) % 2 === 0 && Math.floor((o.t - dt) * 10) % 2 !== 0) sfx('warn'); if (o.t >= BAL.rockWarn) { o.state = 2; o.rz = 520; } }
      if (o.state === 2) { o.rz -= BAL.fallSpeed * dt; if (o.rz <= 0) { o.rz = 0; o.state = 3; sfx('fall'); G.shake = Math.max(G.shake, 0.25); burst(o.x, gY(o.x), 10, '#cfc8dc', 180, 'puff'); } }
      if (o.state === 2) { if (Math.abs(o.x - G.px) < o.w / 2 + BAL.halfW && o.rz < pz1 && o.rz + 90 > pz0) hitP(BAL.rockfallHit, 'fall', o); continue; }
      if (o.state < 3) continue; }
    if (o.k === 'pit') { if (G.z <= 0 && Math.abs(o.x - G.px) < o.w / 2 - 10 && G.invuln <= 0 && !o.hit) { o.hit = true; G.hp -= BAL.pitHit; G.pitStop = BAL.pitStop; G.invuln = BAL.invuln; G.shake = 0.2; G.hits++; G.noHit = false; sfx('hit'); popText(G.px, gY(G.px) - 100, '-' + BAL.pitHit, '#ff6b7a'); burst(o.x, gY(o.x), 10, '#e8863a', 140, 'puff'); if (G.hp <= 0) onHpZero('pit'); } continue; }
    if (Math.abs(o.x - G.px) > 160) continue; if (G.invuln > 0) continue;
    const hw = o.w / 2 + BAL.halfW; if (Math.abs(o.x - G.px) < hw && pz1 > o.z0 && pz0 < (o.k === 'roll' ? o.z1 : o.z1)) {
      const kind = o.k === 'big' || o.k === 'fall' ? 'rock' : o.k; hitP(o.k === 'roll' ? BAL.rollHit : o.k === 'frost' ? BAL.frostHit : o.k === 'fall' ? BAL.rockfallHit : BAL.hit, o.k === 'roll' ? 'roll' : kind, o);
    }
  }
  for (const o of st.obs) if (!o.past && G.px > o.x + o.w / 2 + BAL.halfW + 6 && (o.k !== 'roll' || o.on)) { o.past = true; if (!o.hit && G.invuln <= 0 && (o.k !== 'fall' || o.state > 1)) dodge(o); }
  st.obs = st.obs.filter(o => !o.dead);
  // 징검다리
  if (zone && zone.t === 'stones' && G.z <= 0 && G.vz <= 0) { const lx = G.px - zone.x; if (lx > 0 && lx < zone.w) { const m = (lx - BAL.stoneLen) % (BAL.stoneGap + BAL.stoneLen); if (lx > BAL.stoneLen && m >= 0 && m < BAL.stoneGap && !G.invuln) {
    if (ST.abt === 'splash' && !G.splashUsed) { G.splashUsed = true; G.vz = 760; G.z = 1; G.jumps = 1; popText(G.px, gY(G.px) - 120, _t('pop.splash'), '#4fc3f7', false, 30); burst(G.px, gY(G.px), 12, '#e8f7ff', 200, 'puff'); sfx('splash'); }
    else { G.hp -= BAL.stoneFall; G.invuln = BAL.invuln; G.shake = 0.25; G.hits++; G.noHit = false; sfx('splash'); popText(G.px, gY(G.px) - 100, _t('pop.plunge', { n: BAL.stoneFall }), '#7fd0ff'); burst(G.px, gY(G.px), 14, '#e8f7ff', 220, 'puff'); G.px = zone.x - 60;   /* 바로 앞에서 다시 건넌다(쉼터까지 되돌아가지 않는다) */ G.vx = 0; if (G.hp <= 0) onHpZero('stones'); } } } }
  // 발판 사이 틈에 빠지면: 바로 앞 발판 위로 돌아간다
  if (st.courses.length && G.phase === 'run') for (const cr of st.courses) if (!cr.warned && G.px > cr.x0 - 470) { cr.warned = true; banner(st.debut ? _t(KEYS ? 'banner.ledgeHow.keys' : 'banner.ledgeHow.touch') : _t('banner.ledge', { n: BAL.airFee }), 2.6, '#ffe08a'); sfx('warn'); }
  if (st.courses.length && G.phase === 'run' && G.z <= 0.5 && G.vz <= 0 && fl === 0) { const cr = st.courses.find(q => G.px > q.x0 && G.px < q.x1); if (cr && st.ledges.some(l => l.x < G.px && l.x >= cr.x0 - 1)) startFallRescue(cr); }
  // 줍기
  const rad = BAL.magnetBase + (ST.g.has('tongs') ? BAL.tongsRange : 0) + (ST.fx.reach || 0);
  for (const p of st.picks) {
    if (p.got || Math.abs(p.x - G.px) > rad + 40) continue; const r = p.k === 'trash' ? rad : p.k === 'acorn' ? rad * 0.8 : rad;
    if (Math.abs(p.x - G.px) < r && p.z + r * 0.5 > pz0 - 14 && p.z - r * 0.5 < pz1 + 14) collect(p);
  }
  // 분리수거장 통과: 모아 둔 쓰레기를 내려놓는다
  for (const sc of st.stations) if (!sc.done && G.phase === 'run' && G.px >= sc.x - 150) { startSort(sc); }
  // 쉼터·정상 (쉼터에서 분실물도 전달)
  if (!G.restTaken && G.phase === 'run' && G.px >= st.restX) { G.restTaken = true; G.phase = 'rest'; G.phaseT = 0; G.restChoice = null; G.px = st.restX; haltPlayer(); G.invuln = BAL.restTime + 0.5; sfx('click'); banner(_t('rest.arrive'), 1.6, '#ffe08a'); if (G.bag.lost.length) startLost(); else showRestUi(); }
  if (st.gate && !G.gatePassed && G.phase === 'run' && G.px >= st.gate.x) {
    if (ST.g.has(st.gate.gear)) { G.gatePassed = true; banner(_t('banner.pass', { label: st.gate.label }), 2.2, '#c9f5e6'); burst(G.px, gY(G.px) - 90, 14, '#ffe27a', 220, 'spark'); fx({ x: G.px, y: gY(G.px) - 140, kind: 'text', text: st.gate.label, size: 54, color: '#fff', vy: -50, life: 1.2 }); sfx('summit'); G.evLog.push(() => _t('log.pass', { label: st.gate.label })); }
    else { G.phase = 'retreat'; G.phaseT = 0; G.msgShown = false; G.invuln = 99; banner(_t('banner.noGear', { label: st.gate.label }), 2, '#ffd5cf'); sfx('nope'); }
  }
  if (G.phase === 'run' && G.px >= st.len - 60) { G.phase = 'summit'; G.phaseT = 0; G.vx = 0; G.px = st.len - 60; G.sliding = false; G.invuln = 99; sfx('summit'); }
  updateCam(rdt);
}
function updateCam(rdt) {
  if (!G) return;
  G.camX = G.px - CAMLEAD; const ty = gY(G.px) - CAMBASE; G.camY += (ty - G.camY) * Math.min(1, BAL.camSmooth * rdt);
}
function collect(p) {
  p.got = true; const sy = gY(p.x) - p.z, ST = G.ST;
  if (p.k === 'acorn') { addCombo(); const v = G.combo >= 10 ? 2 : 1; G.money += v; sfx('coin', G.combo); popText(p.x, sy - 22, '+' + v, G.combo >= 10 ? '#ff9a3c' : '#ffe27a', false, 20); burst(p.x, sy, 3, '#ffe27a', 90, 'spark'); return; }
  if (p.k === 'litter') {
    if (G.bag.trash.length < G.bagCap) { G.bag.trash.push(p.kind); sfx('coin'); popText(p.x, sy - 20, '♻ ' + LITTER_NAME[p.kind], '#cfe8ff', false, 20); burst(p.x, sy, 4, '#cfe8ff', 80, 'spark'); }
    else if (G.fullT <= 0) { G.fullT = 1.4; sfx('nope'); popText(p.x, sy - 26, _t('pop.full'), '#ffb7c5', false, 24); }
  }
  else if (p.k === 'lost') { G.bag.lost.push({ kind: p.kind }); sfx('sticker'); popText(p.x, sy - 26, _t('pop.lost', { name: _t('lost.' + p.kind) }), '#ffe27a', false, 26); burst(p.x, sy, 9, '#ffe27a', 130, 'spark'); }
  else if (p.k === 'water') { let v = BAL.water * (ST.g.has('snack') ? BAL.snackMul : 1) * (ST.abt === 'water' ? ST.abv : 1) * (1 + (ST.fx.pickupHeal || 0)); heal(v); }
  else if (p.k === 'snack') { let v = BAL.snack * (ST.g.has('snack') ? BAL.snackMul : 1) * (ST.abt === 'water' ? ST.abv : 1) * (1 + (ST.fx.pickupHeal || 0)); heal(v); }
}
/* ===== 분실물 센터: 주운 물건을 진짜 주인에게 직접 찾아 준다 ===== */
const LOST_INFO = {
  glove: { ico: '🧤', who: '🧓' }, necklace: { ico: '📿', who: '👩' }, wallet: { ico: '👛', who: '🧑' },
  hat: { ico: '👒', who: '👵' }, camera: { ico: '📷', who: '👧' }, key: { ico: '🔑', who: '🧔' }
}, LOST_ORDER = ['glove', 'necklace', 'wallet', 'hat', 'camera', 'key'];
LOST_ORDER.forEach(k => { tr(LOST_INFO[k], 'na', 'who.' + k); tr(LOST_INFO[k], 'say', 'say.' + k); });
function startLost() {
  G.lostSt = { ok: 0, sum: 0, msg: '', miss: 0 }; sfx('click'); banner(_t('lost.find'), 1.6, '#ffe9a8'); showLostUi();
}
/* 보기는 정답 1 + 오답 2(물건마다 한 번 섞어 고정) */
function lostOpts(cur) {
  if (!cur.opts) { const others = LOST_ORDER.filter(k => k !== cur.kind).sort(() => Math.random() - 0.5).slice(0, 2); cur.opts = others.concat(cur.kind).sort(() => Math.random() - 0.5); }
  return cur.opts;
}
function showLostUi() {
  const u = $('#sortUi'), s = G.lostSt, cur = G.bag.lost[0]; if (!s || !cur) return; u.style.display = 'flex';
  const info = LOST_INFO[cur.kind] || LOST_INFO.wallet;
  u.innerHTML = '<div class="sbox"><div class="stitle">' + _t('lost.title') + '</div><div class="sinfo' + (s.wrong ? ' bad' : '') + '">' + (s.msg || _t('lost.ask')) + '</div>' +
    '<div class="sitem"><span>' + info.ico + '</span><small>' + _t('lost.left', { name: _t('lost.' + cur.kind), n: G.bag.lost.length }) + '</small></div>' +
    '<div class="sbins">' + lostOpts(cur).map(k => '<button class="sbin owner" data-owner="' + k + '"><span class="who">' + LOST_INFO[k].who + '</span><b>' + LOST_INFO[k].na + '</b><em>' + LOST_INFO[k].say + '</em></button>').join('') + '</div>' +
    '<button class="sskip" data-lskip="1">' + _t('lost.later') + '</button></div>';
}
function endLost() {
  const s = G.lostSt; $('#sortUi').style.display = 'none'; G.lostSt = null;
  if (s && s.ok) { popText(G.px, gY(G.px) - 140, _t('lost.pay', { n: s.sum }), '#ffe27a', false, 28); sfx('summit'); banner(_t('lost.done', { ok: s.ok, sum: s.sum }), 2.2, '#ffe9a8'); G.evLog.push(() => _t('lost.log', { ok: s.ok, sum: s.sum })); }
  showRestUi();
}
$('#sortUi').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t || !G || !G.lostSt) return; const s = G.lostSt;
  if (t.dataset.lskip) { sfx('click'); endLost(); return; }
  const k = t.dataset.owner, cur = G.bag.lost[0]; if (!k || !cur) return;
  if (k === cur.kind) {
    const pay = Math.max(20, BAL.lostPay - s.miss * 15); G.bag.lost.shift(); G.money += pay; G.delivered++; s.ok++; s.sum += pay; s.miss = 0; sfx('buy'); s.wrong = false; s.msg = _t('lost.thanks', { who: LOST_INFO[k].who, n: pay });
    if (!G.bag.lost.length) { endLost(); return; }
  } else { s.miss++; sfx('nope'); s.wrong = true; s.msg = _t('lost.wrong', { who: LOST_INFO[k].na }); }
  showLostUi();
});
function drawSummerLook(c, t) {
  if (G.S.id !== 'summer') return;
  if (G.st.sunny) {
    c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,200,60,.55)'; c.fillRect(0, 0, W, H); c.restore(); c.fillStyle = 'rgba(255,236,120,.12)'; c.fillRect(0, 0, W, H);
    { const sx = W * 0.84, sy = 66 + Math.sin(t) * 2, hg = c.createRadialGradient(sx, sy, 20, sx, sy, 150); hg.addColorStop(0, 'rgba(255,255,220,.95)'); hg.addColorStop(1, 'rgba(255,240,140,0)'); c.fillStyle = hg; c.fillRect(sx - 160, sy - 160, 320, 320); c.beginPath(); c.arc(sx, sy, 38, 0, 7); c.fillStyle = '#fff6b0'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffd34d'; c.stroke(); }
    const g = c.createRadialGradient(W * 0.82, 20, 10, W * 0.82, 20, 540); g.addColorStop(0, 'rgba(255,252,210,.8)'); g.addColorStop(0.22, 'rgba(255,238,150,.34)'); g.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalAlpha = 0.1 + 0.04 * Math.sin(t * 1.5); c.fillStyle = '#fff7c0';
    for (let i = 0; i < 5; i++) { const a = 1.9 + i * 0.22 + Math.sin(t * 0.4 + i) * 0.03; c.beginPath(); c.moveTo(W * 0.82, 10); c.lineTo(W * 0.82 + Math.cos(a) * 900, 10 + Math.sin(a) * 900); c.lineTo(W * 0.82 + Math.cos(a + 0.08) * 900, 10 + Math.sin(a + 0.08) * 900); c.closePath(); c.fill(); }
    c.restore();
    c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2.5; for (let k = 0; k < 3; k++) { c.beginPath(); const y = H * 0.66 + k * 22; for (let x = 0; x <= W; x += 24) c.lineTo(x, y + Math.sin(x * 0.02 + t * 2.4 + k) * 3); c.stroke(); }
  } else {
    c.fillStyle = 'rgba(70,90,120,.26)'; c.fillRect(0, 0, W, H);
    const g = c.createLinearGradient(0, 0, 0, H * 0.45); g.addColorStop(0, 'rgba(58,70,98,.6)'); g.addColorStop(1, 'rgba(58,70,98,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H * 0.45);
    const f = (t * 0.11) % 1; if (f < 0.014) { c.fillStyle = 'rgba(255,255,255,' + (0.38 * (1 - f / 0.014)).toFixed(2) + ')'; c.fillRect(0, 0, W, H); }
  }
}
function pickAnimal(sid, rnd) {
  const list = ANIMALS[sid] || ANIMALS.spring, seen = (state.save && state.save.stickers) || [], fresh = list.filter(k => !seen.includes(k));
  const pool = fresh.length && (rnd ? rnd() : Math.random()) < 0.75 ? fresh : list;   /* 처음 보는 동물을 우선(75%) */
  return pool[Math.floor((rnd ? rnd() : Math.random()) * pool.length)];
}
function giveSticker(kind, x, y) {
  G.stickers[kind] = (G.stickers[kind] || 0) + 1; sfx('sticker'); const sx = x - G.camX, sy = y - G.camY;
  fx({ kind: 'sticker', animal: kind, x: sx, y: sy, x0: sx, y0: sy, tx: 118, ty: 82, life: 1.1, screen: true, rot: 0 }); popText(x, y - 60, _t('sticker.seen'), '#fff');
}
function updateEvents(dt, rdt) {
  const st = G.st, ST = G.ST;
  for (const ev of st.events) {
    if (ev.done) continue;
    if (ev.id === 'fork') { if (G.px >= ev.x && G.phase === 'run') { G.ev = ev; G.phase = 'fork'; G.forkT = BAL.forkWindow; G.ts = 0.25; $('#forkUi').style.display = 'block'; banner(KEYS ? _t('fork.banner.keys') : _t('fork.banner.touch'), 1.8, '#fff'); sfx('warn'); } }
    else if (ev.id === 'shower') { if (G.px >= ev.x) { ev.done = true; G.shower = BAL.showerT; initWeather('rain'); G.evLog.push(() => _t('ev.shower')); banner(_t('banner.shower'), 2.2, '#bfe0ff'); sfx('warn'); } }
    else if (ev.id === 'spring') { if (G.px >= ev.x - 20) { ev.done = true; G.slow = 0.5; const v = BAL.spring * (ST.g.has('snack') ? BAL.snackMul : 1) * (ST.abt === 'water' ? ST.abv : 1) * (1 + (ST.fx.springHeal || 0)); heal(v); G.evLog.push(() => _t('ev.spring')); banner(_t('banner.spring'), 1.6, '#c9f0ff'); burst(ev.x, gY(ev.x) - 40, 10, '#9fe0ff', 140, 'puff'); } }
    else if (ev.id === 'helper') {
      if (G.px >= ev.x - 600) ev.state = 1;
      if (ev.state === 1 && !ev.shown && G.px >= ev.x) { ev.shown = true; banner(_t(KEYS ? 'banner.helper.keys' : 'banner.helper.touch'), 2.6, '#ffd5cf'); }
      if (ev.shown) { if (Math.abs(G.px - ev.npc) < 90 && G.sliding) { ev.help = (ev.help || 0) + dt; G.slow = 0.1; if (ev.help >= BAL.helpTime) { ev.done = true; G.bonus += BAL.helpAcorns; G.badges++; G.evLog.push(() => _t('log.helped')); popText(G.px, gY(G.px) - 130, _t('pop.thanks', { n: BAL.helpAcorns }), '#ffe27a', false, 28); burst(ev.npc, gY(ev.npc) - 60, 14, '#ff9aa2', 160, 'spark'); sfx('summit'); } } else if (G.px > ev.npc + 220) { ev.done = true; G.evLog.push(() => _t('log.passed')); } }
    }
    else if (ev.id === 'trash') { if (!ev.state && G.px >= ev.x) { ev.state = 1; ev.t = 0; G.trash = { n: 0 }; banner(_t('banner.trash'), 2, '#cfe8ff'); } if (ev.state === 1) { ev.t += dt; $('#hEv').style.display = ''; $('#hEvV').textContent = `${G.trash.n}/${BAL.trashN}`; if (ev.t >= BAL.trashTime) { ev.done = true; $('#hEv').style.display = 'none'; const ok = G.trash.n >= BAL.trashNeed; if (ok) { G.bonus += BAL.trashAcorns; popText(G.px, gY(G.px) - 130, _t('pop.trashOk', { n: BAL.trashAcorns }), '#ffe27a', false, 28); sfx('summit'); } const n = G.trash.n; G.evLog.push(() => _t('log.trash', { n, all: BAL.trashN, ok: ok ? _t('log.ok') : '' })); G.trash = null; } } }
    else if (ev.id === 'alarm') { if (!ev.state && G.px >= ev.x) { ev.state = 1; ev.t = 0; ev.n = 0; G.alarm = { hit: false }; banner(_t('banner.alarm'), 2.2, '#ffd23f'); sfx('warn'); }
      if (ev.state === 1) { ev.t += dt; const tms = [2, 6, 10]; if (ev.n < BAL.alarmN && ev.t >= tms[ev.n]) { ev.n++; const x = alarmSpot(st, G.px + G.speed * (BAL.rockWarn + BAL.rockLead)); if (x) st.obs.push({ k: 'fall', x, w: 58, z0: 0, z1: 82, state: 0, t: 0, rz: 520 }); } if (ev.t >= BAL.alarmT) { ev.done = true; const ok = !G.alarm.hit; if (ok) { G.bonus += BAL.alarmAcorns; popText(G.px, gY(G.px) - 130, _t('pop.dodged', { n: BAL.alarmAcorns }), '#ffe27a', false, 26); sfx('summit'); } G.evLog.push(() => _t(ok ? 'log.dodged' : 'log.hitRock')); G.alarm = null; } } }
    else if (ev.id === 'tunnel') { if (!ev.state && G.px >= ev.x) { ev.state = 1; banner(_t('banner.tunnel', { name: G.S.tunnel }), 2.4, '#fff3b0'); sfx('summit'); } if (ev.state === 1 && G.px >= ev.x + ev.ext) { ev.done = true; const id = G.S.id; G.evLog.push(() => _t('tunnel.' + id)); } }
    else if (ev.id === 'animal') { if (!ev.state && G.px >= ev.x) { ev.state = 1; G.animalFail = false; G.ev = ev; banner(_t('banner.animal'), 2.2, '#e1f7d5'); } if (ev.state === 1) { if (G.hasJumpedInAnimal) { } if (G.animalFail && !ev.fail) { ev.fail = true; popText(ev.ax, gY(ev.ax) - 80, _t('pop.hid'), '#fff'); } if (G.px >= ev.x + ev.ext) { ev.done = true; if (!ev.fail) { const kind = ev.kind || ANIMALS[G.S.id][0]; giveSticker(kind, ev.ax, gY(ev.ax) - 40); G.evLog.push(() => _t('log.animal', { name: ANIMAL_NAME[kind] })); } else G.evLog.push(() => _t('log.animalFail')); if (G.ev === ev) G.ev = null; } } }
  }
}

/* ===== 플레이 그리기 ===== */
function surfPath(c, x0, x1, off) { c.beginPath(); let f = true; for (let x = x0; x <= x1 + 12; x += 12) { const sx = x - CAM.x, sy = gY(x) - CAM.y + off; if (f) { c.moveTo(sx, sy); f = false; } else c.lineTo(sx, sy); } }
function band(c, z, thick, color, off) { const x0 = Math.max(z.x, CAM.x - 20), x1 = Math.min(z.x + z.w, CAM.x + W + 20); if (x1 <= x0) return; surfPath(c, x0, x1, off || 0); for (let x = x1; x >= x0; x -= 12) c.lineTo(x - CAM.x, gY(x) - CAM.y + (off || 0) + thick); c.closePath(); c.fillStyle = color; c.fill(); }
function drawZone(c, z, t) {
  const T = TERRAIN[z.t], x0 = Math.max(z.x, CAM.x - 20), x1 = Math.min(z.x + z.w, CAM.x + W + 20); c.lineJoin = 'round'; c.lineCap = 'round';
  const sy_ = x => gY(x) - CAM.y;
  if (z.t === 'thawMud' || z.t === 'rainMud') { band(c, z, 18, T.color, -4); surfPath(c, x0, x1, -4); c.strokeStyle = PAL.line; c.lineWidth = 3.6; c.stroke(); surfPath(c, x0, x1, 0); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3.5; c.stroke();
    for (let x = Math.ceil(x0 / 52) * 52; x < x1; x += 52) { const ph = Math.sin(t * 2.4 + x * 0.7), r = 4.5 + 2.5 * Math.max(0, ph), px = x - CAM.x + ((x * 7) % 11), py = sy_(x) + 6; c.beginPath(); c.arc(px, py, r, 0, 7); c.fillStyle = mix(T.color, '#ffffff', 0.22); c.fill(); c.strokeStyle = 'rgba(74,59,71,.55)'; c.lineWidth = 1.8; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(px - r * 0.3, py - r * 0.35, r * 0.3, 0, 7); c.fill(); }
    for (let x = Math.ceil(x0 / 60) * 60 + 26; x < x1; x += 60) { c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(x - CAM.x, sy_(x) - 1, 10, 3.4, 0, 0, 7); c.fill(); } }
  else if (z.t === 'wetRock') { band(c, z, 16, T.color, -6); surfPath(c, x0, x1, -6); c.strokeStyle = PAL.line; c.lineWidth = 3.6; c.stroke();
    for (let x = Math.ceil(x0 / 50) * 50; x < x1; x += 50) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3.6; c.beginPath(); c.moveTo(x - CAM.x, sy_(x) - 3); c.lineTo(x - CAM.x + 18, sy_(x) - 3); c.stroke(); if (((x / 50) | 0) % 2) { const dy = (t * 26 + x) % 14; c.fillStyle = 'rgba(150,215,255,.85)'; c.beginPath(); c.ellipse(x - CAM.x + 28, sy_(x) + 2 + dy * 0.4, 2.6, 3.6, 0, 0, 7); c.fill(); } } }
  else if (z.t === 'leaf') { band(c, z, 12, '#f0a14c', -8); surfPath(c, x0, x1, -8); c.strokeStyle = PAL.line; c.lineWidth = 3; c.stroke();
    for (let x = Math.ceil(x0 / 36) * 36; x < x1; x += 36) { const h = (x * 13) % 7, big = ((x / 36) | 0) % 3 === 0; c.save(); c.translate(x - CAM.x, sy_(x) - 8); if (big) { c.beginPath(); c.ellipse(0, -2, 17, 10, 0, Math.PI, 0); c.closePath(); outlineFill(c, '#f0a14c', 2.6); }
      for (let q = 0; q < (big ? 3 : 1); q++) { c.save(); c.translate((q - 1) * 9, -(big ? 9 : h - 2) - (big ? Math.abs(q - 1) * 2 : 0)); c.rotate(h * 0.9 + q); c.fillStyle = ['#e8505b', '#ff9f43', '#ffd56b'][(h + q) % 3]; c.beginPath(); c.ellipse(0, 0, 8, 5, 0, 0, 7); c.fill(); c.strokeStyle = PAL.line; c.lineWidth = 1.8; c.stroke(); c.restore(); } c.restore(); } }
  else if (z.t === 'ice') { band(c, z, 14, '#b4dcff', -8); surfPath(c, x0, x1, -8); c.strokeStyle = PAL.line; c.lineWidth = 3.4; c.stroke(); surfPath(c, x0, x1, -3); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 3.5; c.stroke();
    for (let x = Math.ceil(x0 / 70) * 70; x < x1; x += 70) { c.strokeStyle = '#fff'; c.lineWidth = 3.8; c.beginPath(); c.moveTo(x - CAM.x, sy_(x) + 1); c.lineTo(x - CAM.x + 22, sy_(x) - 3); c.stroke(); c.beginPath(); c.moveTo(x - CAM.x + 28, sy_(x) + 2); c.lineTo(x - CAM.x + 36, sy_(x) + 1); c.stroke(); if (Math.sin(t * 4 + x) > 0.5) { c.save(); c.translate(x - CAM.x + 10, sy_(x) - 16); c.fillStyle = '#fff'; star4(c, 6.5); c.fill(); c.restore(); } } }
  else if (z.t === 'deepSnow') { for (let x = Math.ceil(x0 / 40) * 40; x < x1; x += 40) { const px = x - CAM.x, py = sy_(x); c.beginPath(); c.ellipse(px + 14, py + 2, 24, 14, 0, Math.PI, 0); outlineFill(c, '#eaf4ff', 3); c.beginPath(); c.ellipse(px, py + 2, 31, 19, 0, Math.PI, 0); outlineFill(c, '#ffffff', 3.4); c.fillStyle = 'rgba(160,190,235,.35)'; c.beginPath(); c.ellipse(px + 8, py - 3, 20, 7, 0, 0, Math.PI); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(px - 10, py - 11, 8, 3.6, -0.5, 0, 7); c.fill(); } }
  else if (T.stairs) { const n = Math.ceil(z.w / ST_STEP_W), wood = T.stairs === 'wood'; for (let k = 0; k < n; k++) { const x = z.x + k * ST_STEP_W; if (x < CAM.x - 60 || x > CAM.x + W + 20) continue; const top = gY(x + ST_STEP_W * 0.7) - CAM.y, px = x - CAM.x;
      c.beginPath(); c.roundRect(px + 1, top - 8, ST_STEP_W + 1, 17, 8); outlineFill(c, wood ? PAL.wood : PAL.stone, 3.2); c.fillStyle = wood ? 'rgba(255,255,255,.3)' : 'rgba(255,255,255,.5)'; c.beginPath(); c.roundRect(px + 9, top - 5.5, ST_STEP_W - 18, 3.6, 2); c.fill();
      if (wood) { c.beginPath(); c.ellipse(px + 8, top + 0.5, 4.2, 6, 0, 0, 7); outlineFill(c, '#e0bd8e', 2); c.strokeStyle = PAL.woodD; c.lineWidth = 1.6; c.beginPath(); c.arc(px + 8, top + 0.5, 1.8, 0, 7); c.stroke(); c.beginPath(); c.moveTo(px + 20, top + 4); c.lineTo(px + 36, top + 4); c.stroke(); } else { c.fillStyle = '#8bc58a'; c.beginPath(); c.ellipse(px + 34, top - 7, 5, 2.4, 0, 0, 7); c.fill(); c.strokeStyle = 'rgba(74,59,71,.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(px + 14, top + 3); c.lineTo(px + 20, top - 1); c.stroke(); }
      c.beginPath(); c.moveTo(px + 6, top + 8); c.lineTo(px + 6, top + ST_STEP_H + 2); c.strokeStyle = PAL.line; c.lineWidth = 3; c.stroke(); } }
  else if (z.t === 'stones') {
    const n = Math.round((z.w - BAL.stoneLen) / (BAL.stoneGap + BAL.stoneLen));
    for (let i = 0; i < n; i++) { const gx = z.x + BAL.stoneLen + i * (BAL.stoneGap + BAL.stoneLen); if (gx > CAM.x + W || gx + BAL.stoneGap < CAM.x) continue; const sx = gx - CAM.x, sy = gY(gx) - CAM.y; c.beginPath(); c.roundRect(sx, sy - 4, BAL.stoneGap, 70, 14); c.fillStyle = PAL.water; c.fill(); c.lineWidth = 3.4; c.strokeStyle = PAL.line; c.stroke(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.roundRect(sx + 6, sy + 12, BAL.stoneGap - 12, 10, 5); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3.4; c.beginPath(); for (let w = 0; w <= BAL.stoneGap; w += 12) c.lineTo(sx + w, sy + 4 + Math.sin(t * 5 + w) * 2.4); c.stroke();
      for (let q = 0; q < 3; q++) { const by = sy + 62 - ((t * 24 + q * 22 + i * 9) % 54); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.8; c.beginPath(); c.arc(sx + 28 + q * 40 + Math.sin(t + q) * 4, by, 3.6, 0, 7); c.stroke(); } }
    for (let i = 0; i <= n; i++) { const gx = z.x + i * (BAL.stoneGap + BAL.stoneLen); if (gx > CAM.x + W || gx + BAL.stoneLen < CAM.x) continue; const px = gx - CAM.x, py = gY(gx) - CAM.y - 13; c.beginPath(); c.roundRect(px, py, BAL.stoneLen, 22, 11); outlineFill(c, '#c9c6d6', 3.4); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.roundRect(px + 14, py + 3.5, BAL.stoneLen * 0.45, 4.4, 2.2); c.fill(); c.fillStyle = '#8bd08a'; c.beginPath(); c.ellipse(px + BAL.stoneLen - 24, py + 1, 11, 4, 0, Math.PI, 0); c.fill(); }
  }
  else if (z.t === 'gate') { const id = G.S.id; const col = id === 'winter' ? '#bfe6ff' : id === 'summer' ? '#7f94a8' : id === 'fall' ? '#8a6f5a' : '#d9d2e6'; band(c, z, 18, col, -10); surfPath(c, x0, x1, -10); c.strokeStyle = PAL.line; c.lineWidth = 3.6; c.stroke(); surfPath(c, x0, x1, -5); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 3.6; c.stroke();
    if (id === 'spring') { for (let x = Math.ceil(x0 / 160) * 160; x < x1; x += 160) { const px = x - CAM.x, py = sy_(x); c.strokeStyle = PAL.line; c.lineWidth = 11; c.beginPath(); c.moveTo(px, py - 150); c.quadraticCurveTo(px + 40, py - 70, px + 12, py - 12); c.stroke(); c.strokeStyle = '#ecd9a2'; c.lineWidth = 6.6; c.stroke(); c.strokeStyle = 'rgba(160,120,60,.55)'; c.lineWidth = 2; c.setLineDash([3, 7]); c.stroke(); c.setLineDash([]); for (const ky of [-100, -52]) { c.beginPath(); c.arc(px + 22 + (ky === -52 ? 2 : 14), py + ky, 6, 0, 7); outlineFill(c, '#ecd9a2', 2.6); } } } }
}
/* 안내 중: 이렇게 넘으면 된다는 길을 점선으로 보여 준다 */
function drawCoachPath(c) {
  const o = G.coach.o, sx = G.px - G.camX, sy = gY(G.px) - G.camY, ph = (T * 1.6) % 1; c.save();
  if (G.coach.k === 'jump') for (let i = 1; i < 12; i++) { const u = (i + ph) * 0.06, z = BAL.jumpV * u - BAL.gravity / 2 * u * u, x = G.px + G.speed * u; if (z < 0) break; c.beginPath(); c.arc(x - G.camX, gY(x) - G.camY - z - 34, 6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = PAL.line; c.stroke(); }
  else for (let i = 0; i < 7; i++) { const x = G.px + 40 + (i + ph) * 36; c.beginPath(); c.arc(x - G.camX, gY(x) - G.camY - 18, 6, 0, 7); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = PAL.line; c.stroke(); }
  c.restore();
}
function vignette(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, r * 0.55, x, y, r * 1.25); g.addColorStop(0, col.replace('A', 0)); g.addColorStop(1, col.replace('A', a)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
function drawPlay(c) {
  const st = G.st, S = G.S, t = G.t; CAM.x = G.camX; CAM.y = G.camY;
  const ox = G.shake > 0 ? (Math.random() - 0.5) * BAL.shakeAmp * 2 * (G.shake / BAL.shakeT + 0.3) : 0, oy = G.shake > 0 ? (Math.random() - 0.5) * BAL.shakeAmp : 0;
  c.save(); c.translate(ox, oy);
  const cy = clamp(G.camY - (gYbase(G.camX + CAMLEAD) - CAMBASE), -120, 120);
  drawBackdrop(c, S, G.camX, cy, t);
  /* 계절 공기: 하늘·빛 색을 한 겹 깔아 계절이 배경에서 읽히게 */
  const atm = { spring: 'rgba(255,214,231,.10)', summer: 'rgba(255,246,180,.08)', fall: 'rgba(255,170,90,.10)', winter: 'rgba(214,236,255,.12)' }[S.id];
  if (atm) { c.fillStyle = atm; c.fillRect(0, 0, W, H); }
  drawGround(c, S, G.camX, G.camY, gY);
  for (const d of st.decor) {
    const sx = d.x - G.camX; if (sx < -120 || sx > W + 120) continue;
    if (zoneAt(d.x) && TERRAIN[zoneAt(d.x).t].stairs) continue;
    const dy = gY(d.x) - G.camY;
    if (d.k === 'hiker') drawNpcHiker(c, sx, dy, 92 * d.s, t * 1.4 + (d.ph || 0), d.col);
    else drawDecor(c, S, d, sx, dy, t);
  }
  for (const z of st.zones) { if (z.x + z.w < G.camX - 30 || z.x > G.camX + W + 30) continue; drawZone(c, z, t); }
  // 쉼터
  { const rx = st.restX - G.camX, ry = gY(st.restX) - G.camY; if (rx > -150 && rx < W + 150) { c.fillStyle = PAL.woodD; c.beginPath(); c.roundRect(rx - 52, ry - 30, 104, 16, 7); outlineFill(c, PAL.wood, 3.5); c.fillRect(rx - 44, ry - 14, 9, 14); c.fillRect(rx + 35, ry - 14, 9, 14); drawSign(c, st.restX - 110, _t('sign.rest'), '🍜', '#fff3d6'); } }
  // 분리수거장: Flow 그림 통 3개 + 안내판 (가까이 가면 직접 분리수거)
  for (const sc of st.stations) {
    const bx = sc.x - G.camX, by = gY(sc.x) - G.camY;
    if (bx > -320 && bx < W + 320) {
      drawSign(c, sc.x - 235, _t('sign.sort'), '♻️', '#dff3e4');
      const near = !sc.done && Math.abs(G.px - sc.x) < 420;
      for (let i = 0; i < 3; i++) {
        const px = bx - 96 + i * 96, hop = near ? Math.abs(Math.sin(t * 4 + i * 0.8)) * 7 : 0;
        if (!Sprites.stand(c, 'bins', i, px + 38, by - hop, 92, 112)) { c.beginPath(); c.roundRect(px, by - 66 - hop, 70, 66, 10); outlineFill(c, ['#9fc9ff', '#a8e0b0', '#ffe08a'][i], 3.4); }
      }
      if (sc.done) { c.font = `900 26px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#4fae7a'; c.fillText('✔', bx + 38, by - 124); }
      else if (G.bag.trash.length && near) { c.beginPath(); c.roundRect(bx - 38, by - 168 - Math.sin(t * 5) * 4, 152, 34, 14); outlineFill(c, '#fff8e6', 3.2); c.fillStyle = PAL.ui; c.font = `900 17px ${FONT}`; c.textAlign = 'center'; c.fillText(_t('sign.sortHint'), bx + 38, by - 145 - Math.sin(t * 5) * 4); }
    }
  }
  // 정상 표지석: 실제 정상석처럼 검은 화강암 비석에 이름·고도를 새긴다
  { const sx = st.len - G.camX, sy = gY(st.len) - G.camY; if (sx > -200 && sx < W + 200) {
    const sm = Sprites.get('summit'), im = sm && sm[0], SH = 300;
    if (im) {
      const k = SH / im.height, w = im.width * k; c.drawImage(im, sx - w / 2, sy - SH + 6, w, SH);
      const fx = sx - w / 2 + w * 0.50, fy0 = sy - SH + 6 + SH * 0.15, fh = SH * 0.56, nm = G.m.peak.replace(/\s/g, ''), chars = LANG === 'ko' ? [...nm] : [G.m.peak], step = Math.min(44, fh * 0.62 / chars.length * 1.0);
      c.save(); c.textAlign = 'center'; c.textBaseline = 'middle'; if (LANG === 'ko') c.font = `900 ${Math.round(step * 0.92)}px ${FONT}`; else fitFont(c, G.m.peak, 900, 26, w * 0.46);
      chars.forEach((ch, i) => { const cy = fy0 + step * (i + 0.5) + 2; c.fillStyle = 'rgba(20,22,28,.75)'; c.fillText(ch, fx + 1.5, cy + 1.8); c.fillStyle = '#f2efe4'; c.fillText(ch, fx, cy); });
      const ey = fy0 + step * chars.length + 22; c.font = `900 ${Math.round(step * 0.5)}px ${FONT}`; c.fillStyle = 'rgba(20,22,28,.75)'; c.fillText(G.m.top + 'm', fx + 1, ey + 1.4); c.fillStyle = '#e6d9a8'; c.fillText(G.m.top + 'm', fx, ey);
      c.restore();
    } else { c.beginPath(); c.roundRect(sx - 36, sy - 120, 72, 120, 22); outlineFill(c, '#d6d2e0'); c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillStyle = PAL.ui; c.fillText(G.m.peak, sx, sy - 80); c.font = `900 26px ${FONT}`; c.fillText(G.m.top + 'm', sx, sy - 50); }
    const px = sx + 96; c.strokeStyle = PAL.line; c.lineWidth = 4; c.beginPath(); c.moveTo(px, sy - 6); c.lineTo(px, sy - 290); c.stroke(); c.beginPath(); c.moveTo(px, sy - 290); c.lineTo(px + 54, sy - 268 + Math.sin(t * 6) * 4); c.lineTo(px, sy - 246); c.closePath(); outlineFill(c, '#ff7a6b', 3.5); } }
  if (st.gate) drawSign(c, st.gate.x - 160, _t('sign.required', { label: st.gate.label }), st.gate.icon, '#ffe9a8');
  // 이벤트 소품
  for (const ev of st.events) {
    if (ev.id === 'fork' && !ev.done) { drawSign(c, ev.x + 80, _t('sign.fork'), '🔀', '#fff'); }
    if (ev.id === 'alarm' && ev.state === 0) drawSign(c, ev.x, _t('sign.alarm'), '🚨', '#ffe27a');
    if (ev.id === 'trash' && ev.state === 0) drawSign(c, ev.x, _t('sign.trash'), '🗑️', '#e3f1ff');
    if (ev.id === 'spring') { const sx = ev.x - G.camX, sy = gY(ev.x) - G.camY; if (sx > -100 && sx < W + 100) { c.beginPath(); c.roundRect(sx - 30, sy - 46, 60, 46, 14); outlineFill(c, '#c9c6d6'); c.fillStyle = PAL.water; c.beginPath(); c.ellipse(sx, sy - 44, 24, 7, 0, 0, 7); c.fill(); c.strokeStyle = '#9fe0ff'; c.lineWidth = 5; c.beginPath(); c.moveTo(sx, sy - 70); c.quadraticCurveTo(sx + 8, sy - 56, sx, sy - 44); c.stroke(); c.font = `900 18px ${FONT}`; c.textAlign = 'center'; c.fillStyle = PAL.ui; c.fillText(_t('sign.spring'), sx, sy - 80); } }
    if (ev.id === 'tunnel') { for (let x = ev.x; x <= ev.x + ev.ext; x += ev.ext / 4) { const sx = x - G.camX, sy = gY(x) - G.camY; if (sx < -120 || sx > W + 120) continue; const cols = G.S.id === 'fall' ? ['#e8505b', '#ff9f43', '#ffd56b'] : G.S.id === 'winter' ? ['#ffffff', '#cdeaff', '#a9d6f5'] : ['#ff7a6b', '#ffc94d', '#4fd1b0', '#6aa8ff', '#b784ff']; cols.forEach((cl, i) => { c.strokeStyle = cl; c.lineWidth = 9; c.beginPath(); c.ellipse(sx, sy, 130 - i * 9, 200 - i * 12, 0, Math.PI, 0); c.stroke(); }); } }
    if (ev.id === 'animal' && !ev.done) { const sx = ev.ax - G.camX, sy = gY(ev.ax) - G.camY; if (sx > -100 && sx < W + 100) { const k = ev.kind || ANIMALS[G.S.id][0]; c.fillStyle = 'rgba(80,160,80,.35)'; c.beginPath(); c.ellipse(sx, sy, 100, 12, 0, 0, 7); c.fill(); if (!ev.fail) drawAnimal(c, k, sx + 20, sy - (k === 'tit' ? 6 : 0) + (k === 'tit' ? -8 * Math.abs(Math.sin(t * 3)) : 0), 1.15, t, { flip: true }); else { c.font = `900 20px ${FONT}`; c.fillStyle = '#fff'; c.fillText('…', sx, sy - 30); } } }
    if (ev.id === 'helper' && !ev.done) { const sx = ev.npc - G.camX, sy = gY(ev.npc) - G.camY; if (sx > -100 && sx < W + 100) { drawHiker(c, sx, sy, 0.62, { gender: state.save.gender === 'm' ? 'f' : 'm', set: SET.fa1, pose: 'tired', face: 'tired', npc: true, t }); c.beginPath(); c.roundRect(sx + 34, sy - 28, 34, 26, 6); outlineFill(c, '#fff', 3); c.fillStyle = '#ff5a78'; c.fillRect(sx + 48, sy - 24, 6, 18); c.fillRect(sx + 42, sy - 18, 18, 6); if (ev.help > 0) { c.fillStyle = PAL.mintBar || '#4fd1b0'; c.fillRect(sx - 30, sy - 110, 60 * (ev.help / BAL.helpTime), 8); c.strokeStyle = PAL.line; c.lineWidth = 2; c.strokeRect(sx - 30, sy - 110, 60, 8); } } }
  }
  drawLedges(c, t);
  for (const p of st.picks) drawPick(c, p, t);
  for (const o of st.obs) drawObs(c, o, t);
  if (G.coach) drawCoachPath(c);
  // 플레이어
  { const sx = G.px - G.camX, sy = gY(G.px) - G.camY; c.fillStyle = PAL.soft; c.beginPath(); c.ellipse(sx, sy + 2, 24 * (1 - Math.min(0.5, G.z / 400)), 6, 0, 0, 7); c.fill();
    let pose = G.sliding ? 'slide' : G.z > 0 ? 'jump' : 'run', face = G.stumble > 0 ? 'hit' : G.hp < G.hpMax * 0.2 ? 'tired' : undefined; let item;
    if (G.phase === 'rest') { pose = 'idle'; item = 'bowl'; } if (G.phase === 'summit') pose = 'cheer'; if (G.phase === 'down') { pose = 'tired'; face = 'tired'; } if (G.phase === 'retreat') { pose = 'tired'; face = 'tired'; }
    let al = (G.invuln > 0 && G.invuln < 90 && G.phase === 'run') ? (Math.floor(G.t * 14) % 2 ? 0.35 : 1) : 1;
    let yoff = 0; if (G.phase === 'rest') yoff = -8; if (G.phase === 'down') yoff = (G.fallRes ? 96 * Math.min(1, G.phaseT / 0.35) : 0) - rescueLift();
    const tt = G.phase === 'run' ? G.t * (G.vx > 20 ? 0.9 + G.vx / 700 : 0.4) : G.t;
    if (G.phase === 'rest') { c.beginPath(); c.roundRect(sx - 40, sy - 24, 80, 14, 6); /* 벤치는 먼저 */ }
    drawHiker(c, sx, sy - G.z + yoff, BAL.playScale * 0.94, { gender: state.save.gender || 'm', set: SET[state.save.equipped.set], pose, t: tt, shadow: false, alpha: al, face, item, vz: G.vz, land: G.z > 0 ? 0 : G.landV });
    if (G.phase === 'rest') drawPet(c, { x: sx + 64, y: sy, h: 46, pose: 'sit', t }); else if (G.phase === 'summit') drawPet(c, { x: sx + 54, y: sy - G.z, h: 46, pose: 'hop', t });
    if (G.phase === 'rest') { c.beginPath(); c.roundRect(sx - 44, sy - 22, 88, 14, 6); outlineFill(c, PAL.wood, 3.5); for (let i = 0; i < 3; i++) { c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(sx + 22 + i * 7, sy - 62); c.quadraticCurveTo(sx + 14 + i * 7, sy - 74 - Math.sin(G.t * 4 + i) * 3, sx + 22 + i * 7, sy - 88); c.stroke(); } }
    if (G.phase === 'down') drawRescue(c, sx, sy + (G.fallRes ? 96 : 0));
    if (G.phase === 'retreat') { popTextOnce(); } }
  drawFx(c);
  c.restore();
  drawWeather(c);
  // 시야·어둠·눈보라
  const psx = G.px - G.camX, psy = gY(G.px) - G.camY - 50;
  const lamp = G.ST.g.has('lamp'), prog = G.px / st.len;
  if (S.id === 'fall' && G.D.weather && prog > BAL.sunsetFrom) { const u = clamp((prog - BAL.sunsetFrom) / 0.3, 0, 1); c.fillStyle = `rgba(60,20,50,${0.45 * u})`; c.fillRect(0, 0, W, H); if (!lamp) vignette(c, psx, psy, BAL.sunsetView * 480 * (1.3 - 0.3 * u), 'rgba(30,10,40,A)', 0.85 * u); else vignette(c, psx, psy, 480, 'rgba(30,10,40,A)', 0.25 * u); }
  if (S.id === 'fall' && st.gate && G.px > st.gate.x - 200 && G.px < st.gate.x + st.gate.w + 200) { c.fillStyle = 'rgba(30,15,50,.55)'; c.fillRect(0, 0, W, H); vignette(c, psx, psy, lamp ? 260 : 120, 'rgba(10,5,30,A)', 0.95); }
  if (G.blizz > 0) { const u = Math.min(1, G.blizz / 0.6, (BAL.blizT - (BAL.blizT - G.blizz)) / 1); c.fillStyle = `rgba(240,248,255,${0.35 * u})`; c.fillRect(0, 0, W, H); vignette(c, psx, psy, (lamp ? 1.0 : BAL.blizView) * 400, 'rgba(240,248,255,A)', 0.85 * u); }
  drawBonusLook(c, psx, psy, prog, lamp);
  drawWeatherAir(c);
  if (G.flash > 0) { c.fillStyle = `rgba(255,255,255,${G.flash * 1.6})`; c.fillRect(0, 0, W, H); }
  if (G.invuln > 0 && G.invuln < 90 && G.shake > 0) { c.fillStyle = `rgba(255,80,100,${0.18 * G.shake / BAL.shakeT})`; c.fillRect(0, 0, W, H); }
}
/* 일출·야간 산행 연출: 야간=어둠+헤드랜턴+별, 일출=새벽안개가 걷히며 해가 떠오름 */
let _nightCv = null;
function drawBonusLook(c, psx, psy, prog, lamp) {
  const dk = G.dk; if (dk !== 'night' && dk !== 'dawn') return; const t = G.t;
  if (dk === 'night') {
    if (!_nightCv || _nightCv.width !== W || _nightCv.height !== H) { _nightCv = document.createElement('canvas'); _nightCv.width = W; _nightCv.height = H; }
    const o = _nightCv.getContext('2d'); o.globalCompositeOperation = 'source-over'; o.clearRect(0, 0, W, H); o.fillStyle = 'rgba(6,10,38,0.86)'; o.fillRect(0, 0, W, H);
    o.globalCompositeOperation = 'destination-out';
    const R = lamp ? 380 : 300, g1 = o.createRadialGradient(psx + 130, psy, 20, psx + 130, psy, R); g1.addColorStop(0, 'rgba(0,0,0,1)'); g1.addColorStop(0.55, 'rgba(0,0,0,.85)'); g1.addColorStop(1, 'rgba(0,0,0,0)');
    o.fillStyle = g1; o.beginPath(); o.ellipse(psx + 130, psy, R * 1.25, R * 0.9, 0, 0, 7); o.fill();
    const g2 = o.createRadialGradient(psx, psy, 6, psx, psy, 120); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(1, 'rgba(0,0,0,0)'); o.fillStyle = g2; o.fillRect(psx - 130, psy - 130, 260, 260);
    c.drawImage(_nightCv, 0, 0, W, H);
    c.save(); c.globalCompositeOperation = 'lighter'; const gl = c.createRadialGradient(psx + 150, psy, 10, psx + 150, psy, 260); gl.addColorStop(0, 'rgba(255,236,170,.22)'); gl.addColorStop(1, 'rgba(255,236,170,0)'); c.fillStyle = gl; c.fillRect(0, 0, W, H); c.restore();
    c.fillStyle = '#fff'; for (let i = 0; i < 38; i++) { const x = (i * 97 + 31) % W, y = ((i * 53) % 190) + 10; c.globalAlpha = 0.35 + 0.55 * Math.abs(Math.sin(t * 1.6 + i)); c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * 0.6, 0, 7); c.fill(); } c.globalAlpha = 1;
    c.beginPath(); c.arc(W - 150, 78, 30, 0, 7); c.fillStyle = '#fff6c8'; c.fill(); c.beginPath(); c.arc(W - 138, 70, 27, 0, 7); c.fillStyle = 'rgba(6,10,38,.9)'; c.fill();
  } else {
    const u = clamp(prog, 0, 1);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(70,60,130,' + (0.55 * (1 - u) + 0.04) + ')'); g.addColorStop(0.6, 'rgba(255,140,120,' + (0.35 * (1 - u) + 0.04) + ')'); g.addColorStop(1, 'rgba(255,200,120,' + (0.25 * (1 - u)) + ')'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.globalCompositeOperation = 'lighter'; const sy = H * (0.78 - 0.5 * u), sx = W * 0.8, r = 140 + 120 * u, gs = c.createRadialGradient(sx, sy, 8, sx, sy, r); gs.addColorStop(0, 'rgba(255,240,190,.95)'); gs.addColorStop(0.25, 'rgba(255,190,110,.45)'); gs.addColorStop(1, 'rgba(255,150,90,0)'); c.fillStyle = gs; c.fillRect(0, 0, W, H); c.restore();
    const fu = clamp(1 - u * 2.2, 0, 1); if (fu > 0) { c.fillStyle = 'rgba(235,240,255,' + (0.4 * fu) + ')'; c.fillRect(0, 0, W, H); vignette(c, psx, psy, 420 + 700 * u, 'rgba(235,240,255,A)', 0.8 * fu); }
  }
}
/* ===== 발판(바위 계단) ===== */
function floorAt(x) { if (!G || !G.st || !G.st.ledges) return 0; for (const l of G.st.ledges) if (x >= l.x && x <= l.x + l.w) return l.h; return 0; }
/* ===== 돌담 코스: 이끼 낀 유적 발판 + 사이의 낭떠러지. 떨어지면 실족 추락 → 구조 헬기 → 운송비 ===== */
const _ruin = {}, RUIN_FILTER = { winter: 'saturate(.3) brightness(1.15)', fall: 'hue-rotate(-58deg) saturate(1.1)' };
/* 색 보정(c.filter)은 폰에서 매우 느리다 → 시즌마다 한 번만 작은 캔버스에 구워 두고, 매 프레임에는 그 캔버스만 그린다 */
function bakeRuin(im, flt, maxSide) {
  const k = Math.min(1, maxSide / Math.max(im.width, im.height)), w = Math.max(1, Math.round(im.width * k)), h = Math.max(1, Math.round(im.height * k)), cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); if (flt) g.filter = flt; g.drawImage(im, 0, 0, w, h); return cv;
}
function ruinSet() {
  const sid = G && G.S ? G.S.id : 'spring'; if (_ruin[sid]) return _ruin[sid]; const l = Sprites.get('ruins'); if (!l || l.length < 4) return null;
  const ar = im => im.width * im.height, rt = im => im.height / im.width, a = l.slice();
  const pillar = a.reduce((m, q) => rt(q) > rt(m) ? q : m, a[0]), rest = a.filter(q => q !== pillar).sort((p, q) => ar(q) - ar(p));
  const two = rest.slice(0, 2).sort((p, q) => rt(p) - rt(q)), f = RUIN_FILTER[sid] || '', bk = (im, m) => bakeRuin(im, f, m);
  return (_ruin[sid] = { ledge: bk(two[0], 520), arch: bk(two[1], 520), step: bk(rest[2] || two[0], 360), pillar: bk(pillar, 420) });
}
function ruinDraw(c, im, cx, baseY, w, h, o) { c.drawImage(im, cx - w / 2, baseY - h, w, h); }
function drawRuinCourses(c, t) {
  const st = G.st, R = ruinSet(); if (!R || !st.courses || !st.courses.length) return false;
  const id = G.S.id;
  const cx0 = G.camX - 80, cx1 = G.camX + W + 80;
  c.save();
  for (const cr of st.courses) {
    if (cr.x1 < cx0 - 300 || cr.x0 > cx1 + 300) continue;
    const L = st.ledges.filter(l => l.ci === st.courses.indexOf(cr));
    // 입구 아치(배경)
    ruinDraw(c, R.arch, cr.x0 - 150 - G.camX, gY(cr.x0 - 150) - G.camY + 6, 240, 240 * R.arch.height / R.arch.width);
    // 낭떠러지
    { const gx = L[0].x + 10, nx = L[L.length - 1].x + L[L.length - 1].w - 10;
      if (!(nx < cx0 || gx > cx1)) {
        const N = Math.max(6, Math.round((nx - gx) / 90)), pts = []; for (let k = 0; k <= N; k++) { const wx = gx + (nx - gx) * k / N; pts.push([wx - G.camX, gY(wx) - G.camY]); }
        const ty = Math.min(...pts.map(p => p[1])), depth = H > 700 ? Math.max(300, H - ty + 60) : 300;   /* 세로 화면은 화면 아래 끝까지 낭떠러지 */
        c.save(); c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(p[0], p[1] + 2) : c.moveTo(p[0], p[1] + 2)); c.lineTo(pts[N][0], pts[N][1] + depth); c.lineTo(pts[0][0], pts[0][1] + depth); c.closePath();
        const CH = { winter: ['#e3edf8', '#a4b8d6', '#5d6d96'], fall: ['#f6dcbc', '#c79a8e', '#675070'], spring: ['#dcf0fa', '#9fbdda', '#5b7099'], summer: ['#d3f1e1', '#86b9b4', '#456a80'] }[id] || ['#dcf0fa', '#9fbdda', '#5b7099'];
        const g = c.createLinearGradient(0, ty, 0, ty + depth); g.addColorStop(0, CH[0]); g.addColorStop(0.45, CH[1]); g.addColorStop(1, CH[2]); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = PAL.line; c.stroke();
        c.clip();
        for (const [ex, dir] of [[pts[0][0], 1], [pts[N][0], -1]]) { const wg = c.createLinearGradient(ex, 0, ex + dir * 46, 0); wg.addColorStop(0, 'rgba(30,38,70,.5)'); wg.addColorStop(1, 'rgba(30,38,70,0)'); c.fillStyle = wg; c.fillRect(Math.min(ex, ex + dir * 46), ty - 10, 46, depth + 20); }   /* 절벽 양끝 그림자: 단면이 뚝 잘려 보이지 않게 */
        for (let i = 0; i < L.length - 1; i++) {
          const mx = (L[i].x + L[i].w + L[i + 1].x) / 2 - G.camX, ph = 210, pw = ph * R.pillar.width / R.pillar.height; for (let y = ty + 296; y < ty + depth + ph; y += 180) ruinDraw(c, R.pillar, mx, y, pw, ph);
        }
        c.fillStyle = 'rgba(190,210,235,.35)'; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse((pts[0][0] + pts[N][0]) / 2 + Math.sin(t * 0.6 + k * 2) * 40 + (k - 2) * ((pts[N][0] - pts[0][0]) / 5), ty + 70 + (k % 3) * 46, 90, 16, 0, 0, 7); c.fill(); }
        c.restore();
      } }
    // 발판
    for (const l of L) {
      const sx = l.x - G.camX; if (sx > W + 60 || sx + l.w < -60) continue;
      const fy = gY(l.x + l.w / 2) - G.camY - l.h, dh = l.h + 96, dw = l.w + 30;
      c.drawImage(R.ledge, sx + l.w / 2 - dw / 2, fy - dh * 0.12, dw, dh);
    }
    // 끝 기둥
    ruinDraw(c, R.pillar, cr.x1 + 90 - G.camX, gY(cr.x1 + 90) - G.camY + 8, 100, 100 * R.pillar.height / R.pillar.width * 0.85);
  }
  c.restore();
  for (const cr of st.courses) drawSign(c, cr.x0 - 330, _t('sign.cliff'), '⚠️', '#ffe08a');
  return true;
}
function startFallRescue(cr) {
  G.fallRes = { x0: cr.x0 }; G.rs = {}; G.phase = 'down'; G.phaseT = 0; G.vx = 0; G.vz = 0; G.z = 0; G.sliding = false; G.hits++; G.noHit = false; G.shake = 0.3; G.falls = (G.falls || 0) + 1;
  G.hp = Math.max(1, G.hp - BAL.fallHp); sfx('hit'); popText(G.px, gY(G.px) - 100, _t('pop.slip', { n: BAL.fallHp }), '#ff6b7a'); burst(G.px, gY(G.px), 12, '#cfc8dc', 170, 'puff');
}
function payAirlift() {
  const fee = BAL.airFee, pay = Math.min(G.money, fee); G.money -= pay; G.fees = (G.fees || 0) + fee;
  popText(G.px, gY(G.px) - 160, _t('pop.airlift', { n: fee }), '#ffb3a7', false, 28); sfx('buy'); G.evLog.push(() => _t('log.airlift', { n: fee }));
}
function endFallRescue() {
  const fr = G.fallRes; G.fallRes = null; G.rs = null; G.phase = 'run'; G.phaseT = 0; G.px = fr.x0 - 170; G.z = 0; G.vz = 0; G.vx = 0; G.jumps = 0; G.invuln = 1.5;
  banner(_t('banner.retry'), 1.8, '#bfe6ff');
}
function drawLedges(c, t) {
  const st = G.st; if (!st.ledges || !st.ledges.length) return; const id = G.S.id;
  if (drawRuinCourses(c, t)) return;
  const moss = id === 'winter' ? '#f4fbff' : id === 'fall' ? '#d9a04a' : id === 'spring' ? '#b9e08a' : '#7fcf6f', stone = id === 'winter' ? ['#b9c4d8', '#9aa6c0'] : ['#a7a3b6', '#8b87a0'];
  for (const l of st.ledges) {
    const sx0 = l.x - G.camX; if (sx0 > W + 40 || sx0 + l.w < -40) continue;
    const top = x => gY(x) - G.camY - l.h, pts = []; for (let i = 0; i <= 8; i++) { const wx = l.x + l.w * i / 8; pts.push([wx - G.camX, top(wx)]); }
    c.save(); c.lineJoin = 'round'; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    const bx1 = pts[8][0], by1 = gY(l.x + l.w) - G.camY + 90, bx0 = pts[0][0], by0 = gY(l.x) - G.camY + 90; c.lineTo(bx1, by1); c.lineTo(bx0, by0); c.closePath();
    const g = c.createLinearGradient(0, pts[0][1], 0, by0); g.addColorStop(0, stone[0]); g.addColorStop(1, stone[1]); c.fillStyle = g; c.fill(); c.lineWidth = 5; c.strokeStyle = PAL.line; c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(60,55,80,.35)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 1; i < 3; i++) { const xx = bx0 + (bx1 - bx0) * i / 3 + Math.sin(l.x + i) * 14, yy = pts[0][1] + 24; c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx + 12, yy + 22); c.lineTo(xx - 6, yy + 44); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 4; c.beginPath(); c.moveTo(bx0 + 14, pts[0][1] + 22); c.lineTo(bx0 + 14, pts[0][1] + 52); c.stroke(); c.restore();
    c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] + (i % 2 ? 11 : 7)) : c.moveTo(p[0], p[1] + 9)); for (let i = 8; i >= 0; i--) c.lineTo(pts[i][0], pts[i][1] - 2); c.closePath(); c.fillStyle = moss; c.fill(); c.lineWidth = 3.2; c.strokeStyle = PAL.line; c.stroke();
    c.restore();
  }
}

/* ===== 구조: 체력이 0이면 사이렌 → 구조 헬기 → 구급대원이 내려와 끌어올린다 ===== */
const rescueLift = () => clamp((G.phaseT - 4.4) * 150, 0, 230);
function drawRescue(c, sx, sy) {
  const t = G.phaseT, ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const hov = sy - 250 + Math.sin(t * 6) * 4;
  let hx = sx + 40 + (1 - ease((t - 0.9) / 1.8)) * 720, hy = hov;
  if (t > 4.4) { hx -= (t - 4.4) * 240; hy -= (t - 4.4) * 110; }
  if (t < 0.9) return;
  const blink = Math.floor(t * 4) % 2 === 0;
  /* 헬기 */
  if (!Sprites.stand(c, 'rescue', 0, hx, hy + 70, 240, 150)) { c.font = '110px sans-serif'; c.textAlign = 'center'; c.fillText('🚁', hx, hy + 40); }
  c.save(); c.globalAlpha = 0.28; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(hx, hy - 78, 120 + Math.sin(t * 40) * 10, 7, 0, 0, 7); c.fill(); c.restore();
  if (t > 2.6) {
    const py = hy + 60 + ease((t - 2.6) / 1.4) * (sy - hy - 60 - 78) - (t > 4.4 ? 0 : 0);
    const lift = rescueLift(), pyy = Math.min(py, sy - 78) - lift * (t > 4.4 ? 0 : 0);
    const ropeY = t > 4.4 ? hy + 70 : hy + 70, px = hx - 10 + (t > 4.4 ? 0 : 0);
    const mx = sx + 36, my = (t < 4.4 ? Math.min(hy + 60 + ease((t - 2.6) / 1.4) * (sy - hy - 60), sy) : sy - lift);
    c.strokeStyle = '#6b5544'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 6, hy + 70); c.lineTo(mx, my - 70); c.stroke();
    if (!Sprites.stand(c, 'rescue', 1, mx, my, 70, 96)) { c.font = '60px sans-serif'; c.textAlign = 'center'; c.fillText('🧑‍🚒', mx, my - 10); }
    if (t > 4.0 && t < 4.5) { c.fillStyle = '#ff6b8a'; c.font = '900 30px ' + FONT; c.textAlign = 'center'; c.fillText(_t('canvas.aid'), sx, sy - 150); }
  }
  if (blink && t < 4.4) { c.fillStyle = 'rgba(255,60,80,.9)'; c.beginPath(); c.arc(hx + 70, hy + 20, 7, 0, 7); c.fill(); }
}

function popTextOnce() { }

/* 날씨를 배경 레이어로 보이게: 소나기 빗줄기 · 폭염 아지랑이 · 바람 · 눈보라 */
function drawWeatherAir(c) {
  const t = G.t;
  if (G.shower > 0) {
    c.fillStyle = 'rgba(38,58,88,.28)'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(205,232,255,.6)'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 64; i++) {
      const sp = 0.55 + ((i * 37) % 10) / 12;
      const x = ((i * 149 - t * 420 * sp) % (W + 200) + W + 200) % (W + 200) - 100;
      const y = ((i * 97 + t * 1500 * sp) % (H + 140)) - 70;
      c.moveTo(x, y); c.lineTo(x - 10, y + 30 * sp);
    }
    c.stroke();
    c.fillStyle = 'rgba(190,225,255,.16)'; c.fillRect(0, H - 78, W, 78);
  }
  drawSummerLook(c, t);
  if (G.heat > 0) {
    c.fillStyle = 'rgba(255,168,76,.14)'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,235,185,.42)'; c.lineWidth = 3;
    for (let k = 0; k < 4; k++) { c.beginPath(); const y = H * 0.40 + k * 26; for (let x = 0; x <= W; x += 26) c.lineTo(x, y + Math.sin(x * 0.018 + t * 3 + k) * 3.4); c.stroke(); }
  }
  if (G.wind > 0) {
    c.fillStyle = 'rgba(255,232,242,.12)'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 14; i++) {
      const x = ((i * 211 - t * 760) % (W + 220) + W + 220) % (W + 220) - 110, y = 70 + (i * 43) % (H - 210);
      c.moveTo(x, y); c.lineTo(x + 66, y - 9);
    }
    c.stroke();
  }
  if (G.blizz > 0) {
    c.fillStyle = 'rgba(248,252,255,.18)'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
    for (let i = 0; i < 56; i++) {
      const x = ((i * 173 - t * 560) % (W + 220) + W + 220) % (W + 220) - 110, y = ((i * 89 + t * 360) % (H + 140)) - 70;
      c.moveTo(x, y); c.lineTo(x + 15, y + 7);
    }
    c.stroke();
  }
}
function updateHud() {
  const st = G.st, ratio = clamp(G.hp / G.hpMax, 0, 1);
  { const ct = $('#comboTxt'); if (ct._n !== G.combo) { if (G.combo > (ct._n || 0) && G.combo >= 3) ct.animate([{ transform: 'scale(1.4)' }, { transform: 'scale(1)' }], 180); ct._n = G.combo; ct.textContent = G.combo >= 3 ? _t('hud.combo', { n: G.combo }) : ''; ct.classList.toggle('hot', G.combo >= 10); } ct.style.opacity = G.combo >= 3 ? clamp(0.25 + G.comboT, 0, 1) : 0; }
  $('#skipTip').style.display = G.phase === 'down' && G.phaseT > BAL.skipAfter ? 'block' : 'none'; $('#hpWrap').classList.toggle('low', ratio < 0.3 && G.phase === 'run');
  $('#hpBar').style.width = (ratio * 100) + '%'; $('#hpBar').style.background = ratio < 0.25 ? 'linear-gradient(#ff8a8a,#ff3b4e)' : 'linear-gradient(#9af0c8,#3fd19a)';
  $('#hpTxt').textContent = _t('hud.hp', { n: Math.ceil(Math.max(0, G.hp)) });
  const mEl = $('#hAc'); if (mEl) mEl.textContent = Math.floor(G.money);
  const bEl = $('#hBag'); if (bEl) bEl.textContent = G.bag.trash.length + '/' + G.bagCap + (G.bag.lost.length ? ' 🔎' + G.bag.lost.length : '');
  $('#hSt').textContent = Object.values(G.stickers).reduce((a, b) => a + b, 0);
  const pr = clamp(G.px / st.len, 0, 1); $('#progFill').style.width = (pr * 100) + '%'; $('#progMe').style.left = `calc(14px + (100% - 28px) * ${pr})`;
  const alt = Math.round(G.m.start + (G.m.top - G.m.start) * pr); $('#alt').textContent = _t('hud.alt', { a: alt, top: G.m.top });
}
/* ===== 오토파일럿 (검증용 DBG 전용) ===== */
function autopilot() {
  if (!G || G.phase === 'rest' || G.phase === 'sort' || G.paused) return; if (G.phase === 'fork') { jumpPress(); return; }
  if (G.phase !== 'run') return; if (G.coach) { if (G.coach.k === 'jump') jumpPress(); else slideDown(true); return; } let slide = false, jump = false, jump2 = false;
  /* 돌담 발판: 다음 발판 앞과 발판 끝에서 뛰고, 모자라면 2단 점프 */
  const L = G.st.ledges, on = L.find(l => G.px >= l.x - 4 && G.px <= l.x + l.w + 4 && G.z >= l.h - 14), next = L.reduce((a, l) => l.x > G.px && (!a || l.x < a.x) ? l : a, null);
  if (next && next.x - G.px < 300) {
    if (G.jumps === 0 && (on ? on.ci === next.ci && on.x + on.w - G.px < 22 : G.z <= 0 && next.x - G.px < 130)) jump = true;
    if (G.jumps === 1 && G.vz < -60 && !on && G.z < next.h + 30) jump2 = true;
  }
  const ev = G.st.events.find(e => e.id === 'helper' && e.shown && !e.done); if (ev && Math.abs(G.px - ev.npc) < 85) slide = true;
  for (const o of G.st.obs) {
    const dx = o.x - G.px; if (dx < -60 || dx > 320) continue;
    if (o.k === 'branch' || o.k === 'frost') { if (dx < 150 && dx > -85) slide = true; }
    else if (o.k === 'big' || (o.k === 'fall' && o.state === 3)) { if (dx > 0 && dx / Math.max(G.vx, 100) < 0.5 && G.jumps === 0) jump = true; if (G.jumps === 1 && G.vz < 150 && dx < 200 && dx > -40) jump2 = true; }
    else if (o.k === 'roll') { if (o.on && dx > 0 && dx / (G.vx + 150) < 0.38 && G.jumps === 0) jump = true; }
    else if (o.k === 'fall') { if (o.state === 2 || o.state === 1) { if (dx > -60 && dx < 140 && G.jumps === 0 && o.state === 2) jump = true; } }
    else if (o.k === 'pit') { if (dx > 0 && dx / Math.max(G.vx, 100) < 0.4 && G.jumps === 0) jump = true; }
    else if (o.k === 'rock') { if (dx > 0 && dx / Math.max(G.vx, 100) < 0.4 && G.jumps === 0) jump = true; }
  }
  const zn = zoneAt(G.px); if (zn && zn.t === 'stones' && G.z <= 0 && G.jumps === 0) { const m = (G.px - zn.x) % (BAL.stoneGap + BAL.stoneLen); if (m >= 90 && m <= 140) jump = true; }
  if (G.z > 0 && G.jumps === 1 && !jump2 && G.vz < 0) { for (const o of G.st.obs) { if (o.k === 'big' && o.x - G.px < 120 && o.x - G.px > -60) jump2 = true; } }
  slideDown(slide); if (jump || jump2) jumpPress();
}
/* ===== 결과 처리 ===== */
let RESULT = null;
/* 코스를 얼마나 왔는지(%) */
const runPct = () => Math.round(100 * G.px / G.st.len);
function finishPlay(kind) {
  const st = G.st, m = G.m, dk = G.dk, D = G.D, sv = state.save; let gain, starsN = 0, shards = 0;
  const hpPct = clamp(G.hp / G.hpMax, 0, 1), acPct = st.trashTotal ? G.sorted / st.trashTotal : 1;
  const base = Math.round(G.money * D.acorn) + G.bonus;
  if (kind === 'clear') { starsN = 1 + (hpPct >= BAL.starHp ? 1 : 0) + (acPct >= BAL.starAcorn ? 1 : 0); gain = base + BAL.clearAcorns + BAL.perStar * starsN; }
  else if (kind === 'rescue') gain = Math.round(base * BAL.failKeep); else gain = base;
  gain = Math.round(gain * (1 + (G.ST.fx.acornBonus || 0)));
  sv.acorns += gain;
  const shut = MOUNTAINS.filter(x => !mountainOpen(x)), at = kind === 'clear' ? 100 : runPct(), best = (sv.best && sv.best[m.id]) || 0;
  sv.best = Object.assign({}, sv.best, { [m.id]: Math.max(at, best) });
  if (kind === 'clear') { const prev = stars(m.id, dk); if (starsN > prev) { shards += (starsN - prev) * BAL.shardPerStar; sv.shards += (starsN - prev) * BAL.shardPerStar; sv.cleared[m.id] = sv.cleared[m.id] || {}; sv.cleared[m.id][dk] = starsN; } }
  for (const k of Object.keys(G.stickers)) if (!sv.stickers.includes(k)) { sv.stickers.push(k); sv.shards += 1; shards += 1; }
  sv.badges += G.badges; persist();
  metrics.end(kind === 'clear' ? 'win' : 'lose', kind === 'clear' ? { stars: starsN, falls: G.falls || 0 } : { why: kind === 'retreat' ? 'gear' : G.why, at: runPct() });
  RESULT = { kind, m, dk, stars: starsN, hpPct, acPct, gain, shards, sorted: G.sorted, trashTotal: st.trashTotal, delivered: G.delivered, lostTotal: st.lostTotal, money: G.money, at, best, left: Math.max(1, Math.round((m.top - m.start) * (1 - G.px / st.len))), hits: G.hits, hitBy: G.hitBy, combo: G.comboBest, opened: shut.filter(mountainOpen), stickers: Object.assign({}, G.stickers), badges: G.badges, evLog: G.evLog.slice(), sec: Math.round(G.t), date: new Date(), firstClear: false, gate: st.gate };
  G = null; go('result');
}
/* ===== 놀이 입력: 터치 제스처(탭=점프, 아래로 쓸기=숙이기, 갈림길 위/아래) ===== */
const TP = new Map(), touch = $('#touch');
/* 탭이 화면에 닿았다는 걸 바로 보여 준다(입력이 들어왔는지 눈으로 확인 가능) */
function tapRipple(x, y) { const d = document.createElement('div'); d.className = 'tapRipple'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.appendChild(d); setTimeout(() => d.remove(), 360); }
/* 터치: 왼쪽 화면 탭 = 점프(두 번 = 2단 점프), 오른쪽 화면 누르고 있기 = 슬라이드. 아래로 쓸기 = 슬라이드 */
/* ===== 놀이 입력 (v1.0.5) =====
   예전: #touch 요소가 눌림을 받아야만 반응했다 → 그 위에 뭔가(앱 컨테이너·SDK·투명 레이어)가 덮이거나 포인터 이벤트가 안 오면 입력이 통째로 사라졌다.
   지금: window 캡처 단계에서 받는다(요소 위치와 무관). pointer → touch → mouse 순으로, 먼저 온 하나만 처리한다(중복 제거).
   왼쪽 탭 = 점프(손가락이 미끄러져도 점프로 유지), 오른쪽 누르기 = 슬라이드, 갈림길은 탭/쓸기. */
const IN = { pd: 0, ts: 0, md: 0, cn: 0, jmp: 0, lastP: -1e9, lastT: -1e9, dirty: false };
const UI_SEL = 'button,a,input,select,label,#pauseOv,#restUi,#sortUi,#gateMsg,#modal,#navbar,#btnPause,[data-ui]';
const inPlay = () => state.screen === 'play' && !!G;
const isUi = t => !!(t && t.closest && t.closest(UI_SEL));
function inputDown(key, cx, cy) {
  tapRipple(cx, cy); if (!G || G.paused) return;
  if (G.phase === 'down') { skipDown(); return; }
  const r = STAGE.getBoundingClientRect(), zone = (cx - r.left) < r.width / 2 ? 'L' : 'R', p = { x0: cx, y0: cy, cls: null, zone }; TP.set(key, p);
  if (G.phase !== 'run') return;   /* 갈림길은 뗄 때(탭) 또는 쓸 때 정한다 */
  if (zone === 'L') { p.cls = 'jump'; jumpPress('tap'); } else { p.cls = 'hold'; slideDown(true); if (!G.slideHeld) return; G.swipeT = BAL.swipeSlide; if (G.z > 0) G.vz = Math.min(G.vz, -900); }
}
function inputMove(key, cx, cy) {
  const p = TP.get(key); if (!p || p.cls || !G || G.paused || G.phase !== 'fork') return;
  const k = STAGE.getBoundingClientRect().width / W, dy = (cy - p.y0) / k;   /* 쓸기는 갈림길에서만 */
  if (dy >= BAL.swipeMin) { p.cls = 'down'; chooseFork('L'); } else if (dy <= -BAL.swipeMin) { p.cls = 'up'; chooseFork('S'); }
}
function inputUp(key, cancel) {
  const p = TP.get(key); TP.delete(key); if (!p || !G) return;
  if (p.cls === 'hold') G.slideHeld = false; else if (p.cls === null && G.phase === 'fork' && !cancel) chooseFork(p.zone === 'L' ? 'S' : 'L');
}
const now_ = () => performance.now();
const CAP = { capture: true, passive: true };
addEventListener('pointerdown', e => { IN.pd++; IN.lastP = now_(); IN.dirty = true; if (!inPlay() || isUi(e.target)) return; audioWake(); inputDown('p' + e.pointerId, e.clientX, e.clientY); }, CAP);
addEventListener('pointermove', e => { if (inPlay()) inputMove('p' + e.pointerId, e.clientX, e.clientY); }, CAP);
addEventListener('pointerup', e => inputUp('p' + e.pointerId, false), CAP);
addEventListener('pointercancel', e => { IN.cn++; IN.dirty = true; inputUp('p' + e.pointerId, true); }, CAP);
addEventListener('touchstart', e => { IN.ts++; IN.dirty = true; if (now_() - IN.lastP < 80) return; IN.lastT = now_(); if (!inPlay() || isUi(e.target)) return; audioWake(); for (const t of e.changedTouches) inputDown('t' + t.identifier, t.clientX, t.clientY); }, CAP);
addEventListener('touchmove', e => { if (now_() - IN.lastP < 400 || !inPlay()) return; for (const t of e.changedTouches) inputMove('t' + t.identifier, t.clientX, t.clientY); }, CAP);
['touchend', 'touchcancel'].forEach(n => addEventListener(n, e => { for (const t of e.changedTouches) inputUp('t' + t.identifier, n === 'touchcancel'); }, CAP));
addEventListener('mousedown', e => { IN.md++; IN.dirty = true; if (now_() - Math.max(IN.lastP, IN.lastT) < 700) return; if (!inPlay() || isUi(e.target) || e.button !== 0) return; audioWake(); inputDown('m', e.clientX, e.clientY); }, CAP);
addEventListener('mousemove', e => { if (e.buttons && now_() - Math.max(IN.lastP, IN.lastT) > 700 && inPlay()) inputMove('m', e.clientX, e.clientY); }, CAP);
addEventListener('mouseup', e => inputUp('m', false), CAP);
/* 입력 진단: 화면 아래 가운데에 "P(포인터) T(터치) M(마우스) X(취소) 점프" 누적 횟수를 작게 보여 준다. 탭할 때 이 숫자가 오르면 입력이 앱까지 도착한 것이다. */
const inDbg = document.createElement('div'); inDbg.id = 'inDbg'; document.body.appendChild(inDbg);
stepHooks.push(() => { if (!IN.dirty && inDbg.dataset.s) return; IN.dirty = false; inDbg.dataset.s = '1'; inDbg.style.display = state.screen === 'play' ? 'block' : 'none'; inDbg.textContent = 'v1.0.8 P' + IN.pd + ' T' + IN.ts + ' M' + IN.md + ' X' + IN.cn + ' J' + IN.jmp; });
function togglePause(force) { if (!G || !['run', 'fork'].includes(G.phase) && force === undefined) { if (!G) return; } const p = force === undefined ? !G.paused : force; G.paused = p; $('#pauseOv').style.display = p ? 'flex' : 'none'; if (p) slideDown(false); sfx('click'); }
$('#gateMsg').onclick = () => { if (G && G.phase === 'retreat' && G.phaseT > BAL.gateSlideT + 0.6) finishPlay('retreat'); };
$('#btnPause').onclick = () => togglePause(); $('#pResume').onclick = () => togglePause(false); $('#pSet').onclick = () => { sfx('click'); openSettings(); };
/* 일시정지 중 언어를 바꾸면 떠 있던 배너(이전 언어)는 지운다 */
langHooks.push(() => { if (G) { G.bannerT = 0; $('#banner').style.display = 'none'; } });
$('#pQuit').onclick = () => { const m = G.m; metrics.end('quit', { at: runPct() }); G = null; $('#pauseOv').style.display = 'none'; state.season = m.season; go('map'); };
