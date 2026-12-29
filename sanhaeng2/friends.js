'use strict';
// Hand-drawn 24 px tiles, cached by pose. The origin of each tile is its centre.
const TrailFriends=(()=>{
 const palette={k:'#271a2d',w:'#fffce9',c:'#ffdda8',b:'#97503a',d:'#603046',a:'#b48470',p:'#ff8692',o:'#ff9234',r:'#de4321',s:'#283951',t:'#417795',u:'#8bd6dd',y:'#ffcf36',g:'#469c68',l:'#add857',h:'#1d5151',v:'#5fd0c0',V:'#2f8f93',G:'#ffe79a',R:'#b3202e',S:'#c9d6e4'};
 const cache=new Map();
 function paint(id,f){
   const tile=document.createElement('canvas');tile.width=tile.height=24;
   const g=tile.getContext('2d');
   function stamp(x,y,rows){
     rows.split('/').forEach((line,j)=>{
       for(let i=0;i<line.length;i++)if(palette[line[i]]){
         g.fillStyle=palette[line[i]];g.fillRect(x+i,y+j,1,1);
       }
     })
   }
   const blink=f===11;
   if(id==='owl'){
     const wing=4+Math.round(4*Math.sin(f*Math.PI/6));
     stamp(0,wing,'kk/kskk/kattkk/ kbbbk/  kaks/   kk');
     stamp(18,wing,'    kk/  kksk/kkttak/kbbbk /skak/  kk');
     stamp(5,11,'kkkkkkkkkkkkkk/kbbccccccccbbk/kbbcwaccawcbbk/kdbccwwwwccbdk/ kbcwaccawcbk/ kdbccwwccbdk/  kdbccccbdk/   kkkkkkkk/   koo  ook/    kk  kk');
     stamp(4,2,'kk            kk/kbk          kbk/kbbkkkkkkkkkkbbk/kdbbbbbaaabbbbdk/kdccccdbbdccccdk/kccyyyccccyyycck/kcykkkyccykkkyck/kcykwkyccykwkyck/kcykkkyccykkkyck/kccyyyyooyyyycck/ kcccccooccccck/  kbbccocccbbk/   kkkkkkkkkk');
     if(blink)stamp(6,8,'cccccc  cccccc/ckkkkc  ckkkkc/cccccc  cccccc');
   }else if(id==='tit'){
     const dy=Math.round(Math.sin(f*Math.PI/6));
     stamp(1,7+dy,'............kkkkk/..........kkssssk/.........kssskkskk/........ksswwwwsskk/.......kttwwwkksskykk/kk....kgtuwwwkksskyok/kukk.kglttwwwwsskkk/.kttktgllgsccsssk/..ktsgggyyywyykk/...kssggyyyyyok/....kkkoyyyokk/.......kkkkk/.......k..k');
     stamp(14,11+dy,blink?'ww/kk':'wk/kk');
     const wing=f%6;
     if(wing<2)stamp(4,2+dy,'kk/kuukk/ktukk/ ktuukk/ ktuuuk/ kttuuk/ kttttk/..kstttk/...ksstk/....kkk');
     else if(wing<4)stamp(2,9+dy,'..kkkkkk/kkwuuuutk/ktttttttsk/.kkssssssk/...kkkkkk');
     else stamp(5,12+dy,'..kkkk/.kuutsk/kuuttsk/kuttsk/kttsk/kssk/kkk');
   }else if(id==='hare'){
     const rise=[0,0,0,0,0,0,1,2,2,1,0,0][f];
     stamp(9-(f===3?1:0),2-rise,'.kk...kk/kwck.kwck/kwpk.kwpk/kwpk.kwpk/kwpk.kwpk/.kwckkwck/.kwckwwk');
     stamp(2,8-rise,'.........kkkkkk/........kwwwwwck/.......kwwwwwwwck/....kkkkwwwwwwwck/...kwwwwwwwwwkkwwk/..kwwwwwwwwwwkkwwdk/kkkwwwwwwwwppwwwck/kwkwwcccwwwwccckk/kckwcaaacgggggk/.kkwcwwacckklk/..kwcwwacckyk/..kccaaaccwck/..kwccwwkkwwck/...kkkkkk.kkkk');
     stamp(15,12-rise,blink?'ww/kk':'wk/kk');
   }else if(id==='fox'){
     const lift=Math.round(Math.sin(f*Math.PI/6)*2);
     stamp(0,8+lift,'.kk/.kwkk/kwwcck/kwwcook/kcooork/kooorrk/.korrbk/.korrbk/.korrbbk/..krbbbk/...kkkk');
     const bob=f>5?1:0;
     stamp(6,4+bob,'...k......k/..kok....kok/..kcpkkkkpck/..kopooooook/..krooooooook/.krooooooooook/.kroowwooookok/..kowwwwoowwwkk/..kwwwwwwwwwwkkk/...kccwwwwwwck/..krrkkkkkkk/.koorrttuutk/kroooookwwk/kroorrokwck/kbrroobkcck/.kbbkkbkkbk/.kddkkdkkdk/..kk.kk.kk');
     stamp(17,10+bob,blink?'oo/kk':'wk/kk');
   }else if(id==='bear'){
     const dy=f>5?1:0;
     stamp(3,9,'.kkkkkkkkkkkkk/ktssssssssssssk/kssssssssssssssk/kssssssssssssssk/kssssssssswsswsk/kssssssssswwwssk/ksssssssssswsssk/.kssssssssssssk/..ksskksskksssk/..kssk.kssk.kssk/..kkkk.kkkk.kkkk');
     stamp(6,3+dy,'..kkk......kkk/.kttskkkkkkttsk/.ksstttttttsssk/..kttssssssssk/.ktsssssssssssk/.kssssssssssssk/kssssssssssssssk/kssssssssssssssk/ksssssccckkccssk/ksspppcccccccpsk/.kssssccckcccssk/..kksssccccsskk/....kkkkkkkkk');
     for(const u of [11,18])stamp(u,9+dy,blink?'ss/kk':'wk/kk');
   }else if(id==='deer'){
     const hop=f===5||f===6?1:0;
     stamp(2,11-hop,'..kkkkkkkkkkkk/kkcccccccccbbbk/kwbwbwbbwbwbcbk/kcbobbbbbbbbcck/.kobbbbbbbbccck/.kbbbbbbbccwwck/.kddccccwwwbbk/.kbkkkkkkkkbk/.kbk.kdk.kdkbk/.kck.kdk.kdkck/.kdk..kk.kkkdk/.kkk.......kkk');
     stamp(7,1-hop,'...k.k.....k.k/...dkd.....dkd/kk..dd.k..dd..kk/kck..dddddd..kck/kcpkkbbbbbbkkpck/.kccbooccoobcck/..kkbccccccbbk/...kbooooooook/...kbooooooook/...kbbooooccckk/...kbbopcccwwkk/....kbcccwwwck/....kggglgggk/....kgggyggk');
     stamp(16,9-hop,blink?'oo/kk':'wk/kk');
   }else if(id==='tiger'){
     const dy=f>5?1:0,tail=Math.round(Math.sin(f*Math.PI/6)*2);
     stamp(0,4+tail,'.kkk/kwwkk/kkwwwk/.kkkwk/..kwwk/..kkwk/..kwwk/..kwwk');
     stamp(3,11,'.kkkkkkkkkkkkk/kwwkwwkwwkwwwwk/kwwkwwkwwkwwwwwk/kwwwkwwkwwwwwwwk/kwwwwwwwwwwwwwwk/kSwwwwwwwwwwwwSk/.kwwwkkkkkwwwwk/.kwwwk...kwwwk/.kSwSk...kSwSk/.kkkkk...kkkkk');
     stamp(7,2+dy,'.kkk.......kkk/kwpwkkkkkkkwpwk/kpwwwkwkwkwwwpk/.kwwwwkkkwwwwk/kwwwwwwkwwwwwwk/kkkwwwwwwwwwkkk/kwwwwwwwwwwwwwk/kkkwuuwwwuuwkkk/kwwwukwwwukwwwk/.kwwwwwpwwwwwk/.kSwwwwkwwwwSk/..kSwwkwkwwSk/...kkkkkkkkk');
     if(blink)stamp(11,9+dy,'ww...ww/kk...kk')
   }else if(id==='haetae'){
     const dy=f>5?1:0,sway=Math.round(Math.sin(f*Math.PI/6));
     stamp(0,6+sway,'.kkkk/kGyyk/kyookk/kyyyok/.kkyyok/...kyok/..kkyk');
     stamp(3,11,'.kkkkkkkkkkkkk/kVvVvvVvvVvvvvk/kvvvvVvvVvvVvvvk/kvVvvvVvvVvvvvvk/kvvvVvvVvvGGGGvk/kVvvvvvvvvGGGGvk/.kvvvkkkkkkvvvvk/.kyyyk....kyyyk/.kGyGk....kGyGk/.kkkkk....kkkkk');
     stamp(7,2+dy,'..kkk.kGk.kkk/.kyyykkGkkyyyk/kyGyyokyyoyyGyk/kyyoyyvvvyyoyyk/kkyyvvvvvvvyykk/kyyvvvvvvvvvyyk/kyovwwvvvwwvoyk/kkyvwkvvvwkvykk/kyyvvvvkvvvvyyk/kyokkvvkvvkkoyk/.kyGGGrrrGGGyk/..kyGGwGwGGyk/...kkkyyykkk/.....kGk');
     if(blink)stamp(11,8+dy,'vv...vv/kk...kk')
   }else if(id==='phoenix'){
     const dy=Math.round(Math.sin(f*Math.PI/6)),w=f%6;
     stamp(0,10+dy,'kkk/kyukk/kkrryk....kkk/..krrykkkkrrk/kkkkrrryrrrok/kyurrrrrooook/.kkkkkrrooyk/kkkrrrrokkk/kuyrrkkk/.kkkk');
     stamp(9,5+dy,'....yk.yk/....kykyk/.....kkkkk/....krrrrrk/...krrrrrrrk/...krorrrwrkk/...krrrrrrrkyyk/..krrrorrrrkyk/.krrrooorrrkk/krrroyyoorrk/krroyyyyyork/krroyyyyyok/.krrooyyook/..kkrrrrkk/....kykyk/....kk.kk');
     stamp(18,10+dy,blink?'rr/kk':'wk/kk');
     if(w<2)stamp(6,2+dy,'kk/kykk/koyyk/krooyk/krrooyk/.krrooyk/.krrrook/..krrrok/...krrrk/....kkkk');
     else if(w<4)stamp(4,11+dy,'..kkkkkkk/kkyyooorrk/kyyooorrrk/.kkooorrk/...kkkkk');
     else stamp(6,13+dy,'...kkkkk/..krrrrk/.krroook/.krooyk/kooyyk/koykk/kkk')
   }else if(id==='boots'){
     stamp(2,3,'..kkkkkkkkk/.kttuuuuutk/.ktsssssstk/..kbbbbbbbk/..kbooooock/..kbobkkbok/..kbocyycok/..kbobkkbok/..kbocyycokk/.kkboobbboook/.kbboooocyyook/.kbbroooooccckkkk/.kdbbrooooooooook/.kddbbbbbbbbbbbbk/kssssssssssssssssk/kuuuuuuuuuuuuuuuuk/kssssksssksssksssk/.kkk..kkk.kkk.kkk');
   }else if(id==='rope'){
     for(let i=0;i<3;i++)stamp(3+i*2,3+i*2,'....kkkkkk/..kkcyyyookk/.kcyooobboook/.kyobkkkkbyok/kyobk....kboyk/kyok......koyk/kybk......kbyk/kyok......koyk/koybk....kbyok/.koybkkkkbyok/.kboyyyyyyobk/..kkboooobkk/....kkkkkk');
     stamp(5,9,'..kkk/.kuuk/kutk/ktsk/.kk');
     stamp(13,14,'.kkkk/kuttk/ktskk/.kkok/..kyok/..kook/...kk');
   }else if(id==='pouch'){
     stamp(3,2,'....kkk..kkk/...kllgkkglgk/...kggglggghk/....khgggghk/...kcyyyyyyok/....kbbbbbbk/...kllggggggk/..klgggggggghk/.klggggkkgggghk/kllgggkookgggghk/klgggkcyyokggghk/kgggkcyyyyokgghk/kggggkoyyokggghk/khggggkookggghhk/.khggggkkggghhk/.khhggggggghhhk/..khhhhhhhhhh k/...kkkkkkkkkkk');
   }
   return tile;
 }
 return (ctx,id,x,y,size,t,dir)=>{
   const f=t==null?0:Math.floor(t*(id==='tit'?15:8))%12,key=id+f;
   if(!cache.has(key))cache.set(key,paint(id,f));
   ctx.save();ctx.translate(x,y);ctx.scale(dir<0?-1:1,1);ctx.imageSmoothingEnabled=false;
   ctx.drawImage(cache.get(key),-size/2,-size/2,size,size);ctx.restore()
 };
})();
function drawFriend(ctx,id,x,y,size,t=0,dir=1){TrailFriends(ctx,id,x,y,size,t,dir)}
function drawCraft(ctx,id,x,y,size){TrailFriends(ctx,id,x,y,size,null,1)}
