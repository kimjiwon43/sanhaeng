'use strict';
/* 공통 배경: 하늘·해·구름·능선·나무·지면·날씨 파티클, 메뉴 화면 배경 */
/* ===== 배경 ===== */
const lite = (col, a) => mix(col.startsWith('#') ? col : '#cccccc', '#ffffff', a);
function ridge(c, camX, par, base, amp, freq, seed, color, peaky, cy, W_) {
  const pts = [];
  for (let x = 0; x <= W_ + 10; x += 10) {
    const wx = (x + camX * par) * freq + seed; let h;
    if (peaky) { const sn = Math.abs(Math.sin(wx * 0.5)); h = (0.34 + 0.66 * Math.pow(sn, 0.72)) * (0.7 + 0.3 * Math.sin(wx * 0.37 + seed)); }
    else h = (0.5 + 0.5 * Math.sin(wx)) * (0.6 + 0.4 * Math.sin(wx * 0.43 + seed * 2));
    pts.push([x, base - amp * h - cy * par * 0.6]);
  }
  c.beginPath(); c.moveTo(0, H); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(W_, H); c.closePath(); c.fillStyle = color; c.fill();
  const edge = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (peaky) { c.save(); c.beginPath(); c.moveTo(0, H); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(W_, H); c.closePath(); c.clip(); const lim = base - amp * 0.86 - cy * par * 0.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(W_, 0); for (let x = W_; x >= 0; x -= 10) c.lineTo(x, lim + Math.sin(x * 0.09 + seed) * 6 + Math.abs(Math.sin(x * 0.21)) * 5); c.closePath(); c.fillStyle = '#ffffff'; c.fill(); c.restore(); }
  edge(); c.lineWidth = 3.8; c.strokeStyle = PAL.line; c.stroke();
  
}
function cloudShape(c, x, y, k) { c.beginPath(); c.arc(x - 26 * k, y + 5 * k, 15 * k, 0, 7); c.arc(x - 6 * k, y - 4 * k, 21 * k, 0, 7); c.arc(x + 22 * k, y + 2 * k, 17 * k, 0, 7); c.roundRect(x - 40 * k, y + 2 * k, 80 * k, 18 * k, 9 * k); }
function drawBackdrop(c, S, camX, cy, t) {
  if (drawArtBackdrop(c, S, camX, cy)) return;
  const p = S.pal, g = c.createLinearGradient(0, 0, 0, H * 0.8); g.addColorStop(0, p.skyTop); g.addColorStop(1, p.skyBot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  // 해: 눈 감고 웃는 얼굴
  const sunC = S.id === 'winter' ? '#ffffff' : S.id === 'fall' ? '#ffb36b' : '#fff4a8', sx = W - 180, sy = 110, ink = S.id === 'winter' ? '#8a8fbf' : S.id === 'fall' ? '#c8602a' : '#d9922a';
  c.fillStyle = sunC; c.globalAlpha = 0.3; c.beginPath(); c.arc(sx, sy, 66 + Math.sin(t * 1.4) * 2, 0, 7); c.fill(); c.globalAlpha = 1;
  c.save(); c.translate(sx, sy); c.rotate(t * 0.15); c.globalAlpha = 0.75; for (let i = 0; i < 10; i++) { c.rotate(Math.PI / 5); c.beginPath(); c.arc(0, -55, 5.5, 0, 7); c.fillStyle = sunC; c.fill(); } c.restore(); c.globalAlpha = 1;
  c.beginPath(); c.arc(sx, sy, 42, 0, 7); c.fillStyle = sunC; c.fill(); c.lineWidth = 2.4; c.strokeStyle = ink; c.globalAlpha = 0.75; c.stroke(); c.globalAlpha = 1;
  if (false) for (const q of [-1, 1]) { c.beginPath(); c.arc(sx + q * 15, sy - 3, 6.5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
  c.beginPath(); c.arc(sx, sy, 42, 0, 7); c.strokeStyle = PAL.line; c.lineWidth = 4; c.stroke();
  // 구름: 일부는 볼터치 얼굴
  for (let i = 0; i < 5; i++) {
    const cxp = ((i * 260 - camX * 0.04 - t * 9) % (W + 300) + W + 300) % (W + 300) - 150, cyp = 62 + (i * 53 % 90), k = 0.9 + (i % 3) * 0.12;
    c.lineJoin = 'round'; c.strokeStyle = PAL.line; c.lineWidth = 8; cloudShape(c, cxp, cyp, k); c.stroke(); c.fillStyle = '#ffffff'; cloudShape(c, cxp, cyp, k); c.fill(); c.save(); cloudShape(c, cxp, cyp, k); c.clip(); c.fillStyle = '#d9edf8'; c.fillRect(cxp - 60 * k, cyp + 7 * k, 130 * k, 30 * k); c.restore();
    if (false) { c.fillStyle = PAL.eye; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(cxp + q * 11 * k, cyp + 4 * k, 2.4 * k, 3.2 * k, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,130,150,.55)'; for (const q of [-1, 1]) { c.beginPath(); c.arc(cxp + q * 21 * k, cyp + 10 * k, 4.6 * k, 0, 7); c.fill(); } c.strokeStyle = PAL.eye; c.lineWidth = 1.8; c.lineCap = 'round'; c.beginPath(); c.arc(cxp, cyp + 6 * k, 3.4 * k, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  }
  ridge(c, camX, 0.08, 300, 150, 0.0042, 1.3, p.far, true, cy, W);
  ridge(c, camX, 0.18, 360, 110, 0.0055, 4.2, mix(p.far, p.near, 0.5), false, cy, W);
  ridge(c, camX, 0.3, 420, 85, 0.0075, 7.7, p.near, false, cy, W);
}
function blobUnion(c, list, fill, lw) { c.lineJoin = 'round'; c.strokeStyle = PAL.line; c.lineWidth = lw; for (const q of list) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.stroke(); } c.fillStyle = fill; for (const q of list) { c.beginPath(); c.arc(q[0], q[1], q[2], 0, 7); c.fill(); } }
function drawTree(c, S, x, y, s, v, t) {
  if (Sprites.stand(c, 'trees-' + S.id, v % 3, x, y + 2, 210 * s, 190 * s, { rot: Math.sin(t * 1.3 + x * 0.01) * 0.012 })) return;
  c.save(); c.translate(x, y); c.scale(s, s); const sw = Math.sin(t * 1.3 + x * 0.01);
  if (S.id === 'winter') {
    c.beginPath(); c.roundRect(-7, -30, 14, 30, 6); outlineFill(c, PAL.wood, 3);
    for (let i = 0; i < 3; i++) { const rx = 42 - i * 9, ry = 27 - i * 3, yy = -34 - i * 31, sx2 = sw * (i + 1) * 1.1; c.beginPath(); c.ellipse(sx2, yy, rx, ry, 0, 0, 7); outlineFill(c, '#5aa383', 3.2); c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(sx2 - rx * 0.35, yy - ry * 0.3, rx * 0.3, ry * 0.2, -0.5, 0, 7); c.fill();
      c.beginPath(); c.ellipse(sx2, yy - ry * 0.55, rx * 0.78, ry * 0.5, 0, Math.PI, 0); c.quadraticCurveTo(sx2 + rx * 0.4, yy - ry * 0.1, sx2, yy - ry * 0.3); c.quadraticCurveTo(sx2 - rx * 0.4, yy - ry * 0.1, sx2 - rx * 0.78, yy - ry * 0.55); c.fillStyle = '#fff'; c.fill(); }
    pom(c, sw * 3.4, -125, 6, '#ffffff');
  } else {
    c.beginPath(); c.roundRect(-7, -44, 14, 46, 5); outlineFill(c, PAL.wood, 4); c.fillStyle = PAL.woodD; c.beginPath(); c.roundRect(2, -40, 5, 38, 3); c.fill();
    const cols = S.id === 'spring' ? ['#ffb7d0', '#ff9ec0', '#ffd1dc'] : S.id === 'summer' ? ['#4cc46a', '#58cf7a', '#3fb35e'] : ['#ef5a4a', '#ff9f43', '#ffc94a'];
    const cc = cols[v % 3], sh = mix(cc, '#5a2a3a', 0.22);
    const layers = [[0, -34, 34, 19], [-3, -56, 27, 17], [2, -76, 18, 14]];
    layers.forEach(([lx, ly, rx, ry], i) => { const w = sw * (i + 1) * 0.9; c.beginPath(); c.ellipse(lx + w, ly, rx, ry, 0, 0, 7); c.fillStyle = sh; c.fill(); c.save(); c.clip(); c.beginPath(); c.ellipse(lx + w - 5, ly - 5, rx, ry, 0, 0, 7); c.fillStyle = cc; c.fill(); c.restore(); c.beginPath(); c.ellipse(lx + w, ly, rx, ry, 0, 0, 7); c.strokeStyle = PAL.line; c.lineWidth = 4; c.stroke(); });
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-12 + sw, -80, 5, 3, -0.5, 0, 7); c.fill();
  }
  c.restore();
}
function drawDecor(c, S, d, sx, gyv, t) {
  if (d.k === 'tree') drawTree(c, S, sx, gyv + 4, d.s, d.v, t);
  else if (d.k === 'bush' && Sprites.stand(c, 'trees-' + S.id, 3 + ((d.v || 0) & 1), sx, gyv + 4, 110 * d.s, 70 * d.s, { rot: Math.sin(t * 1.6 + sx * 0.02) * 0.02 })) { /* 스프라이트로 그림 */ }
  else if (d.k === 'bush') { const cc = S.id === 'winter' ? '#ffffff' : S.id === 'fall' ? '#ff9f43' : S.id === 'spring' ? '#ffb7d0' : '#3fb68b'; c.save(); c.translate(sx, gyv + 3); c.scale(d.s, d.s); const sw = Math.sin(t * 1.6 + sx * 0.02) * 0.04; c.rotate(sw); blobUnion(c, [[-16, -12, 14], [0, -17, 19], [16, -12, 14]], cc, 7);
    c.fillStyle = lite(cc, 0.5); c.beginPath(); c.ellipse(-6, -26, 8, 4.5, -0.5, 0, 7); c.fill(); c.fillStyle = S.id === 'winter' ? '#bfe6ff' : S.pal.accent; for (const [dx, dy] of [[-12, -8], [10, -22], [18, -8]]) { c.beginPath(); c.arc(dx, dy, 3, 0, 7); c.fill(); } c.restore(); }
  else if (d.k === 'flower') { c.save(); c.translate(sx, gyv + 3); c.rotate(Math.sin(t * 1.8 + sx * 0.03) * 0.08); c.strokeStyle = PAL.line; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -17); c.stroke(); c.strokeStyle = '#6fbf6a'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(7, -7, 6, 3, -0.6, 0, 7); outlineFill(c, '#6fbf6a', 2.2); blossom(c, 0, -22, 8.5, [S.pal.accent, '#fff', S.pal.soft][d.v % 3], '#ffe27a'); c.restore(); }
}
function scatter(c, S, wx, sx, sy, k) {
  const ty = k % 7; c.save(); c.translate(sx, sy + 4); c.lineJoin = 'round'; c.lineCap = 'round';
  if (ty === 0 || ty === 4) { c.strokeStyle = '#6fbf6a'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -10); c.stroke(); blossom(c, 0, -13, 5.2, [S.pal.accent, '#fff', S.pal.soft][k % 3], '#ffe27a'); }
  else if (ty === 1 || ty === 6) { c.strokeStyle = PAL.line; c.lineWidth = 6.2; c.beginPath(); for (const q of [-5, 0, 5]) { c.moveTo(q * 0.6, 0); c.quadraticCurveTo(q * 1.2, -7, q * 1.7, -12 + Math.abs(q) * 0.6); } c.stroke(); c.strokeStyle = S.id === 'winter' ? '#bfe6d4' : S.id === 'fall' ? '#c9b24a' : '#6fd07a'; c.lineWidth = 3.2; c.stroke(); }
  else if (ty === 2) { c.beginPath(); c.roundRect(-3, -8, 6, 9, 3); outlineFill(c, '#fff7e8', 2.2); c.beginPath(); c.ellipse(0, -9, 8, 6.5, 0, Math.PI, 0); c.closePath(); outlineFill(c, S.id === 'winter' ? '#9fd0f0' : '#ff6b6b', 2.2); c.fillStyle = '#fff'; for (const [dx, dy] of [[-3.5, -11], [2.5, -12.5]]) { c.beginPath(); c.arc(dx, dy, 1.3, 0, 7); c.fill(); } }
  else if (ty === 3) { c.beginPath(); c.ellipse(-4, -3, 6, 4.2, 0, 0, 7); outlineFill(c, '#c9c6d6', 2.2); c.beginPath(); c.ellipse(5, -2, 4.4, 3.2, 0, 0, 7); outlineFill(c, '#b6b3c6', 2.2); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-5.5, -4.5, 2, 1.1, -0.4, 0, 7); c.fill(); }
  c.restore();
}
/* 세로 화면은 길 아래가 넓다: 앞쪽 언덕을 겹쳐 깊이를 준다(앞일수록 조금 더 빨리 흐른다) */
function groundLayers(c, S, camX, pts) {
  const y0 = pts[pts.length >> 1][1], cols = [0.16, 0.3, 0.44].map(u => mix(S.pal.groundD, S.id === 'winter' ? '#5d7fb8' : S.id === 'fall' ? '#5a4a1c' : '#0f4a34', u));
  for (let i = 0; i < 3; i++) {
    const par = 1.12 + i * 0.16, base = y0 + 118 + i * 104, cam = camX * par, top = wx => base + 20 * Math.sin(wx * 0.006 + i * 2.1) + 9 * Math.sin(wx * 0.017 + i);
    if (base - 30 > H) break;
    c.beginPath(); c.moveTo(-16, H + 10); for (let sx = -16; sx <= W + 16; sx += 16) c.lineTo(sx, top(sx + cam)); c.lineTo(W + 16, H + 10); c.closePath(); c.fillStyle = cols[i]; c.fill();
    c.beginPath(); for (let sx = -16; sx <= W + 16; sx += 16) c.lineTo(sx, top(sx + cam) + 4); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.13)'; c.stroke();
    const gap = 150 - i * 12;
    for (let n = Math.floor(cam / gap); n * gap < cam + W + gap; n++) { const k = (Math.imul(n + i * 131, 2654435761) >>> 0) % 997, wx = n * gap + k % 60, sx = wx - cam; if (k % 5 < 2) Sprites.stand(c, 'trees-' + S.id, 3 + (k & 1), sx, top(wx) + 14, 96 + i * 18, 62 + i * 12); else { c.save(); c.translate(sx, top(wx)); c.scale(1.25 + i * 0.2, 1.25 + i * 0.2); scatter(c, S, 0, 0, 0, k); c.restore(); } }
  }
}
function drawGround(c, S, camX, camY, gy) {
  const pts = []; for (let sx = -16; sx <= W + 16; sx += 16) pts.push([sx, gy(sx + camX) - camY]);
  c.beginPath(); c.moveTo(-16, H + 10); pts.forEach(p => c.lineTo(p[0], p[1])); c.lineTo(W + 16, H + 10); c.closePath(); c.fillStyle = S.pal.ground; c.fill();
  c.beginPath(); c.moveTo(-16, H + 10); pts.forEach(p => c.lineTo(p[0], p[1] + 56)); c.lineTo(W + 16, H + 10); c.closePath(); c.fillStyle = S.pal.groundD; c.fill();
  if (H > 700) groundLayers(c, S, camX, pts);
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1] + 8) : c.moveTo(p[0], p[1] + 8)); c.lineWidth = 10; c.strokeStyle = mix(S.pal.ground, '#ffffff', 0.55); c.stroke();
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.lineWidth = 6.5; c.strokeStyle = PAL.line; c.stroke();
  for (let wx = Math.floor(camX / 53) * 53; wx < camX + W + 53; wx += 53) { const sx = wx - camX, yy = gy(wx) - camY + 22 + ((wx * 7) % 24); c.fillStyle = S.pal.groundD; c.beginPath(); c.ellipse(sx, yy, 7, 3.4, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(sx - 2, yy - 1.2, 1.6, 0, 7); c.fill(); }
  for (let wx = Math.floor(camX / 64) * 64; wx < camX + W + 64; wx += 64) { const k = (Math.imul(Math.round(wx / 64), 2654435761) >>> 0) % 997; if (k % 7 === 5) continue; const gx = wx + (k % 23) - 11; scatter(c, S, gx, gx - camX, gy(gx) - camY, k); }
}
/* ===== 날씨 파티클 ===== */
const WX = { type: null, list: [] };
function initWeather(type) {
  WX.type = type; const n = Math.round((type === 'rain' ? 90 : type === 'none' ? 0 : 55) * Math.min(1.7, Math.max(1, W * H / 518400))); const r = makeRng(7);
  WX.list = Array.from({ length: n }, () => { const o = { x: r() * W, y: r() * H, s: 0.6 + r() * 0.8, ph: r() * 6.28, rot: r() * 6.28, c: Math.floor(r() * 3) }, q = r(); o.k = q < 0.07 ? 'heart' : q < 0.2 ? 'spark' : 'base'; return o; });
}
function updateWeather(dt, push, boost) {
  for (const p of WX.list) {
    const b = boost || 1;
    if (WX.type === 'rain') { p.y += 560 * p.s * dt * b; p.x += (-70 + push) * dt; }
    else if (WX.type === 'snow') { p.y += 55 * p.s * dt * b; p.x += (Math.sin(p.ph) * 22 + push + 10) * dt; p.ph += dt * 1.5; }
    else { p.y += 50 * p.s * dt * b; p.x += (Math.sin(p.ph) * 35 + 36 + push) * dt; p.ph += dt * 1.6; p.rot += dt * 2.2; }
    if (p.y > H + 20) { p.y = -20; p.x = Math.random() * W; } if (p.x > W + 30) p.x = -30; if (p.x < -40) p.x = W + 30;
  }
}
function heartPath(c, r) { c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 2, -r * 0.4, -r * 0.7, -r * 1.6, 0, -r * 0.5); c.bezierCurveTo(r * 0.7, -r * 1.6, r * 2, -r * 0.4, 0, r * 0.9); }
function drawWeather(c) {
  const pastel = WX.type === 'petal' ? '#ffc2d6' : WX.type === 'leaf' ? '#ffd56b' : '#ffffff';
  for (const p of WX.list) {
    if (p.k === 'heart' && WX.type !== 'rain') { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(p.ph) * 0.4); c.globalAlpha = 0.9; heartPath(c, 3.6 * p.s + 1.5); c.fillStyle = WX.type === 'snow' ? '#ffc2d6' : '#ff9ab8'; c.fill(); c.restore(); continue; }
    if (p.k === 'spark') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot * 0.2); c.globalAlpha = 0.55 + 0.4 * Math.sin(p.ph * 2.2 + p.rot); c.fillStyle = WX.type === 'rain' ? '#e8f7ff' : '#fff6b8'; star4(c, 4 + p.s * 3); c.fill(); c.restore(); continue; }
    if (WX.type === 'rain') { c.save(); c.translate(p.x, p.y); c.rotate(0.12); const s = p.s; c.beginPath(); c.moveTo(0, -10 * s); c.quadraticCurveTo(4.6 * s, -1 * s, 3.2 * s, 2.4 * s); c.arc(0, 2.4 * s, 3.2 * s, 0, Math.PI); c.quadraticCurveTo(-4.6 * s, -1 * s, 0, -10 * s); c.fillStyle = 'rgba(205,235,255,.85)'; c.fill(); c.strokeStyle = 'rgba(70,120,180,.45)'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
    else if (WX.type === 'snow') { const r = 2.8 + p.s * 2.2; c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.arc(p.x, p.y, r + 2.4, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.97)'; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); }
    else { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); if (WX.type === 'petal') { c.fillStyle = ['#ffc2d6', '#ffd9e5', '#ffadc8'][p.c]; c.beginPath(); c.ellipse(0, 0, 7.5 * p.s, 5.2 * p.s, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-2 * p.s, -1.4 * p.s, 2.6 * p.s, 1.5 * p.s, 0, 0, 7); c.fill(); } else { c.fillStyle = ['#ff9f43', '#e8505b', '#ffd56b'][p.c]; c.beginPath(); c.ellipse(0, 0, 8 * p.s + 1, 5.6 * p.s + 1, 0, 0, 7); c.fill(); c.strokeStyle = PAL.line; c.lineWidth = 1.3; c.stroke(); c.beginPath(); c.moveTo(-6 * p.s, 0); c.lineTo(6 * p.s, 0); c.strokeStyle = 'rgba(74,59,71,.6)'; c.stroke(); } c.restore(); }
  }
}
/* ===== 메뉴 화면 공통 배경 (로비·지도·상점·결과·성별) ===== */
const flatGy = x => 470 + 6 * Math.sin(x * 0.01);
let LOBBY_DECOR = [];
function buildLobbyDecor() {
  const base = [{ k: 'tree', x: 70, s: 1.5, v: 0 }, { k: 'bush', x: 230, s: 1.2, v: 0 }, { k: 'flower', x: 320, s: 1, v: 0 }, { k: 'flower', x: 610, s: 1, v: 1 }, { k: 'bush', x: 700, s: 1, v: 0 }, { k: 'tree', x: 890, s: 1.7, v: 1 }];
  LOBBY_DECOR = base.map(d => Object.assign({}, d, { x: d.x + OX })); if (OX > 20) { LOBBY_DECOR.push({ k: 'tree', x: 40, s: 1.35, v: 2 }, { k: 'bush', x: 150, s: 1.1, v: 0 }, { k: 'flower', x: 100, s: 1, v: 2 }, { k: 'tree', x: W - 50, s: 1.45, v: 2 }, { k: 'bush', x: W - 170, s: 1.1, v: 0 }, { k: 'flower', x: W - 110, s: 1, v: 0 }); }
}
function drawScene(c, S, gyBase) { drawBackdrop(c, S, 0, 0, T); const gy = gyBase === undefined ? flatGy : () => gyBase; drawGround(c, S, 0, 0, gy); for (const d of LOBBY_DECOR) drawDecor(c, S, d, d.x, gy(d.x), T); }

