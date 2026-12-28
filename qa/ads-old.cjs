// 산행 1과 놀이공원의 원스토어 광고 연결: 가짜 SDK로 실제 화면까지 확인
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),http=require('http');const ok=(c,m)=>{if(!c)throw Error(m)};
// 산행 2는 전면 광고를 쓰지 않아 함께 쓰는 가짜 SDK에 없다. 이 두 게임은 쓰므로 여기서 붙인다.
const inter=`S.ready=true;S.inter='completed';Object.assign(sdk.ads,{loadInterstitial(){S.log.push('load')},isReadyAsync:async()=>S.ready,showInterstitialAsync:async()=>{S.log.push('inter');L.pause({reason:'ad'});await new Promise(r=>setTimeout(r,60));L.resume({});return {status:S.inter}}});`;
const stub=fs.readFileSync(path.join(__dirname,'ads-sdk.js'),'utf8')+inter,mime={js:'text/javascript',css:'text/css',html:'text/html',png:'image/png',jpg:'image/jpeg'};
const host=(root,ids)=>new Promise(d=>{const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u.endsWith('/'))u+='index.html';const f=path.join(root,u);if(!fs.existsSync(f))return r.writeHead(404).end();let b=fs.readFileSync(f);
 if(u==='/index.html'&&ids)b=String(b).replace("{ interstitial: '', rewarded: '' }","{ interstitial: 'I', rewarded: 'R' }").replace("AD_INTERSTITIAL = ''","AD_INTERSTITIAL = 'I'");r.setHeader('content-type',mime[f.split('.').pop()]||'');r.end(b)}).listen(0,'127.0.0.1',()=>d({url:`http://127.0.0.1:${s.address().port}/`,close:()=>s.close()}))});
(async()=>{const b=await chromium.launch({channel:'chrome'});
const open=async(s,sdk=true,q='')=>{const c=await b.newContext({viewport:{width:844,height:390},serviceWorkers:'block'}),p=await c.newPage();p.E=[];p.on('pageerror',e=>p.E.push(e.message));await p.route('**/onestore-h5-sdk.min.js',r=>sdk?r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:stub}):r.abort());await p.goto(s.url+q);await p.waitForTimeout(1500);return p};
const live=path.join(__dirname,'../Build56/sanhaeng1'),hikeDir=fs.existsSync(live)?live:path.join(__dirname,'../../sanhaeng/proto/app'); // 공개 저장소를 받아 둔 폴더가 있으면 그것을 검사
const hike=async()=>{const on=await host(hikeDir,1),off=await host(hikeDir,0);
 const end=p=>p.evaluate(async()=>{startPlay('bukhan','easy');await new Promise(r=>setTimeout(r,250));G.money=40;finishPlay('clear')});
 let p=await open(on);ok(await p.evaluate(()=>Ads.available()),'attached');await end(p);await p.waitForSelector('#resAdBtn');await p.waitForTimeout(700);await p.screenshot({path:path.join(__dirname,'../Build57')+'/old-hike.png'});
 for(const ad of ['dismissed','no_fill']){const n=await p.evaluate(a=>{stub.ad=a;return state.save.acorns},ad);await p.evaluate(()=>resAdBtn.click());await p.waitForTimeout(700);ok(await p.evaluate(()=>state.save.acorns)===n&&await p.$('#resAdBtn:enabled'),ad)}
 const [n,g]=await p.evaluate(()=>{stub.ad='rewarded';return [state.save.acorns,RESULT.gain]});await p.evaluate(()=>resAdBtn.click());await p.waitForFunction(()=>!document.querySelector('#resAdBtn'));ok(await p.evaluate(()=>state.save.acorns)===n+g,'double');
 const count=()=>p.evaluate(()=>stub.log.filter(x=>x==='inter').length);await p.evaluate(()=>{const f=Date.now;Date.now=()=>f()+4e5});await end(p);await p.waitForTimeout(400);ok(await count()===0,'grace');await end(p);await p.waitForTimeout(600);ok(await count()===1,'third run');ok(await p.evaluate(()=>state.screen)==='result','still on result');ok(!p.E.length,p.E[0]);
 p=await open(off);await end(p);await p.waitForTimeout(400);ok(!await p.$('#resAdBtn')&&!await p.evaluate(()=>Ads.available()),'no id no ad');ok(!p.E.length,p.E[0]);
 p=await open(on,false);await end(p);await p.waitForTimeout(400);ok(!await p.$('#resAdBtn')&&await p.evaluate(()=>state.screen)==='result','plain browser');console.log('PASS 산행 1');on.close();off.close()};
const park=async()=>{const d=path.join(__dirname,'../../stack-park/dist'),on=await host(d,1),off=await host(d,0);
 let p=await open(on);ok(await p.evaluate(()=>typeof oneStoreAd)==='function','hook');ok(await p.evaluate(()=>oneStoreAd()),'shows');await p.evaluate(()=>stub.ready=false);ok(!await p.evaluate(()=>oneStoreAd()),'none ready');await p.screenshot({path:path.join(__dirname,'../Build57')+'/old-park.png'});ok(!p.E.length,p.E[0]);
 p=await open(off);ok(await p.evaluate(()=>typeof oneStoreAd)==='undefined','no id');p=await open(on,false);ok(await p.evaluate(()=>typeof oneStoreAd)==='undefined','plain');ok(!p.E.length,p.E[0]);console.log('PASS 놀이공원');on.close();off.close()};
for(const r of await Promise.allSettled([hike(),park()]))if(r.status==='rejected'){console.log('FAIL',r.reason.stack.split('\n').slice(0,3).join('\n'));process.exitCode=1}
await b.close();process.exit()})()
