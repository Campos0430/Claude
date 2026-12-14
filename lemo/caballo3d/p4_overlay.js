// ---------------- per-shot update ----------------
const GROUPS = { ARENA, CELL, DNA, LAB };
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); }
const FOG_A = new THREE.FogExp2('#e8a878', 0.0045);
const FOG_C = new THREE.FogExp2('#2a0a0a', 0.045);
const CUTS = [3.56, 4.35, 5.3, 9.48, 12.82, 23.02, 27.68, 30.72, 32.9, 35.08, 41.42, 45.5, 49.7, 53.38];
const VH = 6.5, PER = 0.42;            // horse speed (units/s) and gallop period (s)
// frame-0 pose relative to the horse (used again at the very end so the film loops)
function camA(u) { const k = eo(u); return [V3(lerp(5.2, 3.9, k), lerp(0.55, 0.75, k), lerp(5.0, 4.0, k)), V3(lerp(0.5, 0.45, k), lerp(1.9, 1.85, k), 0)]; }
function relLook(A, p, q, fov) { lookV(A.position.clone().add(p), A.position.clone().add(q), fov); }
function gallop(A, t, x0 = 0, z = 0, per = PER, ph0 = 0) { A.position.set(x0 + VH * t, 0, z); A.rotation.y = 0; A.userData.update({ gait: 'gallop', phase: t / per + ph0, t }); }
function hideAnimals() { [HORSE, ZEBRA, DONKEY, RHINO].forEach(a => a.visible = false); }
function gasAura(t, A, amt) { const pos = GAS.geometry.attributes.position; GAS.visible = amt > 0; GAS.material.uniforms.uOp.value = amt; GAS.material.uniforms.uT.value = t;
  for (let i = 0; i < pos.count; i++) { const r = GASR[i]; const age = (t * 0.5 + r[0]) % 1; const bx = (r[1] - 0.5) * 1.7, by = 1.05 + r[2] * 0.5, bz = (r[3] - 0.5) * 0.5;
    pos.setXYZ(i, A.position.x + bx - age * 2.6, by + age * (0.4 + r[3] * 0.6), A.position.z + bz * (1 + age * 3)); } pos.needsUpdate = true; }
function arena(t) { show('ARENA'); scene.fog = FOG_A; renderer.toneMappingExposure = 1.0; bloom.strength = 0.3; MOTES.material.uniforms.uT.value = t; GAS.visible = false; }
function cell(t, dim = 0) { show('CELL'); scene.fog = FOG_C; renderer.toneMappingExposure = 0.95; bloom.strength = 0.35; CELL_BG.material.uniforms.uT.value = t; CELL_BG.material.uniforms.uDim.value = dim;
  SPARKS.material.uniforms.uT.value = t; MITOS.forEach((m, i) => m.userData.setE((0.6 + 0.2 * Math.sin(t + i)) * (1 - 0.6 * dim), t)); ENZ.forEach(e => e.visible = false); }
function dna(t) { show('DNA'); scene.fog = null; renderer.toneMappingExposure = 1.0; bloom.strength = 0.4; DNA_BG.material.uniforms.uT.value = t; DSPARK.material.uniforms.uT.value = t; }
const SUL0 = Array.from({ length: 80 }, (_, i) => { const R = mulberry(i * 5 + 3); return [R(), R(), R(), R()]; });
function sulfur(t, t0, amt) { for (let i = 0; i < 80; i++) { const r = SUL0[i]; const age = ((t - t0) * 0.45 + r[0]) % 1; const on = t > t0 + r[0] * 1.2 && amt > 0;
    const a = r[1] * TAU; const d = 0.9 + age * 4.5; const p = COPY.position.clone().add(V3(Math.cos(a) * d, 1.7 + (r[2] - .5) * 3 + age * (r[3] - .5) * 3, Math.sin(a) * d));
    _m4.compose(p, _q.identity(), _s.setScalar(on ? amt * (1 - ss(seg(age, 0.85, 1))) : 0)); SULF.setMatrixAt(i, _m4); } SULF.instanceMatrix.needsUpdate = true; }
