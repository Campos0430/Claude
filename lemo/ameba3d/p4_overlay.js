// ---------------- overlay for this film ----------------
const FIRE = '#ff7a2f', ICE = '#6fe3ff', RED = '#ff4a3a', MICROB = '#b9d98a';
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function fitBig(x, s, max, size) { let fs = size; x.font = `900 ${fs}px Mont`; while (x.measureText(s).width > max && fs > 40) { fs -= 4; x.font = `900 ${fs}px Mont`; } return fs; }
function topShade(x, a, h = 820) { if (a <= 0) return; const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, h); x.restore(); }
function hookText(x, t, loop) {
  const a = loop ? ss(seg(t, 60.3, 60.42)) : fadeOut(t, 4.05, 0.2); if (a <= 0) return; const tt = loop ? t - 60.3 + 0.6 : t;
  topShade(x, a, 900);
  shadowText(x, 'NO DEBERÍA VIVIR A', W / 2, 300, '700 58px Inter', '#fff', 'center', a);
  const p = 1.18 - 0.18 * eo(seg(tt, 0, 0.3)); x.save(); x.translate(W / 2, 590); x.scale(p, p); bigNum(x, '63 °C', 0, 0, 300, FIRE, a); x.restore();
  const b = loop ? a : a * ss(seg(tt, 3.0, 3.2)); const k = loop ? 1 : 1 + 0.25 * (1 - eo(seg(tt, 3.0, 3.3)));
  x.save(); x.translate(W / 2, 730); x.scale(k, k); bigNum(x, '…Y VIVE', 0, 0, 110, '#fff', b); x.restore(); }
function stamp(x, t, t0, t1, s, col, y = 1250, w = 660) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1) * ss(seg(t, t0, t0 + .08)); const k = t - t0 < 0.25 ? 1.8 - 0.8 * eo((t - t0) / 0.25) : 1;
  x.save(); x.translate(W / 2, y); x.rotate(-0.08); x.scale(k, k); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 10; x.beginPath(); x.roundRect(-w / 2, -100, w, 170, 24); x.stroke(); x.restore();
  x.save(); x.translate(W / 2, y); x.rotate(-0.08); x.scale(k, k); shadowText(x, s, 0, 40, '900 110px Mont', col, 'center', a); x.restore(); }
function marker2(x, p, s, a, dx, dy, col = '#fff', pulse = 0) { if (a <= 0 || !p) return; x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], 30 + 10 * pulse, 0, TAU); x.stroke();
  if (s) { x.beginPath(); x.moveTo(p[0] + Math.sign(dx) * 30, p[1] + Math.sign(dy) * 12); x.lineTo(p[0] + dx, p[1] + dy); x.lineTo(p[0] + dx + Math.sign(dx) * 40, p[1] + dy); x.stroke(); } x.restore();
  shadowText(x, s, p[0] + dx + Math.sign(dx) * 52, p[1] + dy + 12, '700 40px Inter', col, dx > 0 ? 'left' : 'right', a); }
// ---- the thermometer (18.0–28.6) and the question (51.4–55.1)
const TY = T => 1440 - T / 130 * 900, TX = 150;
function thermo(x, t, a, fillT, fillCol, o = {}) { if (a <= 0) return; x.save(); x.globalAlpha = a;
  x.fillStyle = 'rgba(10,12,16,.55)'; x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 4; x.beginPath(); x.roundRect(TX - 28, TY(130) - 30, 56, TY(0) - TY(130) + 40, 28); x.fill(); x.stroke();
  x.beginPath(); x.arc(TX, TY(0) + 48, 52, 0, TAU); x.fill(); x.stroke();
  x.fillStyle = fillCol; x.beginPath(); x.arc(TX, TY(0) + 48, 40, 0, TAU); x.fill(); x.fillRect(TX - 15, TY(fillT), 30, TY(0) - TY(fillT) + 20);
  x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '600 26px Inter'; x.textAlign = 'right';
  for (let T = 0; T <= 120; T += 20) { x.fillRect(TX + 30, TY(T) - 1.5, 18, 3); x.fillText(String(T), TX - 40, TY(T) + 9); }
  x.restore(); }
