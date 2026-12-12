// ---------------- per-shot update ----------------
const GROUPS = { MUSEUM, FOREST, LAB, PEAK, CANOPY };
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); }
const FOG = new THREE.FogExp2('#1a120c', 0.05);
const CUTS = [3.3, 6.12, 9.8, 16.32, 18.38, 24.0, 26.62, 28.36, 34.02, 36.7, 41.84, 46.5, 51.84, 53.62];
const HJW = () => HJ.position.clone();
// frame-0 pose (used again at the very end so the film loops)
function camA(u) { const k = eo(u); const a = lerp(0.55, 0.12, k), r = lerp(2.4, 1.02, k); return [V3(Math.sin(a) * r, lerp(1.45, 1.02, k), Math.cos(a) * r), V3(lerp(0.0, 0.03, k), lerp(0.7, 0.86, k), lerp(0, 0.22, k))]; }
const SIX_T = [31.26, 31.62, 31.98, 32.34, 32.7];
function placeSix(t) { SIX.forEach((s, i) => { const [x, z, ph] = SIX_POS[i]; const dir = V3(Math.cos(ph), 0, Math.sin(ph)); s.userData.update(crawl(t - 31 + ph * 0.3, V3(x, 0, z), dir, 0.18, 0.13, (X, Z) => ground(X, Z) + 0.02), tongueFlick(t, 31 + i * 0.4)); }); }
let lastLive = -1;
function liveOnLog(t, flick = 0) { const dir = V3(Math.cos(LOG.rotation.y), 0, -Math.sin(LOG.rotation.y)); LIVE.userData.update(crawl(t - 28.4, LOG.position.clone().addScaledVector(dir, -1.1), dir, 0.22, 0.12, (x, z) => logTop(x, z)), flick); }
function update(t) {
  renderer.toneMappingExposure = 1.0; bloom.strength = 0.35; scene.fog = FOG; scene.background.set('#000');
  MDUST.material.uniforms.uT.value = t; SPORES.material.uniforms.uT.value = t; MIST_MAT.uniforms.uT.value = t; CLOUDSEA.material.uniforms.uT.value = t;
  CMP.forEach(j => j.visible = false); LOUPE.visible = false; MLAMP.intensity = 60;
  const museum = (fogd = 0.05) => { show('MUSEUM'); FOG.color.set('#1a120c'); FOG.density = fogd * 1.6; scene.background.set('#120c08'); renderer.toneMappingExposure = 1.0; bloom.strength = 0.45; };
  if (t < 3.3) { museum(0.035); const [p, q] = camA(t / 3.3); lookV(p.add(shake(t, 0.004)), q, 38); return; }
  if (t < 6.12) {                                     // B — pull back: a whole wall of jars
    museum(0.03); const k = eio(seg(t, 3.3, 6.12)); const p = V3(lerp(0.9, 2.6, k), lerp(1.2, 2.3, k), lerp(1.6, 5.8, k)); const q = V3(lerp(0.05, -0.4, k), lerp(0.85, 1.1, k), lerp(0.1, -2.2, k)); lookV(p, q, lerp(38, 46, k)); return; }
  if (t < 9.8) {                                      // C — the old label: México 1965
    museum(0.03); const k = ss(seg(t, 6.12, 9.8)); const a = lerp(-0.35, 0.22, k); lookV(V3(Math.sin(a) * lerp(2.5, 2.1, k), lerp(0.75, 0.6, k), Math.cos(a) * lerp(2.5, 2.1, k)), V3(0, 0.5, 0), 34); return; }
  if (t < 16.32) {                                    // D — 1972: the expert's loupe, then back on the shelf
    museum(0.035); LOUPE.visible = true; const k = ss(seg(t, 9.8, 14.8)), k2 = eio(seg(t, 14.85, 16.32));
    LOUPE.position.set(lerp(-0.6, 0.18, k), lerp(1.25, 0.95, k) + 0.02 * Math.sin(t * 2), lerp(1.1, 0.86, k)); LOUPE.rotation.set(-0.1, 0.25, 0.15);
    MLAMP.intensity = 60 * (1 - 0.75 * k2); const p = V3(lerp(0.55, 1.4, k2) + 0.1 * Math.sin(t * 0.5), lerp(1.05, 1.9, k2), lerp(1.75, 3.6, k2)); const q = V3(lerp(0.08, -0.2, k2), lerp(0.85, 0.9, k2), lerp(0.2, -1.2, k2)); lookV(p, q, 40); return; }
  if (t < 18.38) {                                    // E — fifty years pass: fast dolly along the dark shelves
    museum(0.05); MLAMP.intensity = 12 + 8 * Math.sin(t * 9) ** 2; const k = seg(t, 16.32, 18.38); lookV(V3(lerp(-5, 4, k), 1.4, -0.2), V3(lerp(-4.2, 4.8, k), 1.1, -2.6), 44); return; }
  if (t < 24.0) {                                     // F — the student notices the dorsal stripe
    museum(0.03); const k = ss(seg(t, 18.38, 24.0)); const a = lerp(0.9, 0.25, k), r = lerp(1.25, 0.95, k); lookV(V3(Math.sin(a) * r, lerp(1.3, 1.15, k), Math.cos(a) * r), V3(0.0, lerp(0.55, 0.62, k), 0.05), 38); return; }
  if (t < 26.62) {                                    // G — compared with the local species: it fits none
    museum(0.03); CMP.forEach(j => j.visible = true); const k = ss(seg(t, 24.0, 26.62)); lookV(V3(lerp(-0.6, -0.8, k), lerp(1.6, 1.45, k), lerp(5.0, 4.6, k)), V3(-0.75, 0.6, 0), 50); return; }
  if (t < 28.36) {                                    // H — push into the amber liquid… (whiteout to the forest)
    museum(0.03); const k = Math.pow(seg(t, 26.62, 28.36), 2.2); const p = V3(lerp(0.9, 0.05, k), lerp(1.2, 0.72, k), lerp(1.9, 0.12, k)); lookV(p, V3(0.02, 0.7, 0), lerp(40, 60, k)); FOG.color.set('#c79a4a'); FOG.density = 0.03 + 1.2 * k; return; }
  if (t < 34.02) {                                    // I — cloud forest: the live snake… and six of them
    show('FOREST'); FOG.color.set('#a9bcb0'); FOG.density = 0.075; scene.background.set('#a9bcb0'); renderer.toneMappingExposure = 1.15; bloom.strength = 0.4;
    liveOnLog(t, tongueFlick(t, 29.6) + tongueFlick(t, 32.4)); placeSix(t); const h = W2(FOREST, ...LIVE.userData.head.toArray());
    const k = ss(seg(t, 28.36, 30.7)), k2 = eio(seg(t, 30.6, 32.6)); const p = h.clone().add(V3(lerp(0.75, 0.55, k), lerp(0.18, 0.3, k), lerp(0.55, 0.85, k))).lerp(W2(FOREST, 0.3, 3.0, 2.4), k2); const q = h.clone().add(V3(-0.15, 0.02, 0)).lerp(W2(FOREST, 0.0, 0.0, -3.0), k2);
    lookV(p, q, lerp(40, 50, k2)); FOG.density = lerp(0.075, 0.045, k2); return; }
  if (t < 36.7) {                                     // J — measuring ~50 characters
    show('LAB'); scene.fog = null; scene.background.set('#1b2026'); DNA.visible = false; BOARD.visible = RULER.visible = MEAS.visible = true; const k = ss(seg(t, 34.02, 36.7));
    lookV(W2(LAB, lerp(-0.5, 0.5, k), lerp(3.6, 3.3, k), lerp(2.0, 1.8, k)), W2(LAB, lerp(-0.25, 0.25, k), 0, -0.5), 44); return; }
  if (t < 41.84) {                                    // K — the DNA: about 5 % different
    show('LAB'); scene.fog = null; scene.background.set('#0b1218'); DNA.visible = true; BOARD.visible = RULER.visible = MEAS.visible = false; bloom.strength = 0.8;
    const k = ss(seg(t, 36.7, 41.84)); DNA.rotation.y = t * 0.5; DNA_HL.forEach((m, i) => m.material.emissiveIntensity = 2.2 * ss(seg(t, 38.5 + i * 0.18, 38.8 + i * 0.18)));
    lookV(W2(LAB, lerp(0.4, -0.2, k), lerp(1.4, 0.9, k), lerp(4.8, 4.0, k)), W2(LAB, 0, 0.8, 0), 40, 0.25); return; }
  if (t < 46.5) {                                     // L — Citlaltépetl (Pico de Orizaba) above the clouds
    show('PEAK'); scene.fog = null; renderer.toneMappingExposure = 1.0; bloom.strength = 0.5; const k = ss(seg(t, 41.84, 46.5));
    lookV(W2(PEAK, lerp(-62, -38, k), lerp(16, 22, k), lerp(70, 40, k)), W2(PEAK, 0, lerp(30, 34, k), -60), 42); return; }
  if (t < 51.84) {                                    // M — the cloud forests disappearing (aerial)
    show('CANOPY'); scene.fog = null; renderer.toneMappingExposure = 1.1; const k = ss(seg(t, 46.5, 51.84)); CAN_MAT.uniforms.uLoss.value = 0.56 * ss(seg(t, 48.4, 51.0));
    lookV(W2(CANOPY, lerp(-6, 6, k), lerp(26, 36, k), lerp(30, 18, k)), W2(CANOPY, lerp(-4, 4, k), 0, lerp(-6, -12, k)), 46); return; }
  if (t < 53.62) {                                    // N — question: the head, close, tongue out
    show('FOREST'); FOG.color.set('#a9bcb0'); FOG.density = 0.07; scene.background.set('#a9bcb0'); renderer.toneMappingExposure = 1.15; liveOnLog(30.4 + (t - 51.84) * 0.5, tongueFlick(t, 52.0) + tongueFlick(t, 52.9)); placeSix(t);
    const h = W2(FOREST, ...LIVE.userData.head.toArray()); const T = LIVE.userData.T[Math.round(LIVE.userData.N * 0.95)]; const k = ss(seg(t, 51.84, 53.62));
    const side = V3(-T.z, 0, T.x); lookV(h.clone().addScaledVector(T, lerp(0.3, 0.22, k)).addScaledVector(side, 0.42).add(V3(0, 0.2, 0)), h.clone().addScaledVector(T, -0.06), 40); return; }
  // O — back to the collection, gliding to the jar: ends on the frame-0 pose (loop)
  museum(0.035); const k = eio(seg(t, 53.62, DUR)); const [p0, q0] = camA(0); const pS = V3(-4.5, 1.6, 1.6), qS = V3(-3.4, 1.2, -2.6);
  lookV(pS.clone().lerp(p0, k), qS.clone().lerp(q0, k), 38 + 6 * (1 - k));
}