let MOL_HERO = null;
function mols(t, mode, n, k) { molecules(t, mode, n, k); if (MOL_HERO) { placeMol(0, MOL_HERO, V3(0.3 + t * 0.25, t * 0.4, 0.2), 1.5); molsDone(); } }
function update(t) {
  renderer.shadowMap.enabled = true; hideAnimals(); scene.background.set('#000');
  // A — hook: the horse galloping at us
  if (t < 3.56) { arena(t); HORSE.visible = true; gallop(HORSE, t); sunAt(HORSE.position); dustFor([{ x0: 0, v: VH, ox: 0, oz: 0 }], t); gasAura(t, HORSE, 0.55);
    const [p, q] = camA(t / 3.56); relLook(HORSE, p.add(shake(t, 0.01)), q, 40); return; }
  // B — push into the flank → flash → inside the muscle, mitochondria ignite
  if (t < 4.35) { arena(t); HORSE.visible = true; gallop(HORSE, t); sunAt(HORSE.position); dustFor([{ x0: 0, v: VH, ox: 0, oz: 0 }], t); gasAura(t, HORSE, 0.8);
    const k = Math.pow(seg(t, 3.56, 4.35), 2); relLook(HORSE, V3(lerp(1.6, 0.15, k), 1.2, lerp(3.4, 0.42, k)), V3(lerp(0.4, 0.05, k), 1.15, 0), lerp(40, 55, k)); return; }
  if (t < 5.3) { cell(t); const k = eo(seg(t, 4.35, 5.3)); MITO.position.set(0, 0, 0); MITO.rotation.set(0.2, 0.3, 0.1); MITO.userData.setE(lerp(0.2, 1.1, k) + 0.1 * Math.sin(t * 20), t); mols(t, 'feed', 40);
    lookV(V3(lerp(0.4, 1.2, k), lerp(0.2, 0.9, k), lerp(2.2, 5.6, k)), V3(0, 0, 0), 42); return; }
  // C — H2S close-up; then the swarm that chokes the mitochondrion (like cyanide)
  if (t < 9.48) { cell(t); MITO.position.set(-2.5, -1.2, -4); MITO.userData.setE(0.7, t); MOL_HERO = V3(0, 0, 0); mols(t, 'drift', 45); MOL_HERO = null;
    const k = ss(seg(t, 5.3, 9.48)); const a = lerp(-0.4, 0.5, k); lookV(V3(Math.sin(a) * lerp(2.6, 3.2, k), 0.3, Math.cos(a) * lerp(2.6, 3.2, k)), V3(0, -0.15, 0), 38); return; }
  if (t < 12.82) { const k = ss(seg(t, 9.6, 11.6)); cell(t, 0.6 * k); MITO.position.set(0, 0, 0); MITO.rotation.set(0.2, 0.3, 0.1); MITO.userData.setE(lerp(1.0, 0.08, k), t); mols(t, 'swarm', 150, ss(seg(t, 9.48, 11.2)));
    const k2 = ss(seg(t, 9.48, 12.82)); lookV(V3(lerp(-1.5, 0.8, k2), lerp(1.4, 0.8, k2), lerp(6.5, 5.2, k2)), V3(0, 0, 0), 42); return; }
  // D — DNA: the duplicated Cars1 gene
  if (t < 23.02) { dna(t); const gy = (GENE_Y0 + GENE_Y1) / 2; HELIX.rotation.y = t * 0.35; GENE_MAT.emissiveIntensity = 0.7 * ss(seg(t, 15.7, 16.6)) * (0.8 + 0.2 * Math.sin(t * 6));
    const kc = eo(seg(t, 19.0, 20.4)); COPY.visible = t > 19.0; COPY.position.set(lerp(0, 3.0, kc), GENE_Y0, lerp(0, 0.6, kc)); COPY.rotation.y = HELIX.rotation.y + t * 0.3; COPY_MAT.color.set('#ffd84a'); COPY_MAT.emissive.set('#b08000'); COPY_MAT.emissiveIntensity = 0.3 + 0.3 * kc;
    sulfur(t, 20.6, ss(seg(t, 20.6, 21.3)));
    if (t < 15.7) { const k = ss(seg(t, 12.82, 15.7)); lookV(V3(lerp(4.5, 3.4, k), lerp(gy - 6, gy - 1.2, k), lerp(6.5, 5.6, k)), V3(0, lerp(gy - 5, gy - 0.5, k), 0), 42, 0.15); return; }
    const k = ss(seg(t, 15.7, 23.02)); lookV(V3(lerp(3.4, 4.6, k), lerp(gy - 1.2, gy + 0.6, k), lerp(5.6, 7.6, k)), V3(lerp(0, 1.6, ss(seg(t, 19, 21))), gy, 0), 42, 0.15 * (1 - k)); return; }
  // E — mitochondria burn the sulfur as fuel
  if (t < 27.68) { cell(t); MITO.position.set(0, 0, 0); MITO.rotation.set(0.15, -0.35 + (t - 23) * 0.05, 0.1); MITO.userData.setE(1.0 + 0.15 * Math.sin(t * 9) + 0.25 * ss(seg(t, 26.1, 26.8)), t); mols(t, 'feed', 50);
    const k = ss(seg(t, 23.02, 27.68)); lookV(V3(lerp(3.8, 2.2, k), lerp(1.6, 0.6, k), lerp(5.2, 3.6, k)), V3(0, 0, 0), 40); return; }
  // E2 — in full effort, low on oxygen: tracking shot of the galloping horse
  if (t < 30.72) { arena(t); HORSE.visible = true; gallop(HORSE, t, -VH * 29.2, 0, PER * 0.92); sunAt(HORSE.position); dustFor([{ x0: -VH * 29.2, v: VH, ox: 0, oz: 0 }], t); gasAura(t, HORSE, 0.5);
    const k = ss(seg(t, 27.68, 30.72)); relLook(HORSE, V3(lerp(1.2, 2.6, k), lerp(1.2, 1.0, k), lerp(5.0, 4.2, k)), V3(0.85, 1.45, 0), 38); return; }
  // F — the copy switched off… respiration falls by almost half
  if (t < 32.9) { dna(t); const gy = GENE_Y0 + 1.7; HELIX.rotation.y = t * 0.35; GENE_MAT.emissiveIntensity = 0.8; COPY.visible = true; COPY.position.set(3.0, GENE_Y0, 0.6); COPY.rotation.y = t * 0.6;
    const off = ss(seg(t, 31.0, 31.6)); COPY_MAT.color.setRGB(lerp(1, 0.35, off), lerp(0.85, 0.33, off), lerp(0.3, 0.33, off)); COPY_MAT.emissive.set('#b08000'); COPY_MAT.emissiveIntensity = 0.5 * (1 - off); sulfur(t, 30.0, 1 - off);
    const k = ss(seg(t, 30.72, 32.9)); lookV(V3(lerp(7.5, 6.8, k), gy + 0.6, lerp(8.5, 7.6, k)), V3(1.6, gy, 0.3), 40); return; }
  if (t < 35.08) { const k = ss(seg(t, 33.0, 34.6)); cell(t, 0.35 * k); MITO.position.set(0, 0, 0); MITO.rotation.set(0.15, 0.2, 0.1); MITO.userData.setE(lerp(1.1, 0.5, k), t); mols(t, 'feed', lerp(50, 20, k) | 0);
    const k2 = ss(seg(t, 32.9, 35.08)); lookV(V3(lerp(-2.6, -1.6, k2), lerp(0.8, 0.5, k2), lerp(4.6, 4.0, k2)), V3(0, 0, 0), 40); return; }
  // G — why don't they poison themselves? the SQOR enzyme
  if (t < 41.42) { cell(t); MITO.position.set(-1.2, 0, -1.5); MITO.rotation.set(0.15, 0.4, 0.1); MITO.userData.setE(0.95 + 0.1 * Math.sin(t * 7), t);
    const ke = eo(seg(t, 37.0, 38.0)); ENZ.forEach((e, i) => { e.visible = t > 36.9; const a = i * 2.1 + t * 0.2; e.position.set(1.2 + Math.cos(a) * 1.4, 0.3 + Math.sin(a * 1.3) * 0.6, 0.8 + Math.sin(a) * 1.0); e.rotation.set(t * 0.3 + i, t * 0.2, 0); e.scale.setScalar(Math.max(1e-3, ke * (1 + 0.04 * Math.sin(t * 5 + i)))); });
    mols(t, t > 37.4 ? 'eat' : 'drift', 55);
    const k = ss(seg(t, 35.08, 41.42)); lookV(V3(lerp(0.0, 3.4, k), lerp(1.0, 1.2, k), lerp(6.5, 5.2, k)), V3(lerp(-0.5, 1.2, k), 0.2, 0.5), 42); return; }
  // H — donkeys and zebras have it too… rhinos don't
  if (t < 45.5) { arena(t); const row = [[DONKEY, 0, 0], [ZEBRA, 3.2, -2.4], [RHINO, 7.0, -5.0]]; row.forEach(([A, x, z]) => { A.visible = true; A.position.set(x, 0, z); A.rotation.y = 0.0; A.userData.update({ gait: 'stand', phase: 0, t, headDip: 0.05 * Math.sin(t * 0.8 + x) }); });
    sunAt(V3(3.5, 0, -2.5)); dustFor([], t); const k = ss(seg(t, 41.42, 44.3)); const cx = lerp(0.3, 7.3, k), cz = lerp(0.0, -5.0, k);
    lookV(V3(cx + 0.5, 1.9, cz + 6.6), V3(cx + 0.35, 1.15, cz), 42); return; }
  // I — careful: seen in cells, not in running horses
  if (t < 49.7) { show('LAB'); scene.fog = null; renderer.toneMappingExposure = 0.9; bloom.strength = 0.25; const k = ss(seg(t, 45.5, 49.7)); const a = lerp(0.6, -0.2, k);
    lookV(V3(Math.sin(a) * lerp(4.6, 3.6, k), lerp(3.4, 2.6, k), Math.cos(a) * lerp(4.6, 3.6, k)), V3(0, 0.1, 0), 40); return; }
  // J — question: horse and zebra side by side
  if (t < 53.38) { arena(t); HORSE.visible = ZEBRA.visible = true; const X0 = -VH * 51.5; gallop(HORSE, t, X0, 0.9); gallop(ZEBRA, t, X0 + 0.3, -0.9, PER * 0.9, 0.37); sunAt(HORSE.position);
    dustFor([{ x0: X0, v: VH, ox: 0, oz: 0.9 }, { x0: X0 + 0.3, v: VH, ox: 0, oz: -0.9 }], t); const k = ss(seg(t, 49.7, 53.38));
    relLook(HORSE, V3(lerp(6.5, 5.2, k), lerp(1.0, 1.3, k), lerp(3.4, 2.6, k)), V3(0.3, 1.1, -0.9), 40); return; }
  // K — CTA, back to the frame-0 pose (loop)
  arena(t); HORSE.visible = true; gallop(HORSE, t, -VH * DUR, 0, PER, Math.round(DUR / PER) - DUR / PER); sunAt(HORSE.position); dustFor([{ x0: -VH * DUR, v: VH, ox: 0, oz: 0 }], t); gasAura(t, HORSE, 0.55 * ss(seg(t, 56, 58.6)));
  const k = eio(seg(t, 53.38, DUR)); const [p0, q0] = camA(0); const pS = V3(-3.5, 3.4, 6.5), qS = V3(0.5, 1.0, 0);
  relLook(HORSE, pS.clone().lerp(p0, k), qS.clone().lerp(q0, k), 40 + 4 * (1 - k));
}

