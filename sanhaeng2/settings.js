'use strict';
// Sound buses, vibration and the settings sheet. The sheet sits above any menu, so it never changes the hike underneath.
const Settings=(()=>{
 const T=(...s)=>Relay.say(...s);
 let root=null,moving=false,sfx=null,tune=null,echo=null;
 const level=k=>Math.min(1,Math.max(0,Number(save.mix?.[k]??{music:.8,sfx:1}[k])||0));
 const touch=()=>!!globalThis.matchMedia?.('(pointer:coarse)').matches;
 // Keyboard shortcuts only confuse people holding a phone.
 const keys=s=>touch()?s.replace(/ \/ [EF](?=$|<| )/g,'').replace(/ · H(?=$|<)/g,'').replace('두 번 탭 또는 스페이스 두 번','두 번 탭').replace(' · Space','').replace(' · 키보드 A 후 ← → 로 조준',''):s;
 function wire(ac,limiter){
   sfx=ac.createGain();tune=ac.createGain();sfx.connect(limiter);tune.connect(limiter);
   // A short, dark echo gives the plucked melody some room.
   echo=ac.createGain();const d=ac.createDelay(1),f=ac.createBiquadFilter(),back=ac.createGain();
   echo.gain.value=.3;d.delayTime.value=.29;f.type='lowpass';f.frequency.value=2100;back.gain.value=.34;
   echo.connect(d).connect(f).connect(back).connect(d);f.connect(tune);apply()
 }
 function apply(){if(sfx){sfx.gain.value=level('sfx');tune.gain.value=3*level('music')}}
 function pluck(ac,n,d,v,t){
   const f=440*2**((n-69)/12),g=ac.createGain(),low=ac.createBiquadFilter();
   low.type='lowpass';low.Q.value=.8;low.frequency.setValueAtTime(Math.min(9000,f*7),t);low.frequency.exponentialRampToValueAtTime(Math.max(180,f*1.5),t+d*.7);
   g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   for(const [type,ratio,cents,mix] of [['triangle',1,-3,.8],['sawtooth',1,4,.16],['sine',2,0,.24]]){
     const o=ac.createOscillator(),m=ac.createGain();o.type=type;o.frequency.value=f*ratio;o.detune.value=cents;m.gain.value=mix;
     o.connect(m).connect(low);o.start(t);o.stop(t+d+.02)
   }
   low.connect(g);g.connect(tune);if(n>55)g.connect(echo)
 }
 function buzz(pattern){if(save.buzz!==false&&!document.hidden)try{navigator.vibrate?.(pattern)}catch{}}
 const slider=(k,name)=>'<label><span>'+name+'</span><input type="range" min="0" max="10" step="1" data-mix="'+k+'" value="'+Math.round(level(k)*10)+'" aria-label="'+name+'"><b>'+Math.round(level(k)*10)+'</b></label>';
 const line=(name,...b)=>'<div class="setRow"><span>'+name+'</span>'+b.join('')+'</div>';
 const pick=(id,name,on)=>'<button data-set="'+id+'" aria-pressed="'+!!on+'">'+name+'</button>';
 // The Windows app has its own window; a page in a browser does not.
 let full=false;
 globalThis.desktop?.onFull(on=>{full=on;if(root&&!moving)draw()});
 function draw(){
   root.innerHTML='<section class="panel" role="dialog" aria-modal="true" aria-label="'+T('설정','Settings','设置')+'"><h2>'+T('설정','Settings','设置')+'</h2>'+
     line(T('소리','Sound','声音'),pick('sound',save.sound?T('켬','On','开'):T('끔','Off','关'),save.sound))+
     slider('music',T('음악','Music','音乐'))+slider('sfx',T('효과음','Effects','音效'))+
     (navigator.vibrate&&!globalThis.desktop?line(T('진동','Vibration','振动'),pick('buzz',save.buzz!==false?T('켬','On','开'):T('끔','Off','关'),save.buzz!==false)):'')+
     (mode==='home'?line(T('튜토리얼','Tutorial','教程'),pick('tutorial','▶ '+T('다시 하기','Play again','再玩一次'),false))+line(T('언어','Language','语言'),...['ko','en','zh'].map((k,i)=>pick('lang-'+k,['한국어','English','中文'][i],save.lang===k)))+
       line(T('인트로','Intro','片头'),pick('intro','▶ '+T('다시 보기','Watch','观看'),false))+
       line(T('기록','Progress','进度'),pick('move',T('다른 기기로 옮기기','Move devices','转移到其他设备'),false))+
       (Pass.shop?line(T('전체 이용권','Full pass','完整通行证'),pick('pass',Pass.open()?T('구매함','Owned','已购买'):T('보기','View','查看'),Pass.open())):'')+(Ads.has()?line(Ads.owner?T('선물 제안','Gift offers','礼物提示'):T('광고 선물 제안','Ad gift offers','广告礼物提示'),pick('offers',save.offers!==false?T('켬','On','开'):T('끔','Off','关'),save.offers!==false)):'')+(globalThis.AdMob?.privacy?line(T('광고 개인정보','Ad privacy','广告隐私'),pick('adPrivacy',T('선택 바꾸기','Change','更改'),false)):'')+
       (Metrics.ready?line(T('익명 플레이 통계','Anonymous statistics','匿名游戏统计'),pick('metrics',Metrics.on?T('보냄','Sending','发送'):T('안 보냄','Off','不发送'),Metrics.on)):''):'')+
     (globalThis.desktop?line(T('화면','Screen','屏幕'),pick('full',T('전체 화면','Full screen','全屏')+' · F11',full))+line(T('게임','Game','游戏'),pick('quit',T('게임 종료','Quit game','退出游戏'),false)):'')+
     '<small>'+T('기록은 이 기기에 저장돼요.','Progress is saved on this device.','进度保存在本设备。')+'<br>Font: Galmuri © Minseo Lee, SIL OFL 1.1'+(Metrics.ready&&!globalThis.SanhaengMetrics?'<br><a href="https://kimjiwon43.github.io/sanhaeng2-play/privacy.html" target="_blank" rel="noopener" style="color:inherit">'+T('개인정보 안내','Privacy policy','隐私政策')+'</a>':'')+'</small><button class="gold" data-set="close">'+T('닫기','Close','关闭')+'</button></section>'
 }
 function close(){if(!root)return false;if(moving){moving=false;draw();return true}const old=root;root=null;old.remove();store();return true}
 function open(){
   if(root)return;
   root=document.createElement('div');root.id='settings';draw();document.body.append(root);root.querySelector('.gold').focus({preventScroll:true});
   root.oninput=e=>{const k=e.target.dataset.mix;if(!k)return;(save.mix??={})[k]=e.target.value/10;e.target.nextElementSibling.textContent=e.target.value;apply();if(k==='sfx')ping(76)};
   root.onclick=e=>{
     if(e.target===root){if(!moving)close();return}
     const step=e.target.closest('button')?.dataset.move;
     if(step){unlock();ping(76);Transfer.act(step).then(stay=>{if(!stay)close()});return}
     const id=e.target.closest('button')?.dataset.set;if(!id)return;unlock();
     if(id==='close'){close();return}
     if(id==='move'){moving=true;Transfer.open(root);return}
     if(id==='tutorial'){close();Tutorial.replay();return}
     if(id==='intro'){close();Intro.open();return}
     if(id==='metrics')Metrics.choose(!Metrics.on);
     if(id==='offers')save.offers=save.offers===false;
     if(id==='adPrivacy'){AdMob.openPrivacy();return}
     if(id==='pass'){if(!Pass.open()){close();Traverse.act('rangePass')}return}
     if(id==='full'){desktop.toggleFull();return}
     if(id==='quit'){store();desktop.quit();return}
     if(id==='sound')save.sound=!save.sound;
     if(id==='buzz'){save.buzz=save.buzz===false;buzz(25)}
     if(id.startsWith('lang-')){save.lang=id.slice(5);document.documentElement.lang=save.lang;document.title=Locale.tr('산행 2');screens('home')}
     store();ping(76);draw()
   };
   root.onchange=e=>{if(e.target.type==='file')Transfer.file(e.target.files[0])};
   root.onkeydown=e=>{e.stopPropagation();if(e.code==='Escape')close()}
 }
 return {open,close,active:()=>!!root,wire,apply,pluck,buzz,keys,touch,level,get sfx(){return sfx}}
})();
