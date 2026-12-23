'use strict';
// Standard hikes only. Daily, night, sky and pre-42 saves retain their layouts.
const Lookouts=(()=>{
 const {say}=Relay;
 const profiles=[
  // Horizontal runs, movement rhythm and fragile ledges for each mountain.
  [[-97,-23,63,112,32,-64], [2,5], [4]],
  [[-110,78,-54,112,-99,6,93,-24], [0,2,5], [3,6]],
  [[-35,-105,-42,48,107,34], [1,4], [0]],
  [[-110,-44,39,108,45,-49,72], [2,6], [4]],
  [[113,-72,26,-110,84,-10], [1,4], [0]]
 ];
 const names=[
  ['성문','Watch gate','城门'],['빙정','Ice spire','冰晶'],['동백','Camellia','山茶'],
  ['숲 등불','Woodland lamp','林灯'],['초승달','Crescent','新月']
 ];
 const colors=['#ffaf67','#82efff','#ff8390','#acf178','#d9adff'];
 const shapes=[
  ['...22...','..2222..','12222221','.333333.','.31..13.','.31..13.','11111111'],
  ['...2....','..232...','1.232.2.','21232132','21232132','.122232.','..1222..'],
  ['.22..22.','22322322','23233232','.234432.','.223322.','11.22.11','.111111.'],
  ['...33...','..1111..','.122221.','.123321.','.124421.','.122221.','..1111..'],
  ['..222...','.232....','232....4','232.....','233...2.','.23332..','..222...']
 ];
 function build(a,b,i){
   if(!a.scenic||i<4||i>=topStep(a)||i===12||i===24||rest(i,a))return;
   const k=course(a),[xs,moving,cracks]=profiles[k];
   const ridge=Ridge.active(a,i-1);
   const phase=(a.layoutSeed%xs.length)+(a.route==='cliff'?3:0);
   // Rotate the pattern at each biome boundary, including the last 18 ledges.
   const chapter=ridge?3:i>=25?2+stage(i,a):i>=13?1:0;
   const j=(i+phase+chapter*2+Math.floor(i/9))%xs.length;
   const sign=(a.layoutSeed&256)?1:-1;
   const x=sign*xs[j]+Math.round(b.x*.12);
   // Forest climbs in terraces. Cliff alternates between opposing walls.
   b.x=clamp(i>12&&i<24&&a.route==='cliff'?(i%2?1:-1)*sign*(65+Math.round(Math.abs(x)*.41)):x,-115,115);
   if(b.fork)b.fork=b.x>0?-112:112;
   if(b.bridge)b.x=clamp(b.x,-93,93);
   if(ridge){
     if(!Ridge.gate(a,i-1)&&!b.bridge&&!b.fork)b.moving=moving.includes(j);
     return
   }
   if(!b.bridge&&!b.fork){
     b.moving=i>4&&moving.includes(j)&&!lift(i-1);
     b.crack=i>5&&cracks.includes(j)&&!lift(i)&&!groveStep(a,i)&&![8,9,14,17,19,22,31,34,39,43].includes(fold(i,a));
   }
   const index=[k===1?7:4,a.route==='cliff'?16:15,28].indexOf(i);
   if(index<0)return;
   b.moving=b.crack=false;
   b.x=b.x<0?-83:83;
   b.lookout={index,x:b.x<0?108:-108};
 }
 function groveStep(a,i){return a.halla&&[7,11,16,23,30,36].includes(fold(i,a))}
 const count=()=>Array.from({length:15},(_,i)=>!!(save.views&(1<<i))).filter(Boolean).length;
 const radius=()=>24+(run.power==='boots'?6:0);
 function hint(){
   const site=run.levels[run.i+1]?.lookout;
   if(!site)return '';
   const dir=site.x<0?'◀':'▶';
   return dir+' '+say(...names[course(run)])+' · '+say('빛나는 섬 탭 / F','Tap glowing isle / F','点击发光岛 / F')
 }
 function visit(a,b,end){
   const site=b.lookout;
   if(!site||Math.abs(end-site.x)>radius())return '';
   const k=course(a),bit=1<<(k*3+site.index),fresh=!(save.views&bit);
   Object.assign(b,{x:site.x,w:radius()*2,star:0,lookout:null,visited:true});
   save.views=(save.views||0)|bit;
   // Two stepping stones merge back into the original trail. Retain every
   // mountain-specific target and never relocate a rescue, bridge or fork.
   for(let step=1;step<=2;step++){
     const next=a.levels[a.i+1+step];
     if(!next||next.bridge||next.fork||rescueAt(a.i+1+step))continue;
     next.x=Math.sign(site.x)*(step===1?42:-37);
     next.scenicPath=true;
   }
   a.views=(a.views||0)+1;
   a.score+=250;
   if(fresh)a.nuts+=5;
   if(a.views===3)a.rope++;
   ping(81,.24);ping(88,.32,.05,.1);
   return say(...names[k])+' '+(site.index+1)+' · '+(a.views===3?say('안전줄 +1','Rope +1','安全绳 +1'):fresh?'◆ '+count()+'/15':'+250')
 }
 function motion(a,i,t){
   const k=course(a),u=t*(i>=Ridge.base(a)?1.12:1);
   switch(k){
     case 0:return 27*Math.sin(u*2+i);
     case 1:return 30*Math.tanh(1.7*Math.sin(u*1.5+i));
     case 2:return 20*Math.sin(u*1.5+i)+8*Math.sin(u*3+i);
     case 3:return 31*Math.sin(u*1.27+i);
     default:return 28*Math.cos(u*1.9+i)
   }
 }
 function summitSky(a){
   const fade=clamp((a.cam-Ridge.base(a)+2)/6,0,1);
   if(!a.scenic||!fade)return;
   const k=course(a);
   c.save();c.globalAlpha=fade;
   const sky=c.createLinearGradient(0,0,0,H*.86);
   sky.addColorStop(0,['#4b254bcc','#133d7dde','#793f74cc','#124048cd','#281853db'][k]);
   sky.addColorStop(.64,colors[k]+'33');sky.addColorStop(1,'#14163600');
   c.fillStyle=sky;c.fillRect(-W/2,0,W,H);
   const mx=-W*.31,my=H*.22;
   for(let j=-15;j<=15;j++){
     const r=Math.round(Math.sqrt(235-j*j))*2;
     box(mx-r,my+j*2,r*2,2,j<1?'#fff8cd':'#ffd297')
   }
   for(let n=0;n<38;n++){
     const u=(n*139%W)-W/2,v=(n*47)%(H*.43);
     const d=1+Math.round(Math.sin(n+now*2));
     box(u-d,v,2*d+1,1,cream);box(u,v-d,1,2*d+1,cream)
   }
   for(let n=0;n<5;n++){
     const x=(now*8+n*197)%(W+130)-W/2-100;
     const y=H*.19+n*14;
     box(x,y,89,4,'#ffead382');box(x+14,y-5,46,5,'#ffead382')
   }
   c.restore()
 }
 function draw(a,b,y){
   const {x,index}=b.lookout,k=course(a),color=colors[k];
   const got=save.views&(1<<(k*3+index));
   const v=Math.round(y-42+Math.sin(now*3)*3);
   for(let j=3;j>0;j--){
     const r=19+j*5+Math.round(Math.sin(now*3)*2);
     box(x-r,v-r,r*2,r*2,color+'23')
   }
   c.save();c.translate(x,v);
   const pal=['',ink,color,cream,'#ffce40'];
   const sprite=shapes[k];
   for(let j=0;j<sprite.length;j++)for(let i=0;i<8;i++){
     const pixel=sprite[j][i];
     if(pixel==='.')continue;
     box(i*4-18,j*4-17,8,8,ink)
   }
   for(let j=0;j<sprite.length;j++)for(let i=0;i<8;i++){
     const pixel=sprite[j][i];
     if(pixel!=='.')box(i*4-16,j*4-15,4,4,pal[pixel])
   }
   for(let i=0;i<3;i++){
     const u=(now*.56+i/3)%1;
     box((i%2?1:-1)*(21+Math.sin(i+u*6)*5),24-u*48,3,3,cream)
   }
   c.restore();
   rock(x,y,radius()*2,1,b);
   box(x-radius(),y-5,radius()*2,6,ink);
   box(x-radius()+2,y-4,radius()*2-4,4,color);
   for(let n=0;n<3;n++)box(x-10+n*8,y+7,5,5,n===index?cream:ink);
   if(got)text('✓',x+22,v-9,14,cream)
 }
 const title=()=>say('전망대 수첩','Lookout journal','观景手册')+' · '+count()+'/15';
 function page(){
   const rows=names.map((name,k)=>'<div class="viewRow"><b>'+Locale.tr(badges[k][0])+' · '+say(...name)+'</b><span style="color:'+colors[k]+'">'+[0,1,2].map(j=>(save.views&(1<<(3*k+j)))?'◆':'◇').join(' ')+'</span></div>');
   return panel(title(),say('일반 산행에서 빛나는 섬에 착지하세요. 한 번에 세 곳을 들르면 안전줄 +1.','Land on glowing islands in regular hikes. Visit all three in one hike for a rope.','在普通登山中落到发光岛上。一次到访三处可获安全绳。'),
     ...rows,'<small>'+say('첫 섬 4구간 (설악 7) · 솔숲 15 / 암벽 16 · 마지막 28','Step 4 (Seorak 7) · Forest 15 / Cliff 16 · Last 28','第4段（雪岳7）· 森林15 / 岩壁16 · 最后28')+'</small>',
     count()===15?btn(say('별똥별 궤적','Meteor trail','流星轨迹')+' '+(save.meteor===false?'OFF':'ON'),'meteor',true):'<small>'+say('15곳 발견 시 별똥별 궤적 해금','Find 15 to unlock the meteor trail','集齐15处解锁流星轨迹')+'</small>',btn('산행 여권','book'))
 }
 function guide(a){
   if(!a.scenic)return '';
   const k=course(a),base=Ridge.base(a),end=topStep(a);
   const stops=[0,12,24],camps=[];for(let i=42;rest(i,a);i+=18)camps.push(i);stops.push(...camps,...(a.ridge?[base]:[]),end);
   const labels=[badges[k][0],say('갈림길','Fork','岔路'),say('장비 선택','Gear','装备'),...camps.map(()=>say('쉼터','Rest','休息')),...(a.ridge?[Ridge.titles[k]]:[]),say('정상','Summit','山顶')];
   const rows=stops.map((i,j)=>'<li class="'+(a.i>=i?'past':a.i>=stops[j-1]?'next':'')+'"><span>'+labels[j]+'</span><b>'+i+'</b></li>').reverse().join('');
   return '<aside class="hikeGuide"><strong>'+say('산행 경로','Trail','路线')+'　'+a.i+'/'+end+'</strong><ol>'+rows+'</ol><div>'+say('전망대','Lookouts','观景台')+'　'+(a.views||0)+'/3</div></aside>'
 }
 function trail(t){
   if((save.views&32767)!==32767||save.meteor===false)return;
   for(let j=1;j<=9;j++){
     if(t<=j*.028)break;
     const [x,y]=airPosition(t-j*.028);
     const size=7-(j>>1);
     box(x-size/2,y-20,size,size,j<4?cream:colors[course(run)])
   }
 }
 return {guide,motion,summitSky,build,visit,draw,hint,radius,title,page,trail}
})();
