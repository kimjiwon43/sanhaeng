'use strict';
/* 화면: 산 지도 — 계절마다 Flow 로 그린 '떠 있는 섬' 일러스트 한 장, 그 위 산 5곳에 말풍선 핀.
   위쪽 탭으로 계절을 옮기고, 핀을 누르면 산 정보(camp)로 간다. 핀 좌표는 원본 그림 비율(0~1). */
const WM = { t: 0, season: 'spring', pins: [], tabs: [], hover: null, press: null, pressT: 0 };
const WM_ART = { spring: 'assets/art/island-1.jpg', summer: 'assets/art/island-2.jpg', fall: 'assets/art/island-3.jpg', winter: 'assets/art/island-4.jpg' };
/* 계절별 5개 산 위치(낮은 산 → 높은 산 순서) */
const WM_PIN = {
  spring: [[0.27, 0.52], [0.335, 0.34], [0.43, 0.27], [0.54, 0.25], [0.69, 0.17]],
  summer: [[0.255, 0.475], [0.385, 0.40], [0.76, 0.43], [0.53, 0.27], [0.69, 0.17]]
};
WM_PIN.fall = WM_PIN.summer; WM_PIN.winter = WM_PIN.spring;
const WM_COL = { spring: '#ff6fa6', summer: '#2fae6c', fall: '#e8742c', winter: '#4f9be0' };
const WM_NAME = { spring: '봄', summer: '여름', fall: '가을', winter: '겨울' };

function wmLayout() {
  WM.pins = []; const sid = WM.season;
  MOUNTAINS.filter(m => m.season === sid).forEach((m, i) => {
    const q = WM_PIN[sid][i]; if (!q) return;
    WM.pins.push({ m, u: q[0], v: q[1], x: 0, y: 0, open: mountainOpen(m), st: stars(m.id, m.diff) });
  });
  WM.tabs = SEASON_IDS.map((s, i) => ({ s, x: W / 2 - 2 * 94 + i * 94 + 3, y: 12, w: 88, h: 40, open: zoneOpen(s) }));
}
function wmPinAt(x, y) {
  for (let i = WM.pins.length - 1; i >= 0; i--) { const p = WM.pins[i]; if (Math.abs(x - p.x) < 50 && y > p.y - 70 && y < p.y + 30) return p; }
  return null;
}
function wmTabAt(x, y) { return WM.tabs.find(t => x >= t.x && x <= t.x + t.w && y >= t.y && y <= t.y + t.h) || null; }
function wmSetSeason(s) { WM.season = s; state.season = s; initWeather(SEASONS[s].particle); wmLayout(); }