// ---------------- overlay for this film ----------------
const GRN = '#9be37a', RED = '#ff5a4a', YEL = '#ffd84a';
function fitFont(x, s, size, maxW, weight = 900) { let fs = size; x.font = `${weight} ${fs}px Mont`; while (x.measureText(s).width > maxW && fs > 30) { fs -= 4; x.font = `${weight} ${fs}px Mont`; } return fs; }
function big(x, s, px, py, size, col = '#fff', a = 1, align = 'center', maxW = 960) { const fs = fitFont(x, s, size, maxW); shadowText(x, s, px, py, `900 ${fs}px Mont`, col, align, a); return fs; }
function topShade(x, a, h = 760) { x.save(); const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = a; x.fillStyle = g; x.fillRect(0, 0, W, h); x.restore(); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  topShade(x, a, 800); x.save(); x.translate(W / 2, 0); x.scale(0.85 + 0.15 * pop, 1); big(x, 'GAS DE PEDO', 0, 310, 150, '#fff', a); big(x, '= GASOLINA', 0, 470, 150, YEL, a); x.restore(); }
function stamp(x, t, t0, t1, s, px, py, size = 80, col = RED, rot = -0.08) { if (t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1); const k = eo(seg(t, t0, t0 + 0.22)); x.save(); x.globalAlpha = a * k; x.translate(px, py); x.rotate(rot); x.scale(1.6 - 0.6 * k, 1.6 - 0.6 * k);
  const fs = fitFont(x, s, size, 840); const w = x.measureText(s).width; x.strokeStyle = col; x.lineWidth = 7; x.strokeRect(-w / 2 - 26, -fs * 0.92, w + 52, fs * 1.22); x.fillStyle = col; x.textAlign = 'center'; x.fillText(s, 0, 0); x.restore(); }
