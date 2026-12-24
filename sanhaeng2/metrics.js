'use strict';
// Anonymous play statistics: where people start, fall, finish, stop and buy. Events and charts are listed in store/metrics.md.
// Nothing is sent while KEY is empty. No name, contact, position or device model; only a random number made on this device.
const Metrics=(()=>{
 // The project token of PostHog (phc_...). It can only add events, so it may be public.
 const KEY=globalThis.METRICS_TEST?.key||'',URL=globalThis.METRICS_TEST?.url||'https://eu.i.posthog.com/batch/';
 const box='sanhaeng2.metrics',MOST=300,BATCH=50,native=globalThis.SanhaengMetrics;
 const version=(document.currentScript?.src||'').split('v=')[1]||'',session=Math.random().toString(36).slice(2,10);
 const mountains=['bukhansan','seoraksan','hallasan','jirisan','wolchulsan'];
 const edition=native?'android':/\/onestore\//.test(location.pathname)?'onestore':/itch\.(io|zone)$/.test(location.hostname)?'itch':'web';
 const local=/^(localhost|127\.|\[::1\]|$)/.test(location.hostname);
 // The PC edition, a developer's own computer and QA pages stay silent.
 const ready=!!KEY&&!globalThis.desktop&&(!local||!!globalThis.METRICS_TEST)&&location.search!=='?qa';
 // Europe asks for a yes first, and a browser that says "do not track" is believed.
 const shy=()=>{try{return navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'||/^(Europe\/|Atlantic\/(Reyk|Can|Mad|Azo|Far))/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)}catch{return true}};
 const uuid=()=>{const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(n=>n.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')};
 let data={},sending=false,seen=Date.now(),why='',asked=0;const answers={};
 if(ready){try{data=JSON.parse(localStorage.getItem(box))||{}}catch{}if(!Array.isArray(data.queue))data.queue=[]}
 const keep=()=>{try{localStorage.setItem(box,JSON.stringify(data))}catch{}};
 const on=()=>ready&&(data.on??!shy());
 function log(event,props={}){
   if(!on()||Pass.reviewing)return;
   try{
     const now=Date.now();data.id??=uuid();data.first??=now;
     data.queue.push({event,uuid:uuid(),timestamp:new Date(now).toISOString(),properties:{distinct_id:data.id,$process_person_profile:false,$geoip_disable:true,game:'sanhaeng2',session,edition,version,lang:save.lang,day:Math.floor((now-data.first)/864e5),...props}});
     if(data.queue.length>MOST)data.queue.splice(0,data.queue.length-MOST);
     keep();if(data.queue.length>=20)flush()
   }catch{} // statistics never get in the way of the game
 }
 // The app's page has no network of its own, so the app sends for it. Both ways answer with the HTTP status, 0 when offline.
 const post=body=>native?new Promise(done=>{const n=++asked;answers[n]=done;try{native.send(n,body)}catch{answer(n,0)}})
   :fetch(URL,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive:true}).then(r=>r.status,()=>0);
 function answer(n,status){const done=answers[n];delete answers[n];done?.(status)}
 async function flush(){
   if(sending||!on()||!data.queue.length)return;
   sending=true;const part=data.queue.slice(0,BATCH),ids=new Set(part.map(e=>e.uuid));let status=0;
   try{status=await post(JSON.stringify({api_key:KEY,batch:part}))}catch{}
   sending=false;
   // Kept when offline or when the server is busy. A refused batch would be refused again, so it goes.
   if(status>=200&&status<500&&status!==429&&status!==408){data.queue=data.queue.filter(e=>!ids.has(e.uuid));keep()}
 }
 function choose(yes){data.on=yes;if(!yes){data.queue=[];delete data.id;delete data.first}keep();if(yes)log('app_open',{again:true})}
 const kind=a=>a.first?'first':a.tour?'tour':a.day?'daily':a.night?'night':a.sky?'sky':a.leg!=null?'lantern':a.steep?'steep':'normal';
 // One mountain hike: start, lost or win.
 function hike(step,a){
   if(step==='start')why='';
   log('hike_'+step,{mountain:mountains[course(a)],kind:kind(a),rough:a.heat||0,...(step==='start'?{}:{ledge:a.i,top:topStep(a),secs:Math.round(clock),misses:a.misses,score:a.score,...(step==='lost'?{why:why||'aim'}:{})})})
 }
 // One Five Ranges trail.
 const range=(step,a,more)=>log('range_'+step,{mountain:mountains[a.k],trail:a.r+1,...more});
 if(ready){
   setInterval(flush,30e3);
   document.addEventListener('visibilitychange',()=>{
     if(!document.hidden){seen=Date.now();return}
     log('play_time',{secs:Math.round((Date.now()-seen)/1000)});flush()
   })
 }
 return {log,hike,range,flush,answer,choose,missed(w){why=w},get ready(){return ready},get on(){return on()}};
})();
