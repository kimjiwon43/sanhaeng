'use strict';
// What Sanhaeng 2 records, on top of the shared metrics.js. Events and charts are listed in store/metrics.md.
const Metrics=(()=>{
 // The measurement id of the Firebase project jiwon-games. It can only add events, so it may be public.
 const KEY='G-YJ2WB3Q6NX',native=globalThis.SanhaengMetrics;
 const mountains=['bukhansan','seoraksan','hallasan','jirisan','wolchulsan'];
 const base=createMetrics({game:'sanhaeng2',key:globalThis.desktop?'':globalThis.METRICS_TEST?.key??KEY,test:!!globalThis.METRICS_TEST?.key,native,open:false,
   version:(document.currentScript?.src||'').split('v=')[1]||'',edition:native?'android':/\/onestore\//.test(location.pathname)?'onestore':undefined,
   lang:()=>save.lang,muted:()=>Pass.reviewing});
 let why='';
 const kind=a=>a.first?'first':a.tour?'tour':a.day?'daily':a.night?'night':a.sky?'sky':a.leg!=null?'lantern':a.steep?'steep':'normal';
 // One mountain hike: start, lost or win.
 function hike(step,a){
   if(step==='start')why='';
   base.log('hike_'+step,{mountain:mountains[course(a)],kind:kind(a),rough:a.heat||0,...(step==='start'?{}:{ledge:a.i,top:topStep(a),secs:Math.round(clock),misses:a.misses,score:a.score,...(step==='lost'?{why:why||'aim'}:{})})})
 }
 // One Five Ranges trail.
 const range=(step,a,more)=>base.log('range_'+step,{mountain:mountains[a.k],trail:a.r+1,...more});
 return {log:base.log,choose:base.choose,hike,range,missed(w){why=w},get ready(){return base.ready},get on(){return base.on}};
})();
