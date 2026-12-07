'use strict';
/* ===== 공통 UI 조각 ===== */
/* 토스트: #toast 에 잠깐 띄운다. core.toast(msg) 가 이 함수를 부른다. */
let __toastTimer = 0;
function Toast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(__toastTimer);
  __toastTimer = setTimeout(() => el.classList.remove('on'), 1800);
}
