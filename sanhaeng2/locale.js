'use strict';
const Locale=(()=>{
 const dict={...langTown,...langExtra,...langMain,'산행 2':['SANHAENG II','登山记 II'],'숨은 길 탐험':['Hidden trails','隐秘小径'],'보석 세공':['Gem workshop','宝石工坊'],'다람쥐의 작은 모험':['A squirrel’s adventure','小松鼠的冒险']};
 const re=new RegExp(Object.keys(dict).filter(Boolean).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
 const index=()=>save.lang==='en'?0:save.lang==='zh'?1:-1;
 function tr(s){
   if(index()<0||typeof s!=='string'||!/[가-힣]/.test(s))return s;
   return s.replace(re,m=>dict[m][index()]).replace(/(\d)장/g,index()?'$1章':'Ch. $1')
 }
 function translate(){
   if(index()<0)return;
   const tree=document.createTreeWalker(ui,NodeFilter.SHOW_TEXT);
   while(tree.nextNode()){
     const node=tree.currentNode;
     if(node.parentElement.closest('.languages'))continue;
     const value=tr(node.data);if(value!==node.data)node.data=value
   }
   for(const el of ui.querySelectorAll('[aria-label]')){
     const label=el.getAttribute('aria-label');if(label!==tr(label))el.setAttribute('aria-label',tr(label))
   }
 }
 function init(){
   save.lang??='ko';document.documentElement.lang=save.lang;
   document.title=['SANHAENG II','登山记 II'][index()]||'산행 Ⅱ';
   new MutationObserver(translate).observe(ui,{subtree:true,childList:true,characterData:true})
 }
 function menu(){return '<div class="languages">'+['ko','en','zh'].map((k,i)=>'<button aria-pressed="'+(save.lang===k)+'" data-id="lang-'+k+'">'+['한국어','English','中文'][i]+'</button>').join('')+'</div>'}
 return {init,menu,tr,translate}
})();
