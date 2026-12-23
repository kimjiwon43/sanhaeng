const L={};const S=globalThis.stub={log:[],ad:'rewarded',got:'received',ready:true,inter:'completed'};
const sdk={on:(n,f)=>L[n]=f,onBackPressed:f=>S.back=f,emit:(n,e)=>L[n](e),initializeAsync:async()=>globalThis.stubFail?Promise.reject({reason:'timeout'}):{ringerSilent:false,userLanguage:globalThis.stubLang,safeArea:{top:30,bottom:20}},
setLoadingProgress:n=>S.progress=n,startGameAsync:async()=>{S.started=true},ads:{isSupported:()=>true,loadRewarded(){},loadInterstitial(){S.log.push('load')},isReadyAsync:async()=>S.ready,
showInterstitialAsync:async()=>{S.log.push('inter');L.pause({reason:'ad'});await new Promise(r=>setTimeout(r,60));L.resume({});return {status:S.inter}},
showRewardedAsync:async o=>{S.log.push('reward');S.id=o.requestId;L.pause({reason:'ad'});await new Promise(r=>setTimeout(r,120));L.resume({});return S.ad==='rewarded'?{status:'rewarded'}:S.ad==='dismissed'?{status:'dismissed'}:{status:'failed',reason:S.ad}},
getRewardStatusAsync:async id=>({status:id===S.id?S.got:'not_received'})}};
S.emit=sdk.emit;export const createSDK=()=>sdk;
