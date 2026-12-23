'use strict';
// Google ads in the Android app. The app brings SanhaengAdMob; on the web this file does nothing.
// A pass owner never sees the unasked kind. Rewarded ads stay a choice for everyone.
(()=>{
 const app=globalThis.SanhaengAdMob;if(!app)return;
 const waiting={};
 const show=kind=>new Promise(done=>{waiting[kind]?.('failed');waiting[kind]=done;try{app.show(kind)}catch{answer(kind,'failed')}});
 function answer(kind,result){const done=waiting[kind];delete waiting[kind];done?.(result)}
 globalThis.AdMob={answer,
   get privacy(){try{return app.privacyNeeded()}catch{return false}},
   openPrivacy(){try{app.privacy()}catch{}}};
 globalThis.SanhaengAds={
   can:kind=>{try{return app.ready(kind)}catch{return false}},
   prepare(){},
   interstitial:async()=>!Pass.owned&&app.ready('interstitial')&&await show('interstitial')==='shown',
   rewarded:async()=>app.ready('rewarded')?await show('rewarded'):'none'
 }
})();
