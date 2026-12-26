'use strict';
/* 화면: 산 정보 카드. 지도에서 산을 고르면 나온다(레퍼런스 3번째 화면).
   난이도는 산마다 고정(m.diff) — 고르는 버튼 없이 표시만 하고 "오르기 시작" 으로 play 에 들어간다. */
const CAMP = { mid: 'bukhan', dk: 'easy', t: 0 };

Screens.register('camp', {
  html: `<div id="campBox"></div>`,
  enter(life, args) {
    CAMP.mid = (args && args.mid) || (state.sel && state.sel.m) || 'bukhan';
    CAMP.dk = MTN[CAMP.mid].diff; CAMP.t = 0;
    state.sel = { m: CAMP.mid, d: CAMP.dk };
    renderCamp();
    if (state.season !== MTN[CAMP.mid].season) { state.season = MTN[CAMP.mid].season; initWeather(SEASONS[state.season].particle); }
  },
  back() { go('worldmap'); },
  primary() { const b = $('#campGo'); if (b) b.click(); },
  update(dt) { CAMP.t += dt; },
  draw(c) {
    const m = MTN[CAMP.mid], S = SEASONS[m.season];
    const art = WM_ART[m.season];
    if (!ArtImg.cover(c, art, W, H, { fy: 0.55 })) { c.fillStyle = S.pal.skyBot; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(255,248,235,.42)'; c.fillRect(0, 0, W, H);
    /* 카드 */
    const cw = 620, ch = 320, cx0 = (W - cw) / 2, cy0 = 54;
    c.beginPath(); c.roundRect(cx0 + 6, cy0 + 10, cw, ch, 30); c.fillStyle = 'rgba(40,30,50,.22)'; c.fill();
    c.beginPath(); c.roundRect(cx0, cy0, cw, ch, 30); outlineFill(c, '#fffdf7', 5);
    /* 카드 안: 산 그림 */
    c.save(); c.beginPath(); c.roundRect(cx0 + 18, cy0 + 18, cw - 36, 168, 22); c.clip();
    const im = ArtImg.get(art), q = WM_PIN[m.season][m.idx] || [0.5, 0.4];
    if (im.complete && im.naturalWidth) {
      const sw = im.naturalWidth * 0.34, sh = sw * 168 / (cw - 36);
      const sx = Math.max(0, Math.min(im.naturalWidth - sw, q[0] * im.naturalWidth - sw / 2)), sy = Math.max(0, Math.min(im.naturalHeight - sh, q[1] * im.naturalHeight - sh * 0.45));
      c.drawImage(im, sx, sy, sw, sh, cx0 + 18, cy0 + 18, cw - 36, 168);
    }
    c.restore();
    /* 글자 */
    c.textAlign = 'center'; c.fillStyle = PAL.ui; c.font = `900 44px ${FONT}`;
    c.fillText(`${S.icon} ${m.name}`, W / 2, cy0 + 232);
    c.font = `800 22px ${FONT}`; c.fillStyle = '#7a6a5a';
    const info = _t('camp.info', { pre: m.season === 'summer' ? _t(m.idx % 2 === 1 ? 'camp.sunny' : 'camp.rainy') : '', peak: m.peak, top: m.top, sec: stageSec(m, CAMP.dk), cap: bagCap() });
    fitFont(c, info, 800, 22, cw - 40); c.fillText(info, W / 2, cy0 + 266);
  }
});

function bonusBtns(m) {
  const b = bonusOpen();
  return ['dawn', 'night'].map(k => {
    const n = stars(m.id, k), sub = b ? (n ? '★'.repeat(n) : _t('camp.bonus')) : _t('camp.locked', { n: bonusLeft() });
    return '<button class="btn ' + (k === 'dawn' ? 'sun' : 'paper') + '" data-bonus="' + k + '" ' + (b ? '' : 'disabled') + ' style="display:flex;flex-direction:column;align-items:center;font-size:' + (LANG === 'en' ? 16 : 19) + 'px;padding:10px 6px;line-height:1.15;opacity:' + (b ? 1 : 0.55) + ';' + (k === 'night' ? 'background:#3b3f7a;color:#fff' : '') + '">' + DIFF[k].star + ' ' + DIFF[k].name + '<small style="display:block;font-size:12px;opacity:.85">' + sub + '</small></button>';
  }).join('');
}

function renderCamp() {
  const box = $('#campBox'); if (!box) return;
  const m = MTN[CAMP.mid], D = DIFF[CAMP.dk], open = mountainOpen(m);
  const col = CAMP.dk === 'easy' ? '#bff0c8' : CAMP.dk === 'normal' ? '#ffe27a' : '#ffb3a7';
  const note = !open
    ? _t(CAMP.dk === 'normal' ? 'camp.lockNormal' : 'camp.lockHard')
    : needGear(m) ? `<b style="color:#a3261c">${_t('camp.needGear', { label: GATES[m.season].label })}</b> <button id="campShop" class="btn sm sky" style="pointer-events:auto;margin-left:8px">${_t('camp.getGear')}</button>`
    : _t(CAMP.dk === 'hard' ? 'camp.noteHard' : CAMP.dk === 'normal' ? 'camp.noteNormal' : 'camp.noteEasy');
  box.innerHTML = `
    <div class="campNote" style="position:absolute;left:50%;top:${54 + 334}px;transform:translateX(-50%);width:560px;display:flex;align-items:center;gap:16px;padding:14px 22px;border-radius:20px;border:4px solid #4a2c1a;background:${col};box-sizing:border-box;pointer-events:none">
      <div style="font:900 26px ${FONT};color:#4a2c1a">${D.star} ${D.name}</div>
      <div style="font:800 15px ${FONT};color:#6b5544;text-align:left;line-height:1.25">${note}</div>
    </div>
    <div class="campBonus" style="position:absolute;left:${W / 2 + 326}px;top:112px;width:150px;display:flex;flex-direction:column;gap:10px;pointer-events:auto">${bonusBtns(m)}</div>
    <div class="campBtns" style="position:absolute;left:50%;top:${54 + 400}px;transform:translateX(-50%);display:flex;gap:14px;pointer-events:auto">
      <button id="campBack" class="btn paper" style="font-size:22px;padding:12px 26px">${_t('camp.back')}</button>
      <button id="campGo" class="btn sun" ${open ? '' : 'disabled'} style="font-size:26px;padding:14px 52px;opacity:${open ? 1 : .5}">${_t('camp.go')}</button>
    </div>`;
  const gob = $('#campGo'); if (gob) gob.onclick = () => {
    if (!mountainOpen(m)) { sfx('nope'); toast(_t('camp.needPrev')); return; }
    audioWake(); sfx('click'); state.sel = { m: m.id, d: CAMP.dk }; startPlay(m.id, CAMP.dk);
  };
  box.querySelectorAll('[data-bonus]').forEach(b => b.onclick = () => { const k = b.dataset.bonus; if (!bonusOpen()) { sfx('nope'); toast(_t('camp.needAll')); return; } audioWake(); sfx('click'); state.sel = { m: m.id, d: k }; startPlay(m.id, k); });
  const cs = $('#campShop'); if (cs) cs.onclick = () => { sfx('click'); state.season = m.season; go('shop', { tab: 'shop', from: 'camp', filter: m.season === 'summer' ? 'shoes' : 'tool' }); };
  const bb = $('#campBack'); if (bb) bb.onclick = () => { sfx('click'); go('worldmap'); };
}