/* 세로 놀이 화면: 그림을 지나치게 늘리지 않고 길 뒤에 세우고, 위는 그림의 하늘색을 이어 구름을 띄운다 */
const tallArt = {};
function drawTallBackdrop(c, S, im, camX, cy) {
  let A = tallArt[S.id];
  if (!A) {
    const sw = Math.floor(im.naturalWidth * 0.97), sh = Math.floor(im.naturalHeight * 0.9), cv = document.createElement('canvas'); cv.width = sw; cv.height = sh;
    const g = cv.getContext('2d'); g.drawImage(im, 0, 0, sw, sh, 0, 0, sw, sh); const p = g.getImageData(Math.round(sw * 0.42), 6, 1, 1).data;
    const m = g.createLinearGradient(0, 0, 0, sh * 0.2); m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = m; g.fillRect(0, 0, sw, sh * 0.2);
    A = tallArt[S.id] = { cv, sky: '#' + [p[0], p[1], p[2]].map(v => v.toString(16).padStart(2, '0')).join('') };
  }
  const h = Math.min(CAMBASE + 40, 780), y = CAMBASE + 60 - h - (cy || 0) * 0.05, tw = A.cv.width * h / A.cv.height, off = -(camX || 0) * 0.12;
  const g = c.createLinearGradient(0, 0, 0, y + h * 0.2); g.addColorStop(0, mix(A.sky, S.pal.skyTop, 0.35)); g.addColorStop(1, A.sky); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const sp = W + 260, x = ((i * 233 - (camX || 0) * (0.05 + i * 0.012) - T * 6) % sp + sp) % sp - 130, yy = 200 + (i * 97 % 190), k = 0.95 + (i % 3) * 0.25; if (yy > y + h * 0.3) continue; c.save(); c.globalAlpha = 0.8; cloudShape(c, x, yy, k); c.fillStyle = '#ffffff'; c.fill(); c.clip(); c.fillStyle = 'rgba(190,205,235,.45)'; c.fillRect(x - 60 * k, yy + 8 * k, 130 * k, 30 * k); c.restore(); }
  for (let i = Math.floor(-off / tw) - 1; i * tw + off < W; i++) { const x = off + i * tw; if (x + tw < 0) continue; c.save(); c.translate(x, y); if (i & 1) { c.translate(tw, 0); c.scale(-1, 1); } c.drawImage(A.cv, 0, 0, tw + 1, h); c.restore(); }
  return true;
}
/* Flow 배경 일러스트: 화면 높이에 맞춰 좌우 거울 반복(이음새 없음)하며 느리게 흐른다 */
function drawArtBackdrop(c, S, camX, cy) {
  const im = ArtImg.get('assets/art/bg-' + S.id + '.jpg'); if (!im.complete || !im.naturalWidth) return false;
  if (H > 700) return drawTallBackdrop(c, S, im, camX, cy);
  const sw = im.naturalWidth * 0.97, sh = im.naturalHeight * 0.9, k = H * 0.82 / sh, tw = sw * k;
  const off = -(camX || 0) * 0.12, oy = -(cy || 0) * 0.05 + 6;
  c.fillStyle = S.pal.skyBot; c.fillRect(0, 0, W, H);
  const first = Math.floor(-off / tw) - 1;
  for (let i = first; i < first + Math.ceil(W / tw) + 3; i++) {
    const x = off + i * tw; if (x > W || x + tw < 0) continue;
    c.save(); c.translate(x, oy);
    if (i & 1) { c.translate(tw, 0); c.scale(-1, 1); }
    c.drawImage(im, 0, 0, sw, sh, 0, 0, tw + 1, H * 0.82); c.restore();
  }
  return true;
}
