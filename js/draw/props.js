'use strict';
/* 장애물·동물·아이템·표지판 그리기 */
/* 동물: 발 위치 기준, 오른쪽을 본다. 2등신 동그란 몸 + 큰 눈 */
function drawAnimal(c, kind, x, y, s, t, o) {
  o = o || {}; c.save(); c.translate(x, y); c.scale(s * (o.flip ? -1 : 1), s); const L = PAL.line;
  const ell = (px, py, rx, ry, col, rot, lw) => { c.beginPath(); c.ellipse(px, py, rx, ry, rot || 0, 0, 7); outlineFill(c, col, lw || 3.4); };
  const eye = (px, py, r) => { c.fillStyle = PAL.eye; c.beginPath(); c.ellipse(px, py, r, r * 1.2, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - r * 0.32, py - r * 0.42, r * 0.42, 0, 7); c.fill(); c.beginPath(); c.arc(px + r * 0.35, py + r * 0.48, r * 0.2, 0, 7); c.fill(); };
  const cheek = (px, py, r) => { c.fillStyle = 'rgba(255,130,150,.65)'; c.beginPath(); c.arc(px, py, r, 0, 7); c.fill(); };
  const smile = (px, py, r) => { c.strokeStyle = L; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.arc(px, py, r, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); };
  const shine = (px, py, rx, ry, rot) => { c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(px, py, rx, ry, rot || -0.5, 0, 7); c.fill(); };
  if (kind === 'squirrel') kind = 'bear';
  const bounce = kind === 'hare' ? -Math.abs(Math.sin(t * 5)) * 4 : kind === 'bear' ? -Math.abs(Math.sin(t * 3)) * 1.5 : 0; c.translate(0, bounce);
  if (kind === 'bear') {
    const BR = '#6b4a36', BRS = '#553a2a'; ell(-5, -2.5, 7, 3.8, BRS); ell(7, -2.5, 7, 3.8, BRS);
    ell(0, -16, 17, 15, BR); ell(2, -13, 10, 9, '#f1dcb4', 0, 2.4); c.strokeStyle = '#fff6e0'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.arc(2, -17, 6.5, 0.2 * Math.PI, 0.8 * Math.PI); c.stroke(); shine(-8, -22, 4, 2.4);
    ell(8, -43, 6.5, 6.5, BR); ell(26, -43, 6.5, 6.5, BR); ell(8, -43, 3, 3, '#e8b79a', 0, 0.01); ell(26, -43, 3, 3, '#e8b79a', 0, 0.01);
    ell(17, -30, 17, 15, BR); ell(21, -24, 9.5, 7.5, '#f1dcb4', 0, 2.2); eye(12, -32, 3.2); eye(25, -32, 3.2); cheek(7, -25, 3.2); cheek(30, -25, 3.2); ell(21, -27, 2.6, 2, '#3a2214', 0, 1.2); smile(21, -25, 3); shine(9, -39, 4, 2.2);
  }
  else if (kind === 'squirrel_old') {
    const tw = Math.sin(t * 3) * 0.12; c.save(); c.translate(-12, -16); c.rotate(-0.5 + tw); ell(0, -14, 12, 22, '#d9863f', 0, 3.4); ell(0, -22, 7, 12, '#f0a95f', 0, 0.01); c.strokeStyle = 'rgba(120,60,30,.35)'; c.lineWidth = 3; c.beginPath(); c.arc(0, -14, 8, 0.2, 2.6); c.stroke(); c.restore();
    ell(-5, -2.5, 6, 3.5, '#c06f2c'); ell(6, -2.5, 6, 3.5, '#c06f2c');
    ell(0, -15, 15, 14, '#d9863f'); ell(3, -12, 9, 9, '#ffe9c9', 0, 2.4); shine(-6, -21, 4, 2.4);
    ell(14, -24, 6, 5, '#d9863f', 0.5); ell(12, -37, 4.2, 6.5, '#d9863f', -0.2); ell(23, -37, 4.2, 6.5, '#d9863f', 0.25); ell(12, -37, 1.8, 3.6, '#ffb3b3', -0.2, 0.01);
    ell(17, -29, 16, 14.5, '#d9863f'); ell(21, -23, 9, 7, '#ffe9c9', 0, 2.2); eye(14, -31, 3.5); eye(25, -31, 3.5); cheek(9, -24, 3.2); cheek(30, -24, 3.2); ell(20, -26, 2.3, 1.7, '#4a3b47', 0, 1.4); smile(20, -25, 3); shine(9, -37, 4, 2.2);
  }
  else if (kind === 'hare') {
    ell(-17, -13, 7, 7, '#fff', 0, 3.2); ell(0, -14, 17, 15, '#efe6dd'); ell(3, -10, 10, 9, '#fff7ef', 0, 2.2); shine(-8, -20, 4.5, 2.6);
    const ew = Math.sin(t * 4) * 0.08; ell(10, -52, 5, 16, '#efe6dd', -0.18 + ew); ell(21, -52, 5, 16, '#efe6dd', 0.2 - ew); ell(10, -52, 2.2, 10.5, '#ffb3c1', -0.18 + ew, 0.01); ell(21, -52, 2.2, 10.5, '#ffb3c1', 0.2 - ew, 0.01);
    ell(15, -28, 17, 15.5, '#efe6dd'); eye(10, -30, 3.8); eye(23, -30, 3.8); cheek(5, -23, 3.4); cheek(28, -23, 3.4); ell(16.5, -24, 2.3, 1.7, '#ff9aa2', 0, 1.4); smile(16.5, -23.5, 3); shine(8, -37, 4, 2.2);
    ell(-4, -2.5, 6.5, 3.8, '#e0d6cc'); ell(9, -2.5, 6.5, 3.8, '#e0d6cc');
  }
  else if (kind === 'tit') {
    const fl = Math.sin(t * 14) * 0.5; ell(-14, -14, 8, 5, '#8fa6b8', -0.4 + fl * 0.4); ell(0, -14, 17, 15, '#f3e07a'); ell(2, -9, 10, 8, '#fff6b8', 0, 2.2); shine(-8, -21, 4, 2.4);
    ell(-1, -13, 9, 6, '#8fa6b8', -0.5 + fl, 3); ell(11, -31, 15, 14, '#3b2f3a'); ell(16, -27, 9, 8, '#fff', 0, 2.2); eye(13, -32, 3.6); cheek(20, -24, 2.6);
    c.fillStyle = '#ffb347'; c.beginPath(); c.moveTo(24, -30); c.quadraticCurveTo(31, -28, 24, -25); c.closePath(); outlineFill(c, '#ffb347', 2.2); shine(5, -39, 4, 2.2);
    c.strokeStyle = L; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, -1); c.lineTo(-3, 3); c.moveTo(5, -1); c.lineTo(5, 3); c.stroke();
  }
  else if (kind === 'goat') {
    for (const lx of [-13, 5]) { c.beginPath(); c.roundRect(lx, -12, 7, 13, 3.5); outlineFill(c, '#e8dcc6', 3); }
    ell(-3, -21, 21, 15, '#fff7e8'); ell(-12, -24, 4, 3, '#fff', 0, 0.01); shine(-12, -28, 5, 2.6);
    c.strokeStyle = L; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(13, -47, 8.5, Math.PI * 1.05, Math.PI * 1.85); c.stroke(); c.strokeStyle = '#cfc2a8'; c.lineWidth = 4.2; c.stroke();
    ell(17, -33, 16, 14.5, '#fff7e8'); ell(23, -29, 8, 6.5, '#f1e6d0', 0, 2.2); eye(13, -35, 3.6); eye(24, -35, 3.6); cheek(8, -28, 3.2); cheek(29, -28, 3.2); ell(23, -29, 2, 1.5, '#4a3b47', 0, 1.2); smile(23, -27, 2.8);
    ell(12, -45, 3.2, 5, '#fff7e8', -0.9, 2.6); ell(24, -45, 3.2, 5, '#fff7e8', 0.9, 2.6); ell(18, -18, 3, 5, '#fff7e8', 0.2, 2.4);
  }
  else if (kind === 'roe') {
    for (const lx of [-14, -6, 8, 15]) { c.beginPath(); c.roundRect(lx, -14, 5.5, 14, 2.7); outlineFill(c, '#b88a55', 2.6); }
    ell(-3, -24, 21, 13, '#d2ad76'); ell(0, -19, 14, 7, '#f1e0c0', 0, 2); ell(-22, -28, 5, 4, '#fff', 0, 2.4); shine(-9, -30, 5, 2.6);
    ell(16, -41, 13, 12, '#d9b680'); ell(23, -36, 7.5, 6, '#f1e0c0', 0, 2); ell(10, -53, 3.6, 8, '#d2ad76', -0.3); ell(21, -53, 3.6, 8, '#d2ad76', 0.3); ell(10, -53, 1.6, 5, '#ffb3b3', -0.3, 0.01); ell(21, -53, 1.6, 5, '#ffb3b3', 0.3, 0.01);
    eye(12, -43, 3.3); eye(22, -43, 3.3); cheek(8, -37, 2.8); ell(27, -37, 2.3, 1.7, '#4a3b47', 0, 1.2); smile(22, -34, 2.6);
  }
  else if (kind === 'magpie') {
    const fl = Math.sin(t * 8) * 0.25; ell(-22, -16, 15, 4.4, '#31507a', -0.25, 3); ell(0, -15, 17, 15, '#2b2d38'); ell(3, -10, 10, 9, '#fff', 0, 2.2); shine(-8, -22, 4, 2.4);
    ell(-3, -15, 10, 6, '#3c6aa0', -0.5 + fl, 3); ell(11, -32, 14, 13, '#2b2d38'); eye(15, -34, 3.4); cheek(21, -27, 2.4);
    c.fillStyle = '#555'; c.beginPath(); c.moveTo(23, -33); c.quadraticCurveTo(32, -31, 23, -27); c.closePath(); outlineFill(c, '#666', 2.2); shine(6, -40, 4, 2.2);
    c.strokeStyle = L; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-3, -1); c.lineTo(-3, 3); c.moveTo(5, -1); c.lineTo(5, 3); c.stroke();
  }
  else if (kind === 'frog') {
    const jp = -Math.abs(Math.sin(t * 4)) * 3; c.translate(0, jp);
    ell(-13, -4, 10, 5.5, '#62c545'); ell(15, -3, 8, 4.5, '#62c545'); ell(0, -15, 19, 14, '#7ed957'); ell(3, -10, 12, 8, '#e9ffd0', 0, 2.2); shine(-8, -22, 5, 2.6);
    ell(9, -29, 8, 8, '#7ed957'); ell(24, -29, 8, 8, '#7ed957'); eye(9, -30, 3.4); eye(24, -30, 3.4); cheek(6, -17, 3); cheek(29, -17, 3);
    c.strokeStyle = L; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.arc(17, -19, 7, 0.1 * Math.PI, 0.9 * Math.PI); c.stroke();
  }
  else if (kind === 'boar') {
    for (const lx of [-15, -7, 5, 12]) { c.beginPath(); c.roundRect(lx, -10, 6.5, 10, 3); outlineFill(c, '#6e5240', 2.6); }
    ell(-4, -19, 21, 14, '#9a7456'); for (const sx of [-14, -6, 2]) { c.strokeStyle = '#e8c887'; c.lineWidth = 3.2; c.beginPath(); c.moveTo(sx, -30); c.lineTo(sx - 2, -16); c.stroke(); }
    shine(-10, -28, 5, 2.6); ell(18, -26, 14, 12.5, '#ad8564'); ell(27, -22, 8, 6.5, '#f0b6a8', 0, 2.2); ell(25, -22, 1.2, 1.8, '#4a3b47', 0, 0.01); ell(30, -22, 1.2, 1.8, '#4a3b47', 0, 0.01);
    ell(10, -37, 4.2, 5.2, '#8a6648', -0.5); ell(22, -38, 4.2, 5.2, '#8a6648', 0.4); eye(15, -29, 3.1); cheek(10, -23, 2.8); smile(27, -18, 2.4);
  }
  else if (kind === 'fox') {
    const tw = Math.sin(t * 3) * 0.1; c.save(); c.translate(-14, -14); c.rotate(-0.6 + tw); ell(0, -14, 10, 22, '#f08a3c', 0, 3.4); ell(0, -30, 6, 7, '#fff', 0, 2.4); c.restore();
    ell(-5, -2.5, 6, 3.5, '#4a3b47'); ell(7, -2.5, 6, 3.5, '#4a3b47'); ell(0, -15, 15, 13, '#f08a3c'); ell(3, -11, 9, 8, '#fff2de', 0, 2.2); shine(-6, -21, 4, 2.4);
    for (const ex of [10, 24]) { c.beginPath(); c.moveTo(ex - 5, -37); c.lineTo(ex, -51); c.lineTo(ex + 6, -37); c.closePath(); outlineFill(c, '#f08a3c', 3); }
    ell(17, -28, 15.5, 13, '#f39a4d'); ell(23, -22, 9, 6.5, '#fff', 0, 2.2); eye(12, -31, 3.3); eye(24, -31, 3.3); cheek(8, -24, 2.8); ell(29, -24, 2.3, 1.8, '#3a2a30', 0, 1.2);
  }
  else if (kind === 'owl') {
    ell(0, -20, 18, 20, '#9a7b5b'); ell(2, -15, 11, 13, '#f1dfc0', 0, 2.2); for (const [qx, qy] of [[-1, -19], [4, -13], [-2, -10], [6, -19]]) { c.strokeStyle = 'rgba(150,110,70,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(qx, qy, 2.4, 0.1, Math.PI - 0.1); c.stroke(); }
    ell(-13, -20, 6, 14, '#86694a', 0.2, 3);
    for (const ex of [-8, 12]) { c.beginPath(); c.moveTo(ex - 4, -35); c.lineTo(ex + (ex < 0 ? -2 : 2), -49); c.lineTo(ex + 6, -37); c.closePath(); outlineFill(c, '#9a7b5b', 3); }
    ell(2, -33, 17, 12, '#e7d2ac'); for (const ex of [-5, 10]) { ell(ex, -33, 7, 7.5, '#fff', 0, 2.6); c.fillStyle = PAL.eye; c.beginPath(); c.arc(ex + 1, -33, 3.4, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(ex, -34.5, 1.3, 0, 7); c.fill(); }
    c.fillStyle = '#f3a33c'; c.beginPath(); c.moveTo(1, -29); c.lineTo(6, -29); c.lineTo(3.5, -23); c.closePath(); outlineFill(c, '#f3a33c', 2); cheek(-12, -27, 2.6); cheek(18, -27, 2.6);
    c.strokeStyle = L; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(-5, -3); c.moveTo(8, 0); c.lineTo(8, -3); c.stroke();
  }
  else if (kind === 'deer') {
    for (const lx of [-15, -8, 8, 15]) { c.beginPath(); c.roundRect(lx, -17, 4.8, 17, 2.4); outlineFill(c, '#8e6540', 2.6); }
    ell(-3, -29, 22, 13, '#b98558'); ell(0, -24, 14, 7, '#f0dcc0', 0, 2); for (const [dx, dy] of [[-12, -34], [-4, -37], [5, -34], [-9, -29], [2, -30]]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(dx, dy, 1.9, 0, 7); c.fill(); }
    ell(14, -49, 11, 10, '#c89868'); ell(21, -45, 6.5, 5, '#f0dcc0', 0, 2); c.strokeStyle = '#6e4b2c'; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
    for (const ax of [8, 17]) { c.beginPath(); c.moveTo(ax, -57); c.lineTo(ax - 4, -70); c.moveTo(ax - 2, -63); c.lineTo(ax - 9, -66); c.moveTo(ax - 3, -67); c.lineTo(ax + 2, -73); c.stroke(); }
    ell(8, -58, 3.2, 5, '#c89868', -0.7, 2.4); ell(21, -58, 3.2, 5, '#c89868', 0.7, 2.4); eye(10, -51, 3); eye(19, -51, 3); cheek(6, -46, 2.6); ell(24, -46, 2, 1.5, '#3a2a30', 0, 1.2);
  }
  else if (kind === 'badger') {
    for (const lx of [-14, -6, 6, 13]) { c.beginPath(); c.roundRect(lx, -9, 6.5, 9, 3); outlineFill(c, '#3b3b44', 2.6); }
    ell(-3, -17, 21, 12, '#8f8f98'); shine(-9, -25, 5, 2.4); ell(19, -21, 13, 10.5, '#fff'); ell(14, -23, 3.2, 9, '#3b3b44', 0.15, 0.01); ell(25, -23, 3.2, 9, '#3b3b44', -0.15, 0.01);
    ell(12, -31, 3.5, 4, '#6f6f78', -0.3, 2.4); ell(24, -31, 3.5, 4, '#6f6f78', 0.3, 2.4); eye(14, -23, 2.6); eye(25, -23, 2.6); ell(29, -18, 3, 2.3, '#2a2a30', 0, 1.2); smile(26, -15, 2.2);
  }
  c.restore();
}
/* 이모지 대신 코드로 그리는 아이콘(32x32 path). SVG(HTML)와 Canvas 가 같은 path 를 쓴다. */
const GLYPH = {
  '🚩': { d: 'M8 4V28M8 5L25 10L8 16Z', f: '#ff6f9c' },
  '🍜': { d: 'M4 14H28C28 22 23 27 16 27C9 27 4 22 4 14ZM11 4C9 7 13 8 11 11M18 4C16 7 20 8 18 11', f: '#fff3d6' },
  '⛰️': { d: 'M2 27L12 9L17 18L21 13L30 27Z', f: '#b0b8c8' },
  '👆': { d: 'M12 6A3.4 3.4 0 0 1 19 6V15L23 16C26 17 27 19 27 23V28H12L6 20C5 18 7 17 9 18L12 21Z', f: '#ffe3cc' },
  '🧤': { d: 'M8 28V16L6 11C6 9 9 9 10 11V6C10 4 13 4 13 6V5C13 3 16 3 16 5V6C16 4 19 4 19 6V14L24 11C26 10 27 12 25 14L21 20V28Z', f: '#ff9d5c' },
  '🥾': { d: 'M8 4H17V15L27 19V27H6V10Z', f: '#b98a5e' },
  '🔦': { d: 'M10 4H22V12L19 16V28H13V16L10 12ZM3 8L8 9M29 8L24 9M16 0V2', f: '#ffd23f' },
  '⛓️': { d: 'M3 23L8 11L13 23L18 11L23 23L28 11V27H3Z', f: '#cdeaff' },
  '🔀': { d: 'M16 28V17M16 17L8 7M16 17L24 7M4 11L8 6L12 11M20 11L24 6L28 11', f: '#a3c8ff' },
  '🚨': { d: 'M16 4L29 27H3ZM16 12V19M16 22.5V23', f: '#ffd23f' },
  '🗑️': { d: 'M9 10H23L21 28H11ZM6 10H26M13 6H19V10H13Z', f: '#9aa3b2' }
};
function glyphSvg(icon, size) { const g = GLYPH[icon]; if (!g) return ''; const s = size || 28; return '<svg class="ico" viewBox="0 0 32 32" width="' + s + '" height="' + s + '" style="vertical-align:middle"><path d="' + g.d + '" fill="' + g.f + '" stroke="#4a2c1a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg>'; }
function drawGlyph(c, icon, x, y, size) {
  const g = GLYPH[icon]; if (!g) { c.font = '900 ' + size + 'px ' + FONT; c.textAlign = 'center'; c.fillStyle = PAL.ui; c.fillText(icon, x, y + size * 0.35); return; }
  c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 32, size / 32); const p = new Path2D(g.d); c.fillStyle = g.f; c.fill(p); c.lineWidth = 2.6; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = PAL.line; c.stroke(p); c.restore();
}
function drawSign(c, x, text, icon, col) {
  const sx = x - CAM.x, sy = gY(x) - CAM.y; if (sx < -120 || sx > W + 120) return;
  c.beginPath(); c.roundRect(sx - 5.5, sy - 92, 11, 92, 5.5); outlineFill(c, PAL.woodD, 3.4); c.fillStyle = 'rgba(255,255,255,.25)'; c.beginPath(); c.roundRect(sx - 2.4, sy - 84, 3, 60, 1.5); c.fill();
  c.beginPath(); c.roundRect(sx - 72, sy - 154, 144, 74, 22); outlineFill(c, col || '#fffaf0', 4.2); c.fillStyle = 'rgba(255,255,255,.65)'; c.beginPath(); c.roundRect(sx - 56, sy - 148, 112, 9, 4.5); c.fill();
  for (const q of [-1, 1]) { c.beginPath(); c.arc(sx + q * 59, sy - 140, 3.4, 0, 7); outlineFill(c, '#fff', 1.8); }
  c.beginPath(); c.ellipse(sx + 11, sy - 6, 9, 4, -0.5, 0, 7); outlineFill(c, '#8bd08a', 2.2); c.beginPath(); c.ellipse(sx - 11, sy - 3, 8, 3.6, 0.5, 0, 7); outlineFill(c, '#8bd08a', 2.2);
  c.font = `900 30px ${FONT}`; c.textAlign = 'center'; drawGlyph(c, icon, sx, sy - 116, 34); c.fillStyle = PAL.ui; c.font = `900 20px ${FONT}`; c.fillText(text, sx, sy - 90);
}
/* 둥근 바위덩이. moss: 윗면 이끼/눈 */
function drawBoulder(c, w, h, S, fill, moss, lw) {
  c.beginPath(); c.moveTo(-w / 2, 2); c.bezierCurveTo(-w / 2 - 9, -h * 0.72, -w * 0.42, -h * 1.0, 2, -h); c.bezierCurveTo(w * 0.42, -h * 1.0, w / 2 + 9, -h * 0.66, w / 2, 2); c.bezierCurveTo(w * 0.3, 9, -w * 0.3, 9, -w / 2, 2); c.closePath();
  c.fillStyle = fill; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(70,60,100,.22)'; c.fillRect(-w, -h * 0.28, w * 2, h); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(-w * 0.36, -h * 0.62, w * 0.2, h * 0.3, 0.1, 0, 7); c.fill(); c.restore();
  c.lineWidth = lw || 4.8; c.strokeStyle = PAL.line; c.lineJoin = 'round'; c.stroke();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-w * 0.2, -h * 0.74, Math.min(8, w * 0.17), Math.min(16, h * 0.14), -0.3, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(-w * 0.2, -h * 0.5, 2.6, 0, 7); c.fill();
  if (moss) { const mc = S.id === 'winter' ? '#ffffff' : '#9ed98f'; c.beginPath(); c.ellipse(1, -h + 6, w * 0.4, 11, 0, Math.PI, 0); c.quadraticCurveTo(w * 0.22, -h + 16, w * 0.05, -h + 9); c.quadraticCurveTo(-w * 0.12, -h + 17, -w * 0.4, -h + 6); c.closePath(); outlineFill(c, mc, 3.4); }
  c.strokeStyle = 'rgba(74,59,71,.55)'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(w * 0.16, -h * 0.46); c.lineTo(w * 0.04, -h * 0.34); c.lineTo(w * 0.2, -h * 0.22); c.stroke();
}
function angryFace(c, dx, dy, k) {
  for (const q of [-1, 1]) { const px = dx + q * 12 * k; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(px, dy, 7.4 * k, 8.6 * k, 0, 0, 7); c.fill(); c.lineWidth = 2.6; c.strokeStyle = PAL.line; c.stroke(); c.fillStyle = PAL.eye; c.beginPath(); c.ellipse(px - 2.2 * k, dy + 1, 4 * k, 5 * k, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(px - 3.4 * k, dy - 1.4, 1.6 * k, 0, 7); c.fill();
    c.strokeStyle = PAL.line; c.lineWidth = 4.6 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(px + q * 9 * k, dy - 13 * k); c.lineTo(px - q * 7 * k, dy - 6.5 * k); c.stroke(); }
  c.strokeStyle = PAL.line; c.lineWidth = 3.4 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo(dx - 7 * k, dy + 17 * k); c.quadraticCurveTo(dx, dy + 11 * k, dx + 7 * k, dy + 17 * k); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(dx - 2.5 * k, dy + 13.4 * k); c.lineTo(dx - 0.2 * k, dy + 18 * k); c.lineTo(dx + 2.4 * k, dy + 13.4 * k); c.closePath(); c.fill();
}
function drawObs(c, o, t) {
  const sx = o.x - CAM.x; if (sx < -200 || sx > W + 200) return; const gyv = gY(o.x) - CAM.y; c.save(); c.translate(sx, gyv);
  const S = G.S;
  if (o.k === 'rock' && !o.root && Sprites.stand(c, 'props-obs', 1, 0, 4, o.w * 1.5, o.z1 * 1.3, { halo: true })) { /* 돌 스프라이트(이끼 돌은 덤불과 구분이 안 돼 쓰지 않는다) */ }
  else if (o.root && Sprites.stand(c, 'props-obs', 2, 0, 5, o.w * 1.35, o.z1 * 1.6, { halo: true })) { /* 통나무 */ }
  else if (o.k === 'big' && Sprites.stand(c, 'props-obs', 1, 0, 3, o.w * 1.55, o.z1 * 1.2, { halo: true })) { /* 큰 돌 스프라이트: 새싹까지 그려서 몸통 높이 = 충돌 높이(z1) */ }
  else if (o.k === 'roll' && Sprites.center(c, 'props-obs', 3, 0, -27, 70, { rot: o.rot, halo: true })) { /* 굴러오는 둥근 돌 */ }
  else if ((o.k === 'branch' || o.k === 'frost') && Sprites.get('props-obs')) {
    c.strokeStyle = PAL.line; c.lineWidth = 2.8; c.lineCap = 'round'; for (const dx of [-o.w * 0.35, o.w * 0.35]) { c.beginPath(); c.moveTo(dx, -o.z1 - 30); c.lineTo(dx, -o.z1 - 300); c.stroke(); }
    Sprites.stand(c, 'props-obs', 4, 0, -o.z0 - 4, o.w * 1.15, 90, { halo: true }); /* 가지 아래쪽 = 충돌 아래쪽(z0): 서 있으면 닿고 숙이면 지나간다 */
    if (o.k === 'frost') { c.fillStyle = 'rgba(200,235,255,.45)'; c.beginPath(); c.roundRect(-o.w * 0.5, -o.z0 - 50, o.w, 46, 20); c.fill(); }
  }
  else if (o.k === 'rock' && !o.root) { drawBoulder(c, o.w, o.z1, S, '#7a768f', false, 4.8); const mc = S.id === 'winter' ? '#ffffff' : '#8ed081'; c.beginPath(); c.ellipse(2, -o.z1 + 3, o.w * 0.3, 8, 0, Math.PI, 0); c.quadraticCurveTo(o.w * 0.12, -o.z1 + 12, 0, -o.z1 + 6); c.quadraticCurveTo(-o.w * 0.12, -o.z1 + 12, -o.w * 0.28, -o.z1 + 3); c.closePath(); outlineFill(c, mc, 3.2); c.fillStyle = PAL.eye; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * 8 + 3, -o.z1 * 0.36, 2.2, 3, 0, 0, 7); c.fill(); } }
  else if (o.k === 'rock') { const pa = () => { c.beginPath(); c.moveTo(-o.w / 2, 0); c.bezierCurveTo(-o.w / 4, -o.z1 * 1.8, o.w / 4, -o.z1 * 1.8, o.w / 2, 0); };
    c.lineCap = 'round'; pa(); c.strokeStyle = PAL.line; c.lineWidth = 22; c.stroke(); pa(); c.strokeStyle = PAL.wood; c.lineWidth = 15; c.stroke(); c.save(); c.translate(0, -3); pa(); c.strokeStyle = 'rgba(255,255,255,.32)'; c.lineWidth = 4; c.stroke(); c.restore();
    c.strokeStyle = PAL.woodD; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -o.z1 * 1.0); c.lineTo(8, -o.z1 * 1.05); c.stroke(); c.beginPath(); c.ellipse(0, -o.z1 * 1.38, 7, 4, -0.5, 0, 7); outlineFill(c, '#8ed081', 2.4); c.beginPath(); c.arc(-o.w / 2, 0, 9, 0, 7); outlineFill(c, PAL.woodD, 3.2); c.beginPath(); c.arc(o.w / 2, 0, 9, 0, 7); outlineFill(c, PAL.woodD, 3.2); }
  else if (o.k === 'big') { drawBoulder(c, o.w, o.z1, S, '#6c6886', true, 5); }
  else if (o.k === 'branch' || o.k === 'frost') { const w = o.w, fr = o.k === 'frost'; c.strokeStyle = PAL.line; c.lineWidth = 2.8; c.lineCap = 'round'; for (const dx of [-w * 0.35, w * 0.35]) { c.beginPath(); c.moveTo(dx, -o.z1 - 30); c.lineTo(dx, -o.z1 - 300); c.stroke(); }
    const lc = fr ? '#ffffff' : S.id === 'fall' ? '#ff9f43' : S.id === 'spring' ? '#ffb7d0' : '#52c99d'; const sw = Math.sin(t * 2 + o.x) * 1.6;
    c.beginPath(); c.roundRect(-w / 2, -o.z1 + 16, w, 26, 13); outlineFill(c, fr ? '#e8f4ff' : PAL.wood, 4.4); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.roundRect(-w / 2 + 14, -o.z1 + 20, w - 28, 5, 2.5); c.fill(); c.strokeStyle = PAL.woodD; c.lineWidth = 2.6; c.beginPath(); c.arc(w * 0.22, -o.z1 + 29, 3.4, 0, 7); c.stroke();
    blobUnion(c, [[-w * 0.36, -o.z1 + 8 + sw, 17], [-w * 0.12, -o.z1 - 2 - sw, 20], [w * 0.14, -o.z1 + 4 + sw, 19], [w * 0.38, -o.z1 + 10 - sw, 15]], lc, 8); c.fillStyle = lite(lc === '#ffffff' ? '#dbe9fa' : lc, 0.5); c.beginPath(); c.ellipse(-w * 0.14, -o.z1 - 10, 9, 5, -0.4, 0, 7); c.fill();
    if (fr) { for (let i = -2; i <= 2; i++) { const iy = -o.z1 + 42, ih = 11 + (i % 2 ? 4 : 0); c.beginPath(); c.moveTo(i * 22 - 6, iy - 2); c.lineTo(i * 22 + 6, iy - 2); c.quadraticCurveTo(i * 22 + 5, iy + ih * 0.7, i * 22, iy + ih); c.quadraticCurveTo(i * 22 - 5, iy + ih * 0.7, i * 22 - 6, iy - 2); outlineFill(c, '#bfe6ff', 2.8); } } }
  else if (o.k === 'roll') { const r = 31; c.translate(0, -r + 4); c.save(); c.rotate(o.rot);
    if (S.id === 'fall') { c.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, rr = i % 2 ? r * 0.84 : r * 1.14; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); c.lineJoin = 'round'; outlineFill(c, '#7d4f2c', 5.6); c.beginPath(); c.arc(0, 0, r * 0.78, 0, 7); outlineFill(c, '#a8703f', 3.2); }
    else { c.beginPath(); c.arc(0, 0, r, 0, 7); outlineFill(c, '#67637f', 5.6); c.strokeStyle = 'rgba(40,30,60,.5)'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(r * 0.3, -r * 0.55); c.lineTo(r * 0.55, -r * 0.1); c.lineTo(r * 0.38, r * 0.3); c.stroke(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-r * 0.2, -r * 0.7, 11, 5.5, -0.5, 0, 7); c.fill(); }
    c.restore(); /* 캐릭터 얼굴 없이 찐 돌: 갈라진 결·음영만 */ c.strokeStyle = 'rgba(60,55,80,.45)'; c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-r * 0.5, -r * 0.35); c.lineTo(-r * 0.15, -r * 0.12); c.lineTo(-r * 0.32, r * 0.24); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 5; c.beginPath(); c.arc(0, 0, r * 0.72, -2.5, -1.2); c.stroke(); }
  else if (o.k === 'fall') {
    if (o.state === 1) { c.fillStyle = 'rgba(70,40,60,.3)'; c.beginPath(); c.ellipse(0, 2, 28, 6, 0, 0, 7); c.fill(); if (Math.floor(o.t * 10) % 2 === 0) { c.save(); c.setTransform(RES, 0, 0, RES, 0, 0); const wx = clamp(sx, 40, W - 40); c.translate(wx, 78); c.beginPath(); c.arc(0, 0, 28, 0, 7); outlineFill(c, PAL.warn, 5.4); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-8, -14, 9, 4, -0.5, 0, 7); c.fill(); c.font = `900 40px ${FONT}`; c.textAlign = 'center'; c.fillStyle = PAL.line; c.fillText('!', 0, 14); c.restore(); } }
    else if (o.state === 2) { c.fillStyle = 'rgba(70,40,60,.3)'; c.beginPath(); c.ellipse(0, 2, 26, 6, 0, 0, 7); c.fill(); c.translate(0, -o.rz); c.save(); c.rotate(o.t * 3); c.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.2832, rr = i % 2 ? 24 : 29; c.lineTo(Math.cos(a) * rr, -28 + Math.sin(a) * rr); } c.closePath(); outlineFill(c, '#6f6b86', 4.4); c.restore(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-10, -42, 7, 3.6, -0.5, 0, 7); c.fill(); c.strokeStyle = 'rgba(50,45,70,.4)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(4, -38); c.lineTo(11, -22); c.stroke(); }
    else if (o.state === 3) { drawBoulder(c, 66, 80, S, '#6c6886', false, 4.8); }
  }
  else if (o.k === 'pit') { const near = Math.abs(o.x - G.px) < G.speed * (G.ST.abt === 'clue' ? 1.0 : BAL.pitClue) + 60 && o.x > G.px - 20; const wob = near ? Math.sin(t * 40) * 2 : 0; c.fillStyle = 'rgba(120,60,20,.35)'; c.beginPath(); c.ellipse(0, -2, 40, 8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, -5, 31, 12, 0, Math.PI, 0); c.closePath(); outlineFill(c, '#f0a14c', 3); for (let i = -3; i <= 3; i++) { c.save(); c.translate(i * 11 + wob, -9 + Math.abs(i) * 0.9 - (3 - Math.abs(i)) * 1.2); c.rotate(i * 0.7); c.fillStyle = ['#e8505b', '#ff9f43', '#ffd56b'][Math.abs(i) % 3]; c.beginPath(); c.ellipse(0, 0, 9, 5.4, 0, 0, 7); c.fill(); c.strokeStyle = PAL.line; c.lineWidth = 1.8; c.stroke(); c.restore(); } if (o.hit) { c.fillStyle = '#5a3a22'; c.beginPath(); c.ellipse(0, -2, 30, 6, 0, 0, 7); c.fill(); } }
  c.restore();
}
/* 길 위의 다른 등산객(장식). h=키, phase=걸음 위상 */
function drawNpcHiker(c, x, y, h, phase, col) {
  const k = h / 100, sw = Math.sin(phase * 6) * 0.5;
  c.save(); c.translate(x, y); c.scale(k, k);
  c.fillStyle = 'rgba(70,50,40,.16)'; c.beginPath(); c.ellipse(0, 1, 20, 5, 0, 0, 7); c.fill();
  const coat = col || '#6aa8ff', pants = '#5b6b8c';
  /* 다리 */
  c.strokeStyle = PAL.line; c.lineWidth = 9; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-2, -34); c.lineTo(-2 + sw * 16, -2); c.stroke();
  c.beginPath(); c.moveTo(2, -34); c.lineTo(2 - sw * 16, -2); c.stroke();
  c.strokeStyle = pants; c.lineWidth = 5; c.stroke();
  /* 몸통 */
  c.beginPath(); c.roundRect(-13, -74, 26, 42, 11); outlineFill(c, coat, 3);
  /* 배낭 */
  c.beginPath(); c.roundRect(-21, -70, 13, 30, 6); outlineFill(c, '#c98a5a', 2.6);
  /* 머리 */
  c.beginPath(); c.arc(1, -84, 12, 0, 7); outlineFill(c, '#ffe3cc', 3);
  /* 모자 */
  c.beginPath(); c.moveTo(-13, -90); c.quadraticCurveTo(1, -108, 15, -90); c.closePath(); outlineFill(c, '#4fd1b0', 3);
  c.beginPath(); c.roundRect(-16, -92, 32, 5, 2.5); outlineFill(c, '#4fd1b0', 2.4);
  /* 스틱 */
  c.strokeStyle = PAL.line; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(9, -58); c.lineTo(16 + sw * 6, -1); c.stroke();
  c.restore();
}
function drawPick(c, p, t) {
  if (p.got) return; const sx = p.x - CAM.x; if (sx < -30 || sx > W + 30) return; const sy = gY(p.x) - CAM.y - p.z + Math.sin(t * 4 + p.x * 0.05) * 2.5; c.save(); c.translate(sx, sy);
  const eyes = (dy, sp, r) => { c.fillStyle = PAL.eye; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * sp, dy, r, r * 1.25, 0, 0, 7); c.fill(); } c.fillStyle = '#fff'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * sp - r * 0.3, dy - r * 0.45, r * 0.4, 0, 7); c.fill(); } };
  const pk = p.k === 'acorn' ? [0, 38] : p.k === 'water' ? [1, 50] : p.k === 'snack' ? [2, 42] : p.k === 'litter' && p.kind === 'bottle' ? [3, 50] : p.k === 'litter' && p.kind === 'can' ? [4, 44] : null;
  if (pk && Sprites.center(c, 'props-items', pk[0], 0, 0, pk[1], { rot: Math.sin(t * 3 + p.x) * 0.06 })) { if (p.k === 'litter') { c.fillStyle = '#7fc66a'; c.font = '900 11px sans-serif'; c.textAlign = 'center'; c.fillText('♻', 0, 32); } }
  else if (p.k === 'acorn') { c.beginPath(); c.ellipse(0, 3, 10, 11.5, 0, 0, 7); outlineFill(c, '#d6965a', 2.8); c.beginPath(); c.ellipse(0, -5, 12, 8, 0, Math.PI, 0); c.closePath(); outlineFill(c, '#8f5a32', 2.8); c.strokeStyle = PAL.line; c.lineWidth = 2.8; c.beginPath(); c.moveTo(0, -13); c.lineTo(1.5, -17); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-6, -8, 3.6, 1.8, -0.4, 0, 7); c.fill(); eyes(2, 4, 1.7); c.fillStyle = 'rgba(255,130,150,.6)'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 7, 6, 2.4, 0, 7); c.fill(); } c.strokeStyle = PAL.line; c.lineWidth = 1.5; c.lineCap = 'round'; c.beginPath(); c.arc(0, 4.6, 2.2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
    if (Math.sin(t * 6 + p.x) > 0.9) { c.fillStyle = '#fff'; c.translate(-9, -5); star4(c, 6); c.fill(); } }
  else if (p.k === 'water') { c.beginPath(); c.roundRect(-10, -15, 20, 31, 9); outlineFill(c, '#c9ecff', 3.2); c.fillStyle = '#4aa3e0'; c.beginPath(); c.roundRect(-5.5, -22, 11, 8, 3); outlineFill(c, '#4aa3e0', 2.6); c.save(); c.beginPath(); c.roundRect(-10, -15, 20, 31, 9); c.clip(); c.fillStyle = '#7ccbf5'; c.beginPath(); c.moveTo(-12, -2 + Math.sin(t * 5) * 1.2); c.quadraticCurveTo(-4, -5, 0, -2); c.quadraticCurveTo(5, 1, 12, -3); c.lineTo(12, 18); c.lineTo(-12, 18); c.fill(); c.restore(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.roundRect(-7, -12, 3, 10, 1.5); c.fill(); eyes(4, 3.6, 1.5); c.strokeStyle = PAL.line; c.lineWidth = 1.4; c.lineCap = 'round'; c.beginPath(); c.arc(0, 7, 2.2, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); }
  else if (p.k === 'snack') { c.beginPath(); c.roundRect(-17, -12, 34, 24, 11); outlineFill(c, '#2f3a3a', 3.2); c.beginPath(); c.arc(0, 0, 9.5, 0, 7); outlineFill(c, '#fff', 2.6); c.fillStyle = '#ffb347'; c.beginPath(); c.arc(-3, 3.4, 2.4, 0, 7); c.fill(); c.fillStyle = '#7fc66a'; c.beginPath(); c.arc(3.4, 3.6, 2.2, 0, 7); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 5.8, 1.9, 0, 7); c.fill(); eyes(-2.6, 3.4, 1.5); c.fillStyle = 'rgba(255,130,150,.7)'; for (const q of [-1, 1]) { c.beginPath(); c.arc(q * 6.4, 0.6, 1.8, 0, 7); c.fill(); } c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-12, -7, 3, 1.6, -0.4, 0, 7); c.fill(); }
  else if (p.k === 'trash') { c.beginPath(); c.ellipse(0, 2, 15, 14, 0, 0, 7); outlineFill(c, '#9aa3b2', 3.2); c.beginPath(); c.moveTo(-6, -10); c.quadraticCurveTo(0, -23, 6, -10); outlineFill(c, '#9aa3b2', 3); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-6, -3, 3.4, 5.4, 0.3, 0, 7); c.fill(); eyes(2, 5, 1.8); c.strokeStyle = PAL.line; c.lineWidth = 1.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 8, 3, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); }
  else if (p.k === 'litter') {
    const col = p.kind === 'can' ? '#cfd8e6' : p.kind === 'bottle' ? '#a8e0c8' : '#ffd7a8';
    if (p.kind === 'bag') { c.beginPath(); c.ellipse(0, 2, 12, 11, 0, 0, 7); outlineFill(c, col, 3); c.strokeStyle = PAL.line; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-5, -8); c.lineTo(0, -14); c.lineTo(5, -8); c.stroke(); }
    else { c.beginPath(); c.roundRect(-9, -14, 18, 26, p.kind === 'bottle' ? 5 : 3); outlineFill(c, col, 3); if (p.kind === 'bottle') { c.beginPath(); c.roundRect(-3.5, -21, 7, 8, 2); outlineFill(c, col, 2.4); } c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.roundRect(-5, -9, 3.4, 12, 1.7); c.fill(); }
    c.fillStyle = '#7fc66a'; c.font = '900 11px sans-serif'; c.textAlign = 'center'; c.fillText('♻', 0, 24);
    if (Math.sin(t * 5 + p.x * 0.1) > 0.6) { c.fillStyle = '#fff'; c.save(); c.translate(-11, -16); star4(c, 5); c.fill(); c.restore(); }
  }
  else if (p.k === 'lost') {
    c.beginPath(); c.ellipse(0, 4, 13, 11, 0, 0, 7); outlineFill(c, '#ffe27a', 2.8);
    const col = p.kind === 'glove' ? '#ff9aa2' : p.kind === 'necklace' ? '#ffe27a' : '#c98a5a';
    if (p.kind === 'glove') { c.beginPath(); c.roundRect(-6, -8, 12, 12, 4); outlineFill(c, col, 2.4); c.beginPath(); c.roundRect(-6, 2, 4, 7, 2); outlineFill(c, col, 2); }
    else if (p.kind === 'hat') { c.beginPath(); c.ellipse(0, 2, 11, 4, 0, 0, 7); outlineFill(c, '#f6d9a6', 2.2); c.beginPath(); c.ellipse(0, -2, 6.5, 6, 0, Math.PI, 0); outlineFill(c, '#f6d9a6', 2.2); c.fillStyle = '#ff8fa3'; c.beginPath(); c.arc(-2, -3, 1.8, 0, 7); c.arc(3, -1, 1.5, 0, 7); c.fill(); }
    else if (p.kind === 'camera') { c.beginPath(); c.roundRect(-9, -6, 18, 12, 3); outlineFill(c, '#6b7a8f', 2.4); c.beginPath(); c.arc(0, 0, 4.2, 0, 7); outlineFill(c, '#cfe3f5', 2); c.fillStyle = '#334'; c.beginPath(); c.arc(0, 0, 1.8, 0, 7); c.fill(); }
    else if (p.kind === 'key') { c.beginPath(); c.arc(-4, -1, 4.2, 0, 7); outlineFill(c, '#ffd23f', 2.4); c.strokeStyle = PAL.line; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 0); c.lineTo(9, 3); c.moveTo(6, 2); c.lineTo(6, 6); c.stroke(); c.strokeStyle = '#ffd23f'; c.lineWidth = 1.2; c.stroke(); }
    else if (p.kind === 'necklace') { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(0, -2, 7, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke(); c.fillStyle = '#ff6b8a'; c.beginPath(); c.arc(0, 5, 3.2, 0, 7); c.fill(); }
    else { c.beginPath(); c.roundRect(-8, -6, 16, 11, 2); outlineFill(c, col, 2.4); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 0, 2, 0, 7); c.fill(); }
    c.fillStyle = '#fff'; c.save(); c.translate(-12, -12); star4(c, 6); c.fill(); c.restore();
    c.fillStyle = PAL.ui; c.font = '900 12px sans-serif'; c.textAlign = 'center'; c.fillText('!', 12, -10);
  }
  c.restore();
}
