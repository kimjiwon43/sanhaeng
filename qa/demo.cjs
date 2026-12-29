// The web demo: new players get trails 1-3 of each range, earlier players keep everything, and the ONE store and PC pages lock nothing.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),http=require('http');const ok=(c,m)=>{if(!c)throw Error(m)};
const site=path.resolve(process.env.SITE||path.join(__dirname,'../Build47/site')),out=path.resolve(process.argv[2]||'Build61/demo');fs.mkdirSync(out,{recursive:true});
const mime={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',mp4:'video/mp4',woff2:'font/woff2'};
const srv=http.createServer((q,r)=>{let f=path.join(site,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';if(!f.startsWith(site)||!fs.existsSync(f))return r.writeHead(404).end();r.setHeader('content-type',mime[f.split('.').pop()]||'text/plain');r.end(fs.readFileSync(f))});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+srv.address().port+'/',b=await chromium.launch({channel:'chrome'});
const ready=p=>p.waitForFunction(()=>typeof mode!=='undefined'&&typeof Pass!=='undefined'&&typeof Traverse!=='undefined'&&document.querySelector('#ui button'),null,{timeout:30000});
const done=l=>{const best={};for(let k=0;k<5;k++)for(let r=0;r<3;r++)best[k*10+r]={score:9000,medal:0,time:200,rank:1};save.lang=l;save.sound=false;save.introSeen=true;save.traverse={trips:{},best,last:0};store()};
const gate=async p=>{await p.evaluate(()=>{save.traverse.trips={};Traverse.act('rangeK2');Traverse.act('rangeR3')});return p.evaluate(()=>mode)};
const page=async(w,h,old,sub='')=>{const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage();p.E=[];p.on('pageerror',e=>p.E.push(e.message));if(old)await p.addInitScript(s=>{if(!localStorage.getItem('san2.bukhan.1'))localStorage.setItem('san2.bukhan.1',s)},old);await p.goto(url+sub);await ready(p);return p};
await Promise.all([[390,780,'ko'],[320,568,'en'],[844,390,'zh'],[1280,720,'ko']].map(async([w,h,l])=>{
 let p=await page(w,h);await p.evaluate(done,l);
 for(let k=0;k<5;k++){await p.evaluate(k=>Traverse.act('rangeK'+k),k);ok(await p.evaluate(()=>[...document.querySelectorAll('.rgTrails button')].filter(b=>b.textContent.includes('🔒')).length)===7,'seven locks '+k)}
 await p.click('[data-id=rangeR3]');ok(await p.evaluate(()=>mode)==='rangePass','gate');ok(!await p.$('[data-id=rangeBuy],[data-id=rangeRestore]'),'no shop buttons');
 ok(!await p.evaluate(()=>{const q=document.querySelector('.panel'),r=q.getBoundingClientRect();return [r.left<0,r.right>innerWidth,r.top<0,r.bottom>innerHeight,q.scrollWidth>q.clientWidth+1,q.scrollHeight>q.clientHeight+1].some(Boolean)}),'panel fits');
 await p.screenshot({path:`${out}/gate-${w}.png`});await p.click('[data-id=rangeList]');await p.click('[data-id=rangeR2]');ok(await p.evaluate(()=>mode)==='rangePlay','third trail plays');
 // Coming back later must not turn a demo player into an earlier one, nor must an exported code.
 await p.reload();await ready(p);ok(await gate(p)==='rangePass','still locked after a reload');
 ok(!p.E.length,p.E[0]);await p.context().close();
 const old=JSON.stringify({nuts:5,wins:2,flags:[],records:[],introSeen:true,sound:false,lang:l,traverse:{trips:{},last:2,best:Object.fromEntries([20,21,22].map(i=>[i,{score:9000,medal:0,time:200,rank:1}]))}});
 p=await page(w,h,old);ok(await gate(p)==='rangePlay','earlier player keeps trail 4');await p.evaluate(()=>store());await p.reload();await ready(p);ok(await gate(p)==='rangePlay','and after a reload');ok(!p.E.length,p.E[0]);await p.context().close();
 p=await page(w,h,null,'onestore/');await p.evaluate(done,l);ok(await gate(p)==='rangePass'&&await p.$('[data-id=rangeOpen]'),'ONE store opens trails for acorns');await p.context().close();
 console.log('PASS',w+'x'+h,l)}));
await b.close();srv.close()})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
