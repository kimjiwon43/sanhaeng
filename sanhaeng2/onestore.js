// ONE store web game: start the store's SDK first, then load the game, then connect ads, pause, back and exit.
// Placement IDs come from ONEconsole (수익화 > 인앱 광고). An empty one keeps that kind of ad off.
const PLACE={rewarded:'',interstitial:''};
const SDK='https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const quick=(p,ms)=>Promise.race([p,wait(ms).then(()=>{throw Error('timeout')})]);
let sdk=null,info=null,loaded=false;
try{
 sdk=(await quick(import(globalThis.SDK_URL||SDK),8000)).createSDK();
 // pause: an ad, a payment or another app is in front.
 sdk.on('pause',()=>{if(loaded){blurGame();ac?.suspend()}});
 sdk.on('resume',ev=>{if(!loaded)return;if(typeof ev?.ringerSilent==='boolean')Ads.quiet=ev.ringerSilent;if(!Ads.quiet)ac?.resume()});
 sdk.on('exit',()=>{if(loaded){blurGame();store()}});
 sdk.onBackPressed(()=>loaded&&gameBack()===true);
 info=await sdk.initializeAsync();
 if(info?.err)throw Error('unsupported')
}catch(e){console.warn('ONE store SDK',e?.reason||e?.message);sdk=null}

const inset=info?.safeArea;
if(inset)for(const side of ['top','bottom'])if(inset[side]>0)document.documentElement.style.setProperty('--safe-'+side,inset[side]+'px');

const list=JSON.parse(document.getElementById('game').textContent);let done=0;
await Promise.all(list.map(src=>new Promise((ok,no)=>{
 const s=document.createElement('script');s.src=src;s.async=false;
 s.onload=()=>{sdk?.setLoadingProgress(Math.round(++done/list.length*100));ok()};s.onerror=()=>no(Error(src));
 document.body.append(s)
})));
loaded=true;
if(info?.ringerSilent)Ads.quiet=true;
// A first visit follows the store's language.
const lang=(info?.userLanguage||'').slice(0,2);
if(lastGood===null&&['ko','en','zh'].includes(lang)&&save.lang!==lang){save.lang=lang;document.documentElement.lang=lang;if(mode==='home')screens('home')}

if(sdk){
 const has=kind=>!!PLACE[kind]&&sdk.ads.isSupported(kind);
 const rewarded=has('rewarded')&&sdk.ads.isSupported('getRewardStatus');
 globalThis.SanhaengAds={
   can:kind=>kind==='rewarded'?rewarded:has(kind),
   prepare(){if(has('interstitial'))sdk.ads.loadInterstitial({placementId:PLACE.interstitial})},
   async interstitial(){
     if(!has('interstitial')||!await quick(sdk.ads.isReadyAsync('interstitial',PLACE.interstitial),2500))return false;
     return (await sdk.ads.showInterstitialAsync({placementId:PLACE.interstitial})).status==='completed'
   },
   // 'paid' only after the ad server has the view on record; the client's own answer is not proof.
   async rewarded(checking){
     const requestId=crypto.randomUUID();
     const r=await sdk.ads.showRewardedAsync({placementId:PLACE.rewarded,requestId});
     sdk.ads.loadRewarded({placementId:PLACE.rewarded});
     if(r.status==='dismissed')return 'skipped';
     if(r.status!=='rewarded')return ['no_fill','ad_opt_out'].includes(r.reason)?'none':'failed';
     checking();
     for(const until=Date.now()+30000;Date.now()<until;await wait(2000)){
       const got=await sdk.ads.getRewardStatusAsync(requestId);
       if(got.status==='received')return 'paid';
       if(got.status==='failed'){console.warn('reward',got.reason,requestId);return 'failed'}
     }
     return 'failed'
   }
 };
 if(rewarded)sdk.ads.loadRewarded({placementId:PLACE.rewarded});
 sdk.startGameAsync().catch(e=>console.warn('startGame',e?.reason))
}
