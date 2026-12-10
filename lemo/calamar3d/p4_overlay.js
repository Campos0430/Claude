
// ---------------- overlay for this film ----------------
const GRN = '#5dff9c', RED = '#ff5a4a';
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function fitBig(x, s, max, size) { let fs = size; x.font = `900 ${fs}px Mont`; while (x.measureText(s).width > max && fs > 40) { fs -= 4; x.font = `900 ${fs}px Mont`; } return fs; }
function hookText(x, t, loop) {
  const a = loop ? ss(seg(t, 62.55, 62.75)) : fadeOut(t, 3.15, 0.2); if (a <= 0) return;
  const tt = loop ? t - 62.55 + 0.2 : t;
  const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, 820); x.restore();
  shadowText(x, 'SUS NEURONAS', W / 2, 290, '700 54px Inter', ACCC, 'center', a);
  const p = 1.15 - 0.15 * eo(seg(tt, 0, 0.35));
  x.save(); x.translate(W / 2, 470); x.scale(p, p); const f1 = fitBig(x, 'NACEN FUERA', (W - 110) / 1.15, 160); bigNum(x, 'NACEN FUERA', 0, 0, f1, '#fff', a); x.restore();
  const b = loop ? 0 : a * ss(seg(tt, 0.5, 0.7)); const f2 = fitBig(x, 'DEL CEREBRO', W - 110, 160); bigNum(x, 'DEL CEREBRO', W / 2, 470 + f2 + 10, f2, GRN, b);
}
function counter(x, t) { if (t < 9.6 || t > 13.4) return; const a = fadeIn(t, 9.6) * fadeOut(t, 13.2); const k = eio(seg(t, 10.7, 12.6)); const n = Math.max(1, Math.round(Math.pow(200, k)));
  shadowText(x, 'SU CEREBRO CRECE MÁS DE', W / 2, 290, '700 46px Inter', ACCC, 'center', a);
  const done = t > 12.6; const p = done ? 1 + 0.15 * (1 - eo(seg(t, 12.6, 12.9))) : 1; x.save(); x.translate(W / 2, 520); x.scale(p, p); bigNum(x, '×' + n, 0, 0, 230, done ? GRN : '#fff', a); x.restore();
  shadowText(x, 'en sus primeros meses', W / 2, 600, '600 40px Inter', '#fff', 'center', a * fadeIn(t, 10.0)); }
function stamp(x, t, t0, t1, s, col, y = 1250) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1) * ss(seg(t, t0, t0 + .08)); const k = t - t0 < 0.25 ? 1.8 - 0.8 * eo((t - t0) / 0.25) : 1;
  x.save(); x.translate(W / 2, y); x.rotate(-0.08); x.scale(k, k); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 10; x.beginPath(); x.roundRect(-330, -100, 660, 170, 24); x.stroke(); x.restore();
  x.save(); x.translate(W / 2, y); x.rotate(-0.08); x.scale(k, k); shadowText(x, s, 0, 40, '900 110px Mont', col, 'center', a); x.restore(); }
function scan(x, t) { if (t < 15.0 || t > 19.8) return; const a = fadeIn(t, 15.0) * fadeOut(t, 19.6); const y = lerp(650, 1350, (Math.sin((t - 15) * 1.6 - 1.57) + 1) / 2);
  x.save(); x.globalAlpha = a * 0.8; const g = x.createLinearGradient(0, y - 60, 0, y + 6); g.addColorStop(0, 'rgba(93,255,156,0)'); g.addColorStop(1, 'rgba(93,255,156,.35)'); x.fillStyle = g; x.fillRect(80, y - 60, W - 160, 66); x.fillStyle = GRN; x.fillRect(80, y, W - 160, 3); x.restore();
  x.save(); x.globalAlpha = a; x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 3; const c = 46; for (const [px, py, sx, sy] of [[80, 620, 1, 1], [W - 80, 620, -1, 1], [80, 1380, 1, -1], [W - 80, 1380, -1, -1]]) { x.beginPath(); x.moveTo(px, py + sy * c); x.lineTo(px, py); x.lineTo(px + sx * c, py); x.stroke(); } x.restore(); }
function days(x, t) { if (t < 21.8 || t > 25.5) return; const a = fadeIn(t, 21.8) * fadeOut(t, 25.3); const d = 1 + Math.floor(6 * clamp(seg(t, 22.2, 25.0)));
  shadowText(x, 'CÉLULAS MARCADAS', W / 2, 290, '700 46px Inter', GRN, 'center', a);
  bigNum(x, 'DÍA ' + d, W / 2, 480, 180, d === 7 ? GRN : '#fff', a); }
