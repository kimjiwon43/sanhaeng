'use strict';
const Locale=(()=>{
 const dict={...langTown,...langExtra,...langMain,'산행 2':['SANHAENG II','登山记 II'],'숨은 길 탐험':['Hidden trails','隐秘小径'],'보석 세공':['Gem workshop','宝石工坊'],'다람쥐의 작은 모험':['A squirrel’s adventure','小松鼠的冒险']};
 // Match complete labels before shorter words shared between activities.
 Object.assign(dict,{
   '손을 떼면 점프해요. 공중에서 한 번 더 탭해 방향을 바꿔요.':['Release to jump. Tap once in midair to adjust your landing.','松手跳跃，空中再点一次可调整方向。'],
   '안전줄':['Rope','安全绳'],'일시정지':['Pause','暂停'],
   '산행을 종료할까요?':['End this hike?','结束本次登山？'],
   '현재 산행을 다시 이어갈 수 없어요.':['You cannot resume this hike.','本次进度将无法恢复。'],
   '산행 종료':['End hike','结束登山'],'취소':['Cancel','取消'],
   '저장할 수 없어요 · 저장 공간을 확인하세요':['Cannot save · Check device storage','无法保存，请检查存储空间'],
   '이전 저장 기록을 복구했어요':['Previous save restored','已恢复上次存档'],
   '박새':['Great tit','大山雀'],'박새와 목재':['Bird & wood','山雀和木材'],
   '박새와 친구가 되었어요':['The bird joined your team!','山雀加入了你的队伍！'],
   '박새를 만나 완등하면 동료가 돼요':['Find the bird and reach the summit to team up.','遇见山雀后登顶，它就会加入队伍。'],
   '산토끼':['Hare','山兔'],'제주 노루':['Jeju deer','济州狍'],'반달가슴곰':['Moon bear','亚洲黑熊'],
   '수리부엉이':['Eagle owl','雕鸮'],'붉은여우':['Red fox','赤狐'],
   '숨은 길 탐험':['Hidden trail','秘径探险'],'구간':[' steps','段'],
   '산행 출발':['Start hike','开始登山'],'동료 탐험':['Companion quests','伙伴探险'],
   '동료':['Companions','伙伴'],'달빛 산행':['Moonlit hike','月夜登山'],
   '완등 필요':['Climb this peak first','先登顶解锁'],'도전 · 야간':['Daily / Night','每日挑战 · 夜登'],
   '민트 발판 중앙을 짧게 탭하면 자동 추적':['Tap a moving pad’s center to lock on','轻点移动平台中心即可锁定'],
   '두 번 탭 또는 스페이스 두 번':['Tap twice or press Space twice','连点两次或按两次空格'],
   '금색에 도약':['Jump on gold','金色时起跳'],'금색 +180':['Gold +180','金色时机 +180'],
   '동물 옆 민트 선에 착지하면 구조 성공!':['Land on the green line beside an animal to rescue it.','落在动物旁的浅绿线上即可救援！'],
   '세 마리와 완등하면 구조대 깃발과 도토리 +15':['Rescue all three and reach the top for a flag and 15 acorns.','救出三只动物并登顶，获得救援旗和15颗橡果。'],
   '첫 완등 지원':['First ascent assist','首次登顶援助'],'산행 여권':['Passport','登山护照'],
   '고정':['Anchor','固定'],'줄':['Ropes','绳'],'도토리 주머니':['Acorn pouch','橡果袋'],
   '수확!':['Pick!','采摘！'],'세 번 성공 시 도장':['Do it three times for a stamp','成功三次获得印章'],
   '세공':['Craft','加工'],'개':['','个'],'보석 세공':['Gem cutting','宝石加工'],
   '흔들다리 종을 탭':['Tap the bridge bell','点击吊桥上的铃铛'],
   '산성 갈림길':['Fort junction','山城岔路'],'계곡 갈림길':['Valley junction','山谷岔路'],
   '구름다리 갈림길':['Skybridge junction','云桥岔路'],'사라오름 갈림길':['Sara Oreum junction','纱罗岳岔路'],
   '단풍 계곡 갈림길':['Maple Valley junction','枫谷岔路'],
   '고정 · 네 칸 바람과 붕괴 방지':['Anchor · Block wind and collapse for 4 jumps','固定 · 四次跳跃内防风防塌'],
   '톱질하기':['Saw','锯木'],'곡괭이 휘두르기':['Mine','采矿'],'안전줄 가득 · 도토리 +3':['Ropes full · Acorns +3','安全绳已满 · 橡果 +3'],'두 번 탭 · 금색 +180':['Tap twice · Gold +180','连点两次 · 金色 +180'],
   '첫 여정 끝':['First journey complete','初次旅程结束']
 });
 for(const pet of ['박새','산토끼','제주 노루','반달가슴곰','수리부엉이','붉은여우']){
   const [en,zh]=dict[pet],join=pet==='반달가슴곰'?'과':'와';
   dict[pet+join+' 놀기']=['Play with '+en,'陪'+zh+'玩'];
   dict[pet+join+' 즐겁게 놀았어요!']=['You played with '+en+'!','你和'+zh+'玩得很开心！'];
   dict[pet+' 합류!']=[en+' joined! ',zh+'加入了队伍！'];
 }
 const re=new RegExp(Object.keys(dict).filter(Boolean).sort((a,b)=>b.length-a.length).map(k=>k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|'),'g');
 const index=()=>save.lang==='en'?0:save.lang==='zh'?1:-1;
 function tr(s){
   if(index()<0||typeof s!=='string'||!/[가-힣]/.test(s))return s;
   const zh=index()===1;
   // Korean counters and number order depend on the surrounding noun.
   const input=s
     .replace(/완등 (\d+)회 · 사진 (\d+)장 · 첫 여정 끝/g,zh?'登顶 $1 次 · 照片 $2 张 · 初次旅程结束':'Summits $1 · Photos $2 · Journey complete')
     .replace(/(\d+)장 (\d+)\/3/g,zh?'第$1章 $2/3':'Ch. $1 · $2/3')
     .replace(/(백운대|대청봉|백록담|천왕봉|천황봉) 완등\s*·/g,zh?'登顶$1 ·':'$1 conquered ·')
     .replace(/도토리 (\d+)개를 가져왔어요[.]/g,(_,n)=>zh?'带回了'+n+'颗橡果。':'You brought back '+n+(n==='1'?' acorn.':' acorns.'))
     .replace(/연속 (\d+)회/g,zh?'连击 $1':'Streak ×$1')
     .replace(/(^|[^+0-9])(\d+)회/g,(_,p,n)=>p+(zh?n+'次':n+(n==='1'?' time':' times')));
   return input.replace(re,m=>dict[m][index()])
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
   save.lang??=location.search.startsWith('?qa')?'ko':/^ko/i.test(navigator.language||'ko')?'ko':/^zh/i.test(navigator.language)?'zh':'en';document.documentElement.lang=save.lang;
   document.title=['SANHAENG II','登山记 II'][index()]||'산행 Ⅱ';
   new MutationObserver(translate).observe(ui,{subtree:true,childList:true,characterData:true})
 }
 function menu(){return '<div class="languages">'+['ko','en','zh'].map((k,i)=>'<button aria-pressed="'+(save.lang===k)+'" data-id="lang-'+k+'">'+['한국어','English','中文'][i]+'</button>').join('')+'</div>'}
 return {init,menu,tr,translate}
})();
