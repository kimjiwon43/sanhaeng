'use strict';
/* ===== 장면 전환 (SCREENS 1-2) =====
   core.go() 가 고른 전환을 실제로 그린다. cloudWipe(구름이 덮었다 걷힘) / tabSwitch(옆으로 밀기).
   둘 다 state.busy 로 입력을 막고, 끝나면 풀어 준다. */
function cloudWipe(done) {
  const w = document.getElementById('wipe');
  if (!w) { done(); return; }
  const g = w.getContext('2d');
  w.width = W; w.height = H;
  w.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block;z-index:40';
  state.busy = true;
  let k = 0, fired = false, T = 20;
  const fire = () => { if (fired) return; fired = true; try { done(); } catch (e) { } };
  const end = () => { w.style.display = 'none'; state.busy = false; };
  const step = () => {
    k++;
    const u = Math.min(1, k / T), cover = u < 0.5 ? u * 2 : (1 - u) * 2;
    const W = w.width, H = w.height, n = H > W ? 33 : 11;   /* 도중에 화면 크기가 바뀌어도 이 전환은 처음 크기로 그린다 */
    g.clearRect(0, 0, W, H);
    if (cover > 0.01) {
      for (let i = 0; i < n; i++) {
        const x = (i % 11 / 10) * (W + 160) - 80, y = H * 0.5 + Math.sin(i * 1.7) * H * 0.42;
        const r = 150 * cover + 30;
        g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#f2fbff'; g.fill();
        g.lineWidth = 4; g.strokeStyle = 'rgba(74,44,26,.16)'; g.stroke();
      }
    }
    if (k >= Math.round(T * 0.45)) fire();
    if (k >= T) { end(); return; }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  /* 백그라운드 탭에서 RAF 가 멈춰도 진행이 막히지 않게 */
  setTimeout(() => { fire(); end(); }, 700);
}

function tabSwitch(done, dir) {
  const st = document.getElementById('stage');
  if (!st) { done(); return; }
  state.busy = true;
  st.style.transition = 'transform .16s ease-in';
  st.style.transform = `translate(-50%,-50%) translateX(${(dir || 1) * -26}px) scale(${st.style.getPropertyValue('--s') || 1})`;
  setTimeout(() => {
    try { done(); } catch (e) { }
    st.style.transform = `translate(-50%,-50%) translateX(${(dir || 1) * 26}px) scale(${st.style.getPropertyValue('--s') || 1})`;
    setTimeout(() => { st.style.transition = ''; st.style.transform = ''; fit(); state.busy = false; }, 30);
  }, 160);
}
