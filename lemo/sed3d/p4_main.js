// =====================================================================
// SHOTS
// =====================================================================
function setFX(exp, bl) { renderer.toneMappingExposure = exp; bloom.strength = bl; }
const LV = 0.7;
// frame-0 camera at the glass, reused at the end so the film loops
function camG(u) { const k = eo(u); return [V3(lerp(14, 10, k), lerp(22, 18.5, k), lerp(30, 23, k)), V3(0, lerp(6.5, 7.2, k), 0)]; }
function dropAt(t, t0, h) { const k = (t0 - t) / 0.5; FDROP.visible = k > 0 && k <= 1.05; FDROP.position.set(0, h + 12 * k * k + 0.3, 0); FDROP.scale.set(0.85, 1.25, 0.85); }
function glassShot(t, level, ripples) { show('GLS'); scene.fog = null; setFX(0.95, 0.15); renderer.shadowMap.enabled = true; GLS.userData.rip = ripples; SALT.visible = false; const h = glassAt(t, level); FDROP.visible = false; SPL.visible = false; RING.visible = false; GKEY.target.position.set(0, 6, 0); GKEY.target.updateMatrixWorld(); GRIM.target.position.set(0, 6, 0); GRIM.target.updateMatrixWorld(); return h; }
const SIPS = [36.42, 36.9, 37.4, 37.9];
function update(t) {
  scene.background = null;
  // ---------- A: hook at the glass / K: ending back to frame 0 ----------
  if (t < 3.46 || t >= 47.28) {
    const h = glassShot(t, LV, [[0.25, 1], [53.65, 1], [-53.15, 1]]); const tEnd = t >= 47.28;
    dropAt(t, tEnd ? 53.65 : 0.25, h); if (!tEnd) splash(t, 0.25, h);
    if (!tEnd) { const [p, q] = camG(t / 3.46); lookV(p.add(shake(t, 0.03 * (1 - seg(t, 0.25, 1.2)))), q, 36); return; }
    const u = clamp((t - 47.28) / (DUR - 47.28)); const [p0, q0] = camG(0); const pw = V3(-14, 22, 34), qw = V3(0, 7, 0); const k = eio(clamp((u - 0.1) / 0.9));
    lookV(pw.clone().lerp(p0, k), qw.clone().lerp(q0, k), 36); return; }
  // ---------- A2: throat schematic ----------
  if (t < 6.92) { show('THR'); scene.fog = null; setFX(1.0, 0.45); renderer.shadowMap.enabled = false;
    const u = clamp((t - 3.46) / 3.2); const bu = lerp(0.02, 0.85, eio(u)); BOLUS.position.copy(THR_PATH.getPointAt(bu)); BOLUS.scale.set(1, 1, 1);
    TISSUE.material.uniforms.uP.value = 0.42; TISSUE.material.uniforms.uG.value = ss(seg(t, 4.6, 5.0)) * (1 - ss(seg(t, 6.2, 6.8))) * (0.7 + 0.3 * Math.sin(t * 20));
    const su = seg(t, 5.7, 6.7); SPARK.visible = su > 0 && su < 1; SPARK.position.copy(NERVE_PATH.getPointAt(clamp(su)));
    THR_BRAIN.material.uniforms.uOn.value = 1 - ss(seg(t, 6.5, 6.9));
    look(lerp(4, 0, u), lerp(10, 8, u), 78, -1, lerp(9, 7, u), 0, 42); return; }
  // ---------- B: inside a vessel: water arrives slowly ----------
  if (t < 12.82) { show('VES'); scene.fog = new THREE.FogExp2('#3a0508', 0.02); setFX(1.0, 0.35); renderer.shadowMap.enabled = false;
    vesselAt(t, 0.04 + 0.3 * ss(seg(t, 7.6, 12.6)), 0, 0); const u = (t - 6.92) / 5.9; look(lerp(-16, -6, u), 1.5, 5.5, lerp(10, 20, u), 0, 0, 55); return; }
  // ---------- C: stopwatch: seconds ----------
  if (t < 15.44) { show('WCH'); scene.fog = null; setFX(1.0, 0.3); renderer.shadowMap.enabled = false; const sec = Math.max(0, Math.floor((t - 13.0) * 4) / 4) * 1.0; drawFace(Math.min(sec * 1.6, 5), ss(seg(t, 13.0, 13.3)));
    WATCH.userData.btn.position.y = 8.0 - 0.4 * Math.exp(-Math.pow((t - 13.0) * 10, 2)); WATCH.rotation.set(0.12 * Math.sin(t * 0.8), -0.35 + 0.15 * (t - 12.82), 0); const u = (t - 12.82) / 2.62;
    look(lerp(3, 1, u), lerp(2, 0.5, u), lerp(34, 27, u), 0, 1.2, 0, 36); return; }
  // ---------- D: lab mouse drinking ----------
  if (t < 18.72) { show('CAG'); scene.fog = null; setFX(1.0, 0.25); renderer.shadowMap.enabled = true;
    MOUSE.position.set(3.4, 0, 0.0); MOUSE.rotation.set(0, 0.05, 0); MOUSE.updateMatrixWorld(true); MOUSE.userData.update({ t, pitch: 0.32 + 0.03 * Math.sin(t * 40), yaw: 0.02, sniff: t * 38, sniffA: 1.2 });
    CKEY.target.position.set(6, 2, 0); CKEY.target.updateMatrixWorld(); const u = (t - 15.44) / 3.28; look(lerp(3, 6, u), lerp(5.5, 5, u), lerp(19, 15, u), 7.2, 3.2, 0, 38); return; }
  // ---------- E: mouse brain; thirst neurons go quiet ----------
  if (t < 24.7) { show('BRN'); scene.fog = null; setFX(1.0, 0.7); renderer.shadowMap.enabled = false; const act = 1 - ss(seg(t, 23.85, 24.35)); neuronsAt(t, act);
    BRAIN.rotation.set(0.15, -0.5 + (t - 18.72) * 0.12, 0); const u = (t - 18.72) / 5.98; const zoom = ss(seg(t, 20.6, 22.4)); look(0, lerp(4, 2, u), lerp(24, 14, zoom), lerp(0, 1.0, zoom), lerp(0, -0.2, zoom), 0, 40); return; }
  // ---------- F: salt water, then dry swallow ----------
  if (t < 30.0) { const dry = t > 28.4; const lev = dry ? LV * (1 - ss(seg(t, 28.4, 28.9))) : LV; const h = glassShot(t, lev, [[27.0, 0.7], [27.4, 0.5]]); if (!dry) saltAt(t, 26.6, h); else SALT.visible = false; 
    const u = (t - 24.7) / 5.3; look(lerp(-8, 6, u), lerp(17, 15, u), lerp(20, 21, u), 0, 6.5, 0, 38); return; }
  // ---------- G: PIEZO2 ----------
  if (t < 35.48) { show('PZ'); scene.fog = null; setFX(1.0, 0.45); renderer.shadowMap.enabled = false; const press = ss(seg(t, 33.2, 33.6)) * (1 - ss(seg(t, 34.6, 35.2))); piezoAt(t, 1 - 0.85 * press, press);
    PRESS.visible = press > 0.02; PRESS.position.set(0, 9 - 2 * press, 0); PRESS.scale.set(40 * press, 40 * press, 1); PRESS.material.uniforms.uI.value = 0.18 * press;
    PIEZO.rotation.y = t * 0.15; const u = (t - 30.0) / 5.48; look(lerp(22, 18, u), lerp(30, 24, u), lerp(24, 20, u), 0, 3, 0, 42); return; }
  // ---------- H: four small sips ----------
  if (t < 40.54) { let lev = LV; SIPS.forEach(s => { lev -= 0.1 * ss(seg(t, s - 0.05, s + 0.2)); }); const h = glassShot(t, lev, SIPS.map(s => [s, 0.8]));
    const u = (t - 35.48) / 5.06; look(lerp(10, 4, u), lerp(14, 13, u), lerp(21, 19, u), 0, 6.5, 0, 38); return; }
  // ---------- I: too much water dilutes sodium ----------
  if (t < 44.54) { show('VES'); scene.fog = new THREE.FogExp2('#3a0508', 0.02); setFX(1.0, 0.35); renderer.shadowMap.enabled = false;
    const dil = ss(seg(t, 41.7, 43.6)); vesselAt(t, 0.25 + 0.75 * dil, dil, 1); const u = (t - 40.54) / 4; look(-14 + u * 3, 2, 7, 8, 0, 0, 55); return; }
  // ---------- J: question ----------
  { const h = glassShot(t, LV, [[44.6, 0.6], [45.7, 0.5], [46.6, 0.4]]); const u = (t - 44.54) / 2.74; look(lerp(-12, -9, u), 19, lerp(25, 23, u), 0, 7, 0, 38); }
}

