// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function chip(x, t, t0, t1, s, py, col = ACCC) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.25)); x.save(); x.globalAlpha = a * k; x.font = '800 56px Mont'; const w = x.measureText(s).width + 70;
  x.translate(W / 2, py); x.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); x.fillStyle = col; x.beginPath(); x.roundRect(-w / 2, -50, w, 90, 45); x.fill(); x.fillStyle = '#111'; x.textAlign = 'center'; x.fillText(s, 0, 16); x.restore(); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  shadowText(x, 'TRAS UNA OPERACIÓN DE CEREBRO', W / 2, 250, '700 44px Inter', ACCC, 'center', a);
  x.save(); x.translate(W / 2, 390); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, 'VE LOS OJOS', 0, 0, '900 132px Mont', '#fff', 'center', a); shadowText(x, 'DE SU GATA', 0, 135, '900 132px Mont', ACCC, 'center', a); x.restore();
  shadowText(x, 'en caras humanas', W / 2, 610, '800 62px Mont', '#fff', 'center', a); }
function question(x, t) { if (t < 49.35 || t > 52.8) return; const a = fadeIn(t, 49.4) * fadeOut(t, 52.6);
  shadowText(x, 'Si te pasara a ti,', W / 2, 270, '700 56px Inter', ACCC, 'center', a); shadowText(x, '¿qué cara verías', W / 2, 400, '900 100px Mont', '#fff', 'center', a); shadowText(x, 'en todas partes?', W / 2, 515, '900 100px Mont', '#fff', 'center', a);
  shadowText(x, '👇 Cuéntamelo en comentarios', W / 2, 1560, '700 44px Inter', '#fff', 'center', a * fadeIn(t, 50.8)); }
