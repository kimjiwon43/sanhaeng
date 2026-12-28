// Starts the packed app twice with an empty save folder: plays, saves, resizes, uses full screen, quits from the settings, and checks the save is back.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{_electron}=require('playwright-core');
const exe=path.join(__dirname,'out/Sanhaeng2-win32-x64/Sanhaeng2.exe'),shots=process.env.SHOTS||os.tmpdir();
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'san2-'));let bad=0;
const ok=(name,v,d='')=>{if(!v)bad++;console.log(v?'PASS':'FAIL',name,d)};
async function start(){
 const app=await _electron.launch({executablePath:exe,env:{...process.env,SANHAENG_USER_DATA:dir}}),p=await app.firstWindow(),E=[];
 p.on('pageerror',e=>E.push(e.message));p.on('console',m=>m.type()==='error'&&E.push(m.text()));
 // Off the screen, so nobody closes it while the test runs.
 await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setPosition(-4000,-4000));
 if(path.resolve(await app.evaluate(({app})=>app.getPath('userData')))!==path.resolve(dir))throw Error('real save folder');
 await p.waitForFunction(()=>typeof mode!=='undefined'&&document.querySelector('#ui button'),null,{timeout:20000});await p.waitForTimeout(900);
 return {app,p,E}
}
const wait=(p,ms)=>p.waitForTimeout(ms);
(async()=>{
 let {app,p,E}=await start();
 ok('intro film plays',await p.evaluate(async()=>{const v=document.querySelector('#intro video');if(!v)return false;await new Promise(r=>setTimeout(r,1500));return v.videoWidth>0&&v.currentTime>.3}));
 await p.keyboard.press('Escape');await wait(p,700);
 ok('no ads and nothing locked',await p.evaluate(()=>!Ads.can()&&Pass.open()&&!Pass.shop&&typeof AdMob==='undefined'));
 ok('font',await p.evaluate(()=>document.fonts.check('16px g')));
 await p.screenshot({path:path.join(shots,'pc-home.png')});
 await p.evaluate(()=>Settings.open());await wait(p,200);await p.screenshot({path:path.join(shots,'pc-settings.png')});
 ok('settings rows',await p.locator('[data-set=full]').count()===1&&await p.locator('[data-set=quit]').count()===1);
 const full=()=>app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].isFullScreen());
 await p.click('[data-set=full]');await wait(p,900);
 ok('full screen on',await full()&&await p.getAttribute('[data-set=full]','aria-pressed')==='true');
 await p.screenshot({path:path.join(shots,'pc-full.png')});
 await p.click('[data-set=full]');await wait(p,900);ok('full screen off',!await full()&&await p.getAttribute('[data-set=full]','aria-pressed')==='false');
 await p.click('[data-set=close]');
 await p.click('#foot .gold');await wait(p,600);if(await p.evaluate(()=>mode)!=='play')await p.locator('.panel button',{hasText:'북한산'}).first().click();await wait(p,900);
 let best=0;for(let k=0;k<30;k++){const [m,i]=await p.evaluate(()=>[mode,run?.i||0]);best=Math.max(best,i);if(m!=='play'||best>=3)break;await p.keyboard.press('Space');await wait(p,900)}
 ok('climbs with the keyboard',best>=2,'ledge '+best);await p.screenshot({path:path.join(shots,'pc-play.png')});
 await p.evaluate(()=>{save.lang='en';save.coins=(save.coins||0)+7;store();screens('home')});const saved=await p.evaluate(()=>localStorage.getItem(key));
 await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(900,700));await wait(p,400);
 console.log('window now',await app.evaluate(({BrowserWindow})=>JSON.stringify(BrowserWindow.getAllWindows()[0].getBounds())));
 ok('no errors, first run',!E.length,E.join(' | '));
 await p.evaluate(()=>Settings.open());const gone=new Promise(r=>app.on('close',r));await p.click('[data-set=quit]').catch(()=>{});
 ok('quit button closes the app',await Promise.race([gone.then(()=>true),new Promise(r=>setTimeout(()=>r(false),15000))]));
 console.log('window file',fs.readFileSync(path.join(dir,'window.json'),'utf8'));
 ({app,p,E}=await start());
 ok('progress is back',await p.evaluate(()=>save.lang)==='en'&&!!saved);
 const b=await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].getBounds());ok('window size is back',b.width===900&&b.height===700,JSON.stringify(b));
 await app.evaluate(({BrowserWindow})=>BrowserWindow.getAllWindows()[0].setSize(640,480));await wait(p,500);
 ok('smallest window fits',await p.evaluate(()=>[...document.querySelectorAll('#ui button')].every(e=>{const r=e.getBoundingClientRect();return !r.width||r.left>=-1&&r.right<=innerWidth+1&&r.top>=-1&&r.bottom<=innerHeight+1})));
 await p.screenshot({path:path.join(shots,'pc-small.png')});ok('no errors, second run',!E.length,E.join(' | '));
 await app.close();fs.rmSync(dir,{recursive:true,force:true,maxRetries:20,retryDelay:200});console.log(bad?bad+' FAIL':'ALL PASS');process.exit(bad?1:0)
})().catch(e=>{console.error(e);process.exit(1)});
