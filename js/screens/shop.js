'use strict';
/* 화면: 옷장·상점(세트 의상, 장비) */
Screens.register('shop', {
  html: `
 <div id="shopRail"><button id="tabSet" class="btn sun on">👕<small>세트</small></button><button id="tabGear" class="btn sun">🎒<small>장비</small></button></div>
 <div id="shopInfo" class="panel"></div>
 <div id="carousel"></div>
`,
  enter() { SHOP.prev = state.save.equipped.set; renderShop(); },
  draw(c, S) { drawScene(c, S, 360); const s = SET[SHOP.prev]; drawHiker(c, 300 + OX, 336, 1.62, { gender: state.save.gender || 'm', set: s, pose: SHOP.cheerT > 0 ? 'cheer' : 'idle', t: T }); },
  tick(dt) { SHOP.cheerT = Math.max(0, SHOP.cheerT - dt); }
});
const SHOP = { tab: 'set', prev: 'base', cheerT: 0, focus: null };
$('#tabSet').onclick = () => { SHOP.tab = 'set'; sfx('click'); renderShop(); }; $('#tabGear').onclick = () => { SHOP.tab = 'gear'; sfx('click'); renderShop(); };
const miniIco = h => h.replace('class="ico"', 'class="ico" style="width:26px;height:26px;vertical-align:middle;margin:-4px 2px 0 0;filter:none"');
const I_AC = `<svg class="ico" viewBox="0 0 32 32"><path d="M16 29c-6 0-9-5-9-10h18c0 5-3 10-9 10z" fill="#d6965a" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M5 18c0-6 5-10 11-10s11 4 11 10z" fill="#8f5a32" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M16 8V4" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M9 14q3-3 6-3" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="12" cy="23" r="1.8" fill="#3b2a38"/><circle cx="20" cy="23" r="1.8" fill="#3b2a38"/><circle cx="9.4" cy="25.6" r="2" fill="#ff8a9a" opacity=".75"/><circle cx="22.6" cy="25.6" r="2" fill="#ff8a9a" opacity=".75"/><path d="M14.4 25.6q1.6 1.8 3.2 0" stroke="#3b2a38" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`, I_ST = `<svg class="ico" viewBox="0 0 32 32"><path d="M16 3.5l3.6 8 8.7.8-6.6 5.8 2 8.5L16 22l-7.7 4.6 2-8.5-6.6-5.8 8.7-.8z" fill="#ffd23f" stroke="#4a3b47" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="12.6" cy="16" r="1.7" fill="#3b2a38"/><circle cx="19.4" cy="16" r="1.7" fill="#3b2a38"/><circle cx="10.4" cy="19" r="1.8" fill="#ff8a9a" opacity=".8"/><circle cx="21.6" cy="19" r="1.8" fill="#ff8a9a" opacity=".8"/><path d="M14.5 18.8q1.5 1.7 3 0" stroke="#3b2a38" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>`;
function priceLabel(s) { return s.currency === 'star' ? `${miniIco(I_ST)}${s.price}` : s.starPrice ? `${miniIco(I_AC)}${s.price} / ${miniIco(I_ST)}${s.starPrice}` : `${miniIco(I_AC)}${s.price}`; }
function drawFace(cv_, s, gender) { const c = cv_.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, 58, 58); drawHiker(c, 29, 84, 0.6, { gender, set: s, pose: 'idle', t: 0, shadow: false }); }
function renderShop() {
  const sg = state.save; $('#tabSet').classList.toggle('on', SHOP.tab === 'set'); $('#tabGear').classList.toggle('on', SHOP.tab === 'gear');
  const car = $('#carousel'), keep = car.scrollLeft; car.innerHTML = '';
  if (SHOP.tab === 'set') SETS.forEach(s => {
    const owned = sg.owned.includes(s.id), eq = sg.equipped.set === s.id; const r = { '일반': 1, '레어': 2, '에픽': 3, '전설': 4 }[s.rarity];
    const c = el('div', `card r${r}` + (SHOP.prev === s.id ? ' sel' : ''));
    const cvf = el('canvas'); cvf.width = 116; cvf.height = 116;
    const top = el('div', 'top'); top.appendChild(cvf); top.appendChild(el('div', 'nm', `${s.name}<br><span style="font-size:14px;color:${PAL.rar[s.rarity]}">${s.rarity}</span>`));
    c.appendChild(top); if (s.season) c.appendChild(el('span', 'sea', SEASONS[s.season].icon)); c.appendChild(el('div', 'ab', s.ability.text));
    const b = el('button', 'btn buy ' + (eq ? 'mint' : owned ? 'sky' : s.currency === 'star' ? 'plum' : 'sun'), eq ? '착용중' : owned ? '착용' : priceLabel(s)); b.style.fontSize = (!owned && s.starPrice) ? '17px' : '23px'; b.style.padding = '0 4px'; b.style.whiteSpace = 'nowrap';
    b.onclick = ev => { ev.stopPropagation(); audioWake(); buySet(s, b); };
    c.appendChild(b); c.onclick = () => { audioWake(); tryOn(s.id); }; car.appendChild(c); drawFace(cvf, s, sg.gender || 'm');
  });
  else GEAR.forEach(g => {
    const owned = sg.gear.includes(g.id), eq = sg.equipped.gear.includes(g.id); const c = el('div', 'card r1' + (SHOP.focus === g.id ? ' sel' : ''));
    const need = Object.values(GATES).find(x => x.gear === g.id);
    c.appendChild(el('div', 'top', `<div style="font-size:44px;width:58px;text-align:center">${g.icon}</div><div class="nm">${g.name}${need ? `<br><span style="font-size:13px;color:#d94f45">어려움 필수(${SEASONS[Object.keys(GATES).find(k => GATES[k] === need)].name})</span>` : ''}</div>`));
    c.appendChild(el('div', 'ab', g.desc)); const b = el('button', 'btn buy ' + (eq ? 'mint' : owned ? 'sky' : 'sun'), eq ? '장착중(해제)' : owned ? '장착' : `${miniIco(I_AC)}${g.price}`); b.style.fontSize = '22px';
    b.onclick = ev => { ev.stopPropagation(); audioWake(); buyGear(g, b); }; c.appendChild(b); car.appendChild(c);
  });
  car.scrollLeft = keep; if (SHOP.focus) { const i = GEAR.findIndex(g => g.id === SHOP.focus); car.scrollLeft = Math.max(0, i * 226 - 200); SHOP.focus = null; }
  renderShopInfo();
}
function renderShopInfo() {
  const sg = state.save, box = $('#shopInfo');
  if (SHOP.tab === 'set') { const s = SET[SHOP.prev], owned = sg.owned.includes(s.id);
    box.innerHTML = `<h2>${s.name}<span class="rar" style="background:${PAL.rar[s.rarity]}">${s.rarity}</span></h2><p>${s.season ? SEASONS[s.season].icon + ' ' + SEASONS[s.season].name + ' 산에서 능력이 작동해요' : '모든 산에서 입을 수 있어요'}<br><b>✨ ${s.ability.text}</b></p><p style="opacity:.7;font-size:17px">${owned ? (sg.equipped.set === s.id ? '지금 입고 있어요' : '보유 중 · 아래 버튼으로 착용') : '카드를 탭하면 입어볼 수 있어요 (구매 전 미리보기)'}</p>`; }
  else { box.innerHTML = `<h2>장비 슬롯 <span style="font-size:22px">${sg.equipped.gear.length}/3</span></h2><div id="slots"></div><p style="font-size:17px;opacity:.75;margin:8px 0 0">어려움은 필수 장비가 한 칸을 차지해요</p>`;
    const sl = $('#slots'); for (let i = 0; i < 3; i++) { const id = sg.equipped.gear[i], d = el('div', 'slot', id ? `<b>${GEARBY[id].icon}</b>${GEARBY[id].name}` : '<b style="opacity:.3">＋</b>비어 있음'); if (id) d.onclick = () => { sg.equipped.gear.splice(i, 1); persist(); sfx('click'); renderShop(); }; sl.appendChild(d); } }
}
function tryOn(id) { SHOP.prev = id; SHOP.tab = 'set'; sfx('click'); burst(300 + OX, 190, 8, '#ffffff', 160, 'spark', true); SHOP.cheerT = 0.6; document.querySelectorAll('#carousel .card').forEach((c, i) => c.classList.toggle('sel', SETS[i].id === id)); renderShopInfo(); }
function buySet(s, btn) {
  const sg = state.save; SHOP.prev = s.id;
  if (sg.owned.includes(s.id)) { sg.equipped.set = s.id; persist(); sfx('click'); toast(`${s.name} 착용!`); SHOP.cheerT = 1; burst(300 + OX, 190, 14, '#ffe27a', 220, 'spark', true); renderShop(); return; }
  let ok = false;
  if (s.currency === 'star') { if (sg.stars >= s.price) { sg.stars -= s.price; ok = true; } else toastNo(btn, '별조각이 부족해요'); }
  else if (sg.acorns >= s.price) { sg.acorns -= s.price; ok = true; }
  else if (s.starPrice && sg.stars >= s.starPrice) { sg.stars -= s.starPrice; ok = true; }
  else toastNo(btn, '도토리가 부족해요');
  if (ok) { sg.owned.push(s.id); persist(); sfx('buy'); toast('구매 완료! 반짝✨'); SHOP.cheerT = 1.4; for (let i = 0; i < 4; i++) burst(300 + OX + (i - 1.5) * 50, 170 + (i % 2) * 40, 8, ['#ffe27a', '#ff9aa2', '#9fe0ff', '#fff'][i], 240, 'spark', true); renderShop(); }
}
function toastNo(btn, msg) { sfx('nope'); toast(msg); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); }
function buyGear(g, btn) {
  const sg = state.save;
  if (!sg.gear.includes(g.id)) { if (sg.acorns < g.price) return toastNo(btn, `도토리가 ${g.price - sg.acorns}개 부족해요`); sg.acorns -= g.price; sg.gear.push(g.id); persist(); sfx('buy'); toast(`${g.name} 구매!`); burst(300 + OX, 200, 10, '#ffe27a', 200, 'spark', true); }
  else if (sg.equipped.gear.includes(g.id)) { sg.equipped.gear = sg.equipped.gear.filter(x => x !== g.id); sfx('click'); }
  else { if (sg.equipped.gear.length >= 3) return toastNo(btn, '장비 칸이 가득 찼어요 (3칸)'); sg.equipped.gear.push(g.id); sfx('click'); toast(`${g.name} 장착!`); }
  persist(); renderShop();
}
