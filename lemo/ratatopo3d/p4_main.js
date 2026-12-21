// =====================================================================
// CAST + STAGE + SHOTS
// =====================================================================
const STG = grp('STG');
STG.add(bgSphere('0.16,0.18,0.22', '0.04,0.05,0.06', 400, BOKEH));
const SFLOOR = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshPhysicalMaterial({ color: '#15181e', roughness: 0.35, clearcoat: 0.8, envMap: ENV, envMapIntensity: 0.3 })); SFLOOR.rotation.x = -Math.PI / 2; SFLOOR.receiveShadow = true; STG.add(SFLOOR);
const SKEY = new THREE.SpotLight('#fff4ea', 3500, 0, 0.55, 0.6, 2); SKEY.position.set(-10, 32, 22); SKEY.castShadow = true; SKEY.shadow.mapSize.set(1024, 1024); STG.add(SKEY); STG.add(SKEY.target);
const SRIMA = new THREE.SpotLight('#ffb27a', 3000, 0, 0.5, 0.6, 2); SRIMA.position.set(18, 12, -20); STG.add(SRIMA); STG.add(SRIMA.target);
const SRIMB = new THREE.SpotLight('#7fd4ff', 2500, 0, 0.5, 0.6, 2); SRIMB.position.set(-22, 10, -16); STG.add(SRIMB); STG.add(SRIMB.target);
STG.add(new THREE.HemisphereLight('#a0b0c8', '#101010', 0.5));
const MOUSE = makeMouse({ shells: 12 }); STG.add(MOUSE);
const MR_STG = makeMoleRat(); STG.add(MR_STG);
const MR_TUN = makeMoleRat(); TUN.add(MR_TUN);
const PUPS = [0, 1, 2].map(i => { const p = makeMoleRat({ pup: true }); TUN.add(p); return p; });
const MR_LAB = makeMoleRat(); LAB.add(MR_LAB);

function setFX(exp, bl) { renderer.toneMappingExposure = exp; bloom.strength = bl; }
// mole-rat walking along the tunnel toward the camera (+z)
function walkTunnel(m, t, z, o = {}) { const p = tunPoint(z); const p2 = tunPoint(z + 1); const yaw = Math.atan2(p2.x - p.x, 1);
  m.position.set(p.x, 0.0, z); m.rotation.set(0, -Math.PI / 2 + yaw, 0); m.scale.setScalar(o.s ?? 1); m.updateMatrixWorld(true);
  m.userData.update({ t, walk: o.walk ?? t * 2.4, walkAmt: o.walkAmt ?? 1, pitch: o.pitch ?? 0.05 * Math.sin(t * 3), yaw: o.yaw ?? 0.15 * Math.sin(t * 1.7), co2: o.co2 ?? 0, o2: o.o2 ?? 0, vein: o.vein ?? 0, glow: o.glow ?? 0 }); }
function tunnelShot(cool = 0) { show('TUN'); scene.fog = null; renderer.shadowMap.enabled = false; MR_TUN.visible = true; PUPS.forEach(p => p.visible = false); DUST.material.uniforms.uT.value = 0; }
const zHero = t => 2 + t * 1.1;
function placeRoom(m, t, x, z, ry, o = {}) { m.position.set(x, o.y ?? -0.3, z); m.rotation.set(0, ry, 0); m.scale.setScalar(o.s ?? 1); m.updateMatrixWorld(true);
  m.userData.update({ t, walk: o.walk ?? t * 2.0, walkAmt: o.walkAmt ?? 0, pitch: o.pitch ?? 0.05 * Math.sin(t * 2), yaw: o.yaw ?? 0.2 * Math.sin(t * 1.1), co2: o.co2 ?? 0, o2: o.o2 ?? 0, vein: o.vein ?? 0, glow: o.glow ?? 0, bend: o.bend ?? 0 }); }
