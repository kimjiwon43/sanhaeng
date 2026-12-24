'use strict';
/* 아이템 39종 · 등급 · 효과 합성 · 필수 장비 태그 판정 · 구매/강화/장착 규칙 (PITCH 5절, SCREENS 7·10절).
   화면 코드(gear.js)와 러너(play.js)가 같은 규칙을 쓰도록 순수 함수로 둔다. 저장(state.save)은 인자로 받는다.
   수치(가격·최대 Lv·강화 비용·상한)는 js/config.js 의 BAL.gear / BAL.shop 에서만 읽는다(G-06).
   장착 save 구조(저장 v2): items {id: Lv}, equip {hat, top, bottom, shoes, pack, tool|null}. */

/* ===== 부위 · 등급 =====
   부위 목록 SLOT_IDS·SLOT_NAME·기본 아이템 BASE_ITEMS·등급 색 GRADE_UI·GRADE_ALIAS 는 config.js(공통)에 있다. 여기서는 읽기만 한다. */
const DEFAULT_EQUIP = Object.assign({}, BASE_ITEMS, { tool: null });
const GRADE_IDS = ['normal', 'good', 'rare', 'epic', 'legend'];
const GRADES = {};
for (const g of GRADE_IDS) { const name = GRADE_ALIAS[g], ui = GRADE_UI[name]; GRADES[g] = { id: g, rank: GRADE_IDS.indexOf(g), color: ui.band, inner: ui.inner, maxLv: BAL.gear.maxLv[g], upCostBase: BAL.gear.upCostBase[g], price: BAL.gear.price[g] }; tr(GRADES[g], 'name', 'grade.' + g); }
const GATE_TAG = { spring: 'gloves', summer: 'boots', fall: 'lamp', winter: 'spikes' };   // 어려움 필수 구간 → 필요 태그 (PITCH 4-4)
const TAG_NAME = {};
for (const k of ['gloves', 'boots', 'lamp', 'spikes', 'rain']) tr(TAG_NAME, k, 'tag.' + k);

/* ===== 효과 종류 =====
   kind: mul = 지형·날씨 배율(같은 효과 중 가장 좋은 값 하나만, better 방향) / cut = 퍼센트 감소(1−Π(1−r), 상한) / add = 더하기(합).
   fmt: 값 표시. 값은 Lv 에 따라 base + perLv × (Lv−1) (steps 가 있으면 base + (Lv 가 넘은 단계 수)). */
