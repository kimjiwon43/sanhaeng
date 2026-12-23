// Puts the finished art where each store and the app read it. node store/icon/ship.cjs <folder made by panels.cjs>
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path'),sharp=require('sharp');const R=path.join(__dirname,'../..'),from=path.resolve(process.argv[2]),S=R+'/store/';
(async()=>{const svg=fs.readFileSync(__dirname+'/climber.svg','utf8'),b=await chromium.launch({channel:'chrome'}),p=await b.newPage();
const draw=async(s,n)=>Buffer.from(await p.evaluate(async([s,n])=>{const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace('<svg ',`<svg width="${n}" height="${n}" `));await i.decode();const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(i,0,0,n,n);return c.toDataURL().split(',')[1]},[s,n]),'base64');
fs.writeFileSync(S+'icon-512.png',await draw(svg,512));
// Launcher layers: the visible window is the middle two thirds, so each layer reaches past the icon's edge.
const wide=svg.replace('viewBox="0 0 512 512"','viewBox="-128 -128 768 768"'),cut=wide.indexOf('<!-- hero -->');if(cut<0)throw Error('layers');
const back=wide.slice(0,cut).replace('<rect width="512" height="512"','<rect x="-128" y="-128" width="768" height="768"')+'</svg>',front=wide.replace(wide.slice(wide.indexOf('<rect width="512"'),cut),'');
for(const [d,n] of [['mdpi',108],['hdpi',162],['xhdpi',216],['xxhdpi',324],['xxxhdpi',432]]){const m=R+`/android/src/main/res/mipmap-${d}/`;fs.writeFileSync(m+'icon_back.png',await draw(back,n));fs.writeFileSync(m+'icon_front.png',await draw(front,n))}
await b.close();
const png=(f,t,w,h)=>(w?sharp(f).resize(w,h):sharp(f)).removeAlpha().png({compressionLevel:9}).toFile(t);
for(const [l,d] of [['ko','ko-KR'],['en','en-US'],['zh','zh-CN']]){for(let i=1;i<=6;i++)await png(`${from}/${l}/${i}.png`,`${S}${d}/${i}.png`);fs.rmSync(`${S}${d}/7.png`,{force:true});await png(`${from}/${l}/wide-1024x500.png`,`${S}${d}/feature-1024x500.png`);await png(`${from}/${l}/wide-1280x720.png`,`${S}${d}/web-thumb-1280x720.png`);await png(`${from}/${l}/wide-630x500.png`,`${S}${d}/web-cover-630x500.png`)}
for(let i=1;i<=6;i++)await png(`${from}/ko/${i}.png`,`${S}onestore/images/${i}.png`,731,1300);fs.rmSync(S+'onestore/images/7.png',{force:true});
await png(from+'/ko/wide-1024x578.png',S+'onestore/images/feature-1024x578.png');await png(from+'/ko/wide-1024x500.png',S+'feature-1024x500.png');await png(from+'/en/wide-630x500.png',S+'web/cover-630x500.png');await png(from+'/en/wide-630x500.png',R+'/sanhaeng2/cover.png')
})().catch(e=>{console.error(e);process.exit(1)});
