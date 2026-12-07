'use strict';
/* 주인공 다람쥐(도토/토리)와 반려견 보리 그리기. 계약은 SCREENS.md 10절: drawHero / drawPet.
   색은 equip(아이템 id) -> ITEMS[id] 를 방어적으로 읽고, 없으면 세트·기본색으로 그린다. 그림체 규칙은 0-10. */
function pom(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, 7); outlineFill(c, color, 3.4); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(x - r * 0.32, y - r * 0.38, r * 0.34, r * 0.22, -0.5, 0, 7); c.fill(); }
function blossom(c, x, y, r, petal, center) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.62, 0, 7); outlineFill(c, petal, 2.4); } c.beginPath(); c.arc(x, y, r * 0.5, 0, 7); outlineFill(c, center || '#ffe27a', 2); }


/* 세트(또는 부위별 look)를 하나의 look 으로 합친다. look = {hat:{style,color,accent}, top:{color}, bottom:{color}, shoes:{color}, pack:{color}, tool:{kind}, accent} */
function hikerLook(set, look, gender) {
  set = set || SET.base; const col = set.colors, ac = col.accent === '#ffffff' ? '#ffe27a' : col.accent;
  const base = { hat: { style: set.hatStyle, color: col.hat }, top: { color: col.top }, bottom: { color: col.bottom }, shoes: { color: '#8a5230' }, pack: { color: gender === 'f' ? '#43b6a8' : (ac === '#ffe27a' ? '#f0a830' : ac) }, tool: { kind: 'pole' }, accent: ac };
  if (!look) return base;
  return { hat: Object.assign({}, base.hat, look.hat), top: Object.assign({}, base.top, look.top), bottom: Object.assign({}, base.bottom, look.bottom), shoes: Object.assign({}, base.shoes, look.shoes), pack: Object.assign({}, base.pack, look.pack), tool: Object.assign({}, base.tool, look.tool), accent: look.accent || base.accent };
}
var HKC = { fur: '#f2b27a', furS: '#dc9460', cream: '#fff0d6', creamS: '#f1d9b3', wood: '#d9a15b', stripe: '#a8643a', blush: '#ffb3b8' };
function hkShade(col) { return mix(col, '#5a2a1a', 0.24); }

