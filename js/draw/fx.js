'use strict';
/* 이펙트 파티클(피드백 훅)과 카메라 */
/* ===== 이펙트 (피드백 훅) ===== */
const FX = []; const CAM = { x: 0, y: 0 };
function fx(o) { o.max = o.life = o.life || 0.6; FX.push(Object.assign({ vx: 0, vy: 0, g: 0, size: 6, rot: 0, vr: 0, kind: 'puff', color: '#fff', screen: false }, o)); }
function burst(x, y, n, color, spd, kind, screen) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = spd * (0.4 + Math.random() * 0.8); fx({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - spd * 0.3, g: 400, size: 4 + Math.random() * 4, kind: kind || 'spark', color, life: 0.5 + Math.random() * 0.4, vr: 6, screen }); } }
function popText(x, y, text, color, screen, size) { fx({ x, y, vy: -60, kind: 'text', text, color: color || '#fff', size: size || 26, life: 0.9, screen }); }
function updateFx(dt) {
  for (let i = FX.length - 1; i >= 0; i--) {
    const p = FX[i]; p.life -= dt; if (p.life <= 0) { if (p.done) p.done(); FX.splice(i, 1); continue; }
    if (p.kind === 'sticker') { const u = 1 - p.life / p.max, e = u * u * (3 - 2 * u); p.x = lerp(p.x0, p.tx, e); p.y = lerp(p.y0, p.ty, e) - Math.sin(Math.PI * u) * 70; continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
  }
}
function star4(c, r) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.4 : r; c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } c.closePath(); }
function drawFx(c) {
  for (const p of FX) {
    const a = clamp(p.life / p.max, 0, 1), sx = p.screen ? p.x : p.x - CAM.x, sy = p.screen ? p.y : p.y - CAM.y;
    c.save(); c.globalAlpha = Math.min(1, a * 1.6);
    if (p.kind === 'text') { c.font = `900 ${p.size}px ${FONT}`; const hw = Math.min(W / 2, c.measureText(p.text).width / 2 + 8); c.translate(clamp(sx, hw, W - hw), sy); }   /* 글자가 화면 밖으로 잘리지 않게 */
    else c.translate(sx, sy);
    c.rotate(p.rot);
    if (p.kind === 'puff') { const r = p.size * (1 + (1 - a) * 1.4); c.fillStyle = p.color; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); }
    else if (p.kind === 'spark') { c.fillStyle = p.color; star4(c, p.size * 1.6 * (0.5 + a)); c.fill(); }
    else if (p.kind === 'heart') { c.fillStyle = '#ff5a78'; c.beginPath(); const r = p.size; c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 2, -r * 0.4, -r * 0.7, -r * 1.6, 0, -r * 0.5); c.bezierCurveTo(r * 0.7, -r * 1.6, r * 2, -r * 0.4, 0, r * 0.9); c.fill(); c.lineWidth = 2; c.strokeStyle = PAL.line; c.stroke(); }
    else if (p.kind === 'conf') { c.fillStyle = p.color; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); }
    else if (p.kind === 'text') { c.font = `900 ${p.size}px ${FONT}`; c.textAlign = 'center'; c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = PAL.line; c.strokeText(p.text, 0, 0); c.fillStyle = p.color; c.fillText(p.text, 0, 0); }
    else if (p.kind === 'ring') { c.strokeStyle = p.color; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, p.size + (1 - a) * 40, 0, 7); c.stroke(); }
    else if (p.kind === 'sticker') { c.rotate(-p.rot + 0.1); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-52, -30, 104, 60, 16); outlineFill(c, '#fff', 4); c.font = `900 22px ${FONT}`; c.textAlign = 'center'; c.fillStyle = '#e8505b'; fitFont(c, _t('sticker.seen'), 900, 22, 62); c.fillText(_t('sticker.seen'), 14, 8); drawAnimal(c, p.animal, -26, 18, 0.7, 0, {}); }
    c.restore();
  }
}
