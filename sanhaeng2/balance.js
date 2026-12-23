// Run locally: node balance.js. A shaky-handed model player, not real user telemetry.
// Taps where the ledge is seen, reads the wind only partly, and hesitates like a person.
const vm=require('node:vm'),fs=require('fs');
let seed=147;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>{},mock={getContext:()=>({}),dataset:{},querySelector:()=>({}),querySelectorAll:()=>[]};
mock.innerHTML='';
const world=vm.createContext({window:{},document:{querySelector:()=>mock,addEventListener:noop},Image:class{},innerWidth:390,innerHeight:844,location:{search:'?qa'},localStorage:{getItem:()=>null,setItem:noop},addEventListener:noop,requestAnimationFrame:noop,navigator:{},console,rnd,out:[]});
vm.runInContext('const Locale={init(){},menu(){return ""},tr:s=>s};Math.random=rnd',world);
for(const f of ['settings.js','heroes.js','village.js','journal.js','ridge.js','relay.js','kit.js','camp.js','quests.js','moves.js','expedition.js','lookouts.js','passage.js','lantern.js','range.js','range-fx.js','traverse.js','outfit.js','intro.js','game.js'])if(fs.existsSync(__dirname+'/'+f))vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),world);
vm.runInContext(`
checkpoint=()=>{};store=()=>{};const Boss={show:()=>finish(true)};
const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283*rnd());
const wait=s=>{for(let t=0;t<s&&!run.done;t+=1/60)update(1/60)};
function play(k,skill,first){
 Object.assign(save,{pet:'',slots:[],equipped:'',nuts:0,wood:0,ore:0,wins:first?0:3,seorakWins:0,hallaWins:0,jiriWins:0,wolWins:0,trip:null,bird:false,hut:0,built:0,bonds:{tit:0,hare:0,fox:0},liftLearned:true});
 start(false,false,k===1,k===2,k===3,k===4);if(first)run.first=true;
 const a=run;let jumps=0,good=0,peak=0,menus=0;
 for(let guard=0;!a.done&&guard<400;guard++){
  if(mode==='path'){menus++;a.route='forest';generate(13,24);screens('play')}
  if(mode==='power'){menus++;a.power='boots';generate(25,topStep());screens('play')}
  if(mode!=='play'){screens('play');if(a.done)break}
  wait(.5+rnd()*.8);if(fly||a.done)continue;
  peak=Math.max(peak,a.rope);
  if(grip()){let t=0;while(Math.abs(tension())>.35&&t++<400)update(1/60);wait(Math.abs(gauss())*.09);aim={x:0}}
  else{
   if(grove()){let t=0;while(!canPick()&&t++<300)update(1/60)}
   aim={x:clamp(pos(a.i+1,clock)-drift()*(.45+rnd()*.5)+gauss()*skill,-190,190),quick:true,down:clock}
  }
  const i=a.i,c0=a.combo;launch();
  if(fly?.lift){wait(.3+Math.abs(gauss())*.12);if(fly)glide(fly.end)}
  for(let j=0;j<90&&fly;j++)update(1/60);
  jumps++;if(a.i>i&&a.combo>c0)good++
 }
 return {win:a.i>=topStep(),min:clock/60,miss:a.misses,rope:a.rope,peak,good:good/jumps}
}
const peaks5=["Bukhan",'Seorak','Halla','Jiri','Wolchul'];
for(const [who,skill] of [['new',19],['regular',11]])for(let k=0;k<5;k++){
 const N=160,r=Array.from({length:N},()=>play(k,skill,false)),avg=f=>r.reduce((s,v)=>s+f(v),0)/N;
 console.log(who.padEnd(8),peaks5[k].padEnd(8),'win',(avg(v=>+v.win)*100).toFixed(0)+'%','min',avg(v=>v.min).toFixed(1),'miss',avg(v=>v.miss).toFixed(1),'ropes left',avg(v=>v.rope).toFixed(1),'most ropes',avg(v=>v.peak).toFixed(1),'center',(avg(v=>v.good)*100).toFixed(0)+'%')
}
`,world)
