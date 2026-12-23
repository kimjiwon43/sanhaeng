// The ONE store page with a pretend SDK: loading, revive, acorn gift, every ad failure, ads between trails, pause, back, and pages without ads.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),http=require('http');const ok=(c,m)=>{if(!c)throw Error(m)};
const root=path.resolve(process.env.GAME_ROOT||path.join(__dirname,'../sanhaeng2')),mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',png:'image/png',mp4:'video/mp4'};
require('child_process').execFileSync('node',[path.join(__dirname,'../store/onestore.cjs'),root]);
fs.mkdirSync('Build56',{recursive:true});
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u.endsWith('/'))u+='index.html';let f=u==='/sdk.js'?path.join(__dirname,'ads-sdk.js'):path.join(root,u);
 if(!f.startsWith(root)&&u!=='/sdk.js'||!fs.existsSync(f))return r.writeHead(404).end();let d=fs.readFileSync(f);
 if(u==='/onestore.js')d=String(d).replace(/const PLACE=.*/,"const PLACE=globalThis.noIds?{rewarded:'',interstitial:''}:{rewarded:'R',interstitial:'I'};");
 r.setHeader('Content-Type',mime[f.split('.').pop()]||'text/plain');r.end(d)});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({channel:'chrome'});
const open=async(o,w,h,url='onestore/')=>{const c=await b.newContext({viewport:{width:w,height:h},locale:'ko-KR'}),p=await c.newPage();p.E=[];p.on('pageerror',e=>p.E.push(e.message));if(process.env.LOUD){p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log(e.stack));p.on('response',r=>r.status()>399&&console.log(r.status(),r.url()))}p.setDefaultTimeout(9000);
 await p.addInitScript(o=>{Object.assign(globalThis,o)},{SDK_URL:base+'sdk.js',stubLang:o.lang,...o});await p.goto(base+url+'?qa');await p.waitForFunction(()=>typeof Traverse!=='undefined'&&typeof frame==='function'&&(!globalThis.stub||stub.started||globalThis.stubFail));await p.evaluate(()=>{Intro.close?.();save.sound=false;save.introSeen=true;store()});return p};