Screens.register('worldmap', {
  html: '<button class="btn sun sm" id="wmGear" style="position:absolute;left:14px;bottom:14px;font-size:22px;min-height:50px">🎒 장비·상점</button>',
  enter(life) {
    Screens.get('worldmap').root.querySelector('#wmGear').onclick = () => { sfx('click'); go('gear', { from: 'worldmap' }); };
    const last = state.sel && MTN[state.sel.m];
    WM.season = (last && last.season) || state.season || 'spring'; WM.hover = null;
    wmLayout(); fitHooks.push(wmLayout); WM._fit = wmLayout;
    const toWorld = e => { const r = STAGE.getBoundingClientRect(), k = r.width / W; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
    life.on(cv, 'pointermove', e => {
      const p = toWorld(e), hit = wmPinAt(p.x, p.y);
      WM.hover = hit ? hit.m : null; cv.style.cursor = (hit || wmTabAt(p.x, p.y)) ? 'pointer' : 'default';
    });
    life.on(cv, 'pointerdown', e => {
      const p = toWorld(e), tb = wmTabAt(p.x, p.y);
      if (tb) { sfx('click'); wmSetSeason(tb.s); return; }
      const hit = wmPinAt(p.x, p.y); if (!hit) return;
      if (!hit.open) { sfx('nope'); toast(hit.m.diff === 'normal' ? '이 계절 쉬운 산을 하나 깨면 열려요' : '이 계절 쉬운 산을 모두 깨면 열려요'); return; }
      WM.press = hit.m.id; WM.pressT = 0.25; sfx('click'); go('camp', { mid: hit.m.id });
    });
    if (state.sel == null) state.sel = { m: MOUNTAINS[0].id, d: MOUNTAINS[0].diff };
  },
  exit() { cv.style.cursor = 'default'; const i = fitHooks.indexOf(WM._fit); if (i >= 0) fitHooks.splice(i, 1); },
  update(dt) { WM.t += dt; if (WM.pressT > 0) WM.pressT -= dt; },
  primary() { },
  draw(c) {
    const t = WM.t, sid = WM.season;
    if (!ArtImg.fit(c, WM_ART[sid], W, H)) { c.fillStyle = '#bfe6f5'; c.fillRect(0, 0, W, H); return; }
    /* 계절 탭 */
    WM.tabs.forEach(tb => {
      const on = tb.s === sid;
      c.beginPath(); c.roundRect(tb.x, tb.y + (on ? 0 : 3), tb.w, tb.h, 20);
      c.fillStyle = on ? WM_COL[tb.s] : 'rgba(255,253,247,.9)'; c.fill();
      c.strokeStyle = '#4a2c1a'; c.lineWidth = 3.2; c.stroke();
      c.font = `900 20px ${FONT}`; c.textAlign = 'center'; c.fillStyle = on ? '#fff' : (tb.open ? '#4a2c1a' : '#9b95a8');
      c.fillText((tb.open ? '' : '🔒') + WM_NAME[tb.s], tb.x + tb.w / 2, tb.y + (on ? 0 : 3) + 27);
    });
    /* 산 말풍선 */
    WM.pins.forEach(p => {
      const [x, y0] = ArtImg.map(p.u, p.v); p.x = x; p.y = y0;
      const m = p.m, hov = WM.hover && WM.hover.id === m.id, sel = state.sel && state.sel.m === m.id;
      const k = WM.press === m.id && WM.pressT > 0 ? 0.92 : hov ? 1.12 : 1;
      const y = y0 + Math.sin(t * 2.2 + p.u * 9) * 2.5;
      const bw = 100, bh = 46;
      c.save(); c.translate(x, y); c.scale(k, k);
      c.globalAlpha = p.open ? 1 : 0.82;
      c.beginPath(); c.moveTo(-8, -2); c.lineTo(0, 12); c.lineTo(8, -2); c.closePath(); c.fillStyle = '#fffdf7'; c.fill();
      c.strokeStyle = '#4a2c1a'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
      c.beginPath(); c.roundRect(-bw / 2, -bh - 0, bw, bh, 16);
      c.fillStyle = p.open ? '#fffdf7' : '#e4e1ec'; c.fill(); c.strokeStyle = sel ? '#ffb400' : '#4a2c1a'; c.lineWidth = sel ? 4.5 : 3; c.stroke();
      c.beginPath(); c.moveTo(-7, -3); c.lineTo(7, -3); c.strokeStyle = p.open ? '#fffdf7' : '#e4e1ec'; c.lineWidth = 4; c.stroke();
      c.textAlign = 'center'; c.fillStyle = p.open ? '#4a2c1a' : '#6d6880';
      c.font = `900 17px ${FONT}`; c.fillText((p.open ? '' : '🔒 ') + m.name, 0, -bh + 20);
      /* 별 3칸 / 난이도 */
      if (p.open) {
        for (let i = 0; i < 3; i++) {
          const sx = (i - 1) * 21, sy = -13; c.beginPath();
          for (let j = 0; j < 10; j++) { const r = j % 2 ? 4.2 : 9, a = -Math.PI / 2 + j * Math.PI / 5; c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r); }
          c.closePath(); c.fillStyle = i < p.st ? '#ffc928' : '#e1d9cc'; c.fill(); c.strokeStyle = '#4a2c1a'; c.lineWidth = 1.8; c.stroke();
        }
      } else { c.font = `800 12px ${FONT}`; c.fillText(`${DIFF[m.diff].name} · ${m.top}m`, 0, -11); }
      c.restore();
    });
  }
});
