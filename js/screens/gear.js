'use strict';
/* 화면: 장비 · 상점. 왼쪽에 주인공과 6칸(모자·상의·하의·신발·배낭·도구), 오른쪽에 내 장비/상점 목록.
   규칙(구매·강화·장착)은 items.js 의 Gear 가 하고, 이 화면은 보여 주고 누르는 일만 한다. */
const GR = { tab: 'own', filter: 'all', from: 'worldmap', sel: null, t: 0, flash: 0 };

Screens.register('gear', {
  html: `
<style>
#scr-gear{--ink:#4a2c1a}
#scr-gear .gTop{position:absolute;left:14px;right:14px;top:12px;display:flex;align-items:center;gap:12px}
#scr-gear .gTop .grow{flex:1}
#scr-gear .gTitle{font-size:34px}
#scr-gear .slot{position:absolute;width:78px;height:78px;border:4px solid var(--ink);border-radius:20px;background:#fffdf6;display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 5px 0 var(--ink)}
#scr-gear .slot canvas{width:62px;height:62px}
#scr-gear .slot .sn{position:absolute;left:50%;bottom:-22px;transform:translateX(-50%);font-size:15px;font-weight:900;color:#fff;-webkit-text-stroke:3px var(--ink);paint-order:stroke fill;white-space:nowrap}
#scr-gear .slot.empty{font-size:34px;color:#b9a48c}
#scr-gear .stat{position:absolute;left:3%;bottom:14px;width:44%;font-size:15px;line-height:1.35;color:var(--ink);background:rgba(255,253,246,.92);border:3px solid var(--ink);border-radius:16px;padding:8px 12px}
#scr-gear .panel{position:absolute;left:49%;right:14px;top:70px;bottom:14px;background:#fffaf0;border:4px solid var(--ink);border-radius:24px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 6px 0 #4a2c1a55}
#scr-gear .tabs{display:flex;gap:8px;padding:10px 12px 6px}
#scr-gear .tab{flex:1;min-height:44px;font-size:20px;font-weight:900;border:3px solid var(--ink);border-radius:22px;background:#efe6d2;color:var(--ink);cursor:pointer}
#scr-gear .tab.on{background:var(--sun);box-shadow:inset 0 -4px 0 #0002}
#scr-gear .chips{display:flex;gap:6px;padding:2px 12px 8px;flex-wrap:wrap}
#scr-gear .chip{padding:4px 12px;font-size:15px;font-weight:900;border:2px solid var(--ink);border-radius:16px;background:#fff;color:var(--ink);cursor:pointer}
#scr-gear .chip.on{background:var(--mint)}
#scr-gear .grid{flex:1;overflow-y:auto;padding:4px 12px 12px;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;align-content:start;touch-action:pan-y}
#scr-gear .cell{position:relative;aspect-ratio:1;border:4px solid;border-radius:16px;display:flex;align-items:center;justify-content:center;cursor:pointer;background:#fff}
#scr-gear .cell canvas{width:72%;height:72%}
#scr-gear .cell .lv{position:absolute;left:4px;bottom:1px;font-size:13px;font-weight:900;color:#fff;-webkit-text-stroke:3px var(--ink);paint-order:stroke fill}
#scr-gear .cell .eq{position:absolute;right:-6px;top:-6px;width:24px;height:24px;border-radius:50%;background:var(--mint);border:3px solid var(--ink);color:#fff;font-size:14px;display:flex;align-items:center;justify-content:center}
#scr-gear .cell .pr{position:absolute;left:0;right:0;bottom:0;text-align:center;font-size:12px;font-weight:900;color:var(--ink);background:#fff8dc;border-top:2px solid var(--ink);border-radius:0 0 10px 10px}
#scr-gear .none{grid-column:1/-1;text-align:center;padding:30px 0;color:var(--muted);font-size:18px}
#scr-gear .pop{position:absolute;inset:0;background:rgba(40,25,15,.5);display:none;align-items:center;justify-content:center;z-index:10}
#scr-gear .pop.on{display:flex}
#scr-gear .card{width:min(440px,90%);background:#fffaf0;border:5px solid var(--ink);border-radius:26px;padding:16px 18px;color:var(--ink);box-shadow:0 8px 0 #4a2c1a66}
#scr-gear .card .hd{display:flex;gap:14px;align-items:center}
#scr-gear .card .big{width:96px;height:96px;border:4px solid;border-radius:20px;display:flex;align-items:center;justify-content:center;flex:none}
#scr-gear .card .big canvas{width:78px;height:78px}
#scr-gear .card h3{margin:0;font-size:26px}
#scr-gear .card .sub{font-size:15px;color:var(--muted)}
#scr-gear .card .fx{margin:12px 0;font-size:16px;line-height:1.5}
#scr-gear .card .fx b{color:#d94f45}
#scr-gear .card .btns{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap;align-items:center}
</style>
<div class="gTop">
  <button class="btn paper sm" id="gBack" data-i18n="gear.back"></button>
  <div class="gTitle ot m" data-i18n="gear.title"></div><div class="grow"></div>
  <span class="pill" id="gAcorn">🌰 <b>0</b></span><span class="pill" id="gShard">⭐ <b>0</b></span>
</div>
<div id="gSlots"></div>
<div class="stat" id="gStat"></div>
<div class="panel">
  <div class="tabs"><button class="tab" data-t="own" data-i18n="gear.own"></button><button class="tab" data-t="shop" data-i18n="gear.shop"></button></div>
  <div class="chips" id="gChips"></div>
  <div class="grid" id="gGrid"></div>
</div>
<div class="pop" id="gPop"></div>`,
  enter(life, args) {
    GR.tab = (args && args.tab) || 'own'; GR.filter = (args && args.filter) || 'all'; GR.from = (args && args.from) || 'worldmap'; GR.sel = null; GR.t = 0;
    const r = Screens.get('gear').root;
    r.querySelector('#gBack').onclick = () => { sfx('click'); Screens.get('gear').back(); };
    r.querySelectorAll('.tab').forEach(b => b.onclick = () => { sfx('click'); GR.tab = b.dataset.t; gearRender(); });
    r.querySelector('#gPop').onclick = e => { if (e.target.id === 'gPop') gearClosePop(); };
    gearRender();
  },
  exit() { gearClosePop(); },
  back() { const p = $('#gPop'); if (p && p.classList.contains('on')) return gearClosePop(); go(GR.from === 'camp' ? 'camp' : 'worldmap'); },
  update(dt) { GR.t += dt; },
  draw(c) {
    const S = SEASONS[state.season] || SEASONS.spring;
    if (!ArtImg.cover(c, WM_ART[WM.season || 'spring'], W, H, { fy: 0.6 })) { c.fillStyle = S.pal.skyBot; c.fillRect(0, 0, W, H); }
    c.fillStyle = 'rgba(255,246,228,.66)'; c.fillRect(0, 0, W, H);
    const hx = W * (PT ? 0.5 : 0.255), hy = H * 0.8;
    c.beginPath(); c.ellipse(hx, hy + 6, 92, 16, 0, 0, 7); c.fillStyle = 'rgba(74,44,26,.18)'; c.fill();
    drawHiker(c, hx, hy, 2.0 + (GR.flash > 0 ? 0.12 : 0), { pose: GR.flash > 0 ? 'cheer' : 'idle', t: GR.t });
    if (GR.flash > 0) GR.flash -= 1 / 60;
  }
});

