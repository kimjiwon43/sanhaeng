// node desktop/pack.cjs -> desktop/out/Sanhaeng2-win32-x64/Sanhaeng2.exe. DESKTOP_TOOLS: a folder whose node_modules has the tools, if not here.
const fs=require('node:fs'),path=require('node:path'),{createRequire}=require('node:module'),{pathToFileURL}=require('node:url');
const here=__dirname,game=path.join(here,'../sanhaeng2'),stage=path.join(here,'app/game');
const from=(process.env.DESKTOP_TOOLS||here).split(path.delimiter).map(d=>createRequire(path.join(path.resolve(d),'x.js')));
const find=n=>{for(const r of from)try{return r.resolve(n)}catch{}throw Error('missing '+n)};
(async()=>{
 // Only what the page loads, so test pages stay out.
 const html=fs.readFileSync(path.join(game,'index.html'),'utf8');
 const listed=[...html.matchAll(/(?:src|href)="?([\w-]+\.(?:js|css))/g)].map(m=>m[1]).filter(f=>f!=='admob.js');
 const extra=fs.readdirSync(game).filter(f=>/\.(woff2|mp4)$|LICENSE/.test(f));
 const code=listed.map(f=>fs.readFileSync(path.join(game,f),'utf8')).join('\n')+html;
 const art=fs.readdirSync(game).filter(f=>f.endsWith('.png')&&code.includes(f));
 fs.rmSync(stage,{recursive:true,force:true});fs.mkdirSync(stage,{recursive:true});
 for(const f of [...listed,...extra,...art])fs.copyFileSync(path.join(game,f),path.join(stage,f));
 fs.writeFileSync(path.join(stage,'index.html'),html.replace(/<script src="admob\.js[^>]*><\/script>/,''));
 // Icon: PNG images inside an .ico.
 const sharp=require(find('sharp')),sizes=[16,24,32,48,64,128,256],png=[];
 for(const s of sizes)png.push(await sharp(path.join(here,'../store/icon-512.png')).resize(s,s).png().toBuffer());
 const head=Buffer.alloc(6+16*sizes.length);head.writeUInt16LE(1,2);head.writeUInt16LE(sizes.length,4);
 let at=head.length;sizes.forEach((s,i)=>{const o=6+16*i;head[o]=head[o+1]=s%256;head.writeUInt16LE(1,o+4);head.writeUInt16LE(32,o+6);head.writeUInt32LE(png[i].length,o+8);head.writeUInt32LE(at,o+12);at+=png[i].length});
 const icon=path.join(here,'icon.ico');fs.writeFileSync(icon,Buffer.concat([head,...png]));
 const {packager}=await import(pathToFileURL(find('@electron/packager')).href);
 const [out]=await packager({dir:here,out:path.join(here,'out'),name:'Sanhaeng2',executableName:'Sanhaeng2',platform:'win32',arch:'x64',electronVersion:'45.7.0',overwrite:true,asar:true,prune:false,
   ignore:[/^\/(out|node_modules)($|\/)/,/^\/(pack|check)\.cjs$/,/^\/icon\.ico$/],icon,appVersion:'1.0.0',win32metadata:{ProductName:'산행 2',FileDescription:'산행 2: 다람쥐의 작은 모험',CompanyName:''}});
 // The game speaks three languages; the browser's own texts never show.
 for(const f of fs.readdirSync(path.join(out,'locales')))if(!/^(ko|en-US|zh-CN)\.pak$/.test(f))fs.rmSync(path.join(out,'locales',f));
 console.log(out,listed.length+extra.length+art.length,'files')
})().catch(e=>{console.error(e);process.exit(1)});
