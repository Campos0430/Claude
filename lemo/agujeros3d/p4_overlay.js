// ---------------- overlay for this film ----------------
const COLD = '#9fd8ff', RED = '#ff6a3a';
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function pill(x, s, cx, cy, a, o = {}) { if (a <= 0) return; const fs = o.size ?? 52; x.save(); x.font = `800 ${fs}px Mont`; const w = x.measureText(s).width + 80; x.globalAlpha = a; x.fillStyle = o.fill ?? 'rgba(255,177,92,.22)'; x.strokeStyle = o.stroke ?? ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(cx - w / 2, cy - fs - 8, w, fs + 46, (fs + 46) / 2); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, cy + 10, `800 ${fs}px Mont`, '#fff', 'center', a); }
function stamp(x, t, t0, t1, l1, l2, cx, cy, rot = -0.08, col = '#ff5a3a', fs1 = 110) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); const s = lerp(1.8, 1, k);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.globalAlpha = a * clamp(k * 1.5); x.strokeStyle = col; x.lineWidth = 8; x.font = `900 ${fs1}px Mont`; const w = Math.max(x.measureText(l1).width, 360) + 70; x.strokeRect(-w / 2, -fs1 - 5, w, l2 ? fs1 + 130 : fs1 + 40);
  x.fillStyle = col; x.textAlign = 'center'; x.fillText(l1, 0, 0); if (l2) { x.font = '800 52px Mont'; x.fillText(l2, 0, 88); } x.restore(); }
const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function arrow(x, p, q, col, a, lw = 6) { if (a <= 0) return; const ang = Math.atan2(q[1] - p[1], q[0] - p[0]); x.save(); x.globalAlpha = a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = lw; x.lineCap = 'round'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 10;
  x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0] - Math.cos(ang) * 20, q[1] - Math.sin(ang) * 20); x.stroke(); x.beginPath(); x.moveTo(q[0], q[1]); x.lineTo(q[0] - Math.cos(ang - 0.45) * 36, q[1] - Math.sin(ang - 0.45) * 36); x.lineTo(q[0] - Math.cos(ang + 0.45) * 36, q[1] - Math.sin(ang + 0.45) * 36); x.closePath(); x.fill(); x.restore(); }
