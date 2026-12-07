'use strict';
/* ===== 야생동물 도감 =====
   발견(점프하지 않고 조용히 통과)하면 state.save.stickers 에 종이 쌓인다.
   결과 화면의 "야생동물 도감" 버튼과 결과 카드에서 연다. */
function openDex() {
  const old = document.getElementById('dexOv');
  if (old) { old.remove(); return; }
  const ov = document.createElement('div');
  ov.id = 'dexOv';
  ov.style.cssText = 'position:absolute;inset:0;z-index:60;background:rgba(30,40,36,.72);display:flex;align-items:center;justify-content:center;padding:26px';
  const found = state.save.stickers || [];
  const rows = SEASON_IDS.map(sid => {
    const k = ANIMALS[sid][0], nm = ANIMAL_NAME[k], hit = found.includes(k);
    return `<div style="display:flex;align-items:center;gap:14px;padding:11px 16px;border-radius:14px;background:${hit ? '#eaf7dd' : '#eff0f3'};opacity:${hit ? 1 : .55}">
      <span style="font-size:26px">${hit ? '📷' : '❔'}</span>
      <b style="font-size:23px;color:#4a2c1a">${hit ? nm : '아직 못 봄'}</b>
      <span style="font-size:15px;opacity:.7;margin-left:auto">${(SEASONS[sid] && SEASONS[sid].name) || sid}</span></div>`;
  }).join('');
  const got = SEASON_IDS.filter(sid => found.includes(ANIMALS[sid][0])).length;
  ov.innerHTML = `<div style="background:#fffdf7;border-radius:22px;padding:22px 26px;max-width:560px;width:100%;box-shadow:0 18px 40px rgba(0,0,0,.35)">
    <div style="font:900 34px ${FONT};color:#4a2c1a">야생동물 도감 <span style="font-size:20px;opacity:.6">${got}/${SEASON_IDS.length}</span></div>
    <div style="font-size:16px;color:#6b6055;margin:6px 0 14px">점프하면 도망가요 · 조용히(숙이기) 지나가면 사진이 남습니다</div>
    <div style="display:grid;gap:10px">${rows}</div>
    <button id="dexClose" class="btn sun" style="margin-top:18px;width:100%">닫기</button></div>`;
  document.getElementById('stage').appendChild(ov);
  ov.addEventListener('pointerdown', e => {
    if (e.target.id === 'dexClose' || e.target === ov) { sfx('click'); ov.remove(); }
  });
}
