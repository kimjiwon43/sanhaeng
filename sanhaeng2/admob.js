'use strict';
// Google ads in the Android app. The app brings SanhaengAdMob; on the web this file does nothing.
// Only rewarded ads exist, and the player starts each one.
(()=>{
 const app=globalThis.SanhaengAdMob;if(!app)return;
 let waiting=null;
 function answer(kind,result){const done=waiting;waiting=null;done?.(result)}
 globalThis.AdMob={answer,
   get privacy(){try{return app.privacyNeeded()}catch{return false}},
   openPrivacy(){try{app.privacy()}catch{}}};
 const ready=()=>{try{return app.ready('rewarded')}catch{return false}};
 globalThis.SanhaengAds={
   can:kind=>kind==='rewarded'&&ready(),
   rewarded:async()=>ready()?await new Promise(done=>{waiting?.('failed');waiting=done;try{app.show('rewarded')}catch{answer('rewarded','failed')}}):'none'
 }
})();
