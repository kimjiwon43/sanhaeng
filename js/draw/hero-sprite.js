'use strict';
/* ===== 주인공: Flow 로 만든 다람쥐 포즈 시트 + 움직임 =====
   assets/art/hero-sheet.jpg : 초록 단색 배경 위 5포즈(대기·달리기·점프·슬라이딩·피격).
   assets/art/hero-run.jpg   : 달리기 사이클 프레임들.
   로드할 때 초록을 지워 투명하게 만들고, 빈 세로줄을 기준으로 한 컷씩 자른다.
   움직임: 달리기는 프레임을 돌리고, 모든 포즈에 숨쉬기(눌림·늘어남)와 꼬리 출렁임(세로 띠 흔들기), 점프 기울기를 더한다.
   시트가 준비되기 전에는 손그림 drawHiker 를 폴백으로 쓴다. */
const HeroSprite = (() => {
  const fallback = typeof drawHiker === 'function' ? drawHiker : null;
  const spr = { idle: null, run: null, jump: null, slide: null, hit: null };
  const runF = [];                         /* 달리기 프레임들 (각각 캔버스, .lift = 바닥에서 뜬 높이(px)) */
  const ORDER = ['idle', 'run', 'jump', 'slide', 'hit'];
  let ready = false, baseH = 1, loaded = 0;

  /* 초록 배경을 지우고 컷 단위로 자른 캔버스 배열을 돌려준다 */
  function cutSheet(img) {
    const w = img.width, h = img.height;
    const t = document.createElement('canvas'); t.width = w; t.height = h;
    const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h), px = d.data, solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2], k = gg - Math.max(r, b);
      if (k > 70) px[i * 4 + 3] = 0;
      else if (k > 14) { px[i * 4 + 3] = Math.round(255 * (70 - k) / 56); px[i * 4 + 1] = Math.max(r, b); }
      if (px[i * 4 + 3] > 40) solid[i] = 1;
    }
    g.putImageData(d, 0, 0);
    const wx0 = Math.floor(w * 0.9), wy0 = Math.floor(h * 0.85);       /* 오른쪽 아래 반짝이 워터마크는 무시 */
    const col = new Int32Array(w);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (solid[y * w + x] && !(x > wx0 && y > wy0)) col[x]++;
    const runs = []; let s = -1, gap = 0;
    for (let x = 0; x < w; x++) {
      if (col[x] > 1) { if (s < 0) s = x; gap = 0; }
      else if (s >= 0 && ++gap > 14) { runs.push([s, x - gap]); s = -1; gap = 0; }
    }
    if (s >= 0) runs.push([s, w - 1]);
    let rr = runs.filter(r => r[1] - r[0] > w * 0.05);
    /* 붙어 있는 두 컷은 점유가 가장 적은 세로줄에서 갈라 준다 */
    if (rr.length > 1) { const ws = rr.map(r => r[1] - r[0]).sort((a, b) => a - b), med = ws[ws.length >> 1]; const nr = [];
      rr.forEach(r => { if (r[1] - r[0] > med * 1.7) { let bx = r[0] + (r[1] - r[0]) / 2 | 0, bv = 1e9; for (let x = r[0] + (r[1] - r[0]) * 0.35 | 0; x < r[0] + (r[1] - r[0]) * 0.65; x++) if (col[x] < bv) { bv = col[x]; bx = x; } nr.push([r[0], bx - 1], [bx, r[1]]); } else nr.push(r); }); rr = nr; }
    const out = [];
    rr.forEach(r => {
      let y0 = h, y1 = 0;
      for (let y = 0; y < h; y++) for (let x = r[0]; x <= r[1]; x++) if (solid[y * w + x] && !(x > wx0 && y > wy0)) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const cw = r[1] - r[0] + 1, ch = y1 - y0 + 1, o = document.createElement('canvas'); o.width = cw; o.height = ch;
      o.getContext('2d').drawImage(t, r[0], y0, cw, ch, 0, 0, cw, ch); o.y1 = y1; out.push(o);
    });
    return out;
  }
  function load(src, fn) { const i = new Image(); i.onload = () => { fn(cutSheet(i)); loaded++; finish(); }; i.onerror = () => { loaded++; finish(); }; i.src = src; }
  function finish() {
    if (loaded < 2) return;
    spr.run = spr.run || spr.idle; spr.jump = spr.jump || spr.run; spr.slide = spr.slide || spr.idle; spr.hit = spr.hit || spr.idle;
    if (spr.idle) { baseH = spr.idle.height; ready = true; }
  }
  load('assets/art/hero-sheet.jpg', cuts => { cuts.slice(0, 5).forEach((c, i) => { spr[ORDER[i]] = c; }); });
  load('assets/art/hero-run.jpg', cuts => {
    const floor = Math.max(...cuts.map(c => c.y1));
    cuts.forEach(c => { c.lift = floor - c.y1; runF.push(c); });
    if (cuts.length) spr.run = cuts[0];
  });

  /* 세로 띠로 나눠 그리며 왼쪽(꼬리)일수록 크게 출렁이게 한다 */
  function wiggle(c, sp, t, amp) {
    const w = sp.width, h = sp.height, n = Math.max(8, Math.round(w / 6)), sw = w / n;
    for (let i = 0; i < n; i++) {
      const u = i / n, wt = Math.pow(Math.max(0, 0.55 - u) / 0.55, 1.6);          /* 왼쪽 55% 만 */
      const dx = Math.sin(t * 5 - u * 5) * amp * wt * w * 0.06, dy = Math.sin(t * 5 - u * 5 + 1.2) * amp * wt * h * 0.03;
      c.drawImage(sp, i * sw, 0, sw + 0.6, h, -w / 2 + i * sw + dx, -h + dy, sw + 0.6, h);
    }
  }

  /* 포즈별 부위 위치(스프라이트 가로·세로 비율). 시트를 눈으로 보고 잡았다. */
  const ANCH = {
    idle:  { hat: [0.6, 0.12], belly: [0.62, 0.7], feetL: [0.5, 0.93], feetR: [0.72, 0.93], pack: [0.4, 0.62], hand: [0.9, 0.5] },
    run:   { hat: [0.6, 0.12], belly: [0.62, 0.68], feetL: [0.5, 0.9], feetR: [0.78, 0.93], pack: [0.4, 0.6], hand: [0.92, 0.42] },
    jump:  { hat: [0.55, 0.14], belly: [0.6, 0.65], feetL: [0.4, 0.9], feetR: [0.55, 0.9], pack: [0.2, 0.62], hand: [0.9, 0.38] },
    slide: { hat: [0.55, 0.22], belly: [0.6, 0.7], feetL: [0.3, 0.85], feetR: [0.45, 0.88], pack: [0.35, 0.65], hand: [0.95, 0.6] },
    hit:   { hat: [0.5, 0.1], belly: [0.65, 0.75], feetL: [0.88, 0.86], feetR: [0.96, 0.8], pack: [0.3, 0.8], hand: [0.9, 0.5] }
  };
  const tintCache = new Map();
  /* 상의·하의·신발은 몸 위에 색을 입혀(투명한 곳은 건드리지 않는다) 캐시한다 */
  function dressed(sp, key, eq) {
    const top = eq.top && eq.top !== 'top_base' && ITEMS[eq.top], bot = eq.bottom && eq.bottom !== 'bot_base' && ITEMS[eq.bottom], sho = eq.shoes && eq.shoes !== 'sho_base' && ITEMS[eq.shoes];
    if (!top && !bot && !sho) return sp;
    let m = tintCache.get(sp); if (!m) tintCache.set(sp, m = {});
    const ck = (top ? top.id : '') + '|' + (bot ? bot.id : '') + '|' + (sho ? sho.id : '');
    if (m[ck]) return m[ck];
    const o = document.createElement('canvas'); o.width = sp.width; o.height = sp.height;
    const g = o.getContext('2d'), w = sp.width, h = sp.height, A = ANCH[key];
    g.drawImage(sp, 0, 0); g.globalCompositeOperation = 'source-atop';
    const blob = (a, rx, ry, col, al) => { g.beginPath(); g.ellipse(a[0] * w, a[1] * h, rx * w, ry * h, 0, 0, 7); g.fillStyle = col; g.globalAlpha = al; g.fill(); g.globalAlpha = 1; };
    if (bot) blob([A.belly[0], Math.min(0.92, A.belly[1] + 0.13)], 0.15, 0.06, bot.look.color || '#6b8fd6', 0.9);
    if (top) { blob(A.belly, 0.17, 0.15, top.look.color || '#4a8fe0', 0.7); blob([A.belly[0] + 0.06, A.belly[1] - 0.04], 0.05, 0.06, top.look.color2 || '#fff', 0.55); }
    if (sho) { blob(A.feetL, 0.07, 0.05, sho.look.color || '#8a5230', 0.95); blob(A.feetR, 0.07, 0.05, sho.look.color || '#8a5230', 0.95); }
    o.y1 = sp.y1; o.lift = sp.lift; m[ck] = o; return o;
  }
  /* 모자·배낭·도구는 아이콘을 얹는다. 기본 모자·기본 배낭은 시트에 이미 그려져 있다. */
  function accessories(c, key, eq, w, h) {
    const A = ANCH[key], put = (id, a, size, rot) => { c.save(); c.translate(a[0] * w, a[1] * h); if (rot) c.rotate(rot); ItemIcon(c, id, 0, 0, size); c.restore(); };
    if (eq.pack && eq.pack !== 'pak_base') put(eq.pack, A.pack, h * 0.34, 0);
    if (eq.hat && eq.hat !== 'hat_base') put(eq.hat, A.hat, h * 0.4, key === 'hit' ? 0.4 : 0.05);
    if (eq.tool) put(eq.tool, A.hand, h * 0.26, 0.2);
  }

  /* 발이 (x, y) 에 닿고 대기 포즈 키가 height 인 배율로 그린다. 눌림(sx,sy)·기울기·꼬리 출렁임을 받는다. */
  function blit(c, sp, x, y, height, o) {
    if (!sp) return;
    o = o || {}; const k = height / baseH, w = sp.width, h = sp.height;
    c.save(); c.translate(x, y); c.scale(k, k);
    if (o.rot) c.rotate(o.rot);
    c.scale(o.sx || 1, o.sy || 1);
    c.translate(0, -(sp.lift || 0));
    if (o.alpha != null) c.globalAlpha = o.alpha;
    if (o.wig) wiggle(c, sp, o.t || 0, o.wig); else c.drawImage(sp, -w * 0.5, -h, w, h);
    if (o.after) { c.translate(-w * 0.5, -h); o.after(c, w, h); }
    c.restore();
  }
  return { dressed, accessories, spr, runF, isReady: () => ready, blit, fallback };
})();