const RX = NEST_C.x + 8, RZ = NEST_C.z + 7;   // adult's spot in the chamber                     // animal head z while walking
// frame-0 camera (reused at the end for the loop)
function camHook(t, z) { const k = eo(clamp(t / 4.7)); const hz = z + 5.3; return [V3(lerp(-1.8, -0.9, k), lerp(2.9, 2.1, k), hz + lerp(11, 6.2, k)), V3(0.0, lerp(1.4, 1.2, k), hz - 0.8)]; }

function update(t) {
  scene.background = null; DUST.material.uniforms.uT.value = t; DUST.material.uniforms.uDrift.value = 0.4; LAB_BG.material.uniforms.uT.value = t;
  // ---------- A: hook in the burrow / N: back to frame 0 ----------
  if (t < 4.70 || t >= 50.0) { tunnelShot(); setFX(1.05, 0.5);
    const tt = t < 4.7 ? t : t - 56.0 + 0.0; const z = zHero(t < 4.7 ? t : (t - 56)); walkTunnel(MR_TUN, t, z, { co2: 0.45, walkAmt: 0.8 });
    const [p, q] = camHook(t < 4.7 ? t : 0, z); let P = p, Q = q;
    if (t >= 50.0) { const u = eio(clamp((t - 50.4) / 5.4)); const pw = V3(0.9, 3.8, z + 14), qw = V3(0, 1.2, z + 3); const [p0, q0] = camHook(0, z); P = pw.clone().lerp(p0, u); Q = qw.clone().lerp(q0, u); }
    P.add(shake(t, 0.025)); lookV(P, Q, 40); tunnelLights(V3(P.x + 1.5, 4.5, P.z - 1), V3(-1, 3.5, z - 14), 1.0, 0.7); return; }
  // ---------- B: other mammals can't (stage: mouse vs mole-rat) ----------
  if (t < 7.34) { show('STG'); setFX(1.0, 0.35); renderer.shadowMap.enabled = true; MOUSE.visible = true;
    MOUSE.position.set(-3.6, 0, -7); MOUSE.rotation.set(0, -Math.PI / 2 + 0.6, 0); MOUSE.updateMatrixWorld(true); MOUSE.userData.update({ t, pitch: 0.1, yaw: 0.2 * Math.sin(t * 1.3), sniff: t * 30 });
    MR_STG.position.set(2.2, 0, 3); MR_STG.rotation.set(0, -Math.PI / 2 - 0.6, 0); MR_STG.updateMatrixWorld(true); MR_STG.userData.update({ t, walkAmt: 0, co2: 0.8, yaw: 0.2 * Math.sin(t * 1.1), pitch: 0.05 });
    for (const [l, p] of [[SKEY, V3(0, 1, 0)], [SRIMA, V3(4, 1, 0)], [SRIMB, V3(-4, 1, 0)]]) { l.target.position.copy(p); l.target.updateMatrixWorld(); }
    const u = (t - 4.7) / 2.64; look(lerp(-4, 1, u), lerp(13, 11, u), lerp(42, 38, u), -0.5, 1.4, -1.5, 36); return; }
  // ---------- C: name: hero close-up ----------
  if (t < 9.46) { tunnelShot(); setFX(1.0, 0.4); placeRoom(MR_TUN, t, RX, RZ, -Math.PI / 2 + 0.35, { walkAmt: 0.5, walk: t * 1.6, co2: 0.2, pitch: 0.08 + 0.06 * Math.sin(t * 2), yaw: 0.25 * Math.sin(t * 0.9) });
    const u = eio((t - 7.34) / 2.12); const a = lerp(-0.6, 0.9, u); const c = V3(RX + 0.6, 0.9, RZ + 1.0); const P = V3(c.x + Math.sin(a) * 13, lerp(4.6, 3.0, u), c.z + Math.cos(a) * 13); c.y = 1.9;
    lookV(P, c, 40); tunnelLights(V3(P.x + 2, 6, P.z + 1), V3(RX - 6, 4, RZ - 6), 1.0, 0.8); return; }
  // ---------- D: burrows under East Africa (soil cross-section) ----------
  if (t < 11.52) { show('SOIL'); setFX(1.0, 0.3); renderer.shadowMap.enabled = false; const u = eio((t - 9.46) / 2.06);
    look(lerp(-30, 10, u), lerp(70, -50, u), lerp(700, 520, u), lerp(-20, 0, u), lerp(40, -130, u), lerp(-400, 150, u), 42); return; }
  // ---------- E: hairless skin, vessels near the surface ----------
  if (t < 15.34) { tunnelShot(); setFX(0.95, 0.55); const vein = ss(seg(t, 12.6, 13.4)); placeRoom(MR_TUN, t, RX, RZ, -Math.PI / 2 + 0.35, { walkAmt: 0.2, walk: t * 1.0, vein, glow: vein * (0.55 + 0.45 * Math.sin(t * 7.5)) ** 2, pitch: 0.1, yaw: 0.1 * Math.sin(t) });
    const u = (t - 11.52) / 3.82; const c = V3(RX + 1.2, 1.1, RZ); const a = lerp(-0.2, 0.25, u); const r = lerp(9.0, 6.5, u); const P = V3(c.x + Math.sin(a) * r, lerp(3.6, 2.9, u), c.z + Math.cos(a) * r); lookV(P, c, 36); tunnelLights(V3(P.x - 1, 6, P.z + 2), V3(RX - 6, 4, RZ - 6), 1.0, 0.7); return; }
  // ---------- F: dual chamber in the lab ----------
  if (t < 21.94) { show('LAB'); scene.fog = null; setFX(1.0, 0.35); renderer.shadowMap.enabled = true; const skin = ss(seg(t, 20.9, 21.5));
    MR_LAB.position.set(-0.6, 0.02, 0); MR_LAB.rotation.set(0, 0, 0); MR_LAB.scale.setScalar(1); MR_LAB.updateMatrixWorld(true); MR_LAB.userData.update({ t, walkAmt: 0, co2: 0.15 + 0.7 * skin, pitch: 0.06, yaw: 0.08 * Math.sin(t * 1.2) });
    drawScreen(t, 0.15 + 0.85 * skin); labLights(1, 2, 0); const u = eio((t - 15.34) / 6.6); const a = lerp(0.95, -0.35, u);
    look(1 + Math.sin(a) * lerp(30, 22, u), lerp(16, 9, u), Math.cos(a) * lerp(30, 22, u), lerp(0, 1.2, u), lerp(2.5, 1.8, u), lerp(-2, 0, u), 40); return; }
  // ---------- G: 5 % of CO2 out through the skin (lab close-up) ----------
  if (t < 25.86) { show('LAB'); setFX(1.05, 0.55); renderer.shadowMap.enabled = true; MR_LAB.userData.update({ t, walkAmt: 0, co2: 1.0, pitch: 0.06, yaw: 0.08 * Math.sin(t * 1.2) }); drawScreen(t, 1);
    labLights(-1, 1, 0); const u = (t - 21.94) / 3.92; look(lerp(-5, -1, u), lerp(6.5, 4.5, u), lerp(14, 11.5, u), lerp(-1.6, -0.2, u), 1.0, 0, 40); return; }
  // ---------- H: <1 % vs 5 % (stage) ----------
  if (t < 30.06) { show('STG'); setFX(1.0, 0.4); renderer.shadowMap.enabled = true;
    MOUSE.position.set(-3.6, 0, -7); MOUSE.rotation.set(0, -Math.PI / 2 + 0.6, 0); MOUSE.updateMatrixWorld(true); MOUSE.userData.update({ t, pitch: 0.1, yaw: 0.2 * Math.sin(t * 1.3), sniff: t * 30 });
    MR_STG.position.set(2.2, 0, 3); MR_STG.rotation.set(0, -Math.PI / 2 - 0.6, 0); MR_STG.updateMatrixWorld(true); MR_STG.userData.update({ t, walkAmt: 0, co2: 1.0, yaw: 0.2 * Math.sin(t * 1.1), pitch: 0.05 });
    const u = (t - 25.86) / 4.2; look(lerp(2, -1, u), lerp(20, 17, u), lerp(44, 41, u), -0.5, -1.5, -1.5, 36); return; }
  // ---------- I/J/K: pups in the nest chamber; O2 in; growing up ----------
  if (t < 42.95) { tunnelShot(); MR_TUN.visible = false; setFX(1.05, 0.55);
    const grow = ss(seg(t, 40.5, 42.6)); const o2 = t < 32.6 ? 0.15 : (1 - grow) * (t > 37.9 ? 0.7 : 0.45);
    const SP = [[-1.6, -0.5, 0.4], [1.8, 0.9, -2.2], [0.3, -2.4, 1.2]];
    PUPS.forEach((p, i) => { p.visible = i === 0 || t < 32.72; const s = lerp(0.42, i === 0 ? 0.95 : 0.42, grow); p.position.set(NEST_C.x - 3 + SP[i][0] * (i === 0 ? 1 - grow : 1), -0.35, NEST_C.z - 3 + SP[i][1]); p.rotation.set(0, SP[i][2] + (i === 0 ? 0.5 * grow : 0), 0); p.scale.set(s * lerp(0.85, 1, i === 0 ? grow : 0), s, s); p.updateMatrixWorld(true);
      p.userData.U.uPup.value = 1 - grow; p.userData.update({ t: t + i * 1.7, walkAmt: 0, bend: 0.25 * Math.sin(t * 0.8 + i), pitch: 0.1 * Math.sin(t * 1.3 + i), yaw: 0.3 * Math.sin(t * 0.7 + i * 2), co2: 0, o2: i === 0 ? o2 : 0.15, vein: 0.5 * (1 - grow) }); });
    const c = NEST_C.clone(); let P, Q;
    if (t < 32.72) { const u = eo((t - 30.06) / 2.66); P = V3(c.x - 3 + lerp(12, 7, u), lerp(5.0, 3.5, u), c.z - 3 + lerp(16, 10, u)); Q = V3(c.x - 3, -0.2, c.z - 3); }
    else if (t < 40.46) { const u = (t - 32.72) / 7.74; const a = lerp(0.35, -0.25, u); const pp = PUPS[0].position; P = V3(pp.x + Math.sin(a) * lerp(6.0, 5.0, u), lerp(2.6, 2.2, u), pp.z + Math.cos(a) * lerp(6.0, 5.0, u)); Q = V3(pp.x + 0.6, 0.3, pp.z + 0.4); }
    else { const u = eio((t - 40.46) / 2.5); const pp = PUPS[0].position; P = V3(pp.x + lerp(1.5, 4, u), lerp(2.2, 4.5, u), pp.z + lerp(5.0, 11, u)); Q = V3(pp.x + 1, lerp(0.3, 0.8, u), pp.z); }
    lookV(P, Q, 40); tunnelLights(V3(P.x + 2, P.y + 2.5, P.z), V3(c.x - 8, 4, c.z - 8), 1.0, 0.8); return; }
  // ---------- L: 18 minutes without oxygen ----------
  if (t < 46.8) { tunnelShot(); const cool = ss(seg(t, 43.2, 44.2)); setFX(1.0, 0.35); const z = -10; DUST.material.uniforms.uDrift.value = 0.4 * (1 - cool);
    walkTunnel(MR_TUN, t, z, { walkAmt: 0, bend: 0.35, pitch: 0.15 + 0.02 * Math.sin(t * 0.8), yaw: 0.35, co2: 0 });
    const u = (t - 43.0) / 3.8; const P = V3(lerp(2.2, 1.8, u), lerp(4.2, 3.6, u), z + lerp(13, 10.5, u)); lookV(P, V3(0, 1, z + 2.0), 40); tunnelLights(V3(P.x - 1, 5, P.z), V3(-1, 3, z - 10), lerp(1, 0.75, cool), 0.6, cool * 0.85); return; }
  // ---------- M: question ----------
  { tunnelShot(); setFX(1.05, 0.45); const z = 6; walkTunnel(MR_TUN, t, z, { walkAmt: 0, co2: 0.35, pitch: -0.12 + 0.05 * Math.sin(t * 2.2), yaw: 0.12 * Math.sin(t * 1.6) });
    const u = (t - 46.8) / 3.2; const P = V3(lerp(0.8, 0.4, u), lerp(2.4, 2.0, u), z + 5.3 + lerp(6.5, 5.2, u)); lookV(P, V3(0, 1.25, z + 5.2), 38); tunnelLights(V3(P.x + 1.5, 4.5, P.z - 1), V3(-1, 3.5, z - 14), 1.0, 0.7); }
}

