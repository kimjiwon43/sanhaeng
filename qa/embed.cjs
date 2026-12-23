// The game inside another site's frame, as on itch.io, on a desktop and a phone.
const {chromium}=require('playwright-core'),http=require('http');(async()=>{const srv=await require('./serve.cjs')(),b=await chromium.launch({channel:'chrome'});
const host=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(`<body style=margin:0><iframe src="${srv.url.replace('127.0.0.1','localhost')}" style="border:0;width:100vw;height:100vh" allow="autoplay; fullscreen; gamepad"></iframe>`)}).listen(0,'127.0.0.1');await new Promise(r=>host.once('listening',r));
for(const [w,h] of [[960,640],[390,780]]){const c=await b.newContext({viewport:{width:w,height:h}}),p=await c.newPage(),E=[];p.on('pageerror',e=>E.push(e.message));p.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))E.push(r.status()+' '+r.url())});
await p.goto(`http://127.0.0.1:${host.address().port}/`);await p.waitForTimeout(1200);let f=p.frames()[1];
await f.evaluate(()=>{save.introSeen=true;save.acorns=7;store()});await p.reload();await p.waitForTimeout(1200);f=p.frames()[1];
const kept=await f.evaluate(()=>save.acorns);await f.evaluate(()=>start());await p.waitForTimeout(400);const i=await f.evaluate(()=>mode);
if(kept!==7||E.length)throw Error(JSON.stringify([w,kept,i,E]));console.log('PASS',w+'x'+h,'saved',kept,i);await c.close()}
await b.close();host.close();srv.close()})().catch(e=>{console.error(e);process.exit(1)})