const mode=p=>p.evaluate(()=>mode),tap=(p,id)=>p.click(`[data-id="${id}"]`),fits=p=>p.evaluate(()=>{const q=document.querySelector('.panel'),r=q.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight&&q.scrollWidth<=q.clientWidth+1});
// Loses the last heart by letting the engine fail for real: a jump timed off the ledge.
const spend=async(p,k)=>{await p.evaluate(k=>{save.traverse={trips:{},best:{},last:0};for(let r=0;r<4;r++)save.traverse.best[k*10+r]={score:1,medal:0,time:9,rank:1};Traverse.act('rangeK'+k);Traverse.act('rangeR4');const a=Traverse.game.a;a.i=30;a.camped={...a.camped,i:24};a.hp=1;a.ropes=0;a.sun=.2;Traverse.pause();Traverse.act('rangeResume');if(mode==='rangeCamp')Traverse.act('rangeP1');Traverse.game.a.sun=.05},k)};
const trip=p=>p.evaluate(()=>{const a=Traverse.game.a;return {i:a.i,hp:a.hp,returns:a.returns||0,saved:a.saved||0,state:Traverse.game.state}});
const win=(p,r)=>p.evaluate(r=>{Ads.clear();const d=save.traverse;d.trips={};d.best={};for(let j=0;j<r;j++)d.best[j]={score:1,medal:0,time:9,rank:1};Traverse.act('rangeK0');Traverse.act('rangeR'+r);Traverse.game.a.i=95;Traverse.pause();Traverse.act('rangeResume');const g=Traverse.game;g.a.hp=3;g.a.ropes=3;let n=0;while(mode==='rangePlay'&&n++<200000){if(g.state==='ready'&&g.meter().ok&&Math.abs(g.meter().path-g.meter().goal)<8)Traverse.down('q'),Traverse.up('q');Traverse.tick(1/120)}return mode},r);
await Promise.all([[390,780,'ko'],[320,568,'en'],[844,390,'zh']].map(async([w,h,lang])=>{
 let p=await open({lang},w,h);
 ok(await p.evaluate(l=>save.lang===l&&stub.progress===100,lang),'language and loading');
 ok(await p.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--safe-top'))==='30px','safe area');
 // Every way an ad can end without a reward leaves a way on and pays nothing.
 await spend(p,0);await p.waitForFunction(()=>mode==='rangeSpent');ok(await fits(p),'spent fits');await p.waitForTimeout(500);await p.screenshot({path:`Build56/spent-${w}.png`});
 for(const ad of ['dismissed','no_fill','show_failed']){await p.evaluate(a=>stub.ad=a,ad);await tap(p,'rangeRevive');await p.waitForFunction(()=>!Ads.busy());ok(await mode(p)==='rangeSpent'&&await p.$('.passNote'),ad);ok((await trip(p)).hp===0,'nothing given: '+ad)}
 await p.evaluate(()=>{stub.ad='rewarded';stub.got='failed'});await tap(p,'rangeRevive');await p.waitForFunction(()=>!Ads.busy());ok((await trip(p)).hp===0,'unconfirmed');
 // Leaving while the reward is still unconfirmed goes to camp and a late answer changes nothing.
 await p.evaluate(()=>stub.got='not_received');await tap(p,'rangeRevive');await p.waitForFunction(()=>document.querySelector('.passNote')&&Ads.busy()&&!stub.showing);await p.waitForTimeout(300);await tap(p,'rangeCampBack');ok(await mode(p)==='rangePlay','camp while checking');await p.evaluate(()=>stub.got='received');await p.waitForFunction(()=>!Ads.busy());let t=await trip(p);ok(t.i===24&&t.returns===1&&!t.saved,'late reward ignored '+JSON.stringify(t));
 // The real thing.
 await spend(p,0);await p.waitForFunction(()=>mode==='rangeSpent');await tap(p,'rangeRevive');await p.waitForFunction(()=>mode==='rangePlay');t=await trip(p);ok(t.i===30&&t.hp===2&&t.saved===1,'revived '+JSON.stringify(t));
 await p.evaluate(()=>{const a=Traverse.game.a;a.hp=1;a.ropes=0;a.sun=.05});await p.waitForFunction(()=>Traverse.game.a.returns===1);ok(await mode(p)==='rangePlay','once per trail');
 // Closing the game on that screen brings it back.
 await spend(p,0);await p.waitForFunction(()=>mode==='rangeSpent');await p.reload();await p.waitForFunction(()=>globalThis.stub?.started);await p.evaluate(()=>{Traverse.act('rangeK0');Traverse.act('rangeResume')});ok(await mode(p)==='rangeSpent','kept after closing');ok(await p.evaluate(()=>stub.back())===true&&await mode(p)==='rangePlay','back goes to camp');
 // Acorns, once.
 ok(await win(p,0)==='rangeWin','win');ok(await fits(p),'win fits');await p.waitForTimeout(500);await p.screenshot({path:`Build56/win-${w}.png`});
 const [n,g]=await p.evaluate(()=>[save.nuts,Traverse.game.a.gain]);ok(g>=20,'gain');await tap(p,'rangeGift');await p.waitForFunction(()=>!Ads.busy());ok(await p.evaluate(()=>save.nuts)===n+g&&!await p.$('[data-id=rangeGift]'),'acorns once');
 // Between trails: none before three finishes and four minutes; the next trail opens whatever happens.
 const inter=()=>p.evaluate(()=>stub.log.filter(x=>x==='inter').length);
 await tap(p,'rangeR1');ok(await mode(p)==='rangePlay'&&await inter()===0,'first trail has none');
 await win(p,1);await win(p,2);await tap(p,'rangeR3');ok(await mode(p)==='rangePlay'&&await inter()===0,'not within four minutes');
 await p.evaluate(()=>{const n=Date.now;Date.now=()=>n()+3e5});await p.evaluate(()=>stub.ready=false);await win(p,2);await tap(p,'rangeR3');await p.waitForFunction(()=>mode==='rangePlay');ok(await inter()===0,'none ready');
 await p.evaluate(()=>stub.ready=true);await win(p,2);await tap(p,'rangeR3');await p.waitForFunction(()=>mode==='rangePlay');ok(await inter()===1,'shown once');await win(p,2);await tap(p,'rangeR3');ok(await mode(p)==='rangePlay'&&await inter()===1,'counts again');
 await p.evaluate(()=>stub.emit('pause',{reason:'background'}));ok(await mode(p)==='rangePause','store pause');await p.evaluate(()=>{stub.emit('resume',{ringerSilent:true});stub.emit('exit')});ok(await p.evaluate(()=>Ads.quiet),'silent phone');
 await p.evaluate(()=>screens('home'));ok(await p.evaluate(()=>stub.back())===false,'home lets the store close');ok(!p.E.length,p.E[0]);await p.context().close();
 for(const [name,o,url] of [['no ids',{noIds:true},'onestore/'],['SDK refuses',{stubFail:true},'onestore/'],['SDK missing',{SDK_URL:base+'gone.js'},'onestore/'],['plain web',{},'']]){
  p=await open(o,w,h,url);await spend(p,0);await p.waitForFunction(()=>Traverse.game.a.returns===1,null,{timeout:8000});ok(await mode(p)==='rangePlay',name+' returns to camp');await win(p,0);ok(!await p.$('[data-id=rangeGift]'),name+' has no ad button');ok(!p.E.length,name+' '+p.E[0]);await p.context().close()}
 console.log('PASS',w+'x'+h,lang)}));
await b.close();srv.close();if(!process.env.GAME_ROOT)fs.rmSync(path.join(root,'onestore'),{recursive:true})})().catch(e=>{console.error('FAIL',e.stack.split('\n').slice(0,4).join('\n'));process.exit(1)})
