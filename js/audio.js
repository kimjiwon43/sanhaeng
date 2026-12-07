'use strict';
/* ===== 소리: 효과음 추가 + 산마다 다른 배경음악(WebAudio 합성) =====
   외부 음원 파일 없이 코드로 만든다. 계절이 음계·악기·빠르기를 정하고, 산 이름이 멜로디 씨앗을 정해 산마다 다른 곡이 된다.
   일출·야간 산행은 각각 새소리 / 풀벌레 소리가 깔린다. 구조 헬기·사이렌·착지·스퍼트 소리도 여기서 만든다. */
function nzAt(d, v, lp, delay, hp) {
  if (!AC || muted) return; const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = lp; g.gain.value = v;
  s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(AC.currentTime + (delay || 0));
}
Object.assign(SFX, {
  land: () => { nzAt(0.12, 0.12, 500); tone(130, 0.1, 'sine', 0.1, -40); },
  whoosh: () => { nzAt(0.35, 0.12, 2400, 0, true); tone(300, 0.3, 'sawtooth', 0.03, 600); },
  siren: () => { for (let i = 0; i < 4; i++) { tone(780, 0.18, 'square', 0.05, 0, i * 0.4); tone(560, 0.18, 'square', 0.05, 0, i * 0.4 + 0.2); } },
  heli: () => { for (let i = 0; i < 26; i++) { nzAt(0.07, 0.16, 240, i * 0.085); tone(70, 0.07, 'sawtooth', 0.05, 0, i * 0.085); } },
  rescued: () => { [523, 659, 784].forEach((f, i) => tone(f, 0.3, 'triangle', 0.09, 0, i * 0.14)); },
  chirp: () => { const f = 2400 + Math.random() * 900; tone(f, 0.07, 'sine', 0.04, 500); tone(f + 300, 0.08, 'sine', 0.04, -300, 0.09); },
  cricket: () => { for (let i = 0; i < 3; i++) tone(4300, 0.05, 'sine', 0.025, 0, i * 0.07); },
  stomp: () => { nzAt(0.08, 0.1, 400); tone(100, 0.08, 'sine', 0.08, -30); }
});
/* 알림: 터치로 AC 가 켜진 뒤에야 소리가 난다 */
addEventListener('pointerdown', () => { audioWake(); }, { passive: true });
const btnMuteEl = document.getElementById('btnMute');
if (btnMuteEl) btnMuteEl.addEventListener('click', e => { e.stopPropagation(); muted = !muted; btnMuteEl.textContent = muted ? '🔇' : '🔊'; try { localStorage.setItem('sanhaeng_app_mute', muted ? '1' : '0'); } catch (x) { } if (!muted) audioWake(); });

