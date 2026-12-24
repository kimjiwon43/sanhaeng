'use strict';
/* ===== 야생동물 도감 =====
   발견(점프하지 않고 조용히 통과)하면 state.save.stickers 에 종이 쌓인다. 계절마다 3종, 모두 12종.
   동물 그림은 화면에 그려 보여 준다(못 본 동물은 흑백으로 흐리게 + 어느 계절에 만나는지 표시). */
function openDex() {
  const old = document.getElementById('dexOv');
  if (old) { old.remove(); return; }
  const ov = document.createElement('div');
  ov.id = 'dexOv';
  ov.style.cssText = 'position:absolute;inset:0;z-index:60;background:rgba(30,40,36,.72);display:flex;align-items:center;justify-content:center;padding:14px';
  const found = state.save.stickers || [];
  const got = ANIMAL_LIST.filter(k => found.includes(k)).length;
  const cells = SEASON_IDS.map(sid => ANIMALS[sid].map(k => {
    const hit = found.includes(k), sn = (SEASONS[sid] && SEASONS[sid].name) || sid, ic = (SEASONS[sid] && SEASONS[sid].icon) || '';
    return `<div class="dexCell" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 8px;border-radius:16px;border:3px solid ${hit ? '#79c75a' : '#d4d0c8'};background:${hit ? '#eaf7dd' : '#f3f1ec'}">
      <canvas data-k="${k}" data-hit="${hit ? 1 : 0}" width="200" height="190" style="width:100px;height:95px;${hit ? '' : 'filter:grayscale(1) contrast(.8);opacity:.5'}"></canvas>
      <b style="font-size:20px;color:#4a2c1a">${hit ? ANIMAL_NAME[k] : ANIMAL_NAME[k]}</b>
      <span style="font-size:13px;color:#6b6055;text-align:center;line-height:1.25;min-height:32px">${hit ? ANIMAL_NOTE[k] : _t('dex.unseen', { ic, s: sn })}</span></div>`;
  }).join('')).join('');
  ov.innerHTML = `<div style="background:#fffdf7;border-radius:22px;padding:16px 20px 14px;max-width:880px;width:100%;box-shadow:0 18px 40px rgba(0,0,0,.35)">
    <div style="font:900 30px ${FONT};color:#4a2c1a">${_t('dex.title')} <span style="font-size:20px;opacity:.6">${got}/${ANIMAL_LIST.length}</span></div>
    <div style="font-size:15px;color:#6b6055;margin:4px 0 10px">${_t('dex.tip')}</div>
    <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:8px">${cells}</div>
    <button id="dexClose" class="btn sun" style="margin-top:12px;width:100%">${_t('dex.close')}</button></div>`;
  document.getElementById('stage').appendChild(ov);
  ov.querySelectorAll('canvas[data-k]').forEach(cv => {
    const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
    drawAnimal(c, cv.dataset.k, 48, 88, cv.dataset.k === 'deer' ? 0.95 : 1.3, 0, {});
  });
  ov.addEventListener('pointerdown', e => {
    if (e.target.id === 'dexClose' || e.target === ov) { sfx('click'); ov.remove(); }
  });
}
