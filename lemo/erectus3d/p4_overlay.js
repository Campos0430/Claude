// ---------------- per-shot update ----------------
const GROUPS = { KARST, CAVE, LAB, FOREST, SAV, EARTH };
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); }
const FOG = new THREE.FogExp2('#c9d2cd', 0.008);
const CUTS = [4.75, 8.62, 12.28, 18.42, 20.95, 26.35, 34.28, 38.66, 40.15, 43.05, 48.35, 52.5];
const SCAN_T = [26.75, 27.25, 27.75, 28.25, 28.75], SCAN_C = ['#62e6ff', '#ffd25a', '#8dff7a', '#ff8a5a', '#c99bff'];
const RING_T = [8.9, 9.12, 9.34, 9.56, 9.78, 10.0, 10.22, 10.44];
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);
const W2 = (g, x, y, z) => V3(x, y, z).add(g.position);
function karstCam(s, t) { const p = KCURVE.getPoint(clamp(s)); const q = KCURVE.getPoint(clamp(s + 0.05)); const mouth = V3(0, 4.6, MZ - 10); const k = ss(seg(s, 0.78, 0.97)); q.y += 2.5 * (1 - k); q.lerp(mouth, k);
  p.add(shake(t, 0.05)); lookV(p, q, 44); }
function update(t) {
  renderer.toneMappingExposure = 1.0; bloom.strength = 0.35; scene.fog = FOG;
  for (const m of [ISO_A, ISO_B, SR, DUST, FDUST, FLIES]) m.material.uniforms.uT.value = t;
  SHAFT_MAT.uniforms.uT.value = t; MISTS.forEach((m, i) => { m.material.rotation = 0; });
  if (t < 4.75 || t >= 52.5) {             // A / K — karst flight (loops)
    show('KARST'); FOG.color.set('#b7c6c0'); FOG.density = 0.0042; renderer.toneMappingExposure = 1.25;
    const s = t < 4.75 ? KS0 + (1 - KS0) * (0.5 * (t / 4.75) + 0.5 * (t / 4.75) ** 2) : KS0 * (t - 52.5) / 6; karstCam(s, t);
    KBIRDS.position.set(t * 1.5, 0, 0); return; }
  if (t < 8.62) {                            // B — inside the cave
    show('CAVE'); FOG.color.set('#20160e'); FOG.density = 0.018; renderer.toneMappingExposure = 1.15; const k = eio(seg(t, 4.75, 8.62));
    const p = W2(CAVE, lerp(-3.0, 0.6, k), lerp(5.2, 1.3, k), lerp(-17, -2.4, k)).add(shake(t, 0.02)); const q = W2(CAVE, lerp(0.5, 0.1, k), lerp(2.6, 0.1, k), lerp(-2, 0.4, k)); lookV(p, q, 46); return; }
  if (t < 12.28) {                           // C — eight teeth
    show('CAVE'); FOG.color.set('#20160e'); FOG.density = 0.02; renderer.toneMappingExposure = 1.2; const k = ss(seg(t, 8.62, 12.28)); const a = lerp(0.55, -0.35, k), r = lerp(1.25, 1.0, k);
    lookV(W2(CAVE, 0.05 + Math.sin(a) * r, lerp(0.42, 0.3, k), 0.15 + Math.cos(a) * r), W2(CAVE, 0.05, 0.0, 0.1), 34); return; }
  if (t < 18.42) {                           // D — hero premolar
    show('CAVE'); FOG.color.set('#1a120c'); FOG.density = 0.03; renderer.toneMappingExposure = 1.15; const k = ss(seg(t, 12.28, 18.42)); HTOOTH.rotation.set(0.08, 0.6 + t * 0.35, 0);
    const c = HTOOTH.getWorldPosition(new THREE.Vector3()); const a = lerp(-0.2, 1.4, k), r = lerp(0.62, 0.78, k); lookV(c.clone().add(V3(Math.sin(a) * r, lerp(0.12, 0.2, k), Math.cos(a) * r)), c.clone().add(V3(0, lerp(0.02, 0.0, k), 0)), 38); return; }
  if (t < 20.95) {                           // E — savanna (what we imagined)
    show('SAV'); FOG.color.set('#d9a066'); FOG.density = 0.006; const k = ss(seg(t, 18.42, 20.95));
    lookV(W2(SAV, lerp(-1.5, 1.8, k), lerp(1.1, 1.35, k), lerp(4.5, 2.5, k)), W2(SAV, lerp(-2, 1, k), 2.4, -30), 42); return; }
  if (t < 26.35) {                           // F — dense rainforest
    show('FOREST'); FOG.color.set('#5c7653'); FOG.density = 0.04; FSKY.material.color.set('#a8c2a0'); FSUN.intensity = 2.2; FHEMI.intensity = 0.9; FHEMI.color.set('#a9c99a'); FLIES.visible = false; FSHAFTS.forEach(m => m.visible = true);
    const k = ss(seg(t, 20.95, 26.35)); lookV(W2(FOREST, lerp(0.2, -0.3, k), lerp(1.5, 2.1, k), lerp(7, -3, k)).add(shake(t, 0.015)), W2(FOREST, lerp(1, -1, k), lerp(3.5, 5.5, k), -30), 46); return; }
  if (t < 34.28) {                           // G — dating the sample block
    show('CAVE'); FOG.color.set('#1a120c'); FOG.density = 0.02; renderer.toneMappingExposure = 1.15; const k = ss(seg(t, 26.35, 30.6)), k2 = ss(seg(t, 30.6, 34.28));
    const c = W2(CAVE, ...SAMPLE.position.toArray()).add(V3(0, 0.9, 0)); const tc = STOOTH.getWorldPosition(new THREE.Vector3()); const a = lerp(-0.75, 0.15, k) + 0.25 * k2, r = lerp(2.3, 1.7, k) - 0.95 * k2;
    const q = c.clone().lerp(tc, k2); lookV(q.clone().add(V3(Math.sin(a) * r, lerp(0.55, 0.25, k) - 0.12 * k2, Math.cos(a) * r)), q, 36);
    let sa = 0; for (let i = 0; i < 5; i++) { const u = seg(t, SCAN_T[i], SCAN_T[i] + 0.5); if (u > 0 && u < 1) { SCAN.position.set(lerp(-0.55, 0.55, u), 0.92, 0); SCAN_MAT.uniforms.uC.value.set(SCAN_C[i]); sa = Math.sin(Math.PI * u); } } SCAN_MAT.uniforms.uA.value = sa; return; }
  SCAN_MAT.uniforms.uA.value = 0;
  if (t < 38.66) {                           // H — X-ray comparison
    show('LAB'); scene.fog = null; bloom.strength = 0.8; const k = ss(seg(t, 34.28, 38.66)); XMOL.g.visible = true; XPRE.g.position.x = -0.95;
    XPRE.g.rotation.y = 0.4 + t * 0.3; XMOL.g.rotation.y = -0.3 - t * 0.25; for (const x of [XPRE, XMOL]) for (const m of [x.shell, x.core]) m.material.uniforms.uT.value = t;
    ISO_A.material.uniforms.uOp.value = ss(seg(t, 35.0, 35.8)); ISO_B.material.uniforms.uOp.value = ss(seg(t, 36.9, 37.6)); SR.material.uniforms.uOp.value = 0;
    lookV(W2(LAB, 0, lerp(1.0, 0.6, k), lerp(7.6, 6.8, k)), W2(LAB, 0, -0.25, 0), 38); return; }
  if (t < 40.15) {                           // H2 — canopy: dense forest
    show('FOREST'); FOG.color.set('#58744f'); FOG.density = 0.025; FSKY.material.color.set('#c6dcbc'); FSUN.intensity = 2.4; FHEMI.intensity = 0.9; FHEMI.color.set('#a9c99a'); FLIES.visible = false; FSHAFTS.forEach(m => m.visible = true);
    const k = ss(seg(t, 38.66, 40.15)); const a = lerp(0, 0.9, k); lookV(W2(FOREST, 0, 1.6, -6), W2(FOREST, Math.sin(a) * 6, 30, -6 - Math.cos(a) * 6), 58); return; }
  if (t < 43.05) {                           // I1 — strontium in the enamel
    show('LAB'); scene.fog = null; bloom.strength = 0.8; XMOL.g.visible = false; const k = ss(seg(t, 40.15, 43.05)); XPRE.g.rotation.y = 0.4 + t * 0.3; for (const m of [XPRE.shell, XPRE.core]) m.material.uniforms.uT.value = t;
    const dim = t < 41.7 ? 0.35 + 0.15 * Math.sin(t * 20) * (t < 40.5 ? 1 : 0) : 1; XPRE.shell.material.uniforms.uI.value = 1.2 * dim; XPRE.core.material.uniforms.uI.value = 0.55 * dim;
    ISO_A.material.uniforms.uOp.value = 0; SR.material.uniforms.uOp.value = ss(seg(t, 41.75, 42.5));
    const c = W2(LAB, -0.95, -0.1, 0); lookV(c.clone().add(V3(lerp(0.6, -0.3, k), lerp(0.8, 0.4, k), lerp(5.6, 4.6, k))), c.clone().add(V3(0, -0.2, 0)), 40); return; }
  XPRE.shell.material.uniforms.uI.value = 1.2; XPRE.core.material.uniforms.uI.value = 0.55;
  if (t < 48.35) {                           // I2 — the globe: Guangxi → northern Vietnam
    show('EARTH'); scene.fog = null; bloom.strength = 0.5; const k = eio(seg(t, 43.05, 46.2)); const e = EARTH.position;
    const dir = llPos(lerp(18, 16, k), lerp(112, 106.5, k), 1).normalize(); const dist = lerp(36, 13.2, k); const tgtP = e.clone().add(llPos(lerp(10, 21.5, k), lerp(108, 106, k), lerp(0, ER * 0.98, k)));
    EMESH.rotation.y = 0; lookV(e.clone().add(dir.multiplyScalar(dist)), tgtP, 40);
    ARCS.forEach((m, i) => m.material.uniforms.uP.value = ss(seg(t, 44.3 + i * 0.12, 45.9 + i * 0.12))); RANGE.material.uniforms.uA.value = ss(seg(t, 45.0, 46.0)); GXDOT.material.uniforms.uI.value = 1 + 0.4 * Math.sin(t * 6); return; }
  // J — question: forest at dusk, fireflies
  show('FOREST'); FOG.color.set('#16292c'); FOG.density = 0.045; FSKY.material.color.set('#1a2c33'); FSUN.intensity = 0.25; FHEMI.intensity = 0.7; FHEMI.color.set('#5a7aa0'); FLIES.visible = true; FSHAFTS.forEach(m => m.visible = false); renderer.toneMappingExposure = 1.25; bloom.strength = 0.7;
  const k = ss(seg(t, 48.35, 52.5)); lookV(W2(FOREST, 0, 1.4, lerp(-1, -5.5, k)), W2(FOREST, 0.5, 2.2, -22), 46);
}

// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  x.save(); const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, 760); x.restore();
  x.save(); x.translate(W / 2, 330); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, 'OTRA ESPECIE', 0, 0, '900 132px Mont', '#fff', 'center', a); shadowText(x, 'HUMANA', 0, 150, '900 170px Mont', ACCC, 'center', a); x.restore();
  shadowText(x, 'vivía en plena selva', W / 2, 590, '800 62px Mont', '#fff', 'center', a); }
function stamp(x, t, t0, t1, s, px, py, size = 80, col = '#ff5a4a', rot = -0.08) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); x.save(); x.globalAlpha = a * k; x.translate(px, py); x.rotate(rot); x.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k);
  x.font = `900 ${size}px Mont`; const w = x.measureText(s).width; x.strokeStyle = col; x.lineWidth = 7; x.strokeRect(-w / 2 - 26, -size * 0.92, w + 52, size * 1.22); x.fillStyle = col; x.textAlign = 'center'; x.fillText(s, 0, 0); x.restore(); }
function pin(x, p, s, a, side = 1, acc = false, size = 38) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.fillStyle = acc ? ACCC : '#fff'; x.beginPath(); x.arc(p[0], p[1], 10, 0, TAU); x.fill(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2; x.stroke(); x.restore(); shadowText(x, s, p[0] + side * 24, p[1] + 13, `700 ${size}px Inter`, acc ? ACCC : '#fff', side > 0 ? 'left' : 'right', a); }
function ring(x, p, a, r = 34) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = ACCC; x.lineWidth = 4; x.beginPath(); x.arc(p[0], p[1], r, 0, TAU); x.stroke(); x.restore(); }
function timeline(x, t) { if (t < 15.9 || t > 18.5) return; const a = fadeIn(t, 15.95) * fadeOut(t, 18.3); const X0 = 90, X1 = 990, y = 1270; const k = eo(seg(t, 16.1, 17.2)), k2 = eo(seg(t, 17.0, 17.6));
  x.save(); x.globalAlpha = a * 0.55; x.fillStyle = '#000'; x.beginPath(); x.roundRect(55, 1110, 970, 300, 28); x.fill(); x.restore();
  x.save(); x.globalAlpha = a; x.fillStyle = ACCC; x.shadowColor = ACCC; x.shadowBlur = 18; x.fillRect(X0, y - 24, (X1 - X0) * k, 46); x.restore();
  x.save(); x.globalAlpha = a * k2; x.fillStyle = 'rgba(255,255,255,.85)'; x.fillRect(X1 - (X1 - X0) * 0.15, y + 50, (X1 - X0) * 0.15, 30); x.restore();
  shadowText(x, 'Homo erectus · casi 2 millones de años', X0, y - 46, '800 40px Mont', ACCC, 'left', a * k); shadowText(x, 'Homo sapiens · ≈300.000', X1, y + 130, '600 34px Inter', '#fff', 'right', a * k2); }
