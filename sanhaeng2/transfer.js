'use strict';
// Moves progress between devices as a code. gzip carries a checksum, so a cut or mistyped code is refused.
const Transfer=(()=>{
 const T=(...s)=>Relay.say(...s),mark='SANHAENG2-',limit=2e6;
 // These belong to the device, not to the player's progress.
 const local=['mix','buzz','sound','lang','introSeen'];
 const undo=()=>key+'.before';
 const inApp=()=>location.hostname==='appassets.androidplatform.net';
 let sealed=false,found=null,code='',note='';
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
 const raw=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),ch=>ch.charCodeAt(0));
 async function pipe(bytes,stream){
   const reader=new Blob([bytes]).stream().pipeThrough(stream).getReader(),parts=[];let n=0;
   for(;;){const {done,value}=await reader.read();if(done)break;n+=value.length;if(n>limit)throw Error('size');parts.push(value)}
   return new Uint8Array(await new Blob(parts).arrayBuffer())
 }
 async function encode(){
   const data=JSON.parse(JSON.stringify(save));for(const k of local)delete data[k];
   const text=JSON.stringify({v:1,at:Date.now(),save:data});
   return mark+b64(await pipe(new TextEncoder().encode(text),new CompressionStream('gzip')))
 }
 // A code can come from anyone: no markup, no prototype keys, and the same checks as a stored save.
 function clean(v,depth=0){
   if(depth>12)throw Error('depth');
   if(typeof v==='string'){if(/[<>&"]/.test(v))throw Error('text');return}
   if(v&&typeof v==='object')for(const k of Object.keys(v)){if(k==='__proto__'||/[<>&"]/.test(k))throw Error('key');clean(v[k],depth+1)}
 }
 async function decode(input){
   const s=String(input).replace(/\s+/g,''),i=s.indexOf(mark);
   if(i<0||s.length>limit)throw Error('code');
   const body=s.slice(i+mark.length).match(/^[A-Za-z0-9_-]*/)[0];
   const box=JSON.parse(new TextDecoder().decode(await pipe(raw(body),new DecompressionStream('gzip'))));
   if(box.v!==1||!box.save)throw Error('version');
   clean(box.save);checkProfile(box.save);return box
 }
 function swap(text){
   // Nothing may write the old progress back between here and the reload.
   const before=JSON.stringify(save);
   localStorage.setItem(undo(),before);localStorage.setItem(key+'.backup',before);localStorage.setItem(key,text);
   sealed=true;location.reload()
 }
 function apply(){
   const data=found.save;for(const k of local)if(save[k]!==undefined)data[k]=save[k];
   data.introSeen=true;swap(JSON.stringify(data))
 }
 const pick=(id,name,gold)=>'<button data-move="'+id+'"'+(gold?' class="gold"':'')+'>'+name+'</button>';
 const facts=(s,at)=>'<p class="moveFacts">'+T('완등','Summits','登顶')+' <b>'+(Number(s.wins)||0)+'</b> · '+T('도토리','Acorns','橡果')+' <b>'+(Number(s.nuts)||0)+'</b>'+(at?'<br>'+new Date(at).toLocaleString(save.lang):'')+'</p>';
 let root=null,page='menu';
 function draw(){
   const back=pick('back',T('돌아가기','Back','返回')),title='<h2>'+T('기록 옮기기','Move progress','转移进度')+'</h2>',say='<small role="status">'+note+'</small>';
   root.innerHTML='<section class="panel mover" role="dialog" aria-modal="true" aria-label="'+T('기록 옮기기','Move progress','转移进度')+'">'+title+({
     menu:()=>'<p>'+T('기록 코드를 만들어 새 기기에 붙여 넣으면 이어서 할 수 있어요.','Make a code here and paste it on the new device to carry on.','在此生成代码，粘贴到新设备即可继续。')+'</p>'+facts(save)+
       pick('make',T('이 기기 기록 내보내기','Export from this device','导出本机进度'),true)+pick('load',T('다른 기기 기록 가져오기','Import from another device','导入其他设备进度'))+
       (localStorage.getItem(undo())?pick('undo',T('가져오기 전 기록으로 되돌리기','Go back to the earlier progress','恢复导入前的进度')):'')+say+back,
     make:()=>'<p>'+T('이 코드를 복사해 나에게 메시지로 보내 두세요. 코드를 가진 사람은 이 기록으로 플레이할 수 있어요.','Copy this code and send it to yourself. Anyone with it can play from this progress.','复制代码并发给自己。持有代码的人都能用此进度游戏。')+'</p><textarea readonly rows="4" aria-label="code">'+code+'</textarea>'+
       pick('copy',T('코드 복사','Copy code','复制代码'),true)+(inApp()?'':pick('file',T('파일로 저장','Save as file','保存为文件')))+say+back,
     load:()=>'<p>'+T('다른 기기에서 만든 코드를 붙여 넣으세요.','Paste the code from the other device.','粘贴另一台设备生成的代码。')+'</p><textarea rows="4" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="code" placeholder="'+mark+'…"></textarea>'+
       pick('check',T('코드 확인','Check code','检查代码'),true)+(inApp()?'':'<label class="moveFile">'+T('파일에서 불러오기','Open a file','从文件读取')+'<input type="file" accept=".txt,text/plain"></label>')+say+back,
     sure:()=>'<p>'+T('이 기록으로 바꿀까요?','Switch to this progress?','切换到此进度？')+'</p>'+facts(found.save,found.at)+'<p>'+T('지금 이 기기의 기록은 따로 보관해 둬요. 원하면 되돌릴 수 있어요.','The progress on this device is kept aside, so you can go back.','本机现有进度会另行保留，可随时恢复。')+'</p>'+facts(save)+
       pick('apply',T('이 기록으로 바꾸기','Switch','切换'),true)+back,
     old:()=>'<p>'+T('가져오기 전 기록으로 되돌릴까요? 지금 기록은 대신 보관돼요.','Go back? The current progress is kept aside instead.','恢复之前的进度？当前进度会改为保留。')+'</p>'+facts(found.save)+pick('revert',T('되돌리기','Go back','恢复'),true)+back
   })[page]()+'</section>'
 }
 const go=(p,text='')=>{page=p;note=text;draw()};
 async function check(text){
   if(await Pass.reviewer(text).catch(()=>false)){if(mode==='home')screens('home');return go('menu','Review access is on. All trails are open on this device.')}
   try{found=await decode(text);go('sure')}
   catch{const old=root.querySelector('textarea')?.value||'';go('load',T('코드를 읽을 수 없어요. 처음부터 끝까지 모두 복사했는지 확인해 주세요.','This code can\'t be read. Check that all of it was copied.','无法读取代码，请确认已完整复制。'));root.querySelector('textarea').value=old}
 }
 async function copy(){
   const box=root.querySelector('textarea');let ok=false;
   try{await navigator.clipboard.writeText(code);ok=true}catch{box.focus();box.select();box.setSelectionRange(0,code.length);try{ok=document.execCommand('copy')}catch{}}
   note=ok?T('복사했어요!','Copied!','已复制！'):T('코드를 길게 눌러 직접 복사해 주세요.','Press and hold the code to copy it.','请长按代码手动复制。');
   const s=root.querySelector('[role=status]');if(s)s.textContent=note
 }
 async function act(id){
   if(id==='back'){if(page==='menu')return false;go('menu');return true}
   if(id==='make'){
     try{code=await encode();go('make')}catch{go('menu',T('이 기기에서는 코드를 만들 수 없어요. 브라우저를 업데이트해 주세요.','This device can\'t make a code. Please update the browser.','此设备无法生成代码，请更新浏览器。'))}
   }
   if(id==='load')go('load');
   if(id==='copy')await copy();
   if(id==='file'){const a=document.createElement('a');a.download='sanhaeng2-save.txt';a.href=URL.createObjectURL(new Blob([code],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
   if(id==='check')await check(root.querySelector('textarea').value);
   if(id==='apply')try{apply()}catch{sealed=false;go('menu',T('저장 공간이 부족해 바꾸지 못했어요.','Not enough storage to switch.','存储空间不足，未能切换。'))}
   if(id==='undo')try{const s=JSON.parse(localStorage.getItem(undo()));checkProfile(s);found={save:s};go('old')}catch{go('menu',T('보관된 기록을 읽을 수 없어요.','The kept progress can\'t be read.','无法读取保留的进度。'))}
   if(id==='revert')swap(JSON.stringify(found.save));
   return true
 }
 function open(el){root=el;found=null;go('menu')}
 const file=async f=>{if(f&&f.size<limit)await check(await f.text())};
 return {open,act,file,encode,decode,get sealed(){return sealed}}
})();
