'use strict';
/* 섬 월드맵 그리기 (SCREENS 5절). 바다·섬·4구역 지형·산·구름·말풍선·이름표.
   화면 로직(카메라·입력·연출)은 js/screens/worldmap.js. 색은 config.js 의 MP, 수치는 WMC (G-06, G-07).
   village.js(마을)도 아래 공용 도우미(fshape, gshadow, hlite, otext, RRf, Ef)를 쓴다. */

/* ===== 공용 도우미 ===== */
const Ef = (c, x, y, rx, ry, r) => () => c.ellipse(x, y, rx, ry, r || 0, 0, 7);
const RRf = (c, x, y, w, h, r) => () => c.roundRect(x, y, w, h, r);
/* 평면 채색 + 그림자 한 단(오른쪽 아래) + 외곽선. outer=true 면 겹친 조각의 안쪽 선이 안 보이는 바깥 외곽선(구름·섬) */
function fshape(c, pf, base, shade, off, lw, outer) {
  c.lineJoin = 'round'; c.lineCap = 'round';
  if (outer && lw) { c.beginPath(); pf(); c.strokeStyle = MP.ink; c.lineWidth = lw * 2; c.stroke(); }
  c.beginPath(); pf(); c.fillStyle = shade || base; c.fill();
  if (shade) { c.save(); c.beginPath(); pf(); c.clip(); const o = off || [-4, -5]; c.translate(o[0], o[1]); c.beginPath(); pf(); c.fillStyle = base; c.fill(); c.restore(); }
  if (lw && !outer) { c.beginPath(); pf(); c.strokeStyle = MP.ink; c.lineWidth = lw; c.stroke(); }
}
/* 왼쪽 위 흰 타원 하이라이트 (폭 w, 높이 h, −20°) */
function hlite(c, x, y, w, h) { c.beginPath(); c.ellipse(x, y, w / 2, h / 2, -0.35, 0, 7); c.fillStyle = MP.hl; c.fill(); }
/* 바닥 그림자: 폭 w 의 80%, 높이 22%, 오른쪽 +6 아래 +3 */
function gshadow(c, x, y, w) { c.beginPath(); c.ellipse(x + 6, y + 3, w * 0.4, w * 0.4 * 0.22, 0, 0, 7); c.fillStyle = MP.shadow; c.fill(); }
/* 배경 위 글자: 흰 글자 + 진갈색 외곽선 + 아래 그림자 (0-7) */
function otext(c, txt, x, y, size, fill, align, ow) {
  ow = ow || (size >= 48 ? 5 : size >= 28 ? 3 : 2); const sh = size >= 48 ? 8 : size >= 28 ? 5 : 3;
  c.font = `900 ${size}px ${FONT}`; c.textAlign = align || 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  c.strokeStyle = MP.ink; c.lineWidth = ow * 2; c.strokeText(txt, x, y + sh); c.strokeText(txt, x, y);
  c.fillStyle = fill || MP.white; c.fillText(txt, x, y);
}
/* 패널 위 글자: 진갈색, 외곽선 없음 */
function ptext(c, txt, x, y, size, fill, align) { c.font = `900 ${size}px ${FONT}`; c.textAlign = align || 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = fill || MP.ink; c.fillText(txt, x, y); }
const sgn = v => v < 0 ? -1 : 1;

/* ===== 섬 모양: 둥근 마름모(초타원) ===== */
const ISL_CACHE = {};
function islPts(grow) {
  if (ISL_CACHE[grow]) return ISL_CACHE[grow];
  const I = WMC.isl, e = 2 / I.p, a = [];
  for (let i = 0; i < I.n; i++) {
    const th = i / I.n * 6.2832, ca = Math.cos(th), sa = Math.sin(th), wob = 1 + I.wob * Math.sin(th * 3 + 1) + I.wob * 0.6 * Math.sin(th * 5 + 2);
    a.push([I.cx + (I.rx + grow) * wob * sgn(ca) * Math.pow(Math.abs(ca), e), I.cy + (I.ry + grow * 0.7) * wob * sgn(sa) * Math.pow(Math.abs(sa), e)]);
  }
  return ISL_CACHE[grow] = a;
}
/* 경로를 현재 path 에 이어 붙인다(beginPath 는 부른 쪽이) */
function islPath(c, grow, dy) {
  const p = islPts(grow || 0), n = p.length, d = dy || 0, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + d];
  const m0 = mid(p[0], p[1]); c.moveTo(m0[0], m0[1]);
  for (let i = 1; i <= n; i++) { const q = p[i % n], m = mid(q, p[(i + 1) % n]); c.quadraticCurveTo(q[0], q[1] + d, m[0], m[1]); }
  c.closePath();
}
/* 섬 안쪽 정도: 1 이면 땅 가장자리, 작을수록 안쪽 */
function islDepth(x, y) { const I = WMC.isl; return Math.pow(Math.abs(x - I.cx) / I.rx, I.p) + Math.pow(Math.abs(y - I.cy) / I.ry, I.p); }
function islBounds() {
  const I = WMC.isl, g = WMC.sandW; return { x0: I.cx - I.rx - g, x1: I.cx + I.rx + g, y0: I.cy - I.ry - g * 0.7, y1: I.cy + I.ry + g * 0.7 + WMC.cliffH };
}
function islandZoneAt(x, y) { const C = WMC.isl; return y >= C.cy ? (x < C.cx ? 'spring' : 'summer') : (x < C.cx ? 'winter' : 'fall'); }

