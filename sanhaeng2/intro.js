'use strict';
// Opening film. Plays once on the first visit, always skippable, replayable from the title.
const Intro=(()=>{
 const T=Relay.say;
 let root=null,timer=0,url='';
 const active=()=>!!root;
 function close(){
   if(!root)return;
   const old=root;root=null;clearTimeout(timer);
   removeEventListener('keydown',keys,true);document.removeEventListener('visibilitychange',visible);
   old.querySelector('video').pause();old.classList.add('leaving');
   setTimeout(()=>{old.remove();if(url){URL.revokeObjectURL(url);url=''}},450);
   save.introSeen=true;store();homeAt=now
 }
 function keys(e){
   e.stopImmediatePropagation();
   if(['Space','Enter','Escape'].includes(e.code)&&!e.repeat){e.preventDefault();close()}
 }
 function visible(){const v=root?.querySelector('video');if(v)document.hidden?v.pause():v.play().catch(()=>{})}
 function open(){
   if(root)return;
   const el=root=document.createElement('div');el.id='intro';
   // Android draws a grey play icon on a video without a poster, so give it a clear one and show the film from its first frame.
   el.innerHTML='<video playsinline preload="auto" disablepictureinpicture poster="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="></video><p></p><button>'+T('건너뛰기','Skip','跳过')+' ▸▸</button>';
   document.body.append(el);
   const v=el.querySelector('video'),hint=el.querySelector('p'),skip=el.querySelector('button');
   const say=s=>{hint.textContent=s;hint.hidden=!s};
   const loud=()=>!!navigator.userActivation?.hasBeenActive&&save.sound;
   const quiet=()=>say(v.muted&&save.sound?T('♪ 화면을 누르면 소리가 켜져요','♪ Tap for sound','♪ 点击开启声音'):'');
   const go=()=>v.play().then(quiet,()=>{
     // Sound or autoplay refused: retry silently, then wait for a tap.
     if(!v.muted){v.muted=true;return v.play().then(quiet,()=>say(T('▶ 눌러서 시작','▶ Tap to start','▶ 点击开始')))}
     say(T('▶ 눌러서 시작','▶ Tap to start','▶ 点击开始'))
   });
   v.volume=.8*Settings.level('music')/.8;v.muted=!loud();say(T('불러오는 중…','Loading…','加载中…'));
   v.onended=close;v.onerror=close;
   v.onplaying=()=>{clearTimeout(timer);el.classList.add('rolling')};
   timer=setTimeout(()=>{if(root===el&&v.readyState<3)close()},12000);
   skip.onclick=e=>{e.stopPropagation();unlock();close()};
   el.onclick=()=>{unlock();if(save.sound)v.muted=false;quiet();if(v.paused)go()};
   addEventListener('keydown',keys,true);document.addEventListener('visibilitychange',visible);
   const src='intro.mp4?v=62';
   // The Android asset loader has no byte ranges, so hand the player a whole file there.
   if(location.hostname==='appassets.androidplatform.net')fetch(src).then(r=>r.blob()).then(b=>{if(root===el){url=URL.createObjectURL(b);v.src=url;go()}}).catch(close);
   else{v.src=src;go()}
 }
 function first(){if(!save.introSeen&&location.search!=='?qa')open()}
 return {active,open,close,first}
})();
