// ---------------- per-shot update ----------------
const GROUPS = { LITTER, MOUNT, LAB, XR, DNA };
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); }
const FOG_L = new THREE.Fog('#7c7a5c', 26, 90);
const CUTS = [3.58, 4.8, 8.92, 12.62, 14.72, 20.66, 25.2, 34.08, 35.64, 38.82, 43.42, 49.86, 53.68];
const VS = 4.8, PER = 0.2;                  // scurry speed (cm/s) and trot period (s)
const LOOP = 59.4;
function litter(t) { show('LITTER'); scene.fog = FOG_L; renderer.toneMappingExposure = 1.05; bloom.strength = 0.22; DUST.material.uniforms.uT.value = t; MOSS.material.uniforms.uT.value = t; SHREW.userData.setX(0); COIN.visible = false; RULER.visible = false; }
function shrewAt(x, z, rotY, o) { SHREW.position.set(x, 0, z); SHREW.rotation.y = rotY; SHREW.userData.update(o); CSH.position.set(x - 1.2 * Math.cos(rotY), 0.03, z + 1.2 * Math.sin(rotY)); CSH.rotation.y = rotY; CSH.scale.set(7.5, 1, 2.6);
  L_SUN.target.position.set(x, 0, z); L_SUN.position.copy(L_SUN.target.position).addScaledVector(LIGHT.key, 40); L_SUN.target.updateMatrixWorld(); }
// hook / loop shot: the shrew scurries towards the camera (τ may be negative: the loop end uses τ = t − LOOP)
function runShot(tau) { const x = -3 + VS * tau; shrewAt(x, 0, 0, { t: tau + 100, run: 1, phase: tau / PER, sniff: 0.3 });
  const k = eo(clamp(tau / 3.58)); const off = V3(lerp(8.0, 4.6, k), lerp(1.3, 0.95, k), lerp(4.2, 2.4, k)); const tg = V3(x + lerp(0.6, 1.5, k), lerp(0.7, 0.6, k), 0);
  lookV(off.add(V3(x, 0, 0)).add(shake(tau, 0.02)), tg, lerp(34, 30, k)); }
function mountains(t, night = 0) { show('MOUNT'); scene.fog = night ? FOG_N : FOG_M; renderer.toneMappingExposure = night ? 1.0 : 1.0; bloom.strength = night ? 0.55 : 0.15; MSKY.material.uniforms.uNight.value = night; MMAT.userData.u.uNight.value = night;
  M_SUN.intensity = night ? 0.7 : 2.4; M_SUN.color.set(night ? '#6f8cd8' : '#fff0d8'); M_HEMI.intensity = night ? 0.25 : 0.9; M_HEMI.color.set(night ? '#4060a0' : '#b8cff0'); TRAPS.visible = false; CAPT.forEach(c => c.visible = false); SITE_RING.forEach(r => r.visible = false); MMAT.userData.u.uBand.value = 0; MMAT.userData.u.uFire.value = 0; fireFx(t, 0); }