/* ===== 산 ===== */
function mtnGeom(m) {
  const p = MAP_POS[m.id], w = Math.round(WMC.mw0 + clamp((m.top - WMC.mtop0) / (WMC.mtop1 - WMC.mtop0), 0, 1) * (WMC.mw1 - WMC.mw0));
  return { x: p[0], y: p[1], w, h: Math.round(w * WMC.mh) };
}
const SEASON_LEAF = { spring: [MP.petal, MP.petalD], summer: [MP.suL, MP.suD], fall: [MP.faL, MP.faD], winter: [MP.wiL, MP.wiD] };
/* 둥근 계단식 블록 산. (x,y)=산 바닥 가운데. 2~3층: 위 = 바위(눈 모자), 가운데 = 바위, 아래 = 구역 땅색 */
function drawMtn(c, m, x, y, press, t) {
  const g = mtnGeom(m), w = g.w, h = g.h, Z = SEASONS[m.season].pal, LF = SEASON_LEAF[m.season], k = press || 1;
  c.save(); c.translate(x, y); c.scale(k, k);
  gshadow(c, 0, 0, w * 1.05);
  const peakW = w * 0.52, peakH = h * 0.56, midW = w * 0.80, midH = h * 0.46, baseH = h * 0.36;
  const peak = RRf(c, -peakW / 2, -h, peakW, peakH, peakW * 0.5), mid = RRf(c, -midW / 2, -h * 0.70, midW, midH, h * 0.2), base = RRf(c, -w / 2, -baseH, w, baseH, baseH * 0.5);
  fshape(c, peak, MP.rock, MP.rockD, [-5, -6], 3);
  if (m.top >= WMC.snowCap) { /* 눈 모자: 봉우리 위 절반을 물결 아래선으로 덮는다 */
    c.save(); c.beginPath(); peak(); c.clip();
    const sy = -h + peakH * 0.5, wv = () => { c.moveTo(-peakW, -h - 4); c.lineTo(peakW, -h - 4); c.lineTo(peakW, sy); for (let i = 4; i >= -4; i--) c.lineTo(i * peakW / 8, sy + (i % 2 ? 9 : -2)); c.closePath(); };
    c.beginPath(); wv(); c.fillStyle = MP.snowD; c.fill(); c.save(); c.translate(-5, -6); c.beginPath(); wv(); c.fillStyle = MP.snow; c.fill(); c.restore();
    c.beginPath(); wv(); c.strokeStyle = MP.ink; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke(); c.restore();
    c.beginPath(); peak(); c.strokeStyle = MP.ink; c.lineWidth = 3; c.stroke();
  }
  hlite(c, -peakW * 0.2, -h + peakH * 0.28, peakW * 0.36, peakH * 0.16);
  fshape(c, mid, MP.rock, MP.rockD, [-5, -6], 3);
  c.strokeStyle = MP.rockD; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(midW * 0.14, -h * 0.62); c.lineTo(midW * 0.1, -h * 0.5); c.moveTo(-midW * 0.18, -h * 0.55); c.lineTo(-midW * 0.2, -h * 0.45); c.stroke();
  hlite(c, -midW * 0.26, -h * 0.62, midW * 0.3, midH * 0.18);
  fshape(c, base, Z.ground, Z.groundD, [-6, -7], 3);
  /* 아랫단의 작은 나무 둘 */
  const tr = (tx, ty, s) => { c.fillStyle = MP.woodD; c.fillRect(tx - 2, ty - s * 0.4, 4, s * 0.4); fshape(c, Ef(c, tx, ty - s * 0.6, s * 0.38, s * 0.34), LF[0], LF[1], [-2, -3], 2.4); };
  tr(-w * 0.3, -baseH * 0.18, baseH * 0.9); tr(w * 0.31, -baseH * 0.12, baseH * 0.78);
  if (m.idx === 4) { /* 계절의 마지막 산: 정상 깃발 */
    const fy = -h - 2, wave = Math.sin(t * 4) * 2; c.strokeStyle = MP.ink; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, fy); c.lineTo(0, fy - 24); c.stroke();
    fshape(c, () => { c.moveTo(1, fy - 24); c.lineTo(17 + wave, fy - 19); c.lineTo(1, fy - 13); c.closePath(); }, MP.pink, MP.pinkL === MP.pink ? null : MP.petalD, [-1, -2], 2.4);
  }
  c.restore();
}
/* 이름표: 산 바닥 아래 8px, 진갈색 알약 + 흰 글자 18px */
function drawMtnLabel(c, m, x, y) {
  const txt = `${m.name} ${m.top}m`; c.font = `900 18px ${FONT}`; const tw = c.measureText(txt).width + WMC.labelPad * 2, h = WMC.labelH, ly = y + WMC.labelGap;
  c.beginPath(); c.roundRect(x - tw / 2, ly, tw, h, h / 2); c.fillStyle = MP.ink; c.fill();
  c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = MP.white; c.fillText(txt, x, ly + 20);
}

