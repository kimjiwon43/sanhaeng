'use strict';
/* ===== 주인공 의상 그리기 =====
   스프라이트(Flow 일러스트)에서 배(크림색)와 발 위치를 자동으로 찾아, 그 위에 스타일별 의상을 윤곽선·장식과 함께 그린다.
   source-atop 로 그리므로 몸 밖으로 번지지 않는다. 결과는 스프라이트×의상 조합마다 한 번만 그려 캐시한다.
   look.style — top: tee|vest|jacket|raincoat|knit|padded|lifevest · bottom: overalls|pants|shorts|fleece · shoes: sneaker|boot|tall|spikeboot|skate|sprout */
const HeroWear = (() => {
  const LINE = '#5b3b24', bodyCache = new WeakMap();

  /* 배(크림색)·발 위치 찾기 */
  function body(sp, key) {
    let B = bodyCache.get(sp); if (B) return B;
    const w = sp.width, h = sp.height, d = sp.getContext('2d').getImageData(0, 0, w, h).data, xs = [], ys = [];
    for (let y = Math.floor(h * 0.56); y < h; y++) for (let x = Math.floor(w * 0.3); x < w; x++) {
      const i = (y * w + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
      if (a > 200 && r >= 236 && g >= 205 && b >= 158 && b <= 228 && r - b <= 92 && g - b >= 22) { xs.push(x); ys.push(y); }
    }
    const pct = (arr, p) => { arr = arr.slice().sort((a, b) => a - b); return arr[Math.min(arr.length - 1, Math.floor(arr.length * p))]; };
    let cx = w * 0.62, cy = h * 0.74, bw = w * 0.17, bh = h * 0.26;
    if (xs.length > 80) { const x0 = pct(xs, 0.04), x1 = pct(xs, 0.96), y0 = pct(ys, 0.04), y1 = pct(ys, 0.96); cx = (x0 + x1) / 2; cy = (y0 + y1) / 2; bw = Math.max(w * 0.1, x1 - x0); bh = Math.max(h * 0.12, y1 - y0); }
    /* 발: 몸통 폭 안에서 가장 아래에 있는 두 곳(왼쪽·오른쪽) */
    const xa = Math.max(0, Math.floor(cx - bw * 0.95)), xb = Math.min(w - 1, Math.ceil(cx + bw * 1.5)), low = new Int32Array(w).fill(-1);
    for (let x = xa; x <= xb; x++) for (let y = h - 1; y > h * 0.6; y--) { if (d[(y * w + x) * 4 + 3] > 120) { low[x] = y; break; } }
    const best = (from, to) => { let bx = (from + to) >> 1, by = -1; for (let x = from; x <= to; x++) if (low[x] > by) { by = low[x]; bx = x; } return [bx, by < 0 ? h * 0.93 : by]; };
    const mid = Math.round(cx + bw * 0.12), fL = best(xa, mid), fR = best(mid + 1, xb);
    B = { w, h, cx, cy, bw, bh, fL, fR, x0: cx - bw * 0.98, x1: cx + bw * 0.98, top: cy - bh * 0.78, hem: cy + bh * 0.62 };
    if (key === 'slide') { const cx2 = w * 0.68, cy2 = h * 0.82, bw2 = w * 0.12, bh2 = h * 0.11; B = { w, h, cx: cx2, cy: cy2, bw: bw2, bh: bh2, fL: [w * 0.3, h * 0.9], fR: [w * 0.47, h * 0.93], x0: cx2 - bw2, x1: cx2 + bw2, top: cy2 - bh2 * 0.8, hem: cy2 + bh2 * 0.6 }; }
    if (key === 'hit') { const cx2 = w * 0.67, cy2 = h * 0.74, bw2 = w * 0.13, bh2 = h * 0.12; B = { w, h, cx: cx2, cy: cy2, bw: bw2, bh: bh2, fL: [w * 0.78, h * 0.9], fR: [w * 0.93, h * 0.86], x0: cx2 - bw2, x1: cx2 + bw2, top: cy2 - bh2 * 0.8, hem: cy2 + bh2 * 0.6 }; }
    bodyCache.set(sp, B); return B;
  }

  const path = (g, pts) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
  const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const ol = (g, B, lw) => { g.lineWidth = (lw || 1) * B.h * 0.013; g.strokeStyle = LINE; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); };
  const dot = (g, x, y, r, col) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = col; g.fill(); };
  const shade = (g, B, x, y, w, h) => {                                     /* 아래쪽 그림자 + 왼쪽 하이라이트 */
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(0.5, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,30,20,.22)');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
  };

  /* ---------- 상의 ---------- */
  function top(g, B, it) {
    const st = it.look.style, c1 = it.look.color || '#4a8fe0', c2 = it.look.color2 || '#fff';
    const x0 = B.x0 - B.bw * 0.05, x1 = B.x1 + B.bw * 0.05, y0 = B.top, y1 = B.hem, W = x1 - x0, Hh = y1 - y0, u = B.h * 0.013;
    if (st === 'vest' || st === 'lifevest') {                                /* 가운데가 열려 크림색 배가 보인다 */
      const gap = W * (st === 'vest' ? 0.3 : 0.24), mx = (x0 + x1) / 2;
      for (const [a, b] of [[x0, mx - gap / 2], [mx + gap / 2, x1]]) { rr(g, a, y0, b - a, Hh, u * 3); g.fillStyle = c1; g.fill(); ol(g, B); }
      if (st === 'vest') { for (let k = 0; k < 3; k++) dot(g, mx, y0 + Hh * (0.3 + k * 0.25), u * 1.3, c2); rr(g, x0 + W * 0.08, y0 + Hh * 0.55, W * 0.22, Hh * 0.2, u); g.strokeStyle = c2; g.lineWidth = u * 1.2; g.stroke(); rr(g, x1 - W * 0.30, y0 + Hh * 0.55, W * 0.22, Hh * 0.2, u); g.stroke(); }
      else { g.strokeStyle = c2; g.lineWidth = u * 2.4; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx + s * gap * 0.5, y0 + Hh * 0.1); g.lineTo(mx + s * W * 0.32, y1); g.stroke(); } rr(g, mx - W * 0.1, y0 + Hh * 0.45, W * 0.2, Hh * 0.14, u); g.fillStyle = c2; g.fill(); ol(g, B, 0.8); g.beginPath(); g.moveTo(x0 + W * 0.02, y0 + Hh * 0.82); g.lineTo(x1 - W * 0.02, y0 + Hh * 0.82); g.strokeStyle = c2; g.lineWidth = u * 1.6; g.stroke(); }
      shade(g, B, x0, y0, W, Hh); return;
    }
    rr(g, x0, y0, W, Hh, u * 4); g.fillStyle = c1; g.fill(); shade(g, B, x0, y0, W, Hh);
    const mx = (x0 + x1) / 2;
    if (st === 'tee') {
      g.beginPath(); g.ellipse(mx, y0 + u * 0.5, W * 0.2, Hh * 0.17, 0, 0, Math.PI); g.fillStyle = c2; g.globalAlpha = 0.9; g.fill(); g.globalAlpha = 1; ol(g, B, 0.8);
      dot(g, x0 + W * 0.28, y0 + Hh * 0.55, u * 3.2, c2); dot(g, x0 + W * 0.28, y0 + Hh * 0.55, u * 1.5, c1);
    } else if (st === 'jacket') {
      g.beginPath(); g.moveTo(mx, y0); g.lineTo(mx, y1); g.strokeStyle = c2; g.lineWidth = u * 1.6; g.stroke();
      for (const s of [-1, 1]) { path(g, [[mx, y0 - u], [mx + s * W * 0.2, y0 - u], [mx + s * W * 0.07, y0 + Hh * 0.28]]); g.fillStyle = c2; g.fill(); ol(g, B, 0.8); }
      rr(g, x0, y1 - Hh * 0.17, W, Hh * 0.17, u * 2); g.fillStyle = c2; g.globalAlpha = 0.45; g.fill(); g.globalAlpha = 1;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx + s * W * 0.18, y0 + Hh * 0.55); g.lineTo(mx + s * W * 0.38, y0 + Hh * 0.55); g.strokeStyle = 'rgba(40,30,60,.45)'; g.lineWidth = u * 1.3; g.stroke(); }
      rr(g, mx - u * 2.4, y0 + Hh * 0.24, u * 4.8, u * 7, u); g.fillStyle = '#e9e9f2'; g.fill(); ol(g, B, 0.6);
    } else if (st === 'raincoat') {
      g.beginPath(); g.ellipse(mx, y0 + u, W * 0.34, Hh * 0.2, 0, Math.PI, 0); g.fillStyle = it.look.color2 || '#e0a800'; g.fill(); ol(g, B, 0.8);
      g.strokeStyle = c2; g.lineWidth = u * 1.5; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(mx + s * W * 0.09, y0 + Hh * 0.1); g.quadraticCurveTo(mx + s * W * 0.12, y0 + Hh * 0.28, mx + s * W * 0.08, y0 + Hh * 0.4); g.stroke(); dot(g, mx + s * W * 0.08, y0 + Hh * 0.43, u * 1.4, c2); }
      for (let k = 0; k < 3; k++) { dot(g, mx, y0 + Hh * (0.5 + k * 0.16), u * 1.6, c2); ol(g, B, 0.5); }
      g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(x0 + W * 0.22, y0 + Hh * 0.5, W * 0.05, Hh * 0.22, -0.2, 0, 7); g.fill();
    } else if (st === 'knit') {
      g.save(); rr(g, x0, y0, W, Hh, u * 4); g.clip();
      for (let k = 0; k < 4; k++) { const yy = y0 + Hh * (0.18 + k * 0.24); g.fillStyle = c2; g.fillRect(x0, yy, W, Hh * 0.09); }
      g.strokeStyle = 'rgba(70,30,20,.28)'; g.lineWidth = u * 0.8; for (let x = x0; x < x1; x += u * 4) { g.beginPath(); g.moveTo(x, y0); g.lineTo(x + u * 2, y1); g.stroke(); }
      g.restore(); rr(g, x0, y1 - Hh * 0.14, W, Hh * 0.14, u * 2); g.fillStyle = 'rgba(80,30,30,.3)'; g.fill();
      g.beginPath(); g.ellipse(mx, y0 + u, W * 0.22, Hh * 0.16, 0, 0, Math.PI); g.fillStyle = c1; g.fill(); ol(g, B, 0.8);
    } else if (st === 'padded') {
      g.strokeStyle = 'rgba(60,70,110,.4)'; g.lineWidth = u * 1.3; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(x0, y0 + Hh * k * 0.25); g.quadraticCurveTo(mx, y0 + Hh * (k * 0.25 + 0.06), x1, y0 + Hh * k * 0.25); g.stroke(); }
      rr(g, x0 - u, y0 - u * 1.5, W + u * 2, Hh * 0.24, u * 3); g.fillStyle = c2; g.fill(); ol(g, B, 0.9);
      rr(g, x1 - W * 0.3, y0 + Hh * 0.1, W * 0.13, Hh * 0.34, u * 2); g.fillStyle = c2; g.fill(); ol(g, B, 0.8);
    }
    ol(g, B, 1);
    if (st === 'tee') { rr(g, x0, y0, W, Hh, u * 4); ol(g, B, 0.9); }
  }

  /* ---------- 하의 ---------- */
  function bottom(g, B, it) {
    const st = it.look.style, c1 = it.look.color || '#6b8fd6', c2 = it.look.color2 || '#ffb347', deco = it.look.deco, u = B.h * 0.013;
    const x0 = B.cx - B.bw * 0.98, x1 = B.cx + B.bw * 0.98, W = x1 - x0, yw = B.hem - B.bh * 0.12, yEnd = st === 'shorts' ? Math.min(B.h, B.hem + B.bh * 0.55) : B.h;
    rr(g, x0, yw, W, yEnd - yw + (st === 'shorts' ? 0 : B.h), u * 3); g.fillStyle = c1; g.fill(); ol(g, B, 0.9);
    shade(g, B, x0, yw, W, yEnd - yw);
    rr(g, x0, yw, W, B.bh * 0.12, u * 2); g.fillStyle = c2; g.globalAlpha = st === 'overalls' ? 0.0 : 0.6; g.fill(); g.globalAlpha = 1;   /* 허리띠 */
    if (st === 'pants') {
      g.strokeStyle = c2; g.lineWidth = u * 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(B.cx + s * B.bw * 0.74, yw + B.bh * 0.12); g.lineTo(B.cx + s * B.bw * 0.74, B.h); g.stroke(); }
      if (deco === 'knee') for (const f of [B.fL, B.fR]) { g.beginPath(); g.ellipse(f[0], f[1] - B.h * 0.1, B.bw * 0.2, B.bh * 0.13, 0, 0, 7); g.fillStyle = c2; g.fill(); ol(g, B, 0.7); }
      if (deco === 'blossom') for (let k = 0; k < 7; k++) { const px = x0 + W * (0.12 + (k * 0.37) % 0.8), py = yw + (B.h - yw) * (0.2 + (k * 0.29) % 0.7); dot(g, px, py, u * 2.2, c2); dot(g, px, py, u * 0.9, '#fff'); }
    } else if (st === 'shorts') {
      rr(g, x0 - u, yEnd - B.bh * 0.12, W + u * 2, B.bh * 0.12, u * 2); g.fillStyle = c2; g.fill(); ol(g, B, 0.8);
    } else if (st === 'fleece') {
      g.fillStyle = c2; for (let x = x0; x < x1; x += u * 5) { g.beginPath(); g.arc(x + u * 2.5, yw + B.bh * 0.13, u * 3, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.45)'; for (let k = 0; k < 14; k++) dot(g, x0 + W * ((k * 0.171) % 1), yw + (B.h - yw) * ((k * 0.37) % 1), u * 1.6, '#fff');
    } else if (st === 'overalls') {
      const bx0 = B.cx - B.bw * 0.62, bx1 = B.cx + B.bw * 0.62, by0 = B.top + B.bh * 0.55;
      rr(g, bx0, by0, bx1 - bx0, B.hem - by0 + B.bh * 0.15, u * 3); g.fillStyle = c1; g.fill(); ol(g, B, 0.9);
      g.strokeStyle = c1; g.lineWidth = u * 3.2; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(B.cx + s * B.bw * 0.5, by0); g.lineTo(B.cx + s * B.bw * 0.62, B.top - B.bh * 0.05); g.stroke(); }
      g.strokeStyle = LINE; g.lineWidth = u * 0.8; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(B.cx + s * B.bw * 0.5 + u * 1.6, by0); g.lineTo(B.cx + s * B.bw * 0.62 + u * 1.6, B.top - B.bh * 0.05); g.stroke(); }
      dot(g, B.cx - B.bw * 0.5, by0 + u * 1.2, u * 1.8, c2); dot(g, B.cx + B.bw * 0.5, by0 + u * 1.2, u * 1.8, c2);
      rr(g, B.cx - B.bw * 0.22, by0 + B.bh * 0.25, B.bw * 0.44, B.bh * 0.3, u * 2); g.strokeStyle = c2; g.lineWidth = u * 1.3; g.stroke();
    }
  }

  /* ---------- 신발 ---------- */
  function shoes(g, B, it) {
    const st = it.look.style, c1 = it.look.color || '#8a5230', c2 = it.look.color2 || '#fff', u = B.h * 0.013, fw = B.bw * 0.34;
    for (const f of [B.fL, B.fR]) {
      const fx = f[0], fy = f[1], tall = st === 'tall' || st === 'skate', hh = tall ? B.h * 0.2 : st === 'boot' || st === 'spikeboot' || st === 'sprout' ? B.h * 0.13 : B.h * 0.085;
      rr(g, fx - fw, fy - hh, fw * 2, hh + u, u * 3); g.fillStyle = c1; g.fill(); ol(g, B, 0.9);
      shade(g, B, fx - fw, fy - hh, fw * 2, hh);
      rr(g, fx - fw, fy - u * 2.2, fw * 2, u * 3.2, u); g.fillStyle = st === 'skate' ? '#dff3ff' : c2; g.fill();                       /* 밑창 */
      if (st === 'boot' || st === 'spikeboot' || st === 'sprout') { rr(g, fx - fw, fy - hh, fw * 2, u * 3, u); g.fillStyle = c2; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; g.strokeStyle = c2; g.lineWidth = u * 1.1; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(fx - fw * 0.15, fy - hh * (0.55 - k * 0.22)); g.lineTo(fx + fw * 0.45, fy - hh * (0.55 - k * 0.22)); g.stroke(); } }
      if (st === 'sneaker') { g.beginPath(); g.ellipse(fx + fw * 0.55, fy - hh * 0.45, fw * 0.45, hh * 0.42, 0, 0, 7); g.fillStyle = c2; g.fill(); ol(g, B, 0.6); }
      if (st === 'tall') { rr(g, fx - fw, fy - hh, fw * 2, u * 3, u); g.fillStyle = c2; g.fill(); ol(g, B, 0.7); g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(fx - fw * 0.45, fy - hh * 0.5, fw * 0.14, hh * 0.3, 0, 0, 7); g.fill(); }
      if (st === 'spikeboot') { g.fillStyle = '#e4e4f0'; for (let k = 0; k < 4; k++) { path(g, [[fx - fw + k * fw * 0.55, fy + u], [fx - fw + k * fw * 0.55 + fw * 0.22, fy - u], [fx - fw + k * fw * 0.55 + fw * 0.44, fy + u]]); g.fill(); } }
      if (st === 'sprout') { g.beginPath(); g.ellipse(fx - fw * 0.1, fy - hh - u * 2, u * 3.4, u * 2, -0.6, 0, 7); g.fillStyle = '#7fe08a'; g.fill(); ol(g, B, 0.6); g.beginPath(); g.ellipse(fx + fw * 0.35, fy - hh - u * 2, u * 3.4, u * 2, 0.6, 0, 7); g.fill(); ol(g, B, 0.6); }
      if (st === 'skate') { g.fillStyle = '#9fb7cf'; g.fillRect(fx - fw * 1.05, fy + u * 0.5, fw * 2.1, u * 1.6); }
    }
  }

  /* 스프라이트 sp 에 의상을 입힌 캔버스 */
  function paint(sp, items, key) {
    const o = document.createElement('canvas'); o.width = sp.width; o.height = sp.height;
    const g = o.getContext('2d'); g.drawImage(sp, 0, 0); g.globalCompositeOperation = 'source-atop';
    const B = body(sp, key);
    if (items.bottom) bottom(g, B, items.bottom);
    if (items.top) top(g, B, items.top);
    if (items.shoes) shoes(g, B, items.shoes);
    o.y1 = sp.y1; o.lift = sp.lift; return o;
  }
  return { paint, body };
})();
