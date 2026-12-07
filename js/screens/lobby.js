'use strict';
/* 화면: 로비 */
Screens.register('lobby', {
  html: `
 <div id="logo"><h1 class="">산행</h1><p>사계절 등산 여행</p><svg class="lg-m" viewBox="0 0 78 58"><path d="M6 52L28 12l14 22 8-12 22 30z" fill="#7fd6a8" stroke="#4a3b47" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 12l7 11-7-3-7 4z" fill="#fff" stroke="#4a3b47" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="62" cy="14" r="7" fill="#ffe27a" stroke="#4a3b47" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/><path d="M26 40l8 0" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/></svg><svg class="lg-f" viewBox="0 0 40 40"><g fill="#ff9ec0" stroke="#4a3b47" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="20" cy="8" r="7"/><circle cx="32" cy="17" r="7"/><circle cx="27" cy="31" r="7"/><circle cx="13" cy="31" r="7"/><circle cx="8" cy="17" r="7"/></g><circle cx="20" cy="21" r="6.5" fill="#ffe27a" stroke="#4a3b47" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg><svg class="lg-f2" viewBox="0 0 40 40"><g fill="#fff" stroke="#4a3b47" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><circle cx="20" cy="8" r="7"/><circle cx="32" cy="17" r="7"/><circle cx="27" cy="31" r="7"/><circle cx="13" cy="31" r="7"/><circle cx="8" cy="17" r="7"/></g><circle cx="20" cy="21" r="6.5" fill="#ffe27a" stroke="#4a3b47" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/></svg></div>
 <button id="heroHit" aria-label="캐릭터"></button>
 <div id="bubble"></div>
 <button id="btnSet" class="btn paper rbtn" style="display:flex">⚙</button>
 <button id="btnShop" class="btn plum">👕 옷장·상점</button>
 <button id="btnStart" class="btn">출발!</button>
`,
  enter() { initWeather(SEASONS[state.season].particle); LB.cheerT = 0; $('#bubble').style.display = 'none'; },
  draw(c, S) { drawScene(c, S); drawHiker(c, 480 + OX, 490, 2.6, { gender: state.save.gender || 'm', set: SET[state.save.equipped.set], pose: LB.cheerT > 0 ? 'cheer' : 'idle', t: T }); },
  tick(dt) { LB.cheerT = Math.max(0, LB.cheerT - dt); if (LB.bubbleT > 0) { LB.bubbleT -= dt; if (LB.bubbleT <= 0) $('#bubble').style.display = 'none'; } }
});
const LB = { cheerT: 0, bubbleT: 0 };
const LINES = ['오늘은 어디로 가볼까?', '산 공기가 최고야!', '도시락 챙겼지?', '정상에서 보자!', '새 옷 입어 볼까?', '발걸음이 가벼워!', '다람쥐가 인사했어!'];
$('#heroHit').onclick = () => { LB.cheerT = 1.4; const b = $('#bubble'); b.textContent = LINES[Math.floor(Math.random() * LINES.length)]; b.style.display = 'block'; LB.bubbleT = 2.6; sfx('click'); burst(480 + OX, 250, 10, '#ffe27a', 200, 'spark', true); };
$('#btnStart').onclick = () => { sfx('click'); go('map'); };
$('#btnShop').onclick = () => { sfx('click'); go('shop'); };
$('#btnSet').onclick = () => {
  const box = $('#modalBox'); box.innerHTML = '<div>어떤 등산객으로 바꿀까요?</div>'; const row = el('div'); row.style.cssText = 'display:flex;gap:14px;justify-content:center';
  const m = el('button', 'btn sky', '남자'), f = el('button', 'btn coral', '여자'), x = el('button', 'btn paper', '닫기');
  m.onclick = () => { state.save.gender = 'm'; persist(); closeModal(); }; f.onclick = () => { state.save.gender = 'f'; persist(); closeModal(); }; x.onclick = closeModal;
  row.append(m, f, x); box.appendChild(row); $('#modal').style.display = 'flex';
};
function closeModal() { $('#modal').style.display = 'none'; }
