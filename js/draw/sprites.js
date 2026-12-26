'use strict';
/* ===== 소품 스프라이트: Flow 가 만든 초록 배경 시트를 잘라 쓴다 =====
   assets/art/props-obs.jpg   : [작은돌, 큰돌, 통나무, 둥근돌, 나뭇가지벽]
   assets/art/props-items.jpg : [도토리, 물, 김밥, 찌그러진병, 캔, 별]
   assets/art/trees-<계절>.png : [나무1, 나무2, 나무3, 덤불1, 덤불2]
   시트가 준비되기 전에는 null 을 돌려주므로 호출하는 쪽이 손그림으로 폴백한다. */
const Sprites = (() => {
  const store = {};
  function cut(img) {
    const w = img.width, h = img.height, t = document.createElement('canvas'); t.width = w; t.height = h;
    const g = t.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, w, h), px = d.data, solid = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const r = px[i * 4], gg = px[i * 4 + 1], b = px[i * 4 + 2], k = gg - Math.max(r, b);
      if (k > 70) px[i * 4 + 3] = 0;
      else if (k > 14) { px[i * 4 + 3] = Math.round(255 * (70 - k) / 56); px[i * 4 + 1] = Math.max(r, b); }
      if (px[i * 4 + 3] > 40) solid[i] = 1;
    }
    g.putImageData(d, 0, 0);
    const wx0 = Math.floor(w * 0.9), wy0 = Math.floor(h * 0.85);
    const lab = new Int32Array(w * h), comps = [], stack = [];
    for (let i0 = 0; i0 < w * h; i0++) {
      if (!solid[i0] || lab[i0]) continue; const id = comps.length + 1, cp = { id, n: 0, x0: w, x1: 0, y0: h, y1: 0 };
      lab[i0] = id; stack.push(i0);
      while (stack.length) { const i = stack.pop(), x = i % w, y = (i / w) | 0; cp.n++; if (x < cp.x0) cp.x0 = x; if (x > cp.x1) cp.x1 = x; if (y < cp.y0) cp.y0 = y; if (y > cp.y1) cp.y1 = y;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const j = ny * w + nx; if (solid[j] && !lab[j]) { lab[j] = id; stack.push(j); } } }
      comps.push(cp);
    }
    const maxN = comps.reduce((m, c) => Math.max(m, c.n), 1), big = comps.filter(c => c.n > maxN * 0.08 && !(c.x0 > wx0 && c.y0 > wy0));
    const group = new Int32Array(comps.length + 1);
    big.forEach((c, i) => group[c.id] = i + 1);
    comps.forEach(c => { if (group[c.id] || (c.x0 > wx0 && c.y0 > wy0)) return; let best = 0, bd = 60;
      big.forEach((q, i) => { const dx = Math.max(0, q.x0 - c.x1, c.x0 - q.x1), dy = Math.max(0, q.y0 - c.y1, c.y0 - q.y1), dd = Math.hypot(dx, dy); if (dd < bd) { bd = dd; best = i + 1; } }); group[c.id] = best; });
    const gb = big.map(() => ({ x0: w, x1: 0, y0: h, y1: 0 }));
    comps.forEach(c => { const g = group[c.id]; if (!g) return; const q = gb[g - 1]; q.x0 = Math.min(q.x0, c.x0); q.x1 = Math.max(q.x1, c.x1); q.y0 = Math.min(q.y0, c.y0); q.y1 = Math.max(q.y1, c.y1); });
    const order = gb.map((q, i) => i).sort((p, q) => gb[p].x0 + gb[p].x1 - gb[q].x0 - gb[q].x1), out = [];
    order.forEach(gi => {
      const q = gb[gi], cw = q.x1 - q.x0 + 1, ch = q.y1 - q.y0 + 1, o = document.createElement('canvas'); o.width = cw; o.height = ch;
      const oc = o.getContext('2d'), od = oc.createImageData(cw, ch);
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { const si = (q.y0 + y) * w + q.x0 + x, l = lab[si]; if (l && group[l] === gi + 1) { const di = (y * cw + x) * 4; od.data[di] = px[si * 4]; od.data[di + 1] = px[si * 4 + 1]; od.data[di + 2] = px[si * 4 + 2]; od.data[di + 3] = px[si * 4 + 3]; } }
      oc.putImageData(od, 0, 0); out.push(o);
    });
    return out;
  }
  function get(name) {
    let e = store[name];
    if (!e) { e = store[name] = { list: null }; const i = new Image(); i.onload = () => { e.list = cut(i); }; i.src = 'assets/art/' + name + '.jpg'; }
    return e.list;
  }
  /* 장애물 둘레의 밝은 테두리: 덤불·나무와 한눈에 구분된다. 한 번만 만들어 둔다 */
  const HALO = 12, halos = new Map();
  function halo(im) {
    let h = halos.get(im); if (h) return h; h = document.createElement('canvas'); h.width = im.width + HALO * 2; h.height = im.height + HALO * 2;
    const g = h.getContext('2d'); for (let i = 0; i < 20; i++) { const a = i * Math.PI / 10; g.drawImage(im, HALO + Math.cos(a) * HALO * 0.9, HALO + Math.sin(a) * HALO * 0.9); }
    g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff0a0'; g.fillRect(0, 0, h.width, h.height); halos.set(im, h); return h;
  }
  /* 아래 가운데 기준으로 그린다. 상자(maxW×maxH)에 비율 유지로 맞춘다 */
  function stand(c, name, idx, x, y, maxW, maxH, o) {
    const l = get(name), im = l && l[idx]; if (!im) return false; o = o || {};
    const k = Math.min(maxW / im.width, maxH / im.height), w = im.width * k, h = im.height * k;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.sx || o.sy) c.scale(1 + (o.sx || 0), 1 + (o.sy || 0));
    if (o.halo) c.drawImage(halo(im), -w / 2 - HALO * k, -h - HALO * k, w + HALO * 2 * k, h + HALO * 2 * k);
    c.drawImage(im, -w / 2, -h, w, h); c.restore(); return true;
  }
  /* 가운데 기준 */
  function center(c, name, idx, x, y, size, o) {
    const l = get(name), im = l && l[idx]; if (!im) return false; o = o || {};
    const k = size / Math.max(im.width, im.height), w = im.width * k, h = im.height * k;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.halo) c.drawImage(halo(im), -w / 2 - HALO * k, -h / 2 - HALO * k, w + HALO * 2 * k, h + HALO * 2 * k); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); return true;
  }
  ['rescue', 'summit', 'props-obs', 'props-items', 'bins', 'ruins', 'trees-spring', 'trees-summer', 'trees-fall', 'trees-winter'].forEach(get);
  return { get, stand, center };
})();