// ---------------- overlay for this film ----------------
const GRN = '#9be37a', RED = '#ff6a5a';
function fitFont(x, s, size, maxW, weight = 900) { let fs = size; x.font = `${weight} ${fs}px Mont`; while (x.measureText(s).width > maxW && fs > 30) { fs -= 4; x.font = `${weight} ${fs}px Mont`; } return fs; }
function big(x, s, px, py, size, col = '#fff', a = 1, align = 'center', maxW = 960) { const fs = fitFont(x, s, size, maxW); shadowText(x, s, px, py, `900 ${fs}px Mont`, col, align, a); return fs; }
function topShade(x, a, h = 760) { x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, h); x.restore(); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  topShade(x, a); x.save(); x.translate(W / 2, 0); x.scale(0.85 + 0.15 * pop, 1); big(x, 'MEDIO SIGLO', 0, 300, 150, '#fff', a); big(x, 'EN UN FRASCO', 0, 450, 150, ACCC, a); x.restore(); }
function stamp(x, t, t0, t1, s, px, py, size = 80, col = RED, rot = -0.08) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); x.save(); x.globalAlpha = a * k; x.translate(px, py); x.rotate(rot); x.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k);
  const fs = fitFont(x, s, size, 840); const w = x.measureText(s).width; x.strokeStyle = col; x.lineWidth = 7; x.strokeRect(-w / 2 - 26, -fs * 0.92, w + 52, fs * 1.22); x.fillStyle = col; x.textAlign = 'center'; x.fillText(s, 0, 0); x.restore(); }
