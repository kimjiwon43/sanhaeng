'use strict';
/* 키아트 기준 다람쥐 — 크림 얼굴·배, 살구 털, 굵은 진갈색 선, 큰 반짝 눈, 말린 꼬리, 배낭.
   play.js 가 부르는 drawHiker(c, x, y, scale, o) 를 덮어쓴다(같은 이름 재선언).
   scale 1 = 키 118px. o = {pose, face, t, flip, alpha, shadow} */
const SQ = {
  ink: '#4A2C1A', fur: '#F7C08A', furD: '#E8A566', cream: '#FFF3E0',
  cheek: '#FFA9B4', pack: '#9A6B47', packD: '#7A5236', eye: '#4A3226'
};
const SQ_TAU = Math.PI * 2;

function drawHiker(c, x, y, scale, o) {
  o = o || {};
  const pose = o.pose || 'idle', face = o.face || '';
  const h = 118 * scale, u = h / 100;
  c.save();
  c.translate(x, y);
  c.scale(u * (o.flip ? -1 : 1), u);
  if (o.alpha != null) c.globalAlpha = o.alpha;
  c.lineJoin = 'round'; c.lineCap = 'round';

  const LW = 4.4;
  const shell = (p, fill, lw) => {
    c.beginPath(); p(); c.fillStyle = fill; c.fill();
    c.strokeStyle = SQ.ink; c.lineWidth = lw == null ? LW : lw; c.stroke();
  };
  const ell = (ex, ey, rx, ry, rot) => () => c.ellipse(ex, ey, rx, ry, rot || 0, 0, SQ_TAU);
  const fillE = (ex, ey, rx, ry, rot, col) => { c.beginPath(); c.ellipse(ex, ey, rx, ry, rot || 0, 0, SQ_TAU); c.fillStyle = col; c.fill(); };

  const t = o.t || 0, ph = t * 12, sw = Math.sin(ph);
  let bob = 0, lean = 0, legA = 0, legB = 0, armB = -0.25, earLag = 0.04;

  if (pose === 'run') { bob = -Math.abs(Math.cos(ph)) * 3.5; lean = 0.08; legA = sw * 0.7; legB = -sw * 0.7; armB = -sw * 0.7; }
  else if (pose === 'jump') { lean = -0.06; legA = -0.6; legB = -0.9; armB = -1.3; }
  else if (pose === 'slide') { lean = 0.5; bob = 7; legA = 0.9; legB = 0.7; armB = 0.7; }
  else if (pose === 'cheer') { bob = -3 - Math.abs(Math.sin(t * 7)) * 3; armB = -2.2; legA = -0.2; legB = -0.4; }
  else if (pose === 'tired') { lean = 0.18; bob = 2; armB = 0.7; earLag = 0.12; }
  else if (face === 'tired') { lean = 0.1; earLag = 0.1; }

  c.rotate(lean); c.translate(0, bob);

  /* ---- 꼬리 (등 뒤 왼쪽) ---- */
  c.save();
  c.translate(-16, -30);
  c.rotate(Math.sin(t * 3) * 0.05 + (pose === 'run' ? -0.12 : 0));
  shell(() => { c.ellipse(-6, -14, 25, 27, -0.12, 0, SQ_TAU); c.ellipse(4, 12, 14, 11, 0, 0, SQ_TAU); }, SQ.fur);
  c.save();
  c.beginPath(); c.ellipse(-6, -14, 25, 27, -0.12, 0, SQ_TAU); c.clip();
  fillE(-11, -18, 12, 14, -0.12, SQ.cream);
  c.beginPath();
  for (let i = 0; i <= 42; i++) {
    const p = i / 42, a = -1.5 + p * SQ_TAU * 1.2, r = 14 - p * 10.5;
    const px = -6 + Math.cos(a) * r, py = -14 + Math.sin(a) * r;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.strokeStyle = SQ.ink; c.lineWidth = LW * 0.5; c.stroke();
  c.restore();
  c.restore();

  /* ---- 배낭 (등 뒤 = 몸통보다 왼쪽·뒤) ---- */
  c.save();
  c.translate(-13, -40); c.rotate(-0.06);
  shell(() => c.roundRect(-11, -12, 21, 25, 8), SQ.pack);
  shell(() => c.roundRect(-9, -14, 17, 7, 3), SQ.packD);
  c.beginPath(); c.moveTo(-3, -8); c.lineTo(-3, 8);
  c.strokeStyle = SQ.packD; c.lineWidth = LW * 0.55; c.stroke();
  c.restore();

  /* ---- 뒷다리 ---- */
  c.save(); c.translate(-8, -14); c.rotate(legA);
  shell(ell(0, 8, 8.5, 12), SQ.furD);
  shell(ell(4, 18, 10, 5.6), SQ.furD);
  c.restore();

  /* ---- 몸통 + 배 ---- */
  shell(ell(-1, -30, 21, 22), SQ.fur);
  c.save();
  c.beginPath(); c.ellipse(-1, -30, 21, 22, 0, 0, SQ_TAU); c.clip();
  fillE(4, -27, 14, 16, 0, SQ.cream);
  c.restore();

  /* ---- 어깨끈 ---- */
  c.beginPath(); c.moveTo(-10, -48); c.quadraticCurveTo(4, -44, 7, -30);
  c.strokeStyle = SQ.packD; c.lineWidth = LW * 1.05; c.stroke();

  /* ---- 앞다리 ---- */
  c.save(); c.translate(9, -34); c.rotate(armB - 0.15);
  shell(ell(0, 6, 7.5, 11), SQ.fur);
  shell(ell(1, 15, 8.5, 5.6), SQ.fur);
  c.restore();

  /* ---- 머리 (몸 위, 살짝 앞) ---- */
  c.save();
  c.translate(3, -62);
  // 귀 (뒤·앞)
  c.save(); c.rotate(earLag);
  shell(ell(-9, -20, 8.5, 9), SQ.fur);
  c.beginPath(); c.ellipse(-9, -20, 4.4, 4.8, 0, 0, SQ_TAU); c.fillStyle = '#F6B7B0'; c.fill();
  c.restore();
  shell(ell(12, -22, 8, 8.5), SQ.fur);
  c.beginPath(); c.ellipse(12, -22, 4.2, 4.6, 0, 0, SQ_TAU); c.fillStyle = '#F6B7B0'; c.fill();

  // 머리통
  shell(ell(0, 0, 25, 23), SQ.fur);
  // 크림 얼굴 (앞쪽 아래)
  c.save();
  c.beginPath(); c.ellipse(0, 0, 25, 23, 0, 0, SQ_TAU); c.clip();
  fillE(14, 5, 15, 14, 0, SQ.cream);
  c.restore();
  // 이마 털
  c.beginPath();
  c.moveTo(-7, -21); c.lineTo(-4, -30); c.lineTo(0, -22);
  c.lineTo(4, -30); c.lineTo(7, -21);
  c.closePath();
  c.fillStyle = SQ.fur; c.fill(); c.strokeStyle = SQ.ink; c.lineWidth = LW * 0.85; c.stroke();
  // 볼
  fillE(12, 8, 7.4, 5.6, 0, SQ.cheek);
  // 눈
  const ey = -4;
  if (face === 'hit') {
    c.strokeStyle = SQ.ink; c.lineWidth = LW * 0.9;
    c.beginPath(); c.moveTo(7, ey - 4); c.lineTo(15, ey); c.lineTo(7, ey + 4); c.stroke();
  } else {
    c.beginPath(); c.ellipse(11, ey, 5.4, 6.2, 0, 0, SQ_TAU); c.fillStyle = SQ.eye; c.fill();
    c.beginPath(); c.arc(9.2, ey - 2.4, 1.9, 0, SQ_TAU); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(13, ey + 2, 0.9, 0, SQ_TAU); c.fill();
    if (face === 'tired') { c.beginPath(); c.moveTo(5, ey - 7); c.lineTo(17, ey - 5.4); c.strokeStyle = SQ.ink; c.lineWidth = LW * 0.8; c.stroke(); }
  }
  // 코 · 입
  fillE(24, -1, 3, 2.4, 0, SQ.ink);
  c.strokeStyle = SQ.ink; c.lineWidth = LW * 0.55;
  if (pose === 'cheer' || pose === 'jump') { fillE(22, 7, 4.4, 3.8, 0, '#8A4A44'); c.beginPath(); c.ellipse(22, 7, 4.4, 3.8, 0, 0, SQ_TAU); c.stroke(); }
  else { c.beginPath(); c.moveTo(19, 4); c.quadraticCurveTo(22, 7.5, 25, 3.5); c.stroke(); }
  c.restore();

  c.restore();
}

/* 다람쥐 옆에서 함께 걷는 반려견 자리(기존 drawPet 이 있으면 그대로 쓴다) */
if (typeof drawPet !== 'function') {
  function drawPet(c, o) {
    o = o || {};
    const u = (o.h || 46) / 40;
    c.save(); c.translate(o.x || 0, o.y || 0); c.scale(u, u);
    c.beginPath(); c.ellipse(0, -10, 16, 12, 0, 0, SQ_TAU);
    c.fillStyle = '#FFFFFF'; c.fill(); c.strokeStyle = SQ.ink; c.lineWidth = 3.4; c.stroke();
    c.beginPath(); c.arc(14, -18, 10, 0, SQ_TAU); c.fill();
    c.stroke();
    c.beginPath(); c.arc(6, -24, 4, 0, SQ_TAU); c.fillStyle = '#FFFFFF'; c.fill(); c.stroke();
    c.beginPath(); c.arc(11, -20, 1.6, 0, SQ_TAU); c.fillStyle = SQ.ink; c.fill();
    c.restore();
  }
}