const fxPct = v => Math.round(v * 100);
const fxX = v => '×' + (Math.round(v * 1000) / 1000).toFixed(2).replace(/0$/, '');
const EFFECTS = {
  hpMax:       { kind: 'add', fmt: v => '+' + Math.round(v) },
  drainCut:    { kind: 'cut', fmt: v => '−' + fxPct(v) + '%' },
  stairMul:    { kind: 'mul', better: 'low', fmt: fxX },
  windSpeed:   { kind: 'mul', better: 'high', fmt: fxX },
  windDrain:   { kind: 'mul', better: 'low', fmt: fxX },
  showerDrain: { kind: 'mul', better: 'low', fmt: fxX },
  rainCut:     { kind: 'cut', fmt: v => '−' + fxPct(v) + '%' },
  pitClue:     { kind: 'add', fmt: v => _t('fxv.before', { n: Math.round(v * 100) / 100 }) },
  leafJump:    { kind: 'mul', better: 'high', fmt: fxX },
  snowSpeed:   { kind: 'mul', better: 'high', fmt: fxX },
  snowJump:    { kind: 'mul', better: 'high', fmt: fxX },
  blizDrain:   { kind: 'mul', better: 'low', fmt: fxX },
  heatDrain:   { kind: 'mul', better: 'low', fmt: fxX },
  thawJump:    { kind: 'mul', better: 'high', fmt: fxX },
  wetJump:     { kind: 'mul', better: 'high', fmt: fxX },
  iceJump:     { kind: 'mul', better: 'high', fmt: fxX },
  mudSpeed:    { kind: 'mul', better: 'high', fmt: fxX },
  slipCut:     { kind: 'cut', fmt: v => '−' + fxPct(v) + '%' },
  rollCut:     { kind: 'cut', fmt: v => '−' + fxPct(v) + '%' },
  hazardCut:   { kind: 'cut', fmt: v => '−' + fxPct(v) + '%' },
  coldCut:     { kind: 'cut', fmt: v => '−' + fxPct(v) + '%' },
  shelterHeal: { kind: 'add', fmt: v => '+' + fxPct(v) + '%' },
  pickupHeal:  { kind: 'add', fmt: v => '+' + fxPct(v) + '%' },
  springHeal:  { kind: 'add', fmt: v => '+' + fxPct(v) + '%' },
  acornBonus:  { kind: 'add', fmt: v => '+' + fxPct(v) + '%' },
  viewBonus:   { kind: 'add', fmt: v => '+' + fxPct(v) + '%p' },
  reach:       { kind: 'add', fmt: v => '+' + Math.round(v) + 'px' },
  glide:       { kind: 'add', fmt: v => _t('fxv.upto', { n: Math.round(v * 100) / 100 }) },
  reviveHp:    { kind: 'add', fmt: v => Math.round(v) },
  frostGuard:  { kind: 'add', fmt: v => _t('fxv.perRun', { n: Math.round(v) }) },
  splashGuard: { kind: 'add', fmt: v => _t('fxv.perRun', { n: Math.round(v) }) }
};
const effValue = (e, lv) => { const raw = e.steps ? e.base + e.steps.filter(s => lv >= s).length : e.base + (e.perLv || 0) * (lv - 1); return Math.round(raw * 1000) / 1000; };

for (const k in EFFECTS) tr(EFFECTS[k], 'label', 'fx.' + k);
/* ===== 아이템 39종 ===== */
/* look = 그리기 정보(hero.js·ItemIcon 이 읽는다): { color: 주색(null=주인공 성별 기본색), color2: 보조색, style: 모양, deco?: 장식, iconColor?: color 가 null 일 때 아이콘 색 }.
   style — hat: cap|flower|straw|bucket|beanie|hood · top: tee|vest|jacket|raincoat|knit|padded|lifevest · bottom: overalls|pants|shorts|fleece
           shoes: sneaker|boot|tall|spikeboot|skate|sprout · pack: pack|flask|lunch|picnic|lantern|wing · tool: gloves|lamp|spikes|pole|hotpack|tongs */
