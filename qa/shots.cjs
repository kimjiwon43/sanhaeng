// Screenshots of every range and the base hike. node qa/shots.cjs <outdir>
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build52/shots');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};
setTimeout(()=>stop('timeout'),50000).unref();
(async()=>{
 const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 async function open(w,h){
  const p=await b.newPage({viewport:{width:w,height:h}});
  p.setDefaultTimeout(9000);p.on('pageerror',e=>stop(e.stack));
  await p.goto(srv.url+'?qa');await p.evaluate(()=>{save.sound=false;return document.fonts.ready});await p.waitForTimeout(700);
  return [p,n=>p.screenshot({path:path.join(out,n+w+'.png')})]
 }
 async function range(k){
  const [p,shot]=await open(390,780);
  for(const i of [2,40,67,90]){
   await p.evaluate(([k,i])=>{
    const a=RangeEngine.fresh(k,0);a.i=i;a.stars=7;a.friends=3;a.score=4200;a.streak=3;
    save.traverse={trips:{[k]:a},best:{},last:k};Traverse.act('rangeK'+k);Traverse.act('rangeResume');
    if(k>=2)Traverse.down('qa')
   },[k,i]);
   await p.waitForTimeout(550);await shot('r'+k+'-'+i+'-');
   if(i!==40)continue;
   // Land for real, on the center, and capture the air and the landing.
   await p.evaluate(()=>new Promise(done=>{const t=()=>{const g=Traverse.game,m=g.meter();
     if(m.ok&&Math.abs(m.path-m.goal)<9){Traverse.up('qa');if(g.state!=='flight'){Traverse.down('qa');Traverse.up('qa')}done()}else requestAnimationFrame(t)};t()}));
   await p.waitForTimeout(230);await shot('r'+k+'-fly-');
   await p.waitForFunction(()=>Traverse.game.state!=='flight');await p.waitForTimeout(50);await shot('r'+k+'-land-')
  }
  await p.close()
 }
 async function base(w,h){
  const [p,shot]=await open(w,h);await shot('home');
  await p.evaluate(()=>Traverse.act('rangeHub'));await p.waitForTimeout(250);await shot('hub');
  for(let k=0;k<5;k++){
   await p.evaluate(k=>{delete save.trip;start(false,false,k===1,k===2,k===3,k===4);run.i=5;run.cam=5;run.land=clock;run.levels[5].crack=false;screens('play')},k);
   await p.waitForTimeout(400);await shot('main'+k+'-')
  }
  await p.evaluate(()=>{const a=RangeEngine.fresh(0,0);a.i=95;save.traverse={trips:{0:a},best:{},last:0};Traverse.act('rangeK0');Traverse.act('rangeResume')});
  await p.waitForTimeout(300);await shot('play');
  await p.evaluate(()=>{const g=Traverse.game;while(g.meter().u<1)Traverse.tick(1/60);Traverse.down('q');Traverse.up('q')});
  await p.waitForFunction(()=>mode==='rangeWin');await p.waitForTimeout(450);await shot('summit');await p.waitForTimeout(1300);await shot('win');
  await p.close()
 }
 try{await Promise.all([range(0),range(1),range(2),range(3),range(4),base(390,780),base(1100,620)])}
 finally{await b.close();srv.close()}
})();