function ring(x, p, a, r = 34, col = ACCC) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 5; x.beginPath(); x.arc(p[0], p[1], r, 0, TAU); x.stroke(); x.restore(); }
const wpt = (obj, v) => obj.localToWorld(v.clone());
function stripeTrace(x, t) { if (t < 20.6 || t > 24.1) return; const a = fadeIn(t, 20.7, .3) * fadeOut(t, 23.85); const k = ss(seg(t, 21.2, 23.0)); const { P, U, N } = SPEC.userData; SPEC.updateMatrixWorld(true);
  const i0 = Math.round(N * 0.5), i1 = Math.round(N * (0.5 + 0.44 * k)); x.save(); x.globalAlpha = a; x.strokeStyle = ACCC; x.lineWidth = 9; x.lineCap = 'round'; x.shadowColor = ACCC; x.shadowBlur = 22; x.beginPath();
  for (let i = i0; i <= i1; i += 2) { const p = toScreen(wpt(SPEC, P[i].clone().addScaledVector(U[i], 0.05))); if (i === i0) x.moveTo(...p); else x.lineTo(...p); } x.stroke(); x.restore(); }
function sixCount(x, t) { if (t < 30.7 || t > 34.1) return; const a = fadeIn(t, 30.75, .2) * fadeOut(t, 33.85); const n = 1 + SIX_T.filter(s => t > s).length;
  const heads = [LIVE, ...SIX].map(s => toScreen(W2(FOREST, ...s.userData.head.toArray())));
  heads.forEach((p, i) => { const t0 = i ? SIX_T[i - 1] : 30.8; if (t < t0) return; const kk = seg(t, t0, t0 + 0.35); ring(x, p, a * (0.55 + 0.45 * (1 - kk)), 26 + 20 * (1 - eo(kk)), GRN); });
  big(x, n + '', W / 2, 430, 230, GRN, a); big(x, n === 1 ? 'VIVA' : 'VIVAS', W / 2, 545, 96, '#fff', a); shadowText(x, 'iguales que la del frasco', W / 2, 615, '600 44px Inter', '#fff', 'center', a * fadeIn(t, 32.9)); }
