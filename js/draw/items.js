'use strict';
/* 아이템 아이콘 39종 (SCREENS 0-8). 100×100 상자 안에 그리고 size 로 줄인다.
   규칙: 외곽선 #4A2C1A(60px 이상 4px, 그 미만 3px · 화면 두께 고정), 평면 채색 + 오른쪽 아래 그림자 1단 + 왼쪽 위 하이라이트, 작은 얼굴(눈 점 2 + 볼 + 웃는 입).
   ItemIcon(c, id, x, y, size[, o]) — (x, y) 는 아이콘 '가운데'. o = { alpha, mono(실루엣) }.
   모양은 ITEMS[id].look.style 이 정한다. 색은 look.color / look.color2 (null 이면 look.iconColor / iconColor2). */
const ICON_INK = '#4A2C1A', ICON_HI = '#FFFFFF73', ICON_CHEEK = '#FF829699';
const iconShade = col => mix(col, ICON_INK, 0.22);

/* 그리기 도구 묶음: 100×100 좌표계에서 쓴다. 호출한 쪽이 c.save()/translate/scale 을 이미 해 둔다. */
function iconTools(c, size) {
  const k = size / 100, lw = (size >= 60 ? 4 : 3) / k;
  c.lineJoin = 'round'; c.lineCap = 'round';
  /* 도형 1개: 그림자색 전체 → 기본색을 왼쪽 위로 (-4,-5) 밀어 덮기(오른쪽 아래 초승달 그림자) → 외곽선 */
  const sh = (path, base, shadeC, off) => {
    c.beginPath(); path(); c.fillStyle = shadeC || iconShade(base); c.fill();
    c.save(); c.beginPath(); path(); c.clip(); const q = off || [-4, -5]; c.translate(q[0], q[1]); c.beginPath(); path(); c.fillStyle = base; c.fill(); c.restore();
    c.beginPath(); path(); c.strokeStyle = ICON_INK; c.lineWidth = lw; c.stroke();
  };
  const flat = (path, base) => { c.beginPath(); path(); c.fillStyle = base; c.fill(); c.strokeStyle = ICON_INK; c.lineWidth = lw; c.stroke(); };   // 그림자 없는 작은 부품
  const inner = (path, col_) => { c.beginPath(); path(); c.fillStyle = col_; c.fill(); c.strokeStyle = ICON_INK; c.lineWidth = lw * 0.6; c.stroke(); };   // 몸 안쪽 선 = 외곽선의 60%
  const line = (x1, y1, x2, y2, w, colr) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = colr || ICON_INK; c.lineWidth = w || lw * 0.6; c.stroke(); };
  const ell = (cx_, cy_, rx, ry, rot) => () => c.ellipse(cx_, cy_, rx, ry, rot || 0, 0, 7);
  const rr = (x_, y_, w, h, r) => () => c.roundRect(x_, y_, w, h, r);
  const poly = pts => () => { c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); };
  const hi = (cx_, cy_, w) => { c.beginPath(); c.ellipse(cx_, cy_, w * 0.35, w * 0.09, -0.35, 0, 7); c.fillStyle = ICON_HI; c.fill(); };   // 흰 타원(폭 35%·높이 18%·−20°)
  /* 작은 얼굴: fw = 얼굴을 얹는 몸 폭. 눈 간격 = 폭 22%, 눈 폭 7%(최소 크기 보장) */
  const face = (fx, fy, fw) => {
    const ex = fw * 0.11, rx = Math.max(2.1, fw * 0.035), ry = rx * 1.3;
    c.fillStyle = ICON_INK; c.beginPath(); c.ellipse(fx - ex, fy, rx, ry, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(fx + ex, fy, rx, ry, 0, 0, 7); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(fx - ex + rx * 0.3, fy - ry * 0.35, rx * 0.32, 0, 7); c.fill(); c.beginPath(); c.arc(fx + ex + rx * 0.3, fy - ry * 0.35, rx * 0.32, 0, 7); c.fill();
    c.fillStyle = ICON_CHEEK; c.beginPath(); c.ellipse(fx - ex * 1.9, fy + ry * 1.5, rx * 1.15, rx * 0.8, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(fx + ex * 1.9, fy + ry * 1.5, rx * 1.15, rx * 0.8, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(fx, fy + ry * 0.9, rx * 1.1, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = ICON_INK; c.lineWidth = Math.max(1.6, lw * 0.45); c.stroke();
  };
  return { c, sh, flat, inner, line, ell, rr, poly, hi, face, lw, shade: iconShade };
}

function ItemIcon(c, id, x, y, size, o) {
  const it = ITEMS[id]; if (!it) return;
  o = o || {}; const lk = it.look;
  c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 100, size / 100);
  if (o.alpha !== undefined) c.globalAlpha = o.alpha;
  const T = iconTools(c, size); T.col = lk.color || lk.iconColor; T.col2 = lk.color2 || lk.iconColor2 || '#FFFFFF'; T.lk = lk;
  ICON_DRAW[it.slot + '.' + lk.style](T);
  c.restore();
}

/* ===== 모양별 그림 (T = 도구 묶음). 각 함수는 100×100 에 그린다. ===== */
const ICON_DRAW = {};

/* --- 모자 --- */
ICON_DRAW['hat.cap'] = T => { const { c, sh, flat, inner, ell, hi, face, col, col2 } = T;
  sh(ell(68, 70, 26, 8), col2 === '#FFFFFF' ? T.shade(col) : col2);                                        // 챙(앞)
  sh(() => { c.ellipse(46, 66, 34, 36, 0, Math.PI, 2 * Math.PI); c.closePath(); }, col);                       // 머리통
  inner(ell(46, 30, 4.5, 4.5), col2 === '#FFFFFF' ? '#FFFFFF' : col2);                                     // 단추
  hi(34, 44, 40); face(46, 60, 46); };
ICON_DRAW['hat.flower'] = T => { const { c, sh, flat, inner, ell, hi, face, col, col2 } = T;
  sh(ell(66, 72, 26, 8), T.shade(col));
  sh(() => { c.ellipse(46, 68, 34, 34, 0, Math.PI, 2 * Math.PI); c.closePath(); }, col);
  for (const [fx, fy, r] of [[34, 36, 8], [52, 31, 9], [66, 42, 7]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; flat(ell(fx + Math.cos(a) * r * 0.8, fy + Math.sin(a) * r * 0.8, r * 0.6, r * 0.6), col2); } flat(ell(fx, fy, r * 0.45, r * 0.45), '#FFE27A'); }
  hi(30, 52, 36); face(46, 62, 46); };
ICON_DRAW['hat.straw'] = T => { const { c, sh, inner, ell, hi, face, col, col2 } = T;
  sh(ell(50, 70, 46, 14), col);                                                                           // 넓은 챙
  sh(() => { c.ellipse(50, 66, 26, 32, 0, Math.PI, 2 * Math.PI); c.closePath(); }, col);                      // 머리통
  inner(() => { c.moveTo(25, 60); c.quadraticCurveTo(50, 70, 75, 60); c.lineTo(75, 52); c.quadraticCurveTo(50, 62, 25, 52); c.closePath(); }, col2);   // 띠
  hi(38, 44, 30); face(50, 77, 40); };
ICON_DRAW['hat.bucket'] = T => { const { c, sh, inner, ell, line, hi, face, col, col2 } = T;
  sh(ell(50, 72, 42, 11), col);
  sh(() => { c.moveTo(24, 72); c.lineTo(30, 38); c.quadraticCurveTo(50, 30, 70, 38); c.lineTo(76, 72); c.closePath(); }, col);
  inner(() => { c.moveTo(26, 62); c.lineTo(74, 62); c.lineTo(75, 70); c.lineTo(25, 70); c.closePath(); }, col2);
  for (const [x1, dx] of [[40, -6], [50, 0], [60, 6]]) { c.beginPath(); c.moveTo(x1, 36); c.quadraticCurveTo(x1 + dx, 20, x1 + dx * 1.6, 10); c.strokeStyle = ICON_INK; c.lineWidth = T.lw * 2.2; c.stroke(); c.strokeStyle = col2; c.lineWidth = T.lw * 1.1; c.stroke(); }   // 억새 이삭
  hi(38, 46, 26); face(50, 54, 40); };
ICON_DRAW['hat.beanie'] = T => { const { c, sh, flat, inner, ell, line, hi, face, col, col2 } = T;
  sh(() => { c.ellipse(50, 70, 32, 40, 0, Math.PI, 2 * Math.PI); c.closePath(); }, col);
  sh(rr_(c, 16, 62, 68, 18, 9), mix(col, '#FFFFFF', 0.3));                                                   // 접은 단
  for (const x_ of [28, 38, 48, 58, 68]) line(x_, 64, x_, 78, T.lw * 0.45);
  sh(ell(50, 24, 10, 10), col2); hi(46, 21, 14);                                                         // 방울
  hi(34, 44, 34); face(50, 52, 44); };
ICON_DRAW['hat.hood'] = T => { const { c, sh, flat, inner, ell, hi, face, col, col2, lk } = T;
  if (lk.deco === 'ears') { sh(ell(24, 30, 12, 12), col); inner(ell(25, 31, 6, 6), col2); sh(ell(76, 30, 12, 12), col); inner(ell(75, 31, 6, 6), col2); }
  sh(ell(50, 58, 38, 34), col);
  sh(ell(50, 62, 25, 22), col2 === '#FFFFFF' ? '#FFFFFF' : col2, mix(col2, '#4A2C1A', 0.12));                // 얼굴 둘레 안감
  if (lk.deco === 'blossom') { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; flat(ell(72 + Math.cos(a) * 6, 26 + Math.sin(a) * 6, 5, 5), '#FF6F9C'); } flat(ell(72, 26, 3.5, 3.5), '#FFE27A'); }
  hi(30, 42, 30); face(50, 64, 34); };
const rr_ = (c, x, y, w, h, r) => () => c.roundRect(x, y, w, h, r);

/* --- 상의 --- */
const shirtPath = (c, o) => () => { const sl = o.sleeve || 54;
  c.moveTo(36, 22); c.lineTo(o.sx || 12, 36); c.lineTo(o.sx2 || 20, sl); c.lineTo(31, sl - 7); c.lineTo(31, 82); c.quadraticCurveTo(50, 86, 69, 82); c.lineTo(69, sl - 7); c.lineTo(80 - (o.sx2 ? o.sx2 - 20 : 0), sl); c.lineTo(88 - (o.sx ? o.sx - 12 : 0), 36); c.lineTo(64, 22); c.quadraticCurveTo(50, 36, 36, 22); c.closePath(); };
ICON_DRAW['top.tee'] = T => { const { c, sh, inner, hi, face, col, col2 } = T;
  sh(shirtPath(c, {}), col); inner(() => { c.moveTo(36, 22); c.quadraticCurveTo(50, 36, 64, 22); c.lineTo(62, 26); c.quadraticCurveTo(50, 40, 38, 26); c.closePath(); }, col2);
  hi(36, 34, 36); face(50, 62, 36); };
ICON_DRAW['top.vest'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(shirtPath(c, { sleeve: 50 }), col2);                                                                 // 속 셔츠(크림)
  sh(() => { c.moveTo(34, 22); c.lineTo(31, 82); c.quadraticCurveTo(50, 86, 69, 82); c.lineTo(66, 22); c.lineTo(56, 22); c.lineTo(50, 40); c.lineTo(44, 22); c.closePath(); }, col);   // 조끼
  line(50, 40, 50, 84, T.lw * 0.5);
  inner(rr_(c, 35, 66, 11, 10, 3), col); hi(38, 34, 22); face(60, 62, 22); };
ICON_DRAW['top.jacket'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(shirtPath(c, { sleeve: 72, sx: 10, sx2: 14 }), col);
  inner(rr_(c, 12, 62, 12, 6, 3), col2); inner(rr_(c, 76, 62, 12, 6, 3), col2);                                // 소매 줄무늬
  line(50, 34, 50, 83, T.lw * 0.6); inner(() => { c.moveTo(38, 23); c.lineTo(50, 36); c.lineTo(62, 23); c.lineTo(58, 21); c.lineTo(50, 28); c.lineTo(42, 21); c.closePath(); }, col2);
  hi(34, 34, 34); face(38 + 24, 58, 28); };
ICON_DRAW['top.raincoat'] = T => { const { c, sh, flat, inner, ell, line, hi, face, col, col2 } = T;
  sh(ell(50, 24, 22, 14), col2);                                                                          // 뒤쪽 모자
  sh(shirtPath(c, { sleeve: 74, sx: 10, sx2: 14 }), col);
  line(50, 34, 50, 84, T.lw * 0.6); for (const y_ of [48, 62, 76]) flat(ell(56, y_, 2.6, 2.6), col2);
  inner(() => { c.moveTo(36, 22); c.quadraticCurveTo(50, 36, 64, 22); c.lineTo(60, 20); c.quadraticCurveTo(50, 30, 40, 20); c.closePath(); }, col2);
  hi(34, 36, 34); face(40, 62, 24); };
ICON_DRAW['top.knit'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(shirtPath(c, { sleeve: 70, sx: 10, sx2: 14 }), col);
  inner(rr_(c, 31, 74, 38, 10, 4), col2);                                                                 // 밑단 고무뜨기
  for (let i = 0; i < 4; i++) { const x_ = 33 + i * 10; c.beginPath(); c.moveTo(x_, 44); c.lineTo(x_ + 5, 52); c.lineTo(x_ + 10, 44); c.strokeStyle = col2; c.lineWidth = T.lw * 0.8; c.stroke(); }
  inner(() => { c.moveTo(38, 22); c.quadraticCurveTo(50, 32, 62, 22); c.lineTo(62, 28); c.quadraticCurveTo(50, 38, 38, 28); c.closePath(); }, col2);
  hi(34, 34, 34); face(50, 63, 30); };
ICON_DRAW['top.padded'] = T => { const { c, sh, inner, line, ell, hi, face, col, col2 } = T;
  sh(shirtPath(c, { sleeve: 72, sx: 8, sx2: 12 }), col);
  c.save(); c.beginPath(); shirtPath(c, { sleeve: 72, sx: 8, sx2: 12 })(); c.clip(); for (const y_ of [46, 62, 78]) { c.beginPath(); c.moveTo(0, y_); c.quadraticCurveTo(50, y_ + 5, 100, y_); c.strokeStyle = ICON_INK; c.lineWidth = T.lw * 0.5; c.stroke(); } c.restore();
  inner(rr_(c, 30, 20, 40, 12, 6), col2); sh(rr_(c, 56, 28, 10, 22, 4), col2);                              // 목도리
  hi(34, 40, 34); face(44, 66, 28); };
ICON_DRAW['top.lifevest'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(shirtPath(c, { sleeve: 46 }), '#FFFFFF');
  sh(() => { c.moveTo(34, 22); c.lineTo(31, 82); c.quadraticCurveTo(50, 86, 69, 82); c.lineTo(66, 22); c.lineTo(56, 22); c.lineTo(50, 38); c.lineTo(44, 22); c.closePath(); }, col);
  inner(rr_(c, 31, 62, 38, 8, 3), col2); line(50, 38, 50, 84, T.lw * 0.5);
  hi(38, 34, 24); face(50, 52, 24); };

/* --- 하의 --- */
const pantsPath = (c, len, wide) => () => { const w = wide || 0; c.moveTo(28 - w, 34); c.lineTo(72 + w, 34); c.lineTo(75 + w, len); c.lineTo(54, len); c.lineTo(50, 56); c.lineTo(46, len); c.lineTo(25 - w, len); c.closePath(); };
ICON_DRAW['bottom.overalls'] = T => { const { c, sh, inner, line, flat, ell, hi, face, col, col2 } = T;
  sh(pantsPath(c, 84), col);
  line(39, 30, 37, 12, T.lw * 1.3, ICON_INK); line(61, 30, 63, 12, T.lw * 1.3, ICON_INK); line(39, 30, 37, 12, T.lw * 0.6, col2); line(61, 30, 63, 12, T.lw * 0.6, col2);   // 멜빵
  sh(rr_(c, 36, 24, 28, 22, 6), col); flat(ell(42, 31, 2.4, 2.4), col2); flat(ell(58, 31, 2.4, 2.4), col2);                  // 가슴판 + 단추
  hi(34, 40, 28); face(50, 42, 24); };
ICON_DRAW['bottom.pants'] = T => { const { c, sh, inner, flat, ell, hi, face, col, col2, lk } = T;
  sh(pantsPath(c, 86), col); inner(rr_(c, 28, 34, 44, 7, 3), col2);                                         // 허리띠
  if (lk.deco === 'knee') { inner(rr_(c, 28, 62, 17, 11, 5), col2); inner(rr_(c, 55, 62, 17, 11, 5), col2); }
  if (lk.deco === 'blossom') { for (const [fx, fy] of [[34, 72], [66, 76], [38, 52]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; flat(ell(fx + Math.cos(a) * 3.4, fy + Math.sin(a) * 3.4, 2.4, 2.4), col2); } flat(ell(fx, fy, 1.8, 1.8), '#FFE27A'); } }
  hi(34, 44, 26); face(50, 52, 28); };
ICON_DRAW['bottom.shorts'] = T => { const { c, sh, inner, hi, face, col, col2 } = T;
  sh(pantsPath(c, 68, 4), col); inner(rr_(c, 24, 34, 52, 7, 3), col2);
  c.beginPath(); c.moveTo(28, 62); c.lineTo(46, 62); c.moveTo(54, 62); c.lineTo(72, 62); c.strokeStyle = col2; c.lineWidth = T.lw * 0.9; c.stroke();
  hi(34, 44, 28); face(50, 52, 30); };
ICON_DRAW['bottom.fleece'] = T => { const { c, sh, flat, inner, ell, hi, face, col, col2 } = T;
  sh(pantsPath(c, 76), col); inner(rr_(c, 28, 34, 44, 7, 3), col2);
  for (let i = 0; i < 4; i++) { flat(ell(27 + i * 6.5, 80, 5, 5), col2); flat(ell(55 + i * 6.5, 80, 5, 5), col2); }   // 털 단
  hi(34, 44, 26); face(50, 52, 28); };

/* --- 신발 (옆모습, 오른쪽을 본다) --- */
const bootBody = (c, top) => () => { c.moveTo(18, 74); c.lineTo(24, top); c.quadraticCurveTo(26, top - 4, 34, top - 4); c.lineTo(52, top - 4); c.lineTo(55, 52); c.quadraticCurveTo(62, 60, 78, 62); c.quadraticCurveTo(92, 64, 92, 74); c.closePath(); };
ICON_DRAW['shoes.sneaker'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(bootBody(c, 38), col); sh(rr_(c, 14, 72, 80, 12, 6), col2 === '#FFFFFF' ? '#FFFFFF' : col2);
  for (const y_ of [44, 51]) line(36, y_, 48, y_ - 1, T.lw * 0.6, '#FFFFFF');
  hi(32, 50, 24); face(66, 70, 30); };
ICON_DRAW['shoes.boot'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(bootBody(c, 22), col); sh(rr_(c, 14, 72, 80, 13, 6), '#6B3D22');
  inner(rr_(c, 22, 18, 32, 8, 4), col2); for (const y_ of [32, 40, 48]) line(36, y_, 50, y_, T.lw * 0.7, col2);
  for (const x_ of [24, 38, 52, 66, 80]) line(x_, 76, x_ + 3, 84, T.lw * 0.5, '#FFFFFF');
  hi(30, 40, 20); face(68, 70, 28); };
ICON_DRAW['shoes.tall'] = T => { const { c, sh, inner, line, hi, face, col, col2 } = T;
  sh(() => { c.moveTo(24, 74); c.lineTo(26, 14); c.lineTo(54, 14); c.lineTo(56, 56); c.quadraticCurveTo(64, 62, 80, 63); c.quadraticCurveTo(92, 65, 92, 75); c.closePath(); }, col);
  sh(rr_(c, 18, 74, 76, 11, 5), col2); inner(rr_(c, 25, 12, 30, 7, 3), col2);
  hi(32, 30, 20); face(62, 72, 28); };
ICON_DRAW['shoes.spikeboot'] = T => { const { c, sh, flat, inner, line, hi, face, col, col2 } = T;
  for (const x_ of [24, 40, 56, 72, 86]) flat(() => { c.moveTo(x_ - 5, 84); c.lineTo(x_ + 5, 84); c.lineTo(x_, 94); c.closePath(); }, col2);   // 아이젠 발톱
  sh(bootBody(c, 26), col); sh(rr_(c, 14, 72, 80, 13, 6), col2);
  inner(rr_(c, 22, 22, 32, 8, 4), col2); for (const y_ of [36, 44]) line(36, y_, 50, y_, T.lw * 0.7, col2);
  hi(30, 42, 20); face(68, 68, 28); };
ICON_DRAW['shoes.skate'] = T => { const { c, sh, flat, inner, line, hi, face, col, col2 } = T;
  sh(bootBody(c, 22), col); inner(rr_(c, 22, 18, 32, 8, 4), col2);
  flat(rr_(c, 28, 74, 6, 10, 2), '#9D98B2'); flat(rr_(c, 70, 74, 6, 10, 2), '#9D98B2');
  sh(() => { c.moveTo(12, 86); c.lineTo(86, 86); c.quadraticCurveTo(96, 86, 94, 78); c.lineTo(92, 80); c.lineTo(14, 80); c.closePath(); }, '#E4E1EC');   // 날
  for (const y_ of [34, 42]) line(36, y_, 50, y_, T.lw * 0.7, col2);
  hi(30, 42, 20); face(68, 66, 26); };
ICON_DRAW['shoes.sprout'] = T => { const { c, sh, flat, inner, line, hi, face, col, col2 } = T;
  sh(bootBody(c, 28), col); sh(rr_(c, 14, 72, 80, 13, 6), '#6B3D22'); inner(rr_(c, 22, 24, 32, 8, 4), col2);
  line(38, 24, 38, 10, T.lw * 0.9, ICON_INK); flat(() => { c.moveTo(38, 14); c.quadraticCurveTo(26, 6, 22, 16); c.quadraticCurveTo(32, 22, 38, 14); }, '#78C97A'); flat(() => { c.moveTo(38, 14); c.quadraticCurveTo(50, 4, 56, 14); c.quadraticCurveTo(46, 22, 38, 14); }, '#A8E3A0');   // 새싹
  hi(30, 44, 20); face(68, 68, 28); };

/* --- 배낭 (앞모습) --- */
const packBody = (T, withFlap) => { const { c, sh, flat, inner, line, ell, hi, col, col2 } = T;
  sh(rr_(c, 22, 20, 56, 64, 18), col);                                                                    // 몸통
  sh(() => { c.moveTo(22, 40); c.lineTo(22, 38); c.quadraticCurveTo(22, 20, 40, 20); c.lineTo(60, 20); c.quadraticCurveTo(78, 20, 78, 38); c.lineTo(78, 40); c.quadraticCurveTo(50, 50, 22, 40); c.closePath(); }, mix(col, '#FFFFFF', 0.18));   // 덮개
  flat(ell(50, 36, 3.4, 3.4), col2);                                                                       // 버클
  inner(rr_(c, 31, 56, 38, 24, 9), mix(col, '#4A2C1A', 0.1));                                              // 앞주머니
  return true; };
ICON_DRAW['pack.pack'] = T => { packBody(T); T.hi(34, 30, 30); T.face(50, 66, 34); };
ICON_DRAW['pack.flask'] = T => { const { c, sh, flat, inner, line, hi, face, col, col2 } = T;
  sh(rr_(c, 76, 40, 16, 42, 7), col2); flat(rr_(c, 78, 34, 12, 8, 3), '#E8505B'); line(80, 52, 80, 74, T.lw * 0.5, '#FFFFFF');   // 보온병
  packBody(T); hi(34, 30, 30); face(50, 66, 34); };
ICON_DRAW['pack.lunch'] = T => { const { c, sh, flat, inner, line, hi, face, col, col2 } = T;
  packBody(T); sh(rr_(c, 28, 80, 44, 16, 5), col2); line(28, 88, 72, 88, T.lw * 0.5); flat(rr_(c, 44, 78, 12, 5, 2), col);   // 도시락 통
  hi(34, 30, 30); face(50, 64, 34); };
ICON_DRAW['pack.picnic'] = T => { const { c, sh, flat, inner, ell, hi, face, col, col2 } = T;
  packBody(T);
  for (const [fx, fy] of [[34, 28], [66, 26]]) { for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 - 1.57; flat(ell(fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 3.6, 3.6), col2); } flat(ell(fx, fy, 2.8, 2.8), '#FFE27A'); }   // 꽃 장식
  hi(34, 30, 30); face(50, 66, 34); };