// hook: «A 14 MILLONES DE KM/H» — on screen from frame 0
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .2)) * fadeOut(t, t1); const pop = t0 <= 0 ? eo(seg(t, 0, 0.3)) * 0.1 + 0.9 : eo(seg(t, t0, t0 + .3)) * 0.1 + 0.9;
  shadowText(x, 'AGUJERO NEGRO A LA FUGA', W / 2, 250, '700 44px Inter', ACCC, 'center', a);
  x.save(); x.translate(W / 2, 470); x.scale(pop, pop); shadowText(x, '14', 0, 0, '900 250px Mont', '#ffffff', 'center', a); x.restore();
  x.save(); x.translate(W / 2, 600); x.scale(pop, pop); shadowText(x, 'MILLONES', 0, 0, '900 140px Mont', '#ffffff', 'center', a); x.restore();
  shadowText(x, 'DE KM/H', W / 2, 700, '900 96px Mont', ACCC, 'center', a); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // top gradient so the white type always reads over the bright disc
  const tg = x.createLinearGradient(0, 0, 0, 820); tg.addColorStop(0, 'rgba(0,0,0,.45)'); tg.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = tg; x.fillRect(0, 0, W, 820);
  // A: hook (and again in the last beat, for the loop)
  hookText(x, t, -1, T.b - 0.5); hookText(x, t, T.end - 0.75, 99);
  label(x, t, 0.4, T.c - 0.3, 'Recreación 3D', W / 2, 1600, { size: 26, align: 'center' });
  // B: the speed
  if (t > T.b - 0.2 && t < T.c) { const a = fadeIn(t, T.b - 0.12) * fadeOut(t, T.c - 0.3); const n = 14000000 * eio(seg(t, T.b, T.b + 1.6));
    shadowText(x, 'HASTA UNOS', 80, 270, '700 40px Inter', ACCC, 'left', a); bigNum(x, fmt(n), 80, 420, 150, '#fff', a, 'left'); shadowText(x, 'KM/H', 80, 510, '900 90px Mont', COLD, 'left', a);
    shadowText(x, '≈ 4.000 km/s · máximo en simulaciones', 80, 580, '600 38px Inter', '#fff', 'left', a * fadeIn(t, T.b + 1.2)); }
  // C: the merger and the kick
  title(x, t, T.c + 0.05, T.cWave - 0.2, 'QUÉ LA PROVOCA', 'Dos gigantes', 'se fusionan', { size: 110 });
  if (t > T.cWave - 0.1 && t < T.d && STATE.waveDir) { const a = fadeIn(t, T.cWave) * fadeOut(t, T.d - 0.3);
    shadowText(x, 'ONDAS', 80, 300, '900 104px Mont', '#fff', 'left', a); shadowText(x, 'GRAVITACIONALES', 80, 400, '900 86px Mont', COLD, 'left', a);
    const p0 = toScreen(STATE.waveDir); const p = [clamp(p0[0], 330, W - 140), clamp(p0[1], 700, 1350)]; const b = a * fadeIn(t, T.cWave + 0.9); arrow(x, [p[0] - 130, p[1]], [Math.min(p[0] + 90, W - 40), p[1]], COLD, b); shadowText(x, 'más ondas', Math.min(p[0] - 120, W - 330), p[1] - 30, '700 42px Inter', COLD, 'left', b); }
  if (STATE.kick && t < T.d) { const a = fadeIn(t, T.cKick - 0.1, .2) * fadeOut(t, T.d - 0.3); const p = toScreen(STATE.kick); arrow(x, [p[0] + 40, p[1] + 150], [p[0] - 220, p[1] + 150], ACCC, a, 8); shadowText(x, 'PATADA', p[0] - 90, p[1] + 230, '900 64px Mont', ACCC, 'center', a); }
  label(x, t, T.c + 0.3, T.d - 0.3, 'Esquema · ondas exageradas', W / 2, 1600, { size: 26, align: 'center' });
  // D: but the weird thing: a pendulum
  if (t > T.d && t < T.dPend + 0.1) { const a = fadeIn(t, T.d + 0.05) * fadeOut(t, T.dPend); shadowText(x, 'PERO LO RARO', W / 2, 330, '900 110px Mont', '#fff', 'center', a); shadowText(x, 'VIENE AHORA', W / 2, 450, '900 110px Mont', ACCC, 'center', a); }
  title(x, t, T.dPend + 0.15, T.e - 0.2, 'SI NO ESCAPA DE SU GALAXIA…', 'Va y viene,', 'como un péndulo', { size: 104 });
  if (STATE.qso && t > T.dPend && t < T.e) { const a = fadeIn(t, T.dPend + 0.5) * fadeOut(t, T.e - 0.3); const p = toScreen(STATE.qso); marker(x, p, 'agujero negro', a, p[0] < W / 2 ? 1 : -1); }
  label(x, t, T.d + 0.3, T.f - 0.3, 'Recreación · sin escala', W / 2, 1600, { size: 26, align: 'center' });
  // E: fastest in the dusty centre — speed gauge follows the swing
  if (t > T.e && t < T.f) { const a = fadeIn(t, T.e + 0.05) * fadeOut(t, T.f - 0.3);
    shadowText(x, 'MÁS RÁPIDO', 80, 300, '900 110px Mont', '#fff', 'left', a); shadowText(x, 'EN EL CENTRO', 80, 410, '900 96px Mont', ACCC, 'left', a);
    if (t > WS(72)) shadowText(x, '…donde hay más polvo', 80, 480, '600 46px Inter', '#fff', 'left', a * fadeIn(t, WS(72)));
    gauge(x, 'velocidad', STATE.speed ?? 0, 80, 1300, a); }
  // F: the 2016 prediction: faster → redder
  title(x, t, T.f + 0.05, T.fQ - 0.2, 'PREDICCIÓN · HUNGRÍA (ELTE) · 2016', 'Hace 10 años', 'dijeron…', { size: 110 });
  if (t > T.fQ - 0.1 && t < T.fRed) { const a = fadeIn(t, T.fQ) * fadeOut(t, T.fRed - 0.25); shadowText(x, 'CUÁSAR', 80, 330, '900 120px Mont', '#fff', 'left', a); shadowText(x, '= galaxia con el agujero', 80, 400, '600 46px Inter', '#fff', 'left', a); shadowText(x, '«encendido»', 80, 460, '600 46px Inter', ACCC, 'left', a); }
  if (t > T.fRed - 0.1 && t < T.g) { const a = fadeIn(t, T.fRed) * fadeOut(t, T.g - 0.3); shadowText(x, 'MÁS RÁPIDO', 80, 320, '900 110px Mont', '#fff', 'left', a); shadowText(x, '= MÁS ROJO', 80, 440, '900 110px Mont', RED, 'left', a);
    gauge(x, 'velocidad', STATE.speed ?? 0, 80, 1240, a); colorBar(x, STATE.red ?? 0, 80, 1360, a); }
  if (STATE.qso && t > T.f && t < T.g) { const a = fadeIn(t, T.f + 0.6) * fadeOut(t, T.g - 0.3); const p = toScreen(STATE.qso); marker(x, [clamp(p[0], 200, W - 200), p[1]], 'cuásar', a * 0.9, p[0] < W / 2 ? 1 : -1); }
  // G: the data
  if (t > T.g && t < T.h) { const a = fadeIn(t, T.g + 0.05) * fadeOut(t, T.h - 0.25); const n = 100000 * eio(seg(t, T.g + 0.2, T.g + 2.6));
    shadowText(x, 'SLOAN DIGITAL SKY SURVEY', 80, 250, '700 36px Inter', ACCC, 'left', a); bigNum(x, (t < T.g + 2.6 ? '' : '+') + fmt(n), 80, 400, 150, '#fff', a, 'left'); shadowText(x, 'CUÁSARES', 80, 490, '900 90px Mont', COLD, 'left', a);
    if (STATE.axis && t < T.gBars + 0.5) { const b = a * fadeOut(t, T.gBars) * fadeIn(t, T.g + 2.4); const p = toScreen(STATE.axis[0]), q = toScreen(STATE.axis[1]); shadowText(x, 'velocidad →', p[0] - 10, p[1] + 60, '700 40px Inter', COLD, 'right', b); shadowText(x, '↑ más rojo', q[0], q[1] - 20, '700 40px Inter', RED, 'left', b); }
    if (STATE.bars && t > T.gBars + 0.2) { const b = a * fadeIn(t, T.gBars + 0.3); const p = toScreen(STATE.bars[0]), q = toScreen(STATE.bars[1]);
      shadowText(x, '6 %', p[0], p[1] - 30, '900 72px Mont', '#cfe6ff', 'center', b); const bs = toScreen(STATE.bars[2]); shadowText(x, 'lentos', p[0], bs[1] + 60, '700 40px Inter', '#cfe6ff', 'center', b);
      if (t > T.gX3 - 0.9) { const c = a * fadeIn(t, T.gX3 - 0.8); shadowText(x, '20 %', q[0], q[1] - 30, '900 72px Mont', '#ffc2a8', 'center', c); shadowText(x, 'más rápidos', q[0], toScreen(STATE.bars[2])[1] + 60, '700 40px Inter', '#ffc2a8', 'center', c); }
      label(x, t, T.gBars + 0.4, T.h - 0.3, 'cuásares muy tapados por polvo', W / 2, 600, { size: 40, align: 'center', acc: true }); }
    label(x, t, T.g + 0.3, T.h - 0.3, 'Esquema · datos de Bécsy et al., MNRAS 2026', W / 2, 1640, { size: 26, align: 'center' }); }
  if (STATE.bars) { const q = toScreen(STATE.bars[0]); stamp(x, t, T.gX3, T.h - 0.25, '×3', '', q[0], q[1] - 230, -0.08, ACCC, 130); }
  // H: a clue, not a proof; about half
  stamp(x, t, T.h + 0.05, T.hHalf - 0.2, 'PISTA', 'NO PRUEBA', W / 2, 520, -0.07, '#ff5a3a');
  if (t > T.hHalf - 0.1 && t < T.i) { const a = fadeIn(t, T.hHalf) * fadeOut(t, T.i - 0.25); shadowText(x, 'SI SE CONFIRMA…', 80, 270, '700 42px Inter', ACCC, 'left', a);
    bigNum(x, '≈ LA MITAD', 80, 400, 120, '#fff', a * fadeIn(t, WS(135)), 'left'); shadowText(x, 'con una fusión reciente', 80, 480, '700 52px Inter', '#ffd27a', 'left', a * fadeIn(t, WS(139)));
    label(x, t, WS(139), T.i - 0.25, 'estimación muy incierta', 80, 580, { size: 38 }); }
  // I: the question
  if (t > T.i && t < T.j) { const a = fadeIn(t, T.i + 0.05) * fadeOut(t, T.j - 0.15);
    shadowText(x, '¿HA REBOTADO', W / 2, 320, '900 104px Mont', '#fff', 'center', a); shadowText(x, 'EL DE LA', W / 2, 430, '900 104px Mont', '#fff', 'center', a); shadowText(x, 'VÍA LÁCTEA?', W / 2, 545, '900 112px Mont', ACCC, 'center', a);
    if (STATE.sgr) { const p = toScreen(STATE.sgr); marker(x, p, 'Sagitario A*', a * fadeIn(t, T.i + 0.8), 1, (t * 1.2) % 1); }
    pill(x, 'Responde: sí / no 👇', W / 2, 1480, a * fadeIn(t, T.i + 1.0), { size: 46, fill: 'rgba(0,0,0,.6)', stroke: COLD }); }
  // J: subscribe
  if (t > T.j + 0.1 && t < T.end - 0.8) { const a = fadeIn(t, T.j + 0.15) * fadeOut(t, T.end - 0.95); pill(x, 'Sígueme: una cada día', W / 2, 1480, a, { size: 46, fill: 'rgba(0,0,0,.6)' }); }
  subs(x, t);
}
function gauge(x, name, v, X, Y, a) { if (a <= 0) return; const w = 560; x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(X - 14, Y - 66, w + 28, 100); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X, Y, w, 18);
  const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#9fd8ff'); g.addColorStop(1, '#ffb15c'); x.fillStyle = g; x.fillRect(X, Y, w * clamp(v), 18); x.restore(); shadowText(x, name, X, Y - 18, '700 36px Inter', '#fff', 'left', a); }
