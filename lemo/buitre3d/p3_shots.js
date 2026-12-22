// ---------------- shots ----------------
const LOOP = 58.8;
const GROUPS = { FOREST, PERCH, BEACH, PAST, TRAP, TILES };
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); VUL.visible = false; SWAB.visible = false; HELIX.visible = false; BOKEH.visible = false; SKY.visible = true; }
const FOG_F = new THREE.Fog('#d6d3c2', 120, 1500), FOG_B = new THREE.Fog('#e2ddd0', 60, 900), FOG_T = new THREE.Fog('#2c3a26', 6, 40), FOG_P = new THREE.Fog('#d9d8c8', 60, 600);
function forestS(t) { show('FOREST'); scene.fog = FOG_F; renderer.toneMappingExposure = 1.0; bloom.strength = 0.15; SKY.material.uniforms.uT.value = t; SEA_F.material.uniforms.uT.value = t;
  setLight(V3(0.55, 0.6, 0.35), '#ffe2b8', 3.0, '#a8c4e0', '#4a5a2a', 1.0); FLOCK.forEach(f => f.visible = false); }
function perchS(t, dark = 0) { show('PERCH'); scene.fog = null; SKY.visible = false; BOKEH.visible = true; BOKEH.material.uniforms.uT.value = t; BOKEH.material.uniforms.uDark.value = dark; BOKEH.material.uniforms.uWarm.value = 1;
  renderer.toneMappingExposure = 1.0; bloom.strength = 0.2; setLight(V3(-0.5, 0.75, 0.6), '#ffe8c8', 3.0, '#bcd8c0', '#3a4a22', 1.0); VUL.visible = true; VUL.position.set(0, 0, 0); }
function beachS(t) { show('BEACH'); scene.fog = FOG_B; renderer.toneMappingExposure = 1.0; bloom.strength = 0.15; SKY.material.uniforms.uT.value = t; SEA_B.material.uniforms.uT.value = t; SEA_B.material.uniforms.uFogN.value = 60; SEA_B.material.uniforms.uFogF.value = 900; SEA_B.material.uniforms.uFogC.value.set('#e2ddd0');
  setLight(V3(-0.35, 0.7, 0.55), '#ffe6c4', 3.1, '#a9c6e6', '#8a7a5a', 1.0); beachBirds(t); }
function pastS(t) { show('PAST'); scene.fog = FOG_P; renderer.toneMappingExposure = 1.0; bloom.strength = 0.15; SKY.material.uniforms.uT.value = t; setLight(V3(-0.6, 0.55, 0.4), '#ffdcb0', 3.0, '#a8c4e0', '#5a6a2a', 1.0); }
function trapS(t) { show('TRAP'); scene.fog = FOG_T; SKY.visible = false; scene.background = new THREE.Color('#2c3a26'); renderer.toneMappingExposure = 1.05; bloom.strength = 0.2; setLight(V3(0.3, 0.9, 0.3), '#fff0d0', 2.4, '#9fc090', '#3a2a1a', 1.1); flies(t); }
function tilesS(t) { show('TILES'); scene.fog = null; SKY.visible = false; BOKEH.visible = true; BOKEH.material.uniforms.uDark.value = 0.82; BOKEH.material.uniforms.uT.value = t; renderer.toneMappingExposure = 1.0; bloom.strength = 0.55; setLight(V3(0.2, 0.6, 1), '#ffffff', 1.6, '#406070', '#101818', 0.8);
  DNAFIELD.material.uniforms.uT.value = t; DNAFIELD.material.uniforms.uDrift.value = 0.3; }