function measure(x, t) { if (t < 34.05 || t > 36.75) return; const a = fadeIn(t, 34.1, .2) * fadeOut(t, 36.5); const n = Math.min(50, Math.round(50 * eo(seg(t, 34.4, 36.2)))); const { P, U, S, N } = MEAS.userData; MEAS.updateMatrixWorld(true);
  for (let i = 0; i < n; i++) { const s = 0.03 + 0.94 * ((i * 0.618) % 1); const j = Math.round(s * N); const side = i % 3 - 1; const p = toScreen(wpt(MEAS, P[j].clone().addScaledVector(S[j], side * 0.05).addScaledVector(U[j], 0.05)));
    x.save(); x.globalAlpha = a; x.fillStyle = i === n - 1 ? ACCC : '#fff'; x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 2; x.beginPath(); x.arc(p[0], p[1], 7, 0, TAU); x.fill(); x.stroke(); x.restore(); }
  topShade(x, a, 700); big(x, n + '', W / 2, 400, 230, ACCC, a); big(x, 'RASGOS', W / 2, 510, 96, '#fff', a); shadowText(x, 'medidos en cada ejemplar', W / 2, 580, '600 44px Inter', '#fff', 'center', a); }
function dnaText(x, t) { if (t < 36.75 || t > 41.9) return; const a = fadeIn(t, 36.8, .25) * fadeOut(t, 41.65); topShade(x, a, 640); big(x, 'ADN', W / 2, 300, 150, '#9feaff', a);
  if (t > 38.2) { const k = eo(seg(t, 38.25, 38.9)); const v = (5 * k).toFixed(0); big(x, v + ' %', W / 2, 470, 190, ACCC, a); shadowText(x, 'distinto de sus parientes más cercanos', W / 2, 545, '600 42px Inter', '#fff', 'center', a * fadeIn(t, 39.3)); } }
function nameCard(x, t) { if (t < 41.9 || t > 46.55) return; const a = fadeIn(t, 41.95, .3) * fadeOut(t, 46.3); topShade(x, a, 760);
  shadowText(x, 'ESPECIE NUEVA', W / 2, 220, '600 40px Inter', ACCC, 'center', a); big(x, 'Thamnophis', W / 2, 345, 120, '#fff', a); big(x, 'citlaltepetl', W / 2, 470, 120, ACCC, a * fadeIn(t, 43.1));
  if (t > 44.2) { const b = a * fadeIn(t, 44.25); x.save(); x.globalAlpha = b * 0.55; x.fillStyle = '#000'; x.beginPath(); x.roundRect(110, 1250, 860, 190, 30); x.fill(); x.restore();
    shadowText(x, 'Citlaltépetl', W / 2, 1320, '900 64px Mont', '#fff', 'center', b); shadowText(x, 'nombre náhuatl del Pico de Orizaba', W / 2, 1395, '600 40px Inter', '#fff', 'center', b); } }
