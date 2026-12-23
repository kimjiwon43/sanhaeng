// Five isolated Chrome profiles. No unlocking, clock manipulation or score edits.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright-core');
const root=path.resolve(__dirname,'../sanhaeng2');
const assets=new Map(fs.readdirSync(root).filter(f=>/\.(html|js|css|png|woff2)$/.test(f)).map(f=>[f,fs.readFileSync(path.join(root,f))]));
const srv=http.createServer((req,res)=>{
 const f=req.url.split('?')[0].slice(1)||'index.html';
 if(!assets.has(f))return res.writeHead(404).end();
 res.setHeader('Content-Type',({js:'text/javascript',html:'text/html',css:'text/css',png:'image/png',woff2:'font/woff2'})[f.split('.').pop()]);
 res.end(assets.get(f))
});
const out=path.join(__dirname,'../Build45/trials');
fs.mkdirSync(out,{recursive:true});
const log=s=>{console.log(s);fs.appendFileSync(path.join(out,'run.log'),s+'\n')};
async function play(browser,k){
 const p=await browser.newPage({viewport:{width:390,height:740}});
 p.on('pageerror',e=>log('ERROR '+k+' '+e.message));
 await p.goto('http://127.0.0.1:'+srv.address().port+'/?qa');
 const click=id=>p.click('[data-id="'+id+'"]',{timeout:10000});
 await p.evaluate(()=>{save.sound=false;store()});await click('rangeHub');await click('rangeK'+k);
 await p.mouse.move(195,470);
 const down=()=>k%2?p.mouse.down():p.keyboard.down('Space');
 const up=()=>k%2?p.mouse.up():p.keyboard.up('Space');
 for(let r=0;r<10;r++){
   await click('rangeR'+r);
   const start=Date.now();
   for(let n=0;n<180;n++){
     const info=await p.evaluate(()=>[mode,Traverse.game.a.i,!!Traverse.game.wild(),Traverse.game.next()?.spring]);
     if(info[0]==='rangeWin')break;
     if(info[0]==='rangeCamp')await click('rangeP'+(1+(r+info[1]/24)%3));
     if(info[0]==='rangePause')await click('rangeResume');
     if(k>=2){await down();if(k===4)await up()}
     await p.waitForFunction(()=>{
       const g=Traverse.game,m=g.meter(),b=g.next();
       if(g.state==='fall')return true;
       if(b.fork)return m.ok&&Math.abs(m.path-m.goal)>=25&&Math.abs(m.path-m.goal)<39;
       if(g.wild()&&[0,2,3].includes(g.a.k))return !!m.prize||m.ok&&m.u>1.6&&g.a.k!==2;
       return m.ok&&(b.bonus?Math.abs(m.path-m.goal-b.shard*(b.width/2-11))<11||m.u>1.25:Math.abs(m.path-m.goal)<11||m.u>1.1)
     },null,{timeout:12000});
     if(k<2||k===4)await down();
     const hold=k===4&&info[2];
     if(!hold)await up();
     if(!hold&&(info[3]||k===1&&info[2])){
       await p.waitForTimeout(210);await down();await up()
     }
     await p.waitForFunction(()=>['ready','done'].includes(Traverse.game.state),null,{timeout:8000});
     if(hold)await up();
     if(info[1]===35||info[1]===84)await p.screenshot({path:path.join(out,k+'-'+r+'-'+info[1]+'.png')})
   }
   const result=await p.evaluate(()=>({mode,...Traverse.game.a}));
   log(JSON.stringify({...result,seconds:(Date.now()-start)/1000}));
   if(result.mode!=='rangeWin'||result.i!==96)throw Error('Unfinished '+k+' '+r);
   await click('rangeList')
 }
 await p.close()
}
srv.listen(0,'127.0.0.1',async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']});
 try{
   const results=await Promise.allSettled([0,1,2,3,4].map(k=>play(b,k)));
   for(const r of results)if(r.status==='rejected'){log(String(r.reason));process.exitCode=1}
 }finally{await b.close();srv.close()}
})
