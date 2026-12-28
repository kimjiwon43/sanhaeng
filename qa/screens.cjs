// Every menu and side mode, portrait and wide. node qa/screens.cjs <outdir>
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright-core');
const out=path.resolve(process.argv[2]||'Build57/screens');fs.mkdirSync(out,{recursive:true});
const stop=m=>{console.log('ERROR',m);process.exit(1)};setTimeout(()=>stop('timeout'),55000).unref();
const names=['routes','daily','town','hut','pets','shop','store','quests','goals','album','book','views','records','trek','sky','atlas','lantern','ltmap','gems','path','power','camp','boss','explore','pause','lost','win','photo','ending','epilogue','dress'];
(async()=>{
 const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
 async function pass(w,h){
  const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(9000);
  await p.goto(srv.url+'?qa');await p.evaluate(()=>{save.sound=false;return document.fonts.ready});await p.waitForTimeout(600);
  await p.evaluate(()=>{Object.assign(save,{wins:5,seorakWins:1,hallaWins:1,jiriWins:1,wolWins:1,nuts:240,wood:30,ore:20,hut:3});start()});
  for(const n of names){
   const err=await p.evaluate(n=>{try{
     if(n==='dress'){document.querySelector('[data-id^=dress]')?.click();if(mode!=='dress'){Traverse.act('rangeHub');ui.querySelector('[data-id^=dress]').click()}}
     else if(n==='ltmap'){screens('lantern');ui.querySelector('.gold,[data-id^=lt]')?.click()}
     else{if(['path','camp','explore'].includes(n)){run.i=12;run.cam=12}
       if(n==='power'||n==='boss'){run.i=24;run.cam=24}
       if(['path','power','camp','explore','boss'].includes(n)&&!run.levels[run.i+1])generate(1,36);
       if(n==='lost'||n==='win'){run.reward=12;run.loot=''} // these two are opened without finishing a climb
       screens(n)}
     Locale.translate();return ''}catch(e){return e.message}},n);
   if(err)console.log(w,n,err);
   await p.waitForFunction(()=>{const q=document.querySelector('.panel');return !q||getComputedStyle(q).opacity==='1'});await p.waitForTimeout(170);if(await p.evaluate(()=>/undefined|NaN/.test(ui.innerText)))stop(w+' '+n+' shows undefined');await p.screenshot({path:path.join(out,n+w+'.png')})
  }
  await p.close()
 }
 try{await Promise.all([pass(390,780),pass(1100,620)]);console.log('PASS screens',names.length*2)}finally{await b.close();srv.close()}
})();
module.exports=names;