function lossText(x, t) { if (t < 46.55 || t > 51.9) return; const a = fadeIn(t, 46.6, .25) * fadeOut(t, 51.65); topShade(x, a, 720); big(x, 'BOSQUES DE NIEBLA', W / 2, 260, 96, '#fff', a);
  stamp(x, t, 47.66, 51.6, 'EN PELIGRO', W / 2, 430, 110, RED, -0.06);
  if (t > 49.6) { const b = a * fadeIn(t, 49.7, .25); big(x, '+50 %', W / 2, 1330, 170, ACCC, b); shadowText(x, 'de su superficie, perdida', W / 2, 1405, '600 46px Inter', '#fff', 'center', b); } }
function question(x, t) { if (t < 51.86 || t > 53.68) return; const a = fadeIn(t, 51.88, .2) * fadeOut(t, 53.45); topShade(x, a, 800);
  big(x, '¿QUÉ NOMBRE', W / 2, 290, 130, '#fff', a); big(x, 'LE HABRÍAS', W / 2, 425, 130, '#fff', a * fadeIn(t, 52.3, .2)); big(x, 'PUESTO TÚ?', W / 2, 560, 130, ACCC, a * fadeIn(t, 52.6, .2)); shadowText(x, '👇 en comentarios', W / 2, 650, '700 44px Inter', '#fff', 'center', a * fadeIn(t, 52.9)); }