// --- vulture placement helpers ---
// head world position of a rig (for camera targets / overlays)
const headW = (R, off = V3(0.02, 0, 0)) => { R.updateMatrixWorld(true); return R.userData.HEAD.localToWorld(off.clone()); };
function perchPose(t, o = {}) { VUL.rotation.set(0, o.yaw ?? 0, 0); VUL.userData.pose({ t, bob: 1, pitch: o.pitch ?? 0.5, neck: o.neck ?? -0.45, headYaw: o.headYaw ?? 0, headPitch: o.headPitch ?? 0, half: o.half }); }
// beach birds: one on the whale's back, others on the sand by the head; τ = beach-local time
const BEACHPOS = [[2.9, null, 0.05, -1.75], [6.6, null, 2.0, 2.9], [7.4, null, -1.9, -2.6], [-0.6, null, 2.3, 1.2], [9.2, null, 0.8, 3.0]];
const _rc = new THREE.Raycaster(); const _wt = {};
function whaleTop(x, z) { const key = x + ',' + z; if (_wt[key] !== undefined) return _wt[key]; WHALE.updateMatrixWorld(true); _rc.set(V3(x, 6, z), V3(0, -1, 0)); const h = _rc.intersectObject(WHALE, true); return (_wt[key] = h.length ? h[0].point.y : 0.8); }
function beachBirds(t, hopK = 0) { WHALE.updateMatrixWorld(true);
  BEACHPOS.forEach(([x, , z, yaw], i) => { const v = BV[i]; let y = hB(x, z); if (i === 0) y = whaleTop(x, z); v.position.set(x, y, z); v.rotation.set(0, yaw + 0.15 * Math.sin(t * 0.7 + i), 0);
    const hop = i === 3 ? hopK * Math.max(0, Math.sin(t * 5.0)) * 0.12 : 0;
    v.userData.pose({ t: t + i * 1.3, bob: 1, pitch: i === 0 ? 0.45 : 0.6, neck: -0.5 + 0.2 * Math.sin(t * 0.9 + i * 2), headYaw: 0.4 * Math.sin(t * 0.6 + i), headPitch: i === 1 ? -0.4 : 0, hop, half: i === 3 && hopK > 0 }); }); }
// tiles
function tilesLight(t, sel = null, base = 1) { TL.forEach((m, i) => { const on = clamp((t - 18.8 - i * 0.022) / 0.25); const isSel = sel && sel.includes(m.userData.name); const k = sel ? (isSel ? 1 : 0.18) : 1;
  m.material.emissiveIntensity = on * base * k * (isSel ? 1.6 + 0.3 * Math.sin(t * 6 + i) : 0.6); const p = m.userData.home; m.position.set(p.x, p.y + (1 - eo(on)) * -1.5, p.z + (isSel ? 0.35 : 0)); m.scale.setScalar(0.4 + 0.6 * eo(on)); }); }
const SWABP = new THREE.Vector3();
function swabTo(R, k, t) { const hp = headW(R, V3(0.1, -0.022, 0)); SWAB.visible = k > 0; SWAB.position.copy(hp).add(V3(0.02, -0.01, 0.0).add(V3(0.25, -0.02, 0.18).multiplyScalar(1 - eo(k)))); SWAB.rotation.set(0, Math.atan2(-0.18, 0.25) * 0 + Math.PI + 0.6, 0.1); SWABP.copy(SWAB.position); }

