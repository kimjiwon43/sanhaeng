// No ledge may feel sealed: from the best standing spot a good jump must work often, and no ledge asks for three things at once. node qa/fair.cjs [outdir]
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build69/fair');fs.mkdirSync(out,{recursive:true});
setTimeout(()=>{console.log('ERROR timeout');process.exit(1)},170000).unref();
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'}),E=[];
const open=async()=>{const p=await(await b.newContext({viewport:{width:900,height:800},locale:'ko-KR'})).newPage();p.on('pageerror',e=>E.push(e.stack));await p.goto(srv.url);await p.evaluate(()=>{Intro.close?.();document.querySelector('#intro')?.remove();save.introSeen=true;save.guided=true;save.tutorial=1;save.wins=3;store()});await p.waitForTimeout(500);return p};
// Every ledge of the daily hike and of the five mountains, plain and at the roughest, with the game's own functions.
const scan=async([lo,hi])=>{const p=await open(),r=await p.evaluate(([lo,hi])=>{requestAnimationFrame=()=>0;screens=m=>{mode=m};
 const bad=[],worst={aim:1,space:1};let seen=0;const gd=Date.prototype.getDate;
 const go=(name,f)=>{delete save.trip;f();run.route=seen%2?'cliff':'forest';generate(13,24);run.power='bag';generate(25,topStep());run.hp=9;const a=run;
  for(let i=0;i<topStep();i++){a.i=a.cam=i;if(grip()||lift())continue;const cur=a.levels[i],nx=a.levels[i+1],lim=cur.w/2-5,best={aim:0,space:0};let still=0;seen++;
   for(const m in best)for(let o=-lim;o<=lim+.1;o+=lim/4){let ok=0,n=0;a.offset=o;
    for(let t=100;t<112;t+=.06){clock=t;a.land=nx.hz==='mist'?t-.3:t-1;keyboard=nx.hz==='fake'?Math.sign(nx.x):0;n++;
     aim={x:clamp((m==='space'?Hazard.auto():arrival())-drift(),-190,190)};const end=Walk.short(target(),feet());fly={end,time:t+flightTime,t:1};
     if(Math.abs(pos(i+1,fly.time)-end)<=landingWidth(nx)&&!Hazard.trap(nx,i+1))ok++;fly=aim=null}
    if(m==='aim'&&Math.abs(o)<.1)still=ok/n;best[m]=Math.max(best[m],ok/n)}
   for(const m in best)worst[m]=Math.min(worst[m],best[m]);
   const rock=nx.hz==='rock'||!!nx.rock;
   if(best.aim<.25||best.space<.1||cur.hz==='drop'&&rock&&!still)bad.push([name,i,cur.hz,nx.hz,rock,best.aim.toFixed(2),best.space.toFixed(2)].join(' '))}};
 for(let s=lo;s<hi;s++){Date.prototype.getDate=()=>1+s;go('daily'+s,()=>start(true));for(let k=0;k<5;k++)for(const h of [0,3])go('mountain'+k+'+'+h,()=>{save.heat={[k]:h};save.steep=s%2===1;start(false,false,k===1,k===2,k===3,k===4)})}
 Date.prototype.getDate=gd;return {seen,worst,bad}},[lo,hi]);await p.close();return r};
// Real keys. Pinecones here and a far ledge ahead: walk to the edge between two cones and jump.
const played=async()=>{const p=await open();
 for(const far of [1,-1]){
  await p.evaluate(d=>{delete save.trip;save.heat={0:3};start();run.power='bag';generate(13,24);generate(25,topStep());const a=run;a.i=a.cam=20;a.hp=5;a.rope=0;Object.assign(a.levels[20],{x:-60*d,w:104,hz:'drop',crack:false,moving:false});Object.assign(a.levels[21],{x:110*d,w:104,hz:'drop',rock:true,crack:false,moving:false,star:0});Hazard.ease(a,21);a.offset=0;a.land=clock;screens('play')},far);
  assert.equal(await p.evaluate(()=>!!run.levels[21].rock),false,'no rocks over a walk under pinecones');assert.match(await p.innerText('#foot'),/끝까지 걸어가/);
  await p.waitForFunction(()=>run.cone?.t>.6);await p.screenshot({path:out+'/drop'+far+'.png'});await p.evaluate(()=>{run.cone={i:20,x:0,t:0,hit:false};run.hp=5;run.misses=0});
  const k=far>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(k);await p.waitForFunction(()=>!Walk.need());await p.keyboard.up(k);await p.keyboard.press('Space');await p.waitForFunction(()=>!fly&&run.i!==20||run.misses,null,{timeout:4000});
  assert.equal(await p.evaluate(()=>run.i),21,'up')}
 // Two ledges, the real one on either side: walk toward it, then Space.
 for(const d of [-1,1]){await p.evaluate(d=>{delete save.trip;save.heat={};start();run.power='bag';generate(13,24);generate(25,topStep());const a=run;a.i=a.cam=20;Object.assign(a.levels[20],{x:0,w:104,hz:'',crack:false,moving:false});Object.assign(a.levels[21],{x:80*d,twin:-80*d,w:80,hz:'fake',rock:false,crack:false,moving:false,star:0});a.offset=0;a.land=clock;a.misses=0;screens('play')},d);
  if(d<0)await p.screenshot({path:out+'/fake.png'});const k=d>0?'ArrowRight':'ArrowLeft';await p.keyboard.down(k);await p.waitForTimeout(160);await p.keyboard.up(k);await p.keyboard.press('Space');await p.waitForFunction(()=>!fly&&run.i!==20||run.misses,null,{timeout:4000});assert.equal(await p.evaluate(()=>run.i),21,'fake '+d)}
 // A hike saved by an older build is eased when it is opened again.
 assert.equal(await p.evaluate(()=>{delete save.trip;start();run.power='bag';generate(13,24);generate(25,topStep());const a=run;a.i=5;Object.assign(a.levels[7],{x:-90,hz:'drop'});Object.assign(a.levels[8],{x:100,hz:'drop',rock:true});checkpoint('play');restoreTrip();return !!run.levels[8].rock}),false);
 // Wind says so.
 const why=await p.evaluate(()=>{start();run.power='bag';generate(13,24);generate(25,topStep());const a=run;for(a.i=24;Math.abs(drift())<=35;)a.i++;a.cam=a.i;a.levels[a.i]={x:0,w:90};a.levels[a.i+1]={x:0,w:60};a.offset=0;screens('play');aim={x:0};launch();return new Promise(r=>setTimeout(()=>r(document.querySelector('#tip').textContent),800))});assert.match(why,/바람/,why);
 await p.close()};
try{const [,...rs]=await Promise.all([played(),scan([0,2]),scan([2,4]),scan([4,6])]);const bad=rs.flatMap(r=>r.bad);
 assert.deepEqual(bad.slice(0,8),[],bad.length+' sealed ledges');assert.deepEqual(E,[]);console.log('PASS fair',rs.reduce((n,r)=>n+r.seen,0),'ledges, worst good aim',Math.min(...rs.map(r=>r.worst.aim)).toFixed(2),'space',Math.min(...rs.map(r=>r.worst.space)).toFixed(2))}
catch(e){console.log('FAIL',e.stack.slice(0,1500));process.exitCode=1}finally{await b.close();srv.close()}})();