function lab(t) { show('LAB'); scene.fog = null; renderer.toneMappingExposure = 1.0; bloom.strength = 0.08; SKULLS.forEach(s => s.visible = true); TINY_GLOW.visible = false; RULER2.visible = false; }
function update(t) {
  renderer.shadowMap.enabled = true; scene.background = new THREE.Color('#000');
  // A1 — hook: the shrew scurries at the camera
  if (t < 3.58) { litter(t); runShot(t); return; }
  // A2 — face close-up, sniffing
  if (t < 4.8) { litter(t); const k = ss(seg(t, 3.58, 4.8)); shrewAt(0, 0, 0, { t, run: 0, sniff: 1, turn: 0.15, lift: 0.05 });
    lookV(V3(lerp(5.0, 4.4, k), lerp(1.15, 1.0, k), lerp(2.6, 2.2, k)), V3(1.55, 0.5, 0.15), 28); return; }
  // A3 — a coin falls next to it
  if (t < 8.92) { litter(t); shrewAt(0, 0, 0, { t, run: 0, sniff: 1, turn: lerp(0, 0.45, ss(seg(t, 5.5, 6.3))), lift: 0.08 * ss(seg(t, 5.5, 6.0)) });
    COIN.visible = true; const tc = t - 4.95; const land = 0.52; let cy, rx = 0;
    if (tc < land) { cy = 9 - 0.5 * 33 * tc * tc; rx = tc * 9; } else { const u = tc - land; cy = 0.09 + Math.abs(Math.sin(u * 14)) * 0.5 * Math.exp(-u * 7); rx = Math.sin(u * 22) * 0.25 * Math.exp(-u * 5); }
    COIN.position.set(2.5, Math.max(0.09, cy), 1.9); COIN.rotation.set(rx, 0.3, rx * 0.6);
    const k = ss(seg(t, 4.8, 8.92)); lookV(V3(lerp(9.5, 8.3, k), lerp(4.2, 3.4, k), lerp(9.0, 9.8, k)), V3(lerp(0.9, 1.1, k), 0.45, lerp(1.0, 1.2, k)), 32); return; }
  // A4 — measuring: top view with the ruler
  if (t < 12.62) { litter(t); shrewAt(0, 0, 0, { t, run: 0, sniff: 1, turn: 0.05 * Math.sin(t), lift: 0 }); RULER.visible = true; RULER.position.set(-0.2, 0.05, 1.75); RULER.rotation.set(0, 0, 0);
    const k = ss(seg(t, 8.92, 12.62)); cam.up.set(1, 0, 0); cam.position.set(-1.4, lerp(18, 15.5, k), lerp(4.5, 5.5, k)); cam.fov = 30; cam.lookAt(-1.4, 0, 0.9); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); return; }
  // A4b — the skull: 1.3 cm
  if (t < 14.72) { lab(t); SKULLS.forEach((s, i) => s.visible = i === 0); RULER2.visible = true; RULER2.position.set(4.45, 0.05, 1.0); RULER2.rotation.set(0, 0, 0); TINY.rotation.y = 0;
    const k = ss(seg(t, 12.62, 14.72)); lookV(V3(lerp(1.0, 0.8, k), lerp(5.2, 4.6, k), lerp(4.6, 4.0, k)), V3(0.2, 0.1, 0.6), 30); LAB_KEY.target.position.set(0, 0, 0); return; }
  // B1 — 2012, the San Juan Mountains
  if (t < 20.66) { mountains(t); const k = ss(seg(t, 14.72, 20.66)); lookV(V3(lerp(70, 25, k), lerp(75, 36, k), lerp(170, 70, k)), V3(lerp(-10, 0, k), lerp(6, 3, k), lerp(-60, 0, k)), 45); return; }
  // C1 — one skull didn't fit
  if (t < 25.2) { lab(t); SKULLS.forEach(s => { s.rotation.y = -0.5; }); const g = ss(seg(t, 22.4, 23.0)); TINY_GLOW.visible = g > 0; TINY_GLOW.position.set(0, 0.25, 0); TINY_GLOW.material.uniforms.uI.value = 0.55 * g * (0.85 + 0.15 * Math.sin(t * 6));
    LAB_KEY.target.position.set(-3, 0, 0);
    if (t < 23.6) { const k = ss(seg(t, 20.66, 23.6)); lookV(V3(lerp(6.5, 5.0, k), lerp(4.5, 3.6, k), lerp(8.5, 6.5, k)), V3(lerp(-3.2, -1.2, k), 0.3, 0), 34); }
    else { const k = ss(seg(t, 23.6, 25.2)); lookV(V3(lerp(-2.6, -2.0, k), lerp(0.6, 0.45, k), lerp(6.4, 5.4, k)), V3(0.1, 0.15, 0.1), 28); TINY_GLOW.visible = false; } return; }
  // B2 — night: 125,000 trap nights, only 9, two sites
  if (t < 34.08) { mountains(t, 1); TRAPS.visible = true; const sh = seg(t, 26.9, 29.4); TRAPS.material.uniforms.uShow.value = sh; TRAPS.material.uniforms.uT.value = t; TRAPS.material.uniforms.uOp.value = lerp(1, 0.12, ss(seg(t, 29.5, 30.4)));
    CAPT.forEach((c, i) => { const a = ss(seg(t, 30.0 + i * 0.09, 30.25 + i * 0.09)); c.visible = a > 0; c.material.uniforms.uI.value = a * (1.2 + 0.3 * Math.sin(t * 5 + i)); });
    const ring = ss(seg(t, 32.1, 32.6)); SITE_RING.forEach(r => { r.visible = ring > 0; r.material.opacity = ring * 0.9; r.scale.setScalar(1 + 0.15 * Math.sin(t * 4)); });
    if (t < 32.0) { const k = ss(seg(t, 25.2, 32.0)); lookV(V3(lerp(-20, 0, k), lerp(70, 92, k), lerp(110, 96, k)), V3(lerp(-8, 0, k), 0, lerp(-10, -4, k)), 46); }
    else { const k = ss(seg(t, 32.0, 34.08)); lookV(V3(lerp(0, -2, k), lerp(92, 34, k), lerp(96, 42, k)), V3(lerp(0, -0.5, k), 3, lerp(-4, 0.5, k)), 46); } return; }
  // C2 — micro-CT X-ray then genome
  if (t < 35.64) { show('XR'); scene.fog = null; renderer.toneMappingExposure = 1.0; bloom.strength = 0.7; scene.background = new THREE.Color('#020812'); const k = seg(t, 34.08, 35.64);
    XSK.rotation.set(0, 0.5 + k * 0.9, Math.PI / 2, 'ZYX'); const sx = lerp(-1.6, 1.6, ss(k)); XRING.position.set(0, sx, 0); XRING.rotation.set(Math.PI / 2, 0, 0); XRAY_MAT.uniforms.uScan.value = sx; XPTS.material.uniforms.uT.value = t;
    lookV(V3(lerp(1.0, 0.6, k), lerp(0.5, 0.3, k), lerp(8.4, 7.6, k)), V3(0, 0.1, 0), 34); return; }
  if (t < 38.82) { show('DNA'); scene.fog = null; renderer.toneMappingExposure = 1.0; bloom.strength = 0.45; scene.background = new THREE.Color('#03060e'); const k = seg(t, 35.64, 38.82);
    DNA.rotation.y = t * 0.5; DNA_P.material.uniforms.uT.value = t; lookV(V3(2.8, lerp(-3, 2, k), 3.4), V3(0, lerp(-2.5, 2.5, k), 0), 40, 0.25); return; }
  // A5 — portrait + name
  if (t < 43.42) { litter(t); const k = ss(seg(t, 38.82, 43.42)); shrewAt(0, 0, 0, { t, run: 0, sniff: 0.6, turn: lerp(0.1, 0.35, k), lift: 0.12 });
    lookV(V3(lerp(7.5, 6.2, k), lerp(1.6, 1.3, k), lerp(4.8, 4.0, k)), V3(lerp(0.6, 1.0, k), 0.6, lerp(0.2, 0.4, k)), 30); return; }
  // B3 — tiny range, and a single fire
  if (t < 49.86) { mountains(t); const b = ss(seg(t, 43.5, 44.4)); MMAT.userData.u.uBand.value = b; MMAT.userData.u.uR.value = 24; SITE_RING.forEach(r => { r.visible = b > 0; r.material.opacity = 0.7 * b; r.scale.setScalar(1); });
    const f = ss(seg(t, 47.3, 48.2)); MMAT.userData.u.uFire.value = f; fireFx(t, f); renderer.toneMappingExposure = 1.0 - 0.15 * f; bloom.strength = 0.15 + 0.4 * f;
    const k = ss(seg(t, 43.42, 49.86)); lookV(V3(lerp(-30, -14, k), lerp(85, 52, k), lerp(95, 62, k)), V3(lerp(0, -2, k), 2, lerp(-2, 2, k)), 44); return; }
  // A6 — the question: it looks up at us
  if (t < 53.68) { litter(t); const k = ss(seg(t, 49.86, 51.2)); shrewAt(0, 0, 0, { t, run: 0, sniff: 0.8, turn: 0.3 * k, lift: 0.3 * k });
    lookV(V3(lerp(6.2, 5.6, k), lerp(1.0, 1.1, k), lerp(2.2, 2.6, k)), V3(1.4, 0.75, 0.4), 30); return; }
  // A7 — back to the opening shot (loop)
  litter(t); runShot(t - LOOP);
}
// ---------------- overlay ----------------
const GRN = '#9be37a', RED = '#ff5a4a', YEL = '#ffd84a', AMB = '#ffc35a';
function fitFont(x, s, size, maxW, weight = 900) { let fs = size; x.font = `${weight} ${fs}px Mont`; while (x.measureText(s).width > maxW && fs > 30) { fs -= 4; x.font = `${weight} ${fs}px Mont`; } return fs; }
function big(x, s, px, py, size, col = '#fff', a = 1, align = 'center', maxW = 960) { const fs = fitFont(x, s, size, maxW); shadowText(x, s, px, py, `900 ${fs}px Mont`, col, align, a); return fs; }
function topShade(x, a, h = 760) { x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, h); x.restore(); }
function stamp(x, t, t0, t1, s, px, py, size = 80, col = RED, rot = -0.08) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); x.save(); x.globalAlpha = a * k; x.translate(px, py); x.rotate(rot); x.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k);
  const fs = fitFont(x, s, size, 840); const w = x.measureText(s).width; x.strokeStyle = col; x.lineWidth = 7; x.strokeRect(-w / 2 - 26, -fs * 0.92, w + 52, fs * 1.22); x.fillStyle = col; x.textAlign = 'center'; x.fillText(s, 0, 0); x.restore(); }