const fxE = (key, base, perLv, steps) => ({ key, base, perLv: perLv || 0, steps });
const ITEM_LIST = [];
function defItem(id, slot, grade, season, tags, effs, look, o) {
  const it = Object.assign({ id, slot, grade, season, tags: tags || [], effs: effs || [], look, base: false, price: null }, o || {});
  it.maxLv = it.base ? 1 : GRADES[grade].maxLv;
  if (!it.base && !it.price) it.price = Object.assign({}, GRADES[grade].price);
  if (it.base) it.price = {};
  tr(it, 'name', 'item.' + id);
  ITEM_LIST.push(it); return it;
}
const lk = (style, color, color2, extra) => Object.assign({ style, color, color2 }, extra || {});
const BASEFLAG = { base: true };
/* 모자 7 */
defItem('hat_base', 'hat', 'normal', null, [], [], lk('cap', null, null, { iconColor: '#E5483F', iconColor2: '#FFFFFF' }), BASEFLAG);
defItem('hat_breeze', 'hat', 'good', 'spring', [], [fxE('windSpeed', 0.91, 0.01)], lk('flower', '#FFD1DC', '#FF6F9C'));
defItem('hat_splash', 'hat', 'good', 'summer', [], [fxE('showerDrain', 1.35, -0.03)], lk('straw', '#F2D27A', '#4FD1B0'));
defItem('hat_reed', 'hat', 'good', 'fall', [], [fxE('pitClue', 0.85, 0.05)], lk('bucket', '#E0B060', '#FFE8B0', { deco: 'reed' }));
defItem('hat_pompom', 'hat', 'good', 'winter', [], [fxE('snowSpeed', 0.88, 0.01)], lk('beanie', '#FF6A90', '#FFFFFF'));
defItem('hat_cherry', 'hat', 'legend', 'spring', [], [fxE('reviveHp', 30, 5)], lk('hood', '#FFB7C5', '#FFFFFF', { deco: 'blossom' }));
defItem('hat_bear', 'hat', 'legend', 'winter', [], [fxE('frostGuard', 2, 0, [4, 7])], lk('hood', '#F4F9FF', '#A3C4EC', { deco: 'ears' }));
/* 상의 7 */
defItem('top_base', 'top', 'normal', null, [], [], lk('tee', null, null, { iconColor: '#4A8FE0', iconColor2: '#FFFFFF' }), BASEFLAG);
defItem('top_vest', 'top', 'normal', null, [], [fxE('hpMax', 5, 2)], lk('vest', '#E8A420', '#FFF3D6'));
defItem('top_wind', 'top', 'good', null, [], [fxE('drainCut', 0.04, 0.01)], lk('jacket', '#6AA8FF', '#FFFFFF'));
defItem('top_rain', 'top', 'good', null, ['rain'], [fxE('rainCut', 0.5, 0.05)], lk('raincoat', '#FFD23F', '#E0A800'));
defItem('top_maple', 'top', 'rare', 'fall', [], [fxE('leafJump', 0.9, 0.01)], lk('knit', '#E8505B', '#FF9F43'));
defItem('top_snowman', 'top', 'rare', 'winter', [], [fxE('blizDrain', 1.32, -0.03)], lk('padded', '#F4F9FF', '#FF6A90'));
defItem('top_spray', 'top', 'legend', 'summer', [], [fxE('splashGuard', 1, 0, [4, 7])], lk('lifevest', '#5BB8F0', '#FFC94D'));
/* 하의 7 */
defItem('bot_base', 'bottom', 'normal', null, [], [], lk('overalls', null, null, { iconColor: '#6B8FD6', iconColor2: '#FFB347' }), BASEFLAG);
defItem('bot_knee', 'bottom', 'good', null, [], [fxE('stairMul', 1.4, -0.02)], lk('pants', '#7A8FB8', '#C4C0D0', { deco: 'knee' }));
defItem('bot_creek', 'bottom', 'good', 'summer', [], [fxE('heatDrain', 1.3, -0.02)], lk('shorts', '#4FD1B0', '#FFFFFF'));
defItem('bot_fleece', 'bottom', 'good', 'winter', [], [fxE('snowJump', 0.9, 0.01)], lk('fleece', '#A3C4EC', '#FFFFFF'));
defItem('bot_blossom', 'bottom', 'rare', 'spring', [], [fxE('windDrain', 1.12, -0.01)], lk('pants', '#FFB7C5', '#FF6F9C', { deco: 'blossom' }));
defItem('bot_trek', 'bottom', 'rare', null, [], [fxE('hpMax', 8, 2)], lk('pants', '#58A5C8', '#FFC94D'));
defItem('bot_pine', 'bottom', 'epic', 'fall', [], [fxE('rollCut', 0.35, 0.03)], lk('overalls', '#B98A5E', '#8F6A46'));
/* 신발 6 */
defItem('sho_base', 'shoes', 'normal', null, [], [], lk('sneaker', null, null, { iconColor: '#8A5230', iconColor2: '#FFFFFF' }), BASEFLAG);
defItem('sho_boots', 'shoes', 'good', null, ['boots'], [fxE('slipCut', 0.5, 0.03), fxE('mudSpeed', 0.85, 0)], lk('boot', '#B98A5E', '#E8505B'));
defItem('sho_yellow', 'shoes', 'rare', 'summer', [], [fxE('wetJump', 0.9, 0.01)], lk('tall', '#FFD23F', '#E0A800'));
defItem('sho_spikeboots', 'shoes', 'rare', null, ['boots', 'spikes'], [fxE('slipCut', 0.5, 0), fxE('mudSpeed', 0.85, 0), fxE('iceJump', 0.85, 0.02)], lk('spikeboot', '#7A8FB8', '#C4C0D0'));
defItem('sho_sprout', 'shoes', 'epic', 'spring', [], [fxE('thawJump', 0.9, 0.01)], lk('sprout', '#78C97A', '#FFD1DC'));
defItem('sho_skate', 'shoes', 'epic', 'winter', [], [fxE('iceJump', 0.8, 0.02)], lk('skate', '#CDEAFF', '#A9D6F5'));
/* 배낭 6 */
defItem('pak_base', 'pack', 'normal', null, [], [], lk('pack', null, null, { iconColor: '#F0A830', iconColor2: '#D28A1C' }), BASEFLAG);
defItem('pak_flask', 'pack', 'good', null, [], [fxE('shelterHeal', 0.30, 0.05)], lk('flask', '#4A8FE0', '#C4C0D0'));
defItem('pak_lunch', 'pack', 'good', null, [], [fxE('pickupHeal', 0.25, 0.03)], lk('lunch', '#FF9F43', '#FFF3D6'));
defItem('pak_azalea', 'pack', 'rare', 'spring', [], [fxE('acornBonus', 0.11, 0.01)], lk('picnic', '#FF6F9C', '#FFD1DC'));
defItem('pak_firefly', 'pack', 'epic', 'summer', [], [fxE('springHeal', 0.25, 0.03)], lk('lantern', '#3FB68B', '#FFE27A'));
defItem('pak_sunset', 'pack', 'legend', 'fall', [], [fxE('glide', 0.4, 0.05)], lk('wing', '#E8505B', '#FF9F43'));
/* 도구 6 */
defItem('tol_gloves', 'tool', 'good', null, ['gloves'], [fxE('hazardCut', 0.20, 0.03)], lk('gloves', '#FF7A6B', '#FFF3D6'));
defItem('tol_lamp', 'tool', 'good', null, ['lamp'], [fxE('viewBonus', 0.40, 0.05)], lk('lamp', '#FFD23F', '#FFF6C8'));
defItem('tol_spikes', 'tool', 'good', null, ['spikes'], [fxE('iceJump', 0.85, 0.03)], lk('spikes', '#C4C0D0', '#7C7690'));
defItem('tol_poles', 'tool', 'rare', null, [], [fxE('stairMul', 1.2, 0), fxE('drainCut', 0.08, 0.01)], lk('pole', '#B98A5E', '#E8505B'));
defItem('tol_hotpack', 'tool', 'normal', null, [], [fxE('coldCut', 0.40, 0.05)], lk('hotpack', '#FF7A6B', '#FFD23F'));
defItem('tol_tongs', 'tool', 'normal', null, [], [fxE('reach', 40, 10)], lk('tongs', '#6AA8FF', '#FFFFFF'));

