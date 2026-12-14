// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function pill(x, s, cx, cy, a, o = {}) { if (a <= 0) return; const fs = o.size ?? 52; x.save(); x.font = `800 ${fs}px Mont`; const w = x.measureText(s).width + 80; x.globalAlpha = a; x.fillStyle = o.fill ?? 'rgba(255,177,92,.22)'; x.strokeStyle = o.stroke ?? ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(cx - w / 2, cy - fs - 8, w, fs + 46, (fs + 46) / 2); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, cy + 10, `800 ${fs}px Mont`, '#fff', 'center', a); }
function stamp(x, t, t0, t1, l1, l2, cx, cy, rot = -0.08, col = '#ff5a3a') { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); const s = lerp(1.8, 1, k);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.globalAlpha = a * clamp(k * 1.5); x.strokeStyle = col; x.lineWidth = 8; x.font = '900 110px Mont'; const w = Math.max(x.measureText(l1).width, 360) + 70; x.strokeRect(-w / 2, -115, w, l2 ? 240 : 150);
  x.fillStyle = col; x.textAlign = 'center'; x.fillText(l1, 0, 0); if (l2) { x.font = '800 52px Mont'; x.fillText(l2, 0, 88); } x.restore(); }
function arrow(x, p0, p1, a, col = '#fff', w = 5) { if (a <= 0) return; const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); x.save(); x.globalAlpha = a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = w; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0] - 20 * Math.cos(ang), p1[1] - 20 * Math.sin(ang)); x.stroke(); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p1[0] - 30 * Math.cos(ang - 0.4), p1[1] - 30 * Math.sin(ang - 0.4)); x.lineTo(p1[0] - 30 * Math.cos(ang + 0.4), p1[1] - 30 * Math.sin(ang + 0.4)); x.closePath(); x.fill(); x.restore(); }
// hook: 430 °C … and ice
function hookText(x, t, t0, tIce, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? eo(seg(t, 0, 0.25)) * 0.15 + 0.85 : eo(seg(t, t0, t0 + .35));
  shadowText(x, 'MERCURIO', W / 2, 230, '700 52px Inter', '#ffffff', 'center', a);
  x.save(); x.translate(W / 2, 430); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, '430 °C', 0, 0, '900 200px Mont', ACCC, 'center', a); x.restore();
  if (t >= tIce) { const b = a * fadeIn(t, tIce, .2); const k = eo(seg(t, tIce, tIce + 0.3)); x.save(); x.translate(W / 2, 610); x.scale(lerp(1.4, 1, k), lerp(1.4, 1, k)); shadowText(x, '…Y HIELO', 0, 0, '900 150px Mont', ICE, 'center', b); x.restore(); } }
function question(x, t) { if (t < 47.65 || t > 49.6) return; const a = fadeIn(t, 47.7) * fadeOut(t, 49.4);
  shadowText(x, '¿Sabías que', W / 2, 300, '900 100px Mont', '#fff', 'center', a); shadowText(x, 'Mercurio', W / 2, 410, '900 100px Mont', '#fff', 'center', a * fadeIn(t, 48.1)); shadowText(x, 'tiene hielo?', W / 2, 520, '900 110px Mont', ICE, 'center', a * fadeIn(t, 48.6));
  pill(x, 'Sí o no · en comentarios', W / 2, 1480, a * fadeIn(t, 48.8), { size: 40, fill: 'rgba(0,0,0,.7)', stroke: ICE }); }