/* 다람쥐 등산객. (0,0)=발바닥 중앙, 오른쪽을 본다. 키 약 136(모자 포함) */
function heroRender(c, x, y, scale, o) {
  o = o || {}; const gender = o.gender || 'm', f = gender === 'f', pose = o.pose || 'idle', t = o.t || 0;
  const L = hikerLook(o.set, o.look, gender), ac = L.accent;
  const FACEMAP = { base: null, jump: 'open', hit: 'hit', tired: 'tired', summit: 'cheer' };
  let face = (o.face in FACEMAP ? FACEMAP[o.face] : o.face) || (pose === 'cheer' || pose === 'wave' ? 'cheer' : pose === 'jump' ? 'open' : pose === 'run' ? 'run' : pose === 'slide' ? 'squeeze' : pose === 'tired' ? 'tired' : pose === 'hit' ? 'hit' : 'smile');
  const hit = face === 'hit' || pose === 'hit';
  const S = scale * 1.08, lw = clamp(4.6 / Math.sqrt(Math.max(S, 0.4)), 2.6, 6.5);
  const line = PAL.line;
  const shape = (pf, base, shade, off, stroke) => {
    c.beginPath(); pf(); c.fillStyle = shade || base; c.fill();
    if (shade) { c.save(); c.beginPath(); pf(); c.clip(); const q = off || [-4, -5]; c.translate(q[0], q[1]); c.beginPath(); pf(); c.fillStyle = base; c.fill(); c.restore(); }
    if (stroke !== false) { c.beginPath(); pf(); c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
  };
  const ell = (px, py, rx, ry, rot) => () => c.ellipse(px, py, rx, ry, rot || 0, 0, 7);
  const rr = (px, py, w, h, r) => () => c.roundRect(px, py, w, h, r);
  const poly = pts => () => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const seg = (x1, y1, x2, y2, col, w) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const dot = (px, py, r, col) => { c.beginPath(); c.arc(px, py, r, 0, 7); c.fillStyle = col; c.fill(); };
  const limbS = (x1, y1, x2, y2, col, w) => { seg(x1, y1, x2, y2, line, w + lw * 2); seg(x1, y1, x2, y2, col, w); };

  // ---- 포즈 파라미터 ----
  const ph = t * 11.5, sn = Math.sin(ph), as = Math.abs(sn);
  let bob = 0, lean = 0, sx = 1, sy = 1, tail = 0, tx = 1, ty = 1, legs = 'stand', stickA = 0.14, arms = 'idle', headDx = 0, headDy = 0, dy = 0, pivot = 8;
  if (pose === 'idle') { const b = Math.sin(t * 2.6); bob = b * 1.3; sy = 1 + b * 0.025; sx = 1 - b * 0.02; tail = Math.sin(t * 2.4) * 0.2; }
  else if (pose === 'run') { bob = -as * 4.5; lean = 0.13; sy = 0.95 + 0.06 * as; sx = 1.04 - 0.05 * as; tail = -0.45 + Math.sin(ph - 1.2) * 0.24; legs = 'run'; stickA = 0.85; arms = 'run'; }
  else if (pose === 'jump') { const vz = clamp((o.vz || 0) / 900, -1, 1); sy = 1.06 + vz * 0.05; sx = 1 / sy * 1.02; tail = -0.1 + Math.sin(t * 9) * 0.06; tx = 1.18; ty = 1.1; legs = 'tuck'; arms = 'up'; stickA = 1.15; bob = -2; }
  else if (pose === 'slide') { lean = -1.2; dy = -8; pivot = 22; sy = 0.96; sx = 1.04; tail = -0.5 + Math.sin(ph) * 0.1; legs = 'stand'; arms = 'run'; stickA = 0.5; }
  else if (pose === 'cheer') { const h = Math.abs(Math.sin(t * 7)); bob = -h * 9; dy = -h * 4; sy = 0.95 + h * 0.09; sx = 1.04 - h * 0.07; tail = Math.sin(t * 9) * 0.35; tx = 1.08; ty = 1.08; legs = 'tuck'; arms = 'cheer'; stickA = 0.3; }
  else if (pose === 'wave') { bob = Math.sin(t * 2.6) * 1.2; tail = Math.sin(t * 3) * 0.26; arms = 'wave'; stickA = 0.14; }
  else if (pose === 'sit') { bob = Math.sin(t * 2.2) * 0.8; sy = 0.97; tail = Math.sin(t * 2.4) * 0.2; legs = 'sit'; arms = 'idle'; }
  else if (pose === 'tired') { bob = Math.sin(t * 3) * 1.4 + 4; sy = 0.97; tail = -1.15; headDy = 3; arms = 'tired'; stickA = 0.55; }
  if (hit) { lean = pose === 'slide' ? lean : -0.2; sx = 1.08; sy = 0.93; tail = 0.45 + Math.sin(t * 22) * 0.2; tx = 1.2; ty = 1.2; arms = 'up2'; }
  let landSq = 0; if (o.land > 0) { sy *= 1 - 0.2 * o.land; sx *= 1 + 0.14 * o.land; landSq = o.land; }

  c.save(); c.translate(x, y); c.scale(S * (o.flip ? -1 : 1), S * (o.sy || 1));
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  if (o.shadow !== false) { c.fillStyle = PAL.soft; c.beginPath(); c.ellipse(0, 2, 30, 6.5, 0, 0, 7); c.fill(); }
  c.translate(0, dy); c.translate(0, -pivot); c.rotate(lean); c.translate(0, pivot); c.scale(sx, sy);
  c.lineJoin = 'round'; c.lineCap = 'round';

  // ---- 꼬리: 달릴 때 흔들, 점프 때 펴지고, 부딪히면 부푼다 ----
  c.save(); c.translate(-12, -22 + bob); c.rotate(tail); c.scale(tx, ty);
  const tailPath = () => { c.moveTo(-32 + 29, -46); c.ellipse(-32, -46, 29, 41, -0.2, 0, 7); c.moveTo(-6 + 17, -14); c.ellipse(-6, -14, 17, 13, 0, 0, 7); };
  c.beginPath(); tailPath(); c.strokeStyle = line; c.lineWidth = lw * 2; c.lineJoin = 'round'; c.stroke();
  shape(tailPath, HKC.fur, HKC.furS, [-6, -8], false);
  c.save(); c.beginPath(); tailPath(); c.clip();
  c.strokeStyle = HKC.stripe; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath();
  for (let a = 0; a <= 4.6; a += 0.2) { const r = 3 + a * 2.6, px = -30 + Math.cos(a + 3.6) * r, py = -70 + Math.sin(a + 3.6) * r; a ? c.lineTo(px, py) : c.moveTo(px, py); }
  c.stroke();
  c.strokeStyle = HKC.furS; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -12); c.quadraticCurveTo(-26, -16, -34, -6); c.stroke();
  c.restore();
  c.restore();

  // ---- 배낭 + 키링 ----
  c.save(); c.translate(0, bob + 7);
  const mat = mix(L.pack.color, '#ffffff', 0.35);
  shape(rr(-34, -63, 24, 14, 6), mat, hkShade(mat));
  shape(rr(-33, -52, 22, 36, 8), L.pack.color, hkShade(L.pack.color), [-4, -5]);
  seg(-31, -40, -13, -40, hkShade(L.pack.color), 2.6);
  { const kx = -34, ky = -22, sw2 = Math.sin(ph - 1.3) * 3 + (pose === 'run' ? 3 : 0), cx_ = kx + sw2 - 2, cy_ = ky + 9; seg(kx, ky, cx_, cy_ - 3, line, 2.2); c.beginPath(); c.arc(cx_, cy_, 4.4, 0, 7); outlineFill(c, ac, 2.4); }
  c.restore();

  // ---- 다리 + 등산화(바지색) ----
  const hipY = -10 + bob;
  const legDraw = (hx, fx, fy, back) => {
    const pc = back ? hkShade(L.bottom.color) : L.bottom.color;
    limbS(hx, hipY, fx, fy - 6, pc, 13);
    shape(ell(fx + 3, fy - 5, 10, 6.5), back ? hkShade(L.shoes.color) : L.shoes.color, hkShade(hkShade(L.shoes.color)), [-3, -3]);
    seg(fx - 6, fy - 0.5, fx + 11, fy - 0.5, HKC.cream, 2.4);
  };
  let fA, fB;
  if (legs === 'stand') { fA = [-5, 0]; fB = [9, 0]; }
  else if (legs === 'run') { fA = [-5 + sn * 12, -Math.max(0, Math.cos(ph)) * 8]; fB = [9 - sn * 12, -Math.max(0, -Math.cos(ph)) * 8]; }
  else if (legs === 'sit') { fA = [10, -6]; fB = [24, -6]; }
  else { fA = [-9, -8]; fB = [11, -14]; }
  legDraw(-5, fA[0], fA[1], true);

  // ---- 뒷팔 ----
  c.save(); c.translate(0, bob + 7);
  { const bh = arms === 'run' ? [-12 - sn * 8, -30 - Math.cos(ph) * 3] : arms === 'cheer' || arms === 'up' || arms === 'up2' ? [-14, -64] : [-16, -26]; limbS(-8, -40, bh[0], bh[1], HKC.fur, 10); dot(bh[0], bh[1], 5.2, HKC.fur); c.beginPath(); c.arc(bh[0], bh[1], 5.2, 0, 7); c.strokeStyle = line; c.lineWidth = lw; c.stroke(); }
  c.restore();

  // ---- 몸통(재킷 + 바지 띠) ----
  c.save(); c.translate(0, bob + 7);
  const bodyP = ell(0, -33, 22, 19);
  shape(bodyP, L.top.color, hkShade(L.top.color), [-5, -5], false);
  c.save(); c.beginPath(); bodyP(); c.clip(); c.fillStyle = L.bottom.color; c.fillRect(-30, -22, 60, 30); c.fillStyle = hkShade(L.bottom.color); c.fillRect(-30, -22, 60, 3); c.restore();
  c.beginPath(); bodyP(); c.strokeStyle = line; c.lineWidth = lw; c.stroke();
  seg(8, -52, 8, -24, hkShade(L.top.color), 2.6);
  shape(ell(7, -52, 9, 5), HKC.cream, HKC.creamS, [-1, -2], false);
  seg(-12, -50, 0, -23, hkShade(L.pack.color), 3.4);
  dot(-4, -30, 2.4, ac);
  c.restore();
  legDraw(8, fB[0], fB[1], false);

  // ---- 앞팔 + 도구 ----
  c.save(); c.translate(0, bob + 7);
  let hand;
  if (arms === 'run') hand = [17 + sn * 8, -30 + Math.cos(ph) * 3];
  else if (arms === 'up') hand = [22, -56];
  else if (arms === 'cheer') hand = [22 + Math.sin(t * 9) * 3, -60];
  else if (arms === 'up2') hand = [24, -52 + Math.sin(t * 20) * 2];
  else if (arms === 'wave') hand = [24 + Math.sin(t * 9) * 6, -58];
  else if (arms === 'tired') hand = [18, -22];
  else hand = [29, -28];
  const kind = L.tool.kind;
  if (o.item === 'bowl') {
    limbS(6, -42, hand[0] - 2, -30, HKC.fur, 10); shape(ell(hand[0] - 2, -30, 6.2, 6), HKC.fur, HKC.furS, [-2, -2]);
    shape(() => { c.ellipse(27, -30, 15, 11, 0, 0, Math.PI); c.closePath(); }, '#ffffff', '#e8e2d8'); dot(27, -34, 0.1, '#fff'); c.beginPath(); c.ellipse(27, -34, 13, 4.4, 0, 0, 7); c.fillStyle = '#ffb347'; c.fill();
  } else {
    if (kind !== 'none' && arms !== 'wave') {
      const sd = [Math.sin(stickA), -Math.cos(stickA)], sTop = [hand[0] + sd[0] * 36, hand[1] + sd[1] * 36], sBot = [hand[0] - sd[0] * 34, hand[1] - sd[1] * 34];
      limbS(sBot[0], sBot[1], sTop[0], sTop[1], HKC.wood, 6);
      seg(hand[0] + sd[0] * 8, hand[1] + sd[1] * 8, hand[0] + sd[0] * 20, hand[1] + sd[1] * 20, ac, 6.5);
    }
    limbS(8, -40, hand[0], hand[1], HKC.fur, 11);
    shape(ell(hand[0], hand[1], 6.2, 6), HKC.fur, HKC.furS, [-2, -2]);
  }
  c.restore();

  // ---- 머리 ----
  c.save(); c.translate(3 + headDx, -64 + bob + headDy);
  const ear = (ex, ey, txp, typ, s) => {
    shape(() => { c.moveTo(ex - 9 * s, ey + 8); c.lineTo(txp, typ); c.lineTo(ex + 9 * s, ey + 6); c.closePath(); }, HKC.fur, HKC.furS, [-3, -4]);
    shape(() => { c.moveTo(ex - 4 * s, ey + 6); c.lineTo(txp + 0.5 * s, typ + 9); c.lineTo(ex + 5 * s, ey + 5); c.closePath(); }, '#f2a58e', null, null, false);
    seg(txp, typ, txp - 2 * s, typ - 8, line, lw * 0.9);
  };
  const hs = L.hat.style, hc = L.hat.color, hacc = L.hat.accent || ac;
  const hoodLike = hs === 'hood';
  if (hoodLike) shape(ell(0, 2, 40, 34), hc, hkShade(hc), [-5, -5]);     // 후드 뒤판
  ear(-22, -14, -29, -38, 1); ear(21, -16, 27, -40, -1);
  shape(ell(0, 0, 34, 28), HKC.fur, HKC.furS, [-5, -6]);
  if (f) { shape(ell(-33, 6, 7, 8), HKC.fur, HKC.furS, [-2, -2]); shape(ell(33, 6, 7, 8), HKC.fur, HKC.furS, [-2, -2]); }
  else { shape(poly([[-30, 2], [-43, 10], [-29, 14]]), HKC.fur, HKC.furS, [-2, -2]); shape(poly([[30, 2], [43, 10], [29, 14]]), HKC.fur, HKC.furS, [-2, -2]); }
  shape(ell(6, 11, 17, 12.5), HKC.cream, HKC.creamS, [-2, -3], false);
  for (const q of [-1, 0, 1]) seg(5 + q * 6, -15, 5 + q * 6 + q * 0.8, -9, HKC.stripe, 2.8);
  shape(ell(-17, 9, 8, 5.6), HKC.blush, null, null, false); shape(ell(29, 9, 8, 5.6), HKC.blush, null, null, false);
  const blink = (t % 3.8) > 3.68 && face !== 'cheer' && face !== 'hit';
  const eyeAt = (ex, ey, sg) => {
    c.strokeStyle = PAL.eye; c.lineCap = 'round';
    if (face === 'cheer') { c.lineWidth = lw * 0.85; c.beginPath(); c.arc(ex, ey + 2, 4.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    else if (face === 'hit') { const d = sg < 0 ? 1 : -1; c.lineWidth = lw * 0.9; c.beginPath(); c.moveTo(ex - 4.5 * d, ey - 4.5); c.lineTo(ex + 3 * d, ey); c.lineTo(ex - 4.5 * d, ey + 4.5); c.stroke(); }
    else if (face === 'squeeze' || blink) { c.lineWidth = lw * 0.85; c.beginPath(); c.arc(ex, ey - 1, 4.4, Math.PI * 0.1, Math.PI * 0.9); c.stroke(); }
    else { c.fillStyle = PAL.eye; c.beginPath(); c.ellipse(ex, ey, 3.1, 3.7, 0, 0, 7); c.fill(); dot(ex + 0.9, ey - 1.4, 1.05, '#fff'); if (face === 'tired') { seg(ex - 5, ey - 2.4, ex + 5, ey - 2.4 + (sg > 0 ? 1.4 : -1.4), line, lw * 0.9); } }
  };
  eyeAt(-7, 1, -1); eyeAt(19, 1, 1);
  c.strokeStyle = line; c.lineCap = 'round';
  if (f) {
    c.lineWidth = lw * 0.5; c.beginPath(); c.arc(-7, -5, 5, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); c.beginPath(); c.arc(19, -5, 5, Math.PI * 1.15, Math.PI * 1.85); c.stroke();
    if (face !== 'hit' && face !== 'cheer') { seg(-11.5, -1, -15, -4.2, line, lw * 0.6); seg(23.5, -1, 27, -4.2, line, lw * 0.6); }
  } else { seg(-12, -5.5, -3, -4.5, line, lw * 0.9); seg(14, -4.5, 24, -5.5, line, lw * 0.9); }
  shape(ell(11, 4, 3.6, 2.6), '#5a3320', null, null, false); dot(11.8, 3.2, 0.9, '#fff');
  const mth = face === 'cheer' || face === 'open' ? 'open' : face === 'hit' ? 'ouch' : face === 'tired' ? 'tired' : face === 'squeeze' ? 'flat' : 'smile';
  c.lineWidth = lw * 0.5; c.strokeStyle = line; c.lineCap = 'round';
  const teeth = (yy) => { shape(rr(7.4, yy, 3.4, 4.2, 1), '#fffaf0', null, null, false); shape(rr(11.2, yy, 3.4, 4.2, 1), '#fffaf0', null, null, false); c.lineWidth = lw * 0.3; c.strokeRect(7.4, yy, 3.4, 4.2); c.strokeRect(11.2, yy, 3.4, 4.2); c.lineWidth = lw * 0.5; };
  const omega = (yy, sad) => { c.beginPath(); if (sad) { c.arc(7.6, yy + 2, 3, Math.PI, 0); c.arc(14.4, yy + 2, 3, Math.PI, 0); } else { c.arc(7.6, yy, 3.2, 0.1, Math.PI - 0.1); c.arc(14.4, yy, 3.2, 0.1, Math.PI - 0.1); } c.stroke(); };
  if (mth === 'smile') { omega(8, false); teeth(10.6); }
  else if (mth === 'flat') { omega(9, false); teeth(11.6); }
  else if (mth === 'open') { shape(ell(11, 13, 5.6, 5.4), '#7a2f2a', null, null, false); shape(ell(11, 15.4, 3.4, 2.2), '#f07a7a', null, null, false); teeth(8.6); }
  else if (mth === 'ouch') { shape(ell(11, 13, 4.6, 3.8), '#7a2f2a', null, null, false); c.beginPath(); c.ellipse(11, 13, 4.6, 3.8, 0, 0, 7); c.stroke(); teeth(8.6); }
  else { omega(12, true); teeth(8.8); }
  if (face === 'tired' || hit) { const dxs = 39, dyy = -14 + Math.sin(t * 5) * 2; c.fillStyle = '#8fd8ff'; c.beginPath(); c.moveTo(dxs, dyy - 9); c.quadraticCurveTo(dxs + 8, dyy + 2, dxs, dyy + 7); c.quadraticCurveTo(dxs - 8, dyy + 2, dxs, dyy - 9); c.fill(); c.lineWidth = lw * 0.5; c.strokeStyle = line; c.stroke(); }

  // ---- 모자 (스타일 7종) ----
  c.save(); c.translate(0, -8);
  const dome = (w, h0, top) => () => { c.moveTo(-w, h0); c.bezierCurveTo(-w - 4, top, w + 4, top, w + 1, h0); c.closePath(); };
  const brim = (rx, ry, cy2) => { c.save(); c.translate(3, cy2); c.rotate(-0.07); shape(ell(0, 0, rx, ry), hc, hkShade(hc), [-3, -3]); c.restore(); };
  const band = (w, h0, top, col, y0, h) => { c.save(); c.beginPath(); dome(w, h0, top)(); c.clip(); c.fillStyle = col; c.fillRect(-60, y0, 120, h); c.restore(); c.beginPath(); dome(w, h0, top)(); c.strokeStyle = line; c.lineWidth = lw; c.stroke(); };
  if (hs === 'bucket') { shape(dome(22, -15, -48), hc, hkShade(hc), [-5, -6], false); band(22, -15, -48, hacc, -29, 9); brim(40, 10, -14); }
  else if (hs === 'beanie') { shape(dome(26, -14, -60), hc, hkShade(hc), [-5, -6], false); c.save(); c.beginPath(); dome(26, -14, -60)(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 2.4; for (const q of [-14, 0, 14]) { c.beginPath(); c.moveTo(q, -50); c.lineTo(q * 1.2, -20); c.stroke(); } c.restore(); c.beginPath(); dome(26, -14, -60)(); c.strokeStyle = line; c.lineWidth = lw; c.stroke(); shape(rr(-30, -26, 66, 14, 7), hacc, hkShade(hacc), [-2, -2]); pom(c, 2, -57, 9, hacc); }
  else if (hs === 'flower') { c.beginPath(); c.ellipse(1, -17, 28, 11, 0, Math.PI * 1.02, Math.PI * 1.98); seg(-27, -17, -27, -17, line, 1); c.lineWidth = 12 + lw; c.strokeStyle = line; c.lineCap = 'round'; c.stroke(); c.lineWidth = 8; c.strokeStyle = hc; c.stroke(); blossom(c, -20, -29, 9, hacc, '#ffe27a'); blossom(c, 5, -38, 6, '#fff', '#ffd1dc'); blossom(c, 24, -27, 7, hacc, '#fff3a0'); }
  else if (hs === 'straw') { brim(48, 12, -15); shape(dome(21, -17, -46), hc, hkShade(hc), [-5, -6], false); band(21, -17, -46, hacc, -28, 8); shape(poly([[20, -26], [36, -22], [34 + Math.sin(ph) * 2, -9], [27, -10]]), hacc, hkShade(hacc), [-2, -2]); }
  else if (hs === 'earflap') { shape(dome(26, -14, -56), hc, hkShade(hc), [-5, -6]); for (const sg of [-1, 1]) { shape(rr(sg * 30 - 8 + 2, -22, 16, 38, 8), hc, hkShade(hc), [-2, -2]); seg(sg * 30 + 2, 16, sg * 30 + 2, 24, hacc, 3); dot(sg * 30 + 2, 26, 3.4, hacc); } shape(rr(-30, -26, 66, 12, 6), mix(hc, '#9db4d8', 0.35), null, null); pom(c, 2, -58, 8.5, hacc); }
  else if (hs === 'hood') { shape(dome(26, -14, -58), hc, hkShade(hc), [-5, -6]); c.beginPath(); c.ellipse(3, 0, 32, 29, 0, Math.PI * 1.04, Math.PI * 1.96); c.lineWidth = 7 + lw; c.strokeStyle = line; c.stroke(); c.lineWidth = 7; c.strokeStyle = hacc; c.stroke(); pom(c, 2, -57, 6, hacc); }
  else { shape(dome(24, -15, -52), hc, hkShade(hc), [-5, -6], false); band(24, -15, -52, hacc, -28, 9); brim(37, 8.5, -15); }
  // 남=배지+삐죽 털, 여=큰 리본
  if (f) { c.save(); c.translate(-20, -33); c.rotate(-0.4 + Math.sin(ph - 1) * (pose === 'run' ? 0.12 : 0.03));
    shape(poly([[0, 0], [-19, -11], [-19, 11]]), '#ff4f8b', '#d93674', [-2, -2]); shape(poly([[0, 0], [19, -11], [19, 11]]), '#ff4f8b', '#d93674', [-2, -2]); shape(ell(0, 0, 5.4, 5.8), '#ff8fb5', '#e8588c', [-1.5, -1.5]); c.restore(); }
  else { c.beginPath(); c.moveTo(1, hs === 'beanie' || hs === 'hood' || hs === 'earflap' ? -58 : -48); c.quadraticCurveTo(-3, -62, 5, -66); c.quadraticCurveTo(7, -58, 11, -54); c.strokeStyle = line; c.lineWidth = lw * 1.1; c.stroke(); }
  c.restore();
  if (hit) for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1, px = Math.cos(a) * 26, py = -68 + Math.sin(a) * 5; c.save(); c.translate(px, py); c.rotate(t * 3 + i); shape(() => { for (let k = 0; k < 8; k++) { const aa = k * Math.PI / 4, r = k % 2 ? 2.8 : 6.5; k ? c.lineTo(Math.cos(aa) * r, Math.sin(aa) * r) : c.moveTo(Math.cos(aa) * r, Math.sin(aa) * r); } c.closePath(); }, '#ffd83c', '#f0b020', [-1, -1]); c.restore(); }
  c.restore();
  c.restore();
}

/* 10절 계약: h = 화면상 키(px, 모자 포함). equip = 6칸 아이템 id. 구 인자(set/look/item/alpha/shadow/vz/land/flip/sy)도 받는다. */
var HERO_H = 118;
function heroLookFromEquip(eq, gender) {
  if (!eq) return null; const IT = (typeof ITEMS !== 'undefined' && ITEMS) ? ITEMS : null, get = id => (IT && id && IT[id]) || null, out = {};
  const hat = get(eq.hat), top = get(eq.top), bot = get(eq.bottom), sh = get(eq.shoes), pk = get(eq.pack), tl = get(eq.tool);
  if (hat) out.hat = { style: hat.style || hat.hatStyle, color: hat.color, accent: hat.accent }; if (top) out.top = { color: top.color }; if (bot) out.bottom = { color: bot.color };
  if (sh) out.shoes = { color: sh.color }; if (pk) out.pack = { color: pk.color }; if (tl) out.tool = { kind: tl.kind || 'pole' };
  for (const k in out) for (const q in out[k]) if (out[k][q] === undefined) delete out[k][q];
  return out;
}
function drawHero(c, o) {
  o = o || {}; const g = o.gender || 'm', look = o.look || heroLookFromEquip(o.equip, g);
  heroRender(c, o.x || 0, o.y || 0, (o.h || HERO_H) / HERO_H, Object.assign({}, o, { gender: g, look, flip: o.facing === -1 || o.flip }));
}

/* 보리: 흰 강아지(2등신). 오른쪽을 본다. (0,0)=발바닥, h = 키(px) */
function drawPet(c, o) {
  o = o || {}; const t = o.t || 0, pose = o.pose || 'idle', S = (o.h || 60) / 60, lw = clamp(4.2 / Math.sqrt(Math.max(S, 0.4)), 2.6, 6), line = PAL.line;
  const W0 = '#ffffff', W1 = '#e6e0d8', EAR = '#e8b77a', EARS = '#c9935a', SC = '#ff7a6b', SCS = '#d94f45';
  const sh = (pf, base, shade, off, stroke) => { c.beginPath(); pf(); c.fillStyle = shade || base; c.fill(); if (shade) { c.save(); c.beginPath(); pf(); c.clip(); c.translate(off ? off[0] : -3, off ? off[1] : -4); c.beginPath(); pf(); c.fillStyle = base; c.fill(); c.restore(); } if (stroke !== false) { c.beginPath(); pf(); c.strokeStyle = line; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); } };
  const el = (x, y, rx, ry, r) => () => c.ellipse(x, y, rx, ry, r || 0, 0, 7);
  let hop = 0, wag = Math.sin(t * 3) * 0.2, sq = 1, legOff = 0; if (pose === 'wag') wag = Math.sin(t * 16) * 0.5; if (pose === 'hop') { hop = Math.abs(Math.sin(t * 6)) * 14; wag = Math.sin(t * 16) * 0.5; } if (pose === 'sit') { sq = 0.92; legOff = 5; }
  c.save(); c.translate(o.x || 0, o.y || 0); c.scale(S * (o.facing === -1 ? -1 : 1), S);
  c.fillStyle = PAL.soft; c.beginPath(); c.ellipse(4, 2, 20 * (1 - hop / 60), 4, 0, 0, 7); c.fill();
  c.translate(0, -hop); c.scale(1, sq); c.lineCap = 'round';
  // 꼬리
  c.save(); c.translate(-17, -20); c.rotate(-0.9 + wag); sh(el(0, -9, 5, 11), EAR, EARS, [-2, -2]); c.restore();
  // 다리
  for (const [lx, bk] of [[-8, 1], [9, 0]]) sh(() => c.roundRect(lx - 4.5, -10 + legOff * 0.3, 9, 11 - legOff * 0.3, 4.5), bk ? W1 : W0, bk ? '#d6cec2' : W1, [-2, -2]);
  // 몸
  sh(el(0, -20 + legOff * 0.4, 20, 14), W0, W1, [-4, -5]);
  // 스카프
  sh(() => c.roundRect(10, -33, 12, 9, 4), SC, SCS, [-2, -2]); sh(() => { c.moveTo(13, -26); c.lineTo(20, -26); c.lineTo(18, -14 + Math.sin(t * 5) * 1.2); c.closePath(); }, SC, SCS, [-1.5, -1.5]);
  // 머리
  c.save(); c.translate(14, -34 + legOff * 0.3 + (pose === 'idle' ? Math.sin(t * 2.4) * 0.8 : 0));
  sh(el(-9, -2, 6.5, 12, 0.35), EAR, EARS, [-2, -2]);              // 뒤 귀(처진 귀)
  sh(el(0, 0, 19, 16), W0, W1, [-4, -4]);
  sh(el(11, -3, 10, 6.5, 0.15), EAR, EARS, [-2, -2]);              // 앞 귀
  sh(el(8, 5, 9, 7), W0, W1, [-2, -2], false);
  c.fillStyle = PAL.eye; c.beginPath(); c.ellipse(4, -2, 2.2, 2.8, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(4.7, -3.2, 0.9, 0, 7); c.fill();
  c.beginPath(); c.ellipse(15, 2, 3.4, 2.6, 0, 0, 7); c.fillStyle = '#4a2c1a'; c.fill();
  c.strokeStyle = line; c.lineWidth = lw * 0.5; c.beginPath(); c.arc(13, 5, 3, 0.2, Math.PI - 0.2); c.stroke();
  c.fillStyle = '#ffb3b8'; c.beginPath(); c.ellipse(0, 6, 4.4, 3, 0, 0, 7); c.fill();
  if (pose === 'wag' || pose === 'hop') { c.fillStyle = '#ff8a8a'; c.beginPath(); c.ellipse(14, 9.5, 2.4, 3.2, 0, 0, 7); c.fill(); }
  c.restore();
  c.restore();
}
