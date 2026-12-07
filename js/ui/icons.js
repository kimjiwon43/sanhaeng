'use strict';
/* 코드 아이콘(0-8). 이모지·외부 세트 금지. 모두 svg 문자열을 돌려준다: Icon.acorn(36) 처럼 크기(px)를 받는다.
   외곽선 #4A2C1A, 보상·자연물에는 작은 얼굴, 시스템 아이콘(뒤로·소리·일시정지·톱니·자물쇠·닫기)은 얼굴 없는 진갈색 단색. */
const Icon = (() => {
  const K = UIC.ink, SW = 2.6;
  const svg = (px, body, vb) => `<svg class="ico" width="${px}" height="${px}" viewBox="${vb || '0 0 32 32'}" aria-hidden="true" focusable="false" style="--p:${px}px">${body}</svg>`;
  const st = (w) => `stroke="${K}" stroke-width="${w || SW}" stroke-linejoin="round" stroke-linecap="round"`;
  /* 작은 얼굴: 눈 2개(세로 타원) + 볼 + 웃는 입. cx,cy = 얼굴 가운데, k = 크기 배율 */
  const face = (cx, cy, k) => { k = k || 1; return `<ellipse cx="${cx - 3.7 * k}" cy="${cy}" rx="${1.3 * k}" ry="${1.8 * k}" fill="${K}"/><ellipse cx="${cx + 3.7 * k}" cy="${cy}" rx="${1.3 * k}" ry="${1.8 * k}" fill="${K}"/><ellipse cx="${cx - 6.2 * k}" cy="${cy + 2.6 * k}" rx="${1.8 * k}" ry="${1.2 * k}" fill="${UIC.blush}"/><ellipse cx="${cx + 6.2 * k}" cy="${cy + 2.6 * k}" rx="${1.8 * k}" ry="${1.2 * k}" fill="${UIC.blush}"/><path d="M${cx - 1.7 * k} ${cy + 2.6 * k}q${1.7 * k} ${1.6 * k} ${3.4 * k} 0" fill="none" stroke="${K}" stroke-width="1.5" stroke-linecap="round"/>`; };
  const hi = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${UIC.hi}" transform="rotate(-20 ${x} ${y})"/>`;
  const I = {
    acorn: px => svg(px, `<path d="M16 29c-6 0-9-5-9-10h18c0 5-3 10-9 10z" fill="${UIC.acornBody}" ${st()}/><path d="M5 18c0-6 5-10 11-10s11 4 11 10z" fill="${UIC.acornCap}" ${st()}/><path d="M16 8V4" ${st()} fill="none"/>${hi(10.5, 13, 3.6, 1.7)}${face(16, 23.2, .9)}`),
    shard: px => svg(px, `<path d="M16 3.5l3.6 8 8.7.8-6.6 5.8 2 8.5L16 22l-7.7 4.6 2-8.5-6.6-5.8 8.7-.8z" fill="${UIC.starY}" ${st()}/>${hi(11.6, 11, 3.2, 1.6)}${face(16, 16.6, .85)}`),
    /* 별 한 개(별점): on=채움, off=빈 별. 얼굴 없음 */
    star: (px, on) => svg(px, `<path d="M16 3.5l3.6 8 8.7.8-6.6 5.8 2 8.5L16 22l-7.7 4.6 2-8.5-6.6-5.8 8.7-.8z" fill="${on ? UIC.starY : UIC.empty}" ${st(3)}/>${on ? hi(11.6, 11, 3.2, 1.6) : ''}`),
    spring: px => svg(px, [0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.283 - 1.57; return `<circle cx="${16 + Math.cos(a) * 7.2}" cy="${16 + Math.sin(a) * 7.2}" r="5.6" fill="${UIC.flower}" ${st(2.4)}/>`; }).join('') + `<circle cx="16" cy="16" r="4.6" fill="${UIC.sun}" ${st(2.4)}/>`),
    summer: px => svg(px, [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i / 8 * 6.283; return `<path d="M${16 + Math.cos(a) * 11.5} ${16 + Math.sin(a) * 11.5}L${16 + Math.cos(a) * 14.6} ${16 + Math.sin(a) * 14.6}" ${st(3)} fill="none"/>`; }).join('') + `<circle cx="16" cy="16" r="9" fill="${UIC.sunIcon}" ${st()}/>${hi(12.8, 12.4, 3, 1.6)}`),
    fall: px => svg(px, `<path d="M16 3l3 6.5 5-3-1.8 6.5 6.3-.5-4.3 5.3 3.3 3.2-6.8 1.2.8 5.8L16 24l-3.5 4 .8-5.8-6.8-1.2 3.3-3.2-4.3-5.3 6.3.5L8.2 6.5l5 3z" fill="${UIC.mapleRed}" ${st(2.2)}/><path d="M16 28V15" ${st(2)} fill="none"/>`),
    winter: px => svg(px, [0, 1, 2].map(i => `<path d="M16 3.5V28.5" transform="rotate(${i * 60} 16 16)" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`).join('') + [0, 1, 2].map(i => `<path d="M16 3.5V28.5" transform="rotate(${i * 60} 16 16)" stroke="${UIC.iceIcon}" stroke-width="2.4" stroke-linecap="round"/>`).join('')),
    /* 섬 위 깃발(내비 [지도]) */
    map: px => svg(px, `<ellipse cx="16" cy="25" rx="13" ry="5.2" fill="${UIC.sun}" ${st(2.4)}/><ellipse cx="16" cy="23.6" rx="10.4" ry="3.7" fill="${UIC.grass}" ${st(2)}/><path d="M16 22V5" ${st(3)} fill="none"/><path d="M16 5l10 3.6-10 3.6z" fill="${UIC.coral}" ${st(2.4)}/>`),
    shop: px => svg(px, `<path d="M5 13h22v13H5z" fill="${UIC.cream}" ${st()}/><path d="M3 13l2.6-8h20.8L29 13z" fill="${UIC.coral}" ${st()}/><path d="M3 13c0 3 3.4 3 4.3 0 .9 3 4.2 3 5.2 0 1 3 4.5 3 5.5 0 .9 3 4.3 3 5.2 0 .9 3 4.3 3 4.3 0" fill="${UIC.white}" ${st(2.2)}/><rect x="12" y="18" width="8" height="8" rx="2" fill="${UIC.wood}" ${st(2.2)}/>`),
    equip: px => svg(px, `<rect x="6" y="9" width="20" height="19" rx="7" fill="${UIC.packO}" ${st()}/><path d="M11 9V7a5 5 0 0 1 10 0v2" fill="none" ${st()}/><rect x="10" y="17" width="12" height="8" rx="3" fill="${UIC.cream}" ${st(2.2)}/><path d="M13 21h6" ${st(2.2)} fill="none"/>${hi(11, 13, 2.8, 1.5)}`),
    dex: px => svg(px, `<path d="M4 7c4-2 8-2 12 1 4-3 8-3 12-1v18c-4-2-8-2-12 1-4-3-8-3-12-1z" fill="${UIC.mint}" ${st()}/><path d="M16 8v18" ${st(2.2)} fill="none"/><path d="M8 12c2-.6 4-.4 5 .4M19 12.4c1-.8 3-1 5-.4" fill="none" stroke="${UIC.white}" stroke-width="2" stroke-linecap="round"/>`),
    /* 시스템 아이콘: 단색 진갈색 */
    cog: px => svg(px, [0, 45, 90, 135].map(r => `<rect x="13" y="2.5" width="6" height="27" rx="2.6" fill="${K}" transform="rotate(${r} 16 16)"/>`).join('') + `<circle cx="16" cy="16" r="9.2" fill="${K}"/><circle cx="16" cy="16" r="4" fill="${UIC.white}"/>`),
    back: px => svg(px, `<path d="M20 5.5L9.5 16 20 26.5" fill="none" stroke="${K}" stroke-width="4.4" stroke-linejoin="round" stroke-linecap="round"/>`),
    soundOn: px => svg(px, `<path d="M4 12h5l7-6v20l-7-6H4z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M20.5 11.5c2 2.6 2 6.4 0 9M24 8c3.8 4.6 3.8 11.4 0 16" fill="none" stroke="${K}" stroke-width="2.8" stroke-linecap="round"/>`),
    soundOff: px => svg(px, `<path d="M4 12h5l7-6v20l-7-6H4z" fill="${K}" stroke="${K}" stroke-width="2" stroke-linejoin="round"/><path d="M21 12l7 8M28 12l-7 8" fill="none" stroke="${K}" stroke-width="3" stroke-linecap="round"/>`),
    pause: px => svg(px, `<rect x="7" y="5" width="6.6" height="22" rx="2.4" fill="${K}"/><rect x="18.4" y="5" width="6.6" height="22" rx="2.4" fill="${K}"/>`),
    lock: px => svg(px, `<path d="M10 14v-3a6 6 0 0 1 12 0v3" fill="none" ${st(3.2)}/><rect x="6.5" y="14" width="19" height="14" rx="4.5" fill="${UIC.rock}" ${st()}/><circle cx="16" cy="21" r="2.2" fill="${K}"/>`),
    close: px => svg(px, `<path d="M8 8l16 16M24 8L8 24" fill="none" stroke="${K}" stroke-width="4.6" stroke-linecap="round"/>`),
    check: (px, col) => svg(px, `<circle cx="16" cy="16" r="13" fill="${col || UIC.mint}" ${st(2.8)}/><path d="M9.5 16.5l4.4 4.4 8.6-9" fill="none" stroke="${UIC.white}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>`),
    /* 주인공 얼굴(설정 버튼). 도토 = 빨강 모자, 토리 = 분홍 모자 + 큰 리본 */
    heroM: px => svg(px, `<ellipse cx="7" cy="9" rx="3.6" ry="4.6" fill="${UIC.fur}" ${st(2.2)}/><ellipse cx="25" cy="9" rx="3.6" ry="4.6" fill="${UIC.fur}" ${st(2.2)}/><ellipse cx="16" cy="18" rx="11.5" ry="10.5" fill="${UIC.fur}" ${st()}/><ellipse cx="16" cy="22" rx="6.4" ry="4.8" fill="${UIC.belly}" stroke="none"/><path d="M5 13c0-6.5 5-9.5 11-9.5S27 6.5 27 13z" fill="${UIC.capM}" ${st()}/><path d="M4 13.2h24" ${st(3)} fill="none"/>${face(16, 18, .95)}<ellipse cx="16" cy="21.6" rx="1.7" ry="1.2" fill="${K}"/>`),
    heroF: px => svg(px, `<ellipse cx="7" cy="9" rx="3.6" ry="4.6" fill="${UIC.fur}" ${st(2.2)}/><ellipse cx="25" cy="9" rx="3.6" ry="4.6" fill="${UIC.fur}" ${st(2.2)}/><ellipse cx="16" cy="18" rx="11.5" ry="10.5" fill="${UIC.fur}" ${st()}/><ellipse cx="16" cy="22" rx="6.4" ry="4.8" fill="${UIC.belly}" stroke="none"/><path d="M5 13c0-6.5 5-9.5 11-9.5S27 6.5 27 13z" fill="${UIC.capF}" ${st()}/><path d="M4 13.2h24" ${st(3)} fill="none"/><path d="M24.5 5.5l5.5-2.4v7.4zM24.5 5.5l-3.6-3.6v7.2z" fill="${UIC.bow}" ${st(2.2)}/><circle cx="24.5" cy="5.6" r="2" fill="${UIC.bow}" ${st(2)}/>${face(16, 18, .95)}<ellipse cx="16" cy="21.6" rx="1.7" ry="1.2" fill="${K}"/>`)
  };
  return I;
})();
const seasonIcon = (id, px) => Icon[id](px);
