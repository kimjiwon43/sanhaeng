// Promo films from the real game, one virtual frame at a time, with the game's own sound.
// node store/icon/film.cjs <web|mobile> <ko|en|zh> <work folder>   then encode.swift joins frames and sound.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),{mascot,L}=require('./panels.cjs');
const [,,kind,lang,dir]=process.argv,web=kind==='web',FPS=30,l=L[lang],only=process.argv[5]==='stills';
const [w,h,dpr]=web?[960,540,2]:[360,640,3];
const T={ko:{cap:[['한 칸, 또 한 칸!','정확히 착지하면 연속 보너스'],['바람을 읽고','설악의 얼음 발판을 건너요'],['점점 더 아찔하게','월출산 바위 능선'],['잠깐, 쉬어 가요','긴 산길마다 쉼터'],['드디어 정상!','다섯 산이 기다려요']],end:web?'설치 없이 브라우저에서':'한 손으로 정상까지',go:web?'지금 바로 플레이':'지금 산에 올라요',jump:'점프',walk:'이동'},
 en:{cap:[['One ledge at a time!','Land in the center to build a streak'],['Read the wind','Cross Seorak’s icy ledges'],['Higher and harder','Wolchul’s rocky ridge'],['Catch your breath','Rest stops on every long trail'],['The summit!','Five mountains to climb']],end:web?'No install. Just your browser.':'One thumb to the top',go:web?'Play it now':'Start climbing',jump:'Jump',walk:'Walk'},
 zh:{cap:[['一步一步往上跳！','落在中心可累积连击'],['看准风向','越过雪岳山的冰台'],['越高越惊险','月出山的岩石山脊'],['歇口气，再出发','漫长山路设有休息处'],['终于登顶！','五座大山等你挑战']],end:web?'无需安装，浏览器即玩':'单手登顶',go:web?'马上开始':'现在出发',jump:'跳跃',walk:'移动'}}[lang];