function dateRange(x, t) { if (t < 30.6 || t > 34.4) return; const a = fadeIn(t, 30.65) * fadeOut(t, 34.15); const n1 = Math.round(324 * eo(seg(t, 30.7, 31.6))), n2 = Math.round(184 * eo(seg(t, 32.4, 33.3)));
  x.save(); x.globalAlpha = a * 0.5; x.fillStyle = '#000'; x.beginPath(); x.roundRect(70, 1200, 940, 330, 30); x.fill(); x.restore();
  shadowText(x, 'ENTRE', W / 2, 1265, '700 36px Inter', '#fff', 'center', a); bigNum(x, n1 + '.000', W / 2 - 30, 1380, 112, '#fff', a, 'right'); if (t > 32.35) bigNum(x, n2 + '.000', W / 2 + 30, 1380, 112, ACCC, a * fadeIn(t, 32.4, .2), 'left');
  shadowText(x, '–', W / 2, 1372, '900 90px Mont', '#fff', 'center', a * fadeIn(t, 32.3, .2)); shadowText(x, 'AÑOS DE ANTIGÜEDAD', W / 2, 1475, '800 46px Mont', '#fff', 'center', a * fadeIn(t, 33.3)); }
function chips(x, t) { if (t < 26.6 || t > 30.7) return; const a = fadeIn(t, 26.65) * fadeOut(t, 30.5); for (let i = 0; i < 5; i++) { const on = t > SCAN_T[i]; const px = 140 + i * 200, py = 1260; const k = eo(seg(t, SCAN_T[i], SCAN_T[i] + .25));
  x.save(); x.globalAlpha = a; x.fillStyle = on ? SCAN_C[i] : 'rgba(255,255,255,.18)'; x.beginPath(); x.arc(px, py, 50 + 8 * (1 - k) * (on ? 1 : 0), 0, TAU); x.fill(); x.restore(); shadowText(x, '' + (i + 1), px, py + 20, '900 56px Mont', on ? '#111' : '#fff', 'center', a); } }
