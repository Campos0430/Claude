// node render.mjs stills t1 t2 ...  |  node render.mjs video FROM TO out.mp4
import http from 'http'; import fs from 'fs'; import path from 'path'; import { spawn } from 'child_process'; import { createRequire } from 'module';
const require = createRequire(import.meta.url); const { chromium } = require('playwright');
const ROOT = path.dirname(new URL(import.meta.url).pathname);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.css': 'text/css', '.jpg': 'image/jpeg', '.png': 'image/png', '.hdr': 'application/octet-stream', '.bin': 'application/octet-stream', '.gltf': 'model/gltf+json' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise(r => srv.listen(0, r)); const port = srv.address().port;
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-compositing'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
const ss = process.env.SS || '1';
await p.goto(`http://localhost:${port}/index.html`);
try { await p.waitForFunction(() => window.READY, null, { timeout: 120000 }); } catch (e) { console.log('ERR', errs); process.exit(1); }
if (errs.length) console.log('ERR', errs.slice(0, 5));
const mode = 'cover';
fs.mkdirSync(ROOT + '/chk', { recursive: true });
if (mode === 'cover') { await p.evaluate(() => { window.coverOverlay = (x,{ big, txt, W, H }) => { x.clearRect(0,0,W,H); const g = x.createLinearGradient(0,0,0,760); g.addColorStop(0,'rgba(3,18,34,.75)'); g.addColorStop(1,'rgba(3,18,34,0)'); x.fillStyle = g; x.fillRect(0,0,W,760); big(x,'100.000',W/2,330,300,'#fff',1); big(x,'SIN DESCANSO',W/2,475,150,'#ff8a78',1);
  const p0 = toS(-1.15,.95,0), p1 = toS(1.08,-1.78,.3), a0 = Math.atan2(p1[1]-p0[1],p1[0]-p0[0]), of = 248, A = [p0[0]-Math.sin(a0)*of,p0[1]+Math.cos(a0)*of], B = [p1[0]-Math.sin(a0)*of,p1[1]+Math.cos(a0)*of], a = Math.atan2(B[1]-A[1],B[0]-A[0]); x.lineCap = 'round'; for (const [c,w] of [['rgba(4,16,30,.85)',22],['#ffd45c',10]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(...A); x.lineTo(...B); for (const p of [A,B]) { x.moveTo(p[0]-Math.sin(a)*34,p[1]+Math.cos(a)*34); x.lineTo(p[0]+Math.sin(a)*34,p[1]-Math.cos(a)*34); } x.stroke(); } x.save(); x.translate((A[0]+B[0])/2-172,(A[1]+B[1])/2+105); x.rotate(0); txt(x,'≈ 12 cm',0,0,'900 82px Mont','#ffd45c'); x.restore(); }; renderCover(); }); await p.screenshot({ path: `${ROOT}/${process.argv[3] || 'portada.png'}` }); await b.close(); srv.close(); process.exit(0); }
if (mode === 'stills') {
  for (const ts of process.argv.slice(3)) { const t0 = Date.now(); await p.evaluate(t => renderFrame(t), parseFloat(ts)); await p.screenshot({ path: `${ROOT}/chk/s_${ts}.jpg`, type: 'jpeg', quality: 88 }); console.log(ts, Date.now() - t0, 'ms'); }
  if (errs.length) console.log('ERR', errs.slice(0, 5));
  await b.close(); srv.close(); process.exit(0);
}
const FPS = 30, from = +process.argv[3], to = +process.argv[4], out = process.argv[5];
const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', `${FPS}`, '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
const t0 = Date.now();
for (let i = from; i < to; i++) {
  await p.evaluate(t => renderFrame(t), i / FPS);
  const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
  if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 60 === 0) console.log(`frame ${i}/${to} ${((Date.now() - t0) / (i - from + 1)).toFixed(0)}ms/f`);
}
ff.stdin.end(); await new Promise(r => ff.on('close', r)); if (errs.length) console.log('ERR', errs.slice(0, 5)); await b.close(); srv.close(); console.log('done');