ICON_DRAW['pack.lantern'] = T => { const { c, sh, flat, inner, line, ell, hi, face, col, col2 } = T;
  c.beginPath(); c.arc(84, 54, 14, 0, 7); c.fillStyle = '#FFF6C866'; c.fill();                                // 반딧불 빛
  line(78, 40, 84, 44, T.lw * 0.6); sh(rr_(c, 76, 44, 16, 20, 6), col2, '#E0B040');
  for (const [px, py] of [[88, 30], [66, 12], [96, 70]]) { flat(ell(px, py, 3.6, 3.6), '#FFF6C8'); }
  packBody(T); hi(34, 30, 30); face(50, 66, 34); };
ICON_DRAW['pack.wing'] = T => { const { c, sh, flat, inner, line, hi, face, col, col2 } = T;
  for (const s of [-1, 1]) { const X = x => 50 + s * x; sh(() => { c.moveTo(X(26), 30); c.quadraticCurveTo(X(52), 4, X(46), 56); c.quadraticCurveTo(X(40), 74, X(26), 66); c.closePath(); }, col2);
    c.beginPath(); c.moveTo(X(30), 40); c.quadraticCurveTo(X(40), 38, X(44), 28); c.moveTo(X(30), 52); c.quadraticCurveTo(X(40), 50, X(46), 40); c.strokeStyle = ICON_INK; c.lineWidth = T.lw * 0.5; c.stroke(); }
  packBody(T); hi(34, 30, 30); face(50, 66, 34); };

