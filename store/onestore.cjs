// Makes the ONE store page: the same game files, started through onestore.js. node store/onestore.cjs <folder that holds index.html>
const fs=require('fs'),path=require('path');
const root=path.resolve(process.argv[2]||path.join(__dirname,'../sanhaeng2'));
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');const list=[];
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,s)=>{list.push(s);return ''});
if(list.length<40||/<script/.test(html))throw Error('unexpected page');
const v=list[0].split('?')[1];
html=html.replace('<meta charset=utf-8>','<meta charset=utf-8><base href="../"><meta name="robots" content="noindex">')
 .replace(/env\(safe-area-inset-(top|bottom)\)/g,'var(--safe-$1,env(safe-area-inset-$1))')
 .replace('</html>','<script id="game" type="application/json">'+JSON.stringify(list)+'</script><script type="module" src="onestore.js?'+v+'"></script>\n</html>');
fs.mkdirSync(path.join(root,'onestore'),{recursive:true});fs.writeFileSync(path.join(root,'onestore/index.html'),html);
console.log('onestore/index.html',list.length,'scripts',v);
