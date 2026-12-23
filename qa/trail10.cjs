// The hardest trail of each range from start to summit on the real clock (about three minutes, five at once). node qa/trail10.cjs [outdir] [url]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build51/trail10'),url=process.argv[3];fs.mkdirSync(out,{recursive:true});
(async()=>{
 const srv=url?null:await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 const all=await Promise.allSettled([0,1,2,3,4].map(async k=>{
  const p=await (await b.newContext({viewport:{width:390,height:780}})).newPage(),errors=[];p.on('pageerror',e=>errors.push(e.stack));
  await p.goto((url||srv.url)+'?qa');
  const r=await p.evaluate(k=>new Promise(done=>{
   save.sound=false;save.traverse={trips:{[k]:RangeEngine.fresh(k,9)},best:{},last:k};
   Traverse.act('rangeK'+k);Traverse.act('rangeResume');
   const key=t=>document.body.dispatchEvent(new KeyboardEvent('key'+t,{code:'Space',bubbles:true}));
   let last=performance.now(),slow=0,frames=0,sent=-1,a=Traverse.game.a;const seen=new Set(),began=last;
   const t=()=>{
    const n=performance.now();frames++;if(n-last>34)slow++;last=n;
    if(mode==='rangeWin'||n-began>280000)return done({mode,i:a.i,miss:a.miss,returns:a.returns||0,score:a.score,min:+(a.time/60).toFixed(1),slow:+(100*slow/frames).toFixed(1),seen:[...seen].sort().join(' '),best:!!save.traverse.best[k*10+9]});
    if(mode==='rangeCamp')Traverse.act('rangeP'+(1+a.i/24%3));
    else if(mode==='rangePlay'){
     const g=Traverse.game,m=g.meter(),b=g.next();if(b?.twist)seen.add(b.twist);if(b?.extra)seen.add('+two');
     if(k>=2&&g.state==='ready'){key('down');if(k===4)key('up')}
     else if(['ready','hold','boost'].includes(g.state)&&m.ok&&!m.rock&&Math.abs(m.path-m.goal)<9){if(k===2||k===3)key('up');else{key('down');key('up')}}
    }
    requestAnimationFrame(t)
   };t()
  }),k);
  await p.waitForTimeout(400);await p.screenshot({path:path.join(out,k+'.png')});
  assert.equal(r.mode,'rangeWin',JSON.stringify(r));assert(r.best);assert.deepEqual(errors,[]);console.log('PASS',k,JSON.stringify(r))
 }));
 for(const r of all)if(r.status==='rejected'){console.log('FAIL',r.reason.stack);process.exitCode=1}
 await b.close();srv?.close()
})();
