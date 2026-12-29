// Tiny static server shared by QA scripts. node qa/serve.cjs 5270 also runs the game.
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(process.env.GAME_ROOT||path.join(__dirname,'../sanhaeng2'));
const mime={js:'text/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',png:'image/png',txt:'text/plain',mp4:'video/mp4'};
const server=http.createServer((q,r)=>{
 const f=path.basename(q.url.split('?')[0])||'index.html',p=path.join(root,f);
 if(!fs.existsSync(p))return r.writeHead(404).end();
 r.setHeader('Content-Type',mime[f.split('.').pop()]||'application/octet-stream');
 r.setHeader('Cache-Control','no-store');
 // Test pages start many hikes in a row, so hearts are free there. HEARTS=1 (qa/hearts.cjs) keeps the real rule.
 // The daily stamp card opens over the home screen once a day; STAMP=1 (qa/growth.cjs) keeps it.
 if(f==='legends.js'&&!process.env.STAMP)return r.end(fs.readFileSync(p,'utf8')+';Legends.greet=()=>{};');
 r.end(f==='hearts.js'&&!process.env.HEARTS?fs.readFileSync(p,'utf8')+';Hearts.spend=()=>true;':fs.readFileSync(p))
});
module.exports=(port=0)=>new Promise(done=>server.listen(port,'127.0.0.1',()=>done({url:'http://127.0.0.1:'+server.address().port+'/',close:()=>server.close()})));
if(require.main===module)module.exports(Number(process.argv[2]||5270)).then(s=>console.log(s.url));
