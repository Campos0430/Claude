// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function pill(x, s, cx, cy, a, o = {}) { if (a <= 0) return; const fs = o.size ?? 52; x.save(); x.font = `800 ${fs}px Mont`; const w = x.measureText(s).width + 80; x.globalAlpha = a; x.fillStyle = o.fill ?? 'rgba(255,177,92,.22)'; x.strokeStyle = ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(cx - w / 2, cy - fs - 8, w, fs + 46, (fs + 46) / 2); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, cy + 10, `800 ${fs}px Mont`, '#fff', 'center', a); }
// light lost while the planet (radius k, in star radii) sits at projected distance d from the star's centre
const KR = 0.1;
function limb(d) { d = Math.min(d, 1); return (1 - 0.75 * (1 - Math.sqrt(1 - d * d))) / 0.75; }
function dip(px, pb) { const d = Math.hypot(px, pb); if (d >= 1 + KR) return 0; const f = d <= 1 - KR ? 1 : ss((1 + KR - d) / (2 * KR)); return KR * KR * limb(d) * f; }
// chart frame
const CX0 = 100, CX1 = 980, CY = 1300, CDEP = 170;    // 1 % of the starlight = 170 px
function chartBox(x, a, kicker) { x.save(); x.globalAlpha = a * 0.62; x.fillStyle = '#000'; x.beginPath(); x.roundRect(CX0 - 40, CY - 120, CX1 - CX0 + 80, CDEP + 230, 26); x.fill(); x.restore();
  shadowText(x, kicker, CX0, CY - 62, '600 32px Inter', ACCC, 'left', a); shadowText(x, 'Luz de la estrella', CX1, CY - 62, '600 28px Inter', 'rgba(255,255,255,.7)', 'right', a); }
function curve(x, n, f, col, w, a) { x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = w; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= n; i++) { const u = i / 300; const px = lerp(CX0, CX1, u), py = CY + f(u) / 0.01 * CDEP; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); x.restore(); }
// D: TESS photometry, scrolling, a transit every lap
function lcScroll(x, t) { if (t < 14.5 || t > 19.0) return; const a = fadeIn(t, 14.55) * fadeOut(t, 18.75); chartBox(x, a, 'TESS · 2019 →');
  const P = 0.42, sh = (t - 14.5) * 0.22; const f = u => { const v = u + sh; const ph = ((v % P) + P) % P - P / 2; return dip(ph / P * 8.0, 0.2) + 0.0006 * Math.sin(v * 517) * Math.sin(v * 131); };
  const n = Math.floor(clamp((t - 14.6) / 1.2) * 300); curve(x, n, f, '#ffffff', 5, a);
  if (t > 17.4) { const b = a * fadeIn(t, 17.45, .25); const v0 = Math.ceil((0.62 + sh) / P) * P - sh; const px = lerp(CX0, CX1, v0); const py = CY + dip(0, .2) / 0.01 * CDEP;
    x.save(); x.globalAlpha = b; x.strokeStyle = ACCC; x.lineWidth = 3; x.beginPath(); x.arc(px, py, 34, 0, TAU); x.stroke(); x.restore(); shadowText(x, 'su sombra: ≈ 1 % menos de luz', px, py + 96, '600 34px Inter', ACCC, 'center', b); } }