function marker2(x, p, s, a, dx, dy, col = '#fff', pulse = 0) { if (a <= 0 || !p) return; x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], 26 + 10 * pulse, 0, TAU); x.stroke();
  if (s) { x.beginPath(); x.moveTo(p[0] + Math.sign(dx) * 28, p[1] + Math.sign(dy) * 10); x.lineTo(p[0] + dx, p[1] + dy); x.lineTo(p[0] + dx + Math.sign(dx) * 40, p[1] + dy); x.stroke(); } x.restore();
  shadowText(x, s, p[0] + dx + Math.sign(dx) * 52, p[1] + dy + 12, '700 38px Inter', col, dx > 0 ? 'left' : 'right', a); }
function tree(x, t) { if (t < 45.7 || t > 53.5) return; const a = fadeIn(t, 45.7) * fadeOut(t, 53.3); const DY = 200, R0 = [W / 2, 1330 + DY], L = [250, 900 + DY], Rr = [830, 900 + DY];
  x.save(); x.globalAlpha = a * 0.55; x.fillStyle = '#000'; x.beginPath(); x.roundRect(60, 770 + DY, W - 120, 670, 30); x.fill(); x.restore();
  const k = eo(seg(t, 46.2, 47.6)); x.save(); x.globalAlpha = a; x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round';
  x.beginPath(); x.moveTo(R0[0], R0[1]); x.lineTo(R0[0], lerp(R0[1], 1150 + DY, k)); x.stroke();
  if (k > 0.3) { const k2 = eo(seg(t, 46.6, 47.8)); for (const [P, c] of [[L, GRN], [Rr, ACCC]]) { x.strokeStyle = c; x.beginPath(); x.moveTo(R0[0], 1150 + DY); x.quadraticCurveTo(P[0], 1150 + DY, lerp(R0[0], P[0], k2), lerp(1150 + DY, P[1] + 40, k2)); x.stroke(); } }
  x.fillStyle = '#fff'; x.beginPath(); x.arc(R0[0], 1150 + DY, 12, 0, TAU); x.fill(); x.restore();
  bigNum(x, '600 millones de años', W / 2, 1390 + DY, 58, '#fff', a * fadeIn(t, 47.6));
  const b = a * fadeIn(t, 47.9); bigNum(x, 'CALAMARES', L[0], 830 + DY, 62, GRN, b); shadowText(x, 'neuronas desde fuera', L[0], 885 + DY, '600 34px Inter', '#fff', 'center', b);
  bigNum(x, 'NOSOTROS', Rr[0], 830 + DY, 62, ACCC, b); shadowText(x, 'neuronas dentro', Rr[0], 885 + DY, '600 34px Inter', '#fff', 'center', b);
  if (t > 50.0) shadowText(x, '2 caminos hacia un cerebro grande', W / 2, 300, '700 40px Inter', '#fff', 'center', a * fadeIn(t, 50.0)); }
function question(x, t) { if (t < 53.6 || t > 57.0) return; const a = fadeIn(t, 53.65) * fadeOut(t, 56.85);
  shadowText(x, '¿Quién es', W / 2, 330, '900 96px Mont', '#fff', 'center', a); shadowText(x, 'MÁS LISTO?', W / 2, 450, '900 110px Mont', ACCC, 'center', a * fadeIn(t, 54.0));
  for (const [s, cx, t0, hot] of [['CALAMAR', 290, 55.1, 55.2], ['PULPO', 790, 55.9, 56.0]]) { if (t < t0) continue; const b = a * fadeIn(t, t0, .2), on = t > hot && t < hot + 0.45;
    x.save(); x.globalAlpha = b; x.fillStyle = on ? GRN : 'rgba(0,0,0,.55)'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.roundRect(cx - 210, 1290, 420, 130, 65); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, 1378, '900 68px Mont', on ? '#000' : '#fff', 'center', b); } }
