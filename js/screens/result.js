'use strict';
/* 화면: 결과(정상 인증 카드). RESULT 는 play.js 의 finishPlay 가 채운다. */
Screens.register('result', {
  html: `
 <div id="resTitle" class="title">정상 인증!</div>
 <div id="resStars"></div>
 <div id="resInfo" class="panel"></div>
 <div id="resBtns"><button id="rAgain" class="btn sun">다시 오르기</button><button id="rMap" class="btn mint">지도로</button></div>
`,
  enter(life) { renderResult(life); if (!RESULT.adChecked) { RESULT.adChecked = true; Ads.maybeShowInterstitial('result'); } /* 판이 끝나 결과로 가는 이 순간만 전면 광고 후보(광고 모듈이 빈도 정책으로 거른다) */ },
  draw(c) { if (!RESULT) return; drawScene(c, SEASONS[RESULT.m.season]); c.fillStyle = 'rgba(40,30,70,.25)'; c.fillRect(0, 0, W, H); drawResultCard(c, T); if (RESULT.kind === 'clear' && Math.random() < 0.3) fx({ x: Math.random() * (480 + OX * 2), y: -10, vy: 120, vx: (Math.random() - 0.5) * 60, kind: 'conf', size: 11, color: ['#ff7a6b', '#ffc94d', '#4fd1b0', '#6aa8ff', '#b784ff'][Math.floor(Math.random() * 5)], vr: 5, life: 4, screen: true, g: 40 }); }
});
function renderResult(life) {
  const R = RESULT; /* 별 연출 타이머는 life 로 걸어 화면을 떠날 때 해제(G-03) */
  const title = R.kind === 'clear' ? '정상 인증!' : R.kind === 'rescue' ? '구조대 호출!' : '하산했어요'; $('#resTitle').textContent = title;
  const sBox = $('#resStars'); sBox.innerHTML = ''; if (R.kind === 'clear') for (let i = 0; i < 3; i++) { const s = el('span', '', i < R.stars ? '⭐' : '☆'); s.style.filter = i < R.stars ? '' : 'grayscale(1) opacity(.5)'; sBox.appendChild(s); life.timeout(() => { s.classList.add('in'); if (i < R.stars) sfx('coin'); }, 500 + i * 380); }
  else sBox.innerHTML = `<span class="in" style="font-size:28px;line-height:1.2;letter-spacing:0;font-weight:800;color:#fff;text-shadow:0 2px 0 var(--ink),0 0 5px var(--ink)">${R.kind === 'rescue' ? '체력이 바닥났어요<br><small>모은 도토리의 절반은 가져가요</small>' : '준비가 부족했어요<br><small>모은 도토리는 모두 가져가요</small>'}</span>`;
  const stk = Object.keys(R.stickers).map(k => `<span class="tag">📷 ${ANIMAL_NAME[k]} ×${R.stickers[k]}</span>`).join('') || '<span style="opacity:.6">없음</span>';
  const evs = R.evLog.map(e => `<span class="tag">${e}</span>`).join('') || '<span style="opacity:.6">없음</span>';
  const cond = R.kind === 'clear' ? `<div class="row"><span>체력 50%↑ ${R.hpPct >= BAL.starHp ? '✔' : '✖'} (${Math.round(R.hpPct * 100)}%)</span><span>분리수거 80%↑ ${R.acPct >= BAL.starAcorn ? '✔' : '✖'} (${Math.round(R.acPct * 100)}%)</span></div>` : '';
  const work = `<div class="row"><span>♻ 분리수거</span><span><b>${R.sorted || 0}/${R.trashTotal || 0}</b></span></div><div class="row"><span>🎒 분실물 주인 찾아줌</span><span><b>${R.delivered || 0}/${R.lostTotal || 0}건</b></span></div>`;
  $('#resInfo').innerHTML = `<div class="row" id="resGain"><span>💰 오늘 수입</span><span><b>+${R.gain}</b></span></div><div class="row"><span>⭐ 별조각</span><span><b>+${R.shards}</b>${R.badges ? ` · 🏅 감사 배지 ${R.badges}` : ''}</span></div>${work}${cond}<div>관찰 스티커 ${stk}</div><div>이번 판 이벤트 ${evs}</div>`;
  renderAdDouble(R);
  const btns = $('#resBtns'); btns.innerHTML = ''; const again = el('button', 'btn sun', '다시 오르기'), map = el('button', 'btn mint', '지도로');
  const dex = el('button', 'btn mint', '도감'); dex.onclick = () => { sfx('click'); openDex(); }; btns.appendChild(dex);
  again.onclick = () => { audioWake(); sfx('click'); startPlay(R.m.id, R.dk); }; map.onclick = () => { sfx('click'); state.season = R.m.season; state.sel = { m: R.m.id, d: R.dk }; go(Screens.has('worldmap') ? 'map' : 'title'); }; btns.append(again, map);
  if (R.kind === 'retreat') { const sb = el('button', 'btn plum', '상점'); sb.onclick = () => { sfx('click'); state.season = R.m.season; state.sel = { m: R.m.id, d: R.dk }; go('shop', { tab: 'shop', from: 'worldmap', filter: ['boots'].includes(R.gate.gear) ? 'shoes' : 'tool' }); }; btns.appendChild(sb); }
  if (R.kind === 'clear') sfx('summit');
}
/* 보상형 광고: 오늘 수입(도토리)을 한 번 더 받는다(=2배). 안드로이드 앱에서만 Ads.available() 가 true 라 웹에는 그려지지 않는다. 지급은 시청 완료 콜백에서만. */
function renderAdDouble(R) {
  const row = $('#resGain'); if (!row) return;
  if (R.adDone) { row.lastChild.innerHTML = `<b>+${R.gain * 2}</b> <span style="color:var(--mintD)">(광고 2배!)</span>`; return; }
  if (!R.gain || !Ads.available() || !Ads.rewardedReady()) return;
  const b = el('button', 'btn sm sky adx', '📺 광고 보고 2배'); b.id = 'resAdBtn';
  b.onclick = async () => {
    if (R.adBusy || R.adDone) return; R.adBusy = true; b.disabled = true; sfx('click');
    const ok = await Ads.showRewarded(); R.adBusy = false;
    if (!ok) { b.disabled = false; toast('지금은 광고를 볼 수 없어요'); return; }
    R.adDone = true; state.save.acorns += R.gain; persist(); sfx('coin'); if (state.screen === 'result' && RESULT === R) renderAdDouble(R);
  };
  row.lastChild.appendChild(b);
}
function drawResultCard(c, t) {
  const R = RESULT, S = SEASONS[R.m.season]; c.save(); c.translate(250 + OX, 290); c.rotate(-0.05 + Math.sin(t * 1.2) * 0.008);
  c.fillStyle = 'rgba(40,20,60,.35)'; c.beginPath(); c.roundRect(-160, -208, 330, 430, 12); c.fill();
  c.beginPath(); c.roundRect(-165, -215, 330, 430, 10); outlineFill(c, '#fffdf7', 4);
  c.save(); c.beginPath(); c.roundRect(-145, -195, 290, 280, 8); c.clip(); c.translate(-145, -195);
  const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, S.pal.skyTop); g.addColorStop(1, S.pal.skyBot); c.fillStyle = g; c.fillRect(0, 0, 290, 280);
  ridge(c, 0, 0, 200, 110, 0.012, 1.3, S.pal.far, true, 0, 290); ridge(c, 40, 0, 230, 70, 0.016, 4.2, S.pal.near, false, 0, 290);
  c.fillStyle = S.pal.ground; c.fillRect(0, 225, 290, 60); c.strokeStyle = PAL.line; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 225); c.lineTo(290, 225); c.stroke();
  if (R.kind === 'clear') { c.beginPath(); c.roundRect(150, 140, 70, 86, 20); outlineFill(c, '#d6d2e0'); c.font = `900 17px ${FONT}`; c.textAlign = 'center'; c.fillStyle = PAL.ui; c.fillText(R.m.peak, 185, 172); c.font = `900 22px ${FONT}`; c.fillText(R.m.top + 'm', 185, 200); }
  drawHiker(c, 95, 228, 1.45, { gender: state.save.gender || 'm', set: SET[state.save.equipped.set], pose: R.kind === 'clear' ? 'cheer' : 'tired', face: R.kind === 'clear' ? 'cheer' : 'tired', t });
  c.restore();
  c.textAlign = 'center'; c.fillStyle = PAL.ui; c.font = `900 34px ${FONT}`; c.fillText(R.m.name, 0, 122); c.font = `800 19px ${FONT}`;
  c.fillText(`${DIFF[R.dk].name} · ${R.kind === 'clear' ? Math.floor(R.sec / 60) + '분 ' + R.sec % 60 + '초' : R.kind === 'rescue' ? '구조' : '하산'}`, 0, 150); c.fillStyle = '#8a7f9d'; c.font = `800 17px ${FONT}`;
  const d = R.date; c.fillText(`${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}  ${S.icon}`, 0, 178); c.restore();
}
