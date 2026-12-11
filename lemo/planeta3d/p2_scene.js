const LOOPPH = t => [Math.cos(TAU * t / DUR), Math.sin(TAU * t / DUR)];

// ================= «El planeta que dejó de verse» — TOI-2535 b, a hot Jupiter whose transits faded away =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// the host star: an old early-K dwarf (orange), granulation + limb darkening from the engine
const STAR = makeStar(1, [2.5, 1.35, 0.5], [0.85, 0.22, 0.04], 2.4); scene.add(STAR.g);
const HOT0 = STAR.m.uniforms.uHot.value.clone(), COOL0 = STAR.m.uniforms.uCool.value.clone();
function starGain(k) { STAR.m.uniforms.uHot.value.copy(HOT0).multiplyScalar(k); STAR.m.uniforms.uCool.value.copy(COOL0).multiplyScalar(k); }
const A = 5;                                   // schematic orbit radius (real a/R* ≈ 18.7)
const ZP = 1.6;                                // depth of the planet in the "seen from Earth" shots

// ---------------- the hot Jupiter: banded gas giant, lit by the star, warm night side, backlit atmosphere ----------------
const planetMat = new THREE.ShaderMaterial({
  uniforms: { uL: { value: V3(0, 0, 0) }, uRot: { value: 0 }, uGlow: { value: 1 } },
  vertexShader: `varying vec3 vO; varying vec3 vN; varying vec3 vW; void main(){ vO = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uL; uniform float uRot, uGlow; varying vec3 vO; varying vec3 vN; varying vec3 vW;
    void main(){
      vec3 o = normalize(vO); float c = cos(uRot), s = sin(uRot); vec3 q = vec3(c*o.x - s*o.z, o.y, s*o.x + c*o.z);
      float lat = q.y + 0.06*fbm(q*3.0 + 2.0) + 0.02*snoise(q*14.0);
      float b = 0.5 + 0.5*sin(lat*15.0 + 1.3) ; float b2 = 0.5 + 0.5*sin(lat*37.0);
      vec3 col = mix(vec3(0.33,0.17,0.09), vec3(0.78,0.55,0.36), b); col = mix(col, vec3(0.92,0.80,0.62), 0.35*b2*smoothstep(0.8,0.2,abs(q.y)));
      float storm = smoothstep(0.75, 0.95, 1.0 - length(vec2((q.x-0.55)*1.4, (q.y+0.32)*3.2))); col = mix(col, vec3(0.62,0.22,0.10), storm*0.8);
      vec3 N = normalize(vN), L = normalize(uL - vW), V = normalize(cameraPosition - vW);
      float d = max(dot(N, L), 0.0); float mu = clamp(dot(N, V), 0.0, 1.0);
      vec3 lit = col * (pow(d, 0.8) * 1.6) * vec3(1.15, 0.95, 0.8);
      vec3 night = vec3(0.11, 0.018, 0.006) * (0.6 + 0.4*b) * (1.0 - smoothstep(0.0, 0.25, d)) * uGlow;        // ~1000 K night side glows dull red
      float back = clamp(-dot(V, L), 0.0, 1.0);
      vec3 rim = vec3(1.6, 0.8, 0.35) * pow(1.0 - mu, 5.0) * (0.35*d + 1.4*pow(back, 3.0));                    // thin atmosphere ring when backlit
      gl_FragColor = vec4(lit + night + rim, 1.0); }`,
});
const PLAN = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), planetMat); scene.add(PLAN);

// ---------------- orbit rings, precession axis + cone, the unseen neighbour ----------------
function ring(r, col, op, dashed = false, n = 256) { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; pts.push(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const g = new THREE.BufferGeometry().setFromPoints(pts); const m = dashed ? new THREE.LineDashedMaterial({ color: col, dashSize: r * 0.05, gapSize: r * 0.04, transparent: true, opacity: op, depthWrite: false }) : new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false });
  const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); return l; }