// ---------------- overlay ----------------
const GRN = '#9be37a', RED = '#ff5a4a', YEL = '#ffd84a', CY = '#7fd4ff';
function fitFont(x, s, size, maxW, weight = 900) { let fs = size; x.font = `${weight} ${fs}px Mont`; while (x.measureText(s).width > maxW && fs > 30) { fs -= 4; x.font = `${weight} ${fs}px Mont`; } return fs; }
function big(x, s, px, py, size, col = '#fff', a = 1, align = 'center', maxW = 960) { const fs = fitFont(x, s, size, maxW); shadowText(x, s, px, py, `900 ${fs}px Mont`, col, align, a); return fs; }
function topShade(x, a, h = 760) { x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, h); x.restore(); }
function block(x, t, t0, t1, l1, l2, c1 = '#fff', c2 = YEL, sub = null, y = 300, size = 120) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .2)) * fadeOut(t, t1); topShade(x, a, 720);
  big(x, l1, W / 2, y, size, c1, a); if (l2) big(x, l2, W / 2, y + size * 1.08, size, c2, a * (t0 <= 0 ? 1 : fadeIn(t, t0 + 0.12, .2))); if (sub) shadowText(x, sub, W / 2, y + (l2 ? size * 1.08 : 0) + 80, '600 46px Inter', '#fff', 'center', a * fadeIn(t, t0 + 0.3)); }
