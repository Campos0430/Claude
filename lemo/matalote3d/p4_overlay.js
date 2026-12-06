
// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function hookText(x, t, loop) {
  const after = !loop && t >= 3.06; const a = loop ? fadeIn(t, 60.65, .25) : fadeOut(t, 4.9);
  if (a <= 0) return;
  shadowText(x, after ? 'EN REALIDAD VIVE' : 'SE CREÍA QUE VIVÍA', W / 2, 270, '700 50px Inter', ACCC, 'center', a);
  if (!after) { bigNum(x, '40 AÑOS', W / 2, 440, 170, '#fff', a); return; }
  const k = eo(seg(t, 3.06, 3.3)); bigNum(x, '40', W / 2, 400, 90, 'rgba(255,255,255,.55)', a); x.save(); x.globalAlpha = a; x.strokeStyle = '#ff5a3a'; x.lineWidth = 10; x.beginPath(); x.moveTo(W / 2 - 80, 368); x.lineTo(W / 2 - 80 + 160 * k, 368); x.stroke(); x.restore();
  const p = t < 3.4 ? 1.6 - 0.6 * eo(seg(t, 3.06, 3.4)) : 1; x.save(); x.translate(W / 2, 560); x.scale(p, p); bigNum(x, '130 AÑOS', 0, 0, 170, ACCC, a * ss(seg(t, 3.06, 3.16))); x.restore(); }
function fishIcon(x, cx, cy, s, col, a) { x.save(); x.globalAlpha = a; x.fillStyle = col; x.beginPath(); x.ellipse(cx, cy, s, s * 0.32, 0, 0, TAU); x.fill(); x.beginPath(); x.moveTo(cx - s * 0.85, cy); x.lineTo(cx - s * 1.45, cy - s * 0.38); x.lineTo(cx - s * 1.3, cy); x.lineTo(cx - s * 1.45, cy + s * 0.38); x.closePath(); x.fill();
  x.beginPath(); x.moveTo(cx - s * 0.2, cy - s * 0.28); x.lineTo(cx - s * 0.05, cy - s * 0.75); x.lineTo(cx + s * 0.25, cy - s * 0.28); x.fill(); x.fillStyle = '#000'; x.beginPath(); x.arc(cx + s * 0.7, cy - s * 0.05, s * 0.07, 0, TAU); x.fill(); x.restore(); }
function microscope(x, t) { if (t < 23.78 || t > 28.96) return; const a = fadeIn(t, 23.8, .2) * fadeOut(t, 28.75, .2); const R = 500, cy = 900;
  x.save(); x.globalAlpha = a; x.fillStyle = '#000'; x.beginPath(); x.rect(0, 0, W, H); x.arc(W / 2, cy, R, 0, TAU, true); x.fill('evenodd');
  const g = x.createRadialGradient(W / 2, cy, R * 0.7, W / 2, cy, R); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g; x.beginPath(); x.arc(W / 2, cy, R, 0, TAU); x.fill();
  x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(W / 2 - R, cy); x.lineTo(W / 2 + R, cy); x.moveTo(W / 2, cy - R); x.lineTo(W / 2, cy + R); x.stroke();
  for (let i = -8; i <= 8; i++) { x.beginPath(); x.moveTo(W / 2 + i * 50, cy - (i % 5 ? 10 : 22)); x.lineTo(W / 2 + i * 50, cy + (i % 5 ? 10 : 22)); x.stroke(); } x.restore();
  shadowText(x, 'AL MICROSCOPIO', W / 2, 300, '700 46px Inter', ACCC, 'center', a);
  if (t > 25.0) { const n = Math.round(130 * eio(seg(t, 25.0, 28.0))); const done = t > 28.0; bigNum(x, String(n), W / 2, 1560, done ? 190 : 170, done ? ACCC : '#fff', a); shadowText(x, done ? 'AÑOS' : 'capas', W / 2, 1625, '700 44px Inter', '#fff', 'center', a); } }