const ITEMS = Object.fromEntries(ITEM_LIST.map(it => [it.id, it]));
/* hero.js 가 지금 읽는 평면 필드(style/color/accent/kind) 임시 별칭. hero.js 가 look 을 읽게 되면 이 반복문은 지운다. */
for (const it of ITEM_LIST) { it.style = it.look.style; it.hatStyle = it.look.style; it.color = it.look.color; it.accent = it.look.color2; it.kind = it.look.style; }

/* ===== 조회 ===== */
const priceOf = id => ITEMS[id].price;                                       // {acorn?, shard?}  기본 아이템은 {}
const maxLvOf = id => ITEMS[id].maxLv;
const upgradeCost = (id, lv) => { const it = ITEMS[id]; return (it.base || lv >= it.maxLv) ? null : GRADES[it.grade].upCostBase * lv; };
const slotItems = slot => ITEM_LIST.filter(it => it.slot === slot);
/* 효과 문장 목록 [{label, text}] — Lv 기준. 강화 미리보기용으로 lv+1 값도 함께 {cur,next}. */
function effectLines(id, lv) {
  const it = ITEMS[id]; return it.effs.map(e => { const d = EFFECTS[e.key], cur = effValue(e, lv), nxt = lv < it.maxLv ? effValue(e, lv + 1) : null;
    return { key: e.key, label: d.label, cur: d.fmt(cur), next: nxt === null ? null : d.fmt(nxt), changes: nxt !== null && nxt !== cur }; });
}
const effectText = (id, lv) => ITEMS[id].effs.length ? effectLines(id, lv).map(l => l.label + ' ' + l.cur).join(' · ') : '능력 없음';
/* 정렬: 장착 중 → 등급 높은 순 → 부위 순 → id (7-3) */
function sortOwned(ids, equip) {
  const eqSet = new Set(SLOT_IDS.map(s => equip[s]).filter(Boolean));
  return ids.slice().sort((a, b) => (eqSet.has(b) - eqSet.has(a)) || (GRADES[ITEMS[b].grade].rank - GRADES[ITEMS[a].grade].rank) || (SLOT_IDS.indexOf(ITEMS[a].slot) - SLOT_IDS.indexOf(ITEMS[b].slot)) || (a < b ? -1 : 1));
}

