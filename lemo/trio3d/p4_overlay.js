
// ---------------- overlay for this film ----------------
function reticle(x, cx, cy, s, a, lock = 0) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = lock > 0.5 ? ACCC : '#fff'; x.lineWidth = 4; const L = s * 0.35;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { x.beginPath(); x.moveTo(cx + sx * s, cy + sy * (s - L)); x.lineTo(cx + sx * s, cy + sy * s); x.lineTo(cx + sx * (s - L), cy + sy * s); x.stroke(); }
  x.lineWidth = 2; x.beginPath(); x.moveTo(cx - 14, cy); x.lineTo(cx + 14, cy); x.moveTo(cx, cy - 14); x.lineTo(cx, cy + 14); x.stroke(); x.restore(); }
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
// radial-velocity chart: the measured swing vs what a planet does
function rvChart(x, t) { if (t < 13.3 || t > 19.9) return; const a = fadeIn(t, 13.3) * fadeOut(t, 19.6); const X0 = 90, X1 = 990, Y = 1420, A = 95;
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(X0 - 30, Y - A - 90, X1 - X0 + 60, 2 * A + 150, 24); x.fill(); x.restore();
  x.save(); x.globalAlpha = a; x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X0, Y); x.lineTo(X1, Y); x.stroke();
  const n = Math.floor(clamp((t - 13.4) / 3.0) * 300); x.strokeStyle = ACCC; x.lineWidth = 6; x.beginPath();
  for (let i = 0; i <= n; i++) { const u = i / 300, px = lerp(X0, X1, u), py = Y - A * Math.sin(u * TAU * 2.2); i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
  if (t > 15.4) { const b = ss(seg(t, 15.4, 15.8)); x.globalAlpha = a * b; x.strokeStyle = '#9fd4ff'; x.lineWidth = 4; x.beginPath(); for (let i = 0; i <= 300; i++) { const u = i / 300, px = lerp(X0, X1, u), py = Y - 0.12 * A * 0.01 * Math.sin(u * TAU * 2.2) - 0.5; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  x.restore();
  shadowText(x, 'Bamboleo medido', X0, Y - A - 40, '600 34px Inter', ACCC, 'left', a);
  if (t > 15.4) shadowText(x, 'Lo que mueve un planeta', X0, Y + A + 48, '600 32px Inter', '#9fd4ff', 'left', a * ss(seg(t, 15.4, 15.8)));
}
function statusCards(x, t) { if (t < 31.1 || t > 34.1) return; const a = fadeIn(t, 31.15, .25) * fadeOut(t, 33.85);
  const C = [['VIVA', 'enana roja', ['#ffcf8a', '#ff5a1a', '#5a0e02'], 31.2], ['MUERTA', 'enana blanca', ['#ffffff', '#a9c8ff', '#2a3a70'], 32.15], ['MUERTA', 'enana blanca', ['#ffffff', '#a9c8ff', '#2a3a70'], 32.6]];
  C.forEach(([s, sub, g, t0], i) => { if (t < t0) return; const b = a * eo(seg(t, t0, t0 + .25)); const cx = 200 + i * 340, cy = 1250, r = 105 * (0.7 + 0.3 * eo(seg(t, t0, t0 + .3)));
    x.save(); x.globalAlpha = b; x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.roundRect(cx - 150, cy - 160, 300, 400, 30); x.fill();
    const gr = x.createRadialGradient(cx - r * .3, cy - r * .3, r * .1, cx, cy, r); gr.addColorStop(0, g[0]); gr.addColorStop(0.55, g[1]); gr.addColorStop(1, g[2]); x.fillStyle = gr; x.shadowColor = g[1]; x.shadowBlur = 50; x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.fill(); x.restore();
    shadowText(x, s, cx, cy + 175, '900 54px Mont', i === 0 ? ACCC : '#fff', 'center', b); shadowText(x, sub, cx, cy + 222, '600 30px Inter', 'rgba(255,255,255,.85)', 'center', b); });
}
function question(x, t) { if (t < 50.0 || t > 53.2) return; const a = fadeIn(t, 50.05) * fadeOut(t, 52.95);
  shadowText(x, '¿Podría haber', W / 2, 330, '900 92px Mont', '#fff', 'center', a); shadowText(x, 'planetas aquí?', W / 2, 440, '900 100px Mont', ACCC, 'center', a * fadeIn(t, 50.7));
  for (const [s, cx, t0, hot] of [['SÍ', 330, 51.3, 51.9], ['NO', 750, 51.4, 52.2]]) { if (t < t0) continue; const b = a * fadeIn(t, t0, .2), on = t > hot && t < hot + 0.4;
    x.save(); x.globalAlpha = b; x.fillStyle = on ? ACCC : 'rgba(0,0,0,.55)'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.roundRect(cx - 130, 1300, 260, 130, 65); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, 1392, '900 80px Mont', on ? '#000' : '#fff', 'center', b); } }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  shadowText(x, 'A 28 AÑOS LUZ', W / 2, 270, '700 50px Inter', ACCC, 'center', a);
  x.save(); x.translate(W / 2, 400); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, 'NO DEBERÍA', 0, 0, '900 132px Mont', '#fff', 'center', a); shadowText(x, 'EXISTIR', 0, 140, '900 168px Mont', '#fff', 'center', a); x.restore(); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // A (frame 1) and the loop frame
  hookText(x, t, -1, 4.45); hookText(x, t, 57.7, 99);
  if (t < 4.5) { const pr = toScreen(pairPos(PHI_A(t)).rd), pw = toScreen(pairPos(PHI_A(t)).wd); const a = fadeIn(t, 1.4) * fadeOut(t, 4.3); marker(x, [pw[0], pw[1]], 'muerta', a * fadeIn(t, 1.7), 1); marker(x, [Math.max(pr[0] + 150, 120), pr[1] + 120], 'viva', a * fadeIn(t, 1.4), 1); }
  // B: the search
  if (t >= 4.56 && t < 7.1) { const a = fadeIn(t, 4.6, .2) * fadeOut(t, 6.95, .15); const c = toScreen(RD.g.position); const pts = [[300, 700], [780, 1050], [420, 1180], c];
    const k = clamp((t - 4.6) / 1.6) * 3; const i = Math.min(2, Math.floor(k)), f = eio(k - i); const p = i >= 3 ? c : [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
    const lock = t > 6.25 ? 1 : 0; reticle(x, p[0], p[1], lock ? 70 + 20 * Math.exp(-(t - 6.25) * 8) : 70, a, lock);
    title(x, t, 4.65, 6.95, 'BUSCABAN PLANETAS…', 'Y apareció', 'otra cosa', { size: 96 }); }
  // C
  label(x, t, 7.3, 12.7, 'Enana roja', 80, 340, { acc: true, size: 48 }); label(x, t, 10.8, 12.7, 'Pequeña y fría', 80, 440, { size: 38 });
  if (t > 9.0 && t < 12.8) { const a = fadeIn(t, 9.0) * fadeOut(t, 12.4); marker(x, toScreen(PLAN.position), '', a, 1); label(x, t, 9.1, 12.7, 'El planeta que buscaban', 80, 1480, { acc: true, size: 38 }); }
  // D
  title(x, t, 13.0, 19.8, 'SE BAMBOLEABA', '×1.000', '', { size: 150 });
  label(x, t, 14.4, 19.8, 'más de lo que la mueve un planeta', 80, 560, { size: 34 });
  if (t > 16.84 && t < 19.96 && STATE.ghost) { const a = fadeIn(t, 16.9) * fadeOut(t, 19.7); const p = toScreen(STATE.ghost); x.save(); x.globalAlpha = a; x.setLineDash([10, 10]); x.lineDashOffset = -t * 30; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], 46, 0, TAU); x.stroke(); x.restore(); bigNum(x, '?', p[0], p[1] + 26, 72, '#fff', a); label(x, t, 17.2, 19.8, 'Algo invisible tira de ella', 80, 1080, { acc: true, size: 38 }); }
  rvChart(x, t);
  // E
  title(x, t, 20.1, 23.4, 'TELESCOPIO', 'Gemini Norte', '', { size: 104 }); label(x, t, 21.4, 23.4, 'Mauna Kea, Hawái', 80, 560, { size: 38 });
  // F
  if (t > 24.0 && t < 28.0) { const a = fadeIn(t, 24.1) * fadeOut(t, 27.7); const p = toScreen(WD.g.position); marker(x, p, 'enana blanca', a, 1, (t * 1.3) % 1); }
  title(x, t, 24.2, 27.7, 'LO QUE TIRABA DE ELLA', 'Una estrella', 'muerta', { size: 100 });
  label(x, t, 25.3, 27.7, 'El cadáver de una estrella', 80, 1480, { acc: true });
  if (t > 29.2 && t < 31.05) { const a = fadeIn(t, 29.3) * fadeOut(t, 30.9); marker(x, toScreen(OWD_POS), 'otra enana blanca', a, -1, (t * 1.3) % 1); marker(x, toScreen(V3(0, 0, 0)), 'la pareja', a * fadeIn(t, 29.6), 1); }
  label(x, t, 28.2, 31.0, 'Esquema · tamaños sin escala', W / 2, 1560, { size: 26, align: 'center' });
  // G
  title(x, t, 31.15, 33.9, 'TRES ESTRELLAS', 'Dos muertas', '', { size: 110 }); statusCards(x, t);
  // H
  if (t > 34.1 && t < 36.0) { const a = fadeIn(t, 34.15, .15) * fadeOut(t, 35.8); shadowText(x, '◀◀', W / 2, 1200, '900 160px Mont', '#fff', 'center', a * (0.6 + 0.4 * Math.sin(t * 18))); shadowText(x, 'ATRÁS EN EL TIEMPO', W / 2, 1310, '600 44px Inter', ACCC, 'center', a); }
  title(x, t, 36.2, 39.2, 'ANTES DE MORIR', 'Pesaba más', 'que el Sol', { size: 100 });
  if (t > 36.6 && t < 39.4) { const a = fadeIn(t, 36.7) * fadeOut(t, 39.1); marker(x, toScreen(SUNR.g.position), 'el Sol', a, -1); label(x, t, 37.3, 39.1, '≈ 1,4 veces la masa del Sol', 80, 1480, { acc: true, size: 38 }); }
  title(x, t, 39.4, 43.4, 'AL ENVEJECER', 'Se hinchó', 'como gigante', { size: 100 });
  if (t > 40.0 && t < 43.5 && STATE.rd) { const a = fadeIn(t, 40.1) * fadeOut(t, 43.2); const p = toScreen(STATE.rd); x.save(); x.globalAlpha = a; x.setLineDash([12, 10]); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(p[0], p[1], 40, 0, TAU); x.stroke(); x.restore(); }
  label(x, t, 41.75, 43.4, 'Debió tragarse a su vecina', 80, 1480, { acc: true, size: 44 });
  if (STATE.hit) { x.save(); x.globalAlpha = STATE.hit * 0.35; x.fillStyle = '#ff6a2a'; x.fillRect(0, 0, W, H); x.restore(); }
  // I
  title(x, t, 43.7, 47.6, 'Y LA ENANA ROJA', 'Sigue ahí', '', { size: 120 });
  label(x, t, 45.5, 47.6, 'Intacta · órbita tranquila', 80, 1480, { acc: true });
  title(x, t, 47.85, 49.9, 'NADIE SABE', 'cómo sobrevivió', '', { size: 96 });
  question(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [8, 14, 21, 25, 30, 37, 38, 41, 42, 44, 0]) renderFrame(tw); window.READY = true;
