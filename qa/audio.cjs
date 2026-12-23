// Loudness of the real mix: music alone, landings alone, both, and at zero. node qa/audio.cjs
const assert=require('node:assert');const {chromium}=require('playwright-core');setTimeout(()=>process.exit(1),45000).unref();
(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome',args:['--autoplay-policy=no-user-gesture-required','--mute-audio']});
 const run=async(name,music,sfx,scene)=>{const p=await b.newPage({viewport:{width:390,height:780}});await p.goto(srv.url+'?qa');await p.waitForTimeout(400);
  const r=await p.evaluate(async([music,sfx,scene])=>{save.mix={music,sfx};unlock();await ac.resume();if(scene!=='home'){start();}
   const an=ac.createAnalyser();an.fftSize=2048;bus.connect(an);const d=new Float32Array(2048);let peak=0,sum=0,n=0;const end=performance.now()+6000;let k=0;
   while(performance.now()<end){await new Promise(r=>setTimeout(r,40));if(sfx&&k++%14===0){RangeFx.land(1,0,0,{precise:true,streak:9,star:true,label:''});for(const q of [84,91,88])ping(q,.36,.08)}
    an.getFloatTimeDomainData(d);for(const v of d){peak=Math.max(peak,Math.abs(v*2.6));sum+=v*v*6.76;n++}}
   return {peak:+peak.toFixed(3),rms:+(20*Math.log10(Math.sqrt(sum/n)+1e-9)).toFixed(1)}},[music,sfx,scene]);
  console.log(name.padEnd(16),JSON.stringify(r));await p.close();return r};
 const [home,play,fx,all,none]=await Promise.all([run('home music',.8,0,'home'),run('hike music',.8,0,'play'),run('effects',0,1,'play'),run('everything max',1,1,'play'),run('both zero',0,0,'play')]);
 assert(all.peak<1,'clipping');assert(home.rms>-50&&play.rms>-50,'music audible');assert(none.peak<.001,'zero is silent');console.log('PASS audio');await b.close();srv.close()})().catch(e=>{console.log(e.stack);process.exit(1)})
