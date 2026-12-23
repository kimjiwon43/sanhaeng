'use strict';
// Feedback for the five ranges. Purely visual and audible: rules live in RangeEngine.
const RangeFx=(()=>{
 const feel={squash:.2,stretch:.15,dip:7,shake:7,popup:.95,title:2.1,limit:170};
 const dust=[['#ffffff','#d4ecff','#9cc7ee'],['#b9e86a','#5fae4e','#c98546'],['#f2dcb0','#b79b88','#7c6a72'],['#ffb52e','#ff7a35','#d8382c'],['#fbe4ff','#c79bff','#9ff4ff']];
 const calm=()=>!!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 let bits=[],pops=[],rings=[],at=-9,hurt=-9,titleAt=-9,title='',sub='',noise;
 const add=(list,item)=>{list.push(item);if(list.length>feel.limit)list.splice(0,list.length-feel.limit)};
 function burst(x,y,n,colors,speed=90,up=60,size=6,life=.55){
   if(calm())n=Math.ceil(n/3);
   for(let i=0;i<n;i++){
     const a=Math.random()*6.28,v=speed*(.35+Math.random()*.65);
     add(bits,{x,y0:-y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.55-up*Math.random(),s:size*(.5+Math.random()*.6),c:colors[i%colors.length],t:now,life:life*(.6+Math.random()*.5)})
   }
 }
 const pop=(s,x,y,color,size=17,kind='')=>{if(kind)pops=pops.filter(p=>p.kind!==kind);add(pops,{s,x,y0:-y,color,size,kind,t:now})};
 const ring=(x,y,color,r=46)=>add(rings,{x,y0:-y,color,r,t:now});
 // World space: y is negative upward, one ledge is 143. world(shift) receives
 // the screen height of the trailhead.
 function launch(k,x,y){burst(x,y,8,dust[k],60,26,6,.4);air(620,1500,.17,.05)}
 function land(k,x,y,o){
   at=now;
   burst(x,y,o.precise?16:9,dust[k],o.precise?120:80,50);
   thud(k,o.precise);Settings.buzz(o.star||o.friend?[14,40,22]:o.precise?16:7);
   if(o.precise){ring(x,y,o.streak>=5?'#ffdc4a':'#8fffcb',o.streak>=5?64:44);pop(o.label+(o.streak>1?' ×'+o.streak:''),x,y-74,o.streak>=5?'#ffdc4a':'#a9ffd6',o.streak>=5?21:17,'precise')}
   if(o.star){burst(x,y-20,18,['#fff6b0','#ffdc3f','#ff9d2e'],150,110,7,.8);ring(x,y-14,'#ffdc3f',70)}
   if(o.friend)for(let i=0;i<7;i++)add(bits,{x:x+(i-3)*7,y0:20-y,vx:(i-3)*13,vy:-90-20*(i%3),s:13,c:'#ff8fa0',heart:true,t:now,life:.95});
   if(o.ring)burst(x,y-30,14,['#91ffba','#ffffff','#ffdf55'],150,80,6,.7)
 }
 function fall(x,y){Settings.buzz([45,35,70]);hurt=now;burst(x,y,12,['#ff8a66','#ffd1a0','#ffffff'],130,80,6,.5);air(900,160,.42,.09)}
 function heading(a,b){title=a;sub=b;titleAt=now}
 function reset(){bits=[];pops=[];rings=[];at=hurt=titleAt=-9}
 // Landing squash settles back like a spring.
 function pose(u,flight){
   if(flight){const s=feel.stretch*Math.max(0,1-u*2.4);return [1-s*.7,1+s]}
   const d=now-at;if(d>.3)return [1,1];
   const s=feel.squash*Math.exp(-d*13)*Math.cos(d*24);return [1+s*.8,1-s]
 }
 const dip=()=>{const d=now-at;return d>.45?0:feel.dip*Math.exp(-d*9)*Math.cos(d*19)};
 function shake(){
   const d=now-hurt;if(d>.3||calm())return [0,0];
   const s=feel.shake*(1-d/.3);return [Math.sin(d*92)*s,Math.cos(d*71)*s*.6]
 }
 const landing=()=>clamp((now-at)/.24,0,1);
 function world(shift){
   for(const r of rings){
     const u=(now-r.t)/.42;if(u>=1)continue;
     const q=r.r*(1-(1-u)**3),n=20;
     for(let i=0;i<n;i++){const a=i*Math.PI*2/n;box(r.x+Math.cos(a)*q-2,shift-r.y0-2+Math.sin(a)*q*.34,Math.ceil(5*(1-u)),Math.ceil(5*(1-u)),r.color)}
   }
   for(const b of bits){
     const d=now-b.t,u=d/b.life;if(u>=1)continue;
     const x=b.x+b.vx*d,y=shift-b.y0+b.vy*d+(b.heart?0:190*d*d),s=b.s*(1-u*.8);
     if(b.heart)text('♥',x,y,b.s*(1-u*.3),b.c,3);else box(x-s/2,y-s/2,s,s,b.c)
   }
   for(const p of pops){
     const u=(now-p.t)/feel.popup;if(u>=1)continue;
     const grow=u<.14?.6+u*3.6:u<.24?1.1-(u-.14):1;
     c.globalAlpha=u>.72?(1-u)/.28:1;
     text(p.s,p.x,shift-p.y0-34*(1-(1-u)**2),Math.round(p.size*grow),p.color,5);c.globalAlpha=1
   }
   bits=bits.filter(b=>now-b.t<b.life);pops=pops.filter(p=>now-p.t<feel.popup);rings=rings.filter(r=>now-r.t<.42)
 }
 function overlay(){
   const d=now-hurt;
   if(d<.32){c.globalAlpha=(1-d/.32)*.5;const g=c.createRadialGradient(0,H/2,H*.22,0,H/2,H*.72);g.addColorStop(0,'#ff3a2a00');g.addColorStop(1,'#ff3a2a');c.fillStyle=g;c.fillRect(-W/2,0,W,H);c.globalAlpha=1}
   const t=now-titleAt;if(t>feel.title)return;
   const show=clamp(t/.28,0,1)*clamp((feel.title-t)/.4,0,1),y=H*.2,wide=Math.min(W-60,250)*show; // between two rows, clear of the next ledges
   c.globalAlpha=show;
   box(-wide/2,y-22,wide,46,'#0d2a40d8');box(-wide/2,y-22,wide,2,'#ffd77a');box(-wide/2,y+22,wide,2,'#ffd77a');
   text(title,0,y+1,18,'#ffe48a',4);text(sub,0,y+16,11,'#bff3e0',3);c.globalAlpha=1
 }
 function sparks(){
   // Summit fireworks.
   for(let j=0;j<5;j++){
     const cycle=2.6,t=(now+j*.61)%cycle,seed=Math.floor((now+j*.61)/cycle)*7+j*13;
     const x=W*(.12+((seed*37)%77)/100),y=H*(.1+((seed*53)%30)/100),color=['#ffdc4a','#7dffd0','#ff8fa0','#9fd8ff','#ffb35a'][j];
     if(t<.55){box(x,H*.8+(y-H*.8)*(t/.55),3,11,color);continue}
     const u=(t-.55)/1.35;if(u>=1)continue;
     for(let i=0;i<22;i++){const a=i*Math.PI/11,r=(i%2?64:42)*(1-(1-u)**3),s=5*(1-u)+1;box(x+Math.cos(a)*r,y+Math.sin(a)*r+36*u*u,s,s,i%3?color:'#ffffff')}
   }
 }
 // Filtered noise gives each terrain its own footstep.
 const ready=()=>typeof ac!=='undefined'&&ac&&ac.state==='running'&&save.sound;
 function hiss(type,f0,f1,d,v,delay=0){
   if(!ready())return;
   if(!noise){noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);const data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1}
   const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+delay;
   s.buffer=noise;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+d);
   g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);
   s.connect(f).connect(g).connect(Settings.sfx);s.start(t);s.stop(t+d+.02)
 }
 const air=(a,b,d,v)=>hiss('bandpass',a,b,d,v);
 function thud(k,precise){
   const [type,a,b,d,v]=[['highpass',2600,1500,.13,.06],['lowpass',900,220,.12,.2],['bandpass',1500,500,.09,.14],['highpass',3400,2000,.16,.05],['bandpass',2400,900,.08,.12]][k];
   hiss(type,a,b,d,v);
   if(!ready())return;
   const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;
   o.frequency.setValueAtTime(precise?190:150,t);o.frequency.exponentialRampToValueAtTime(58,t+.11);
   g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.0001,t+.14);
   o.connect(g).connect(Settings.sfx);o.start(t);o.stop(t+.15)
 }
 return {feel,launch,land,fall,heading,reset,pose,dip,shake,landing,world,overlay,sparks,pop,get count(){return bits.length+pops.length+rings.length}}
})();
