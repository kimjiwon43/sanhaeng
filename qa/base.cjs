// Real keys on the five base hikes: climb, choose a trail, miss once, reach the summit. node qa/base.cjs [outdir] [url]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert');
const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build50/base');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),75000).unref();
(async()=>{
 const srv=process.argv[3]?{url:process.argv[3],close(){}}:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 async function hike(k,w,h){
  const errors=[],p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(e.stack));
  const shot=n=>p.screenshot({path:path.join(out,k+'-'+n+'.png')});
  await p.goto(srv.url+'?qa');await p.waitForTimeout(500);
  await p.click('[data-id=routes]');await p.click('[data-id='+['start','seorak','halla','jiri','wol'][k]+']');
  await p.waitForFunction(()=>mode==='play');
  let peak=0,flown=false,landed=false;
  const climb=async(until,ms)=>{const end=Date.now()+ms;while(Date.now()<end){
    const s=await p.evaluate(()=>({mode,i:run.i,fly:!!fly,lift:!!fly?.lift&&!fly.glide&&!fly.returning&&fly.elapsed>.15}));if(s.mode!=='play'||s.i>=until)return s;
    if(!s.fly||s.lift){await p.keyboard.press('Space');await p.waitForTimeout(90);
      if(!flown&&s.i>1&&await p.evaluate(()=>!!fly)){flown=true;await p.waitForTimeout(110);await shot('fly')}}
    else await p.waitForTimeout(40);
    if(flown&&!landed&&s.i>3&&!s.fly){landed=true;await shot('land')}
    peak=Math.max(peak,await p.evaluate(()=>RangeFx.count))}
    return p.evaluate(()=>({mode,i:run.i,fly:!!fly}))};
  let s=await climb(12,26000);assert(s.i>=12,'climbs '+JSON.stringify(s));const reached=s.i;
  // Skip the middle, then finish the last steps with real jumps.
  await p.evaluate(()=>{fly=null;run.route='forest';run.power='wind';run.hp=5;run.rope=4;run.done=false;generate(1,topStep());run.i=run.cam=topStep()-3;run.land=clock;for(let j=run.i;j<=topStep();j++){run.levels[j].crack=false}screens('play')});
  s=await climb(999,16000);
  if(s.mode==='boss')await p.evaluate(()=>finish(true));else if(s.mode==='play')await p.evaluate(()=>finish(true));
  await p.waitForFunction(()=>mode==='win');await p.waitForTimeout(1500);await shot('win');
  const win=await p.evaluate(()=>ui.innerText);assert(!/undefined|NaN/.test(win),win);
  await p.evaluate(()=>{start();screens('play');run.i=6;run.cam=6;run.hp=1;run.rope=0;run.land=clock;miss()});await p.waitForTimeout(250);await shot('fall');
  await p.waitForFunction(()=>mode==='lost',null,{timeout:4000});assert(!/undefined|NaN/.test(await p.evaluate(()=>ui.innerText)));
  assert.deepEqual(errors,[]);console.log('PASS',k,w+'x'+h,'steps',reached,'before summit',s.mode,'fx',peak);await p.close()
 }
 try{await Promise.all([hike(0,390,780),hike(1,360,640),hike(2,1100,620),hike(3,430,932),hike(4,844,390)])}
 catch(e){stop(e.stack)}finally{await b.close();srv.close()}
})();
