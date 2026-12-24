// Web demo: node store/web.cjs <web repo folder>. Copies the game there, marks it as the demo, rebuilds onestore/ (full game)
// and writes store/web/sanhaeng2-web-demo.zip for itch.io.
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const here=__dirname,game=path.join(here,'../sanhaeng2'),site=path.resolve(process.argv[2]||'');
if(!process.argv[2]||!fs.existsSync(path.join(site,'.git')))throw Error('give the web repo folder');
const html=fs.readFileSync(path.join(game,'index.html'),'utf8');
const listed=[...html.matchAll(/(?:src|href)="?([\w-]+\.(?:js|css))/g)].map(m=>m[1]);
const code=listed.map(f=>fs.readFileSync(path.join(game,f),'utf8')).join('\n')+html;
// Statistics may only go out with a privacy policy that says so. The wording is in store/metrics.md.
if(/'G-[A-Z0-9]{8,}'/.test(code)&&!fs.readFileSync(path.join(site,'privacy.html'),'utf8').includes('Google Analytics'))throw Error('update privacy.html first, see store/metrics.md');
const files=[...listed,...fs.readdirSync(game).filter(f=>/\.(woff2|mp4)$|LICENSE/.test(f)||f.endsWith('.png')&&code.includes(f))];
for(const f of [...files,'onestore.js'])fs.copyFileSync(path.join(game,f),path.join(site,f));
// The ONE store page is made from the unmarked page, so it stays the full game.
fs.writeFileSync(path.join(site,'index.html'),html);
execFileSync(process.execPath,[path.join(here,'onestore.cjs'),site],{stdio:'inherit'});
const demo=html.replace('<html lang=ko>','<html lang=ko data-demo>');if(demo===html)throw Error('no html tag to mark');
fs.writeFileSync(path.join(site,'index.html'),demo);
const zip=path.join(here,'web/sanhaeng2-web-demo.zip');fs.rmSync(zip,{force:true});
execFileSync('python',['-c','import sys,zipfile\nz=zipfile.ZipFile(sys.argv[1],"w",zipfile.ZIP_DEFLATED)\n[z.write(sys.argv[2]+"/"+f,f) for f in sys.argv[3:]]\nz.close()',zip,site,'index.html',...files],{stdio:'inherit'});
console.log('demo',files.length+1,'files',(fs.statSync(zip).size/1e6).toFixed(1)+' MB');