// E: one transit at a time, drawn while the planet crosses, against the predicted time
function lcTransit(x, t) { if (t < 19.0 || t > 30.95) return; const a = fadeIn(t, 19.05) * fadeOut(t, 30.7); const r = STATE.tr; if (!r) return;
  chartBox(x, a, 'Cada paso por delante');
  const mx = lerp(CX0, CX1, 0.5); x.save(); x.globalAlpha = a * 0.8; x.setLineDash([10, 10]); x.strokeStyle = '#9fc4ff'; x.lineWidth = 3; x.beginPath(); x.moveTo(mx, CY - 30); x.lineTo(mx, CY + CDEP + 50); x.stroke(); x.restore();
  shadowText(x, 'previsto', mx, CY + CDEP + 88, '600 28px Inter', '#9fc4ff', 'center', a);
  if (r === TR[3] || r === TR[4]) { [[0.2, 0.35], [0.45, 0.3], [0.65, 0.25]].forEach(([b, o]) => curve(x, 300, u => dip(transitX(u, 0), b), '#ffffff', 3, a * o)); }
  const n = Math.floor(STATE.u * 300); curve(x, n, u => dip(transitX(u, r.off), r.imp), r === TR[4] ? ACCC : '#ffffff', 6, a);
  // the dot riding the curve
  const px = lerp(CX0, CX1, STATE.u), py = CY + dip(transitX(STATE.u, r.off), r.imp) / 0.01 * CDEP; x.save(); x.globalAlpha = a; x.fillStyle = '#fff'; x.beginPath(); x.arc(px, py, 9, 0, TAU); x.fill(); x.restore();
  if (r.off !== 0 && STATE.u > 0.5 + Math.max(0, r.off)) { const b = a * ss(seg(STATE.u, 0.5 + Math.max(0, r.off), 0.6 + Math.max(0, r.off))); const cx = lerp(CX0, CX1, 0.5 + r.off), y = CY + CDEP + 20;
    x.save(); x.globalAlpha = b; x.strokeStyle = ACCC; x.lineWidth = 5; x.beginPath(); x.moveTo(mx, y); x.lineTo(cx, y); x.stroke(); const s = Math.sign(r.off); x.beginPath(); x.moveTo(cx, y); x.lineTo(cx - s * 16, y - 12); x.lineTo(cx - s * 16, y + 12); x.closePath(); x.fillStyle = ACCC; x.fill(); x.restore(); }
}
function chord(x, b, col, a, lab) { const p0 = toScreen(V3(-Math.sqrt(Math.max(0, 1 - b * b)), b, 0)), p1 = toScreen(V3(Math.sqrt(Math.max(0, 1 - b * b)), b, 0)); x.save(); x.globalAlpha = a; x.setLineDash([12, 9]); x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); x.restore(); if (lab) shadowText(x, lab, p1[0] + 16, p1[1] + 12, '600 32px Inter', col, 'left', a); }
function arrow(x, p0, p1, a, col = '#fff') { if (a <= 0) return; const ang = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]); x.save(); x.globalAlpha = a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 5; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0] - 20 * Math.cos(ang), p1[1] - 20 * Math.sin(ang)); x.stroke(); x.beginPath(); x.moveTo(p1[0], p1[1]); x.lineTo(p1[0] - 30 * Math.cos(ang - 0.4), p1[1] - 30 * Math.sin(ang - 0.4)); x.lineTo(p1[0] - 30 * Math.cos(ang + 0.4), p1[1] - 30 * Math.sin(ang + 0.4)); x.closePath(); x.fill(); x.restore(); }
function stamp(x, t, t0, t1, l1, l2, cx, cy, rot = -0.08) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); const s = lerp(1.8, 1, k);
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s, s); x.globalAlpha = a * clamp(k * 1.5); x.strokeStyle = '#ff5a3a'; x.lineWidth = 8; x.font = '900 120px Mont'; const w = Math.max(x.measureText(l1).width, 360) + 70; x.strokeRect(-w / 2, -120, w, l2 ? 250 : 150);
  x.fillStyle = '#ff5a3a'; x.textAlign = 'center'; x.fillText(l1, 0, 0); if (l2) { x.font = '800 54px Mont'; x.fillText(l2, 0, 90); } x.restore(); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  shadowText(x, 'UN PLANETA GIGANTE', W / 2, 250, '700 50px Inter', ACCC, 'center', a);
  x.save(); x.translate(W / 2, 410); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, 'YA NO', 0, 0, '900 150px Mont', '#fff', 'center', a); shadowText(x, 'SE VE', 0, 175, '900 190px Mont', '#fff', 'center', a); x.restore(); }
