'use strict';
/* 광고 창구. 게임은 Ads.available() / Ads.maybeShowInterstitial(reason) / Ads.showRewarded() 세 개만 부른다.
   안드로이드 앱(Capacitor)은 store/app/ads-native-src.js, 원스토어 웹게임은 index.html 이 Ads.attach(backend) 로 실제 광고를 연결한다.
   그 외(일반 웹·토스·itch.io)는 backend 가 없어서 전부 no-op, available()=false → 보상형 버튼도 그려지지 않는다.
   광고 ID 는 여기 없다(store/app/ads-config.json). 이 파일은 "언제 보여 줄지" 정책만 가진다. */

/* 광고 정책 표 — 숫자는 여기서만 바꾼다 */
const ADS_POLICY = Object.freeze({
  reasons: ['result'],        /* 전면 광고를 허용하는 자리: 판이 끝나 결과 화면으로 가는 순간뿐 (플레이 중 금지) */
  graceRuns: 2,               /* 처음 N판은 전면 광고 금지 */
  everyRuns: 3,               /* 이후 전면 광고 사이 최소 N판 */
  minGapMs: 180000,           /* 직전 광고(전면·보상형)로부터 최소 간격 3분 */
  inputGuardMs: 450,          /* 광고가 닫힌 직후 이 시간 동안 입력을 삼켜 게임 쪽 오입력을 막는다 */
  storageKey: 'sanhaeng.ads.v1',
});

/* 순수 규칙: 이번 판(runs 번째 판 종료)에 전면 광고를 내도 되는가 */
function interstitialDue(st, now, lastAdAt, P) {
  if (st.runs <= P.graceRuns) return false;
  if (st.runs - st.lastRun < P.everyRuns) return false;
  if (now - lastAdAt < P.minGapMs) return false;
  return true;
}

/* env: { isNative(), inPlay(), now(), storage, emit(name), guardInput(ms) } — 브라우저 의존을 밖에서 주입해 규칙을 테스트할 수 있게 한다 */
function createAds(env, P) {
  let backend = null, busy = false, lastAdAt = -Infinity;
  const st = { runs: 0, lastRun: 0 };
  const load = () => { try { const o = JSON.parse(env.storage.getItem(P.storageKey)); if (o && Number.isInteger(o.runs) && Number.isInteger(o.lastRun)) { st.runs = o.runs; st.lastRun = o.lastRun; } } catch (e) { } };
  const save = () => { try { env.storage.setItem(P.storageKey, JSON.stringify(st)); } catch (e) { } };
  const live = () => !!backend && !env.inPlay();
  /* 광고 동안 소리를 멈췄다 재개하고, 닫힌 뒤 잠깐 입력을 막는다. 광고 실패가 게임 흐름을 막지 않도록 여기가 경계(try/finally). */
  async function run(fn) {
    busy = true; env.emit('os-pause');
    try { return await fn(); }
    finally { lastAdAt = env.now(); env.guardInput(P.inputGuardMs); env.emit('os-resume'); busy = false; }
  }
  return {
    attach(b) { if (env.isNative() && b) { backend = b; load(); } },
    available() { return !!backend; },
    rewardedReady() { return !!backend && !busy && !env.inPlay() && backend.ready('rewarded'); },
    async maybeShowInterstitial(reason) {
      if (!live() || busy || !P.reasons.includes(reason)) return false;
      st.runs++; save();                       /* 광고를 못 보여도 판 수는 센다 */
      if (!interstitialDue(st, env.now(), lastAdAt, P) || !backend.ready('interstitial')) return false;
      try { await run(() => backend.showInterstitial()); } catch (e) { return false; }
      st.lastRun = st.runs; save(); return true;
    },
    async showRewarded() {
      if (!live() || busy || !backend.ready('rewarded')) return false;
      try { return (await run(() => backend.showRewarded())) === true; } catch (e) { return false; }
    },
    _state: st,
  };
}

const Ads = typeof window === 'undefined' ? null : createAds({
  isNative() { try { return !!window.OneStoreAds || !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform()); } catch (e) { return false; } },
  inPlay() { return typeof state !== 'undefined' && state.screen === 'play'; },
  now: () => Date.now(),
  storage: window.localStorage,
  emit(name) { dispatchEvent(new CustomEvent(name, { detail: {} })); },
  guardInput(ms) {
    if (ms <= 0) return; const until = Date.now() + ms;
    const eat = e => { if (Date.now() < until) { e.stopImmediatePropagation(); e.preventDefault(); } else T.forEach(t => removeEventListener(t, eat, true)); };
    const T = ['pointerdown', 'pointerup', 'pointermove', 'click', 'touchstart', 'touchend', 'keydown']; T.forEach(t => addEventListener(t, eat, true));
    setTimeout(() => T.forEach(t => removeEventListener(t, eat, true)), ms + 50);
  },
}, ADS_POLICY);

if (typeof module !== 'undefined' && module.exports) module.exports = { ADS_POLICY, interstitialDue, createAds };