function timeline(x, t) { if (t < 29.0 || t > 32.5) return; const a = fadeIn(t, 29.05) * fadeOut(t, 32.3); const Y = 1400, X0 = 110, X1 = 970; const yr = v => v < 1890 ? 220 : v < 1900 ? 470 : 860;
  x.save(); x.globalAlpha = a * 0.55; x.fillStyle = '#000'; x.beginPath(); x.roundRect(60, Y - 330, W - 120, 470, 28); x.fill(); x.restore();
  const k = eo(seg(t, 29.1, 30.2)); x.save(); x.globalAlpha = a; x.strokeStyle = '#fff'; x.lineWidth = 5; x.beginPath(); x.moveTo(X0, Y); x.lineTo(lerp(X0, X1, k), Y); x.stroke(); x.restore(); if (t > 30.3) shadowText(x, '2 años', 345, Y - 22, '600 30px Inter', 'rgba(255,255,255,.8)', 'center', a * ss(seg(t, 30.3, 30.6)));
  for (const [v, s1, s2, t0, col, up] of [[1889, '1889', 'Montana, estado', 29.4, '#fff', 1], [1891, '≈1891', 'nace el pez', 30.3, ACCC, -1], [2025, 'hoy', '', 31.0, '#fff', 1]]) { if (t < t0) continue; const b = a * eo(seg(t, t0, t0 + .3)); const px = yr(v);
    x.save(); x.globalAlpha = b; x.fillStyle = col; x.beginPath(); x.arc(px, Y, 16, 0, TAU); x.fill(); x.restore();
    const al = 'center', ox = 0;
    if (up > 0) { bigNum(x, s1, px + ox, Y - 70, 76, col, b, al); shadowText(x, s2, px + ox, Y - 170, '600 36px Inter', '#fff', al, b); } else { bigNum(x, s1, px + ox, Y + 100, 76, col, b, al); } }
  shadowText(x, 'nace el pez', yr(1891), Y + 150, '600 36px Inter', ACCC, 'center', t > 30.3 ? a : 0); }
function bombChart(x, t) { if (t < 34.6 || t > 43.1) return; const a = fadeIn(t, 34.6) * fadeOut(t, 42.9); const X0 = 120, X1 = 960, Y0 = 760, Hh = 360; const yr = v => lerp(X0, X1, (v - 1890) / (2025 - 1890));
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(70, 230, W - 140, 640, 28); x.fill(); x.restore();
  shadowText(x, 'Carbono 14 en el aire', X0, 300, '800 50px Mont', '#fff', 'left', a);
  x.save(); x.globalAlpha = a; x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y0); x.stroke();
  for (const v of [1900, 1950, 2000]) { x.beginPath(); x.moveTo(yr(v), Y0); x.lineTo(yr(v), Y0 + 14); x.stroke(); } x.restore();
  for (const v of [1900, 1950, 2000]) shadowText(x, String(v), yr(v), Y0 + 52, '600 30px Inter', '#fff', 'center', a);
  // atmospheric bomb pulse (schematic): flat, sharp rise from ~1955, peak ~1963–64, slow decline
  const c14 = v => v < 1955 ? 0 : v < 1963.5 ? Math.pow((v - 1955) / 8.5, 2.2) : Math.exp(-(v - 1963.5) / 16);
  const k = clamp((t - 35.0) / 2.6); const vEnd = lerp(1890, 2025, k);
  x.save(); x.globalAlpha = a; x.strokeStyle = '#64ff9a'; x.lineWidth = 6; x.shadowColor = '#64ff9a'; x.shadowBlur = 14; x.beginPath();
  for (let v = 1890; v <= vEnd; v += 0.5) { const px = yr(v), py = Y0 - 10 - c14(v) * Hh; v === 1890 ? x.moveTo(px, py) : x.lineTo(px, py); } x.stroke(); x.restore();
  if (t > 36.9) { const b = a * ss(seg(t, 36.9, 37.4)); shadowText(x, 'Pruebas nucleares', yr(1966), Y0 - Hh - 26, '600 34px Inter', '#64ff9a', 'left', b); }
  if (t > 40.0) { const b = a * ss(seg(t, 40.0, 40.4)); x.save(); x.globalAlpha = b * 0.3; x.fillStyle = '#64ff9a'; x.fillRect(yr(1957), Y0 - Hh - 10, yr(1966) - yr(1957), Hh + 10); x.restore(); }
}
function sectionLabel(x, t) { if (t < 40.3 || t > 43.1) return; const a = fadeIn(t, 40.3) * fadeOut(t, 42.9); const p = toScreen(V3(0.89, 200, 0));
  x.save(); x.globalAlpha = a; x.strokeStyle = '#64ff9a'; x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], 10, 0, TAU); x.moveTo(p[0], p[1] + 10); x.lineTo(p[0], 1580); x.stroke(); x.restore();
  shadowText(x, 'Capas de esa época', p[0], 1625, '700 40px Inter', '#64ff9a', 'center', a); }
function stamp(x, t, t0, t1, s, col) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1) * ss(seg(t, t0, t0 + .08)); const k = t - t0 < 0.25 ? 1.8 - 0.8 * eo((t - t0) / 0.25) : 1;
  x.save(); x.translate(W / 2, 1180); x.rotate(-0.08); x.scale(k, k); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 10; x.beginPath(); x.roundRect(-300, -100, 600, 170, 24); x.stroke(); x.restore();
  x.save(); x.translate(W / 2, 1180); x.rotate(-0.08); x.scale(k, k); shadowText(x, s, 0, 40, '900 110px Mont', col, 'center', a); x.restore(); }
