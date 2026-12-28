/* 안드로이드 앱에서만 들어가는 광고 연결. 언제 보여 줄지는 js/ads.js 가 정한다 */
(() => {
  if (!window.AppAds) return;
  const wait = {};
  window.appAd = (kind, result) => { const f = wait[kind]; delete wait[kind]; if (f) f(result); };
  const show = kind => new Promise(done => { wait[kind] = done; AppAds.show(kind); });
  window.OneStoreAds = true; /* js/ads.js 는 이 표시가 있어야 광고를 받는다 */
  Ads.attach({
    ready: kind => AppAds.ready(kind),
    showInterstitial: async () => { if (await show('interstitial') !== 'shown') throw new Error('ad failed'); return true; },
    showRewarded: async () => (await show('rewarded')) === 'earned',
  });
})();
