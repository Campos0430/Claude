// ---------------- overlay for this film ----------------
const COLD = '#9fd8ff';
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function pill(x, s, cx, cy, a, o = {}) { if (a <= 0) return; const fs = o.size ?? 52; x.save(); x.font = `800 ${fs}px Mont`; const w = x.measureText(s).width + 80; x.globalAlpha = a; x.fillStyle = o.fill ?? 'rgba(255,177,92,.22)'; x.strokeStyle = o.stroke ?? ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(cx - w / 2, cy - fs - 8, w, fs + 46, (fs + 46) / 2); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, cy + 10, `800 ${fs}px Mont`, '#fff', 'center', a); }
function stamp(x, t, t0, t1, l1, l2, cx, cy, rot = -0.08, col = '#ff5a3a') { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); const s = lerp(1.8, 1, k);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.globalAlpha = a * clamp(k * 1.5); x.strokeStyle = col; x.lineWidth = 8; x.font = '900 110px Mont'; const w = Math.max(x.measureText(l1).width, 360) + 70; x.strokeRect(-w / 2, -115, w, l2 ? 240 : 150);
  x.fillStyle = col; x.textAlign = 'center'; x.fillText(l1, 0, 0); if (l2) { x.font = '800 52px Mont'; x.fillText(l2, 0, 88); } x.restore(); }