function block(x, t, t0, t1, l1, l2, c1 = '#fff', c2 = YEL, sub = null, y = 300, size = 120) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = fadeIn(t, t0, .2) * fadeOut(t, t1); topShade(x, a, 700);
  big(x, l1, W / 2, y, size, c1, a); if (l2) big(x, l2, W / 2, y + size * 1.08, size, c2, a * fadeIn(t, t0 + 0.15, .2)); if (sub) shadowText(x, sub, W / 2, y + (l2 ? size * 1.08 : 0) + 78, '600 44px Inter', '#fff', 'center', a * fadeIn(t, t0 + 0.3)); }
function check(x, p, ok, a, sc = 1) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(p[0], p[1]); x.scale(sc, sc); x.fillStyle = ok ? 'rgba(40,140,60,.9)' : 'rgba(190,40,30,.9)'; x.beginPath(); x.arc(0, 0, 48, 0, TAU); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath();
  if (ok) { x.moveTo(-20, 2); x.lineTo(-5, 18); x.lineTo(22, -16); } else { x.moveTo(-17, -17); x.lineTo(17, 17); x.moveTo(17, -17); x.lineTo(-17, 17); } x.stroke(); x.restore(); }
function meter(x, t, t0, t1, v, label) { if (t < t0 || t > t1 + 0.3) return; const a = fadeIn(t, t0, .25) * fadeOut(t, t1); const X = 140, Y = 1240, w = 800, h = 46;
  x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.roundRect(X - 30, Y - 90, w + 60, 170, 26); x.fill(); x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.roundRect(X, Y, w, h, 23); x.fill();
  const g = x.createLinearGradient(X, 0, X + w, 0); g.addColorStop(0, '#ff7a2a'); g.addColorStop(1, '#ffd84a'); x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, Math.max(h, w * v), h, 23); x.fill(); x.restore();
  shadowText(x, label, X, Y - 26, '600 40px Inter', '#fff', 'left', a); shadowText(x, Math.round(v * 100) + ' %', X + w, Y - 26, '900 46px Mont', YEL, 'right', a); }