const ORB = ring(A, '#ffc890', 0.7); scene.add(ORB);
const AX_L = 3.4, THETA = 0.36;
const AXIS = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, AX_L, 12), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 })); AXIS.geometry.translate(0, AX_L / 2, 0); scene.add(AXIS);
const AX_TIP = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.34, 20), new THREE.MeshBasicMaterial({ color: '#ffffff' })); scene.add(AX_TIP);
const CONE = ring(AX_L * Math.sin(THETA), '#ffffff', 0.55, true, 128); CONE.position.y = AX_L * Math.cos(THETA); scene.add(CONE);
const NB_R = 8.2, NB_TILT = new THREE.Euler(0.62, 0, 0.28);
const NB_ORB = ring(NB_R, '#9fc4ff', 0.5, true, 384); NB_ORB.rotation.copy(NB_TILT); scene.add(NB_ORB);
const GHOSTP = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 2), new THREE.MeshBasicMaterial({ color: '#9fc4ff', wireframe: true, transparent: true, opacity: 0.75 })); scene.add(GHOSTP);
const nbPos = a => V3(Math.cos(a) * NB_R, 0, Math.sin(a) * NB_R).applyEuler(NB_TILT);
const UPV = V3(0, 1, 0);
function orbitNormal(psi) { return V3(Math.sin(THETA) * Math.cos(psi), Math.cos(THETA), Math.sin(THETA) * Math.sin(psi)); }

