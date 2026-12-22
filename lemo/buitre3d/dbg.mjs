import http from 'http'; import fs from 'fs'; import path from 'path'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.html') ? 'text/html' : f.endsWith('.json')?'application/json':f.endsWith('.css')?'text/css':'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); const errs=[]; p.on('pageerror', e => errs.push(e.message));
await p.goto(`http://localhost:${port}/index.html`); await p.waitForFunction(() => window.READY, null, { timeout: 120000 });
const views = JSON.parse(process.argv[2]);
for (const [name, code] of Object.entries(views)) { await p.evaluate(c => { eval("with(window.DBG){" + c + "}"); }, code); await p.screenshot({ path: `${ROOT}/chk/d_${name}.jpg`, type: 'jpeg', quality: 85 }); }
console.log(errs.slice(0,3)); await b.close(); srv.close();
