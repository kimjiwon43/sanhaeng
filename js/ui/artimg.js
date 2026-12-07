'use strict';
/* Flow 로 만든 전체 화면 일러스트를 불러와 화면 가득(cover) 그린다. 워터마크가 있는 오른쪽·아래 가장자리는 잘라낸다. */
const ArtImg = (() => {
  const cache = {};
  function get(src) {
    if (!cache[src]) { const i = new Image(); i.src = src; cache[src] = i; }
    return cache[src];
  }
  function cover(c, src, w, h, o) {
    const i = get(src); if (!i.complete || !i.naturalWidth) return false;
    o = o || {};
    const cx = o.cropR == null ? 0.04 : o.cropR, cy = o.cropB == null ? 0.065 : o.cropB;
    const sw = i.naturalWidth * (1 - cx), sh = i.naturalHeight * (1 - cy);
    const k = Math.max(w / sw, h / sh), dw = sw * k, dh = sh * k;
    const ox = (w - dw) * (o.fx == null ? 0.5 : o.fx), oy = (h - dh) * (o.fy == null ? 0.5 : o.fy);
    c.drawImage(i, 0, 0, sw, sh, ox, oy, dw, dh);
    /* 원본 비율 좌표(0~1) → 화면 좌표 변환기 */
    ArtImg.map = (u, v) => [ox + (u * i.naturalWidth / sw) * dw, oy + (v * i.naturalHeight / sh) * dh];
    return true;
  }
  /* 높이에 맞춰 통째로 보여 주고, 남는 양옆은 같은 그림을 흐리게 깔아 채운다 */
  const bg = {};
  function fit(c, src, w, h, o) {
    const i = get(src); if (!i.complete || !i.naturalWidth) return false;
    o = o || {};
    const cx = o.cropR == null ? 0.04 : o.cropR, cy = o.cropB == null ? 0.065 : o.cropB;
    const sw = i.naturalWidth * (1 - cx), sh = i.naturalHeight * (1 - cy);
    const k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k, ox = (w - dw) / 2, oy = (h - dh) / 2;
    if (w - dw > 2) {
      const key = src + w + 'x' + h;
      if (!bg[key]) {
        const b = document.createElement('canvas'); b.width = w; b.height = h;
        const g = b.getContext('2d'), kk = Math.max(w / sw, h / sh);
        g.filter = 'blur(14px)'; g.drawImage(i, 0, 0, sw, sh, (w - sw * kk) / 2 - 20, (h - sh * kk) / 2 - 20, sw * kk + 40, sh * kk + 40);
        bg[key] = b;
      }
      c.drawImage(bg[key], 0, 0);
    }
    c.drawImage(i, 0, 0, sw, sh, ox, oy, dw, dh);
    ArtImg.map = (u, v) => [ox + (u * i.naturalWidth / sw) * dw, oy + (v * i.naturalHeight / sh) * dh];
    return true;
  }
  return { get, cover, fit, map: null };
})();