/* --- 도구 --- */
ICON_DRAW['tool.gloves'] = T => { const { c, sh, flat, inner, ell, line, hi, face, col, col2 } = T;
  sh(ell(26, 46, 9, 14, -0.5), col);                                                                       // 엄지
  sh(() => { c.moveTo(30, 82); c.lineTo(28, 40); c.quadraticCurveTo(28, 18, 40, 18); c.lineTo(66, 18); c.quadraticCurveTo(78, 18, 78, 34); c.lineTo(76, 82); c.closePath(); }, col);
  for (const x_ of [42, 54, 66]) line(x_, 18, x_, 34, T.lw * 0.5);                                         // 손가락 선
  inner(rr_(c, 28, 74, 50, 14, 6), col2);
  hi(40, 28, 24); face(52, 56, 34); };
ICON_DRAW['tool.lamp'] = T => { const { c, sh, flat, inner, line, ell, hi, face, col, col2 } = T;
  c.beginPath(); c.arc(50, 44, 40, 0, 7); c.fillStyle = '#FFF6C866'; c.fill();                              // 빛
  c.beginPath(); c.moveTo(10, 56); c.quadraticCurveTo(50, 8, 90, 56); c.strokeStyle = ICON_INK; c.lineWidth = T.lw * 2.4; c.stroke(); c.strokeStyle = '#6AA8FF'; c.lineWidth = T.lw * 1.2; c.stroke();   // 머리끈
  sh(rr_(c, 24, 32, 52, 46, 14), col);
  sh(ell(50, 50, 14, 14), col2, '#FFE27A'); inner(ell(50, 50, 7, 7), '#FFFFFF');
  hi(34, 40, 28); face(50, 70, 36); };
