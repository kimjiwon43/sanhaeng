'use strict';
// Windows shell for the game. It serves app/game over app://game, so progress keeps one fixed origin between runs.
// SANHAENG_USER_DATA moves the save folder; only the test uses it.
const fs=require('node:fs'),path=require('node:path');
const {app,BrowserWindow,Menu,ipcMain,protocol,screen,session}=require('electron');
const GAME=path.join(__dirname,'game'),HOME='app://game/index.html';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.woff2':'font/woff2','.mp4':'video/mp4','.txt':'text/plain; charset=utf-8'};

app.setName('Sanhaeng2');
if(process.env.SANHAENG_USER_DATA)app.setPath('userData',process.env.SANHAENG_USER_DATA);
if(!app.requestSingleInstanceLock()){app.quit();process.exit(0)}
protocol.registerSchemesAsPrivileged([{scheme:'app',privileges:{standard:true,secure:true,supportFetchAPI:true,stream:true}}]);

async function serve(request){
 const url=new URL(request.url),name=path.basename(decodeURIComponent(url.pathname))||'index.html';
 if(url.host!=='game')return new Response('',{status:404});
 try{
   const body=await fs.promises.readFile(path.join(GAME,name)),type=MIME[path.extname(name)]||'application/octet-stream';
   // The intro film is read in ranges.
   const m=/^bytes=(\d+)-(\d*)$/.exec(request.headers.get('range')||'');
   if(!m)return new Response(body,{headers:{'content-type':type,'accept-ranges':'bytes','content-length':String(body.length)}});
   const from=+m[1],to=Math.min(body.length-1,m[2]?+m[2]:body.length-1);
   if(from>to)return new Response('',{status:416,headers:{'content-range':'bytes */'+body.length}});
   return new Response(body.subarray(from,to+1),{status:206,headers:{'content-type':type,'accept-ranges':'bytes','content-range':`bytes ${from}-${to}/${body.length}`,'content-length':String(to-from+1)}})
 }catch{return new Response('',{status:404})}
}

const stateFile=()=>path.join(app.getPath('userData'),'window.json');
function lastWindow(){
 const base={width:1280,height:800};
 try{
   const s=JSON.parse(fs.readFileSync(stateFile(),'utf8'));
   if(!(s.width>=640&&s.height>=480))return base;
   const seen=screen.getAllDisplays().some(({workArea:w})=>Math.min(s.x+s.width,w.x+w.width)-Math.max(s.x,w.x)>=100&&s.y>=w.y-8&&s.y<w.y+w.height-60);
   return {width:s.width,height:s.height,...(seen?{x:s.x,y:s.y}:{}),maximized:s.maximized===true,full:s.full===true}
 }catch{return base}
}
function open(){
 const {maximized,full,...bounds}=lastWindow();
 const win=new BrowserWindow({...bounds,minWidth:640,minHeight:480,title:'산행 2',backgroundColor:'#102e3b',show:false,autoHideMenuBar:true,
   webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,spellcheck:false,devTools:!app.isPackaged}});
 if(maximized)win.maximize();
 if(full)win.setFullScreen(true);
 win.once('ready-to-show',()=>win.show());
 win.webContents.on('before-input-event',(e,k)=>{
   if(k.type==='keyDown'&&!k.isAutoRepeat&&(k.key==='F11'||k.key==='Enter'&&k.alt)){e.preventDefault();win.setFullScreen(!win.isFullScreen())}
 });
 for(const [event,on] of [['enter-full-screen',true],['leave-full-screen',false]])win.on(event,()=>win.webContents.send('full',on));
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('app://game/'))e.preventDefault()});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 let again=false;
 win.webContents.on('render-process-gone',(_,d)=>{if(d.reason!=='clean-exit'&&!again){again=true;win.reload()}});
 win.on('close',()=>{
   try{fs.writeFileSync(stateFile(),JSON.stringify({...win.getNormalBounds(),maximized:win.isMaximized(),full:win.isFullScreen()}))}catch{}
   session.defaultSession.flushStorageData()
 });
 win.loadURL(HOME);return win
}
app.whenReady().then(()=>{
 Menu.setApplicationMenu(null);protocol.handle('app',serve);
 const win=open();
 ipcMain.on('full',()=>win.setFullScreen(!win.isFullScreen()));
 ipcMain.on('quit',()=>win.close());
 app.on('second-instance',()=>{if(win.isMinimized())win.restore();win.focus()})
});
app.on('window-all-closed',()=>app.quit());
