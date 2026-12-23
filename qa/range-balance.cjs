// A timing model for the Five Ranges: presses near the middle of a pass with a human-sized error.
// The errors are assumptions, not player data; they only compare trails with each other. node qa/range-balance.cjs
const fs=require('node:fs');
const R=Function(fs.readFileSync(__dirname+'/../sanhaeng2/range.js','utf8')+';return RangeEngine')();
let seed=77;const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283*rnd());
function hike(k,r,sd,edition){
 let dark=0,last=0;const left=[];const a=R.fresh(k,r),by={};a.edition=edition;if(edition<51)delete a.hp;let g=R.create(a),guard=0,jumps=0;
 while(a.i<96&&guard++<2500){
  const b=g.next(),t=b.twist||'plain',m0=a.miss;
  if(k>=2){for(let n=0;n<20+rnd()*25&&g.state==='ready';n++)g.tick(1/60);if(g.state==='ready')g.down()}
  // Hidden and drifting ledges, and uneven wind, are read less exactly.
  const extra=(g.has('veil')?1.6:1)*(g.has('float')?1.35:1)*(g.has('gale')?1.5:1)*(g.has('fast')?1.15:1)*(g.has('feint')?(sd>.06?1.7:1.3):1)*(g.has('pulse')?1.1:1);
  // Beginners fall for the false ledge now and then, and early in the feint.
  const fooled=g.has('decoy')&&rnd()<(sd>.06?.16:.05)?-.42*b.span:g.has('feint')&&rnd()<(sd>.06?.14:.05)?-.3*b.span:0;
  const speed=(a.perk===2?.85:1)*(a.assist>=(edition<51?2:3)?.85:1),at=(k===1||k===0)&&rnd()<.35&&!g.has('chase')&&!b.danger&&!(a.sun<.4*a.dayMax)?3:1,when=at*b.span/speed+gauss()*sd*extra+fooled;
  // Under pinecones: notice the shadow, then walk clear. New players react late or not at all.
  const seen=sd>.06?.75+rnd()*.5:.4+rnd()*.35;
  while(['ready','hold','boost'].includes(g.state)&&g.t<when){const q=g.rain;if(q&&q.t>seen&&q.t<q.long&&Math.abs(g.off-q.x)<28&&g.state==='ready')g.walk(q.x>0?-1:1,1/120);g.tick(1/120)}
  if(g.state!=='fall'){while(g.meter().rock&&g.state!=='fall')g.tick(1/120);if(k===2||k===3)g.up();else g.down()}
  let u=0;while(g.state==='flight'){if(b.spring&&!g.caught&&g.f>g.duration()*.5&&!u++&&rnd()<.8)g.catchRing();g.tick(1/120)}
  jumps++;const q=by[t]??=[0,0];q[0]++;
  if(a.miss>m0){q[1]++;if(g.reason==='dark')dark++;while(g.state==='fall')g.tick(1/60)}
  if(a.i%24===0&&a.i&&a.miss===m0){a.perk=1;if(a.camped?.i===a.i)left.push(last)}
  last=a.sun/a.dayMax
 }
 return {miss:a.miss,back:a.returns||0,dark,left:left.reduce((n,x)=>n+x,0)/(left.length||1),done:a.i>=96,min:a.time/60,by}
}
const tally={};for(const [who,sd,ed] of [['new',.085,53],['regular',.045,53]]){
 const all={};console.log(who);
 for(let k=0;k<5;k++){const line=[];for(const r of [0,3,6,9]){const v=Array.from({length:24},()=>hike(k,r,sd,ed)),avg=f=>v.reduce((n,x)=>n+f(x),0)/v.length;
   for(const x of v)for(const t in x.by){const q=all[t]??=[0,0];q[0]+=x.by[t][0];q[1]+=x.by[t][1]}
   (tally[who+r]??=[]).push([avg(x=>x.miss),avg(x=>x.back),avg(x=>x.left)]);
   line.push('trail '+(r+1)+': miss '+avg(x=>x.miss).toFixed(1).padStart(4)+' back '+avg(x=>x.back).toFixed(2)+' dark '+avg(x=>x.dark).toFixed(1)+' left '+(100*avg(x=>x.left)).toFixed(0)+'% '+avg(x=>x.min).toFixed(1)+'min'+(v.every(x=>x.done)?'':' UNFINISHED '+v.filter(x=>!x.done).length))}
  console.log(' ',['Taebaek','Odae   ','Songni ','Naejang','Geumgang'][k],line.join(' | '))}
 console.log('  missed',Object.entries(all).map(([t,q])=>t+' '+(100*q[1]/q[0]).toFixed(0)+'%').join(' · '))
}
// Guard: practised players meet resistance from the first trail, beginners are never walled off, and daylight stays tight.
const mean=(id,n)=>tally[id].reduce((q,v)=>q+v[n],0)/5;
for(const [name,v,ok] of [['regular trail 1 misses >= 1',mean('regular0',0),v=>v>=1],['regular trail 10 misses >= 5',mean('regular9',0),v=>v>=5],
 ['regular trail 10 returns 0.1-1.5',mean('regular9',1),v=>v>=.1&&v<=1.5],['new trail 1 returns <= 1.5',mean('new0',1),v=>v<=1.5],['new trail 10 returns <= 12',mean('new9',1),v=>v<=12],
 ['regular daylight left 12-40%',100*mean('regular3',2),v=>v>=12&&v<=40]]){console.log(ok(v)?'PASS':'FAIL',name,v.toFixed(2));if(!ok(v))process.exitCode=1}