// ---------------- overlay ----------------
const ORG = '#ffb27a', CY = '#7fd4ff', YEL = '#ffd84a', GRN = '#9be37a';
function fitFont(x, s, size, maxW, weight = 900) { let fs = size; x.font = `${weight} ${fs}px Mont`; while (x.measureText(s).width > maxW && fs > 30) { fs -= 4; x.font = `${weight} ${fs}px Mont`; } return fs; }
function big(x, s, px, py, size, col = '#fff', a = 1, align = 'center', maxW = 960) { const fs = fitFont(x, s, size, maxW); shadowText(x, s, px, py, `900 ${fs}px Mont`, col, align, a); return fs; }
function topShade(x, a, h = 760) { x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, h); x.restore(); }
function botShade(x, a) { x.save(); const g = x.createLinearGradient(0, H - 520, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, H - 520, W, 520); x.restore(); }
function check(x, p, ok, a, sc = 1) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(p[0], p[1]); x.scale(sc, sc); x.fillStyle = ok ? 'rgba(40,140,60,.92)' : 'rgba(190,40,30,.92)'; x.beginPath(); x.arc(0, 0, 48, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath();
  if (ok) { x.moveTo(-20, 2); x.lineTo(-5, 18); x.lineTo(22, -16); } else { x.moveTo(-17, -17); x.lineTo(17, 17); x.moveTo(17, -17); x.lineTo(-17, 17); } x.stroke(); x.restore(); }