// cover: the trio, big claim, a scale value
window.renderCover = () => {
  update(1.2); placePair(-Math.PI / 2); look(-3, 2.6, 12, 0, 1.4, 0, 40); wdHalo(WD, 0, 1.8); RD.m.uniforms.uPulse.value = 0.15;
  composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  shadowText(x, 'SOBREVIVIÓ', W / 2, 300, '900 150px Mont', '#fff', 'center'); shadowText(x, 'A LO IMPOSIBLE', W / 2, 430, '900 108px Mont', ACCC, 'center');
  const pr = toScreen(RD.g.position), pw = toScreen(WD.g.position); marker(x, pw, 'MUERTA', 1, -1); marker(x, [pr[0] + 120, pr[1] - 120], 'VIVA', 1, 1);
  x.save(); x.fillStyle = 'rgba(255,177,92,.25)'; x.strokeStyle = '#ffb15c'; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 300, 500, 600, 110, 55); x.stroke(); x.fill(); x.restore(); shadowText(x, 'a 28 años luz', W / 2, 575, '800 58px Mont', '#fff', 'center');
};
window.dbg = t => { update(t); const out = []; scene.traverse(o => { if (o.visible && (o.isMesh || o.isPoints || o.isLine) && o.parent && o.parent.visible) { let p = o, vis = true; while (p) { if (!p.visible) vis = false; p = p.parent; } if (vis) out.push(o.type + ' ' + (o.geometry.type) + ' s' + o.getWorldScale(new THREE.Vector3()).x.toFixed(2)); } }); return out.join('\n'); };