function check(x, p, ok, a, sc = 1) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(p[0], p[1]); x.scale(sc, sc); x.fillStyle = ok ? 'rgba(40,140,60,.92)' : 'rgba(190,40,30,.92)'; x.beginPath(); x.arc(0, 0, 48, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath();
  if (ok) { x.moveTo(-20, 2); x.lineTo(-5, 18); x.lineTo(22, -16); } else { x.moveTo(-17, -17); x.lineTo(17, 17); x.moveTo(17, -17); x.lineTo(-17, 17); } x.stroke(); x.restore(); }
function pill(x, a, s1, s2, y = 1250) { x.save(); x.globalAlpha = a * 0.62; x.fillStyle = '#000'; x.beginPath(); x.roundRect(80, y - 80, 920, s2 ? 180 : 120, 60); x.fill(); x.restore(); shadowText(x, s1, W / 2, y, '800 52px Mont', '#fff', 'center', a); if (s2) shadowText(x, s2, W / 2, y + 70, '700 46px Inter', YEL, 'center', a); }
function tag(x, s, a) { shadowText(x, s, W - 40, 1870, '600 28px Inter', 'rgba(255,255,255,.75)', 'right', a); }
function bar(x, a, X, Y, w, v, col, label, right) { x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.roundRect(X, Y, w, 44, 22); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, Math.max(44, w * v), 44, 22); x.fill(); x.restore(); shadowText(x, label, X, Y - 18, '700 40px Inter', '#fff', 'left', a); if (right) shadowText(x, right, X + w, Y - 18, '800 40px Mont', col, 'right', a); }
function timeline(x, t) { if (t < 7.4 || t > 12.82) return; const a = fadeIn(t, 7.45, .25) * fadeOut(t, 12.65, .15); topShade(x, a, 760);
  shadowText(x, 'EL AGUA TARDA…', W / 2, 220, '900 64px Mont', '#fff', 'center', a);
  bar(x, a, 120, 360, 840, ss(seg(t, 7.6, 9.4)) * 0.35, CY, 'en empezar a llegar a la sangre', 'minutos');
  if (t > 10.1) bar(x, a * fadeIn(t, 10.15, .2), 120, 520, 840, ss(seg(t, 10.2, 12.2)), '#ff9a4a', 'en repartirse por el cuerpo', 'hasta 2 h'); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // A
  if (t < 3.46) { const a = fadeOut(t, 3.3, 0.15); topShade(x, a, 760); big(x, 'LA SED SE VA', W / 2, 300, 140, '#fff', a); big(x, 'ANTES QUE EL AGUA', W / 2, 440, 110, YEL, a); }
  // A2
  if (t > 3.5 && t < 6.92) { const a = fadeIn(t, 3.52, .2) * fadeOut(t, 6.75, .15); topShade(x, a, 600); big(x, 'NO ES EL AGUA:', W / 2, 260, 100, '#fff', a); if (t > 5.4) big(x, 'ES TU GARGANTA', W / 2, 380, 110, CY, a * fadeIn(t, 5.45, .2));
    if (t > 4.6 && t < 6.5) { const p = toScreen(THR_PATH.getPointAt(0.42)); marker(x, [p[0] + 40, p[1]], 'trago', fadeIn(t, 4.65, .2) * fadeOut(t, 6.3, .15), 1); } tag(x, 'Esquema', a); }
  // B
  timeline(x, t); if (t > 6.92 && t < 12.82) tag(x, 'Recreación 3D · dentro de un vaso sanguíneo', 1);
  // C
  block(x, t, 12.9, 15.3, 'LA SED SE CALMA', 'EN SEGUNDOS', '#fff', CY, null, 300, 120);
  // D
  if (t > 15.5 && t < 18.72) { const a = fadeIn(t, 15.55, .2) * fadeOut(t, 18.55, .15); label(x, t, 15.55, 18.55, 'Univ. Nacional de Seúl · en ratones', 70, 560, { size: 44 }); tag(x, 'Recreación 3D', a); }
  // E
  if (t > 18.75 && t < 24.7) { const a = fadeIn(t, 18.8, .2) * fadeOut(t, 24.55, .15); topShade(x, a, 640); const on = t < 23.9;
    big(x, on ? 'NEURONAS DE LA SED' : 'SE CALLAN', W / 2, 290, on ? 96 : 130, on ? '#ff8a6a' : CY, a);
    if (t > 20.75) shadowText(x, 'órgano subfornical (cerebro de ratón)', W / 2, 380, '700 46px Inter', '#fff', 'center', a * fadeIn(t, 20.8));
    if (t > 22.6 && t < 23.9) pill(x, fadeIn(t, 22.62, .15), '…en cuanto el ratón traga', null, 1300); tag(x, 'Recreación 3D', a); }
  // F
  if (t > 24.72 && t < 30.0) { const a = fadeIn(t, 24.75, .2) * fadeOut(t, 29.85, .15); topShade(x, a, 640); big(x, 'Y SE CALLABAN…', W / 2, 270, 104, '#fff', a);
    if (t > 27.75) { const b = a * fadeIn(t, 27.8, .15); check(x, [190, 410], true, b); shadowText(x, 'con agua salada', 270, 432, '800 64px Mont', YEL, 'left', b); }
    if (t > 28.7) { const b = a * fadeIn(t, 28.72, .15); check(x, [190, 540], true, b); shadowText(x, 'tragando en seco', 270, 562, '800 64px Mont', YEL, 'left', b); } tag(x, 'Recreación 3D', a); }
  // G
  if (t > 30.05 && t < 35.48) { const a = fadeIn(t, 30.1, .2) * fadeOut(t, 35.3, .15); topShade(x, a, 640); big(x, 'SENSOR DE PRESIÓN', W / 2, 270, 100, '#fff', a); if (t > 32.0) big(x, 'PIEZO2', W / 2, 400, 130, CY, a * fadeIn(t, 32.05, .2));
    if (t > 34.15) pill(x, fadeIn(t, 34.2, .15) * a, 'cada trago → aviso al cerebro', null, 1300); tag(x, 'Recreación 3D (esquema de la proteína)', a); }
  // H
  if (t > 35.5 && t < 40.54) { const a = fadeIn(t, 35.52, .2) * fadeOut(t, 40.4, .15); topShade(x, a, 760); big(x, 'EN PERSONAS', W / 2, 250, 96, '#fff', a);
    for (let i = 0; i < 4; i++) { const k = fadeIn(t, SIPS[i] - 0.02, .12); x.save(); x.globalAlpha = a * k; x.fillStyle = CY; x.beginPath(); const cx = W / 2 - 240 + i * 160, cy = 360; x.moveTo(cx, cy - 46); x.bezierCurveTo(cx + 40, cy, cx + 34, cy + 40, cx, cy + 40); x.bezierCurveTo(cx - 34, cy + 40, cx - 40, cy, cx, cy - 46); x.fill(); x.restore(); }
    if (t > 37.5) { const b = a * fadeIn(t, 37.55, .2); bar(x, b, 120, 530, 840, 0.85 * ss(seg(t, 37.6, 38.6)), CY, '4 sorbos pequeños', 'más alivio'); bar(x, b * fadeIn(t, 38.8, .2), 120, 670, 840, 0.45 * ss(seg(t, 38.9, 39.8)), '#c8c8c8', 'agua retenida en la boca', 'menos'); } tag(x, 'Comparación cualitativa', a); }
  // I
  if (t > 40.56 && t < 44.54) { const a = fadeIn(t, 40.58, .2) * fadeOut(t, 44.4, .15); topShade(x, a, 640); big(x, 'UN FRENO', W / 2, 280, 140, '#fff', a);
    if (t > 41.75) { shadowText(x, 'beber de más diluye', W / 2, 390, '800 60px Mont', YEL, 'center', a * fadeIn(t, 41.8, .2)); shadowText(x, 'el sodio de la sangre', W / 2, 460, '800 60px Mont', YEL, 'center', a * fadeIn(t, 42.1, .2)); }
    if (t > 42.9) { const p = toScreen(V3(6, 2.5, 0)); marker(x, p, 'Na⁺ (sodio)', a * fadeIn(t, 42.95, .2), 1); } tag(x, 'Recreación 3D', a); }
  // J
  if (t > 44.56 && t < 47.28) { const a = fadeIn(t, 44.58, .2) * fadeOut(t, 47.1, .15); topShade(x, a, 700); big(x, '¿TRAGOS GRANDES', W / 2, 300, 110, '#fff', a); big(x, 'O SORBITOS?', W / 2, 430, 120, CY, a * fadeIn(t, 45.9, .2)); shadowText(x, 'dímelo en comentarios ↓', W / 2, 525, '700 46px Inter', '#fff', 'center', a * fadeIn(t, 46.2)); }
  // K
  if (t > 47.3 && t < 53.0) { const a = fadeIn(t, 47.32) * fadeOut(t, 52.7, .3); pill(x, a, 'Cada día, algo que la ciencia', 'acaba de descubrir · sígueme', 1230); }
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay };
for (const tw of [0.5, 5, 9, 14, 17, 20, 27, 32, 37, 42, 45, 50, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(0.3); const [p, q] = camG(0.6); lookV(p, q, 36); drawFace(3, 1); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); topShade(x, 1, 900);
  big(x, 'TU GARGANTA', W / 2, 300, 160, '#fff'); big(x, 'DECIDE', W / 2, 470, 190, CY);
  x.save(); x.fillStyle = 'rgba(0,0,0,.62)'; x.strokeStyle = CY; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 450, 1520, 900, 270, 50); x.fill(); x.stroke(); x.restore();
  shadowText(x, 'sed calmada:', W / 2 - 220, 1610, '700 44px Inter', '#fff', 'center'); big(x, 'SEGUNDOS', W / 2 - 220, 1710, 84, CY, 1, 'center', 400);
  shadowText(x, 'agua repartida:', W / 2 + 220, 1610, '700 44px Inter', '#fff', 'center'); big(x, 'HASTA 2 H', W / 2 + 220, 1710, 84, '#ff9a4a', 1, 'center', 400);
  shadowText(x, 'recreación 3D', W / 2, 1880, '600 30px Inter', '#fff', 'center');
};