function cta(x, t) { if (t < 53.7 || t > 58.4) return; const a = fadeIn(t, 53.72) * fadeOut(t, 58.2);
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(90, 1180, 900, 170, 85); x.fill(); x.restore();
  shadowText(x, 'Cada día, un descubrimiento', W / 2, 1255, '800 50px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 1320, '600 42px Inter', ACCC, 'center', a * fadeIn(t, 57.1)); }
function year(x, t) { if (t < 16.3 || t > 18.45) return; const a = fadeIn(t, 16.34, .15) * fadeOut(t, 18.25, .15); const y = Math.round(1972 + 50 * ss(seg(t, 16.5, 17.9)));
  big(x, String(y), W / 2, 980, 220, '#fff', a); shadowText(x, '50 AÑOS DESPUÉS', W / 2, 1080, '800 56px Mont', ACCC, 'center', a); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, -1, 3.15); hookText(x, t, 58.35, 99);
  // B
  if (t > 3.3 && t < 6.2) { const a = fadeIn(t, 3.35, .2) * fadeOut(t, 5.95); topShade(x, a, 600); big(x, 'NADIE LO SABÍA', W / 2, 300, 110, '#fff', a); }
  stamp(x, t, 5.12, 5.95, 'ESPECIE NUEVA', W / 2, 470, 100, ACCC, -0.06);
  // C
  if (t > 6.15 && t < 9.85) { const a = fadeIn(t, 6.2, .2) * fadeOut(t, 9.6); topShade(x, a, 640); big(x, 'MÉXICO', W / 2, 270, 120, '#fff', a * fadeIn(t, 7.0)); if (t > 7.7) { const pp = eo(seg(t, 7.75, 8.1)); x.save(); x.translate(W / 2, 470); x.scale(0.7 + 0.3 * pp, 0.7 + 0.3 * pp); big(x, '1965', 0, 0, 210, ACCC, a * pp); x.restore(); } }
  // D
  if (t > 9.82 && t < 16.35) { const a = fadeIn(t, 9.85, .2) * fadeOut(t, 16.1); topShade(x, a * fadeOut(t, 13.5), 600); if (t < 13.7) { big(x, '1972', W / 2, 400, 210, '#fff', a * fadeOut(t, 13.5)); shadowText(x, 'un experto la estudia', W / 2, 480, '600 46px Inter', '#fff', 'center', a * fadeIn(t, 11.6) * fadeOut(t, 13.5)); } }
  stamp(x, t, 13.64, 14.9, '«DESCONCERTANTE»', W / 2, 420, 100, RED, -0.07);
  if (t > 14.9 && t < 16.35) shadowText(x, '…y vuelta a la colección', W / 2, 420, '800 58px Mont', '#fff', 'center', fadeIn(t, 14.95) * fadeOut(t, 16.1));
  year(x, t);
  // F
  if (t > 18.4 && t < 24.05) { const a = fadeIn(t, 18.45, .25) * fadeOut(t, 23.85); topShade(x, a, 620); big(x, 'UN ESTUDIANTE', W / 2, 270, 110, '#fff', a); shadowText(x, 'cataloga serpientes en Illinois', W / 2, 345, '600 44px Inter', '#fff', 'center', a);
    if (t > 21.2) { big(x, 'RAYA DORSAL', W / 2, 1300, 110, ACCC, a * fadeIn(t, 21.3)); shadowText(x, 'muy marcada', W / 2, 1375, '600 48px Inter', '#fff', 'center', a * fadeIn(t, 22.3)); } }
  stripeTrace(x, t);
  // G
  if (t > 24.0 && t < 26.7) { const a = fadeIn(t, 24.05, .2) * fadeOut(t, 26.45); topShade(x, a, 600); big(x, 'NO ENCAJABA', W / 2, 290, 130, '#fff', a); shadowText(x, 'con ninguna culebra de la zona', W / 2, 365, '600 46px Inter', '#fff', 'center', a);
    CMP.forEach((j, i) => { const p = toScreen(j.localToWorld(V3(0, 1.15, 0))); if (t > 24.6 + i * 0.3) big(x, '✗', p[0], p[1], 90, RED, a * fadeIn(t, 24.6 + i * 0.3, .15)); });
    const ph = toScreen(HJ.localToWorld(V3(0, 1.85, 0))); if (t > 25.4) big(x, '?', ph[0], ph[1], 120, ACCC, a * fadeIn(t, 25.45, .15)); }
  // H
  if (t > 26.62 && t < 28.4) { const a = fadeIn(t, 26.65, .15) * fadeOut(t, 28.2, .15); const p = eo(seg(t, 26.65, 27.0)); x.save(); x.translate(W / 2, 880); x.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); big(x, 'LO MEJOR', 0, 0, 170, '#fff', a); big(x, 'VIENE AHORA', 0, 170, 150, ACCC, a); x.restore(); }
  if (t > 27.9 && t < 28.75) { const w = Math.sin(Math.PI * seg(t, 27.9, 28.75)); x.save(); x.globalAlpha = w; x.fillStyle = '#f4f1e2'; x.fillRect(0, 0, W, H); x.restore(); }
  // I
  if (t > 28.4 && t < 30.8) { const a = fadeIn(t, 28.6, .3) * fadeOut(t, 30.6); topShade(x, a, 600); big(x, 'BOSQUES DE NIEBLA', W / 2, 280, 100, '#fff', a); shadowText(x, 'Veracruz e Hidalgo, México', W / 2, 355, '600 46px Inter', '#fff', 'center', a); }
  sixCount(x, t); measure(x, t); dnaText(x, t); nameCard(x, t); lossText(x, t); question(x, t); cta(x, t);
  if (t > 53.62 && t < 53.9) { const w = 1 - seg(t, 53.62, 53.9); x.save(); x.globalAlpha = w * 0.8; x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.restore(); }
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay, LIVE, SPEC, HJ };
for (const tw of [1, 5, 8, 12, 17, 20, 25, 27, 30, 35, 38, 44, 48, 52, 55, 0]) renderFrame(tw); window.READY = true;
// cover: the hero jar, lamp-lit, with the coiled specimen and its stripe
window.renderCover = () => {
  update(22.0); lookV(V3(0.55, 1.15, 2.05), V3(0.02, 0.6, 0.1), 40); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 820);
  big(x, 'OLVIDADA', W / 2, 250, 190, '#fff'); big(x, '57 AÑOS', W / 2, 440, 200, ACCC);
  x.save(); x.fillStyle = 'rgba(0,0,0,.6)'; x.strokeStyle = ACCC; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 440, 1690, 880, 140, 70); x.fill(); x.stroke(); x.restore();
  shadowText(x, 'y era una especie nueva', W / 2, 1783, '900 64px Mont', '#fff', 'center');
  shadowText(x, 'frasco de 1965 · recreación', W / 2, 1880, '600 34px Inter', '#fff', 'center');
};