function speedo(x, t, v) { if (t < 21.6 || t > 25.8) return; const a = fadeIn(t, 21.75) * fadeOut(t, 25.6); const X = 140, Y = 1590, Wd = 800;
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(X - 40, Y - 110, Wd + 80, 190, 24); x.fill(); x.restore();
  shadowText(x, 'VELOCIDAD DE LA NAVE', X, Y - 50, '600 34px Inter', ACCC, 'left', a);
  x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X, Y, Wd, 34); const g = x.createLinearGradient(X, 0, X + Wd, 0); g.addColorStop(0, '#ffd27a'); g.addColorStop(1, '#ff5a3a'); x.fillStyle = g; x.fillRect(X, Y, Wd * v, 34); x.restore(); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // A + loop
  hookText(x, t, -1, 2.56, 3.75); hookText(x, t, 54.3, t < 56.2 ? 54.3 : 99, 99);
  if (t > 50.4 && t < 54.2) { const a = fadeIn(t, 50.5) * fadeOut(t, 54.0); pill(x, 'Sígueme: una cada día', W / 2, 1480, a, { size: 46, fill: 'rgba(0,0,0,.6)' }); }
  // B
  title(x, t, 4.0, 6.0, 'EL MÁS CERCANO', 'Pegado', 'al Sol', { size: 120 });
  if (t > 4.4 && t < 6.05 && STATE.mer) { const a = fadeIn(t, 4.5) * fadeOut(t, 5.85); const p0 = toScreen(STATE.sun), p1 = toScreen(STATE.mer); const m = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
    x.save(); x.globalAlpha = a; x.setLineDash([12, 10]); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); x.restore();
    label(x, t, 4.6, 5.85, '46–70 millones de km', W / 2, 1420, { acc: true, size: 42, align: 'center' }); }
  label(x, t, 4.2, 5.9, 'Esquema · tamaños sin escala', W / 2, 1600, { size: 26, align: 'center' });
  // C
  title(x, t, 6.3, 10.3, 'CRÁTERES DE LOS POLOS', 'Aquí nunca', 'sale el Sol', { size: 110 });
  if (t > 8.7 && t < 10.4 && STATE.cr) { const a = fadeIn(t, 8.8) * fadeOut(t, 10.2); marker(x, toScreen(STATE.cr), 'sombra eterna', a, 1, (t * 1.3) % 1); }
  if (t > 7.0 && t < 10.4) { const a = fadeIn(t, 7.1) * fadeOut(t, 10.2); arrow(x, [330, 1395], [70, 1395], a, ACCC, 6); shadowText(x, 'luz del Sol, rasante', 350, 1408, '600 38px Inter', ACCC, 'left', a); }
  // C2
  title(x, t, 10.5, 14.05, 'SONDA MESSENGER · NASA', 'Pruebas de', 'hielo de agua', { size: 104 });
  if (t > 12.6 && t < 14.15 && STATE.cr) { const a = fadeIn(t, 12.7) * fadeOut(t, 14.0); marker(x, toScreen(STATE.cr), 'hielo', a, 1, (t * 1.3) % 1); }
  label(x, t, 11.2, 14.0, 'Recreación · datos de 2012', W / 2, 1600, { size: 26, align: 'center' });
  // D
  title(x, t, 14.3, 16.3, 'IMAGINA', 'Una ciudad', 'como Washington', { size: 100 });
  if (t > 15.0 && t < 16.4 && STATE.ob) { const a = fadeIn(t, 15.1) * fadeOut(t, 16.2); marker(x, toScreen(STATE.ob), 'obelisco · 169 m', a, 1); }
  if (t > 16.5 && t < 19.3 && STATE.top) { const a = fadeIn(t, 16.55) * fadeOut(t, 19.1); const p0 = toScreen(STATE.bot), p1 = toScreen(STATE.top); const X = Math.max(p0[0], p1[0]) + 40;
    x.save(); x.globalAlpha = a; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(X, p0[1]); x.lineTo(X, p1[1]); x.moveTo(X - 18, p0[1]); x.lineTo(X + 18, p0[1]); x.moveTo(X - 18, p1[1]); x.lineTo(X + 18, p1[1]); x.stroke(); x.restore();
    const km = (STATE.slab ?? 0); shadowText(x, `${km.toFixed(1).replace('.', ',')} km`, Math.min(X + 30, W - 260), (p0[1] + p1[1]) / 2 + 20, '900 64px Mont', ICE, 'left', a);
    title(x, t, 16.6, 19.1, 'CON ESE HIELO', 'Una capa de', 'más de 3 km', { size: 110 }); }
  label(x, t, 16.6, 19.1, 'Esquema · estimación de 2012', W / 2, 1600, { size: 26, align: 'center' });
  // E
  title(x, t, 19.45, 21.3, 'LO DIFÍCIL', 'Llegar', 'hasta allí', { size: 120 });
  if (t > 21.5 && t < 25.8) { const a = fadeIn(t, 21.55) * fadeOut(t, 25.6); title(x, t, 21.55, 25.6, 'CAE HACIA EL SOL', 'Y acelera', 'sin parar', { size: 120 }); }
  if (STATE.trail) { const a = 1; x.save(); x.globalAlpha = 0.9; x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.lineJoin = 'round'; x.shadowColor = 'rgba(160,220,255,.9)'; x.shadowBlur = 14; x.beginPath(); for (let i = 0; i <= 240; i++) { const p = toScreen(STATE.trail(i / 240)); i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]); } x.stroke(); x.restore();
    const e = toScreen(STATE.trail(1)); x.save(); x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 24; x.beginPath(); x.arc(e[0], e[1], 11, 0, TAU); x.fill(); x.restore(); }
  speedo(x, t, STATE.v ?? 0);
  if (t > 19.4 && t < 25.8 && STATE.ship) { const a = fadeIn(t, 19.5) * fadeOut(t, 25.6); [[P_E, 'Tierra'], [P_V, 'Venus'], [P_M, 'Mercurio']].forEach(([o, n]) => { const p = toScreen(o.getWorldPosition(V3(0, 0, 0))); shadowText(x, n, p[0], p[1] - 26, '600 30px Inter', '#fff', 'center', a * 0.9); }); }
  if (t > 29.0 && t < 34.9) { const a = fadeIn(t, 29.05) * fadeOut(t, 34.7); [[P_E, 'Tierra'], [P_V, 'Venus'], [P_M, 'Mercurio']].forEach(([o, n]) => { const p = toScreen(o.getWorldPosition(V3(0, 0, 0))); shadowText(x, n, p[0], p[1] + 46, '600 30px Inter', '#fff', 'center', a * 0.9); }); }
  if (t > 24.1 && t < 25.8 && STATE.pm) { const a = fadeIn(t, 24.15, .2) * fadeOut(t, 25.6); marker(x, toScreen(STATE.pm), 'Mercurio no la atrapa', a, -1); }
  label(x, t, 19.5, 21.4, 'Esquema · órbitas sin escala', W / 2, 1640, { size: 26, align: 'center' });
  // F1
  title(x, t, 25.9, 28.8, 'ESA + JAXA', 'BepiColombo', '', { size: 120 });
  label(x, t, 27.8, 28.8, 'Europa y Japón', 80, 470, { acc: true, size: 42 });
  // F2
  if (t > 29.0 && t < 34.9) { const a = fadeIn(t, 29.05) * fadeOut(t, 34.7); const yrs = Math.min(8, Math.max(0, Math.floor(8 * clamp((t - 29.2) / 1.0) + 0.0001)));
    shadowText(x, 'TARDÓ', 80, 230, '600 36px Inter', ACCC, 'left', a); bigNum(x, `${yrs} AÑOS`, 80, 380, 150, '#fff', a, 'left');
    if (t > 30.78) { const n = FLY_T.filter(ft => t >= ft).length; const b = a * fadeIn(t, 30.8); shadowText(x, '9 SOBREVUELOS', 80, 480, '800 64px Mont', ICE, 'left', b);
      const parts = [['Tierra', 1, 31.98], ['Venus', 2, 32.62], ['Mercurio', 6, 33.12]]; let X = 80; parts.forEach(([nm, k, t0]) => { const c = a * fadeIn(t, t0, .2); x.font = '600 38px Inter'; const s = `${k} ${nm}`; shadowText(x, s, X, 550, '600 38px Inter', '#fff', 'left', c); X += x.measureText(s).width + 40; });
      if (STATE.fly) FLY.forEach((f, i) => { if (t >= FLY_T[i]) { const p = toScreen(STATE.fly[i]); const c = a * fadeIn(t, FLY_T[i], .15); x.save(); x.globalAlpha = c; x.strokeStyle = ICE; x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], 14 + 18 * Math.exp(-(t - FLY_T[i]) * 5), 0, TAU); x.stroke(); x.restore(); } }); } }
  if (t > 33.85 && t < 34.9) { const a = fadeIn(t, 33.9, .2) * fadeOut(t, 34.75); x.save(); x.translate(W / 2, 1380); const k = eo(seg(t, 33.9, 34.2)); x.scale(lerp(1.5, 1, k), lerp(1.5, 1, k)); shadowText(x, 'SOLO PARA FRENAR', 0, 0, '900 92px Mont', ACCC, 'center', a); x.restore(); }
  label(x, t, 29.0, 34.7, 'Esquema · trayectoria simplificada', W / 2, 1640, { size: 26, align: 'center' });
  // G
  stamp(x, t, 35.36, 38.8, '9 DIC', '2026', W / 2, 330, -0.07, ICE);
  label(x, t, 36.5, 38.85, 'a 200 millones de km de la Tierra', 80, 1420, { acc: true, size: 40 });
  if (t > 39.05 && t < 40.3 && STATE.mio) { const a = fadeIn(t, 39.1, .2) * fadeOut(t, 40.15); title(x, t, 39.1, 40.15, 'Y SE PARTIÓ', 'En dos', '', { size: 150 }); }
  // H
  title(x, t, 40.45, 43.4, 'POR PRIMERA VEZ', '2 naves', 'a la vez', { size: 130 });
  if (t > 43.6 && t < 47.6 && STATE.dm) { const a = fadeIn(t, 43.65) * fadeOut(t, 47.4); marker(x, toScreen(STATE.dm), 'MPO (ESA) → el hielo', a, toScreen(STATE.dm)[0] > W * 0.55 ? -1 : 1); }
  if (t > 45.15 && t < 47.6 && STATE.di) { const a = fadeIn(t, 45.2) * fadeOut(t, 47.4); marker(x, toScreen(STATE.di), 'Mio (JAXA) → el magnetismo', a, toScreen(STATE.di)[0] > W * 0.55 ? -1 : 1); }
  if (t > 43.6 && t < 47.6) { const a = fadeIn(t, 43.65) * fadeOut(t, 47.4); shadowText(x, 'una buscará', 80, 300, '900 92px Mont', '#fff', 'left', a); shadowText(x, 'ese hielo', 80, 400, '900 92px Mont', ICE, 'left', a);
    if (t > 45.15) { const b = a * fadeIn(t, 45.2); shadowText(x, 'la otra, su campo', 80, 520, '900 72px Mont', '#fff', 'left', b); shadowText(x, 'magnético', 80, 600, '900 72px Mont', '#c9a8ff', 'left', b); } }
  label(x, t, 40.5, 47.4, 'Esquema · órbitas aproximadas', W / 2, 1640, { size: 26, align: 'center' });
  // I + J
  question(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 5, 8, 15, 22, 27, 31, 37, 44, 48, 0]) renderFrame(tw); window.READY = true;
// cover: the hot planet, the ice at its pole, scale
window.renderCover = () => {
  update(3.0); look(0.25, 2.15, 1.5, -0.12, 0.62, 0, 38); merMat.uniforms.uIce.value = 1; bloom.strength = 0.65; SUN.halo.material.uniforms.uI.value = 1.5;
  composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 820);
  shadowText(x, '430 °C', W / 2, 330, '900 220px Mont', ACCC, 'center'); shadowText(x, '…Y HIELO', W / 2, 520, '900 170px Mont', ICE, 'center');
  const g2 = x.createLinearGradient(0, 1320, 0, 1560); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g2; x.fillRect(0, 1320, W, 240); x.fillStyle = 'rgba(0,0,0,.85)'; x.fillRect(0, 1560, W, H - 1560);
  shadowText(x, 'HIELO DONDE NUNCA DA EL SOL', W / 2, 1620, '700 44px Inter', ICE, 'center'); shadowText(x, 'CAPA DE +3 KM', W / 2, 1745, '900 110px Mont', '#fff', 'center'); shadowText(x, 'si cubriera una ciudad como Washington', W / 2, 1815, '600 38px Inter', 'rgba(255,255,255,.85)', 'center');
};
