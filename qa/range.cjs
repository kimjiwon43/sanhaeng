const assert=require('node:assert/strict'),fs=require('node:fs');
const R=Function(fs.readFileSync(__dirname+'/../sanhaeng2/range.js','utf8')+';return RangeEngine')();
const seen=new Set();
for(let k=0;k<5;k++)for(let r=0;r<10;r++){
 const a=R.fresh(k,r);
 let g=R.create(a);
 for(const b of g.levels)assert(+b.spring + +b.friend + +b.bonus<=1);
 for(let start=11;start<96;start+=24){
   a.i=start;
   for(let j=0;j<7;j++){
     g=R.create(a);
     if(k>=2)g.down();
     for(let t=0;t<900;t++){
       const m=g.meter();
       if(m.ok&&(!j?Math.abs(m.path-m.goal)>=25:k===1||k===4?m.u>=.99:m.prize))break;
       assert(t<899&&g.state!=='fall',[k,r,a.i].join('/'));
       g.tick(1/60)
     }
     if(k===2||k===3)g.up();else g.down();
     while(g.state==='flight'){
       if(k===1&&j)g.catchRing();
       g.tick(1/60)
     }
     g.up();assert.equal(a.i,start+j+1)
   }
 }
 assert.equal(a.seals,4)
}
console.log('200 trials completed');
for(const hz of [30,60,120]){
 let total=0,moves=0;
 for(let k=0;k<5;k++)for(let r=0;r<10;r++){
   const a=R.fresh(k,r);
   let g=R.create(a);
   if(hz===30){
     const key=JSON.stringify(g.levels.map(b=>b.x));assert(!seen.has(key));seen.add(key)
   }
   for(let i=1;i<=96;i++){
     const b=g.next();assert(Math.abs(b.x)+b.width/2<=178);
     if(k>=2)g.down();
     while(g.meter().u<1-1e-6)g.tick(1/hz);
     assert(g.meter().ok);
     if(k===2||k===3)g.up();else g.down();
     while(g.state==='flight')g.tick(1/hz);
     assert.equal(a.i,i);moves++;
     if(i%12===0)g=R.create(a)
   }
   assert.equal(g.state,'done');total+=a.time
 }
 console.log(hz+'Hz',moves,'landings',Math.round(total/60)+' min, center timing')
}