/* ===== 말풍선 (SCREENS 5-2) ===== */
function iconStar(c, x, y, r, fill) {
  const pf = () => { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rr = i % 2 ? r * 0.5 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); };
  if (fill) fshape(c, pf, MP.warn, MP.warnD, [-r * 0.12, -r * 0.14], Math.max(2, r * 0.17)); else fshape(c, pf, MP.paperD, null, null, Math.max(2, r * 0.17));
}
function iconLock(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round'; const k = s / 28;
  c.beginPath(); c.arc(0, -3 * k, 7 * k, Math.PI, 0); c.strokeStyle = col || MP.lockIc; c.lineWidth = 4 * k; c.stroke();
  c.beginPath(); c.roundRect(-10 * k, -3 * k, 20 * k, 15 * k, 4 * k); c.fillStyle = col || MP.lockIc; c.fill();
  c.beginPath(); c.arc(0, 3.5 * k, 2.2 * k, 0, 7); c.fillStyle = MP.lockBg; c.fill(); c.restore();
}
/* 내 주인공 얼굴 아이콘(말풍선 위 '현재 선택'). 지름 size */
function iconHeroFace(c, x, y, size, gender, hatCol) {
  const k = size / 30; c.save(); c.translate(x, y); c.scale(k, k); const lw = 3.6 / k * 0.8; c.lineJoin = 'round'; c.lineCap = 'round';
  const f = gender === 'f';
  fshape(c, Ef(c, -9, -10, 4.5, 8, -0.4), MP.fur, MP.furD, [-1, -2], lw); fshape(c, Ef(c, 9, -10, 4.5, 8, 0.4), MP.fur, MP.furD, [-1, -2], lw);
  fshape(c, Ef(c, 0, 2, 13, 11.5), MP.fur, MP.furD, [-2, -2], lw); fshape(c, Ef(c, 2, 6, 8.5, 6), MP.furCream, MP.furCreamD, [-1, -1], 0);
  c.fillStyle = MP.ink; c.beginPath(); c.ellipse(-4.5, 1, 1.3, 1.9, 0, 0, 7); c.ellipse(5.5, 1, 1.3, 1.9, 0, 0, 7); c.fill();
  c.fillStyle = MP.blush; c.beginPath(); c.ellipse(-8, 5.5, 2.3, 1.5, 0, 0, 7); c.ellipse(9, 5.5, 2.3, 1.5, 0, 0, 7); c.fill();
  c.fillStyle = MP.nose; c.beginPath(); c.ellipse(5, 4, 1.8, 1.3, 0, 0, 7); c.fill();
  const hc = hatCol || (f ? MP.hatPink : MP.hatRed);
  fshape(c, () => { c.moveTo(-12, -4); c.bezierCurveTo(-12, -16, 12, -16, 12, -4); c.closePath(); }, hc, hc === MP.hatPink ? '#e65f8a' : '#c23631', [-1.5, -2], lw);
  fshape(c, RRf(c, -4, -6.4, 22, 4, 2), hc, null, null, lw * 0.8);
  if (f) fshape(c, () => { c.moveTo(-11, -8); c.lineTo(-19, -13); c.lineTo(-18, -3); c.closePath(); c.moveTo(-11, -8); c.lineTo(-17, 0); c.lineTo(-19, -3); c.closePath(); }, '#ff5c93', '#e03c75', [-1, -1], lw * 0.8);
  c.restore();
}
/* o: { st:'lock'|'new'|'clear'|'full', stars, dots:[bool,bool,bool], cur, t, shake } — (x, topY)=산 꼭대기 */
function drawBubble(c, m, x, topY, o) {
  const bw = WMC.bw, bh = WMC.bh, tailTip = topY - WMC.tailGap, bob = o.st === 'new' ? -Math.abs(Math.sin(o.t * Math.PI / WMC.bounceT)) * WMC.bounceA * 1.0 : 0;
  const sk = o.shake > 0 ? Math.sin(o.shake * 50) * 6 * (o.shake / WMC.shakeT) : 0, bx = x - bw / 2 + sk, by = tailTip - WMC.tail - bh + bob, bcx = x + sk;
  const base = o.st === 'lock' ? MP.lockBg : o.st === 'full' ? MP.gold : MP.paper, shade = o.st === 'lock' ? MP.lockBgD : o.st === 'full' ? MP.roofSun : MP.paperD;
  fshape(c, () => { c.roundRect(bx, by, bw, bh, WMC.br); c.moveTo(bcx - 9, by + bh - 2); c.lineTo(bcx + 9, by + bh - 2); c.lineTo(x, tailTip + bob * 0.2); c.closePath(); }, base, shade, [-3, -4], 4, true);
  const cy = by + bh / 2;
  if (o.st === 'lock') iconLock(c, bcx, cy, 28);
  else if (o.st === 'new') {
    c.beginPath(); c.arc(bcx, cy, 17, 0, 7); c.fillStyle = MP.roofSun; c.fill(); c.lineWidth = 3; c.strokeStyle = MP.ink; c.stroke();
    c.beginPath(); c.arc(bcx - 5, cy - 6, 5, 0, 7); c.fillStyle = MP.hl; c.fill(); otext(c, '!', bcx, cy + 8, 24, MP.white, 'center', 3);
  } else {
    iconStar(c, bcx - 24, by + 17, 10, true); ptext(c, `${o.stars}/9`, bcx - 8, by + 24, 18, MP.ink, 'left');
    for (let i = 0; i < 3; i++) { const dx = bcx + (i - 1) * 17, dy = by + 40, col = [MP.dotEasy, MP.dotNormal, MP.dotHard][i]; c.beginPath(); c.arc(dx, dy, 5, 0, 7); c.fillStyle = o.dots[i] ? col : MP.paper; c.fill(); c.lineWidth = 2.4; c.strokeStyle = MP.ink; c.stroke(); }
    if (o.st === 'full') for (let i = 0; i < 2; i++) { const a = o.t * 3 + i * 3.1, sx = bcx + Math.cos(a) * (bw * 0.62), sy = cy + Math.sin(a * 1.3) * 14 - 4, r = 4 + Math.sin(a * 2 + i) * 1.6; c.save(); c.translate(sx, sy); c.rotate(a); c.beginPath(); for (let j = 0; j < 8; j++) { const aa = j * 0.7854, rr = j % 2 ? r * 0.4 : r; c[j ? 'lineTo' : 'moveTo'](Math.cos(aa) * rr, Math.sin(aa) * rr); } c.closePath(); c.fillStyle = MP.white; c.fill(); c.lineWidth = 1.6; c.strokeStyle = MP.ink; c.stroke(); c.restore(); }
  }
  if (o.cur) iconHeroFace(c, bcx, by - 14 + bob * 0.5, 30, o.cur.gender, o.cur.hat);
  return { top: by - (o.cur ? 32 : 0) };
}

