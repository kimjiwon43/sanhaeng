'use strict';
/* 화면: 결과(정상 인증 카드). RESULT 는 play.js 의 finishPlay 가 채운다. */
let resShownAt = 0;
Screens.register('result', {
  html: `
 <div id="resTitle" class="title"></div>
 <div id="resStars"></div>
 <div id="resInfo" class="panel"></div>
 <div id="resBtns"></div>
`,
  enter(life) { resShownAt = performance.now(); renderResult(life); if (!RESULT.adChecked) { RESULT.adChecked = true; Ads.maybeShowInterstitial('result').then(ok => { if (ok) metrics.log('ad', { kind: 'interstitial', result: 'shown', place: 'result' }); }); } /* 판이 끝나 결과로 가는 이 순간만 전면 광고 후보(광고 모듈이 빈도 정책으로 거른다) */ },
  /* 결과가 뜨자마자 누른 점프 키로 다시 시작되지 않게 잠깐 기다린다 */
  primary() { if (performance.now() - resShownAt > 900) { const b = $('#resAgain'); if (b) b.click(); } },
  back() { const b = $('#resMap'); if (b) b.click(); },
  draw(c) { if (!RESULT) return; drawScene(c, SEASONS[RESULT.m.season]); c.fillStyle = 'rgba(40,30,70,.25)'; c.fillRect(0, 0, W, H); drawResultCard(c, T); if (RESULT.kind === 'clear' && Math.random() < 0.3) fx({ x: Math.random() * (480 + OX * 2), y: -10, vy: 120, vx: (Math.random() - 0.5) * 60, kind: 'conf', size: 11, color: ['#ff7a6b', '#ffc94d', '#4fd1b0', '#6aa8ff', '#b784ff'][Math.floor(Math.random() * 5)], vr: 5, life: 4, screen: true, g: 40 }); }
});
function renderResult(life) {
  const R = RESULT; /* 별 연출 타이머는 life 로 걸어 화면을 떠날 때 해제(G-03) */
  const title = _t('res.' + R.kind); $('#resTitle').textContent = title;
  const sBox = $('#resStars'); sBox.innerHTML = ''; if (R.kind === 'clear') for (let i = 0; i < 3; i++) { const s = el('span', '', i < R.stars ? '⭐' : '☆'); s.style.filter = i < R.stars ? '' : 'grayscale(1) opacity(.5)'; sBox.appendChild(s); life.timeout(() => { s.classList.add('in'); if (i < R.stars) sfx('coin'); }, 500 + i * 380); }
  else sBox.innerHTML = `<span class="in" style="font-size:28px;line-height:1.2;letter-spacing:0;font-weight:800;color:#fff;text-shadow:0 2px 0 var(--ink),0 0 5px var(--ink)">${_t(R.kind === 'rescue' ? 'res.rescueSub' : 'res.retreatSub')}</span>`;
  const stk = Object.keys(R.stickers).map(k => `<span class="tag">📷 ${ANIMAL_NAME[k]} ×${R.stickers[k]}</span>`).join('') || `<span style="opacity:.6">${_t('res.none')}</span>`;
  const evs = R.evLog.map(e => `<span class="tag">${e()}</span>`).join('') || `<span style="opacity:.6">${_t('res.none')}</span>`;
  const cond = R.kind === 'clear' ? `<div class="row"><span>${_t('res.hp', { mark: R.hpPct >= BAL.starHp ? '✔' : '✖', n: Math.round(R.hpPct * 100) })}</span><span>${_t('res.ac', { mark: R.acPct >= BAL.starAcorn ? '✔' : '✖', n: Math.round(R.acPct * 100) })}</span></div>` : '';
  const work = `<div class="row"><span>${_t('res.work', { a: R.sorted || 0, b: R.trashTotal || 0 })}</span><span>${_t('res.found', { a: R.delivered || 0, b: R.lostTotal || 0 })}</span></div>`;
  $('#resInfo').innerHTML = goalHtml(R) + `<div class="row" id="resGain"><span>${_t('res.gain')}</span><span><b>+${R.gain}</b></span></div><div class="row"><span>${_t('res.shards')} <b>+${R.shards}</b>${R.badges ? _t('res.badge', { n: R.badges }) : ''}</span>${R.combo >= 3 ? `<span>${_t('res.combo')} <b>${R.combo}</b></span>` : ''}</div>${work}${cond}<div class="tags">${_t('res.stickers')} ${stk}</div><div class="tags" id="resEvents">${_t('res.events')} ${evs}</div>`;
  renderAdDouble(R);
  fitResult();
  const btns = $('#resBtns'); btns.innerHTML = ''; const again = el('button', 'btn sun', _t('res.again')), map = el('button', 'btn mint', _t('res.map'));
  again.id = 'resAgain'; map.id = 'resMap';
  const dex = el('button', 'btn mint', _t('res.dex')); dex.onclick = () => { sfx('click'); openDex(); }; btns.appendChild(dex);
  again.onclick = () => { audioWake(); sfx('click'); startPlay(R.m.id, R.dk); }; map.onclick = () => { sfx('click'); state.season = R.m.season; state.sel = { m: R.m.id, d: R.dk }; go(Screens.has('worldmap') ? 'map' : 'title'); }; btns.append(again, map);
  const nx = R.kind === 'clear' && nextMountain(R);
  if (nx) { again.className = 'btn mint'; const b = el('button', 'btn sun', _t('res.next')); b.id = 'resNext'; b.onclick = () => { audioWake(); sfx('click'); state.season = nx.season; state.sel = { m: nx.id, d: nx.diff }; if (needGear(nx)) go('camp', { mid: nx.id }); else startPlay(nx.id, nx.diff); }; btns.append(b); }
  const gs = $('#goalShop'); if (gs) gs.onclick = () => { sfx('click'); state.season = R.m.season; state.sel = { m: R.m.id, d: R.dk }; go('shop', { tab: 'shop', from: 'worldmap', filter: gs.dataset.slot }); };
  if (R.kind === 'retreat') { const sb = el('button', 'btn plum', _t('res.shop')); sb.onclick = () => { sfx('click'); state.season = R.m.season; state.sel = { m: R.m.id, d: R.dk }; go('shop', { tab: 'shop', from: 'worldmap', filter: ['boots'].includes(R.gate.gear) ? 'shoes' : 'tool' }); }; btns.appendChild(sb); }
  if (R.kind === 'clear') sfx('summit');
}
/* 이 산의 필수 구간에 필요한 장비를 아직 안 찼는지 */
const needGear = m => DIFF[m.diff].gate && !Gear.hasGateTag(state.save.equip, m.season);
/* 다음에 오를 산: 같은 계절에서 아직 안 오른 산 → 다른 계절, 쉬운 산부터 */
function nextMountain(R) {
  const rank = m => (m.season === R.m.season ? 0 : 10) + DIFFS.indexOf(m.diff);
  return MOUNTAINS.filter(m => m.id !== R.m.id && mountainOpen(m) && !stars(m.id, m.diff)).sort((a, b) => rank(a) - rank(b))[0] || null;
}
/* 다음 판의 목표 한 가지: 얼마나 가까웠는지와 무엇을 바꾸면 되는지 */
function goalHtml(R) {
  let title, sub = '', pct = null, shop = '';
  if (R.at == null) return '';
  const hp = R.hpPct < BAL.starHp, star = R.stars < 3 ? _t(hp ? 'next.starHp' : 'next.starAc', { n: Math.round((hp ? R.hpPct : R.acPct) * 100) }) : '';
  if (R.kind === 'clear') {
    const nx = nextMountain(R);
    if (R.opened && R.opened.length) { title = _t('next.open', { name: R.opened[0].name }); sub = star; }
    else if (star) { title = _t('next.star'); sub = star; pct = 100 * (hp ? R.hpPct / BAL.starHp : R.acPct / BAL.starAcorn); }
    else title = nx ? _t('next.go', { name: nx.name }) : _t('next.all');
  } else {
    title = _t('next.left', { n: R.left }); pct = R.at;
    if (R.kind === 'retreat') sub = _t('next.gear', { label: R.gate.label });
    else {
      const top = Object.keys(R.hitBy || {}).sort((a, b) => R.hitBy[b] - R.hitBy[a])[0], low = top === 'branch' || top === 'frost';
      sub = !R.hits ? _t('next.tired') : _t(low ? 'next.hitLow' : 'next.hitRock', { n: R.hits });
      const it = [top && !low ? 'tol_gloves' : 'top_wind', 'top_vest', 'bot_trek'].map(id => ITEMS[id]).find(i => !state.save.items[i.id] && i.price.acorn <= state.save.acorns);
      if (it) shop = `<button id="goalShop" class="btn sm sky" data-slot="${it.slot}">🎒 ${it.name} · ${Gear.effectText(it.id, 1).split(' · ')[0]}</button>`;
    }
    if (R.best && R.at > R.best) title = _t('next.record') + ' ' + title;
  }
  return `<div id="resGoal"><b>${title}</b>${pct == null ? '' : `<div class="gbar"><i style="width:${clamp(pct, 3, 100)}%"></i></div>`}${sub ? `<span>${sub}</span>` : ''}${shop}</div>`;
}
/* 결과 카드: 넘치는 스티커·이벤트 줄은 반쯤 잘리지 않게 덜어 내고 '외 N' 으로 적는다 */
function fitResult() {
  const box = $('#resInfo'); if (!box) return; box.scrollTop = 0;
  const rows = [...box.querySelectorAll('.tags')].reverse();
  for (const row of rows) {
    let n = 0, more = null;
    while (box.scrollHeight > box.clientHeight) {
      const tags = row.querySelectorAll('.tag:not(.more)'); if (!tags.length) break;
      tags[tags.length - 1].remove(); n++;
      if (!more) { more = el('span', 'tag more'); row.appendChild(more); }
      more.textContent = _t('res.more', { n });
    }
    if (box.scrollHeight > box.clientHeight) row.remove();
  }
}
/* 보상형 광고: 오늘 수입(도토리)을 한 번 더 받는다(=2배). 안드로이드 앱에서만 Ads.available() 가 true 라 웹에는 그려지지 않는다. 지급은 시청 완료 콜백에서만. */
function renderAdDouble(R) {
  const row = $('#resGain'); if (!row) return;
  if (R.adDone) { row.lastChild.innerHTML = `<b>+${R.gain * 2}</b> <span style="color:var(--mintD)">${_t('res.ad2')}</span>`; return; }
  if (!R.gain || !Ads.available() || !Ads.rewardedReady()) return;
  const b = el('button', 'btn sm sky adx', _t('res.adBtn')); b.id = 'resAdBtn';
  b.onclick = async () => {
    if (R.adBusy || R.adDone) return; R.adBusy = true; b.disabled = true; sfx('click');
    const ok = await Ads.showRewarded(); R.adBusy = false; metrics.log('ad', { kind: 'rewarded', result: ok ? 'paid' : 'none', place: 'result' });
    if (!ok) { b.disabled = false; toast(_t('res.adFail')); return; }
    R.adDone = true; state.save.acorns += R.gain; persist(); sfx('coin'); if (state.screen === 'result' && RESULT === R) renderAdDouble(R);
  };
  row.lastChild.appendChild(b);
}
function drawResultCard(c, t) {
  const R = RESULT, S = SEASONS[R.m.season]; c.save(); c.translate(PT ? W / 2 : 250 + OX, 290); c.rotate(-0.05 + Math.sin(t * 1.2) * 0.008);
  c.fillStyle = 'rgba(40,20,60,.35)'; c.beginPath(); c.roundRect(-160, -208, 330, 430, 12); c.fill();
  c.beginPath(); c.roundRect(-165, -215, 330, 430, 10); outlineFill(c, '#fffdf7', 4);
  c.save(); c.beginPath(); c.roundRect(-145, -195, 290, 280, 8); c.clip(); c.translate(-145, -195);
  const g = c.createLinearGradient(0, 0, 0, 280); g.addColorStop(0, S.pal.skyTop); g.addColorStop(1, S.pal.skyBot); c.fillStyle = g; c.fillRect(0, 0, 290, 280);
  ridge(c, 0, 0, 200, 110, 0.012, 1.3, S.pal.far, true, 0, 290); ridge(c, 40, 0, 230, 70, 0.016, 4.2, S.pal.near, false, 0, 290);
  c.fillStyle = S.pal.ground; c.fillRect(0, 225, 290, 60); c.strokeStyle = PAL.line; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 225); c.lineTo(290, 225); c.stroke();
  drawHiker(c, 88, 228, 1.45, { gender: state.save.gender || 'm', set: SET[state.save.equipped.set], pose: R.kind === 'clear' ? 'cheer' : 'tired', face: R.kind === 'clear' ? 'cheer' : 'tired', t });
  /* 정상석은 다람쥐 앞 오른쪽에 세워 글자가 가리지 않게 한다 */
  if (R.kind === 'clear') { c.beginPath(); c.roundRect(188, 148, 96, 86, 20); outlineFill(c, '#d6d2e0'); c.textAlign = 'center'; c.fillStyle = PAL.ui; fitFont(c, R.m.peak, 900, 17, 86); c.fillText(R.m.peak, 236, 184); c.font = `900 22px ${FONT}`; c.fillText(R.m.top + 'm', 236, 214); }
  c.restore();
  c.textAlign = 'center'; c.fillStyle = PAL.ui; c.font = `900 34px ${FONT}`; c.fillText(R.m.name, 0, 122); c.font = `800 19px ${FONT}`;
  c.fillText(`${DIFF[R.dk].name} · ${R.kind === 'clear' ? _t('res.time', { m: Math.floor(R.sec / 60), s: R.sec % 60 }) : _t(R.kind === 'rescue' ? 'res.kindRescue' : 'res.kindRetreat')}`, 0, 150); c.fillStyle = '#8a7f9d'; c.font = `800 17px ${FONT}`;
  const d = R.date; c.fillText(`${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()}  ${S.icon}`, 0, 178); c.restore();
}