function thermoSection(x, t) { if (t < 18.0 || t > 28.9) return; const a = fadeIn(t, 18.0) * fadeOut(t, 28.55);
  x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(12,14,17,.6)'; x.beginPath(); x.roundRect(TX + 120, TY(130) - 30, W - TX - 150, TY(60) + 210 - TY(130) + 30, 26); x.fill(); x.restore();
  const k1 = eio(seg(t, 18.3, 19.4)); const k2 = eio(seg(t, 27.4, 28.1));
  const micro = lerp(0, 122, k1);
  thermo(x, t, a, t < 21.0 ? micro : lerp(122, 60, eio(seg(t, 21.0, 21.8))) * (t < 27.4 ? 1 : 0) + (t >= 27.4 ? lerp(56, 63, k2) : 0), t < 21.0 ? MICROB : FIRE);
  // microbes band
  const b1 = a * fadeIn(t, 19.0) * (t < 21.0 ? 1 : 0.8);
  if (b1 > 0) { x.save(); x.globalAlpha = b1; x.fillStyle = MICROB; x.fillRect(TX + 30, TY(122) - 3, 110, 6); x.restore(); shadowText(x, 'hasta 122 °C', TX + 160, TY(122) + 14, '900 54px Mont', MICROB, 'left', b1); shadowText(x, 'bacterias y arqueas (sin núcleo)', TX + 160, TY(122) + 62, '600 32px Inter', '#fff', 'left', b1); }
  // the ceiling for cells with a nucleus
  const b2 = a * fadeIn(t, 24.9); if (b2 > 0) { const y = TY(60); const cr = t > 27.75; x.save(); x.globalAlpha = b2; x.strokeStyle = RED; x.lineWidth = 7; x.setLineDash([26, 14]);
    if (!cr) { x.beginPath(); x.moveTo(TX + 30, y); x.lineTo(TX + 30 + 860 * eo(seg(t, 24.9, 25.6)), y); x.stroke(); }
    else { const s = eo(seg(t, 27.75, 28.2)); x.beginPath(); x.moveTo(TX + 30, y + 30 * s); x.lineTo(TX + 120, y + 6 * s); x.stroke(); x.beginPath(); x.moveTo(TX + 200, y - 8 * s); x.lineTo(TX + 890, y + 50 * s); x.stroke(); }
    x.restore(); shadowText(x, 'TECHO: ~60 °C', TX + 160, y + 70, '900 58px Mont', RED, 'left', b2 * (cr ? 0.5 : 1)); }
  const b3 = a * fadeIn(t, 21.2) * fadeOut(t, 27.2); shadowText(x, 'células con núcleo', TX + 160, TY(60) + 130, '600 40px Inter', '#fff', 'left', b3); shadowText(x, '(como las tuyas)', TX + 160, TY(60) + 178, '600 36px Inter', '#ddd', 'left', b3 * fadeIn(t, 23.4));
  if (t > 27.4) { const b4 = a * fadeIn(t, 27.4, .2); shadowText(x, lerp(56, 63, k2).toFixed(0) + ' °C', TX + 160, TY(63) - 70, '900 96px Mont', FIRE, 'left', b4); shadowText(x, 'ameba de fuego', TX + 160, TY(63) - 170, '700 40px Inter', '#fff', 'left', b4); }
  if (STATE.nucS) marker2(x, STATE.nucS, 'núcleo', a * fadeIn(t, 22.5) * fadeOut(t, 25.6), 130, 60, '#fff', (t * 1.4) % 1);
  stamp(x, t, 28.05, 28.55, 'ROTO', RED, 1560, 480); }
function counter2(x, t) { if (t < 30.7 || t > 36.05) return; const a = fadeIn(t, 30.7, .2) * fadeOut(t, 35.85); topShade(x, a, 760);
  shadowText(x, 'Y SI SUBE A…', W / 2, 290, '700 50px Inter', '#fff', 'center', a); const v = Math.round(lerp(63, 70, eio(seg(t, 30.75, 31.5)))); const done = t > 31.5; const p = done ? 1 + 0.15 * (1 - eo(seg(t, 31.5, 31.8))) : 1;
  x.save(); x.translate(W / 2, 520); x.scale(p, p); bigNum(x, v + ' °C', 0, 0, 230, done ? RED : FIRE, a); x.restore();
  shadowText(x, 'no muere', W / 2, 620, '700 52px Inter', '#fff', 'center', a * fadeIn(t, 31.7));
  if (STATE.shellS) marker2(x, STATE.shellS, 'cubierta protectora', a * fadeIn(t, 34.5), 40, 260, '#fff', 0);
  label(x, t, 32.75, 34.4, 'Se redondea', 80, 1450, { acc: true, size: 46 }); label(x, t, 35.6, 36.0, 'Y espera…', 80, 1450, { acc: true, size: 46 }); }