/* ===== 구름 (잠긴 계절) ===== */
function cloudShape(c, x, y, w, h) {
  return () => {
    c.roundRect(x - w * 0.5, y - h * 0.08, w, h * 0.46, h * 0.23);
    c.moveTo(x - w * 0.2 + h * 0.3, y - h * 0.12); c.arc(x - w * 0.2, y - h * 0.12, h * 0.3, 0, 7);
    c.moveTo(x + h * 0.4, y - h * 0.22); c.arc(x + w * 0.02, y - h * 0.22, h * 0.4, 0, 7);
    c.moveTo(x + w * 0.29 + h * 0.28, y - h * 0.06); c.arc(x + w * 0.29, y - h * 0.06, h * 0.28, 0, 7);
  };
}
function drawCloudBlob(c, b, t, alpha, dx, dy) {
  const bob = Math.sin(t * 6.2832 / WMC.cloudBobT + b.ph) * WMC.cloudBob, x = b.x + dx, y = b.y + dy + bob; c.save(); c.globalAlpha = alpha;
  fshape(c, cloudShape(c, x, y, b.w, b.h), MP.cloud, MP.cloudD, [-6, -8], 3, true);
  hlite(c, x - b.w * 0.2, y - b.h * 0.3, b.w * 0.18, b.h * 0.1);
  const fy = y + b.h * 0.08, e = b.w * 0.07; c.fillStyle = MP.ink; c.beginPath(); c.ellipse(x - e * 1.4, fy, b.w * 0.016, b.w * 0.024, 0, 0, 7); c.ellipse(x + e * 1.4, fy, b.w * 0.016, b.w * 0.024, 0, 0, 7); c.fill();
  c.fillStyle = MP.blush; c.beginPath(); c.ellipse(x - e * 2.7, fy + b.w * 0.025, b.w * 0.026, b.w * 0.016, 0, 0, 7); c.ellipse(x + e * 2.7, fy + b.w * 0.025, b.w * 0.026, b.w * 0.016, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(x, fy + b.w * 0.018, b.w * 0.022, 0.2, Math.PI - 0.2); c.strokeStyle = MP.ink; c.lineWidth = 2; c.lineCap = 'round'; c.stroke(); c.restore();
}

/* ===== 지형 소품 ===== */
function treeRound(c, x, y, h, L, D, extra) {
  gshadow(c, x, y, h * 0.7);
  c.fillStyle = MP.woodD; c.beginPath(); c.roundRect(x - h * 0.07, y - h * 0.34, h * 0.14, h * 0.34, 3); c.fill(); c.lineWidth = 3; c.strokeStyle = MP.ink; c.stroke();
  c.fillStyle = MP.wood; c.beginPath(); c.roundRect(x - h * 0.07, y - h * 0.34, h * 0.1, h * 0.34, 3); c.fill();
  fshape(c, Ef(c, x, y - h * 0.42, h * 0.34, h * 0.24), L, D, [-4, -5], 3);
  fshape(c, Ef(c, x - h * 0.02, y - h * 0.68, h * 0.25, h * 0.2), L, D, [-3, -4], 3);
  hlite(c, x - h * 0.1, y - h * 0.74, h * 0.16, h * 0.08);
  if (extra === 'petal') { c.fillStyle = MP.pinkL; for (const [a, b] of [[-0.2, -0.45], [0.15, -0.6], [0.22, -0.38], [-0.08, -0.78]]) { c.beginPath(); c.arc(x + a * h, y + b * h, 2.4, 0, 7); c.fill(); } }
}
function treePine(c, x, y, h, L, D, snow) {
  gshadow(c, x, y, h * 0.62);
  c.fillStyle = MP.wood; c.beginPath(); c.roundRect(x - h * 0.06, y - h * 0.22, h * 0.12, h * 0.22, 3); c.fill(); c.lineWidth = 3; c.strokeStyle = MP.ink; c.stroke();
  for (let i = 0; i < 3; i++) {
    const by = y - h * (0.16 + i * 0.26), tw = h * (0.42 - i * 0.08), th = h * 0.36;
    const pf = () => { c.moveTo(x, by - th); c.lineTo(x + tw, by); c.lineTo(x - tw, by); c.closePath(); };
    fshape(c, pf, L, D, [-3, -4], 3);
    if (snow) { c.save(); c.beginPath(); pf(); c.clip(); c.beginPath(); c.moveTo(x - tw, by - th * 0.5); for (let j = -3; j <= 3; j++) c.lineTo(x + j * tw / 3, by - th * 0.5 + (j % 2 ? 8 : 0)); c.lineTo(x + tw, by - th); c.lineTo(x - tw, by - th); c.closePath(); c.fillStyle = MP.snow; c.fill(); c.restore(); c.beginPath(); pf(); c.strokeStyle = MP.ink; c.lineWidth = 3; c.stroke(); }
  }
  hlite(c, x - h * 0.08, y - h * 0.82, h * 0.1, h * 0.06);
}
function bushRound(c, x, y, h, L, D, dot) {
  gshadow(c, x, y, h * 1.5);
  fshape(c, Ef(c, x - h * 0.28, y - h * 0.3, h * 0.38, h * 0.3), L, D, [-3, -4], 3); fshape(c, Ef(c, x + h * 0.26, y - h * 0.3, h * 0.42, h * 0.3), L, D, [-3, -4], 3); fshape(c, Ef(c, x, y - h * 0.5, h * 0.4, h * 0.34), L, D, [-3, -4], 3);
  hlite(c, x - h * 0.12, y - h * 0.62, h * 0.2, h * 0.1);
  if (dot) { c.fillStyle = dot; for (const [a, b] of [[-0.3, -0.34], [0.05, -0.62], [0.32, -0.36], [0.0, -0.3]]) { c.beginPath(); c.arc(x + a * h, y + b * h, 2.6, 0, 7); c.fill(); } }
}
function parasol(c, x, y, h) {
  gshadow(c, x, y, h * 0.6); c.strokeStyle = MP.ink; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * 0.8); c.stroke(); c.strokeStyle = MP.wood; c.lineWidth = 3.4; c.stroke();
  const r = h * 0.46, cy = y - h * 0.78;
  fshape(c, () => { c.moveTo(x - r, cy); c.quadraticCurveTo(x, cy - r * 1.5, x + r, cy); c.quadraticCurveTo(x + r * 0.5, cy + 6, x, cy + 2); c.quadraticCurveTo(x - r * 0.5, cy + 6, x - r, cy); c.closePath(); }, MP.coral, MP.coralD, [-3, -4], 3);
  c.save(); c.beginPath(); c.moveTo(x - r, cy); c.quadraticCurveTo(x, cy - r * 1.5, x + r, cy); c.closePath(); c.clip(); c.fillStyle = MP.white; for (const k of [-0.5, 0.15]) { c.beginPath(); c.moveTo(x + r * k, cy + 4); c.lineTo(x + r * (k + 0.35), cy + 4); c.lineTo(x + r * (k + 0.2) * 0.4, cy - r * 1.5); c.lineTo(x + r * k * 0.4, cy - r * 1.5); c.closePath(); c.fill(); } c.restore();
  c.beginPath(); c.moveTo(x - r, cy); c.quadraticCurveTo(x, cy - r * 1.5, x + r, cy); c.quadraticCurveTo(x + r * 0.5, cy + 6, x, cy + 2); c.quadraticCurveTo(x - r * 0.5, cy + 6, x - r, cy); c.closePath(); c.strokeStyle = MP.ink; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
}
function snowman(c, x, y, h) {
  const r1 = h * 0.3, r2 = h * 0.22; gshadow(c, x, y, h * 0.7);
  fshape(c, Ef(c, x, y - r1, r1, r1), MP.snow, MP.snowD, [-4, -5], 3); fshape(c, Ef(c, x, y - r1 * 2 - r2 * 0.6, r2, r2), MP.snow, MP.snowD, [-3, -4], 3);
  const hy = y - r1 * 2 - r2 * 0.6; c.fillStyle = MP.ink; c.beginPath(); c.ellipse(x - r2 * 0.35, hy - 2, 1.8, 2.6, 0, 0, 7); c.ellipse(x + r2 * 0.35, hy - 2, 1.8, 2.6, 0, 0, 7); c.fill();
  fshape(c, () => { c.moveTo(x, hy + 1); c.lineTo(x + r2 * 0.9, hy + 3); c.lineTo(x, hy + 5); c.closePath(); }, MP.faL, MP.faD, [-1, -1], 2);
  c.fillStyle = MP.blush; c.beginPath(); c.ellipse(x - r2 * 0.62, hy + 4, 3, 2, 0, 0, 7); c.ellipse(x + r2 * 0.62, hy + 4, 3, 2, 0, 0, 7); c.fill();
  fshape(c, RRf(c, x - r2 * 0.95, hy + r2 * 0.62, r2 * 1.9, 7, 3.5), MP.scarf, MP.scarfD, [-1, -2], 2.4);
  hlite(c, x - r1 * 0.35, y - r1 * 1.4, r1 * 0.5, r1 * 0.28);
}
function leafPile(c, x, y, w) {
  gshadow(c, x, y, w); fshape(c, () => { c.moveTo(x - w / 2, y); c.quadraticCurveTo(x - w * 0.3, y - w * 0.46, x, y - w * 0.4); c.quadraticCurveTo(x + w * 0.3, y - w * 0.46, x + w / 2, y); c.closePath(); }, MP.faL, MP.faD, [-3, -3], 3);
  c.fillStyle = MP.faRed; for (const [a, b] of [[-0.18, -0.14], [0.12, -0.22], [0.2, -0.1]]) { c.beginPath(); c.ellipse(x + a * w, y + b * w, 4.5, 2.6, a * 4, 0, 7); c.fill(); }
}
/* 마을 입구 표시: 작은 산장. roof = 'coral'|'mint'|'sun' */
function hutSprite(c, x, y, roof, snow, t) {
  const w = WMC.hutW, wh = w * 0.5, R = { coral: [MP.coral, MP.coralD], mint: [MP.mint, MP.mintD], sun: [MP.roofSun, MP.roofSunD] }[roof];
  gshadow(c, x, y, w * 1.1);
  fshape(c, RRf(c, x - w * 0.4, y - wh, w * 0.8, wh, 6), MP.cream, MP.creamD, [-4, -4], 3);
  fshape(c, RRf(c, x - w * 0.1, y - wh * 0.62, w * 0.2, wh * 0.62, 5), MP.wood, MP.woodD, [-2, -2], 2.4);
  fshape(c, RRf(c, x + w * 0.16, y - wh * 0.8, w * 0.16, w * 0.14, 3), MP.glass, MP.glassD, [-2, -2], 2.4);
  fshape(c, () => { c.moveTo(x - w * 0.54, y - wh + 4); c.lineTo(x - w * 0.18, y - wh - w * 0.3); c.lineTo(x + w * 0.18, y - wh - w * 0.3); c.lineTo(x + w * 0.54, y - wh + 4); c.closePath(); }, R[0], R[1], [-4, -4], 3);
  if (snow) fshape(c, () => { c.moveTo(x - w * 0.46, y - wh - 2); c.lineTo(x - w * 0.18, y - wh - w * 0.27); c.lineTo(x + w * 0.18, y - wh - w * 0.27); c.lineTo(x + w * 0.46, y - wh - 2); c.quadraticCurveTo(x + w * 0.3, y - wh - 10, x + w * 0.15, y - wh - 3); c.quadraticCurveTo(x, y - wh - 10, x - w * 0.15, y - wh - 3); c.quadraticCurveTo(x - w * 0.3, y - wh - 10, x - w * 0.46, y - wh - 2); }, MP.snow, MP.snowD, [-2, -3], 2.4);
  c.strokeStyle = MP.ink; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + w * 0.22, y - wh - w * 0.3); c.lineTo(x + w * 0.22, y - wh - w * 0.52); c.stroke();
  fshape(c, () => { c.moveTo(x + w * 0.22, y - wh - w * 0.52); c.lineTo(x + w * 0.4 + Math.sin(t * 4) * 2, y - wh - w * 0.46); c.lineTo(x + w * 0.22, y - wh - w * 0.4); c.closePath(); }, MP.pink, MP.petalD, [-1, -1], 2.4);
}