function pill(x, a, s1, s2, y = 1250, c2 = YEL) { x.save(); x.globalAlpha = a * 0.62; x.fillStyle = '#000'; x.beginPath(); x.roundRect(80, y - 80, 920, s2 ? 180 : 120, 60); x.fill(); x.restore(); shadowText(x, s1, W / 2, y, '800 52px Mont', '#fff', 'center', a); if (s2) shadowText(x, s2, W / 2, y + 70, '700 46px Inter', c2, 'center', a); }
function tag(x, s, a) { shadowText(x, s, W - 40, 1870, '600 28px Inter', 'rgba(255,255,255,.75)', 'right', a); }
function bar(x, a, X, Y, w, v, col, lab, right) { x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(255,255,255,.16)'; x.beginPath(); x.roundRect(X, Y, w, 50, 25); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect(X, Y, Math.max(50, w * v), 50, 25); x.fill(); x.restore(); shadowText(x, lab, X, Y - 18, '700 42px Inter', '#fff', 'left', a); if (right) shadowText(x, right, X + w, Y - 18, '900 52px Mont', col, 'right', a); }
function ringGauge(x, cx, cy, r, v, col, a, txt, sub) { x.save(); x.globalAlpha = a; x.lineWidth = 26; x.strokeStyle = 'rgba(255,255,255,.15)'; x.beginPath(); x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.arc(cx, cy, r + 13, 0, TAU); x.fill(); x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.stroke(); x.strokeStyle = col; x.lineCap = 'round'; x.beginPath(); x.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * v); x.stroke(); x.restore();
  big(x, txt, cx, cy + 30, 96, col, a, 'center', r * 1.7); if (sub) shadowText(x, sub, cx, cy + r + 62, '700 42px Inter', '#fff', 'center', a); }
