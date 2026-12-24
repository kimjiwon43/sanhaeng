'use strict';
/* 화면: 성별 선택 */
Screens.register('gender', {
  html: `
 <div id="gTitle" class="title" data-i18n="gender.title"></div>
 <div id="gSub" data-i18n="gender.sub"></div>
 <button class="pick" id="pickM" style="left:calc(150px + var(--ox))"><span class="btn sky" data-i18n="gender.m"></span></button>
 <button class="pick" id="pickF" style="left:calc(510px + var(--ox))"><span class="btn coral" data-i18n="gender.f"></span></button>
`,
  enter() { initWeather('petal'); },
  draw(c) { drawScene(c, SEASONS.spring); [['m', 300, 'pickM'], ['f', 660, 'pickF']].forEach(([g, x]) => { const hv = GN.hover === g; drawHiker(c, x + OX, 440 - (hv ? Math.abs(Math.sin(T * 8)) * 12 : 0), hv ? 2.15 : 2.0, { gender: g, set: SET.base, pose: hv ? 'cheer' : 'idle', t: T + (g === 'f' ? 1 : 0) }); }); }
});
const GN = { hover: null };
$('#pickM').onclick = () => pickGender('m'); $('#pickF').onclick = () => pickGender('f');
$('#pickM').onpointerenter = () => GN.hover = 'm'; $('#pickF').onpointerenter = () => GN.hover = 'f'; $('#pickM').onpointerleave = $('#pickF').onpointerleave = () => GN.hover = null;
function pickGender(g) { state.save.gender = g; persist(); sfx('buy'); if (state.screen === 'modal') return; closeModal(); go('lobby'); }