ICON_DRAW['tool.spikes'] = T => { const { c, sh, flat, inner, line, ell, hi, face, col, col2 } = T;
  for (const x_ of [24, 38, 52, 66, 80]) flat(() => { c.moveTo(x_ - 6, 70); c.lineTo(x_ + 6, 70); c.lineTo(x_, 88); c.closePath(); }, col2);   // 발톱
  sh(rr_(c, 14, 40, 72, 32, 14), col);
  line(34, 40, 34, 72, T.lw * 0.6); line(66, 40, 66, 72, T.lw * 0.6);
  inner(rr_(c, 38, 22, 24, 26, 8), '#FF7A6B');                                                             // 끈
  hi(30, 48, 36); face(50, 58, 40); };
ICON_DRAW['tool.pole'] = T => { const { c, sh, flat, inner, line, ell, hi, face, col, col2 } = T;
  c.beginPath(); c.moveTo(22, 90); c.lineTo(66, 28); c.strokeStyle = ICON_INK; c.lineWidth = T.lw * 3.4; c.stroke(); c.strokeStyle = '#C4C0D0'; c.lineWidth = T.lw * 1.7; c.stroke();   // 막대
  flat(ell(32, 76, 11, 4, -0.95), col2);                                                                   // 바스켓
  flat(() => { c.moveTo(22, 90); c.lineTo(17, 96); c.lineTo(26, 94); c.closePath(); }, '#6B3D22');
  sh(ell(70, 24, 17, 17), col); inner(rr_(c, 56, 18, 28, 9, 4), col2);                                     // 손잡이 + 끈
  hi(64, 15, 14); face(70, 30, 22); };