function update(t) {
  // A1 — HOOK: a king vulture standing on a stranded sperm whale (fast push-in) → A2 at 1.9
  if (t < 1.9 || t > LOOP - 2.3) { const tau = t < 1.9 ? t : t - LOOP; beachS(t); const k = tau < 0 ? 0.25 * ss((tau + 2.3) / 2.3) : 0.25 + 0.75 * eo(tau / 1.9);
    const P = BV[0].position; const C0 = P.clone().add(V3(-1.4, 0.6, 1.9)), T0 = P.clone().add(V3(0.3, 0.15, -0.2)), C1 = P.clone().add(V3(-0.75, 0.45, 1.15)), T1 = P.clone().add(V3(0.0, 0.3, 0)); const kk = eo(clamp(tau / 1.9));
    if (tau < 0) { const m = ss((tau + 2.3) / 2.3); lookV(LV(V3(4 + Math.cos(2.0) * 12, 2.0, Math.sin(2.0) * 12), C0, m), LV(V3(4, 0.5, 0), T0, m), 44 - 4 * m); return; }
    lookV(LV(C0, C1, kk).add(shake(t, 0.003)), LV(T0, T1, kk), 40); return; }
  // A2 — close-up of the head; the swab touches the bill at 2.38 ("ADN") and a glowing helix rises
  if (t < 4.68) { perchS(t); perchPose(t, { yaw: -0.55, headYaw: 0.15, headPitch: 0.05 }); const k = seg(t, 1.95, 2.4); swabTo(VUL, k, t); const hk = eo(seg(t, 2.4, 4.0)); helixAt(SWABP.clone().add(V3(-0.01, 0.0, 0)), hk, t, 0.9);
    const hp = headW(VUL); const a = lerp(0.55, 0.25, ss(seg(t, 1.9, 4.68))); lookV(hp.clone().add(V3(Math.cos(a) * 0.42, 0.05, Math.sin(a) * 0.42 + 0.05)), hp.clone().add(V3(0.04, 0.05, 0)), 40); return; }
  // B — flight over the Osa rainforest, the Pacific on the horizon
  if (t < 7.84) { forestS(t); const u = t - 4.68; const bx = -60 + 12 * u, bz = 20; const by = hF(bx, bz) + 34; VUL.visible = true; VUL.position.set(bx, by, bz); VUL.rotation.set(0, 0.08, 0);
    VUL.userData.pose({ fly: 1, t, flap: u < 1.2 ? 0.55 : 0.08, phase: t * 5.5, dihedral: 0.12, pitch: 0.02, roll: 0.05 * Math.sin(t) }); const k = ss(seg(t, 4.68, 7.84));
    lookV(V3(bx - lerp(2.2, 2.8, k), by + lerp(1.5, 1.9, k), bz + lerp(2.6, 2.2, k)), V3(bx + 0.4, by - 0.15, bz), 44); return; }
  // C — 45 vultures caught in Costa Rica and Peru: a thermal of 45 circling birds
  if (t < 12.08) { forestS(t); flock(t, ss(seg(t, 8.2, 10.4)) * 0.0 + (t < 9.64 ? 0.35 : 0.35 + 0.65 * seg(t, 9.64, 10.6)), 0, 0); const k = ss(seg(t, 7.84, 12.08));
    lookV(V3(lerp(-70, -50, k), lerp(70, 64, k), lerp(85, 60, k)), V3(0, 82, 0), lerp(56, 52, k)); return; }
  // D — the walk-in trap baited with a rotting pig
  if (t < 14.12) { trapS(t); TV.position.set(0.55, 0, 0.1); TV.rotation.set(0, Math.PI - 0.3, 0); TV.userData.pose({ t, bob: 1, pitch: 0.55, neck: -0.75, headPitch: -0.35, headYaw: 0.2 * Math.sin(t * 1.4) });
    const k = ss(seg(t, 12.08, 14.12)); lookV(V3(lerp(1.9, 1.2, k), lerp(1.05, 0.9, k), lerp(3.4, 2.7, k)), V3(0.1, 0.35, -0.05), 44); return; }
  // E — the swab: bill (and cloaca)
  if (t < 17.94) { perchS(t); perchPose(t, { yaw: -0.55, headYaw: 0.25 * Math.sin(t * 0.8), headPitch: 0.0 }); const k = seg(t, 14.9, 15.4) * (1 - seg(t, 17.3, 17.9) * 0.3); swabTo(VUL, k, t);
    const hp = headW(VUL); const kk = ss(seg(t, 14.12, 17.94)); lookV(hp.clone().add(V3(lerp(0.28, 0.5, kk), lerp(0.02, 0.12, kk), lerp(0.62, 0.55, kk))), hp.clone().add(V3(0.06, lerp(0.0, -0.08, kk), 0)), 40); return; }
  // F — 86 species: the DNA wall builds up; 13 primates light up
  if (t < 24.04) { tilesS(t); tilesLight(t, t > 22.2 ? ['primates'] : null); const k = ss(seg(t, 17.94, 24.04)); lookV(V3(lerp(0.6, 0, k), lerp(-0.6, 0.3, k), lerp(5.5, 13.5, k)), V3(0, 0.4, 0), 52); return; }
  // G — sloths & kin, then 5 cats
  if (t < 28.56) { tilesS(t); tilesLight(t, t < 25.2 ? ['xenartros'] : ['felinos']); const k = ss(seg(t, 24.04, 28.56)); lookV(V3(lerp(-1.0, 1.0, k), 0.3, 13.0), V3(0, 0.4, 0), 52); return; }
  // H — "but the strange part comes now": dive towards the 2 cetacean tiles
  if (t < 30.86) { tilesS(t); tilesLight(t, ['cetáceos']); const c = TL.filter(m => m.userData.name === 'cetáceos'); const tg = c[0].position.clone().add(c[1].position).multiplyScalar(0.5); const k = eio(seg(t, 28.56, 30.86));
    lookV(LV(V3(1.0, 0.3, 13.0), tg.clone().add(V3(0, 0, 2.2)), k), LV(V3(0, 0.4, 0), tg, k), lerp(52, 40, k), 0.25 * Math.sin(k * Math.PI)); renderer.toneMappingExposure = 1.0 + 0.8 * ss(seg(t, 30.4, 30.86)); return; }
  // I — the beach of the Osa Peninsula: aerial from the sea → low along the whale
  if (t < 34.3) { beachS(t); const k = ss(seg(t, 30.86, 34.3)); lookV(V3(lerp(70, 22, k), lerp(38, 9, k), lerp(-40, -14, k)), V3(lerp(0, 3, k), 0, lerp(0, 1, k)), lerp(46, 42, k)); return; }
  if (t < 40.22) { beachS(t); const k = ss(seg(t, 34.3, 40.22)); lookV(V3(lerp(14, 8.0, k), lerp(2.8, 2.1, k), lerp(-9.5, -8.6, k)), V3(lerp(5.5, 3.8, k), 0.3, lerp(-1.2, 0, k)), 46); return; }
  // J — "a trace is not a meal": vultures sharing the carcass, one hops with half-open wings
  if (t < 45.62) { beachS(t); beachBirds(t, ss(seg(t, 41.0, 41.6))); const k = ss(seg(t, 40.22, 45.62)); const a = lerp(-0.4, 0.5, k); lookV(V3(5.2 + Math.cos(a) * 7, lerp(2.2, 3.0, k), Math.sin(a) * 7 + 1), V3(4.5, 0.6, 0.8), 44); return; }
  // K — cattle DNA in every Costa Rican king vulture: pasture at the forest edge, vulture on a fence post
  if (t < 50.32) { pastS(t); const pz = 2.6 * 2; PV.position.set(0.05 * Math.sin(2 * 3.3), 1.35 + 0.08 * Math.sin(2 * 7.1), pz); PV.rotation.set(0, -0.6, 0); PV.userData.pose({ t, bob: 1, pitch: 0.5, neck: -0.45, headYaw: 0.4 * Math.sin(t * 0.8) });
    const k = ss(seg(t, 45.62, 50.32)); lookV(V3(lerp(-2.4, -3.6, k), lerp(1.5, 1.9, k), pz + lerp(3.2, 5.5, k)), V3(0, lerp(1.6, 1.4, k), pz - lerp(0.0, 2.0, k)), 42); return; }
  // L — the question: head close-up, facing us
  if (t < 52.74) { perchS(t); perchPose(t, { yaw: -0.85, headYaw: 0.2 * Math.sin(t * 1.3), headPitch: 0.05 }); const hp = headW(VUL); const k = ss(seg(t, 50.32, 52.74));
    lookV(hp.clone().add(V3(0.15, lerp(0.02, 0.0, k), lerp(0.75, 0.6, k))), hp.clone().add(V3(0.0, -0.06, 0)), 40); return; }
  // M — subscribe: slow orbit around the whale, then back to the opening frame (loop)
  beachS(t); const k = ss(seg(t, 52.74, LOOP - 2.3)); const a = lerp(1.1, 2.0, k); lookV(V3(4 + Math.cos(a) * 12, lerp(4.5, 2.0, k), Math.sin(a) * 12), V3(4, 0.5, 0), 44);
}