/* ===== 지도 데이터(한 번 만들어 둔다) ===== */
const STREAM = [[1250, 900], [1290, 1020], [1330, 1130], [1380, 1250], [1420, 1340], [1445, 1410]];
const ICE_LAKE = { x: 820, y: 540, rx: 120, ry: 50 };
let MAPDATA = null;
function mapData() {
  if (MAPDATA) return MAPDATA;
  const rng = makeRng(hashStr('sanhaeng-island')), objs = [], flats = [], clouds = {}, placed = [];
  const geo = MOUNTAINS.map(m => Object.assign({ m }, mtnGeom(m)));
  const free = (x, y, rad, dmax) => {
    if (islDepth(x, y) > dmax) return false; if (Math.abs(x - WMC.isl.cx) < 46 + rad || Math.abs(y - WMC.isl.cy) < 46 + rad) return false;
    for (const g of geo) if (Math.abs(x - g.x) < g.w / 2 + rad + 14 && y > g.y - g.h - rad - 6 && y < g.y + WMC.labelGap + WMC.labelH + rad + 6) return false;
    for (const z in ZONES) if (Math.hypot(x - ZONES[z].hut[0], y - ZONES[z].hut[1] + 20) < 70 + rad) return false;
    for (const p of placed) if (Math.hypot(x - p[0], y - p[1]) < rad + p[2]) return false;
    for (const s of STREAM) if (Math.hypot(x - s[0], y - s[1]) < 56 + rad) return false;
    if (((x - ICE_LAKE.x) / (ICE_LAKE.rx + rad)) ** 2 + ((y - ICE_LAKE.y) / (ICE_LAKE.ry + rad)) ** 2 < 1) return false;
    return true;
  };
  const spot = (z, rad, dmin, dmax) => {
    const r = ZONES[z].rect;
    for (let i = 0; i < 400; i++) { const x = r[0] + rng() * (Math.min(r[2], 2400) - r[0]), y = r[1] + rng() * (Math.min(r[3], 1640) - r[1]); if (islDepth(x, y) < dmin) continue; if (free(x, y, rad, dmax)) { placed.push([x, y, rad]); return [x, y]; } }
    return null;
  };
  const add = (z, k, n, rad, dmin, dmax, mk) => { for (let i = 0; i < n; i++) { const p = spot(z, rad, dmin, dmax); if (p) objs.push(Object.assign({ k, z, x: p[0], y: p[1], by: p[1] }, mk(i))); } };
  const th = () => WMC.treeH[0] + rng() * (WMC.treeH[1] - WMC.treeH[0]), bh = () => WMC.bushH[0] + rng() * (WMC.bushH[1] - WMC.bushH[0]);
  const cn = WMC.counts;
  add('spring', 'cherry', cn.spring.tree, 26, 0, 0.8, () => ({ h: th() })); add('spring', 'azalea', cn.spring.bush, 20, 0, 0.82, () => ({ h: bh() }));
  add('summer', 'forest', cn.summer.tree, 26, 0, 0.8, () => ({ h: th() })); add('summer', 'parasol', cn.summer.parasol, 26, 0.8, 0.93, () => ({ h: WMC.parasolH }));
  add('fall', 'maple', cn.fall.tree, 26, 0, 0.8, i => ({ h: th(), red: i % 2 === 0 })); add('fall', 'ginkgo', cn.fall.ginkgo, 26, 0, 0.8, () => ({ h: th() })); add('fall', 'pile', cn.fall.pile, 22, 0, 0.85, () => ({ w: WMC.pileW }));
  add('winter', 'pine', cn.winter.tree, 24, 0, 0.8, () => ({ h: th() })); add('winter', 'snowman', cn.winter.snowman, 24, 0, 0.78, () => ({ h: WMC.snowmanH }));
  for (const z in cn) for (let i = 0; i < cn[z].flower; i++) { const p = spot(z, 6, 0, 0.9); if (p) { placed.pop(); flats.push({ z, x: p[0], y: p[1], v: i }); } }
  for (const z in ZONES) objs.push({ k: 'hut', z, x: ZONES[z].hut[0], y: ZONES[z].hut[1], by: ZONES[z].hut[1] });
  for (const g of geo) objs.push({ k: 'mtn', z: g.m.season, m: g.m, x: g.x, y: g.y, by: g.y });
  objs.sort((a, b) => a.by - b.by);
  /* 구름: 구역(+60px 바깥)을 덮는 얼굴 구름 무리 */
  for (const z of SEASON_IDS) {
    const r = ZONES[z].rect, list = [], [cw, ch] = WMC.cloudCells;
    for (let gx = r[0] - 60 + cw / 2; gx < Math.min(r[2], 2400) + 60; gx += cw) for (let gy = r[1] - 60 + ch / 2; gy < Math.min(r[3], 1640) + 60; gy += ch) {
      const x = gx + (rng() - 0.5) * cw * 0.5, y = gy + (rng() - 0.5) * ch * 0.5; if (islDepth(x, y) > 1.18) continue;
      list.push({ x, y, w: WMC.cloudW[0] + rng() * (WMC.cloudW[1] - WMC.cloudW[0]), h: WMC.cloudH[0] + rng() * (WMC.cloudH[1] - WMC.cloudH[0]), ph: rng() * 6.28 });
    }
    list.sort((a, b) => a.y - b.y); clouds[z] = list;
  }
  const centers = {}; for (const z of SEASON_IDS) { const ms = MOUNTAINS.filter(m => m.season === z).map(m => MAP_POS[m.id]); centers[z] = [ms.reduce((a, p) => a + p[0], 0) / ms.length, ms.reduce((a, p) => a + p[1], 0) / ms.length]; }
  return MAPDATA = { objs, flats, clouds, centers, geo };
}

