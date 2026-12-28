// 게임 파일을 앱에 넣을 www/ 로 복사한다. 원스토어 웹 SDK, 서비스 워커, 홍보 자료는 뺀다
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), GAME = path.join(HERE, '../..'), OUT = path.join(HERE, 'www');
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT);
for (const f of ['assets', 'css', 'js', 'trail.js', 'privacy.html', 'icon-192.png']) fs.cpSync(path.join(GAME, f), path.join(OUT, f), { recursive: true });
fs.copyFileSync(path.join(HERE, 'app-ads.js'), path.join(OUT, 'app-ads.js'));
let h = fs.readFileSync(path.join(GAME, 'index.html'), 'utf8');
const cut = (re, to = '') => { if (!re.test(h)) throw new Error('index.html 에서 못 찾음: ' + re); h = h.replace(re, to); };
cut(/<script type="module">[\s\S]*?<\/script>\s*/);
cut(/<script>if\('serviceWorker'[\s\S]*?<\/script>\s*/);
cut(/<link rel="manifest"[^>]*>\s*/);
cut(/(<script src="js\/boot\.js)/, '<script src="app-ads.js"></script>\n$1');
if (/h5sdk\.onestore/.test(h)) throw new Error('원스토어 SDK 가 남았다');
fs.writeFileSync(path.join(OUT, 'index.html'), h); console.log('www ok');
