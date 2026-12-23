// Run with node qa/release.cjs and playwright-core + Chrome installed.
const {chromium}=require('playwright-core');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
// Rule simulations run beside the browser pages, each in its own process.
const {spawn}=require('node:child_process');
const rules=['passage.cjs','range.cjs'].map(f=>new Promise((ok,no)=>{
 let out='';const p=spawn(process.execPath,[path.join(__dirname,f)]);
 p.stdout.on('data',d=>out+=d);p.stderr.on('data',d=>out+=d);
 p.on('close',code=>{console.log(f+'\n'+out.trim());code?no(Error(f+' failed')):ok()})
}));
const root=path.resolve(__dirname,'../sanhaeng2');
const server=http.createServer((req,res)=>{
 const name=req.url.split('?')[0].slice(1)||'index.html';
 if(!/^[a-z0-9-]+\.(js|css|html|woff2|png|mp4)$/i.test(name)||!fs.existsSync(path.join(root,name)))return res.writeHead(404).end();
 const mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',png:'image/png',mp4:'video/mp4'};
 res.setHeader('Content-Type',mime[name.split('.').pop()]||'application/octet-stream');
 fs.createReadStream(path.join(root,name)).pipe(res)
});
async function main(){
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
   const base='http://127.0.0.1:'+server.address().port+'/';
   const queue=['outfit-test.html','range-test.html','lantern-test.html','lookouts-test.html','atlas-test.html','atlas-test.html?wide','mobile-qa.html','mobile-qa.html?en','mobile-qa.html?zh','test.html#desktop','test.html','test.html?en#qaSmall','test.html?zh#qaWide'];
   // A private profile per page keeps saves apart, so four can run at once.
   const check=async file=>{
     const context=await browser.newContext({viewport:{width:1280,height:800},hasTouch:!file.includes('desktop')});
     const page=await context.newPage();
     const errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     await page.goto(base+file);
     await page.waitForFunction(()=>document.body.dataset.error||document.body.dataset.result||document.body.innerText.includes('932x430')||document.body.innerText.includes('Error'),null,{timeout:90000});
     const [result,error]=await page.evaluate(()=>[document.body.dataset.result||document.body.innerText,document.body.dataset.error]);
     assert(!error,file+' '+error);assert.deepEqual(errors,[],file+' '+errors);
     if(file==='range-test.html')assert.match(result,/PASS 4800 jumps 150 camps .*50 summits/);
     else if(file.includes('mobile-qa')){
       assert.match(result,/Input\/save errors \[\]/);
       assert.equal(result.match(/PASS/g)?.length,8,result)
     }else if(file.includes('lantern')){
       const {levels,summits,moves,jumps}=JSON.parse(result);
       assert.deepEqual([levels,summits,moves,jumps],[120,15,3964,900])
     }else if(file.startsWith('test.'))assert.match(result,/ending.*after.*practice4/);
     else assert.match(result,/^PASS/);
     console.log('PASS',file,result.slice(0,96));
     await context.close()
   };
   await Promise.all([...Array(4)].map(async()=>{while(queue.length)await check(queue.shift())}));
   await Promise.all(rules)
 }finally{await browser.close()}
}
server.listen(0,'127.0.0.1',()=>main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close()));