function cta(x, t) { if (t < 52.9 || t > 57.4) return; const a = fadeIn(t, 52.95) * fadeOut(t, 57.2);
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(110, 230, 860, 170, 85); x.fill(); x.restore();
  shadowText(x, 'Cada día, un descubrimiento', W / 2, 305, '800 48px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 370, '600 40px Inter', ACCC, 'center', a * fadeIn(t, 56.2)); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  { const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
    const g2 = x.createLinearGradient(0, 1560, 0, 1920); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = g2; x.fillRect(0, 1560, W, 360); }
  hookText(x, t, -1, 3.1); hookText(x, t, 57.5, 99);
  if (t > 3.3 && t < 5.4) { const a = fadeIn(t, 3.35, .2) * fadeOut(t, 5.2); shadowText(x, 'y a veces le dura', W / 2, 300, '700 52px Inter', ACCC, 'center', a); bigNum(x, 'SEMANAS', W / 2, 450, 160, '#fff', a * fadeIn(t, 4.2, .2)); }
  title(x, t, 5.5, 6.9, 'SE LLAMA', 'Karl', '', { size: 160 });
  title(x, t, 7.1, 10.8, '2024 · OPERACIÓN', 'Malformación', 'de vasos', { size: 108 });
  if (t > 8.9 && t < 10.9 && STATE.avm) marker(x, toScreen(STATE.avm), 'vasos enredados', fadeIn(t, 9.0) * fadeOut(t, 10.7), -1);
  title(x, t, 11.0, 16.0, 'LE QUITARON PARTE DEL', 'Lóbulo temporal', 'derecho', { size: 100 });
  if (t > 11.6 && t < 16.1 && STATE.tl) marker(x, toScreen(STATE.tl), 'lóbulo temporal derecho', fadeIn(t, 11.7) * fadeOut(t, 15.9), -1);
  chip(x, t, 13.8, 16.0, 'Clave para reconocer caras', 1450);
  title(x, t, 16.35, 19.2, 'DESDE ENTONCES,', 'Algunos', 'días…', { size: 116 });
  title(x, t, 19.4, 25.0, 'VE EN LAS PERSONAS', 'Los ojos', 'de Luna', { size: 120 });
  label(x, t, 20.5, 25.0, 'Luna · su gata atigrada', 80, 1580, { size: 38, acc: true });
  chip(x, t, 22.55, 25.0, 'pupilas enormes', 1250); chip(x, t, 23.95, 25.0, 'y hasta las rayas', 1360, '#fff');
  label(x, t, 17.4, 25.0, 'Recreación', W - 250, 640, { size: 28 });
  title(x, t, 25.3, 28.4, 'PERO LO RARO VIENE AHORA', 'Al revés', '', { size: 150 });
  if (t > 28.6 && t < 31.6) { const a = fadeIn(t, 28.65, .2) * fadeOut(t, 31.4); shadowText(x, 've', W / 2, 270, '700 54px Inter', ACCC, 'center', a); bigNum(x, 'OJOS HUMANOS', W / 2, 400, 118, '#fff', a); bigNum(x, 'en su gata', W / 2, 510, 96, ACCC, a); }
  title(x, t, 31.75, 34.9, 'NUNCA UNA CARA ENTERA', 'Solo piezas', 'sueltas', { size: 116 });
  title(x, t, 35.15, 41.3, 'DARTMOUTH · REVISTA CORTEX', 'Rasgos sacados', 'de la memoria', { size: 100 });
  if (t > 36.5 && t < 41.4 && STATE.mem) marker(x, toScreen(STATE.mem), 'memoria', fadeIn(t, 36.6) * fadeOut(t, 41.2), 1);
  chip(x, t, 39.9, 41.3, 'y pegados en lo que ve', 1450);
  title(x, t, 41.7, 49.1, '1986 · OTRO CASO', 'Cara de caniche', 'en el autobús', { size: 100 });
  if (t > 47.6 && t < 49.2) { const a = fadeIn(t, 47.65, .2) * fadeOut(t, 49.05); x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(240, 1150, 600, 260, 40); x.fill(); x.restore(); bigNum(x, '30 min', W / 2, 1300, 130, ACCC, a); shadowText(x, 'le duró media hora', W / 2, 1375, '700 40px Inter', '#fff', 'center', a); }
  question(x, t); cta(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 4, 6, 9, 13, 20, 27, 33, 38, 45, 50, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  hookShot(0.8); const hm = eyeMat(); hm.uniforms.uSkin.value.copy(KARL.userData.em.uniforms.uSkin.value); hm.uniforms.uCat.value = 0; hm.uniforms.uPupil.value = 0.6; const e0 = KARL.userData.eyes[0]; const oldM = e0.material; e0.material = hm; setCat(KARL, 1, 0.95, 0, 1);
  KARL.position.y = 0; KARL.rotation.z = 0; LUNA.position.set(1.55, -1.8, 1.9); LUNA.rotation.set(0.1, -0.35, 0); look(0.2, 0.4, 9.4, 0.25, -0.9, 0, 40); composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 620); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 620);
  shadowText(x, 'SU CEREBRO', W / 2, 220, '900 150px Mont', '#fff', 'center'); shadowText(x, 'MEZCLA CARAS', W / 2, 360, '900 116px Mont', ACCC, 'center');
  const pL = toScreen(KARL.localToWorld(V3(-0.36, 0.08, 0.6))), pR = toScreen(KARL.localToWorld(V3(0.36, 0.08, 0.6)));
  x.save(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 8; x.beginPath(); x.moveTo(pL[0] - 60, pL[1] + 20); x.lineTo(pL[0] - 170, pL[1] + 90); x.moveTo(pR[0] + 60, pR[1] + 20); x.lineTo(pR[0] + 170, pR[1] + 90); x.stroke(); x.restore();
  shadowText(x, 'humano', pL[0] - 190, pL[1] + 150, '800 50px Mont', '#fff', 'center'); shadowText(x, 'su gata', pR[0] + 190, pR[1] + 150, '800 50px Mont', ACCC, 'center');
  const g2 = x.createLinearGradient(0, 1500, 0, 1920); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = g2; x.fillRect(0, 1500, W, 420);
  x.save(); x.fillStyle = 'rgba(0,0,0,.55)'; x.strokeStyle = ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 420, 1640, 840, 120, 60); x.fill(); x.stroke(); x.restore();
  shadowText(x, 've los ojos de su gata en la gente', W / 2, 1720, '800 46px Mont', '#fff', 'center'); shadowText(x, 'Recreación', W - 60, 1860, '600 28px Inter', 'rgba(255,255,255,.8)', 'right');
  e0.material = oldM;
};
