'use strict';
/* ===== 설정: 소리 · 배경음악 · 언어 · 조작법 =====
   지도와 일시정지 화면에서 연다. 값은 기기에 저장한다(게임 진행 저장과는 따로). */
function helpHtml() {
  const k = KEYS ? 'keys' : 'touch';
  return `<h2>${_t('help.title')}</h2><p>${_t('help.sub.' + k)}</p>
    <section>${_t('help.jumpKey.' + k)} <b>${_t('help.jump')}</b></section>
    <section>${_t('help.slideKey.' + k)} <b>${_t('help.slide')}</b></section>
    <section>${_t('help.forkKey.' + k)} <b>${_t('help.fork')}</b></section>`;
}
function closeSettings() { const o = document.getElementById('settingsOv'); if (o) o.remove(); }
function openSettings(help) {
  closeSettings();
  const ov = el('div'); ov.id = 'settingsOv'; ov.setAttribute('data-ui', '');
  const card = el('div', 'setCard'); card.setAttribute('role', 'dialog'); ov.appendChild(card);
  const button = (cls, text, fn) => { const b = el('button', 'btn sm ' + cls, text); b.onclick = () => { fn(); sfx('click'); }; return b; };
  if (help) {
    card.innerHTML = helpHtml();
    const foot = el('footer'); foot.appendChild(button('sun', _t('set.close'), () => openSettings())); card.appendChild(foot);
  } else {
    card.appendChild(el('h2', null, _t('set.title')));
    const row = (label, ...btns) => { const r = el('section'); r.appendChild(el('span', null, label)); const g = el('div'); g.append(...btns); r.appendChild(g); card.appendChild(r); };
    const sound = button(muted ? 'paper' : 'mint', _t(muted ? 'set.off' : 'set.on'), () => {
      muted = !muted; $('#btnMute').textContent = muted ? '🔇' : '🔊'; try { localStorage.setItem('sanhaeng_app_mute', muted ? '1' : '0'); } catch (e) { } audioWake(); openSettings();
    });
    sound.id = 'setSound';
    const music = button(musicOff || muted ? 'paper' : 'mint', _t(musicOff || muted ? 'set.off' : 'set.on'), () => {
      musicOff = !musicOff; try { localStorage.setItem('sanhaeng_app_music', musicOff ? '0' : '1'); } catch (e) { } openSettings();
    });
    music.id = 'setMusic'; music.disabled = muted;
    const lang = (id, name) => { const b = button(LANG === id ? 'sun' : 'paper', name, () => { setLang(id); openSettings(); }); b.id = 'setLang-' + id; b.lang = id; return b; };
    row(_t('set.sound'), sound);
    row(_t('set.music'), music);
    if (metrics.ready) {
      const stats = button(metrics.on ? 'mint' : 'paper', _t(metrics.on ? 'set.on' : 'set.off'), () => { metrics.choose(!metrics.on); openSettings(); });
      stats.id = 'setStats';
      const info = button('paper', _t('set.privacy'), () => window.open('privacy.html', '_blank', 'noopener'));
      row(_t('set.stats'), stats, info);
    }
    row(_t('set.lang'), lang('ko', '한국어'), lang('en', 'English'));
    const foot = el('footer'); foot.append(button('sky', _t('set.help'), () => openSettings(true)), button('sun', _t('set.close'), closeSettings)); card.appendChild(foot);
  }
  STAGE.appendChild(ov);
  const first = card.querySelector('button'); if (KEYS && first) first.focus();
}