function question(x, t) { if (t < 48.4 || t > 52.55) return; const a = fadeIn(t, 48.42) * fadeOut(t, 52.35);
  shadowText(x, '¿Aguantarías', W / 2, 300, '900 112px Mont', '#fff', 'center', a); shadowText(x, 'una semana', W / 2, 425, '900 112px Mont', '#fff', 'center', a * fadeIn(t, 48.9)); shadowText(x, 'en esa selva?', W / 2, 550, '900 112px Mont', ACCC, 'center', a * fadeIn(t, 49.75));
  if (t > 51.7) { const b = a * fadeIn(t, 51.75, .2); for (const [s, px, c] of [['SÍ', W / 2 - 170, '#8dff7a'], ['NO', W / 2 + 170, '#ff6a5a']]) { x.save(); x.globalAlpha = b; x.fillStyle = c; x.beginPath(); x.roundRect(px - 140, 1230, 280, 130, 65); x.fill(); x.restore(); shadowText(x, s, px, 1320, '900 80px Mont', '#0b0b0b', 'center', b); } shadowText(x, '👇 en comentarios', W / 2, 1440, '700 40px Inter', '#fff', 'center', b); } }
function cta(x, t) { if (t < 52.55 || t > 57.4) return; const a = fadeIn(t, 52.6) * fadeOut(t, 57.15);
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(110, 1180, 860, 170, 85); x.fill(); x.restore();
  shadowText(x, 'Cada día, un descubrimiento', W / 2, 1255, '800 48px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 1320, '600 40px Inter', ACCC, 'center', a * fadeIn(t, 56.2)); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, -1, 4.45); hookText(x, t, 57.25, 99);
  stamp(x, t, 3.66, 4.5, 'Y VIVÍA', W / 2, 1150, 110, ACCC, -0.06);
  // B
  if (t > 4.78 && t < 8.7) { const a = fadeIn(t, 4.8, .2) * fadeOut(t, 8.45); const n = Math.round(200 * eo(seg(t, 4.85, 6.3)));
    shadowText(x, 'HASTA', W / 2, 330, '800 56px Mont', '#fff', 'center', a); bigNum(x, '+' + n + '.000', W / 2, 500, 175, ACCC, a); shadowText(x, 'AÑOS MÁS', W / 2, 600, '900 80px Mont', '#fff', 'center', a * fadeIn(t, 6.7));
    shadowText(x, 'de lo que creíamos', W / 2, 670, '600 44px Inter', '#fff', 'center', a * fadeIn(t, 7.3)); }
  // C
  title(x, t, 8.68, 12.1, 'FÓSILES', '8 dientes', '', { size: 140 });
  if (t > 8.8 && t < 12.3) { const a = fadeOut(t, 12.05); TEETH.forEach((m, i) => { const k = seg(t, RING_T[i], RING_T[i] + .3); if (k <= 0) return; const p = toScreen(m.getWorldPosition(new THREE.Vector3())); ring(x, p, a * (0.4 + 0.6 * (1 - k)), 30 + 22 * (1 - eo(k))); });
    const c = RING_T.filter(r => t > r).length; bigNum(x, c + '/8', W - 90, 560, 90, ACCC, a, 'right'); }
  label(x, t, 10.5, 12.1, '2 cuevas · Guangxi, sur de China', 80, 1500, { size: 38, acc: true });
  // D
  title(x, t, 12.32, 15.85, 'PERTENECEN A', 'Homo', 'erectus', { size: 140 }); label(x, t, 14.2, 15.85, 'Un pariente de nuestra especie', 80, 1500, { size: 38 }); timeline(x, t);
  // E
  title(x, t, 18.48, 20.8, 'LO QUE CREÍAMOS', 'Sabanas', 'abiertas', { size: 140 });
  // F
  title(x, t, 21.02, 26.2, 'LA SELVA TROPICAL', 'Demasiado', 'dura', { size: 140 }); stamp(x, t, 24.25, 26.15, 'SOLO SAPIENS', W / 2, 1200, 84, '#ff6a5a', -0.07);
  if (t > 24.2 && t < 26.3) shadowText(x, '(eso pensábamos)', W / 2, 1320, '600 40px Inter', '#fff', 'center', fadeIn(t, 24.6) * fadeOut(t, 26.1));
  // G
  title(x, t, 26.4, 30.5, 'DATACIÓN', '5 métodos', 'distintos', { size: 130 }); chips(x, t); dateRange(x, t);
  // H
  title(x, t, 34.34, 38.55, 'LA QUÍMICA DEL ESMALTE', 'Misma huella', '', { size: 118 });
  if (t > 34.4 && t < 38.7) { const a = fadeOut(t, 38.5); const l = toScreen(W2(LAB, -0.95, -1.5, 0)), r = toScreen(W2(LAB, 0.95, -1.4, 0));
    shadowText(x, 'Homo erectus', l[0], l[1] + 20, '800 46px Mont', '#9feaff', 'center', a * fadeIn(t, 34.6)); shadowText(x, 'Orangután', r[0], r[1] + 20, '800 46px Mont', '#9feaff', 'center', a * fadeIn(t, 36.9));
    if (t > 37.7) shadowText(x, '=', W / 2, (l[1] + r[1]) / 2 - 330, '900 120px Mont', '#8dff7a', 'center', a * fadeIn(t, 37.75, .2)); }
  if (t > 38.66 && t < 40.2) { const a = fadeIn(t, 38.7, .15) * fadeOut(t, 40.0, .15); const p = eo(seg(t, 38.7, 39.0)); x.save(); x.translate(W / 2, 900); x.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); bigNum(x, 'SELVA', 0, 0, 190, '#fff', a); bigNum(x, 'DENSA', 0, 190, 190, '#8dff7a', a); x.restore(); }
  // I1
  if (t > 40.15 && t < 41.75) { const a = fadeIn(t, 40.2, .15) * fadeOut(t, 41.55, .2); bigNum(x, 'PERO…', W / 2, 460, 170, '#fff', a); shadowText(x, 'lo raro viene ahora', W / 2, 560, '700 52px Inter', ACCC, 'center', a * fadeIn(t, 40.4)); }
  title(x, t, 41.75, 43.0, 'ESTRONCIO', 'Sr', '', { size: 200 }); label(x, t, 42.0, 43.0, 'Se fija en el diente durante la infancia', 80, 1500, { size: 34, acc: true });
  // I2
  if (t > 43.05 && t < 48.4) { const a = fadeIn(t, 43.1) * fadeOut(t, 48.2); const P = (la, lo) => toScreen(EARTH.localToWorld(llPos(la, lo, ER * 1.004)));
    if (t > 43.9) pin(x, P(...GX), 'Cuevas · Guangxi', a * fadeIn(t, 43.95), 1, false, 36);
    if (t > 46.55) { pin(x, P(...VN), 'Norte de Vietnam', a * fadeIn(t, 46.6), -1, true, 40); }
    label(x, t, 44.2, 48.2, 'Posiciones aproximadas', W / 2, 1560, { size: 26, align: 'center' }); }
  title(x, t, 44.25, 48.2, '¿DE NIÑOS?', 'Bosques', 'enormes', { size: 130 });
  question(x, t); cta(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { KARST, cam, CAVE, TEETH, SHAFT, DUST, OPEN, composer, scene, THREE, update, overlay };
for (const tw of [1, 6, 10, 15, 19, 23, 30, 36, 39.5, 42, 45, 50, 55, 0]) renderFrame(tw); window.READY = true;
// cover: the hero premolar big in the cave light + the karst/forest feel, big data
window.renderCover = () => {
  update(15.2); SHAFT.visible = false; DUST.visible = false; OPEN.visible = false; const c = HTOOTH.getWorldPosition(new THREE.Vector3()); HTOOTH.rotation.set(0.08, 0.9, 0); lookV(c.clone().add(V3(-0.5, 0.12, 0.42)), c.clone().add(V3(0.0, 0.08, 0)), 40); composer.render(); SHAFT.visible = true; DUST.visible = true; OPEN.visible = true;
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 820);
  shadowText(x, 'NO DEBÍA', W / 2, 250, '900 170px Mont', '#fff', 'center'); shadowText(x, 'VIVIR AQUÍ', W / 2, 420, '900 170px Mont', ACCC, 'center');
  x.save(); x.fillStyle = 'rgba(0,0,0,.55)'; x.strokeStyle = ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 440, 1520, 880, 150, 75); x.fill(); x.stroke(); x.restore();
  shadowText(x, 'hace 184.000 años', W / 2, 1620, '900 78px Mont', '#fff', 'center');
  shadowText(x, '8 dientes · sur de China · recreación', W / 2, 1730, '600 34px Inter', '#fff', 'center');
};