function rect2(x, a, b, col, a0, lw = 4, dash = null) { if (a0 <= 0) return; const p = toScreen(a), q = toScreen(b); x.save(); x.globalAlpha = a0; x.strokeStyle = col; x.lineWidth = lw; if (dash) x.setLineDash(dash); x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 8; x.strokeRect(Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])); x.restore(); return [p, q]; }
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// hook: 300 MILLONES de estrellas · en 1 imagen
function hookText(x, t, t0, tImg, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? eo(seg(t, 0, 0.3)) * 0.12 + 0.88 : eo(seg(t, t0, t0 + .35));
  x.save(); x.translate(W / 2, 400); x.scale(pop, pop); shadowText(x, '300', 0, 0, '900 260px Mont', '#ffffff', 'center', a); x.restore();
  x.save(); x.translate(W / 2, 540); x.scale(pop, pop); shadowText(x, 'MILLONES', 0, 0, '900 150px Mont', '#ffffff', 'center', a); x.restore();
  shadowText(x, 'DE ESTRELLAS', W / 2, 630, '800 76px Mont', ACCC, 'center', a);
  if (t >= tImg) { const b = a * fadeIn(t, tImg, .2); const k = eo(seg(t, tImg, tImg + 0.3)); x.save(); x.translate(W / 2, 790); x.scale(lerp(1.4, 1, k), lerp(1.4, 1, k)); pill(x, 'EN UNA SOLA IMAGEN', 0, 0, b, { size: 62, fill: 'rgba(0,0,0,.55)', stroke: ACCC }); x.restore(); } }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // A + loop
  hookText(x, t, -1, 2.82, 4.45); hookText(x, t, 60.7, 61.0, 99);
  label(x, t, 0.3, 4.45, 'Recreación 3D', W / 2, 1600, { size: 26, align: 'center' });
  // B
  title(x, t, 4.8, 9.3, 'NASA · TELESCOPIO ROMAN', 'El corazón de', 'la Vía Láctea', { size: 104 });
  label(x, t, 6.4, 9.3, 'Mosaico de 28 tomas', 80, 560, { acc: true, size: 42 });
  if (t > 7.4 && t < 9.45 && STATE.rom) { const a = fadeIn(t, 7.45) * fadeOut(t, 9.3); const p = toScreen(STATE.rom); marker(x, [clamp(p[0], 120, W - 120), clamp(p[1], 900, 1450)], 'Roman', a, -1); }
  // C
  title(x, t, 9.6, 12.1, 'A MÁXIMA RESOLUCIÓN', 'Para verla', 'entera…', { size: 120 });
  if (t > 12.2 && t < 17.5) { const a = fadeIn(t, 12.25) * fadeOut(t, 17.35); const n = 500000 * eio(seg(t, 12.3, 14.6)); const k = fadeOut(t, 14.7, 0.25);
    shadowText(x, 'MÁS DE', 80, 240, '600 36px Inter', ACCC, 'left', a * k); bigNum(x, fmt(n), 80, 400, 170, '#fff', a * k, 'left'); shadowText(x, 'TELEVISORES 4K', 80, 490, '900 80px Mont', COLD, 'left', a * k);
    if (t > 14.8) { const b = a * fadeIn(t, 14.85, .2); const kk = eo(seg(t, 14.85, 15.15)); x.save(); x.translate(80, 400); x.scale(lerp(1.3, 1, kk), lerp(1.3, 1, kk)); shadowText(x, '45', 0, 0, '900 220px Mont', '#ffd27a', 'left', b); x.restore(); shadowText(x, 'MANZANAS', 80, 500, '900 104px Mont', '#ffffff', 'left', b); shadowText(x, 'de ciudad', 80, 570, '600 46px Inter', '#ffffff', 'left', b); } }
  label(x, t, 12.3, 17.35, 'Recreación · escala aproximada', W / 2, 1600, { size: 26, align: 'center' });
  // D
  if (t > 17.7 && t < 20.2) { const a = fadeIn(t, 17.75) * fadeOut(t, 20.05); shadowText(x, '¿CUÁNTO', W / 2, 330, '900 120px Mont', '#fff', 'center', a); shadowText(x, 'TARDÓ?', W / 2, 460, '900 120px Mont', '#fff', 'center', a);
    const h = Math.min(23, 23 * eo(seg(t, 18.0, 18.95))); shadowText(x, `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')} h`, W / 2, 1300, '900 120px Mont', COLD, 'center', a * (t < 18.98 ? 1 : 0.35)); }
  stamp(x, t, 18.98, 20.05, '< 1 DÍA', '', W / 2, 1060, -0.07, ACCC);
  if (t > 20.2 && t < 23.3 && STATE.tile) { const a = fadeIn(t, 20.25) * fadeOut(t, 23.15); const r = rect2(x, STATE.tile[0], STATE.tile[1], '#ffffff', a, 5);
    const h = rect2(x, STATE.hub[0], STATE.hub[1], ACCC, a * fadeIn(t, 21.3, .25), 4);
    if (r) shadowText(x, '1 toma de Roman', Math.min(r[0][0], r[1][0]) + 10, Math.min(r[0][1], r[1][1]) - 18, '600 38px Inter', '#fff', 'left', a);
    if (h && t > 21.3) shadowText(x, 'Hubble', Math.max(h[0][0], h[1][0]) + 14, Math.min(h[0][1], h[1][1]) + 30, '600 38px Inter', ACCC, 'left', a * fadeIn(t, 21.35));
    shadowText(x, '100 VECES', 80, 330, '900 120px Mont', '#fff', 'left', a); shadowText(x, 'MÁS CIELO', 80, 450, '900 120px Mont', COLD, 'left', a); shadowText(x, 'que las cámaras del Hubble', 80, 520, '600 40px Inter', '#fff', 'left', a); }
  // E1
  if (t > 23.4 && t < 27.88) { const a = fadeIn(t, 23.45) * fadeOut(t, 27.7); shadowText(x, 'PERO LO RARO', 80, 260, '600 40px Inter', ACCC, 'left', a);
    if (t > 25.05) { const b = a * fadeIn(t, 25.1); shadowText(x, 'Puede apagar', 80, 380, '900 104px Mont', '#fff', 'left', b); shadowText(x, 'una estrella', 80, 490, '900 104px Mont', COLD, 'left', b); } }
  // E2
  if (t > 27.9 && t < 31.5) { const a = fadeIn(t, 27.95) * fadeOut(t, 31.35); shadowText(x, 'BETA CARINAE', 80, 300, '900 100px Mont', '#fff', 'left', a);
    if (t > 29.8) shadowText(x, 'a 113 años luz', 80, 380, '600 52px Inter', COLD, 'left', a * fadeIn(t, 29.85)); }
  // F1
  title(x, t, 31.55, 34.9, 'ESPEJOS DEFORMABLES', 'Se ajustan a', '1/10 de átomo', { size: 104 });
  label(x, t, 32.2, 34.9, 'miles de pistones diminutos', 80, 1420, { acc: true, size: 40 });
  label(x, t, 31.6, 34.9, 'Recreación · sin escala', W / 2, 1600, { size: 26, align: 'center' });
  // F2
  if (t > 35.0 && t < 39.4) { const a = fadeIn(t, 35.05) * fadeOut(t, 39.25); const off = STATE.off ?? 0; const v = t < 38.6 ? 90 + 9.9999 * Math.pow(off, 0.5) : 99.9999;
    shadowText(x, 'TAPÓ MÁS DEL', W / 2, 270, '600 40px Inter', ACCC, 'center', a); bigNum(x, `${v.toFixed(4).replace('.', ',')} %`, W / 2, 430, 150, '#fff', a); shadowText(x, 'de su luz', W / 2, 510, '800 60px Mont', COLD, 'center', a); }
  // G
  if (t > 39.5 && t < 46.2) { const a = fadeIn(t, 39.55) * fadeOut(t, 46.05);
    if (t < 44.2) { shadowText(x, 'Una estrella brilla', 80, 280, '800 64px Mont', '#fff', 'left', a); bigNum(x, 'CIENTOS DE', 80, 400, 110, ACCC, a * fadeIn(t, 40.5), 'left'); bigNum(x, 'MILLONES', 80, 510, 110, ACCC, a * fadeIn(t, 41.0), 'left'); shadowText(x, 'de veces más que sus planetas', 80, 580, '600 42px Inter', '#fff', 'left', a * fadeIn(t, 41.8)); }
    else { const b = fadeIn(t, 44.25); shadowText(x, 'Si la apagas…', 80, 380, '900 100px Mont', '#fff', 'left', a * b); if (t > 45.45) shadowText(x, '…aparecen', 80, 500, '900 100px Mont', COLD, 'left', a * fadeIn(t, 45.5)); }
    if (STATE.pl && t > 45.4) { const c = a * fadeIn(t, 45.45); const p = toScreen(STATE.pl); marker(x, p, 'planeta', c, -1, (t * 1.5) % 1); }
    label(x, t, 39.6, 46.05, 'Esquema · brillo y distancias sin escala', W / 2, 1600, { size: 26, align: 'center' }); }
  // H
  if (t > 46.4 && t < 51.0) { const a = fadeIn(t, 46.45) * fadeOut(t, 50.85); const n = 100000 * eio(seg(t, 46.8, 50.3));
    shadowText(x, 'EN 5 AÑOS DE MISIÓN', 80, 260, '600 40px Inter', ACCC, 'left', a); bigNum(x, fmt(n), 80, 420, 170, '#fff', a, 'left'); shadowText(x, 'PLANETAS', 80, 520, '900 100px Mont', COLD, 'left', a); shadowText(x, 'espera encontrar', 80, 590, '600 42px Inter', '#fff', 'left', a);
    PL_MARKS.forEach(m => { if (t < m.t) return; const p = toScreen(m.p); if (p[1] < 650 || p[1] > 1600) return; const k = t - m.t; x.save(); x.globalAlpha = a * Math.min(1, k * 4) * 0.9; x.strokeStyle = COLD; x.lineWidth = 2.5; x.beginPath(); x.arc(p[0], p[1], 9 + 26 * Math.exp(-k * 4), 0, TAU); x.stroke(); x.restore(); });
    label(x, t, 46.6, 50.85, 'Previsión de la NASA', W / 2, 1600, { size: 26, align: 'center' }); }
  // I
  if (t > 51.0 && t < 56.1) { const a = fadeIn(t, 51.05) * fadeOut(t, 55.95);
    shadowText(x, '¿Qué buscarías', W / 2, 330, '900 104px Mont', '#fff', 'center', a); shadowText(x, 'tú?', W / 2, 450, '900 120px Mont', ACCC, 'center', a);
    pill(x, 'Planetas', W / 2, 1150, a * fadeIn(t, 53.2, .25), { size: 52, fill: 'rgba(0,0,0,.6)', stroke: COLD });
    pill(x, 'Agujeros negros', W / 2, 1290, a * fadeIn(t, 54.15, .25), { size: 52, fill: 'rgba(0,0,0,.6)', stroke: COLD });
    pill(x, 'Galaxias', W / 2, 1430, a * fadeIn(t, 55.0, .25), { size: 52, fill: 'rgba(0,0,0,.6)', stroke: COLD }); }
  // J
  if (t > 56.3 && t < 60.6) { const a = fadeIn(t, 56.35) * fadeOut(t, 60.45); pill(x, 'Sígueme: una cada día', W / 2, 1480, a, { size: 46, fill: 'rgba(0,0,0,.6)' }); }
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 6, 12, 19, 25, 29, 33, 37, 42, 48, 53, 0]) renderFrame(tw); window.READY = true;
// cover: inside the core, the big number, scale with TVs
window.renderCover = () => {
  update(1.6); fly(1.6); bloom.strength = 0.6; composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 900);
  shadowText(x, '300', W / 2, 400, '900 300px Mont', '#ffffff', 'center'); shadowText(x, 'MILLONES', W / 2, 560, '900 170px Mont', '#ffffff', 'center'); shadowText(x, 'DE ESTRELLAS', W / 2, 660, '800 82px Mont', ACCC, 'center');
  pill(x, 'EN UNA SOLA IMAGEN', W / 2, 820, 1, { size: 62, fill: 'rgba(0,0,0,.6)', stroke: ACCC });
  const g2 = x.createLinearGradient(0, 1300, 0, 1540); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g2; x.fillRect(0, 1300, W, 240); x.fillStyle = 'rgba(0,0,0,.85)'; x.fillRect(0, 1540, W, H - 1540);
  shadowText(x, 'PARA VERLA ENTERA HARÍAN FALTA MÁS DE', W / 2, 1620, '700 40px Inter', COLD, 'center'); let fs = 96; x.font = `900 ${fs}px Mont`; while (x.measureText('MEDIO MILLÓN DE TELES 4K').width > W - 90) { fs -= 2; x.font = `900 ${fs}px Mont`; } shadowText(x, 'MEDIO MILLÓN DE TELES 4K', W / 2, 1740, `900 ${fs}px Mont`, '#fff', 'center'); shadowText(x, 'a máxima resolución · telescopio Roman (NASA)', W / 2, 1815, '600 36px Inter', 'rgba(255,255,255,.85)', 'center');
};