/* ===== 바다·섬 ===== */
function drawOcean(c, cam, W_, H_, t) {
  c.fillStyle = MP.sea; c.fillRect(0, 0, W_, H_);
  c.strokeStyle = MP.seaL; c.lineWidth = 3; c.lineCap = 'round';
  const dx = WMC.waveDx, dy = WMC.waveDy, i0 = Math.floor(cam.x / dx) - 1, i1 = Math.ceil((cam.x + W_) / dx) + 1, j0 = Math.floor(cam.y / dy) - 1, j1 = Math.ceil((cam.y + H_) / dy) + 1;
  c.beginPath();
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const hsh = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, r1 = hsh - Math.floor(hsh), hs2 = Math.sin(i * 269.5 + j * 183.3) * 43758.5453, r2 = hs2 - Math.floor(hs2);
    const x = i * dx + r1 * dx * 0.7 + Math.sin(t * 0.8 + i + j) * 4 - cam.x, y = j * dy + r2 * dy * 0.7 - cam.y, w = WMC.waveW * (0.7 + r1 * 0.6);
    c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - 8, x + w / 2, y);
  }
  c.stroke();
}
/* 카메라 cam 기준으로 섬 바닥(절벽·모래·구역 땅·길·물·얼음)을 그린다. 호출 전 c 는 지도 좌표(translate) 상태 */
function drawIslandBase(c, t) {
  const B = islBounds();
  c.beginPath(); islPath(c, WMC.sandW + 10, 0); c.strokeStyle = MP.seaFoam; c.lineWidth = 16; c.stroke();
  fshape(c, () => islPath(c, WMC.sandW, WMC.cliffH), MP.cliff, MP.cliffD, [0, -14], 3, true);
  fshape(c, () => islPath(c, WMC.sandW, 0), MP.sand, MP.sandD, [-6, -9], 3, true);
  c.save(); c.beginPath(); islPath(c, 0, 0); c.clip();
  for (const z of SEASON_IDS) {
    const r = ZONES[z].rect, P = SEASONS[z].pal; c.save(); c.beginPath(); c.rect(r[0], r[1], r[2] - r[0], r[3] - r[1]); c.clip();
    c.fillStyle = P.groundD; c.fillRect(r[0], r[1], r[2] - r[0], r[3] - r[1]);
    c.save(); c.translate(-12, -16); c.beginPath(); islPath(c, 0, 0); c.fillStyle = P.ground; c.fill(); c.restore(); c.restore();
  }
  /* 십자 흙길 */
  const I = WMC.isl, wob = WMC.roadWob, road = () => { c.moveTo(I.cx - I.rx, I.cy); for (let x = I.cx - I.rx; x <= I.cx + I.rx; x += 40) c.lineTo(x, I.cy + Math.sin(x / 140) * wob); c.moveTo(I.cx, I.cy - I.ry); for (let y = I.cy - I.ry; y <= I.cy + I.ry; y += 40) c.lineTo(I.cx + Math.sin(y / 120) * wob, y); };
  c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); road(); c.strokeStyle = MP.ink; c.lineWidth = WMC.roadW + 6; c.stroke();
  c.beginPath(); road(); c.strokeStyle = MP.roadD; c.lineWidth = WMC.roadW; c.stroke(); c.beginPath(); road(); c.strokeStyle = MP.road; c.lineWidth = WMC.roadW - 7; c.stroke();
  c.beginPath(); road(); c.strokeStyle = MP.roadL; c.lineWidth = 5; c.setLineDash([22, 34]); c.stroke(); c.setLineDash([]);
  fshape(c, Ef(c, I.cx, I.cy, 58, 34), MP.road, MP.roadD, [-6, -7], 3); hlite(c, I.cx - 18, I.cy - 12, 30, 12);
  /* 여름 계곡 */
  const st = () => { c.moveTo(STREAM[0][0], STREAM[0][1]); for (let i = 1; i < STREAM.length; i++) c.lineTo(STREAM[i][0] + Math.sin(i * 2) * 8, STREAM[i][1]); };
  c.beginPath(); st(); c.strokeStyle = MP.ink; c.lineWidth = 46; c.stroke(); c.beginPath(); st(); c.strokeStyle = MP.sea; c.lineWidth = 40; c.stroke();
  c.save(); c.translate(0, 0); c.beginPath(); st(); c.strokeStyle = MP.seaL; c.lineWidth = 3; c.setLineDash([14, 26]); c.lineDashOffset = -t * 18; c.stroke(); c.restore(); c.setLineDash([]);
  for (const [sx, sy] of [[1338, 1128], [1356, 1140], [1374, 1152]]) fshape(c, Ef(c, sx, sy, 11, 7), MP.rock, MP.rockD, [-2, -2], 2.4);
  /* 겨울 얼음 호수 */
  fshape(c, Ef(c, ICE_LAKE.x, ICE_LAKE.y, ICE_LAKE.rx, ICE_LAKE.ry), MP.ice, MP.iceD, [-8, -9], 3);
  c.strokeStyle = MP.white; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(ICE_LAKE.x - 60, ICE_LAKE.y - 14); c.lineTo(ICE_LAKE.x - 30, ICE_LAKE.y - 20); c.moveTo(ICE_LAKE.x + 20, ICE_LAKE.y + 10); c.lineTo(ICE_LAKE.x + 56, ICE_LAKE.y + 4); c.stroke();
  /* 꽃·풀 점 */
  const D = mapData(), colors = { spring: [MP.pink, MP.pinkL, MP.white], summer: [MP.warn, MP.pinkL, MP.white], fall: [MP.faRed, MP.faL, MP.ginkgo], winter: [MP.snowD, MP.white, MP.ice] };
  for (const f of D.flats) { const cl = colors[f.z][f.v % 3]; c.beginPath(); c.arc(f.x, f.y, f.z === 'winter' ? 4 : 4.5, 0, 7); c.fillStyle = cl; c.fill(); c.lineWidth = 2; c.strokeStyle = MP.ink; c.stroke(); }
  c.restore();
  c.beginPath(); islPath(c, 0, 0); c.strokeStyle = MP.ink; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
}
/* 같은 계절 산 1→5 점선 오솔길 */
function drawTrails(c) {
  c.fillStyle = MP.white; c.strokeStyle = MP.ink;
  for (const z of SEASON_IDS) {
    const ms = MOUNTAINS.filter(m => m.season === z);
    for (let i = 0; i < ms.length - 1; i++) {
      const a = MAP_POS[ms[i].id], b = MAP_POS[ms[i + 1].id], d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(d / WMC.pathGap);
      for (let k = 1; k < n; k++) { const u = k / n; c.beginPath(); c.arc(lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * 3.14) * -14, WMC.pathDot / 2, 0, 7); c.fill(); }
    }
  }
}
/* 오브젝트(산 제외) 그리기 */
function drawMapObj(c, o, t) {
  switch (o.k) {
    case 'cherry': treeRound(c, o.x, o.y, o.h, MP.petal, MP.petalD, 'petal'); break;
    case 'azalea': bushRound(c, o.x, o.y, o.h, MP.pink, MP.petalD, MP.pinkL); break;
    case 'forest': treeRound(c, o.x, o.y, o.h, MP.suL, MP.suD); break;
    case 'parasol': parasol(c, o.x, o.y, o.h); break;
    case 'maple': treeRound(c, o.x, o.y, o.h, o.red ? MP.faRed : MP.faL, o.red ? MP.faRedD : MP.faD); break;
    case 'ginkgo': treeRound(c, o.x, o.y, o.h, MP.ginkgo, MP.ginkgoD); break;
    case 'pile': leafPile(c, o.x, o.y, o.w); break;
    case 'pine': treePine(c, o.x, o.y, o.h, MP.wiL, MP.wiD, true); break;
    case 'snowman': snowman(c, o.x, o.y, o.h); break;
    case 'hut': hutSprite(c, o.x, o.y, ZONES[o.z].roof, o.z === 'winter', t); break;
  }
}
