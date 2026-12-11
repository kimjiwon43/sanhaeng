'use strict';
/* 화면: 지도(계절별 산 5개 + 난이도 시트) */
Screens.register('map', {
  html: `
 <div id="mapTitle" class="title" style="text-align:left"></div>
 <div id="mapNodes"></div>
 <button id="btnUnlock" class="btn paper">DEV 모두 열기</button>
 <div id="sheet" class="panel">
  <div id="shHead"><div id="shName"></div><div id="diffTabs"></div></div>
  <div id="shBody"><div id="shInfo"></div><button id="btnGo" class="btn">오르기</button></div>
 </div>
`,
  enter() { initWeather(SEASONS[state.season].particle); renderMap(); },
  season() { state.sel = null; renderMap(); },
  draw(c, S) {
    drawScene(c, S); c.fillStyle = 'rgba(255,250,240,.28)'; c.fillRect(0, 0, W, H);
    c.save(); c.translate(OX, 0); c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); NODEPOS.forEach((p, i) => { if (i === 0) c.moveTo(p[0], p[1]); else { const q = NODEPOS[i - 1]; c.bezierCurveTo(q[0] + 70, q[1] + (i % 2 ? 90 : -60), p[0] - 70, p[1] + (i % 2 ? -50 : 80), p[0], p[1]); } });
    c.strokeStyle = PAL.line; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#fff3d6'; c.lineWidth = 14; c.stroke(); c.setLineDash([2, 18]); c.strokeStyle = S.pal.accent; c.lineWidth = 5; c.stroke(); c.setLineDash([]);
    if (state.sel) { const i = MTN[state.sel.m].idx, p = NODEPOS[i]; drawHiker(c, p[0] + 56, p[1] + 36, 0.5, { gender: state.save.gender || 'm', set: SET[state.save.equipped.set], pose: 'idle', t: T }); } c.restore();
  }
});
const NODEPOS = [[150, 255], [310, 175], [470, 245], [640, 165], [810, 220]];
function mtnsOf(s) { return MOUNTAINS.filter(m => m.season === s); }
function starHtml(n) { return '<span>' + '★'.repeat(n) + '</span><span style="color:#fff;opacity:.55">' + '★'.repeat(3 - n) + '</span>'; }
function starStr(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }
function renderMap() {
  const S = SEASONS[state.season], list = mtnsOf(state.season); renderRail();
  $('#mapTitle').innerHTML = `${S.icon} ${S.name}<small>${S.place}</small>`;
  const box = $('#mapNodes'); box.innerHTML = '';
  if (!state.sel || MTN[state.sel.m].season !== state.season) { const open = list.filter(mountainOpen); const next = open.find(m => stars(m.id, 'easy') === 0) || open[open.length - 1]; state.sel = { m: next.id, d: 'easy' }; }
  list.forEach((m, i) => {
    const open = mountainOpen(m), p = NODEPOS[i], d = state.sel.d;
    const b = el('button', 'node' + (state.sel.m === m.id ? ' sel' : '') + (open ? '' : ' lock'), open ? (i === 4 ? '🚩' : '⛰️') : '🔒');
    b.style.left = (p[0] + OX) + 'px'; b.style.top = p[1] + 'px';
    b.appendChild(el('span', 'nm', `${m.name} ${m.top}m`)); if (open) b.appendChild(el('span', 'st', starHtml(stars(m.id, DIFF[d] && open ? d : 'easy'))));
    b.onclick = () => { if (!open) { toast('앞 산 쉬움을 먼저 클리어해요'); sfx('nope'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; } sfx('click'); state.sel = { m: m.id, d: diffOpen(m, state.sel.d) ? state.sel.d : 'easy' }; renderMap(); };
    box.appendChild(b);
  });
  renderSheet();
}
function renderSheet() {
  const m = MTN[state.sel.m], S = SEASONS[m.season], d = state.sel.d, D = DIFF[d], sh = $('#sheet'); sh.classList.add('on');
  $('#shName').innerHTML = `${m.name}<small>${m.peak} · 해발 ${m.top}m · 약 ${stageSec(m, d)}초</small>`;
  const tabs = $('#diffTabs'); tabs.innerHTML = '';
  DIFFS.forEach(k => { const open = diffOpen(m, k); const b = el('button', 'btn dt ' + (k === 'easy' ? 'mint' : k === 'normal' ? 'sun' : 'coral') + (k === d ? ' sel' : '') + (open ? '' : ' off'), `${open ? '' : '🔒'}${DIFF[k].name}<small>${starStr(stars(m.id, k))}</small>`);
    b.onclick = () => { if (!open) { toast(k === 'normal' ? '쉬움을 먼저 깨요' : '보통을 먼저 깨요'); sfx('nope'); return; } sfx('click'); state.sel.d = k; renderMap(); }; tabs.appendChild(b); });
  const sg = state.save, eq = new Set(sg.equipped.gear), own = new Set(sg.gear);
  const diffTxt = d === 'easy' ? '바위·뿌리·나뭇가지 / 계절 지형 약하게' : d === 'normal' ? '굴러오는 돌 + 계절 지형·날씨' : '낙석 + 촘촘한 장애물 + 필수 장비 구간';
  let html = `<div>${S.icon} ${S.gimmick}</div><div style="opacity:.75">${diffTxt}</div><div id="shGear">`;
  let goLabel = '오르기', needBuy = null;
  if (d === 'hard') { const g = GATES[m.season], has = eq.has(g.gear), owned = own.has(g.gear);
    html += `<span class="chip ${has ? 'ok' : 'no'}">필수 ${g.icon} ${g.label} ${has ? '✔ 장착' : owned ? '✖ 안 끼움' : '✖ 없음'}</span><span style="font-size:15px">(${g.where})</span>`;
    if (!has && owned) goLabel = '끼고 출발'; else if (!owned) needBuy = g.gear; }
  else html += S.rec.map(id => `<span class="chip ${eq.has(id) ? 'ok' : ''}">${GEARBY[id].icon} ${GEARBY[id].name}${eq.has(id) ? ' ✔' : ''}</span>`).join('') + '<span style="font-size:15px">추천</span>';
  html += '</div>'; $('#shInfo').innerHTML = html;
  if (needBuy) { const b = el('button', 'btn sun', '상점에서 사기'); b.id = 'btnBuyGear'; b.onclick = () => { sfx('click'); go('shop', { tab: 'shop', from: 'worldmap' }); }; $('#shGear').appendChild(b); }
  const go_ = $('#btnGo'); go_.textContent = goLabel; go_.className = 'btn' + (goLabel === '오르기' ? '' : ' sun');
  go_.onclick = () => { audioWake(); if (goLabel === '끼고 출발') { const g = GATES[m.season].gear; sg.equipped.gear = sg.equipped.gear.filter(x => x !== g); if (sg.equipped.gear.length >= 3) sg.equipped.gear.pop(); sg.equipped.gear.push(g); persist(); } sfx('click'); startPlay(m.id, d); };
}
$('#btnUnlock').onclick = () => { DBG.unlockAll = !DBG.unlockAll; toast(DBG.unlockAll ? '모두 열었어요 (DEV)' : '원래대로'); renderMap(); };
