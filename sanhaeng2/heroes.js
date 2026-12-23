'use strict';
// Four hikers to choose from. Looks only: every hiker jumps, lands and wears outfits the same way.
const Heroes=(()=>{
 const T=(...s)=>Relay.say(...s);
 const face=['     KKK    KKK', '    KoooK  KoooK', '    KoPPK  KoPOK', '    KOPPKKKKOPOK', '    KOPOooooooOKK', '   KOOooooooooooKK', '  KOOOOOOOOOOOOOooK', '  KOOOOOOOOOOOOOOoK', ' KOOOOOOOOOOOOOOOOK', ' KOOObOOOOOOCCCCOOK', 'KOOObOOOOOOCCCCCCOK', 'KOObOOOOOOOCCKKCCCK', 'KOOOOOOOOOOCCKKCCCK', 'KOOOCPPOOOCCCKKCCKKK', 'KbOCCPPCCCCCWWWWWWWK', ' KbCCCCCWWWWWWWWWWK', '  KbCCCWWWWWWWWKWWK', '   KBbCCCCWWWWWKKK', '     KKBBBBBKKK', '       KKKKK'];
 const striped=face.map((r,j)=>j>=4&&j<=8?[...r].map((ch,i)=>'Oo'.includes(ch)&&(i===9||i===10)?'D':ch).join(''):j>=9&&j<=11?r.replace('Ob','DD'):r);
 const tufted=face.map((r,j)=>j===0?'     K      K':j===1?'    KbK    KbK':r);
 const plain=rows=>rows.map(r=>r.replace(/W/g,'o').replace(/C/g,'O'));
 const bands=rows=>plain(rows).map((r,j)=>[...r].map((ch,i)=>'Ob'.includes(ch)&&(j+i*2)%7<2?'D':ch).join(''));
 // `head`, `tail` and `colors` replace the parts of the original hiker, which stays first and default.
 const list=[
  {id:'maple',name:['단풍이','Maple','枫枫'],line:['가을 단풍빛 털','Autumn-red fur','秋枫色的毛']},
  {id:'chestnut',name:['밤톨이','Chestnut','栗栗'],line:['포근한 밤색 털','Warm chestnut fur','温暖的栗色毛'],head:face,tail:plain,
   colors:{D:'#4b2418',B:'#6f3a1f',b:'#91522b',O:'#b9733c',o:'#d8985a',C:'#f3d3a0',W:'#fff3da',P:'#f0a08a'}},
  {id:'stripe',name:['줄콩이','Stripe','条条'],line:['등과 꼬리에 줄무늬','Stripes, head to tail','满身小条纹'],head:striped,tail:bands,
   colors:{D:'#4a2c1c',B:'#8a5a2c',b:'#ad7a3e',O:'#cf9c55',o:'#e6bd78',C:'#f8e2b4',W:'#fffaea',P:'#eda78f'}},
  {id:'ink',name:['먹물이','Inky','墨墨'],line:['귀 끝이 뾰족한 청설모','Tufted ears, inky fur','尖耳朵的黑松鼠'],head:tufted,tail:plain,
   colors:{D:'#2a2430',B:'#3d3440',b:'#544750',O:'#6e5d62',o:'#8c787a',C:'#efe6da',W:'#ffffff',P:'#d99a94'}}
 ];
 const byId=Object.fromEntries(list.map(h=>[h.id,h]));
 const current=()=>byId[save.hero]||list[0];
 let cheer=-9;
 // The bubble over the title hiker follows the canvas scene at every screen size.
 const bubble=()=>'<button id="heroBubble" data-id="hero" aria-label="'+T('캐릭터 고르기','Choose your hiker','选择角色')+'"><span>'+T('캐릭터 고르기','Choose hiker','选择角色')+'</span></button>';
 function place(x,top,bottom){
   const b=document.getElementById('heroBubble');if(!b)return;
   // On short phones the buttons climb over the hiker's boots; the touch area stops above them.
   const foot=document.querySelector('#foot .launchRow');if(foot)bottom=Math.max(top+44,Math.min(bottom,foot.getBoundingClientRect().top-6));
   const at=[Math.round(x),Math.round(top),Math.round(bottom-top)].join();
   if(b.dataset.at===at)return;b.dataset.at=at;
   b.style.left=Math.round(x)+'px';b.style.top=Math.round(top)+'px';b.style.height=Math.round(bottom-top)+'px'
 }
 function show(){
   const me=current();
   ui.innerHTML='<section class="panel heroes"><h2>'+T('누구와 오를까요?','Who will climb?','和谁一起登山？')+'</h2><div class="heroGrid">'+
     list.map(h=>'<button data-id="hero-'+h.id+'" aria-pressed="'+(h===me)+'"><canvas width="120" height="104" data-hero="'+h.id+'"></canvas><b>'+T(...h.name)+'</b><small>'+T(...h.line)+'</small></button>').join('')+
     '</div><small>'+T('모습만 달라요. 실력과 의상은 모두 같아요.','Looks only. Skills and outfits are the same.','只有外观不同，能力和服装都一样。')+'</small>'+btn(T('이 친구로 할래요','Climb together','就选它'),'home',true)+'</section>';
   paint()
 }
 function paint(){
   if(mode!=='hero')return;
   for(const el of ui.querySelectorAll('[data-hero]')){
     const g=el.getContext('2d'),h=byId[el.dataset.hero],on=h===current();
     g.clearRect(0,0,120,104);TrailSquirrel.draw(g,67,101,76,on&&now-cheer<1.2?'cheer':'idle',now,Outfit.load(),{hero:h})
   }
   requestAnimationFrame(paint)
 }
 function act(id){
   if(id==='hero'){screens('hero');return}
   const h=byId[id.slice(5)];if(!h)return;
   save.hero=h.id;store();cheer=now;Settings.buzz(12);
   for(const b of ui.querySelectorAll('.heroGrid button'))b.setAttribute('aria-pressed',b.dataset.id===id);
   [76,81,88].forEach((n,i)=>ping(n,.2,.05,.06*i))
 }
 return {list,current,bubble,place,show,act}
})();
