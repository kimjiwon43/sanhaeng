// Real game screenshots for panels.cjs. node store/icon/capture.cjs
const {chromium}=require('playwright-core'),fs=require('fs');(async()=>{const srv=await require('../../qa/serve.cjs')(),b=await chromium.launch({channel:'chrome'}),out=__dirname+'/play';fs.mkdirSync(out,{recursive:true});
const page=async l=>{const p=await b.newPage({viewport:{width:360,height:640},deviceScaleFactor:3});p.on('pageerror',e=>{throw e});await p.goto(srv.url);await p.evaluate(l=>localStorage.setItem('san2.bukhan.1',JSON.stringify({introSeen:true,wins:5,jiriWins:1,guided:true,sound:false,lang:l,ranks:{0:3,1:1}})),l);await p.reload();await p.waitForTimeout(700);return p};
const range=(p,k,i,x)=>p.evaluate(([k,i,x])=>{save.traverse={trips:{[k]:Object.assign(RangeEngine.fresh(k,5),{i},x)},best:{},last:k};Traverse.act('rangeK'+k);Traverse.act('rangeResume')},[k,i,x]);
// One clean jump, pressed the way each range asks for.
const leap=p=>p.evaluate(()=>new Promise(done=>{const t=()=>{const g=Traverse.game,k=g.a.k,m=g.meter(),ok=['ready','hold','boost'].includes(g.state)&&m.ok&&!m.rock&&Math.abs(m.path-m.goal)<9;
 if(k>=2&&g.state==='ready'){Traverse.down('q');if(k===4)Traverse.up('q')}
 else if(ok){if(k===2||k===3)Traverse.up('q');else{Traverse.down('q');Traverse.up('q')}}
 if(g.state==='flight'||mode==='rangeWin')return done();requestAnimationFrame(t)};t()}));
for(const l of ['ko','en','zh']){const p=await page(l),s=n=>p.screenshot({path:`${out}/${l}-${n}.png`});
 await range(p,1,30,{score:3400,stars:4,friends:2});await p.waitForTimeout(700);await s('friend');
 await p.evaluate(()=>Traverse.down('q'));await p.waitForTimeout(420);await s('jump');
 for(let n=0;n<8;n++){await p.reload();await p.waitForTimeout(500);await range(p,0,60,{score:12400,stars:8,friends:4});await p.waitForTimeout(700);await leap(p);await p.waitForTimeout(150);await s('snow');await p.waitForTimeout(900);if(!await p.evaluate(()=>Traverse.game.a.miss||Traverse.game.state==='fall'))break;if(n===7)throw Error('no clean jump')}
 await p.reload();await p.waitForTimeout(500);await p.evaluate(()=>{save.season=2;start(false,false,true);run.route='forest';run.power='boots';generate(13,24);generate(25,topStep());run.i=run.cam=60;run.hp=2;run.rope=2;run.land=clock;RangeFx.reset();screens('rest')});await p.waitForTimeout(700);await s('rest');
 await p.evaluate(()=>{save.traverse={trips:{3:Object.assign(RangeEngine.fresh(3,5),{i:95,score:18420,stars:9,friends:4,best:11,miss:2,time:241,rings:3,seals:2})},best:{},last:3};Traverse.act('rangeK3');Traverse.act('rangeResume');});await leap(p);await p.waitForFunction(()=>mode==='rangeWin',null,{timeout:15000});await p.waitForTimeout(1300);await s('finish');await p.close();}
await b.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)});
