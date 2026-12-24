'use strict';
// Ads exist only where a store page brings a bridge (SanhaengAds). Without one, as in the app and on the web, nothing here shows.
// A rewarded ad is always the player's choice. The other kind waits for a finished trail and never appears during a climb.
const Ads=(()=>{
 const T=(...s)=>Relay.say(...s),link=()=>globalThis.SanhaengAds;
 const EVERY=3,GAP=240e3; // finished trails and time between two unasked ads
 let state='',wins=0,last=Date.now(),quiet=false;
 const can=()=>{try{return !!link()?.can('rewarded')}catch{return false}};
 const busy=()=>state==='show'||state==='check';
 const notes={
   show:()=>T('광고를 불러오고 있어요…','Loading the ad…','正在加载广告…'),
   check:()=>T('보상을 확인하고 있어요…','Checking the reward…','正在确认奖励…'),
   skipped:()=>T('광고를 끝까지 보면 받을 수 있어요.','Watch to the end to get it.','看完广告即可获得。'),
   none:()=>T('지금은 볼 수 있는 광고가 없어요.','No ad is available right now.','暂时没有可播放的广告。'),
   failed:()=>T('보상을 확인하지 못했어요.','The reward could not be confirmed.','无法确认奖励。')
 };
 const note=()=>state?'<small class="passNote" role="status">'+notes[state]()+'</small>':'';
 const clear=()=>{if(!busy())state=''};
 // Pays once, and only after the ad server confirms it.
 async function watch(redraw,pay){
   if(busy()||!can())return;
   state='show';redraw();let result='failed';
   try{result=await link().rewarded(()=>{state='check';redraw()})}catch{}
   Metrics.log('ad',{kind:'rewarded',result,place:mode});
   last=Date.now();state=result==='paid'?'':notes[result]?result:'failed';
   if(result==='paid')pay();else redraw()
 }
 function won(){wins++;if(wins>=EVERY-1)try{link()?.prepare?.()}catch{}}
 // Runs go() in every case: after the ad, or straight away when none is due or ready.
 function between(go){
   const due=!busy()&&!!link()&&wins>=EVERY&&Date.now()-last>=GAP;
   if(!due)return false;
   state='show';
   (async()=>{let shown=false;try{shown=await link().interstitial()}catch{}
     Metrics.log('ad',{kind:'interstitial',result:shown?'shown':'none',place:mode});
     // With nothing to show, ask again only after another finished trail; go() comes back through here.
     state='';wins=shown?0:EVERY-1;if(shown)last=Date.now();go()})();
   return true
 }
 return {can,busy,note,clear,watch,won,between,get quiet(){return quiet},set quiet(v){quiet=v}};
})();