const TOTAL=27;
(async()=>{const srv=await require('../../qa/serve.cjs')(),b=await chromium.launch({channel:'chrome'}),c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:dpr,hasTouch:!web,isMobile:!web}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.stack));
 fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir+'/f',{recursive:true});
 await p.addInitScript(([lang,total])=>{
  let v=0,q=[],id=0;performance.now=()=>v*1000;window.requestAnimationFrame=f=>(q.push(f),++id);
  let seed=7;Math.random=()=>(seed=(seed*16807)%2147483647)/2147483647;
  window.AudioContext=window.webkitAudioContext=function(){const o=new OfflineAudioContext(2,48000*total,48000);Object.defineProperty(o,'currentTime',{get:()=>v});Object.defineProperty(o,'state',{get:()=>'running'});o.resume=o.suspend=async()=>{};return window.tape=o};
  Element.prototype.setPointerCapture=()=>{};
  window.filmStep=dt=>{v+=dt;const a=q;q=[];for(const f of a)f(v*1000);return v};
  localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,wins:5,seorakWins:1,hallaWins:1,jiriWins:1,wolWins:1,guided:true,sound:true,lang}))
 },[lang,TOTAL]);
 await p.goto(srv.url);await p.evaluate(require('../../qa/steer.cjs').steer);
 await p.evaluate(async([web,font,mas,l,T,w,h])=>{
  const k=document.createElement('link');k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family='+font.replaceAll(' ','+')+'&display=block';document.head.append(k);await new Promise((a,b)=>{k.onload=a;k.onerror=b});
  const s=document.createElement('style');s.textContent=`#tip{display:none!important}#ui[data-mode=play] #foot{visibility:hidden}#film{position:fixed;inset:0;z-index:99;pointer-events:none;font-family:'${font}';font-weight:400;overflow:hidden}
#film .cap{position:absolute;${web?'left:30px;top:150px;text-align:left;width:'+(290)+'px':'left:0;top:'+82+'px;text-align:center;width:100%'};transform-origin:${web?'0 50%':'50% 50%'}}
#film .cap b,#film .cap i{display:block;font-weight:400;font-style:normal;paint-order:stroke fill;stroke-linejoin:round}#film .cap b{font-size:${web?40:34}px;line-height:1.12;color:#ffe739;-webkit-text-stroke:9px #1b1238}#film .cap i{font-size:${web?19:17}px;margin-top:${web?6:1}px;color:#fff;-webkit-text-stroke:6px #1b1238}
#film .keys{position:absolute;left:30px;bottom:36px;display:flex;gap:10px;align-items:center;color:#fff;font-size:16px;paint-order:stroke fill;-webkit-text-stroke:5px #1b1238}#film kbd{font:inherit;-webkit-text-stroke:0;background:#fff;color:#1b1238;border-radius:9px;padding:9px 13px;box-shadow:0 5px #9aa7c4}#film kbd.on{background:#ffd93b;box-shadow:0 1px #a86b00;transform:translateY(4px)}
#film .dot{position:absolute;width:56px;height:56px;margin:-28px;border-radius:50%;background:#ffffff70;border:4px solid #fff;opacity:0}
#film .card{position:absolute;inset:0;background:repeating-conic-gradient(from 4deg at ${web?'74% 52%':'50% 62%'},#ffffff24 0 9deg,#fff0 9deg 20deg),linear-gradient(#1b7ff0,#58d0ff 55%,#0b2f86);display:none}
#film .logo{position:absolute;color:#ffe739;paint-order:stroke fill;-webkit-text-stroke:${web?20:18}px #47130f;filter:drop-shadow(0 7px 0 #47130f);white-space:nowrap;line-height:1;transform:rotate(-3deg)}
#film .pill{position:absolute;background:#e8283f;color:#fff;border:4px solid #47130f;border-radius:99px;white-space:nowrap;padding:7px 20px 9px}#film .say{position:absolute;color:#fff;paint-order:stroke fill;-webkit-text-stroke:8px #0a2160;white-space:nowrap}
#film .wipe{position:absolute;inset:-10% -60%;background:#ffd93b;transform:translateX(-130%) skewX(-12deg)}`;document.head.append(s);
  const d=document.createElement('div');d.id='film';const box=web?'left:16px;width:480px;text-align:center;':'left:0;width:100%;text-align:center;',size=(web?150:128)*l.logo[1]*(web||l.font[0]!=='L'?1:.86);
  d.innerHTML=`<div class=cap></div>${web?`<div class=keys><kbd data-k=l>◀</kbd><kbd data-k=r>▶</kbd>${T.walk}&nbsp;&nbsp;<kbd data-k=s>SPACE</kbd>${T.jump}</div>`:'<div class=dot></div>'}<div class=card><div class=mas style="position:absolute;inset:0">${mas}</div><div class=logo style="${box}top:${web?120:44}px;font-size:${size}px">${l.logo[0]}</div><div class=say style="${box}top:${web?300:200}px;font-size:${web?27:26}px"></div><div style="${box}position:absolute;top:${web?352:538}px"><span class=pill style="position:static;display:inline-block;font-size:${web?29:27}px"></span></div></div><div class=wipe></div>`;
  document.body.append(d);await document.fonts.load("40px '"+font+"'",JSON.stringify(T)+l.logo[0]+l.sub);
  const $=q=>d.querySelector(q),pop=t=>t>=.35?1:Math.max(0,1+2.2*(t/.35-1)**3+1.2*(t/.35-1)**2);
  let held=0,down=0,wait=0,pt=null;const key=(t,k,c)=>document.body.dispatchEvent(new KeyboardEvent('key'+t,{key:k,code:c||k,bubbles:true}));
  const lit=(n,on)=>$('[data-k='+n+']')?.classList.toggle('on',on);
  const walk=k=>{if(k===held)return;if(held)key('up',held<0?'ArrowLeft':'ArrowRight');held=k;if(k)key('down',k<0?'ArrowLeft':'ArrowRight');lit('l',k<0);lit('r',k>0)};
  const touch=t=>canvas.dispatchEvent(new PointerEvent(t,{pointerId:5,isPrimary:true,button:0,clientX:pt[0],clientY:pt[1],bubbles:true}));
  RangeFx.heading=()=>{};window.shotSet=(name)=>{walk(0);down=wait=0;$('.card').style.display='none';
   const go=(a,i,o={})=>{save.season=o.season??0;start(...a);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=i<0?topStep()+i:i;run.hp=3;run.rope=3;run.land=clock;run.score=o.score||0;fly=null;RangeFx.reset();screens('play')};
   if(name===0)go([false,false],4,{score:900});if(name===1)go([false,false,true],62,{score:7200});if(name===2)go([false,false,false,false,false,true],79,{score:11800});
   if(name===3){go([false,false,false,true],60,{season:2,score:8100});run.hp=2;screens('rest')}
   if(name===4){go([false,false,true],-2,{score:17400})}
   if(name==='card'||name==='end'){$('.card').style.display='block';$('.say').textContent=name==='end'?T.end:'';$('.pill').textContent=name==='end'?T.go:l.sub}};
  window.play1=(name)=>{if(mode==='boss'&&name===4){run.hp=3;run.misses=0;finish(true)} // one frame of a careful player
   if(mode!=='play')return walk(0);
   if(down>0){down--;if(!down){if(web){key('up',' ','Space');lit('s',false)}else touch('pointerup')}return}
   if(fly){walk(0);wait=web?9:8;return}
   const k=steer();walk(k);if(k||Hazard.danger()||grip()&&Math.abs(tension())>.4)return;if(wait-->0)return;
   if(web){key('down',' ','Space');lit('s',true);down=5}else{pt=[w/2+clamp(arrival()-drift(),-190,190)*S,h*.55];touch('pointerdown');down=3;window.tapAt=performance.now()/1000}};
  window.dress=(name,t,len)=>{const cap=$('.cap'),x=T.cap[name];
   cap.style.display=x?'block':'none';if(!web)cap.style.top=mode==='play'?'74px':'46px',cap.style.display=x&&mode!=='win'?'block':'none';if(x){const html='<b>'+x[0]+'</b><i>'+x[1]+'</i>';if(cap.innerHTML!==html)cap.innerHTML=html;cap.style.transform='scale('+pop(t-.12)+')'}
   if($('.keys'))$('.keys').style.display=typeof name==='number'&&mode==='play'?'flex':'none';
   const dot=$('.dot');if(dot&&pt){const a=performance.now()/1000-(window.tapAt||-9);dot.style.opacity=typeof name==='number'&&mode==='play'&&a<.4?1-a/.4:0;dot.style.left=pt[0]+'px';dot.style.top=pt[1]+'px';dot.style.transform='scale('+(1+a*1.4)+')'}
   if(typeof name==='string'){const bob=Math.sin(t*5)*6;$('.mas').style.transform=`translateY(${bob+(1-pop(t-.05))*h}px)`;$('.logo').style.transform=`rotate(-3deg) scale(${pop(t-.2)})`;$('.pill').style.transform=`scale(${pop(t-.5)*(name==='end'?1+Math.max(0,Math.sin(t*6))*.05:1)})`;$('.say').style.transform=`scale(${pop(t-.35)})`}
   const u=t<.2?.5+t/.4:len-t<.2?.5-(len-t)/.4:-1;$('.wipe').style.transform=`translateX(${(name==='card'&&t<.2||name==='end'&&len-t<.2)||u<0?-130:-130+u*260}%) skewX(-12deg)`;
   return {mode,miss:run?.misses||0,i:run?.i}};
 },[web,l.font,mascot(web?470:372,web?'right:-2px;top:62px':'left:-6px;top:236px',false),l,T,w,h]);
 // Warm the pictures before the first frame.
 for(let i=0;i<8;i++){await p.evaluate(()=>filmStep(1/30));await p.waitForTimeout(60)}
 const plan=[['card',2.2],[0,4.6],[1,4.6],[2,4.6],[3,2.4],[4,4.8],['end',3.4]];let n=0;const log=[];
 await p.evaluate(()=>unlock());
 for(const [name,len] of plan){await p.evaluate(s=>shotSet(s),name);if(name===3)await p.waitForTimeout(120);const N=Math.round(len*FPS);let s;
  for(let f=0;f<N;f++){s=await p.evaluate(([name,t,len])=>{play1(name);filmStep(1/30);return dress(name,t,len)},[name,f/FPS,len]);
   const still=f===Math.round(N*(typeof name==='string'?.7:.55))||name===4&&f===N-12;if(!only||still){const o={path:`${dir}/f/${String(n).padStart(5,'0')}.jpg`,type:'jpeg',quality:92};await p.screenshot(o);if(still)fs.copyFileSync(o.path,`${dir}/still-${name}${name===4&&f===N-12?'b':''}.jpg`)}n++}
  log.push(name+':'+JSON.stringify(s))}
 const wav=await p.evaluate(async n=>{const r=await tape.startRendering(),L=r.getChannelData(0),R=r.getChannelData(1),N=Math.min(r.length,Math.round(n*48000)),o=new Int16Array(N*2);let peak=0;for(let i=0;i<N;i++)peak=Math.max(peak,Math.abs(L[i]),Math.abs(R[i]));const g=peak?Math.min(3,.85/peak):1;for(let i=0;i<N;i++){const e=Math.min(1,(N-i)/36000,i/2400)*g*32767;o[2*i]=L[i]*e;o[2*i+1]=R[i]*e}let s='';const u=new Uint8Array(o.buffer);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return [btoa(s),peak]},n/FPS+.27);
 const d=Buffer.from(wav[0],'base64').subarray(Math.round(.267*48000)*4),H=Buffer.alloc(44);H.write('RIFF');H.writeUInt32LE(36+d.length,4);H.write('WAVEfmt ',8);H.writeUInt32LE(16,16);H.writeUInt16LE(1,20);H.writeUInt16LE(2,22);H.writeUInt32LE(48000,24);H.writeUInt32LE(192000,28);H.writeUInt16LE(4,32);H.writeUInt16LE(16,34);H.write('data',36);H.writeUInt32LE(d.length,40);fs.writeFileSync(dir+'/s.wav',Buffer.concat([H,d]));
 console.log(kind,lang,n,'frames, sound peak',wav[1].toFixed(2),log.join(' '));if(E.length)throw Error(E.join('\n'));await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
