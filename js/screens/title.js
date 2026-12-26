'use strict';
/* 화면: 타이틀. 아직 월드맵·캠프가 없어서 바로 첫 산(북한산·쉬움)으로 들어간다. */
/* 처음 온 사람은 지도를 거치지 않고 가장 쉬운 산에서 바로 걷는다. 두 번째부터는 지도로 간다. */
function ttlGo() {
  let first = false;
  try { first = !NOSAVE && !localStorage.getItem('sanhaeng_started') && !localStorage.getItem('sanhaeng_tut') && !Object.keys(state.save.cleared).length; localStorage.setItem('sanhaeng_started', '1'); } catch (e) { }
  if (!first) { go('worldmap'); return; }
  const m = MOUNTAINS[0]; state.season = m.season; state.sel = { m: m.id, d: m.diff }; startPlay(m.id, m.diff);
}
Screens.register('title', {
  html: `
<style>
#scr-title{--ttl-ink:#4a3b47}
#scr-title #ttlWrap{position:absolute;left:0;right:0;bottom:22px;display:flex;flex-direction:column;align-items:center;gap:14px}
#scr-title #ttlLogo{font-size:104px;font-weight:900;letter-spacing:8px;color:#fff;line-height:1;text-shadow:0 7px 0 #4a3b47,0 14px 26px rgba(40,60,50,.28)}
#scr-title #ttlSub{font-size:26px;font-weight:800;color:#4a3b47;background:rgba(255,255,255,.88);padding:9px 24px;border-radius:999px;box-shadow:0 4px 0 rgba(74,59,71,.25)}
#scr-title #ttlStart{position:absolute;left:50%;bottom:62px;transform:translateX(-50%);font-size:30px;font-weight:900;padding:18px 52px}
#scr-title #ttlBarWrap{width:280px;height:18px;border-radius:9px;background:rgba(255,255,255,.55);border:3px solid #4a3b47;overflow:hidden;margin-top:6px}
#scr-title #ttlEn{position:absolute;display:none;transform:translate(-50%,-50%);white-space:nowrap;font-size:22px;font-weight:900;color:#4a2c1a;background:#fff8e5;border:3px solid #4a2c1a;border-radius:999px;padding:7px 22px 8px;box-shadow:0 4px 0 rgba(74,44,26,.3);pointer-events:none}
#scr-title #ttlBar{width:0;height:100%;border-radius:9px;background:linear-gradient(90deg,#ffd23f,#ff9d5c);transition:width .12s linear}
</style>
<div id="ttlWrap"><div id="ttlBarWrap"><div id="ttlBar"></div></div></div>
<div id="ttlEn" data-i18n="title.sub"></div>
<button id="ttlStart" class="btn sun" disabled style="opacity:.55" data-i18n="title.loading"></button>`,
  loadStart: 0,
  enter(life) {
    const b = $('#ttlStart'), bar = $('#ttlBar');
    const arrive = () => { b.disabled = false; b.style.opacity = '1'; b.dataset.i18n = 'title.start'; b.textContent = _t('title.start'); if (bar) bar.style.width = '100%'; };
    const toMap = () => { audioWake(); sfx('click'); ttlGo(); };
    if (b) b.onclick = () => { if (!b.disabled) toMap(); };
    life.on(window, 'keydown', e => {
      if ((e.code === 'Enter' || e.code === 'Space') && !state.busy && b && !b.disabled) { e.preventDefault(); toMap(); }
    });
    /* 그림·스프라이트가 준비될 때까지 진행바를 채운다 */
    let p = 0;
    const tick = () => {
      const ready = typeof HeroSprite !== 'undefined' && HeroSprite.isReady();
      p = Math.min(100, p + (ready ? 14 : 5));
      if (bar) bar.style.width = p + '%';
      if (p < 100) life.timeout(tick, 55); else arrive();
    };
    life.timeout(tick, 60);
  },
  primary() { if (!$('#ttlStart').disabled) ttlGo(); },
  draw(c) {
    const sub = $('#ttlEn');
    /* 세로 화면: 제목이 잘리지 않는 만큼만 키우고, 아래는 언덕 색으로 잇는다 */
    const ah = PT ? Math.min(H, 930) : H;
    if (!ArtImg.cover(c, 'assets/art/title.jpg', W, ah, { cropB: 0.04, fy: 0.3, fx: PT ? 0.53 : 0.5 })) { c.fillStyle = '#bfe6f5'; c.fillRect(0, 0, W, H); sub.style.display = 'none'; return; }
    if (H > ah) { const g = c.createLinearGradient(0, ah - 130, 0, H); g.addColorStop(0, 'rgba(158,203,98,0)'); g.addColorStop(130 / (H - ah + 130), '#9ecb62'); g.addColorStop(1, '#6fa650'); c.fillStyle = g; c.fillRect(0, ah - 130, W, H - ah + 130);
      [[60, 0.72, 4, 190], [660, 0.66, 3, 170], [120, 0.95, 3, 230], [610, 0.97, 4, 260], [360, 0.7, 4, 130]].forEach(([x, y, i, w]) => Sprites.stand(c, 'trees-spring', i, x, H * y, w, w)); }
    /* 영어: 그림 속 한글 부제 자리에 영어 이름표를 얹는다 */
    const [x, y] = ArtImg.map(0.5, 0.577); sub.style.display = LANG === 'en' ? 'block' : 'none'; sub.style.left = x + 'px'; sub.style.top = y + 'px';
  }
});