/* ===== 능력치 계산 (PITCH 5-1 효과 합성) =====
   equip: {hat..pack: id, tool: id|null}, items: {id: Lv}(보유), season: 'spring'|'summer'|'fall'|'winter'|undefined.
   season 이 없으면 계절 아이템의 효과는 빼고(장비 화면 요약), 있으면 그 계절 아이템 효과까지 켠다.
   보유하지 않은 id 는 무시한다. */
function calcStats(equip, items, season) {
  const cap = BAL.gear.reductionCap, byKey = {}, tags = new Set(), seasonCount = { spring: 0, summer: 0, fall: 0, winter: 0 };
  for (const slot of SLOT_IDS) {
    const id = equip && equip[slot], it = id && ITEMS[id], lv = id && items && items[id];
    if (!it || !lv || it.slot !== slot) continue;
    if (it.season) seasonCount[it.season]++;
    it.tags.forEach(t => tags.add(t));
    if (it.season && it.season !== season) continue;
    for (const e of it.effs) (byKey[e.key] || (byKey[e.key] = [])).push(effValue(e, lv));
  }
  const fx = {};
  for (const k in byKey) {
    const d = EFFECTS[k], v = byKey[k];
    if (d.kind === 'mul') fx[k] = d.better === 'low' ? Math.min(...v) : Math.max(...v);
    else if (d.kind === 'cut') fx[k] = Math.min(cap, 1 - v.reduce((p, r) => p * (1 - r), 1));
    else fx[k] = v.reduce((a, b) => a + b, 0);
    fx[k] = Math.round(fx[k] * 10000) / 10000;
  }
  return { hpMax: BAL.hpMax + (fx.hpMax || 0), drainCut: fx.drainCut || 0, slipCut: fx.slipCut || 0, pickupHeal: fx.pickupHeal || 0, seasonCount, tags: [...tags].sort(), fx };
}
/* 어려움 필수 구간 통과 여부: 출발할 때 '장착'한 6칸 중 하나라도 그 계절 필요 태그를 가졌는가 (PITCH 4-4). 보유만으로는 false. */
function hasGateTag(equip, season) {
  const tag = GATE_TAG[season]; if (!tag || !equip) return false;
  return SLOT_IDS.some(s => { const it = equip[s] && ITEMS[equip[s]]; return !!it && it.slot === s && it.tags.includes(tag); });
}
/* 보유한 태그 아이템 중 등급이 가장 높은 것, 같으면 도구 칸(camp [끼고 출발]용, 6-2). 없으면 null */
function bestTagItem(items, tag) {
  const own = ITEM_LIST.filter(it => items[it.id] && it.tags.includes(tag));
  own.sort((a, b) => (GRADES[b.grade].rank - GRADES[a.grade].rank) || ((b.slot === 'tool') - (a.slot === 'tool')));
  return own.length ? own[0].id : null;
}