function gearIcon(id, size) {
  const cv2 = document.createElement('canvas'); cv2.width = cv2.height = size * 2; const g = cv2.getContext('2d');
  if (id) ItemIcon(g, id, size, size, size * 1.7); return cv2;
}
function gearRender() {
  const root = Screens.get('gear').root, sv = state.save;
  root.querySelector('#gAcorn b').textContent = sv.acorns; root.querySelector('#gShard b').textContent = sv.shards;
  root.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.t === GR.tab));
  /* 6칸 */
  const sl = root.querySelector('#gSlots'); sl.innerHTML = '';
  const pos = { hat: ['4%', '16%'], top: ['4%', '38%'], bottom: ['4%', '60%'], shoes: ['39%', '16%'], pack: ['39%', '38%'], tool: ['39%', '60%'] };
  SLOT_IDS.forEach(s => {
    const id = sv.equip[s], d = el('div', 'slot' + (id ? '' : ' empty'));
    d.style.left = PT ? (pos[s][0] === '4%' ? '5%' : '81%') : pos[s][0]; d.style.top = PT ? parseFloat(pos[s][1]) * 5.6 - 6 + 'px' : pos[s][1];
    if (id) { const g = GRADES[ITEMS[id].grade]; d.style.borderColor = g.color; d.style.background = g.inner; d.appendChild(gearIcon(id, 31)); } else d.appendChild(el('span', null, '+'));
    d.appendChild(el('span', 'sn', SLOT_NAME[s]));
    d.onclick = () => { sfx('click'); GR.filter = s; GR.tab = 'own'; gearRender(); if (id) gearPop(id); };
    sl.appendChild(d);
  });
  /* 능력치 요약 */
  const st = Gear.calcStats(sv.equip, sv.items, undefined), lines = [_t('gear.hp', { n: Math.round(st.hpMax) }) + (st.drainCut ? _t('gear.drain', { n: Math.round(st.drainCut * 100) }) : '')];
  const tags = st.tags.map(g => TAG_NAME[g] || g); lines.push(_t('gear.req', { list: tags.length ? tags.join(' · ') : _t('gear.reqNone') }));
  root.querySelector('#gStat').innerHTML = lines.join('<br>');
  /* 칩 */
  const chips = root.querySelector('#gChips'); chips.innerHTML = '';
  [['all', _t('gear.all')], ...SLOT_IDS.map(s => [s, SLOT_NAME[s]])].forEach(([k, n]) => { const b = el('button', 'chip' + (GR.filter === k ? ' on' : ''), n); b.onclick = () => { sfx('click'); GR.filter = k; gearRender(); }; chips.appendChild(b); });
  /* 목록 */
  const grid = root.querySelector('#gGrid'); grid.innerHTML = '';
  let ids = ITEM_LIST.filter(it => GR.filter === 'all' || it.slot === GR.filter).map(it => it.id);
  ids = GR.tab === 'own' ? Gear.sortOwned(ids.filter(id => sv.items[id]), sv.equip) : ids.filter(id => !ITEMS[id].base && !sv.items[id]).sort((a, b) => GRADES[ITEMS[a].grade].rank - GRADES[ITEMS[b].grade].rank);
  if (!ids.length) grid.appendChild(el('div', 'none', _t(GR.tab === 'own' ? 'gear.emptySlot' : 'gear.soldOut')));
  ids.forEach(id => {
    const it = ITEMS[id], g = GRADES[it.grade], eqd = sv.equip[it.slot] === id, d = el('div', 'cell');
    d.style.borderColor = g.color; d.style.background = g.inner; d.appendChild(gearIcon(id, 36));
    if (GR.tab === 'own') { d.appendChild(el('span', 'lv', it.base ? '' : 'Lv' + sv.items[id])); if (eqd) d.appendChild(el('span', 'eq', '✓')); }
    else { const cur = it.price.acorn ? 'acorn' : 'shard'; d.appendChild(el('span', 'pr', (cur === 'acorn' ? '🌰 ' : '⭐ ') + it.price[cur])); }
    d.onclick = () => { sfx('click'); gearPop(id); };
    grid.appendChild(d);
  });
}
function gearClosePop() { const p = $('#gPop'); if (p) { p.classList.remove('on'); p.innerHTML = ''; } GR.sel = null; }
function gearPop(id) {
  GR.sel = id; const sv = state.save, it = ITEMS[id], g = GRADES[it.grade], lv = sv.items[id] || 0, owned = !!lv, eqd = sv.equip[it.slot] === id;
  const p = $('#gPop'); p.innerHTML = ''; p.classList.add('on');
  const card = el('div', 'card'), hd = el('div', 'hd'), big = el('div', 'big'), tx = el('div');
  big.style.borderColor = g.color; big.style.background = g.inner; big.appendChild(gearIcon(id, 39));
  tx.innerHTML = `<h3>${it.name}</h3><div class="sub">${g.name} · ${SLOT_NAME[it.slot]}${it.season ? _t('gear.season', { s: SEASONS[it.season].name }) : ''}${owned ? ` · Lv ${lv}/${it.maxLv}` : ''}</div>`;
  hd.append(big, tx); card.appendChild(hd);
  const fx = el('div', 'fx'), lines = Gear.effectLines(id, owned ? lv : 1);
  fx.innerHTML = lines.length ? lines.map(l => `${l.label} <b>${l.cur}</b>${owned && l.next && l.changes ? ` → ${l.next}` : ''}`).join('<br>') : _t('gear.noFx');
  if (it.tags.length) fx.innerHTML += '<br>' + _t('gear.key', { list: it.tags.map(g => TAG_NAME[g] || g).join(' · ') });
  card.appendChild(fx);
  const bt = el('div', 'btns'), redo = () => { persist(); gearRender(); gearPop(id); };
  const close = el('button', 'btn paper sm', _t('gear.close')); close.onclick = () => { sfx('click'); gearClosePop(); }; bt.appendChild(close);
  if (owned) {
    if (eqd && it.slot !== 'tool' && it.base) { /* 기본 장비를 입은 채로는 벗을 수 없다 */ }
    else {
      const e = el('button', 'btn mint sm', _t(eqd ? 'gear.unequip' : 'gear.equip'));
      e.onclick = () => { sfx('click'); if (eqd) Gear.unequipSlot(sv, it.slot); else { Gear.equipItem(sv, id); GR.flash = 0.6; } redo(); };
      bt.appendChild(e);
    }
    const cost = Gear.upgradeCost(id, lv);
    if (cost !== null) {
      const u = el('button', 'btn sun sm', _t('gear.upgrade', { n: cost }));
      u.onclick = () => { const r = Gear.upgradeItem(sv, id); if (!r.ok) { sfx('nope'); toast(_t('cur.acorn', { n: r.lack })); return; } sfx('coin'); toast(_t('gear.upgraded', { n: r.lv })); redo(); };
      bt.appendChild(u);
    } else if (!it.base) bt.appendChild(el('span', 'sub', _t('gear.max')));
  } else {
    const cur = it.price.acorn ? 'acorn' : 'shard', b = el('button', 'btn sun sm', _t('gear.buy', { c: cur === 'acorn' ? '🌰' : '⭐', n: it.price[cur] }));
    b.onclick = () => {
      const r = Gear.buyItem(sv, id, cur); metrics.log('shop_buy', { what: id, result: r.ok ? 'bought' : 'short', pay: cur }); if (!r.ok) { sfx('nope'); toast(_t('cur.' + cur, { n: r.lack })); return; }
      sfx('coin'); Gear.equipItem(sv, id); GR.flash = 0.8; toast(_t('gear.bought', { name: it.name })); GR.tab = 'own'; persist(); gearRender(); gearPop(id);
    };
    bt.appendChild(b);
  }
  card.appendChild(bt); p.appendChild(card);
}