function follow(x, t) { if (t < 60.2 || t > 62.4) return; const a = fadeIn(t, 60.25, .2) * fadeOut(t, 62.2, .2);
  x.save(); x.globalAlpha = a; x.fillStyle = ACCC; x.beginPath(); x.roundRect(W / 2 - 230, 1300, 460, 120, 60); x.fill(); x.restore(); shadowText(x, 'SÍGUEME', W / 2, 1384, '900 72px Mont', '#000', 'center', a); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, false); if (t > 62.5) hookText(x, t, true);
  if (t > 6.4 && t < 45.7) { const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760); }
  label(x, t, 3.4, 6.3, 'Autopista de neuronas', 80, 330, { acc: true, size: 48 });
  title(x, t, 6.6, 9.2, 'ESPECIE', 'Calamar colibrí', '', { size: 120 }); label(x, t, 7.3, 9.2, 'Euprymna berryi · 3–5 cm', 80, 560, { size: 38 });
  counter(x, t);
  title(x, t, 13.7, 17.5, 'HARVARD · JOHNS HOPKINS · MBL', '¿Dónde nacen?', '', { size: 120 }); scan(x, t);
  stamp(x, t, 18.9, 19.8, 'CASI NADA', RED);
  title(x, t, 19.95, 21.7, 'PERO…', 'Lo raro', '', { size: 140 }); days(x, t);
  title(x, t, 25.7, 28.9, 'ENTRE LOS OJOS Y EL CEREBRO', '2 órganos', '', { size: 130 });
  if (STATE.aco) { const a = fadeIn(t, 26.5) * fadeOut(t, 33.1); const ps = STATE.aco.map(toScreen); const pu = (t * 1.3) % 1; marker2(x, ps[0], '', a, -90, 140, GRN, pu); marker2(x, ps[1], '', a, 90, 140, GRN, pu); }
  title(x, t, 29.0, 33.1, 'DESCRITOS HACE ~70 AÑOS', 'Función:', '¿?', { size: 120 });
  title(x, t, 33.45, 36.8, 'LOS LLAMAN', 'Fuentes', 'neurales', { size: 130 }); label(x, t, 34.3, 36.8, 'fontes neurales', 80, 620, { size: 36 });
  label(x, t, 36.9, 41.6, '2 chorros por órgano', 80, 330, { acc: true, size: 46 });
  if (STATE.cb) { marker2(x, toScreen(STATE.cb), 'cerebro central', fadeIn(t, 38.4) * fadeOut(t, 41.6), -60, -170, '#fff'); if (t > 39.9) marker2(x, toScreen(STATE.ol), 'lóbulo óptico (vista)', fadeIn(t, 39.9) * fadeOut(t, 41.6), -40, 230, '#fff'); }
  if (STATE.cut && t > 42.2) { const a = fadeIn(t, 42.2, .15) * fadeOut(t, 45.4); const p = toScreen(STATE.cut); x.save(); x.globalAlpha = a; x.strokeStyle = RED; x.lineWidth = 12; x.lineCap = 'round'; const s = 40; x.beginPath(); x.moveTo(p[0] - s, p[1] - s); x.lineTo(p[0] + s, p[1] + s); x.moveTo(p[0] + s, p[1] - s); x.lineTo(p[0] - s, p[1] + s); x.stroke(); x.restore(); }
  title(x, t, 42.0, 45.4, 'SI QUITAS UN TROZO…', 'Ese lado, sin', 'neuronas nuevas', { size: 100 });
  tree(x, t); question(x, t); follow(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 8, 11, 16, 23, 30, 38, 43, 50, 55, 60, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(0.9); look(...cam.position.toArray(), ...tgt.toArray(), 36);
  composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(0,0,0,.65)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 900);
  const f1 = fitBig(x, 'NEURONAS', W - 100, 190); shadowText(x, 'NEURONAS', W / 2, 300, `900 ${f1}px Mont`, '#fff', 'center');
  const f2 = fitBig(x, 'DE FUERA', W - 100, 210); shadowText(x, 'DE FUERA', W / 2, 300 + f2 + 10, `900 ${f2}px Mont`, GRN, 'center');
  const g2 = x.createLinearGradient(0, 1300, 0, 1920); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.7)'); x.fillStyle = g2; x.fillRect(0, 1300, W, 620);
  shadowText(x, 'su cerebro crece más de', W / 2, 1470, '700 50px Inter', '#fff', 'center'); shadowText(x, '×200', W / 2, 1660, '900 200px Mont', ACCC, 'center');
  x.save(); x.fillStyle = 'rgba(0,0,0,.55)'; x.strokeStyle = GRN; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 300, 1720, 600, 100, 50); x.fill(); x.stroke(); x.restore(); shadowText(x, 'en un calamar de 5 cm', W / 2, 1788, '700 46px Inter', '#fff', 'center');
};
window.dbg = t => { update(t); return cam.position.toArray().map(v => v.toFixed(2)).join(','); };