ICON_DRAW['tool.hotpack'] = T => { const { c, sh, flat, inner, line, ell, hi, face, col, col2 } = T;
  for (const x_ of [36, 50, 64]) { c.beginPath(); c.moveTo(x_, 26); c.quadraticCurveTo(x_ + 6, 18, x_, 10); c.strokeStyle = col2; c.lineWidth = T.lw * 1.1; c.stroke(); }   // 따뜻한 김
  sh(rr_(c, 20, 28, 60, 56, 16), col);
  inner(rr_(c, 20, 28, 60, 12, 6), col2);
  line(26, 46, 74, 46, T.lw * 0.4, '#FFFFFF');
  hi(34, 40, 34); face(50, 64, 40); };
ICON_DRAW['tool.tongs'] = T => { const { c, sh, flat, inner, line, ell, hi, face, col, col2 } = T;
  c.beginPath(); c.moveTo(20, 92); c.lineTo(60, 44); c.strokeStyle = ICON_INK; c.lineWidth = T.lw * 3.2; c.stroke(); c.strokeStyle = col; c.lineWidth = T.lw * 1.6; c.stroke();   // 손잡이 막대
  flat(rr_(c, 24, 70, 12, 14, 5), col2);                                                                   // 손잡이
  sh(() => { c.moveTo(48, 40); c.quadraticCurveTo(44, 12, 66, 10); c.quadraticCurveTo(64, 24, 70, 30); c.quadraticCurveTo(84, 34, 82, 50); c.quadraticCurveTo(70, 56, 60, 48); c.closePath(); }, col);   // 집게 머리
  line(66, 12, 72, 30, T.lw * 0.5);
  hi(58, 22, 14); face(64, 38, 20); };