const Music = (() => {
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
  /* 계절마다 음계·빠르기·악기·드럼 패턴·코드 진행이 모두 다르다 */
  const SEASON = {
    spring: { scale: [0, 2, 4, 7, 9], bpm: 126, lead: 'triangle', bass: 'triangle', root: 60, prog: [0, -3, -7, -5], chord: [0, 4, 7], swing: 0,
      K: [0, 8, 10], S: [4, 12], H: [0, 2, 4, 6, 8, 10, 12, 14], O: [], bassP: [0, 6, 8, 14], arp: 'pluck', dens: 0.6 },
    summer: { scale: [0, 2, 4, 7, 9, 10], bpm: 138, lead: 'square', bass: 'sawtooth', root: 57, prog: [0, 5, 0, -2], chord: [0, 4, 7, 10], swing: 0,
      K: [0, 4, 8, 12], S: [4, 12], H: [1, 3, 5, 7, 9, 11, 13, 15], O: [2, 6, 10, 14], bassP: [0, 3, 6, 8, 10, 13], arp: 'stab', dens: 0.62 },
    fall: { scale: [0, 3, 5, 7, 10], bpm: 112, lead: 'triangle', bass: 'sine', root: 55, prog: [0, -4, -2, -5], chord: [0, 3, 7], swing: 0.3,
      K: [0, 6, 8, 11], S: [4, 12], H: [0, 2, 4, 6, 8, 10, 12, 14], O: [], bassP: [0, 8, 12], arp: 'strum', dens: 0.55 },
    winter: { scale: [0, 2, 4, 6, 7, 11], bpm: 124, lead: 'sine', bass: 'sine', root: 64, prog: [0, 4, 5, 7], chord: [0, 4, 7, 11], swing: 0,
      K: [0, 8], S: [12], H: [], O: [], bassP: [0, 8], arp: 'bells', dens: 0.5 }
  };
  const hash = s => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rngOf = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  let cur = null, timer = null, nextT = 0, stepI = 0, bus = null, key = '', nbuf = null;
  function buildTheme(season, id, idx, mode, calm) {
    const base = SEASON[season] || SEASON.spring, rnd = rngOf(hash(id + mode)), th = Object.assign({}, base);
    th.root = base.root + (hash(id) % 5) - 2; th.bpm = (base.bpm + idx * 2) * (calm ? 0.8 : 1); th.calm = calm; th.mode = mode; th.density = (calm ? 0.35 : base.dens);
    th.drum = calm ? 0 : mode === 'night' ? 0.3 : mode === 'dawn' ? 0.6 : 1;
    if (mode === 'night') { th.scale = [0, 3, 5, 7, 10]; th.chord = [0, 3, 7]; th.bpm *= 0.82; th.lead = 'sine'; th.density = 0.4; th.arp = 'none'; }
    if (mode === 'dawn') { th.scale = [0, 2, 4, 7, 9]; th.chord = [0, 4, 7]; th.bpm *= 0.9; th.lead = 'triangle'; th.arp = 'pluck'; }
    const mk = (dens) => { const p = []; let d = 2 + Math.floor(rnd() * 3); for (let i = 0; i < 16; i++) { if (i % 4 === 0 || (i % 2 === 0 && rnd() < dens) || rnd() < dens * 0.4) { d = Math.max(0, Math.min(th.scale.length * 2 - 1, d + Math.floor(rnd() * 5) - 2)); p.push(d); } else p.push(-1); } return p; };
    th.A = mk(th.density); th.B = mk(th.density + 0.1);
    return th;
  }
  const degMidi = (th, d) => { const n = th.scale.length; return th.root + 12 * Math.floor(d / n) + th.scale[((d % n) + n) % n]; };
  function note(f, t0, d, type, v) { const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + d + 0.03); }
  function nz(t0, d, type, fq, v, q) { if (!nbuf) { nbuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const ch = nbuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; } const s = AC.createBufferSource(), g = AC.createGain(), f = AC.createBiquadFilter(); f.type = type; f.frequency.value = fq; if (q) f.Q.value = q; s.buffer = nbuf; g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); s.connect(f); f.connect(g); g.connect(bus); s.start(t0, Math.random() * 0.5, d + 0.02); }
  function kick(t0, v) { const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(150, t0); o.frequency.exponentialRampToValueAtTime(42, t0 + 0.13); g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.2); o.connect(g); g.connect(bus); o.start(t0); o.stop(t0 + 0.22); }
  function snare(t0, v) { nz(t0, 0.12, 'bandpass', 1900, v, 0.8); note(200, t0, 0.07, 'triangle', v * 0.5); }
  function hatc(t0, v, open) { nz(t0, open ? 0.14 : 0.035, 'highpass', 7000, v); }
  function bells(t0, v) { nz(t0, 0.07, 'highpass', 8500, v * 0.8); note(3520, t0, 0.18, 'sine', v * 0.5); note(5274, t0, 0.14, 'sine', v * 0.3); }
  function schedule() {
    if (!cur || !AC || muted) { if (AC && nextT < AC.currentTime) nextT = AC.currentTime + 0.1; return; }
    const th = cur, sl = 60 / th.bpm / 4; while (nextT < AC.currentTime + 0.25) {
      const bar = Math.floor(stepI / 16) % 4, i = stepI % 16, pat = (bar === 2 ? th.B : th.A), d = pat[i];
      const t0 = nextT + (i % 2 === 1 ? th.swing * sl : 0), off = th.prog[bar], dr = th.drum;
      if (d >= 0) { const m = degMidi(th, d) + (bar === 3 && i >= 12 ? 12 : 0); note(mtof(m), t0, sl * (th.lead === 'square' ? 1.6 : 2.6), th.lead, th.lead === 'square' ? 0.03 : 0.05); if (th.arp === 'bells' && i % 4 === 0) note(mtof(m + 12), t0, sl * 4, 'sine', 0.03); }
      if (th.bassP.includes(i) && (!th.calm || i % 8 === 0)) { const alt = (th.arp === 'stab' && i % 6 === 0 && i > 0) ? 12 : 0; note(mtof(th.root - 24 + off + alt), t0, sl * (th.bass === 'sine' ? 5 : 2.2), th.bass, th.bass === 'sawtooth' ? 0.055 : 0.1); }
      if (!th.calm && th.arp !== 'none') {
        const ch = th.chord, cn = ch[(stepI >> 1) % ch.length];
        if (th.arp === 'pluck' && i % 2 === 0) note(mtof(th.root + 12 + off + cn), t0, sl * 1.8, 'triangle', 0.022);
        else if (th.arp === 'stab' && i % 4 === 2) ch.forEach(c => note(mtof(th.root + off + c), t0, sl * 1.1, 'square', 0.013));
        else if (th.arp === 'strum' && (i === 0 || i === 6 || i === 8 || i === 14)) ch.forEach((c, k) => note(mtof(th.root + off + c), t0 + k * 0.022, sl * 3, 'triangle', 0.028));
        else if (th.arp === 'bells' && i % 2 === 0) note(mtof(th.root + 24 + off + cn), t0, sl * 3, 'sine', 0.02);
      }
      if (dr > 0) {
        if (th.K.includes(i)) kick(t0, 0.17 * dr);
        if (th.S.includes(i)) snare(t0, 0.07 * dr);
        if (th.H.includes(i)) hatc(t0, 0.03 * dr * (i % 4 === 0 ? 1 : 0.6));
        if (th.O.includes(i)) hatc(t0, 0.035 * dr, true);
        if (th.arp === 'bells' && i % 2 === 0) bells(t0, 0.03 * dr);
        if (bar === 3 && i >= 12 && th.arp !== 'bells') snare(t0, 0.05 * dr);
      }
      if (th.mode === 'night' && i % 5 === 3 && Math.random() < 0.7) for (let k = 0; k < 3; k++) note(4300 + (stepI % 3) * 80, t0 + k * 0.07, 0.04, 'sine', 0.012);
      if (th.mode === 'dawn' && i === 6 && bar % 2 === 0) { const f = 2300 + Math.random() * 900; note(f, t0, 0.07, 'sine', 0.025); note(f + 350, t0 + 0.1, 0.08, 'sine', 0.025); }
      nextT += sl; stepI++;
    }
  }
  function ensureBus() { if (!AC) return false; if (!bus) { bus = AC.createGain(); bus.gain.value = 0.6; bus.connect(AC.destination); } return true; }
  function start(th, k) { if (k === key && cur) return; key = k; cur = th; stepI = 0; nextT = AC ? AC.currentTime + 0.15 : 0; if (!timer) timer = setInterval(tick, 90); }
  function stop() { cur = null; key = ''; }
  function tick() {
    if (!AC) return; if (!ensureBus()) return;
    let target = 0.6; if (typeof G !== 'undefined' && G && cur && cur.mode !== 'menu') { if (G.phase === 'rest') target = 0.2; else if (G.phase === 'summit' || G.phase === 'down' || G.phase === 'retreat') target = 0; else if (G.sprint > 0) target = 0.8; }
    bus.gain.setTargetAtTime(muted ? 0 : target, AC.currentTime, 0.25); schedule();
  }
  function forScreen(name) {
    const season = (typeof state !== 'undefined' && state.season) || 'spring';
    if (name === 'play' && typeof G !== 'undefined' && G) { const m = G.m, mode = G.dk === 'night' ? 'night' : G.dk === 'dawn' ? 'dawn' : 'run'; const th = buildTheme(m.season, m.id, m.idx, mode, false); if (G.st && G.st.sunny && mode === 'run') th.bpm *= 1.07; if (m.season === 'summer' && G.st && !G.st.sunny && mode === 'run') { th.bpm *= 0.92; th.density *= 0.9; } start(th, 'play:' + m.id + ':' + mode); }
    else start(buildTheme(season, 'menu' + season, 0, 'menu', true), 'menu:' + season);
  }
  return { forScreen, stop, start, tick };
})();