/* play.js·result.js 등이 부르는 drawHiker(c, x, y, scale, o) 를 교체한다. 키 규약: 118 * scale */
function drawHiker(c, x, y, scale, o) {
  o = o || {};
  if (!HeroSprite.isReady()) return HeroSprite.fallback ? HeroSprite.fallback(c, x, y, scale, o) : undefined;
  const pose = o.pose || 'idle', H = 118 * scale * 1.15, t = o.t || 0;
  const key = pose === 'run' ? 'run' : pose === 'jump' ? 'jump' : pose === 'slide' ? 'slide' : (pose === 'hit' || pose === 'tired') ? 'hit' : 'idle';
  let sp = HeroSprite.spr[key];
  let bob = 0, rot = 0, sx = 1, sy = 1, wig = 0.6;
  if (pose === 'run') {
    const F = HeroSprite.runF;
    if (F.length) sp = F[Math.floor(t * 13) % F.length];
    const ph = t * 13 * Math.PI;                           /* 프레임 주기에 맞춘 통통 튀기 */
    bob = -Math.abs(Math.sin(ph)) * H * 0.045; sy = 1 + Math.cos(ph * 2) * 0.03; sx = 1 - Math.cos(ph * 2) * 0.018; rot = 0.04; wig = 1.0;
  } else if (pose === 'jump') {
    const vz = o.vz || 0, k = Math.max(-1, Math.min(1, vz / 700));
    rot = -k * 0.22; sy = 1 + Math.abs(k) * 0.07; sx = 1 - Math.abs(k) * 0.05; wig = 1.2;     /* 오를 때 코끝 위로, 떨어질 때 아래로 */
  } else if (pose === 'slide') { rot = 0.06; wig = 1.0; }
  else if (pose === 'cheer' || pose === 'hop') { const ph = t * 8; bob = -Math.abs(Math.sin(ph)) * H * 0.09; sy = 1 + Math.cos(ph * 2) * 0.05; wig = 1.4; }
  else if (pose === 'hit' || pose === 'tired') { rot = Math.sin(t * 20) * 0.04; wig = 1.2; }
  else { /* 대기: 숨쉬기 + 살짝 좌우 */ const br = Math.sin(t * 2.6); sy = 1 + br * 0.022; sx = 1 - br * 0.012; rot = Math.sin(t * 1.3) * 0.015; wig = 0.8; }
  if (o.land && o.land > 0) { sy *= 1 - Math.min(0.12, o.land * 0.0002); sx *= 1 + Math.min(0.1, o.land * 0.0002); }
  const eq = (o.npc || o.gear === false) ? null : (o.equip || (typeof state !== 'undefined' && state.save && state.save.equip));
  if (eq) sp = HeroSprite.dressed(sp, key, eq);
  HeroSprite.blit(c, sp, x, y + bob, H, { rot, sx, sy, alpha: o.alpha, wig, t, after: eq ? (cc, w, h) => HeroSprite.accessories(cc, key, eq, w, h) : null });
}