function clock(x, t) { if (t < 36.1 || t > 40.4) return; const a = fadeIn(t, 36.1, .2) * fadeOut(t, 40.2); topShade(x, a, 760);
  if (t < 37.95) { const s = Math.floor(lerp(0, 300, eio(seg(t, 36.3, 37.6)))); const mm = Math.floor(s / 60), sc = s % 60; shadowText(x, 'A 70 °C DURANTE', W / 2, 290, '700 50px Inter', '#fff', 'center', a); bigNum(x, `${mm}:${String(sc).padStart(2, '0')}`, W / 2, 520, 230, '#fff', a); shadowText(x, 'minutos', W / 2, 610, '700 48px Inter', '#fff', 'center', a); }
  else { const b = a * fadeIn(t, 37.95, .2); const v = Math.round(lerp(70, 60, eio(seg(t, 38.1, 38.9)))); shadowText(x, 'LA ENFRÍAN', W / 2, 290, '700 50px Inter', ICE, 'center', b); bigNum(x, v + ' °C', W / 2, 520, 230, t > 38.9 ? ICE : '#fff', b); }
  stamp(x, t, 39.45, 40.2, 'SE MUEVE', ICE, 1380, 720); }
function card(x, t, t0, t1, s1, s2, y, hl) { if (t < t0) return; const a = ss(seg(t, t0, t0 + .25)) * fadeOut(t, t1); const k = 1 + 0.12 * (1 - eo(seg(t, t0, t0 + .3)));
  x.save(); x.globalAlpha = a; x.translate(W / 2, y); x.scale(k, k); x.fillStyle = 'rgba(12,14,17,.74)'; x.strokeStyle = hl ? FIRE : 'rgba(255,255,255,.6)'; x.lineWidth = hl ? 5 : 2; x.beginPath(); x.roundRect(-400, -80, 800, 160, 26); x.fill(); x.stroke();
  x.fillStyle = hl ? FIRE : '#fff'; x.beginPath(); x.arc(-330, 0, 16, 0, TAU); x.fill(); x.restore();
  x.save(); x.translate(W / 2, y); x.scale(k, k); shadowText(x, s1, -290, 2, '900 56px Mont', '#fff', 'left', a); shadowText(x, s2, -290, 50, '600 32px Inter', '#ddd', 'left', a); x.restore(); }
function places(x, t) { if (t < 48.0 || t > 51.4) return; const a = fadeIn(t, 48.0) * fadeOut(t, 51.2); topShade(x, a, 700);
  shadowText(x, 'ADN PARECIDO EN', W / 2, 300, '700 54px Inter', FIRE, 'center', a);
  card(x, t, 48.1, 51.2, 'Lassen', 'California · donde la encontraron', 520, true); card(x, t, 49.4, 51.2, 'Yellowstone', 'Estados Unidos', 720); card(x, t, 50.25, 51.2, 'Nueva Zelanda', 'aguas termales', 920); }
function question(x, t) { if (t < 51.4 || t > 55.15) return; const a = fadeIn(t, 51.45) * fadeOut(t, 55.0); topShade(x, a, 900);
  shadowText(x, '¿Hasta qué temperatura', W / 2, 330, '900 76px Mont', '#fff', 'center', a); shadowText(x, 'AGUANTA LA VIDA?', W / 2, 450, '900 100px Mont', FIRE, 'center', a * fadeIn(t, 52.6));
  const p = 1 + 0.06 * Math.sin(t * 6); x.save(); x.translate(W / 2, 1360); x.scale(p, p); bigNum(x, '¿__ °C?', 0, 0, 150, '#fff', a * fadeIn(t, 53.2)); x.restore();
  shadowText(x, 'Te leo en comentarios 👇', W / 2, 1470, '700 44px Inter', '#fff', 'center', a * fadeIn(t, 53.85)); }
function follow(x, t) { if (t < 58.35 || t > 60.25) return; const a = fadeIn(t, 58.4, .2) * fadeOut(t, 60.05, .2);
  x.save(); x.globalAlpha = a; x.fillStyle = FIRE; x.beginPath(); x.roundRect(W / 2 - 230, 1300, 460, 120, 60); x.fill(); x.restore(); shadowText(x, 'SÍGUEME', W / 2, 1384, '900 72px Mont', '#000', 'center', a); }