function colorBar(x, v, X, Y, a) { if (a <= 0) return; const w = 560; x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(X - 14, Y - 66, w + 28, 100); const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#cfe0ff'); g.addColorStop(0.5, '#ffd08a'); g.addColorStop(1, '#ff4a20'); x.fillStyle = g; x.fillRect(X, Y, w, 18);
  x.fillStyle = '#fff'; x.beginPath(); x.arc(X + w * clamp(v), Y + 9, 15, 0, TAU); x.fill(); x.restore(); shadowText(x, 'color', X, Y - 18, '700 36px Inter', '#fff', 'left', a); }
function renderFrame(t) { update(t); SKY.position.copy(cam.position); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [0.5, T.b + 1, T.cWave + 1, T.cMerge + 0.5, T.dPend + 1, T.e + 1, T.f + 2, T.g + 2, T.gX3, T.h + 1, T.i + 1, T.j + 1, 0]) renderFrame(tw); window.READY = true;
// cover: the runaway hole, big number, the far galaxy for scale
window.renderCover = () => {
  const s = 0.62; only(RUN); SKY.visible = true; const p = runPos(s); BH1.position.copy(p); BH1.rotation.set(0.32, 0, -0.18); BH1.setT(3.1, 0.9); TR1.visible = false;
  look(p.x + 9, p.y + 3.2, p.z + 27, p.x - 1.5, p.y - 1.2, p.z, 40, -0.06); SKY.position.copy(cam.position); bloom.strength = 0.6; composer.render();
  const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 900);
  shadowText(x, 'HASTA', W / 2, 200, '900 110px Mont', ACCC, 'center'); shadowText(x, '14', W / 2, 430, '900 270px Mont', '#ffffff', 'center'); shadowText(x, 'MILLONES', W / 2, 560, '900 170px Mont', '#ffffff', 'center'); shadowText(x, 'KM/H', W / 2, 690, '900 130px Mont', ACCC, 'center');
  const g2 = x.createLinearGradient(0, 1380, 0, 1560); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g2; x.fillRect(0, 1380, W, 180); x.fillStyle = 'rgba(0,0,0,.85)'; x.fillRect(0, 1560, W, H - 1560);
  shadowText(x, 'UN AGUJERO NEGRO DE', W / 2, 1650, '700 44px Inter', COLD, 'center'); shadowText(x, 'MILLONES DE SOLES', W / 2, 1760, '900 96px Mont', '#fff', 'center'); shadowText(x, 'pateado tras una fusión · recreación', W / 2, 1830, '600 34px Inter', 'rgba(255,255,255,.8)', 'center');
};
