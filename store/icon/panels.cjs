// Store pictures from one mascot, the game's own paintings and real screenshots, in three languages.
// node store/icon/panels.cjs <output folder> [screens|wide|stove|all]
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');const D=__dirname,main=require.main===module,out=path.resolve(process.argv[2]||'.'),what=process.argv[3]||'all';
const uri=(f,t='image/png')=>`data:${t};base64,`+fs.readFileSync(f,'base64'),play=f=>uri(path.join(D,'play',f+'.png')),sharp=require('sharp');let ridge={};
const svg=fs.readFileSync(D+'/climber.svg','utf8'),head=svg.slice(0,svg.indexOf('<rect width="512"')),body=svg.slice(svg.indexOf('<!-- hero -->'));
let uid=0;const mascot=(w,css,ledge=true)=>{let b=head+(ledge?body:body.replace(/<!-- ledge -->[\s\S]*?<!-- acorn -->/,'<!-- acorn -->'));const n='m'+uid++;b=b.replace(/id="/g,'id="'+n).replace(/url\(#/g,'url(#'+n).replace(/href="#/g,'href="#'+n);
 return `<div style="position:absolute;width:${w}px;${css};filter:drop-shadow(0 14px 20px #0007)">${b.replace('<svg ','<svg style="overflow:visible;display:block;clip-path:inset(-30% -30% 0 -30%)" ')}</div>`};
const L={
 ko:{web:'PC에서 바로 플레이',font:'Black Han Sans',logo:['산행 2',1],sub:'다람쥐의 작은 모험',foot:['한 손으로','정상까지!'],t:[['꾹 누르고, 놓으면','점프!'],['다음 발판,','닿을 수 있을까?'],['힘들 땐 쉼터에서','골라서 충전!'],['길 잃은 친구를','구해줘!'],['끝까지 올라','S랭크 완등!']]},
 en:{web:'Play in your browser',font:'Lilita One',logo:['SANHAENG 2',.54],sub:'Squirrel Climb',foot:['One thumb','to the top!'],t:[['Hold, let go and','JUMP!'],['The next ledge:','can you reach it?'],['Rest stop!','Pick your boost'],['Lost friends?','Rescue them!'],['Climb to the end','for an S rank!']]},
 zh:{web:'浏览器直接玩',font:'ZCOOL KuaiLe',logo:['登山记 2',.7],sub:'松鼠的小冒险',foot:['单手','登顶！'],t:[['按住，松开','跳！'],['下一块踏板','跳得到吗？'],['累了就到休息处','选择补给！'],['迷路的伙伴','快去救！'],['一路向上','S级登顶！']]}};
const css=`*{box-sizing:border-box}body{margin:0;overflow:hidden;position:relative;text-align:center}
.t{position:absolute;top:58px;width:100%;line-height:1.1;color:#fff;transform:rotate(-2deg);z-index:3}.t i,.t b{display:block;font-style:normal;font-weight:400;paint-order:stroke fill;-webkit-text-stroke:26px var(--k);stroke-linejoin:round;filter:drop-shadow(0 9px 0 var(--k));white-space:nowrap}.t i{font-size:90px}.t b{font-size:150px;background:none;color:#ffe739}
.s{position:absolute;left:104px;top:400px;width:872px;height:1580px;border:12px solid #fff;border-bottom:0;border-radius:66px 66px 0 0;overflow:hidden;box-shadow:0 24px 70px #0009;background:#123;z-index:2}.s img{display:block}
.bg{position:absolute;inset:-6px;background-size:cover;image-rendering:pixelated}.veil{position:absolute;inset:0}
.logo{color:#ffe739;paint-order:stroke fill;white-space:nowrap;line-height:1}.pill{display:inline-block;background:#e8283f;color:#fff;border-radius:99px;border-style:solid;border-color:#47130f;white-space:nowrap}`;
const back=(n,x,c)=>`<div class=bg style="background-image:url(${ridge[n]});background-position:${x} 40%"></div><div class=veil style="background:repeating-conic-gradient(from 4deg at 50% 46%,#ffffff24 0 9deg,#fff0 9deg 20deg),linear-gradient(${c})"></div>`;
const title=(l,size,sw,sub,css2)=>`<div style="position:absolute;transform:rotate(-3deg);z-index:4;${css2}"><div class=logo style="font-size:${size*l.logo[1]}px;-webkit-text-stroke:${sw}px #47130f;filter:drop-shadow(0 ${sw*.38}px 0 #47130f)">${l.logo[0]}</div><div class=pill style="margin-top:${size*.13}px;font-size:${sub}px;padding:${sub*.18}px ${sub*.7}px ${sub*.24}px;border-width:${Math.max(3,sub*.12)}px">${l.sub}</div></div>`;
const shot=(f,y=0,k=1,dx=.5)=>`<div class=s><img src="${play(f)}" style="width:${860*k}px;margin:${-y}px 0 0 ${-(k-1)*860*dx}px"></div>`;
const screens=(l,k)=>{const T=(n,c)=>`<div class=t style="--k:${c}"><i style="font-size:${Math.min(90,1500/[...l.t[n][0]].length*(k==='en'?1.15:.95))}px">${l.t[n][0]}</i><b style="font-size:${Math.min(150,960/[...l.t[n][1]].length*(k==='en'?1.9:1.12))}px">${l.t[n][1]}</b></div>`;
 return [back(1,'55%','#1b7ff0a0,#58d0ff30 45%,#0b2f86e0')+title(l,320,42,64,'top:64px;left:0;width:100%')+mascot(1180,'left:-58px;top:560px')+`<div style="position:absolute;bottom:0;width:100%;z-index:5;padding:70px 0 74px;background:linear-gradient(#0b2f8600,#0b2f86 30%);font-size:${k==='en'?100:118}px;color:#fff;paint-order:stroke fill;-webkit-text-stroke:24px #0a2160;white-space:nowrap"><span style="color:#ffe739">${l.foot[0]}</span> ${l.foot[1]}</div>`,
 back(0,'70%','#1fae5fd8,#0b7a5cd0')+T(0,'#0b4a3a')+shot(k+'-jump',150),
 back(3,'80%','#7f55e8d0,#3f1f9cd8')+T(1,'#32127a')+shot(k+'-snow',150),
 back(2,'65%','#ff9a3cc8,#c8321ed8')+T(2,'#7a1a16')+shot(k+'-rest',150),
 back(0,'10%','#ff7fb4c8,#c0246cd8')+T(3,'#74103e')+shot(k+'-friend',330,1.35),
 back(2,'20%','#ffc52ec8,#e06a10d8')+T(4,'#7a2c0a')+shot(k+'-finish',60)]};
const wide=(l,w,h)=>{if(w===630||w===1280)l={...l,sub:l.web};const n=w/h<1.5,s=h/500;return back(1,'60%','#1b7ff080,#7fdcff20 50%,#0b2f86b0')+(n?title(l,150,20,31,`top:24px;left:0;width:100%`)+mascot(430,`left:${(w-430)/2}px;top:${h-318}px`,false):title(l,176,23,38,`left:${l.font[0]==='L'?8:26}px;top:${112*s}px;width:500px`)+mascot(530*s,`right:${4*s}px;top:${6*s}px`,false))};
if(!main)module.exports={mascot,L,play};else (async()=>{for(let i=0;i<4;i++)ridge[i]='data:image/png;base64,'+(await sharp(D+'/../../sanhaeng2/ridges.png').extract({left:i%2*830+5,top:(i>>1)*474+5,width:818,height:464}).png().toBuffer()).toString('base64');
const b=await chromium.launch({channel:'chrome',args:['--window-size=1600,2300']}),p=await b.newPage();
const put=async(html,w,h,l,file)=>{await p.setViewportSize({width:w,height:h+240});await p.setContent(`<link href="https://fonts.googleapis.com/css2?family=${l.font.replaceAll(' ','+')}&display=block" rel=stylesheet><style>${css}body{width:${w}px;height:${h}px;font-family:'${l.font}'}</style>${html}`,{waitUntil:'load'});
 const ok=await p.evaluate(async([f,t])=>{await document.fonts.load('90px "'+f+'"',t);await Promise.all([...document.images].map(i=>i.decode()));return [...document.fonts].some(x=>x.status==='loaded')},[l.font,JSON.stringify(l)]);if(!ok)throw Error('font '+l.font);
 const wide=await p.evaluate(w=>[...document.querySelectorAll('.t i,.t b,.logo,.pill')].filter(e=>{const r=document.createRange();r.selectNodeContents(e);const q=r.getBoundingClientRect();return q.left<8||q.right>w-8}).map(e=>e.textContent),w);if(wide.length)console.log('TOO WIDE',file,wide);
 fs.mkdirSync(path.dirname(file),{recursive:true});await p.screenshot({path:file,clip:{x:0,y:0,width:w,height:h}})};
if(what==='stove'){const l=L.ko,h=1000,bg=back(1,'60%','#1b7ff080,#7fdcff20 50%,#0b2f86b0');
 // STOVE crops these: the title has to stay inside the middle 300 of 757 px and low in the square
 await put(bg+mascot(760,'left:120px;top:-24px',false)+title(l,190,28,48,'bottom:118px;left:0;width:100%'),h,h,l,`${out}/square-1000.png`);
 await put(bg+mascot(690,'left:412px;top:-20px',false)+title(l,190,27,48,'bottom:44px;left:0;width:100%'),1514,852,l,`${out}/wide-1514x852.png`);return b.close()}
for(const k in L){const l=L[k];if(what!=='wide')for(const [i,h] of screens(l,k).entries())await put(h,1080,1920,l,`${out}/${k}/${i+1}.png`);if(what!=='screens')for(const [w,h] of [[1024,500],[1024,578],[630,500],[1280,720]])await put(wide(l,w,h),w,h,l,`${out}/${k}/wide-${w}x${h}.png`)}
await b.close()})().catch(e=>{console.error(e);process.exit(1)});
