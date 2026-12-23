'use strict';
// Shared look of the screens: resource icons beside their numbers and scenery on mountain lists.
// It reads finished markup, so no screen has to know about it.
const Skin=(()=>{
 const kinds={도토리:3,목재:6,광석:7},one='(?:도토리|목재|광석) [+]?\\d';
 const starts=new RegExp('^\\s*(?:· )?'+one),splits=new RegExp('(?= · '+one+')');
 const parks=['sky','records','atlas'];
 const mark=k=>k==='도토리'?acorn:Kit.icon(kinds[k]);
 const acorn='<svg aria-hidden="true" width="30" height="30" viewBox="0 0 10 10" shape-rendering="crispEdges"><path fill="#4a2a2c" d="M4 0h2v1h2v1h1v3h-1v3h-1v1h-1v1h-2v-1h-1v-1h-1v-3h-1v-3h1v-1h2z"/><path fill="#a4622f" d="M2 2h6v2h-6z"/><path fill="#cf8a43" d="M3 2h3v1h-3z"/><path fill="#ffbb44" d="M3 5h4v3h-1v1h-2v-1h-1z"/><path fill="#fff087" d="M4 5h1v2h-1z"/></svg>';
 function icons(){
   const walk=document.createTreeWalker(ui,NodeFilter.SHOW_TEXT),found=[];
   while(walk.nextNode()){
     const node=walk.currentNode;
     if(starts.test(node.data)&&!node.parentElement.closest('.cost'))found.push(node)
   }
   for(const node of found){
     const parts=node.data.split(splits);
     node.replaceWith(...parts.map(s=>{
       const span=document.createElement('span'),k=s.match(/도토리|목재|광석/)[0];
       span.className='cost';span.innerHTML=mark(k);
       span.append(s.replace(/^ · /,' '));return span
     }))
   }
 }
 function views(){
   if(!parks.includes(ui.dataset.mode))return;
   const list=[...ui.querySelectorAll('.panel>button')].slice(0,5);
   if(list.length===5&&!list[0].classList.contains('panorama'))trailCards(list)
 }
 function init(){
   let shown='';
   const look=new MutationObserver(()=>{
     icons();views();look.takeRecords();
     const mode=ui.dataset.mode;
     if(mode!==shown){shown=mode;ui.querySelector('.panel')?.classList.add('enter')}
   });
   look.observe(ui,{subtree:true,childList:true})
 }
 return {init}
})();