function pill(x, a, s, px, py, fs = 46, col = '#fff') { if (a <= 0) return; x.save(); x.font = `800 ${fs}px Mont`; const w = x.measureText(s).width; x.globalAlpha = a * 0.62; x.fillStyle = '#000'; x.beginPath(); x.roundRect(px - w / 2 - 34, py - fs - 14, w + 68, fs + 40, (fs + 40) / 2); x.fill(); x.restore(); shadowText(x, s, px, py, `800 ${fs}px Mont`, col, 'center', a); }
function bracket(x, p0, p1, a, s) { if (a <= 0) return; const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy); const nx = -dy / L * 22, ny = dx / L * 22; x.save(); x.globalAlpha = a; x.strokeStyle = AMB; x.lineWidth = 5; x.lineCap = 'round'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 10;
  x.beginPath(); x.moveTo(p0[0] + nx, p0[1] + ny); x.lineTo(p0[0] - nx, p0[1] - ny); x.moveTo(p1[0] + nx, p1[1] + ny); x.lineTo(p1[0] - nx, p1[1] - ny); x.moveTo(p0[0], p0[1]); x.lineTo(p0[0] + dx * a, p0[1] + dy * a); x.stroke(); x.restore(); }
function counter(x, t, t0, t1, v1) { const k = seg(t, t0, t1); const v = Math.round(v1 * (1 - Math.pow(1 - k, 2.2))); return v.toLocaleString('es-ES').replace(/,/g, '.'); }
const fmtN = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
function overlay(t) { const x = OX; x.clearRect(0, 0, W, H);
  // hook
  if (t < 3.56 || t > LOOP - 0.45) { const a = t < 3.56 ? fadeOut(t, 3.3, 0.25) : ss(seg(t, LOOP - 0.45, LOOP - 0.05)); const pop = t < 3.56 ? 0.9 + 0.1 * eo(seg(t, 0, 0.25)) + 0.04 * t / 3.5 : 1; topShade(x, a, 820);
    x.save(); x.translate(W / 2, 330); x.scale(pop, pop); big(x, '88 AÑOS', 0, 0, 230, '#fff', a); x.restore(); shadowText(x, 'sin un mamífero nuevo', W / 2, 450, '800 62px Mont', YEL, 'center', a); shadowText(x, 'en Estados Unidos', W / 2, 530, '800 62px Mont', YEL, 'center', a); }
  if (t > 3.58 && t < 4.85) { const a = fadeIn(t, 3.6, .15) * fadeOut(t, 4.65, .15); topShade(x, a, 700); big(x, '…HASTA ESTE', W / 2, 360, 150, '#fff', a); }
  if (t > 4.85 && t < 8.9) { const a = fadeIn(t, 4.9, .2) * fadeOut(t, 8.7); topShade(x, a, 760); big(x, 'PESA COMO', W / 2, 300, 130, '#fff', a); big(x, 'UN CÉNTIMO', W / 2, 440, 130, YEL, a * fadeIn(t, 5.15, .2));
    const b = fadeIn(t, 6.6, .25) * fadeOut(t, 8.7); shadowText(x, 'musaraña: de 1,1 a 3 g', W / 2, 1330, '800 56px Mont', '#fff', 'center', b); shadowText(x, 'moneda de 1 céntimo: 2,3 g', W / 2, 1400, '600 42px Inter', YEL, 'center', b * fadeIn(t, 7.0, .25)); }
  if (t > 8.95 && t < 12.6) { const a = fadeIn(t, 9.0, .2) * fadeOut(t, 12.4); topShade(x, a, 600); big(x, 'MUSARAÑA', W / 2, 260, 120, '#fff', a); big(x, 'DIMINUTA', W / 2, 385, 120, YEL, a);
    const k = eo(seg(t, 10.7, 11.6)); const p0 = toScreen(V3(-5.15, 0.3, -1.0)), p1 = toScreen(V3(2.45, 0.3, -1.0)); bracket(x, p0, p1, k * a, '');
    if (k > 0) pill(x, a * fadeIn(t, 11.4, .2), '≈ 7,5 cm', Math.max(200, (p0[0] + p1[0]) / 2 + 40), (p0[1] + p1[1]) / 2 + 20, 54, AMB); }
  if (t > 12.62 && t < 14.7) { const a = fadeIn(t, 12.65, .2) * fadeOut(t, 14.5); topShade(x, a, 600); big(x, 'SU CRÁNEO', W / 2, 270, 120, '#fff', a); big(x, '1,3 cm', W / 2, 420, 150, AMB, a * fadeIn(t, 13.2, .2)); }
  if (t > 14.72 && t < 20.66) { const a = fadeIn(t, 14.75, .2) * fadeOut(t, 20.45); topShade(x, a, 700); big(x, '2012', W / 2, 330, 210, '#fff', a);
    const b = fadeIn(t, 15.4, .3) * fadeOut(t, 18.4); shadowText(x, 'Christy McCain', W / 2, 450, '800 58px Mont', YEL, 'center', a * b); shadowText(x, 'Universidad de Colorado Boulder', W / 2, 515, '600 40px Inter', '#fff', 'center', a * b);
    const c = fadeIn(t, 18.55, .3); shadowText(x, 'Montañas de San Juan', W / 2, 450, '800 58px Mont', YEL, 'center', a * c); shadowText(x, 'Colorado (EE. UU.)', W / 2, 515, '600 42px Inter', '#fff', 'center', a * c); }
  if (t > 20.7 && t < 25.2) { const a = fadeIn(t, 20.75, .2) * fadeOut(t, 25.0); topShade(x, a, 640); big(x, 'UN CRÁNEO', W / 2, 270, 120, '#fff', a); big(x, 'NO ENCAJABA', W / 2, 395, 120, YEL, a);
    if (t > 22.5 && t < 23.6) { const b = fadeIn(t, 22.56, .2) * fadeOut(t, 23.45, .15); const p = toScreen(V3(0, 0.35, 0)); pill(x, b, 'demasiado pequeño', p[0] + 40, p[1] - 140, 42, AMB); }
    if (t > 23.8) { const b = fadeIn(t, 23.88, .2); pill(x, a * b, 'dientes distintos', W / 2, 1300, 50, AMB); } }
  if (t > 25.25 && t < 26.9) { const a = fadeIn(t, 25.3, .2) * fadeOut(t, 26.75, .15); topShade(x, a, 600); big(x, 'LO RARO', W / 2, 300, 140, '#fff', a); big(x, 'VIENE AHORA', W / 2, 440, 120, YEL, a); }
  if (t > 26.9 && t < 30.4) { const a = fadeIn(t, 26.95, .15) * fadeOut(t, 30.2, .2); topShade(x, a, 640); big(x, fmtN(Math.round(125000 * (1 - Math.pow(1 - seg(t, 26.95, 29.3), 2.4)))), W / 2, 330, 200, '#fff', a); shadowText(x, 'noches de trampa', W / 2, 440, '800 64px Mont', YEL, 'center', a); }
  if (t > 30.4 && t < 32.1) { const a = fadeIn(t, 30.5, .15) * fadeOut(t, 31.95, .15); topShade(x, a, 640); big(x, 'SOLO 9', W / 2, 340, 220, AMB, a); shadowText(x, 'ejemplares', W / 2, 450, '800 64px Mont', '#fff', 'center', a); }
  if (t > 32.1 && t < 34.05) { const a = fadeIn(t, 32.14, .15) * fadeOut(t, 33.9, .15); topShade(x, a, 640); big(x, 'EN 2 SITIOS', W / 2, 330, 150, AMB, a); }
  if (t > 34.08 && t < 35.64) { const a = fadeIn(t, 34.1, .15) * fadeOut(t, 35.5, .12); pill(x, a, 'Escáner micro-TC (rayos X)', W / 2, 330, 50, '#bfe9ff'); }
  if (t > 35.64 && t < 38.82) { const a = fadeIn(t, 35.66, .15) * fadeOut(t, 38.65, .15); pill(x, a, 'Genoma completo', W / 2, 330, 54, '#bfe9ff'); stamp(x, t, 37.7, 38.6, 'ESPECIE NUEVA', W / 2, 1180, 104, GRN, -0.07); }
  if (t > 38.82 && t < 43.42) { const a = fadeIn(t, 38.9, .3) * fadeOut(t, 43.25); topShade(x, a, 640); shadowText(x, 'Sorex miipuvuchi', W / 2, 300, 'italic 900 104px Mont', '#fff', 'center', a);
    shadowText(x, 'Miipʉvʉchi = «diminuta»', W / 2, 400, '800 60px Mont', YEL, 'center', a * fadeIn(t, 41.0, .3)); shadowText(x, 'en la lengua de los ute', W / 2, 470, '600 42px Inter', '#fff', 'center', a * fadeIn(t, 41.2, .3)); }
  if (t > 43.42 && t < 49.86) { const a = fadeIn(t, 43.5, .2) * fadeOut(t, 49.65); topShade(x, a, 700);
    if (t < 47.3) { big(x, '¿EL ÁREA MÁS', W / 2, 270, 110, '#fff', a * fadeOut(t, 47.1, .2)); big(x, 'PEQUEÑA DE COLORADO?', W / 2, 390, 110, YEL, a * fadeOut(t, 47.1, .2)); shadowText(x, 'franja de 2.300 a 2.600 m', W / 2, 480, '600 44px Inter', '#fff', 'center', a * fadeOut(t, 47.1, .2) * fadeIn(t, 44.3, .3)); }
    stamp(x, t, 47.4, 49.6, 'UN SOLO INCENDIO', W / 2, 340, 110, '#ff7a3a', -0.06); }
  if (t > 49.86 && t < 53.68) { const a = fadeIn(t, 49.9, .2) * fadeOut(t, 53.5); topShade(x, a, 700); big(x, '¿HABÍAS VISTO', W / 2, 280, 120, '#fff', a); big(x, 'UNA MUSARAÑA?', W / 2, 410, 120, YEL, a * fadeIn(t, 50.5, .2)); pill(x, a * fadeIn(t, 52.1, .2), 'Cuéntamelo en comentarios', W / 2, 1300, 46, '#fff'); }
  if (t > 53.68 && t < LOOP - 0.5) { const a = fadeIn(t, 53.7) * fadeOut(t, LOOP - 0.75, .25); x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(90, 1180, 900, 170, 85); x.fill(); x.restore();
    shadowText(x, 'Cada día, un descubrimiento', W / 2, 1255, '800 50px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 1320, '600 42px Inter', YEL, 'center', a * fadeIn(t, 56.9)); }
  // small honesty tag on 3D animal shots
  const rec = (t > 4.8 && t < 14.72) || (t > 38.82 && t < 43.42); if (rec) shadowText(x, 'recreación 3D', W - 40, 1860, '600 28px Inter', 'rgba(255,255,255,.75)', 'right', 0.8);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay };
for (const tw of [1, 4, 6, 10, 13, 16, 22, 28, 35, 37, 40, 45, 51, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(6.0); litter(6); LIGHT.key.set(0.55, 0.6, 0.58).normalize(); L_FILL.intensity = 1.2; shrewAt(0, 0, 0, { t: 6, run: 0, sniff: 0, turn: 0.4, lift: 0.08 }); L_SUN.position.copy(L_SUN.target.position).addScaledVector(LIGHT.key, 40); COIN.visible = true; COIN.position.set(2.5, 0.09, 1.9); COIN.rotation.set(0, 0.3, 0);
  lookV(V3(8.2, 3.4, 7.4), V3(0.9, 0.4, 0.9), 32); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 820);
  big(x, 'PESA COMO', W / 2, 260, 170, '#fff'); big(x, 'UN CÉNTIMO', W / 2, 420, 170, YEL);
  x.save(); x.fillStyle = 'rgba(0,0,0,.62)'; x.strokeStyle = YEL; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 440, 1560, 880, 250, 50); x.fill(); x.stroke(); x.restore();
  big(x, '1.er MAMÍFERO', W / 2, 1665, 96, '#fff'); shadowText(x, 'terrestre nuevo de EE. UU. en 88 años', W / 2, 1760, '800 42px Mont', YEL, 'center');
  shadowText(x, 'recreación 3D', W / 2, 1890, '600 30px Inter', '#fff', 'center');
};