function molLabel(x, t) { if (t < 5.35 || t > 9.5) return; const a = fadeIn(t, 5.4, .25) * fadeOut(t, 9.3); topShade(x, a, 700);
  x.save(); x.globalAlpha = a; x.font = '900 190px Mont'; x.textAlign = 'center'; x.fillStyle = YEL; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 20; x.fillText('H', W / 2 - 110, 400); x.fillText('S', W / 2 + 110, 400); x.font = '900 110px Mont'; x.fillText('2', W / 2, 440); x.restore();
  shadowText(x, 'sulfuro de hidrógeno', W / 2, 500, '600 50px Inter', '#fff', 'center', a);
  if (t > 7.0) { const b = a * fadeIn(t, 7.05, .25); x.save(); x.globalAlpha = b * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(170, 1220, 740, 130, 65); x.fill(); x.restore(); shadowText(x, '🥚 huele a huevo podrido', W / 2, 1305, '800 54px Mont', '#fff', 'center', b); } }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, -1, 3.4); hookText(x, t, 58.3, 99);
  if (t > 3.56 && t < 5.32) { const a = fadeIn(t, 3.58, .15) * fadeOut(t, 5.15); const p = eo(seg(t, 3.58, 3.9)); topShade(x, a, 640); x.save(); x.translate(W / 2, 330); x.scale(0.8 + 0.2 * p, 0.8 + 0.2 * p); big(x, 'Y LO QUEMA', 0, 0, 140, '#fff', a); big(x, 'COMO GASOLINA', 0, 150, 120, YEL, a); x.restore(); }
  if (t > 4.1 && t < 4.6) { const w = Math.sin(Math.PI * seg(t, 4.1, 4.6)); x.save(); x.globalAlpha = w; x.fillStyle = '#ffe2b8'; x.fillRect(0, 0, W, H); x.restore(); }
  molLabel(x, t);
  block(x, t, 9.5, 12.75, 'EN EXCESO', 'ASFIXIA LA CÉLULA', '#fff', '#ff8a6a', 'bloquea su respiración', 290, 110);
  stamp(x, t, 11.2, 12.7, 'COMO EL CIANURO', W / 2, 1290, 92, RED, -0.06);
  if (t > 12.85 && t < 15.75) { const a = fadeIn(t, 12.9, .25) * fadeOut(t, 15.55); topShade(x, a, 640); shadowText(x, 'UNIVERSIDAD DE VANDERBILT', W / 2, 250, '600 40px Inter', YEL, 'center', a); big(x, 'EL TRUCO', W / 2, 400, 160, '#fff', a * fadeIn(t, 14.1, .2)); shadowText(x, 'está en su ADN', W / 2, 480, '600 46px Inter', '#fff', 'center', a * fadeIn(t, 14.3)); }
  block(x, t, 15.75, 18.95, 'GEN', 'DUPLICADO', '#fff', YEL, null, 300, 140);
  if (t > 17.9 && t < 22.95) { const a = fadeIn(t, 17.95, .2) * fadeOut(t, 22.75); const gp = toScreen(HELIX.localToWorld(V3(0.0, (GENE_Y0 + GENE_Y1) / 2, 0)));
    marker(x, gp, 'Cars1', a, -1, 0.5 + 0.5 * Math.sin(t * 6)); if (t > 19.6) { const cp = toScreen(COPY.position.clone().add(V3(0, 1.7, 0))); marker(x, cp, 'Cars1-b', a * fadeIn(t, 19.7), 1, 0.5 + 0.5 * Math.sin(t * 6 + 1)); } }
  block(x, t, 19.05, 22.95, 'COPIA EXTRA', null, YEL, null, '…que ahora fabrica azufre', 300, 120);
  if (t > 21.6 && t < 22.95) stamp(x, t, 21.62, 22.8, 'AZUFRE', W / 2, 1290, 110, YEL, -0.05);
  block(x, t, 23.05, 26.1, 'MITOCONDRIAS', null, '#fff', null, 'las centrales de energía de la célula', 300, 110);
  if (t > 26.15 && t < 27.7) { const a = fadeIn(t, 26.2, .15) * fadeOut(t, 27.5); const p = eo(seg(t, 26.2, 26.5)); topShade(x, a, 600); x.save(); x.translate(W / 2, 380); x.scale(0.75 + 0.25 * p, 0.75 + 0.25 * p); big(x, 'COMBUSTIBLE', 0, 0, 150, YEL, a); x.restore(); }
  if (t > 27.7 && t < 30.75) { const a = fadeIn(t, 27.75, .2) * fadeOut(t, 30.55); topShade(x, a, 640); big(x, 'POCO OXÍGENO', W / 2, 300, 120, '#9fd8ff', a); shadowText(x, 'en pleno esfuerzo', W / 2, 380, '600 46px Inter', '#fff', 'center', a * fadeIn(t, 29.45));
    meter(x, t, 28.4, 30.5, lerp(1, 0.35, ss(seg(t, 28.5, 29.6))), 'oxígeno en el músculo'); }
  if (t > 30.75 && t < 32.95) { const a = fadeIn(t, 30.8, .2) * fadeOut(t, 32.75); topShade(x, a, 600); big(x, 'COPIA APAGADA', W / 2, 300, 120, '#fff', a); const cp = toScreen(COPY.position.clone().add(V3(0, 1.7, 0))); check(x, cp, false, a * fadeIn(t, 31.1, .15), 1.4 - 0.4 * eo(seg(t, 31.1, 31.4))); }
  if (t > 32.92 && t < 35.1) { const a = fadeIn(t, 32.95, .2) * fadeOut(t, 34.9); const v = lerp(1, 0.52, ss(seg(t, 33.0, 34.6))); meter(x, t, 32.95, 34.9, v, 'respiración celular'); topShade(x, a, 640);
    if (t > 33.6) { const b = a * fadeIn(t, 33.65, .2); big(x, 'CASI', W / 2, 260, 80, '#fff', b); big(x, '−50 %', W / 2, 450, 210, YEL, b); } }
  block(x, t, 35.1, 37.15, '¿POR QUÉ NO', 'SE ENVENENAN?', '#fff', YEL, null, 300, 115);
  if (t > 37.2 && t < 41.45) { const a = fadeIn(t, 37.25, .2) * fadeOut(t, 41.25); topShade(x, a, 640); big(x, 'UNA ENZIMA', W / 2, 290, 120, '#7fe6d4', a); shadowText(x, 'que desactiva el gas antes de que haga daño', W / 2, 365, '600 40px Inter', '#fff', 'center', a * fadeIn(t, 38.6));
    if (ENZ[0].visible) { const ep = toScreen(ENZ[0].position.clone()); marker(x, ep, 'SQOR', a * fadeIn(t, 37.8), 1, 0.5 + 0.5 * Math.sin(t * 5)); } }
  if (t > 41.45 && t < 45.55) { const a = fadeIn(t, 41.5, .2) * fadeOut(t, 45.35); topShade(x, a, 560);
    big(x, t < 43.7 ? 'TAMBIÉN LO TIENEN' : 'ELLOS NO', W / 2, 290, 100, t < 43.7 ? '#fff' : '#ff8a6a', a);
    const row = [[DONKEY, 41.5, true, 'BURRO'], [ZEBRA, 42.4, true, 'CEBRA'], [RHINO, 43.8, false, 'RINOCERONTE']];
    row.forEach(([A, t0, ok, name]) => { if (t < t0) return; const p = toScreen(A.position.clone().add(V3(0.6 * A.userData.sp.S, 2.35 * A.userData.sp.S * (A === RHINO ? 0.75 : 1), 0))); const b = a * fadeIn(t, t0, .15);
      check(x, [p[0], p[1] - 40], ok, b, 1.3 - 0.3 * eo(seg(t, t0, t0 + 0.25))); shadowText(x, name, p[0], p[1] + 50, '800 46px Mont', '#fff', 'center', b); }); }
  stamp(x, t, 45.5, 46.6, 'OJO', W / 2, 420, 150, YEL, -0.06);
  if (t > 46.15 && t < 49.75) { const a = fadeIn(t, 46.2, .2) * fadeOut(t, 49.55); topShade(x, a, 680); big(x, 'VISTO EN CÉLULAS', W / 2, 300, 104, '#fff', a); check(x, [W / 2, 420], true, a, 1);
    if (t > 48.0) { const b = a * fadeIn(t, 48.05, .2); x.save(); x.globalAlpha = b * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(110, 1210, 860, 150, 75); x.fill(); x.restore(); check(x, [205, 1285], false, b, 0.8); shadowText(x, 'aún no en caballos corriendo', 590, 1305, '800 46px Mont', '#fff', 'center', b); } }
  if (t > 49.72 && t < 53.42) { const a = fadeIn(t, 49.75, .2) * fadeOut(t, 53.22); topShade(x, a, 760); big(x, '¿QUIÉN AGUANTA', W / 2, 280, 110, '#fff', a); big(x, 'MÁS CORRIENDO?', W / 2, 400, 110, '#fff', a * fadeIn(t, 50.3, .2));
    if (t > 51.4) { const b = a * fadeIn(t, 51.45, .2); big(x, 'CABALLO', W / 2 - 250, 540, 84, '#ffb27a', b, 'center', 420); big(x, 'o', W / 2 + 10, 540, 64, '#fff', b); big(x, 'CEBRA', W / 2 + 240, 540, 84, '#fff', b, 'center', 380); } shadowText(x, '👇 en comentarios', W / 2, 625, '700 44px Inter', '#fff', 'center', a * fadeIn(t, 52.2)); }
  if (t > 53.42 && t < 58.35) { const a = fadeIn(t, 53.45) * fadeOut(t, 58.15); x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(90, 1180, 900, 170, 85); x.fill(); x.restore();
    shadowText(x, 'Cada día, un descubrimiento', W / 2, 1255, '800 50px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 1320, '600 42px Inter', YEL, 'center', a * fadeIn(t, 56.5)); }
  subs(x, t);
}
function renderFrame(t) { update(t); const CM = window.CAMMODE;
  if (CM >= 20) { arena(t); hideAnimals(); HORSE.visible = true; const st = CM >= 24 && CM < 28; HORSE.position.set(0, 0, 0); HORSE.userData.update({ gait: st ? 'stand' : 'gallop', phase: t / PER, t }); sunAt(HORSE.position); dustFor([], t); GAS.visible = false;
    const V = [[V3(0.1, 1.25, 6.2), V3(0.1, 1.1, 0), 32], [V3(2.3, 2.0, 1.5), V3(1.15, 1.75, 0), 30], [V3(4.0, 0.8, 3.6), V3(0.4, 1.4, 0), 40], [V3(-3.2, 1.6, 3.2), V3(-0.3, 1.2, 0), 36], [V3(1.3, 1.75, 2.6), V3(1.3, 1.75, 0), 30], [V3(2.6, 1.9, 1.3), V3(1.35, 1.75, 0), 32], [V3(3.0, 1.3, 0.35), V3(1.35, 1.75, 0), 30], [V3(-0.3, 2.3, 1.9), V3(1.3, 1.8, 0), 34]][CM - 20]; lookV(...V); composer.render(); OX.clearRect(0, 0, W, H); return; }
  if (window.CAMMODE === 9) lookV(V3(8.0, 1.4, -1.0), V3(7.8, 0.9, -5), 40); if (window.CAMMODE === 8) lookV(V3(9.5, 1.3, -3.2), V3(7.6, 0.9, -5), 40); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay };
for (const tw of [1, 5, 8, 11, 15, 20, 25, 29, 31, 34, 38, 43, 47, 51, 55, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  update(1.25); relLook(HORSE, V3(4.6, 0.7, 4.4), V3(0.3, 1.55, 0), 40); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 820);
  big(x, 'VENENO', W / 2, 250, 200, '#fff'); big(x, 'COMO GASOLINA', W / 2, 400, 130, YEL);
  x.save(); x.fillStyle = 'rgba(0,0,0,.62)'; x.strokeStyle = YEL; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 440, 1560, 880, 250, 50); x.fill(); x.stroke(); x.restore();
  big(x, 'CASI −50 %', W / 2, 1700, 130, YEL); shadowText(x, 'de respiración celular sin su gen', W / 2, 1775, '700 46px Inter', '#fff', 'center');
  shadowText(x, 'recreación', W / 2, 1880, '600 30px Inter', '#fff', 'center');
};
