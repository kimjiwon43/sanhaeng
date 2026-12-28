'use strict';
// Walking along the ledge, and the two reasons to do it: a jump only reaches so far,
// and some ledges are not safe to stand still on. Pads, arrow keys and a second finger all steer.
const Walk=(()=>{
 const T=(...s)=>Relay.say(...s);
 const feel={speed:138,reach:[84,78,73,69,66,62,58],first:98,edge:14,near:.45,push:60,
  cone:[2.1,1.95,1.8,1.65,1.55,1.45,1.35],lead:.64,hit:21,     // seconds per pinecone, share of it spent warning
  slide:[34,40,46,52,58,66,74],grace:.4};
 const level=()=>Hazard.level();
 let held=new Map(),moved=-9,step=0,went=null;
 const dir=()=>[...held.values()].at(-1)||0;
 const active=()=>mode==='play'&&!!run?.walk;
 const half=()=>run.levels[run.i].w/2;
 // How far this jump carries. Always enough to reach the ledge from the edge of this one.
 function reach(end){
   const a=run,cur=a.levels[a.i],b=a.levels[a.i+1];if(!b||!a.plan||grip()||lift())return Infinity;
   if(a.first&&a.i<7&&!Tutorial.far())return Infinity;
   if(b.hz==='swing'&&b.rock)return Infinity; // leading the swing between two rocks is enough to ask
   const spots=[b.x,b.fork,b.lookout?.x].filter(v=>v!=null),to=spots.sort((p,q)=>Math.abs(p-end)-Math.abs(q-end))[0];
   const side=to===b.x?(rescueAt(a.i+1)?.offset||b.star*(b.w/2-11)||(b.bridge?bell(b):0)):0,walk=half()-feel.edge,
     // From the edge the near part of the ledge is always in range, and a star or friend always is.
     far=Math.max(Math.abs(to-cur.x)-walk-landingWidth(b)*feel.near,side?Math.abs(to+side-cur.x)-walk+6:0);
   return Math.max(a.first?feel.first:feel.reach[level()],far)
 }
 // Is ledge i so far from the one before it that the hiker has to walk to the edge first?
 const far=(a,i)=>Math.abs(a.levels[i].x-a.levels[i-1].x)>feel.reach[level()]+a.levels[i].w*.3;
 const short=(end,x=feet())=>{const r=reach(end);return clamp(end,x-r,x+r)};
 // Which way to walk before the next ledge comes within reach; 0 when a jump will do.
 function need(){
   const b=run.levels[run.i+1];if(!b||fly||!run.walk)return 0;
   const end=arrival(),d=end-short(end);return Math.abs(d)>landingWidth(b)*.8?Math.sign(d):0
 }
 // Returns why the hiker fell, if standing here went wrong.
 function tick(dt){
   const a=run;if(!a.walk||fly)return '';
   const b=a.levels[a.i],lim=b.w/2-5,k=dir();let o=a.offset||0;
   if(k){o+=k*feel.speed*dt;moved=clock;went={a,i:a.i,k};face=k;step+=dt;if(step>.17){step=0;ping(55+Math.random()*3,.05,.012)}}
   if(b.hz==='slip'&&clock-a.land>feel.grace){
     o+=lean(a)*feel.slide[level()]*dt;if(o*lean(a)>lim+5){a.offset=0;return 'slip'} // only downhill: a slow frame must not carry a careful walker over the top edge
     o=k&&k!==lean(a)?clamp(o,-lim,lim):o
   }else o=clamp(o,-lim,lim);
   a.offset=o;
   if(b.hz==='drop'){
     const t=a.cone,long=feel.cone[level()];
     if(!t||t.i!==a.i)a.cone={i:a.i,x:o,t:0,hit:false};
     else{
       t.t+=dt;
       if(!t.hit&&t.t>=long*.8){t.hit=true;ping(48,.12,.05);if(Math.abs(o-t.x)<feel.hit)return 'cone'}
       if(t.t>=long)a.cone={i:a.i,x:o,t:0,hit:false}
     }
   }
   return ''
 }
 // A slippery ledge always leans away from where the hiker wants to go.
 const lean=a=>a.levels[a.i+1]?.x>a.levels[a.i].x?-1:1;
 // The way last walked on this ledge.
 const side=()=>went?.a===run&&went.i===run.i?went.k:0;
 const strolling=()=>dir()&&!fly||clock-moved<.05;
 function pose(){
   const a=run,b=a.levels[a.i],lim=b.w/2-5,o=a.offset||0;
   if(b.hz==='drop'&&a.cone&&!a.cone.hit&&Math.abs(o-a.cone.x)<feel.hit+4&&a.cone.t>.25)return dir()?'walk':'scared';
   if(b.hz==='slip'&&clock-a.land>feel.grace)return 'slip';
   if(dir())return Math.abs(o)>=lim-1?'edge':'walk';
   return Math.abs(o)>=lim-4&&a.i&&clock-a.land>.5?'edge':''
 }
 // Under the hiker: pinecone shadow, ice and tilt marks.
 function ground(a,b,i,x,y){
   if(b.hz==='slip'&&i>=a.i){
     const w=b.w,s=i===a.i?lean(a):a.levels[i+1]?.x>b.x?-1:1;
     box(x-w/2,y-5,w,9,ink);box(x-w/2+2,y-4,w-4,6,'#8edcff');box(x-w/2+4,y-4,w-8,2,'#f2fdff');
     for(let j=0;j<3;j++){const u=x+s*(((now*26+j*w/3)%w)-w/2);if(Math.abs(u-x)<w/2-7){box(u-3,y-1,7,2,'#2f7fb0');box(u+s*2,y-3,2,6,'#2f7fb0')}}
   }
   if(b.hz==='drop'&&i===a.i+1&&!fly)for(let j=0;j<3;j++)box(x-24+j*22,y+15+j%2*4,5,6,'#8a5530');
   if(b.hz==='drop'&&i===a.i&&a.cone?.i===i&&!fly){
     const t=a.cone,long=feel.cone[level()],u=t.t/(long*.8),cx=x+t.x;
     falling(cx,y,Math.min(1,u),Math.max(0,(t.t-long*.8)/(long*.2)))
   }
 }
 // Shadow first, then the cone itself; after the hit it bounces off the ledge.
 function falling(x,y,u,v){
   if(!v){
     const r=8+13*u;box(x-r,y-3,2*r,6,'#2a1020b0');box(x-r+2,y-2,2*r-4,3,u>.6&&Math.floor(now*12)%2?'#ffd257':'#ff5a45');
     if(u>.45)cone(x,y-22-430*(1-((u-.45)/.55)**2))
   }else cone(x+46*v,y-14-240*v*(1-v)+30*v*v)
 }
 function cone(x,y){
   for(const [dy,w,col] of [[-13,8,'#6b3b22'],[-8,16,'#a8683a'],[-3,20,'#8a5030'],[2,18,'#a8683a'],[7,10,'#8a5030']]){box(x-w/2-2,y+dy-1,w+4,7,ink);box(x-w/2,y+dy,w,5,col);box(x-w/2+2,y+dy,4,2,'#e0a566')}
   box(x-1,y-18,3,6,'#5f8c3a')
 }
 // Reach marks on the next row, only while they matter.
 function marks(x,y){
   const a=run,b=a.levels[a.i+1];if(!a.walk||!b||fly)return;
   const end=arrival(),r=reach(end),n=Hazard.blind()?0:need();if(r===Infinity)return;
   if(n){
     const p=(now*2.2)%1,u=x+n*(30+p*9);
     for(let j=0;j<5;j++)box(u+n*j*2.5,y-26-8+j*2,3,17-j*4,ink);for(let j=0;j<4;j++)box(u+n*j*2.5,y-24-6+j*2,2,12-j*4,'#ffe06d');
   }
   if(aim||n)for(const d of [-1,1]){
     const u=clamp(x+d*r,-W/2+6,W/2-6);if(Math.abs(x+d*r)>W/2)continue;
     box(u-3,y-140,6,30,ink);box(u-1,y-138,2,26,'#bfe9ff');box(u-(d>0?9:0),y-138,9,3,'#bfe9ff')
   }
 }
 // ---- input
 function set(id,k){if(k)held.set(id,k);else held.delete(id)}
 const clear=()=>{held.clear();for(const b of document.querySelectorAll?.('#pads button')||[])b.classList.remove('on')};
 let pads=null,shown='';
 function init(){
   if(!document.body?.append)return;
   pads=document.createElement('div');pads.id='pads';pads.hidden=true;
   for(const k of [-1,1]){
     const b=document.createElement('button');b.dataset.walk=k;b.innerHTML='<svg viewBox="0 0 9 9" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="'+(k<0?'M5 1h2v7h-2v-1h-1v-1h-1v-1h-1v-1h1v-1h1v-1h1z':'M2 1h2v1h1v1h1v1h1v1h-1v1h-1v1h-1v1h-2z')+'"/></svg>';
     b.onpointerdown=e=>{e.preventDefault();unlock();try{b.setPointerCapture(e.pointerId)}catch{}set('p'+e.pointerId,k);b.classList.add('on');Settings.buzz(6)};
     b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{set('p'+e.pointerId,0);b.classList.remove('on')};
     b.oncontextmenu=e=>e.preventDefault();
     pads.append(b)
   }
   document.body.append(pads);
   addEventListener('keyup',e=>{const k=key(e);if(k)set('k'+k,0)});addEventListener('blur',clear)
 }
 const key=e=>e.key==='ArrowLeft'?-1:e.key==='ArrowRight'?1:0;
 const press=e=>{const k=key(e);if(!k||e.shiftKey)return false;e.preventDefault();set('k'+k,k);return true};
 function show(){
   const on=active()||Traverse.walking?.(),id=on+save.lang;
   if(id===shown||!pads)return;shown=id;pads.hidden=!on;if(!on)clear();
   [T('왼쪽으로 걷기','Walk left','向左走'),T('오른쪽으로 걷기','Walk right','向右走')].forEach((s,i)=>pads.children[i].setAttribute('aria-label',s))
 }
 return {feel,far,side,init,dir,active,reach,short,need,tick,lean,strolling,pose,ground,falling,marks,press,show,clear,set}
})();