/* ===== 날씨 소리 + 발소리: 비·바람·눈보라는 깔리는 소리, 걸음은 계절·바닥마다 다르다 ===== */
const Amb = (() => {
  let rain = null, wind = null, stepT = 0, scr = '', cicT = 0;
  function loop(filterType, freq, q) {
    const n = AC.sampleRate * 2, b = AC.createBuffer(1, n, AC.sampleRate), ch = b.getChannelData(0); let l = 0;
    for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; l = (l + 0.04 * w) / 1.04; ch[i] = filterType === 'bandpass' ? l * 7 : w; }
    const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; s.loop = true; f.type = filterType; f.frequency.value = freq; if (q) f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(AC.destination); s.start();
    return { g, f };
  }
  function ensure() { if (!AC) return false; if (!rain) { rain = loop('highpass', 3200); wind = loop('bandpass', 420, 0.7); } return true; }
  const click = (n, hp, v, spread) => { for (let i = 0; i < n; i++) nzAt(0.025 + Math.random() * 0.03, v, hp + Math.random() * hp * 0.5, Math.random() * (spread || 0.08), true); };
  function foot(season, tid, wet) {
    if (tid === 'ice') { nzAt(0.05, 0.1, 5200, 0, true); tone(2100 + Math.random() * 400, 0.09, 'sine', 0.03, -900); nzAt(0.16, 0.05, 2500, 0.03, true); }
    else if (tid === 'rainMud' || tid === 'thawMud') { nzAt(0.14, 0.2, 380); tone(170, 0.14, 'sine', 0.1, -90); tone(95, 0.2, 'sine', 0.07, 40, 0.08); nzAt(0.09, 0.06, 1500, 0.1, true); }
    else if (tid === 'wetRock') { nzAt(0.09, 0.14, 900); nzAt(0.07, 0.07, 3500, 0.02, true); }
    else if (tid === 'stones' || (tid && tid.indexOf('Stairs') > 0)) { nzAt(0.05, 0.13, 700); tone(260 + Math.random() * 40, 0.06, 'triangle', 0.06); }
    else if (season === 'fall') { click(5, 2600, 0.09, 0.1); nzAt(0.1, 0.07, 1400, 0, true); }
    else if (season === 'winter') { nzAt(0.13, 0.17, 2300); nzAt(0.06, 0.06, 5200, 0.02, true); tone(1100 + Math.random() * 200, 0.05, 'sine', 0.012, -300); }
    else if (season === 'summer') { nzAt(0.07, 0.12, 650); tone(110, 0.06, 'sine', 0.06, -30); }
    else { nzAt(0.07, 0.1, 800); nzAt(0.05, 0.04, 3200, 0.01, true); }
    if (wet && tid !== 'rainMud' && tid !== 'thawMud') { nzAt(0.08, 0.06, 4200, 0.02, true); tone(520, 0.05, 'sine', 0.02, 260, 0.02); }
  }
  function tick(dt) {
    if (!AC || !ensure()) return;
    const inPlay = scr === 'play' && typeof G !== 'undefined' && G && !G.paused && (G.phase === 'run' || G.phase === 'fork' || G.phase === 'rest');
    const T = AC.currentTime;
    const wRain = inPlay && G.shower > 0 ? 0.1 : (inPlay && G.S && G.S.id === 'summer' && !G.st.sunny ? 0.055 : 0);
    const wWind = inPlay ? (G.blizz > 0 ? 0.17 : G.wind > 0 ? 0.13 : (G.S && G.S.id === 'winter' ? 0.035 : 0.012)) : 0;
    rain.g.gain.setTargetAtTime(muted ? 0 : wRain, T, 0.35);
    wind.g.gain.setTargetAtTime(muted ? 0 : wWind, T, 0.5); wind.f.frequency.setTargetAtTime(380 + 160 * Math.sin(T * 0.7) + (inPlay && G.blizz > 0 ? 220 : 0), T, 0.3);
    if (inPlay && G.st && G.st.sunny && !muted) { cicT -= dt; if (cicT <= 0) { cicT = 0.5 + Math.random() * 0.5; for (let i = 0; i < 6; i++) nzAt(0.05, 0.022, 5200 + Math.random() * 600, i * 0.065, true); } }
    if (!inPlay || G.phase === 'rest' || muted) return;
    let fl = 0; try { fl = floorAt(G.px); } catch (e) { }
    if (G.z > fl + 1 || G.sliding || Math.abs(G.vx) < 80) { stepT = 0; return; }
    stepT -= dt * (G.sprint > 0 ? 1.45 : 1);
    if (stepT <= 0) { stepT = 0.27; let tid = 'dirt'; try { const z = zoneAt(G.px); if (z) tid = z.t; } catch (e) { } foot(G.S ? G.S.id : 'spring', tid, G.shower > 0); }
  }
  stepHooks.push(dt => tick(dt));
  return { tick, foot, setScreen(v) { scr = v; } };
})();
screenHooks.push(name => { Music.forScreen(name); Amb.setScreen(name); });

/* ===== 원스토어 앱 안에서: 일시정지·재개·종료·무음 모드를 게임에 전달한다 (SDK 연결은 index.html 의 module 스크립트) ===== */
addEventListener('os-pause', () => { try { if (typeof G !== 'undefined' && G && !G.paused && typeof togglePause === 'function') togglePause(true); if (AC) AC.suspend(); } catch (e) { } });
addEventListener('os-resume', e => { try { const d = e.detail || {}; if (typeof d.ringerSilent === 'boolean') { muted = d.ringerSilent; if (btnMuteEl) btnMuteEl.textContent = muted ? '🔇' : '🔊'; } if (AC && !muted) AC.resume(); } catch (x) { } });
addEventListener('os-exit', () => { try { if (typeof state !== 'undefined' && state.save) state.save(); } catch (e) { } });
addEventListener('os-init', e => { try { if (e.detail && e.detail.ringerSilent) { muted = true; if (btnMuteEl) btnMuteEl.textContent = '🔇'; } } catch (x) { } });