function oldPop(x, t) { if (t < 44.9 || t > 50.1) return; const a = fadeIn(t, 44.9) * fadeOut(t, 49.9);
  x.save(); x.globalAlpha = a * 0.5; x.fillStyle = '#000'; x.beginPath(); x.roundRect(70, 1090, W - 140, 330, 28); x.fill(); x.restore();
  for (let i = 0; i < 10; i++) { const t0 = 45.3 + i * 0.12; if (t < t0) continue; const old = i < 6; fishIcon(x, 175 + (i % 5) * 180, 1170 + Math.floor(i / 5) * 110, 60, old ? ACCC : 'rgba(255,255,255,.55)', a * eo(seg(t, t0, t0 + .2))); }
  shadowText(x, 'más de 6 de cada 10', W / 2, 1400, '700 40px Inter', ACCC, 'center', a * fadeIn(t, 46.6)); }
function question(x, t) { if (t < 53.04 || t > 55.48) return; const a = fadeIn(t, 53.1) * fadeOut(t, 55.3);
  shadowText(x, '¿Sabías que un pez', W / 2, 330, '900 84px Mont', '#fff', 'center', a); shadowText(x, 'puede vivir +100 años?', W / 2, 440, '900 80px Mont', ACCC, 'center', a * fadeIn(t, 53.7));
  for (const [s, cx, t0, hot] of [['SÍ', 330, 54.1, 54.6], ['NO', 750, 54.2, 54.9]]) { if (t < t0) continue; const b = a * fadeIn(t, t0, .2), on = t > hot && t < hot + 0.4;
    x.save(); x.globalAlpha = b; x.fillStyle = on ? ACCC : 'rgba(0,0,0,.55)'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.roundRect(cx - 130, 1300, 260, 130, 65); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, 1392, '900 80px Mont', on ? '#000' : '#fff', 'center', b); } }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, false); if (t > 60.6) hookText(x, t, true);
  // C
  title(x, t, 5.3, 9.5, 'ALGUNOS NACIERON EN EL', 'Siglo XIX', '', { size: 130 }); label(x, t, 6.0, 9.5, 'Río Misuri · Montana (EE. UU.)', 80, 1480, { acc: true, size: 38 });
  // D
  title(x, t, 9.8, 14.1, 'ESPECIE', 'Matalote azul', '', { size: 110 }); label(x, t, 10.8, 14.1, 'Cycleptus elongatus', 80, 520, { size: 36 });
  // E
  label(x, t, 14.4, 17.3, 'Univ. de Minnesota Duluth', 80, 330, { acc: true, size: 40 });
  if (t > 16.2 && t < 17.5 && STATE.oto) { const a = fadeIn(t, 16.3) * fadeOut(t, 17.3); marker(x, toScreen(STATE.oto), 'otolitos', a, 1, (t * 1.5) % 1); }
  // F
  title(x, t, 17.6, 20.3, 'PIEDRECITAS DEL OÍDO', 'Otolitos', '', { size: 130 });
  title(x, t, 20.5, 23.6, 'CADA AÑO', '+1 capa', '', { size: 130 }); label(x, t, 22.2, 23.6, 'Como los anillos de un árbol', 80, 1480, { acc: true, size: 40 });
  microscope(x, t); timeline(x, t);
  // J
  bombChart(x, t); sectionLabel(x, t); stamp(x, t, 43.0, 44.4, '✓ CUADRA', '#64ff9a');
  // K
  title(x, t, 45.0, 50.0, 'MÁS DE LA MITAD', 'Más de 90 años', '', { size: 100 }); oldPop(x, t);
  label(x, t, 48.5, 50.0, 'Y apenas hay jóvenes', 80, 1530, { acc: true, size: 44 });
  // L
  title(x, t, 50.3, 52.9, 'LES CORTAN EL CAMINO', 'Las presas', '', { size: 120 }); label(x, t, 51.2, 52.9, 'No pueden remontar el río para desovar', 80, 1480, { size: 34 });
  question(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [6, 12, 16, 19, 22, 26, 30, 38, 41, 46, 51, 54, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(1.6); HERO.g.position.set(0, 0.15, 0); swim(HERO, 0.4); HERO.U.uAmp.value = 0.02; look(2.6, -0.15, 4.4, 0.9, 0.75, 0, 46);
  composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  shadowText(x, 'PEZ DEL', W / 2, 260, '900 150px Mont', '#fff', 'center'); shadowText(x, 'SIGLO XIX', W / 2, 430, '900 170px Mont', ACCC, 'center');
  x.save(); x.fillStyle = 'rgba(255,177,92,.25)'; x.strokeStyle = ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 330, 1590, 660, 120, 60); x.fill(); x.stroke(); x.restore(); shadowText(x, 'hasta 130 años', W / 2, 1672, '800 64px Mont', '#fff', 'center');
};
window.dbg = t => { update(t); return cam.position.toArray().map(v => v.toFixed(2)).join(','); };
