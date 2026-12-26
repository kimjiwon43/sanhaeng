'use strict';
/* 산행 수첩 • 기존 v2 저장 슬롯에 선택 필드만 추가한다. */
(() => {
  const css = document.createElement('style');
  css.textContent = `
  #inDbg,#buildTag,#hint,#tut{display:none!important}
  #resInfo{overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain}
  #resBtns .btn{font-size:22px;min-width:0}
  html[lang=en] #resBtns .btn{font-size:20px}
  html[lang=en] #journal section{font-size:20px}
  #trailBtn{position:absolute;bottom:calc(15px + var(--sab));right:calc(18px + var(--sar));font-size:21px;min-height:54px;background:linear-gradient(#297d65,#125443);color:white;border:3px solid #fff5ce;box-shadow:0 5px #123e39;text-shadow:none;-webkit-text-stroke:0}
  #journal::before{content:"";position:absolute;inset:-500px;z-index:-1}
  #journal{margin:auto;position:absolute;inset:0;width:660px;height:max-content;background:#fff8e5;color:#213e38;border:5px solid #25493e;border-radius:32px;box-shadow:0 10px 0 #132e29,0 0 0 1400px #132a32a8;z-index:80;text-align:center;padding:20px 36px 22px;pointer-events:auto}
  #journal h2{margin:0 0 8px;font-size:34px}
  #journal p{margin:8px 0 14px;font-size:20px}
  #journal section{display:flex;align-items:center;justify-content:space-between;font-size:23px;background:#f1e7cc;border-radius:14px;padding:12px 18px;margin:7px 0}
  #journal section.done{background:#cfead6}
  #journal footer{margin-top:14px;display:flex;justify-content:center;gap:22px}
  #journal button{font-size:22px;min-height:54px}
  #ttlStart:enabled{background:linear-gradient(#ffe99a,#ffb639);border-color:#502f20;box-shadow:0 6px #502f20,0 12px 24px #40281655}
  #ttlBarWrap{transition:opacity .3s}
  #ttlWrap:has(~ #ttlStart:enabled){opacity:0}
  #trailNote{font-size:19px;color:#145e48;background:#dcf2d6;border-radius:10px;padding:4px 9px}
  `;
  document.head.append(css);
  const map = Screens.get('worldmap');
  const btn = el('button','btn');
  btn.id='trailBtn'; map.root.append(btn);
  const goals=['trail.goal0','trail.goal1','trail.goal2'];
  const rewards=[15,20,30];
  function daily(save, now=new Date()){
    const day=[now.getFullYear(),now.getMonth()+1,now.getDate()].join('-');
    if(save.trail?.day!==day || !Array.isArray(save.trail.done)) save.trail={day,done:[]};
    return save.trail;
  }
  function count(){return MOUNTAINS.filter(m=>stars(m.id,m.diff)>0).length}
  function refresh(){btn.textContent=_t('trail.book')+'  '+daily(state.save).done.length+' / 3'}
  langHooks.push(refresh);
  const enter=map.enter;
  map.enter=function(life){enter.call(this,life);refresh();life.on(window,'focus',refresh)};
  let guideSeen=false;
  try{guideSeen=!!(localStorage.getItem('sanhaeng_tut')||localStorage.getItem('sanhaeng_app_hint')||localStorage.getItem('trailGuide1'))}catch{}
  function book(help,first){
    document.getElementById('journal')?.remove();
    const panel=el('div');panel.id='journal';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    const done=daily(state.save).done;
    panel.innerHTML=help?helpHtml():
      `<h2>${_t('trail.today')}</h2><p>${_t('trail.stat',{n:count(),all:MOUNTAINS.length})}</p>`+
      goals.map((g,i)=>`<section class="${done.includes(i)?'done':''}">${_t(g)}<b>${done.includes(i)?_t('trail.paid'):_t('trail.reward',{n:rewards[i]})}</b></section>`).join('')+
      `<p>${_t('trail.auto')}</p>`;
    const foot=el('footer'), flip=el('button','btn mint',_t(help?'trail.today':'trail.controls')),close=el('button','btn sun',_t('trail.toMap'));
    const read=()=>{if(first)metrics.log('tutorial',{step:'controls',result:'done'})};
    flip.onclick=()=>{read();book(!help)};close.onclick=()=>{read();panel.remove();btn.focus()};
    foot.append(flip,close);panel.append(foot);map.root.append(panel);close.focus();
    panel.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();close.click()}};
  }
  cv.addEventListener('pointerdown',e=>{if($('#journal'))e.stopImmediatePropagation()},true);
  btn.onclick=()=>book(false);
  const originalEnter=map.enter;
  map.enter=function(life){originalEnter.call(this,life);if(!guideSeen&&!coachSeen()&&!NOSAVE){guideSeen=true;book(true,true);try{localStorage.setItem('trailGuide1','1')}catch{}}};
  const leave=map.exit;
  map.exit=function(){document.getElementById('journal')?.remove();leave?.call(this)};
  const counter=el('div');
  counter.style.cssText='position:absolute;left:calc(18px + var(--sal));top:calc(148px + var(--sat));font-size:18px;border-radius:18px;padding:5px 13px;color:white;background:#173c35d9;pointer-events:none';
  Screens.get('play').root.append(counter);
  langHooks.push(()=>{const n=(typeof G!=='undefined'&&G&&G.nuts)||0;counter.textContent=n>=15?_t('trail.counterDone'):_t('trail.counter',{n})});
  let lastRun;
  stepHooks.push(()=>{
    if(!G)return;
    if(G!==lastRun){lastRun=G;counter.hidden=daily(state.save).done.includes(0);counter.textContent=_t('trail.counter',{n:0})}
  });
  const pickup=collect;
  collect=function(p){if(p.k==='acorn'&&!p.got){G.nuts=(G.nuts||0)+1;if(G.nuts<=15)counter.textContent=G.nuts===15?_t('trail.counterDone'):_t('trail.counter',{n:G.nuts})}pickup(p)};
  const finish=finishPlay;
  finishPlay=function(kind){
    if(!G)return;
    const d=daily(state.save),met=[G.nuts>=15,G.sorted>=1,kind==='clear'];
    let bonus=0;
    met.forEach((ok,i)=>{if(ok&&!d.done.includes(i)){d.done.push(i);bonus+=rewards[i]}});
    state.save.acorns+=bonus;
    finish(kind);
    const n=d.done.length, todo=goals.find((_,i)=>!d.done.includes(i));
    RESULT.trailNote=()=>_t('trail.note',{n})+(bonus?_t('trail.bonus',{n:bonus}):' · '+_t(todo||'trail.all'));
    if(state.screen==="result")showNote();
  };
  const result=renderResult;
  renderResult=function(life){result(life);showNote()};
  function showNote(){if(RESULT.trailNote&&!$('#trailNote')){const note=el('div');note.id='trailNote';note.textContent=RESULT.trailNote();$('#resInfo').prepend(note)}fitResult()};
  /* 미리 그린 계절광과 원경의 빛 입자 */
  const backdrop=drawBackdrop, light=new Map();
  drawBackdrop=function(c,S,x,y,t){
    backdrop(c,S,x,y,t);
    if(!G||G.dk==='night')return;
    const id=G.m.season;
    if(!light.has(id)){
      const a=document.createElement('canvas');a.width=600;a.height=300;
      const g=a.getContext('2d'),glow=g.createRadialGradient(447,38,6,447,38,238);
      glow.addColorStop(0,'#fffdebbc');glow.addColorStop(.3,({spring:'#ffd9bc66',summer:'#fff59d52',fall:'#ffb35970',winter:'#c4f6ff70'})[id]);glow.addColorStop(1,'#fff7cc00');
      g.fillStyle=glow;g.fillRect(0,0,600,300);
      for(const w of [18,52,85]){g.fillStyle='#fffce717';g.beginPath();g.moveTo(448-w,0);g.lineTo(455-w,0);g.lineTo(338-w*2,232);g.lineTo(307-w*2,232);g.fill()}
      light.set(id,a);
    }
    c.save();c.drawImage(light.get(id),0,0,W,Math.min(H,640));
    for(let i=0;i<18;i++){const u=((i*137-x*.19)%W+W)%W,v=75+i*71%240+10*Math.sin(t+i);
      c.globalAlpha=.35+.3*Math.sin(t*2+i);c.fillStyle='#fffad9';c.beginPath();c.ellipse(u,v,1+i%4,2,t*.5+i,0,Math.PI*2);c.fill()}
    c.restore();
  };
})();