function question(x, t) { if (t < 49.75 || t > 52.4) return; const a = fadeIn(t, 49.8) * fadeOut(t, 52.15);
  shadowText(x, '¿Cuántos años', W / 2, 300, '900 100px Mont', '#fff', 'center', a); shadowText(x, 'tendrás', W / 2, 410, '900 100px Mont', '#fff', 'center', a * fadeIn(t, 50.2)); shadowText(x, 'cuando vuelva?', W / 2, 520, '900 100px Mont', ACCC, 'center', a * fadeIn(t, 50.9));
  pill(x, 'Escríbelo en comentarios', W / 2, 1460, a * fadeIn(t, 51.3), { size: 40, fill: 'rgba(0,0,0,.7)' }); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // A + loop
  hookText(x, t, -1, 3.75); hookText(x, t, 57.75, 99);
  if (t > 0.5 && t < 3.0 && STATE.pl) { const a = fadeIn(t, 0.55) * fadeOut(t, 2.7); marker(x, toScreen(PLAN.position), 'tamaño de Júpiter', a, 1, (t * 1.3) % 1); }
  // B
  title(x, t, 4.0, 5.75, 'Y NO…', 'No se ha', 'destruido', { size: 104 });
  // C
  title(x, t, 6.0, 8.6, 'JÚPITER CALIENTE', 'Un gigante pegado', 'a su estrella', { size: 92 });
  label(x, t, 7.3, 9.6, '≈ 1.000 años luz de la Tierra', 80, 1500, { acc: true, size: 40 });
  if (t > 8.9 && t < 11.85) { const a = fadeIn(t, 8.95) * fadeOut(t, 11.6); marker(x, toScreen(PLAN.position), '', a, 1);
    shadowText(x, '1 VUELTA', W / 2, 330, '700 56px Inter', ACCC, 'center', a); const d = Math.max(1, Math.round(8 * clamp(STATE.lap ?? 0))); bigNum(x, d === 1 ? '1 DÍA' : `${d} DÍAS`, W / 2, 500, 170, '#fff', a); }
  label(x, t, 6.2, 11.7, 'Esquema · tamaños y distancias sin escala', W / 2, 1600, { size: 26, align: 'center' });
  // D
  title(x, t, 12.0, 14.4, 'DESDE 2019', 'Telescopio', 'TESS · NASA', { size: 104 });
  lcScroll(x, t);
  // E
  label(x, t, 19.05, 30.7, 'Vista desde la Tierra', 80, 640, { size: 32 });
  title(x, t, 19.05, 20.85, 'PERO…', 'Algo', 'fallaba', { size: 110 });
  if (t > 21.9 && t < 23.35) { const a = fadeIn(t, 21.95, .2) * fadeOut(t, 23.15); bigNum(x, '+6 h', W / 2, 400, 190, ACCC, a); shadowText(x, 'TARDE', W / 2, 480, '800 56px Mont', '#fff', 'center', a); }
  if (t > 23.7 && t < 25.4) { const a = fadeIn(t, 23.75, .2) * fadeOut(t, 25.2); bigNum(x, '−6 h', W / 2, 400, 190, '#9fc4ff', a); shadowText(x, 'ANTES', W / 2, 480, '800 56px Mont', '#fff', 'center', a); }
  if (t > 25.4 && t < 27.6) { const a = fadeIn(t, 25.45) * fadeOut(t, 27.4); [[0.2, '2019'], [0.45, ''], [0.65, '']].forEach(([b, l], i) => chord(x, b, '#ffffff', a * fadeIn(t, 25.5 + i * 0.25) * 0.75, l)); chord(x, 0.87, ACCC, a * fadeIn(t, 26.3), '2025');
    title(x, t, 25.45, 27.4, 'CADA VUELTA', 'Más cerca', 'del borde', { size: 104 }); }
  if (t > 27.55 && t < 30.9) { const a = fadeIn(t, 27.6) * fadeOut(t, 30.65); chord(x, 0.87, ACCC, a * 0.5, ''); }
  stamp(x, t, 28.8, 30.65, '2026', 'NINGUNA SOMBRA', W / 2, 400);
  lcTransit(x, t);
  // F
  title(x, t, 31.0, 34.1, 'LO RARO', 'El planeta', 'sigue ahí', { size: 110 });
  if (t > 32.5 && t < 34.2) { const a = fadeIn(t, 32.55) * fadeOut(t, 34.0); marker(x, toScreen(STATE.pl3), 'aquí sigue', a, 1, (t * 1.3) % 1); }
  title(x, t, 34.3, 37.9, 'LO QUE SE MUEVE', 'Su órbita', '', { size: 130 });
  label(x, t, 36.1, 37.9, 'Se tambalea como una peonza', 80, 560, { acc: true, size: 40 });
  if (t > 31.2 && t < 43.4) { const a = fadeIn(t, 31.3) * fadeOut(t, 43.1); arrow(x, toScreen(V3(0, 0, 1.6)), toScreen(V3(0, 0, 9.5)), a * 0.85); const e = toScreen(V3(0, 0, 9.5)); shadowText(x, 'hacia la Tierra', e[0] + 10, e[1] + 60, '600 32px Inter', '#fff', 'left', a); }
  label(x, t, 31.2, 43.3, 'Esquema · inclinación exagerada', W / 2, 1600, { size: 26, align: 'center' });
  // G
  title(x, t, 38.15, 43.3, 'LA CULPA SERÍA DE…', 'Otro planeta', 'que nadie ha visto', { size: 96 });
  if (t > 38.6 && t < 43.5 && STATE.nb) { const a = fadeIn(t, 38.7) * fadeOut(t, 43.2); const p = toScreen(STATE.nb); bigNum(x, '?', p[0], p[1] + 26, 80, '#cfe2ff', a); marker(x, [p[0], p[1] + 70], 'aún sin detectar', a * fadeIn(t, 39.4), p[0] > W / 2 ? -1 : 1); }
  label(x, t, 41.2, 43.3, 'con la órbita torcida', 80, 520, { acc: true, size: 40 });
  if (t > 42.3 && t < 43.5 && STATE.nb) { const a = fadeIn(t, 42.35, .2) * fadeOut(t, 43.25); const p0 = toScreen(STATE.nb), p1 = toScreen(STATE.pl3); x.save(); x.globalAlpha = a; x.setLineDash([16, 12]); x.lineDashOffset = t * 80; x.strokeStyle = ACCC; x.lineWidth = 5; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); x.restore(); }
  // H
  label(x, t, 43.6, 45.3, 'Universidad de California (UCLA)', 80, 260, { size: 36 });
  if (t > 45.3 && t < 49.7) { const a = fadeIn(t, 45.35) * fadeOut(t, 49.5); shadowText(x, 'PUEDE QUE NO VUELVA A CRUZAR HASTA', W / 2, 260, '700 36px Inter', ACCC, 'center', a); bigNum(x, '30–50', W / 2, 470, 200, '#fff', a * fadeIn(t, 47.6, .25)); shadowText(x, 'AÑOS', W / 2, 560, '900 80px Mont', '#fff', 'center', a * fadeIn(t, 48.3)); }
  if (t > 48.0 && t < 49.7) { const a = fadeIn(t, 48.05) * fadeOut(t, 49.5); pill(x, 'hacia 2056–2076', W / 2, 1480, a, { size: 46 }); }
  // I + J
  question(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 5, 8, 14, 22, 33, 40, 46, 51, 0]) renderFrame(tw); window.READY = true;
