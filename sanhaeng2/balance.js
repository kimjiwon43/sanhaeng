// Run locally: node balance.js. A shaky-handed model player, not real user telemetry.
// Taps where the ledge is seen, reads the wind only partly, and hesitates like a person.
const vm=require('node:vm'),fs=require('fs');
let seed=147;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>{},mock={getContext:()=>({}),dataset:{},querySelector:()=>({}),querySelectorAll:()=>[]};
mock.innerHTML='';
const world=vm.createContext({window:{},document:{querySelector:()=>mock,addEventListener:noop},Image:class{},innerWidth:390,innerHeight:844,location:{search:process.argv[2]==='old'?'?qa':''},localStorage:{getItem:k=>k==='san2.bukhan.1'?'{"introSeen":true}':null,setItem:noop},addEventListener:noop,requestAnimationFrame:noop,navigator:{},console,rnd,out:[],only:['first','new','regular','steep','again x2','again x3'].find(s=>s===process.argv[2])});
vm.runInContext('const Metrics={log(){},hike(){},range(){},missed(){}};const Locale={init(){},menu(){return ""},tr:s=>s};Math.random=rnd',world);
for(const f of ['transfer.js','settings.js','heroes.js','village.js','journal.js','ridge.js','relay.js','kit.js','camp.js','quests.js','moves.js','expedition.js','lookouts.js','passage.js','lantern.js','range.js','range-fx.js','pass.js','ads.js','hearts.js','traverse.js','outfit.js','intro.js','walk.js','hazards.js','tutorial.js','tour.js','game.js'])if(fs.existsSync(__dirname+'/'+f))vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),world);
vm.runInContext(`
checkpoint=()=>{};store=()=>{};Hearts.spend=()=>true;const Boss={show:()=>finish(true)};
const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283*rnd());
// While waiting, people also steer: away from a pinecone shadow, against a slide. Late or wrong when new.
let late=.3;
const steer=()=>{const b=run.levels[run.i],q=run.cone,o=run.offset||0;let k=0;
 if(!fly&&b.hz==='drop'&&q&&q.i===run.i&&!q.hit&&q.t>late&&Math.abs(o-q.x)<30)k=q.x>0?-1:1;
 else if(!fly&&b.hz==='slip'&&clock-run.land>late+.2&&o*Walk.lean(run)>-b.w*.12)k=-Walk.lean(run);
 Walk.set('m',k)};
const wait=s=>{for(let t=0;t<s&&!run.done;t+=1/60){steer();update(1/60)}};
function play(k,skill,first,steep,hot=0){save.steep=!!steep;save.heat={[k]:hot};
 Object.assign(save,{pet:'',slots:[],equipped:'',nuts:0,wood:0,ore:0,wins:first?0:3,seorakWins:0,hallaWins:0,jiriWins:0,wolWins:0,trip:null,bird:false,hut:0,built:0,bonds:{tit:0,hare:0,fox:0},liftLearned:true});
 start(false,false,k===1,k===2,k===3,k===4);if(first)run.first=true;
 const a=run;let jumps=0,good=0,peak=0,menus=0;
 for(let guard=0;!a.done&&guard<400;guard++){
  if(mode==='path'){menus++;a.route='forest';generate(13,24);screens('play')}
  if(mode==='power'){menus++;a.power='boots';generate(25,topStep());screens('play')}
  if(mode==='rest'){menus++;if(a.hp<full(a))a.hp++;else a.rope++;a.land=clock;screens('play')}
  if(mode!=='play'){screens('play');if(a.done)break}
  // Assumed reactions per hazard. They separate the peaks; they are not measured from people.
  const pro=skill<15,hz=Hazard.here(),i0=a.i,m0=a.misses;
  wait(a.levels[a.i].hz==='run'?(pro?.35+rnd()*.45:.45+rnd()*.75):.5+rnd()*.8+(hz==='fake'?.3:0));if(fly||a.done||a.misses>m0||mode!=='play')continue;
  late=pro?.3+rnd()*.3:.45+rnd()*.7;
  // Walk to the edge first when the ledge is out of reach; a new player sometimes just jumps.
  const walkIn=()=>{for(let t=0;t<90&&a.misses===m0&&!fly&&mode==='play';t++){const n=Walk.need();if(!n||hz==='mist'&&Hazard.hidden(a.i+1))break;Walk.set('m',n);update(1/60);walks++}Walk.set('m',0)};
  if(!grip()&&!lift()&&rnd()<(pro?.98:.9)){{const e=arrival();if(!grove()&&Math.abs(e-Walk.short(e))>landingWidth(a.levels[a.i+1]))needs++}if(!grove()&&Walk.need()){wait(pro?.08:.2)}walkIn()}tries++;if(a.misses>m0||mode!=='play')continue;
  const rocky=hz==='rock'||a.levels[a.i+1].rock;if(rocky&&rnd()<(pro?.96:.82)){let t=0;while(Hazard.danger()&&t++<400&&a.misses===m0){steer();update(1/60)};wait(.1+rnd()*.25);if(a.misses>m0||mode!=='play')continue}
  peak=Math.max(peak,a.rope);
  if(grip()){let t=0;while(Math.abs(tension())>.35&&t++<400)update(1/60);wait(Math.abs(gauss())*.09);aim={x:0}}
  else{
   if(grove()){let t=0;while(!canPick()&&t++<300)update(1/60)}
   let extra=0,seen=pos(a.i+1,clock);const b=a.levels[a.i+1];
   if(hz==='mist'&&Hazard.hidden(a.i+1))extra=gauss()*(pro?12:24);
   if(hz==='fake'&&rnd()>(pro?.94:.8))seen=b.twin;
   if(hz==='swing'){if(rnd()<(pro?.7:.4)){let t=0;while(Math.abs(seen-b.x)<Hazard.tune.sway[0]*.8&&t++<200){update(1/60);seen=pos(a.i+1,clock)}}
     seen+=(arrival()-seen)*(pro?.85+gauss()*.18:.6+gauss()*.35)}
   if(rnd()<(pro?.98:.9))walkIn();if(a.misses>m0||mode!=='play')continue;
   aim={x:clamp(seen+extra-drift()*(.45+rnd()*.5)+gauss()*skill,-190,190),quick:true,down:clock}
  }
  const i=a.i,c0=a.combo,m1=a.misses,tagk=Hazard.under()||hz||'plain';launch();
  if(fly?.lift){wait(.3+Math.abs(gauss())*.12);if(fly)glide(fly.end)}
  for(let j=0;j<90&&fly;j++)update(1/60);
  jumps++;const q=kinds[tagk]??=[0,0];q[0]++;if(a.misses>m1)q[1]++;
  if(a.i>i&&a.combo>c0)good++
 }
 return {nuts:a.reward,win:a.i>=topStep(),min:clock/60,miss:a.misses,rope:a.rope,peak,good:good/jumps,camp:!!a.camped,first:!!a.first&&a.plan.length===topStep()+1,hz:a.levels.filter(l=>l.hz).length/a.levels.length}
}
var kinds={},walks=0,needs=0,tries=0;
const peaks5=["Bukhan",'Seorak','Halla','Jiri','Wolchul'];
for(const skill of only&&only!=='first'?[]:[19,11]){delete save.guided;delete save.traverse;delete save.lantern;const r=Array.from({length:150},()=>{delete save.guided;return play(0,skill,true)});console.log('first climb',skill===19?'new':'regular','win',Math.round(r.filter(v=>v.win).length/1.5)+'%','miss',(r.reduce((s,v)=>s+v.miss,0)/150).toFixed(1),'really first',r.every(v=>v.first))}
save.guided=true;const rate={};
for(const [who,skill,steep,hot] of [['new',19],['regular',11],['steep',11,true],['again x2',11,false,2],['again x3',11,false,3]].filter(r=>!only||only===r[0]))for(let k=0;k<5;k++){
 const N=100,r=Array.from({length:N},()=>play(k,skill,false,steep,hot)),avg=f=>r.reduce((s,v)=>s+f(v),0)/N;
 (rate[who]??=[]).push(100*avg(v=>+v.win));
 console.log(who.padEnd(8),peaks5[k].padEnd(8),'win',(avg(v=>+v.win)*100).toFixed(0)+'%','min',avg(v=>v.min).toFixed(1),'miss',avg(v=>v.miss).toFixed(1),'nuts',avg(v=>v.nuts).toFixed(0),'ropes left',avg(v=>v.rope).toFixed(1),'most ropes',avg(v=>v.peak).toFixed(1),'camp',(avg(v=>+v.camp)*100).toFixed(0)+'%','special',(avg(v=>v.hz)*100).toFixed(0)+'%','center',(avg(v=>v.good)*100).toFixed(0)+'%')
 if(k===4){console.log('  must walk first',(100*needs/tries).toFixed(0)+'%');needs=tries=0;console.log('  missed jumps',Object.entries(kinds).map(([n,q])=>n+' '+(100*q[1]/q[0]).toFixed(0)+'%').join(' · '));for(const n in kinds)delete kinds[n]}
}
// Guard: practised players must meet resistance, beginners must still have a chance.
const mean=v=>v.reduce((s,x)=>s+x,0)/v.length,rules=[
 ['regular, last two peaks <= 92',mean(rate.regular?.slice(3)||[]),v=>v<=92],['again x3, mean <= 80',mean(rate['again x3']||[]),v=>v<=80],
 ['steep, mean <= 75',mean(rate.steep||[]),v=>v<=75],['new, every peak >= 22',Math.min(...rate.new||[NaN]),v=>v>=22]];
for(const [n,v,ok] of rules){if(!Number.isFinite(v))continue;console.log(ok(v)?'PASS':'FAIL',n,v.toFixed(0)+'%');if(!ok(v))out.push(n)}
`,world);
if(process.argv[2]!=='old'&&world.out.length)process.exitCode=1
