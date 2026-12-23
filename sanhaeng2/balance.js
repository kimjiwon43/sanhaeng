// Run locally: node balance.js. A shaky-handed model player, not real user telemetry.
// Taps where the ledge is seen, reads the wind only partly, and hesitates like a person.
const vm=require('node:vm'),fs=require('fs');
let seed=147;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>{},mock={getContext:()=>({}),dataset:{},querySelector:()=>({}),querySelectorAll:()=>[]};
mock.innerHTML='';
const world=vm.createContext({window:{},document:{querySelector:()=>mock,addEventListener:noop},Image:class{},innerWidth:390,innerHeight:844,location:{search:process.argv[2]==='old'?'?qa':''},localStorage:{getItem:k=>k==='san2.bukhan.1'?'{"introSeen":true}':null,setItem:noop},addEventListener:noop,requestAnimationFrame:noop,navigator:{},console,rnd,out:[]});
vm.runInContext('const Locale={init(){},menu(){return ""},tr:s=>s};Math.random=rnd',world);
for(const f of ['transfer.js','settings.js','heroes.js','village.js','journal.js','ridge.js','relay.js','kit.js','camp.js','quests.js','moves.js','expedition.js','lookouts.js','passage.js','lantern.js','range.js','range-fx.js','traverse.js','outfit.js','intro.js','hazards.js','game.js'])if(fs.existsSync(__dirname+'/'+f))vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),world);
vm.runInContext(`
checkpoint=()=>{};store=()=>{};const Boss={show:()=>finish(true)};
const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283*rnd());
const wait=s=>{for(let t=0;t<s&&!run.done;t+=1/60)update(1/60)};
function play(k,skill,first,steep){save.steep=!!steep;
 Object.assign(save,{pet:'',slots:[],equipped:'',nuts:0,wood:0,ore:0,wins:first?0:3,seorakWins:0,hallaWins:0,jiriWins:0,wolWins:0,trip:null,bird:false,hut:0,built:0,bonds:{tit:0,hare:0,fox:0},liftLearned:true});
 start(false,false,k===1,k===2,k===3,k===4);if(first)run.first=true;
 const a=run;let jumps=0,good=0,peak=0,menus=0;
 for(let guard=0;!a.done&&guard<400;guard++){
  if(mode==='path'){menus++;a.route='forest';generate(13,24);screens('play')}
  if(mode==='power'){menus++;a.power='boots';generate(25,topStep());screens('play')}
  if(mode!=='play'){screens('play');if(a.done)break}
  // Assumed reactions per hazard. They separate the peaks; they are not measured from people.
  const pro=skill<15,hz=Hazard.here(),i0=a.i,m0=a.misses;
  wait(a.levels[a.i].hz==='run'?(pro?.35+rnd()*.45:.45+rnd()*.75):.5+rnd()*.8+(hz==='fake'?.3:0));if(fly||a.done||a.misses>m0||mode!=='play')continue;
  const rocky=hz==='rock'||a.levels[a.i+1].rock;if(rocky&&rnd()<(pro?.96:.82)){let t=0;while(Hazard.danger()&&t++<400&&a.misses===m0)update(1/60);wait(.1+rnd()*.25);if(a.misses>m0||mode!=='play')continue}
  peak=Math.max(peak,a.rope);
  if(grip()){let t=0;while(Math.abs(tension())>.35&&t++<400)update(1/60);wait(Math.abs(gauss())*.09);aim={x:0}}
  else{
   if(grove()){let t=0;while(!canPick()&&t++<300)update(1/60)}
   let extra=0,seen=pos(a.i+1,clock);const b=a.levels[a.i+1];
   if(hz==='mist'&&Hazard.hidden(a.i+1))extra=gauss()*(pro?12:24);
   if(hz==='fake'&&rnd()>(pro?.94:.8))seen=b.twin;
   if(hz==='swing'){if(rnd()<(pro?.7:.4)){let t=0;while(Math.abs(seen-b.x)<Hazard.tune.sway[0]*.8&&t++<200){update(1/60);seen=pos(a.i+1,clock)}}
     seen+=(arrival()-seen)*(pro?.85+gauss()*.18:.6+gauss()*.35)}
   if(a.misses>m0||mode!=='play')continue;
   aim={x:clamp(seen+extra-drift()*(.45+rnd()*.5)+gauss()*skill,-190,190),quick:true,down:clock}
  }
  const i=a.i,c0=a.combo,m1=a.misses,tagk=a.levels[a.i].hz==='run'?'run':hz||'plain';launch();
  if(fly?.lift){wait(.3+Math.abs(gauss())*.12);if(fly)glide(fly.end)}
  for(let j=0;j<90&&fly;j++)update(1/60);
  jumps++;const q=kinds[tagk]??=[0,0];q[0]++;if(a.misses>m1)q[1]++;
  if(a.i>i&&a.combo>c0)good++
 }
 return {win:a.i>=topStep(),min:clock/60,miss:a.misses,rope:a.rope,peak,good:good/jumps,camp:!!a.camped,first:!!a.first&&a.plan.length===37,hz:a.levels.filter(l=>l.hz).length/a.levels.length}
}
var kinds={};
const peaks5=["Bukhan",'Seorak','Halla','Jiri','Wolchul'];
for(const skill of [19,11]){delete save.guided;delete save.traverse;delete save.lantern;const r=Array.from({length:150},()=>{delete save.guided;return play(0,skill,true)});console.log('first climb',skill===19?'new':'regular','win',Math.round(r.filter(v=>v.win).length/1.5)+'%','miss',(r.reduce((s,v)=>s+v.miss,0)/150).toFixed(1),'really first',r.every(v=>v.first))}
save.guided=true;
for(const [who,skill,steep] of [['new',19],['regular',11],['steep',11,true]])for(let k=0;k<5;k++){
 const N=150,r=Array.from({length:N},()=>play(k,skill,false,steep)),avg=f=>r.reduce((s,v)=>s+f(v),0)/N;
 console.log(who.padEnd(8),peaks5[k].padEnd(8),'win',(avg(v=>+v.win)*100).toFixed(0)+'%','min',avg(v=>v.min).toFixed(1),'miss',avg(v=>v.miss).toFixed(1),'ropes left',avg(v=>v.rope).toFixed(1),'most ropes',avg(v=>v.peak).toFixed(1),'camp',(avg(v=>+v.camp)*100).toFixed(0)+'%','special',(avg(v=>v.hz)*100).toFixed(0)+'%','center',(avg(v=>v.good)*100).toFixed(0)+'%')
 if(k===4){console.log('  missed jumps',Object.entries(kinds).map(([n,q])=>n+' '+(100*q[1]/q[0]).toFixed(0)+'%').join(' · '));for(const n in kinds)delete kinds[n]}
}
`,world)