const pct = v => v.toFixed(1).replace('.', ',') + ' %';
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  // A hook: big text from frame 0
  if (t < 4.7) { const a = fadeOut(t, 4.55, 0.15); topShade(x, a, 760); const pop = 1 + 0.08 * Math.exp(-t * 6); x.save(); x.translate(W / 2, 330); x.scale(pop, pop); big(x, 'RESPIRA', 0, 0, 170, '#fff', a); big(x, 'POR LA PIEL', 0, 150, 130, ORG, a); x.restore();
    if (t > 3.4) pill(x, fadeIn(t, 3.42, .15) * a, '…como una rana', null, 1280); tag(x, 'Recreación 3D · rata topo desnuda', a); }
  // B
  if (t > 4.72 && t < 7.34) { const a = fadeIn(t, 4.75, .2) * fadeOut(t, 7.2, .15); topShade(x, a, 620); big(x, 'CASI NINGÚN', W / 2, 270, 120, '#fff', a); big(x, 'OTRO MAMÍFERO', W / 2, 395, 110, '#fff', a * fadeIn(t, 4.9, .2));
    if (t > 5.4) { const pm = toScreen(V3(-3.6, 4.6, -7)); check(x, pm, false, a * fadeIn(t, 5.45, .15), 1 + 0.2 * Math.exp(-(t - 5.45) * 8)); }
    if (t > 6.1) { const pr = toScreen(V3(2.4, 3.8, 3)); check(x, pr, true, a * fadeIn(t, 6.15, .15), 1 + 0.2 * Math.exp(-(t - 6.15) * 8)); } tag(x, 'Recreación 3D', a); }
  // C
  if (t > 7.36 && t < 9.46) { const a = fadeIn(t, 7.4, .2) * fadeOut(t, 9.32, .14); topShade(x, a, 600); big(x, 'RATA TOPO', W / 2, 280, 150, '#fff', a); big(x, 'DESNUDA', W / 2, 425, 150, ORG, a * fadeIn(t, 7.6, .2)); shadowText(x, 'Heterocephalus glaber', W / 2, 510, 'italic 600 46px Inter', '#fff', 'center', a * fadeIn(t, 7.9)); tag(x, 'Recreación 3D', a); }
  // D
  if (t > 9.48 && t < 11.52) { const a = fadeIn(t, 9.5, .2) * fadeOut(t, 11.4, .12); topShade(x, a, 600); big(x, 'BAJO TIERRA', W / 2, 270, 130, '#fff', a); shadowText(x, 'este de África', W / 2, 360, '800 64px Mont', YEL, 'center', a * fadeIn(t, 10.4, .2));
    label(x, t, 10.0, 11.4, 'Kenia · Etiopía · Somalia · Yibuti', 120, 1300, { size: 40 }); tag(x, 'Recreación 3D · túneles en esquema', a); }
  // E
  if (t > 11.54 && t < 15.34) { const a = fadeIn(t, 11.56, .2) * fadeOut(t, 15.2, .14); topShade(x, a, 560); big(x, 'SIN PELO', W / 2, 270, 140, '#fff', a);
    if (t > 12.6) shadowText(x, 'vasos a flor de piel', W / 2, 370, '800 60px Mont', ORG, 'center', a * fadeIn(t, 12.65, .2));
    tag(x, 'Recreación 3D', a); }
  // F
  if (t > 15.36 && t < 21.94) { const a = fadeIn(t, 15.4, .2) * fadeOut(t, 21.8, .14); topShade(x, a, 600); label(x, t, 15.45, 21.8, 'Universidad de Ottawa', 80, 250, { size: 46, acc: true });
    big(x, 'CÁMARA DOBLE', W / 2, 400, 110, '#fff', a * fadeIn(t, 17.7, .2));
    if (t > 19.8) { const ph = toScreen(V3(6.1, 4.6, 0)); marker(x, ph, 'BOCA', a * fadeIn(t, 19.85, .2), 1); }
    if (t > 21.1) { const pb = toScreen(V3(-3.5, 4.6, 0)); marker(x, pb, 'PIEL', a * fadeIn(t, 21.15, .15), -1); } tag(x, 'Recreación 3D · respirometría de dos compartimentos', a); }
  // G
  if (t > 21.96 && t < 25.86) { const a = fadeIn(t, 22.0, .2) * fadeOut(t, 25.72, .14); topShade(x, a, 680); shadowText(x, 'de media, sale por la piel', W / 2, 230, '700 50px Inter', '#fff', 'center', a);
    const v = 5; const pop = 1 + 0.14 * Math.exp(-Math.max(0, t - 23.8) * 7) * (t > 23.8 ? 1 : 0); if (t < 23.3) { /* wait for the number */ } x.save(); x.translate(W / 2, 430); x.scale(pop, pop); if (t > 23.65) big(x, Math.round(v) + ' %', 0, 0, 220, ORG, a * fadeIn(t, 23.65, .12)); x.restore();
    shadowText(x, 'de su CO₂', W / 2, 520, '800 64px Mont', '#fff', 'center', a * fadeIn(t, 24.6, .2)); tag(x, 'Recreación 3D · partículas = CO₂', a); }
  // H
  if (t > 25.88 && t < 30.06) { const a = fadeIn(t, 25.9, .2) * fadeOut(t, 29.92, .14); topShade(x, a, 760); big(x, 'POR LA PIEL', W / 2, 220, 100, '#fff', a);
    bar(x, a, 110, 380, 860, 0.2 * ss(seg(t, 26.4, 27.4)), CY, 'otros mamíferos adultos', '< 1 %'); bar(x, a * fadeIn(t, 28.4, .2), 110, 540, 860, ss(seg(t, 28.45, 29.5)), ORG, 'rata topo desnuda', '5 %');
    tag(x, 'Liberación de CO₂ por la piel · medias', a); }
  // I
  if (t > 30.08 && t < 32.72) { const a = fadeIn(t, 30.1, .2) * fadeOut(t, 32.6, .12); topShade(x, a, 600); big(x, 'PERO LO RARO:', W / 2, 270, 110, '#fff', a); big(x, 'LAS CRÍAS', W / 2, 400, 140, CY, a * fadeIn(t, 31.5, .2)); tag(x, 'Recreación 3D', a); }
  // J
  if (t > 32.74 && t < 40.46) { const a = fadeIn(t, 32.8, .2) * fadeOut(t, 40.32, .14); topShade(x, a, 640); big(x, 'OXÍGENO', W / 2, 250, 130, CY, a); shadowText(x, 'que entra por la piel', W / 2, 330, '700 50px Inter', '#fff', 'center', a);
    if (t > 36.0 && t < 38.1) ringGauge(x, W / 2, 1390, 140, 0.024 * ss(seg(t, 36.1, 36.9)), CY, a * fadeIn(t, 36.05, .2) * fadeOut(t, 37.95, .14), pct(2.4 * ss(seg(t, 36.1, 36.9))), 'de media');
    if (t > 38.1) { const v = 23.7 * ss(seg(t, 38.2, 39.6)); ringGauge(x, W / 2, 1390, 140, v / 100, YEL, a * fadeIn(t, 38.12, .2), pct(v), 'una de las crías'); }
    tag(x, 'Recreación 3D · partículas = O₂', a); }
  // K
  if (t > 40.48 && t < 42.95) { const a = fadeIn(t, 40.5, .2) * fadeOut(t, 42.8, .14); topShade(x, a, 600); big(x, 'AL CRECER', W / 2, 270, 130, '#fff', a); shadowText(x, 'esa ayuda se apaga', W / 2, 370, '800 64px Mont', CY, 'center', a * fadeIn(t, 41.3, .2)); tag(x, 'Recreación 3D', a); }
  // L
  if (t > 43.0 && t < 46.8) { const a = fadeIn(t, 43.05, .2) * fadeOut(t, 46.65, .14); topShade(x, a, 700); shadowText(x, 'aguanta sin oxígeno', W / 2, 230, '700 54px Inter', '#fff', 'center', a);
    const m = 18 * ss(seg(t, 44.3, 45.6)); const mm = Math.floor(m), ssx = Math.floor((m - mm) * 60); const stamp = t > 45.6 ? 1 + 0.12 * Math.exp(-(t - 45.6) * 7) : 1; x.save(); x.translate(W / 2, 430); x.scale(stamp, stamp);
    big(x, `${String(mm).padStart(2, '0')}:${String(ssx).padStart(2, '0')}`, 0, 0, 210, t > 45.6 ? YEL : '#fff', a); x.restore(); shadowText(x, 'minutos', W / 2, 520, '800 60px Mont', CY, 'center', a * fadeIn(t, 45.0, .2));
    tag(x, 'Park et al., Science (2017) · en laboratorio', a); }
  // M question
  if (t > 46.82 && t < 50.0) { const a = fadeIn(t, 46.85, .2) * fadeOut(t, 49.86, .14); topShade(x, a, 700); big(x, '¿CUÁNTOS SEGUNDOS', W / 2, 280, 104, '#fff', a); big(x, 'AGUANTAS SIN', W / 2, 400, 110, '#fff', a * fadeIn(t, 47.0, .2)); big(x, 'RESPIRAR?', W / 2, 525, 130, ORG, a * fadeIn(t, 47.2, .2)); shadowText(x, 'dímelo en comentarios ↓', W / 2, 615, '700 46px Inter', '#fff', 'center', a * fadeIn(t, 47.6)); }
  // N subscribe
  if (t > 50.0 && t < 55.2) { const a = fadeIn(t, 50.02) * fadeOut(t, 54.9, .3); pill(x, a, 'Cada día, algo que la ciencia', 'acaba de descubrir · sígueme', 1230, ORG); }
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay };
for (const tw of [0.5, 5, 8, 10, 13, 18, 23, 27, 31, 35, 41, 44, 48, 52, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(8.0); tunnelShot(); placeRoom(MR_TUN, 2.0, RX, RZ, -Math.PI / 2 + 0.35, { walkAmt: 0.0, co2: 0.6, pitch: 0.04, yaw: -0.18 });
  const c = MR_TUN.localToWorld(V3(0.6, 0.0, 0)); const ang = 0.75; const P = V3(c.x + Math.sin(ang) * 17, 6.0, c.z + Math.cos(ang) * 17); c.y = 1.6; lookV(P, c, 40);
  tunnelLights(V3(P.x + 2, 7, P.z + 1), V3(RX - 6, 4, RZ - 6), 1.1, 0.9); setFX(1.0, 0.35); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); topShade(x, 1, 900);
  big(x, 'RESPIRA', W / 2, 300, 190, '#fff'); big(x, 'COMO UNA RANA', W / 2, 450, 128, ORG);
  // scale bar on the floor in front of the animal: 5 cm
  const zs = MR_TUN.localToWorld(V3(0, 0, 1.6)).distanceTo(cam.position) < MR_TUN.localToWorld(V3(0, 0, -1.6)).distanceTo(cam.position) ? 1.6 : -1.6;
  const p0 = toScreen(MR_TUN.localToWorld(V3(-1.5, 0.0, zs))), p1 = toScreen(MR_TUN.localToWorld(V3(3.5, 0.0, zs)));
  x.save(); x.strokeStyle = '#fff'; x.lineWidth = 6; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 10; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); for (const p of [p0, p1]) { x.moveTo(p[0], p[1] - 16); x.lineTo(p[0], p[1] + 16); } x.stroke(); x.restore();
  shadowText(x, '5 cm', (p0[0] + p1[0]) / 2, Math.min(p0[1], p1[1]) - 26, '800 48px Mont', '#fff', 'center');
  x.save(); x.fillStyle = 'rgba(0,0,0,.62)'; x.strokeStyle = ORG; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 450, 1470, 900, 280, 50); x.fill(); x.stroke(); x.restore();
  big(x, '5 %', W / 2 - 250, 1665, 170, ORG, 1, 'center', 360); shadowText(x, 'de su CO₂', W / 2 + 150, 1595, '800 52px Mont', '#fff', 'center'); shadowText(x, 'sale por la piel', W / 2 + 150, 1665, '700 44px Inter', '#fff', 'center');
  shadowText(x, 'rata topo desnuda · recreación 3D', W / 2, 1870, '600 30px Inter', '#fff', 'center');
};
