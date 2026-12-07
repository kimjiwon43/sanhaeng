'use strict';
/* 아기 다람쥐 등산객 그리기(C안 그림체). 로비·상점·게임·결과가 같은 함수를 쓴다.
   남 '도토' / 여 '토리'. 외곽선 진갈색(PAL.line), 평면 채색 + 그림자 한 단, 점눈. */
/* hero.js 가 그린다. 기존 화면이 부르던 이름·인자를 그대로 받는 얇은 래퍼. */
function drawHiker(c, x, y, scale, o) { o = o || {}; drawHero(c, Object.assign({}, o, { x, y, h: scale * HERO_H, facing: o.flip ? -1 : 1 })); }
/* 디버그: 표정·자세 시트(#shot=lobby&sheet=1) */
function drawPoseSheet(c) {
  c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, 0, W, H);
  const poses = [['idle', {}], ['run', {}], ['jump', { vz: 300 }], ['slide', {}], ['cheer', {}], ['run', { face: 'hit' }], ['tired', { face: 'tired' }], ['idle', { land: 0.8 }]];
  poses.forEach((p, i) => { const col = i % 4, row = (i / 4) | 0; drawHiker(c, OX + 130 + col * 235, 250 + row * 250, 1.45, Object.assign({ gender: i % 2 ? 'f' : 'm', set: SETS[(i * 2 + 1) % SETS.length], pose: p[0], t: 1.3 + i * 0.2 }, p[1])); });
}
