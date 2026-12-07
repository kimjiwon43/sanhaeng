'use strict';
/* 화면: 타이틀. 아직 월드맵·캠프가 없어서 바로 첫 산(북한산·쉬움)으로 들어간다. */
Screens.register('title', {
  html: `
<style>
#scr-title{--ttl-ink:#4a3b47}
#scr-title #ttlWrap{position:absolute;left:0;right:0;bottom:22px;display:flex;flex-direction:column;align-items:center;gap:14px}
#scr-title #ttlLogo{font-size:104px;font-weight:900;letter-spacing:8px;color:#fff;line-height:1;text-shadow:0 7px 0 #4a3b47,0 14px 26px rgba(40,60,50,.28)}
#scr-title #ttlSub{font-size:26px;font-weight:800;color:#4a3b47;background:rgba(255,255,255,.88);padding:9px 24px;border-radius:999px;box-shadow:0 4px 0 rgba(74,59,71,.25)}
#scr-title #ttlStart{position:absolute;left:50%;bottom:62px;transform:translateX(-50%);font-size:30px;font-weight:900;padding:18px 52px}
#scr-title #ttlBarWrap{width:280px;height:18px;border-radius:9px;background:rgba(255,255,255,.55);border:3px solid #4a3b47;overflow:hidden;margin-top:6px}
#scr-title #ttlBar{width:0;height:100%;border-radius:9px;background:linear-gradient(90deg,#ffd23f,#ff9d5c);transition:width .12s linear}
</style>
<div id="ttlWrap"><div id="ttlBarWrap"><div id="ttlBar"></div></div></div>
<button id="ttlStart" class="btn sun" disabled style="opacity:.55">불러오는 중…</button>`,
  loadStart: 0,
  enter(life) {
    const b = $('#ttlStart'), bar = $('#ttlBar');
    const arrive = () => { b.disabled = false; b.style.opacity = '1'; b.textContent = '시작하기'; if (bar) bar.style.width = '100%'; };
    const toMap = () => { audioWake(); sfx('click'); go('worldmap'); };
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
  primary() { if (!$('#ttlStart').disabled) go('worldmap'); },
  draw(c) {
    if (!ArtImg.cover(c, 'assets/art/title.jpg', W, H, { cropB: 0.04, fy: 0.3 })) { c.fillStyle = '#bfe6f5'; c.fillRect(0, 0, W, H); }
  }
});
