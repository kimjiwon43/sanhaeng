// Run locally with node balance.js. Synthetic input errors, not user telemetry.
const vm=require('node:vm'),fs=require('fs');
let seed=147;
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const noop=()=>{},mock={getContext:()=>({}),dataset:{},querySelector:()=>({})};
mock.innerHTML="";
const world=vm.createContext({window:{},document:{querySelector:()=>mock,addEventListener:noop},Image:class{},innerWidth:390,innerHeight:844,location:{search:'?qa'},localStorage:{getItem:()=>null,setItem:noop},addEventListener:noop,requestAnimationFrame:noop,console,rnd});
vm.runInContext('const Locale={init(){},menu(){return ""}};Math.random=rnd',world);
for(const f of ['village.js','journal.js','ridge.js','relay.js','kit.js','camp.js','quests.js','moves.js','expedition.js','lookouts.js','passage.js','lantern.js','range.js','traverse.js','outfit.js','game.js'])vm.runInContext(fs.readFileSync(__dirname+'/'+f,'utf8'),world);
vm.runInContext(`
checkpoint=()=>{};const Boss={show:()=>finish(true)};
const gauss=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(6.283*rnd());
for(const route of ['forest','cliff'])for(const spread of [25,17])for(const kit of ['new','boots','rope']){
 let wins=0,avg=0,first=0,mats=0;
 for(let trial=0;trial<250;trial++){
  Object.assign(save,{pet:'',slots:kit==='new'?[]:[kit],equipped:kit==='new'?'':kit,tools:{boots:3,rope:3},nuts:0,wood:0,ore:0,wins:0,bird:false,hut:0,built:0,bonds:{tit:0,hare:0,fox:0}});
  start(false);
  while(!run.done){
   if(mode==='path'){run.route=route;generate(13,24);screens('play')}
   if(mode==='power'){run.power='wind';generate(25,topStep());screens('play')}
   if(grip())clock=run.land+Math.PI/ropeRate()+gauss()*spread*.007;
   const desired=arrival()+gauss()*spread;
   aim={x:clamp(desired,-190,190)};launch();
   for(let j=0;j<12&&fly;j++)update(.05);
  }
  avg+=run.i;wins+=save.wins;first+=save.nuts>=12&&save.wood>=2&&save.ore>=1;mats+=save.wood+save.ore
 }
 console.log(route,spread,kit,'win%',wins*.4,'steps',avg/250,'craft%',first*.4,'materials',mats/250)
}
`,world)