/* ===== 저장을 바꾸는 규칙 (결과 {ok, reason?, lack?, cur?}) ===== */
const CUR_KEY = { acorn: 'acorns', shard: 'shards' };
function buyItem(save, id, cur) {
  const it = ITEMS[id]; if (!it || it.base) return { ok: false, reason: 'unknown' };
  if (save.items[id]) return { ok: false, reason: 'owned' };
  const price = it.price[cur]; if (!price) return { ok: false, reason: 'nocur' };
  const have = save[CUR_KEY[cur]]; if (have < price) return { ok: false, reason: 'lack', lack: price - have, cur };
  save[CUR_KEY[cur]] -= price; save.items[id] = 1; return { ok: true, cur, price };
}
function upgradeItem(save, id) {
  const it = ITEMS[id], lv = save.items[id]; if (!it || !lv) return { ok: false, reason: 'notowned' };
  const cost = upgradeCost(id, lv); if (cost === null) return { ok: false, reason: 'max' };
  if (save.acorns < cost) return { ok: false, reason: 'lack', lack: cost - save.acorns, cur: 'acorn' };
  save.acorns -= cost; save.items[id] = lv + 1; return { ok: true, cost, lv: lv + 1 };
}
function equipItem(save, id) { const it = ITEMS[id]; if (!it || !save.items[id]) return { ok: false, reason: 'notowned' }; save.equip[it.slot] = id; return { ok: true, slot: it.slot }; }
function unequipSlot(save, slot) { save.equip[slot] = DEFAULT_EQUIP[slot]; return { ok: true, slot }; }   // 도구는 null(빈칸), 나머지는 기본 아이템
/* 보급 상자(PITCH 5-4): 기본·전설 제외 풀에서 등급 확률로 1개. 중복이면 가격 50% 도토리 환급. rng 는 0~1 난수 함수. */
function openCrate(save, rng) {
  const price = BAL.shop.cratePrice; if (save.acorns < price) return { ok: false, reason: 'lack', lack: price - save.acorns, cur: 'acorn' };
  const odds = BAL.shop.crateOdds; let r = rng(), grade = 'normal';
  for (const g of GRADE_IDS) { if (r < odds[g]) { grade = g; break; } r -= odds[g]; }
  const pool = ITEM_LIST.filter(it => !it.base && it.grade === grade); const it = pool[Math.floor(rng() * pool.length) % pool.length];
  save.acorns -= price; const dup = !!save.items[it.id]; let refund = 0;
  if (dup) { refund = Math.round((it.price.acorn || BAL.gear.price[it.grade].acorn || 0) * BAL.shop.crateDupRefund); save.acorns += refund; } else save.items[it.id] = 1;
  return { ok: true, id: it.id, dup, refund };
}
/* 묶음: 콘솔·러너·테스트가 한 곳에서 부르는 이름 (play.js 에 같은 이름 calcStats 가 남아 있는 동안은 Gear.calcStats 를 쓴다) */
const Gear = { calcStats, hasGateTag, bestTagItem, buyItem, upgradeItem, equipItem, unequipSlot, openCrate, upgradeCost, effectLines, effectText, sortOwned };