function tag(x, t) { if (t < 4.2 || t > 60.2) return; shadowText(x, 'Recreación 3D', W - 40, 1600, '600 26px Inter', 'rgba(255,255,255,.65)', 'right', 1); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, false); if (t > 60.3) hookText(x, t, true);
  STATE.nucS = STATE.nuc ? toScreen(STATE.nuc) : null; STATE.shellS = STATE.shell ? toScreen(STATE.shell) : null;
  const sh = (t > 4.3 && t < 18.0) || (t > 28.6 && t < 30.7) || (t > 40.45 && t < 48.0); topShade(x, sh ? 1 : 0, 760);
  title(x, t, 4.3, 6.35, 'EN ESA AGUA, TU MANO', 'Se quemaría', 'en segundos', { size: 110 });
  label(x, t, 6.55, 9.2, 'Se divide a 63 °C', 80, 330, { acc: true, size: 52 });
  title(x, t, 9.4, 13.95, 'SE LLAMA', 'Incendiamoeba', 'cascadensis', { size: 104 }); label(x, t, 12.15, 13.95, '«la ameba de fuego de las Cascadas»', 80, 600, { size: 38 });
  title(x, t, 14.2, 17.85, 'VIVE EN', 'Arroyos', 'volcánicos', { size: 120 }); label(x, t, 15.5, 17.85, 'P. N. Volcánico Lassen · California', 80, 620, { size: 38 });
  thermoSection(x, t);
  title(x, t, 28.7, 30.6, 'PERO…', 'Lo más raro', '', { size: 130 });
  counter2(x, t); clock(x, t);
  title(x, t, 40.55, 45.25, 'SU TRUCO', 'Proteínas', 'con carga +', { size: 120 }); label(x, t, 43.8, 45.25, 'como las de los microbios más duros', 80, 620, { size: 36 });
  title(x, t, 45.45, 47.9, 'Y ADEMÁS', 'Genes extra para', 'reparar su ADN', { size: 96 });
  places(x, t); question(x, t); follow(x, t); tag(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 8, 11, 16, 20, 30, 34, 39, 42, 46, 50, 53, 58, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(1.4); BUB.visible = false; look(Math.sin(0.6) * 6.6, 1.2, Math.cos(0.6) * 6.6, 0, -0.25, 0, 40); composer.render(); BUB.visible = true; const x = OX; x.clearRect(0, 0, W, H);
  topShade(x, 1, 1000);
  const f1 = fitBig(x, 'VIVE DONDE', W - 120, 150); shadowText(x, 'VIVE DONDE', W / 2, 260, `900 ${f1}px Mont`, '#fff', 'center');
  const f2 = fitBig(x, 'TE QUEMAS', W - 120, 170); shadowText(x, 'TE QUEMAS', W / 2, 260 + f2 + 10, `900 ${f2}px Mont`, FIRE, 'center');
  const g2 = x.createLinearGradient(0, 1100, 0, 1400); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.82)'); x.fillStyle = g2; x.fillRect(0, 1100, W, 300); x.fillStyle = 'rgba(0,0,0,.82)'; x.fillRect(0, 1400, W, 520);
  // thermometer for scale: old ceiling 60 °C vs the amoeba at 63 °C
  const X0 = 150, Yb = 1800, Yt = 1260, Ty = T => Yb - (T - 40) / 30 * (Yb - Yt);
  x.save(); x.fillStyle = 'rgba(10,12,16,.6)'; x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.roundRect(X0 - 30, Yt - 30, 60, Yb - Yt + 60, 30); x.fill(); x.stroke();
  x.fillStyle = FIRE; x.fillRect(X0 - 16, Ty(63), 32, Yb + 20 - Ty(63)); x.strokeStyle = RED; x.lineWidth = 7; x.setLineDash([24, 12]); x.beginPath(); x.moveTo(X0 + 40, Ty(60)); x.lineTo(W - 60, Ty(60)); x.stroke(); x.restore();
  shadowText(x, 'techo anterior: 60 °C', X0 + 70, Ty(60) + 56, '700 40px Inter', RED, 'left');
  shadowText(x, '63 °C', X0 + 60, Ty(63) - 24, '900 210px Mont', FIRE, 'left'); shadowText(x, 'récord de calor para', X0 + 70, 1640, '700 52px Inter', '#fff', 'left'); shadowText(x, 'células con núcleo', X0 + 70, 1710, '700 52px Inter', '#fff', 'left');
};
