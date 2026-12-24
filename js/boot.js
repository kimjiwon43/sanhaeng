'use strict';
/* 부팅: 디버그 경로(#shot=…, window.__dbg)와 첫 화면. 모든 화면 등록 뒤에 로드한다. */
(function boot() {
  const css = { '--ink': PAL.ui }; for (const k in css) document.documentElement.style.setProperty(k, css[k]);
  $('#btnMute').textContent = muted ? '🔇' : '🔊'; applyI18n(); fit();
  window.__dbg = { state, DBG, get G() { return G; }, get RESULT() { return RESULT; }, go, startPlay, jumpPress, floorAt, slideDown, togglePause, gY, genStage, SETS, GEAR, MOUNTAINS, BAL, DIFF, stageLen, stageSec,
    sim(sec) { for (let i = 0; i < sec * 60; i++) step(1 / 60); return G ? { px: Math.round(G.px), hp: Math.round(G.hp), ph: G.phase } : state.screen; }, step, tp(x) { G.px = x; G.camX = x - CAMLEAD; G.camY = gY(x) - BAL.camBaseY; if (x > G.st.restX) G.restTaken = true; G.st.events.forEach(e => { if (e.x < x - 50) e.done = true; }); }, setHp(v) { G.hp = v; } };
  const h = location.hash.slice(1), P = h ? Object.fromEntries(h.split('&').map(s => s.split('=').map(decodeURIComponent))) : {};
  if (P.shot) {
    NOSAVE = true; state.save = freshSave(); state.save.gender = P.shot === 'gender' ? null : (P.g || 'f'); if (P.season) state.season = P.season;
    if (P.gear) { state.save.gear = P.gear.split(','); state.save.equipped.gear = state.save.gear.slice(0, 3); }
    if (P.set) { state.save.owned.push(P.set); state.save.equipped.set = P.set; }
    if (P.sheet) DBG.sheet = true; if (P.unlock) DBG.unlockAll = true; if (P.auto) DBG.auto = true;
    if (P.clear) { const m = MTN[P.clear]; state.save.cleared[m.id] = { easy: 3 }; }
    const sh = P.shot;
    if (sh === 'gender') go('gender'); else if (sh === 'lobby') go('lobby'); else if (sh === 'map') { if (P.m) state.sel = { m: P.m, d: P.d || 'easy' }; go('map'); }
    else if (sh === 'shop') { go('shop', { tab: P.tab || 'shop' }); }
    else if (sh === 'play') { state.season = MTN[P.m].season; startPlay(P.m, P.d || 'easy'); if (P.tp) { const ev = G.st.events.find(e => e.id === P.tp); const zt = P.tp.startsWith('zone:') ? G.st.zones.find(z => z.t === P.tp.slice(5)) : null; const x = zt ? zt.x - 250 : P.tp === 'gate' ? G.st.gate.x - 900 : P.tp === 'x' ? +P.x : ev ? ev.x - 350 : 3000; __dbg.tp(x); } }
    else if (sh === 'result') { const m = MTN[P.m || 'bukhan']; RESULT = { kind: P.kind || 'clear', m, dk: P.d || 'easy', stars: 3, hpPct: 0.7, acPct: 0.9, gain: 168, shards: 6, stickers: { squirrel: 1, hare: 1 }, badges: 1, evLog: [() => _t('fork.tookLoop'), () => _t('ev.spring'), () => _t('log.animal', { name: ANIMAL_NAME.hare })], sec: 83, date: new Date(), gate: GATES[m.season] }; state.season = m.season; go('result'); }
    if (P.sim && G) __dbg.sim(+P.sim);
  } else go('title');
  requestAnimationFrame(frame);
  /* 첫 터치에서 전체화면 + 가로 고정(폰에서만, 거부돼도 무시) */
  addEventListener('pointerdown', function once() { removeEventListener('pointerdown', once); if (!matchMedia('(pointer:coarse)').matches) return; try { const el = document.documentElement; (el.requestFullscreen ? el.requestFullscreen() : Promise.reject()).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { }); } catch (e) { } }, { once: true });
})();