// ---------------- TESS: the satellite (gold-foil bus, four cameras under a sunshade, two solar wings) ----------------
const TESS = new THREE.Group(); scene.add(TESS);
{
  const foil = new THREE.MeshStandardMaterial({ color: '#e8b54a', metalness: 0.7, roughness: 0.28, emissive: '#4a3008' });
  const white = new THREE.MeshStandardMaterial({ color: '#d8dade', metalness: 0.2, roughness: 0.5 });
  const dark = new THREE.MeshStandardMaterial({ color: '#16181d', metalness: 0.4, roughness: 0.4 });
  const bus = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 1.2), foil); TESS.add(bus);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.08, 1.35), white); deck.position.y = 0.54; TESS.add(deck);
  for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.9, 32), white); tube.position.set(x, 1.02, z); tube.rotation.set(-0.12 * Math.sign(z), 0, 0.12 * Math.sign(x)); TESS.add(tube);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 32), new THREE.MeshStandardMaterial({ color: '#0a1830', metalness: 0.9, roughness: 0.08, emissive: '#06122a' })); lens.position.set(x + 0.055 * Math.sign(x), 1.47, z + 0.055 * Math.sign(z)); lens.rotation.copy(tube.rotation); TESS.add(lens);
  }
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.8, 0.9, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#e6e3dc', metalness: 0.1, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.8 })); shade.position.y = 1.05; TESS.add(shade);
  const panelM = new THREE.ShaderMaterial({ uniforms: {}, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; void main(){ vec2 g = abs(fract(vUv*vec2(10.,4.)) - .5); float l = step(.46, max(g.x, g.y)); vec3 c = mix(vec3(0.05,0.09,0.25), vec3(0.6,0.62,0.66), l); c += vec3(0.05,0.08,0.2)*vUv.y; gl_FragColor = vec4(c, 1.); }` });
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), white); arm.rotation.z = Math.PI / 2; arm.position.set(s * 0.85, 0, 0); TESS.add(arm);
    const p = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.04, 1.1), panelM); p.position.set(s * 2.35, 0, 0); TESS.add(p); }
  const ant = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 12, 0, TAU, 0, Math.PI / 2), white); ant.rotation.x = Math.PI; ant.scale.set(0.6, 0.3, 0.6); ant.position.y = -0.52; TESS.add(ant);
}
const TESS_POS = V3(0, 0, 30);
const SUNL = new THREE.DirectionalLight('#fff4e6', 3.2); SUNL.position.set(9, 7, 40); SUNL.target = TESS; scene.add(SUNL);
const FILL = new THREE.AmbientLight('#3a4a70', 0.6); scene.add(FILL);
const RIMR = new THREE.DirectionalLight('#7fa0ff', 0.8); RIMR.position.set(-20, 10, 60); RIMR.target = TESS; scene.add(RIMR);

// ---------------- timeline ----------------
// "seen from Earth": camera on +z looking at the star; planet placed at depth ZP so it projects to (px, pb) in star radii
function earthCam(D, ty = 0, dx = 0) { look(dx, ty, D, dx * 0.3, ty, 0, 38); starGain(0.6); bloom.strength = 0.28; STAR.halo.material.uniforms.uI.value = 0.7; }
function planetOnDisk(px, pb, size = 0.1) { const D = cam.position.z, k = (D - ZP) / D; PLAN.position.set(px * k + cam.position.x * (1 - k), pb * k + cam.position.y * (1 - k), ZP); PLAN.scale.setScalar(size * k); }
const HOOK_P0 = [-0.30, -0.35], HOOK_V = [0.22, 0.42];
const hookP = t => [HOOK_P0[0] + HOOK_V[0] * t, HOOK_P0[1] + HOOK_V[1] * t];
function hookCam(t) { const k = eo(seg(t, 0, 1.0)); return [0.12 * Math.sin(t * 0.6), 0.5, lerp(7.6, 6.1, k)]; }
// one transit as a function of u ∈ [0,1] (the chart window); off shifts the crossing earlier (−) or later (+)
const transitX = (u, off) => (u - 0.5 - off) * 3.6;
// the transit list for shot E (also read by the overlay chart)
const TR = [
  { a: 19.0, b: 20.9, imp: 0.20, off: 0.00 },
  { a: 20.96, b: 23.3, imp: 0.30, off: 0.13 },
  { a: 23.40, b: 25.35, imp: 0.42, off: -0.13 },
  { a: 25.40, b: 27.5, imp: 0.87, off: 0.00 },
  { a: 27.55, b: 30.9, imp: 1.28, off: 0.00 },
];
function hideAll() { for (const o of [STAR.g, PLAN, ORB, AXIS, AX_TIP, CONE, NB_ORB, GHOSTP, TESS]) o.visible = false; SUNL.visible = RIMR.visible = FILL.visible = false; }
let STATE = {};
function update(t) {
  hideAll(); STATE = {}; const ph = LOOPPH(t);
  STAR.m.uniforms.uPh.value.set(ph[0], ph[1]); starGain(1); STAR.m.uniforms.uPulse.value = 0; STAR.g.visible = true; STAR.g.scale.setScalar(1); STAR.halo.material.uniforms.uI.value = 1; STAR.g.rotation.set(0.1, t * 0.03, 0);
  SKY.visible = true; BAND.visible = true; BAND.material.uniforms.uOp.value = 0.22; bloom.strength = 0.5; renderer.toneMappingExposure = 1.0;
  planetMat.uniforms.uRot.value = t * 0.35; planetMat.uniforms.uL.value.set(0, 0, 0); planetMat.uniforms.uGlow.value = 1;
  PLAN.visible = true;
  if (t < 3.9 || t >= 52.4) {                                              // A (hook) and J (the return to the hook frame)
    let c;
    if (t < 3.9) c = hookCam(t);
    else { const k = eio(seg(t, 52.4, 57.6)); const w = [0, 0.0, 9.5]; c = LV(w, hookCam(0), k); }
    earthCam(c[2], c[1], c[0]);
    const p = t < 3.9 ? hookP(t) : hookP(t - DUR); planetOnDisk(p[0], p[1], 0.1);
    STATE.pl = p;
    const f = t < 3.9 ? Math.exp(-t * 3.5) : 0; bloom.strength = 0.28 + 0.4 * f; STAR.m.uniforms.uPulse.value = 0.25 * f;
  } else if (t < 5.9) {                                                    // B: it's still there — swing round to its lit side
    const P = V3(0, 0, A); PLAN.position.copy(P); PLAN.scale.setScalar(0.34);
    const k = eio(seg(t, 3.9, 5.9)); const a = lerp(0.08, 1.35, k), R = lerp(2.6, 2.1, k);
    const tg = LV([0, 0, 0], [P.x, P.y, P.z], eio(seg(t, 3.9, 4.9)));
    look(P.x + Math.sin(a) * R, P.y + lerp(0.15, 0.45, k), P.z + Math.cos(a) * R, tg[0], tg[1], tg[2], 42);
  } else if (t < 11.9) {                                                   // C: the whole system — 8 days per lap
    ORB.visible = true; ORB.rotation.set(0, 0, 0); ORB.material.opacity = 0.6 * ss(seg(t, 6.0, 6.8));
    const lap = eio(seg(t, 8.9, 11.1)); const phi = 1.15 + 0.12 * (t - 5.9) + TAU * lap;
    PLAN.position.set(Math.sin(phi) * A, 0, Math.cos(phi) * A); PLAN.scale.setScalar(0.5);
    const k = seg(t, 5.9, 11.9); const a = lerp(0.55, 0.25, eio(k)), R = lerp(17, 31, eo(seg(t, 5.9, 8.0)));
    look(Math.sin(a) * R, lerp(5.0, 13.0, eo(seg(t, 5.9, 8.0))), Math.cos(a) * R, 0, -1.6, 0, 40);
    STATE.lap = lap; STATE.phi = phi;
  } else if (t < 19.0) {                                                   // D: TESS watching from 2019
    PLAN.visible = false; TESS.visible = true; SUNL.visible = RIMR.visible = FILL.visible = true; TESS.position.copy(TESS_POS);
    TESS.rotation.set(-Math.PI / 2 + 0.05, 0.25 + 0.03 * (t - 12), 0.15);   // cameras toward the star (−z)
    const k = seg(t, 11.9, 19.0); const a = lerp(0.7, -0.35, eio(k)); const R = lerp(7.8, 9.6, eio(k));
    look(TESS_POS.x + Math.sin(a) * R, TESS_POS.y + lerp(1.9, 0.9, k), TESS_POS.z + Math.cos(a) * R, lerp(0.2, -0.6, k), lerp(0.5, 0.0, k), TESS_POS.z - 2.0, 40);
    STAR.halo.material.uniforms.uI.value = 2.2; bloom.strength = 0.8;
  } else if (t < 30.9) {                                                   // E: the transits, seen from Earth
    earthCam(8.4, -0.3, 0);
    const i = TR.findIndex(r => t < r.b + 0.06); const r = TR[Math.max(0, i)]; const u = seg(t, r.a, r.b);
    planetOnDisk(transitX(u, r.off), r.imp, 0.1); STATE.tr = r; STATE.u = u;
  } else if (t < 43.5) {                                                   // F + G: the orbit itself wobbles like a top; the unseen neighbour
    ORB.visible = true; AXIS.visible = AX_TIP.visible = t > 34.3; CONE.visible = t > 35.0;
    const psi = 2.2 + 1.05 * Math.max(0, t - 33.6); const n = orbitNormal(psi);
    const q = new THREE.Quaternion().setFromUnitVectors(UPV, n);
    ORB.quaternion.copy(q); AXIS.quaternion.copy(q); AX_TIP.quaternion.copy(q); AX_TIP.position.copy(n.clone().multiplyScalar(AX_L));
    const sAx = ss(seg(t, 34.3, 34.9)); AXIS.scale.set(1, Math.max(0.001, sAx), 1); AX_TIP.scale.setScalar(Math.max(0.001, sAx)); AX_TIP.position.copy(n.clone().multiplyScalar(AX_L * sAx));
    CONE.material.opacity = 0.55 * ss(seg(t, 35.0, 35.8));
    const phi = 0.4 + 1.6 * (t - 30.9); PLAN.position.set(Math.cos(phi) * A, 0, Math.sin(phi) * A).applyQuaternion(q); PLAN.scale.setScalar(0.55);
    const g = seg(t, 38.0, 39.0); if (t > 38.0) { NB_ORB.visible = true; NB_ORB.material.opacity = 0.5 * ss(g); GHOSTP.visible = true; const nb = nbPos(1.05 + 0.25 * (t - 38)); GHOSTP.position.copy(nb); GHOSTP.scale.setScalar(Math.max(0.001, 1.5 * eo(seg(t, 38.1, 38.7)))); GHOSTP.rotation.set(t * 0.3, t * 0.5, 0); STATE.nb = nb; }
    STATE.pl3 = PLAN.position.clone(); STATE.n = n;
    const k = seg(t, 30.9, 43.5); const a = lerp(1.0, 0.7, k); const R = lerp(24, 22, seg(t, 30.9, 38)) + 15 * eio(seg(t, 37.8, 40.0));
    look(Math.sin(a) * R, lerp(6, 7.5, k) + 5 * eio(seg(t, 37.8, 40.0)), Math.cos(a) * R, 0, lerp(1.9, 1.6, k) + 1.2 * eio(seg(t, 37.8, 40.0)), 0, 40);
  } else if (t < 49.7) {                                                   // H: from Earth again — it passes above the star now
    earthCam(lerp(7.6, 8.4, seg(t, 43.5, 49.7)), 0.5, 0);
    const u = seg(t, 43.6, 49.6); planetOnDisk(lerp(-1.9, 1.9, u), 1.42, 0.1);
    STATE.u = u;
  } else {                                                                 // I: close-up crescent, the star behind
    const P = V3(0, 0, A); PLAN.position.copy(P); PLAN.scale.setScalar(0.34); planetMat.uniforms.uGlow.value = 1.3;
    const k = seg(t, 49.7, 52.4); look(P.x + lerp(0.45, 0.25, k), P.y - 0.75, P.z + lerp(1.6, 1.45, k), 0.1, 0.32, 3.5, 44);
  }
}