// cover: the silhouette on the star, the claim, a scale and the wait
window.renderCover = () => {
  update(0); earthCam(5.6, 0.45, 0); starGain(0.62); planetOnDisk(-0.25, 0.05, 0.1); STAR.m.uniforms.uPulse.value = 0; bloom.strength = 0.25;
  composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  shadowText(x, 'YA NO', W / 2, 280, '900 170px Mont', '#fff', 'center'); shadowText(x, 'LO VEMOS', W / 2, 450, '900 170px Mont', ACCC, 'center');
  const pp = toScreen(PLAN.position); x.save(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(pp[0] + 40, pp[1] - 40); x.lineTo(pp[0] + 130, pp[1] - 90); x.stroke(); x.restore(); shadowText(x, 'un planeta como Júpiter', pp[0] + 140, pp[1] - 100, '700 40px Inter', '#fff', 'left');
  const g2 = x.createLinearGradient(0, 1300, 0, 1560); g2.addColorStop(0, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,.85)'); x.fillStyle = g2; x.fillRect(0, 1300, W, 260); x.fillStyle = 'rgba(0,0,0,.85)'; x.fillRect(0, 1560, W, H - 1560);
  shadowText(x, 'PUEDE TARDAR EN VOLVER', W / 2, 1590, '700 46px Inter', ACCC, 'center'); shadowText(x, '30–50 AÑOS', W / 2, 1760, '900 150px Mont', '#fff', 'center');
};
