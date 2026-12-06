const LOOPPH = t => [Math.cos(TAU * t / DUR), Math.sin(TAU * t / DUR)];

// ================= «El trío imposible» — Welopōʻai: a red dwarf, a white dwarf on a close orbit, a far white dwarf =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const orb = (r, a, y, c = [0, 0, 0]) => [c[0] + Math.sin(a) * r, c[1] + y, c[2] + Math.cos(a) * r];
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));

// stars (schematic sizes; white dwarfs drawn larger than real so they read)
const RD = makeStar(1, [1.35, 0.36, 0.08], [0.36, 0.045, 0.01], 2.6); scene.add(RD.g);                  // red dwarf, 0.42 Msun
const WD = makeStar(0.17, [2.0, 2.3, 3.2], [1.1, 1.3, 2.0], 4.0); scene.add(WD.g);                       // inner white dwarf, 0.62 Msun
const OWD = makeStar(0.17, [2.0, 2.3, 3.2], [1.1, 1.3, 2.0], 4.0); scene.add(OWD.g);                     // outer white dwarf
const PROG = makeStar(1, [1.45, 1.3, 1.0], [0.7, 0.5, 0.25], 3.0); scene.add(PROG.g);                   // the white dwarf before it died (~1.4 Msun)
const GIANT = makeStar(1, [1.15, 0.3, 0.05], [0.28, 0.02, 0.004], 2.0); scene.add(GIANT.g);              // what it should have become
const SUNR = makeStar(1, [1.3, 0.92, 0.26], [0.5, 0.2, 0.03], 3.0); scene.add(SUNR.g);                  // our Sun, for comparison
const OWD_POS = V3(-15, 40, -155);
const SEP = 6, F_RD = 0.596, F_WD = 0.404;                                                               // barycentre split by mass (0.62 : 0.42)
const TILT = new THREE.Euler(0.12, 0, 0.05);
function pairPos(phi) { const u = V3(Math.cos(phi), 0, Math.sin(phi)).applyEuler(TILT); return { rd: u.clone().multiplyScalar(-SEP * F_RD), wd: u.clone().multiplyScalar(SEP * F_WD) }; }
// a lit planet (the one they were looking for) + its dashed orbit
const PLAN = new THREE.Mesh(new THREE.SphereGeometry(0.11, 48, 32), new THREE.MeshStandardMaterial({ color: '#8fa8c8', roughness: 0.8, emissive: '#1c2838' })); scene.add(PLAN);
const PL_LIGHT = new THREE.PointLight('#ff9a6a', 90, 0, 2); scene.add(PL_LIGHT);
scene.add(new THREE.AmbientLight('#203050', 0.25));
function ring(r, col, op, dashed = false, n = 256) { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; pts.push(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const g = new THREE.BufferGeometry().setFromPoints(pts); const m = dashed ? new THREE.LineDashedMaterial({ color: col, dashSize: r * 0.06, gapSize: r * 0.05, transparent: true, opacity: op, depthWrite: false }) : new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false });
  const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); return l; }
const PL_RING = ring(1.75, '#9fc4ff', 0.6, true); scene.add(PL_RING);
const R_RD = ring(SEP * F_RD, '#ff9a6a', 0.45), R_WD = ring(SEP * F_WD, '#bcd4ff', 0.55); scene.add(R_RD, R_WD); R_RD.rotation.copy(TILT); R_WD.rotation.copy(TILT);
const R_OUT = ring(OWD_POS.length(), '#bcd4ff', 0.35, true, 512); scene.add(R_OUT); R_OUT.lookAt(OWD_POS.clone().cross(V3(1, 0, 0)));   // plane containing the outer star
// the giant's remains when it lets go (particle shell)
const GHOST = (() => { const R = mulberry(13); return pointCloud(9000, () => { const d = randDir(R); const w = R(); return { p: d.map(v => v * (1 + gauss(R) * 0.03)), c: (w < .7 ? [1.4, 0.45, 0.18] : [1.6, 0.9, 0.4]).map(v => v * 0.08), s: 0.6 + R() * 1.2 }; }, 0.05, 1); })(); scene.add(GHOST);

// ---------------- Mauna Kea at night: summit cinder, cloud sea, the Gemini North dome ----------------
const MK = new THREE.Group(); scene.add(MK);
{
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1700, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vD; void main(){ float h = vD.y; vec3 c = mix(vec3(0.05,0.07,0.16), vec3(0.004,0.008,0.03), smoothstep(-0.02, 0.5, h)); gl_FragColor = vec4(c, 1.0); }` }));
  MK.add(sky);
  const g = new THREE.PlaneGeometry(500, 500, 220, 220); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  const cone = (x, z, cx, cz, h, r) => { const d = Math.hypot(x - cx, z - cz) / r; return d < 1 ? h * (1 - d * d) * (1 - d * 0.3) : 0; };
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = -0.018 * Math.hypot(x, z * 1.2) - 0.00004 * (x * x + z * z) + 0.12 * Math.sin(x * 0.7) * Math.cos(z * 0.5) + 0.05 * Math.sin(x * 2.3 + z * 1.7);
    y += cone(x, z, -22, -40, 7, 16) + cone(x, z, 30, -55, 9, 20) + cone(x, z, 14, 18, 4, 10); p.setY(i, y); }
  g.computeVertexNormals();
  MK.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#6b4636', roughness: 0.98 })));
  // sea of clouds far below the summit
  const cl = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `varying vec3 vW; void main(){ float n = fbm(vec3(vW.xz*0.006, 1.0)); float a = smoothstep(-0.2, 0.5, n); float d = length(vW.xz); gl_FragColor = vec4(vec3(0.20,0.24,0.34)*(0.6+0.6*n), a*smoothstep(2000.,700.,d)); }` }));
  cl.rotation.x = -Math.PI / 2; cl.position.y = -32; MK.add(cl);
  // the dome: cylinder + hemisphere, silver, a slit that opens (dark strip)
  const silver = new THREE.MeshStandardMaterial({ color: '#d9dde3', roughness: 0.35, metalness: 0.15 });
  const dome = new THREE.Group(); dome.position.set(0, 0.2, -6); MK.add(dome);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.3, 4.2, 96), silver); base.position.y = 2.1; dome.add(base);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(4.2, 96, 48, 0, TAU, 0, Math.PI / 2), silver); cap.position.y = 4.2; dome.add(cap);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(4.25, 4.25, 0.25, 96), new THREE.MeshStandardMaterial({ color: '#8d939b', roughness: 0.5 })); band.position.y = 4.2; dome.add(band);
  const slitM = new THREE.MeshBasicMaterial({ color: '#05070c' });
  const slit = new THREE.Mesh(new THREE.SphereGeometry(4.23, 64, 32, -0.001, 0.002, 0.02, Math.PI / 2 - 0.02), slitM); slit.position.y = 4.2; dome.add(slit);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.9, 0.1), new THREE.MeshStandardMaterial({ color: '#7d838a', roughness: 0.6 })); door.position.set(0, 0.95, 4.27); dome.add(door);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff6a3a' })); lamp.position.set(0.9, 2.2, 4.3); dome.add(lamp);
  MK.userData = { dome, slit, cap };
  // a smaller second dome on a neighbouring cone (generic, for depth)
  const d2 = new THREE.Group(); d2.position.set(30, 9.2, -55); MK.add(d2);
  const b2 = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.5, 2.4, 64), silver); b2.position.y = 1.2; d2.add(b2);
  const c2 = new THREE.Mesh(new THREE.SphereGeometry(2.4, 64, 32, 0, TAU, 0, Math.PI / 2), silver); c2.position.y = 2.4; d2.add(c2);
  const moon = new THREE.DirectionalLight('#a8bcff', 1.3); moon.position.set(-30, 25, 30); MK.add(moon); moon.target.position.set(0, 2, -6); MK.add(moon.target);
  MK.add(new THREE.HemisphereLight('#3a4a80', '#20140e', 0.7));
  const rim = new THREE.DirectionalLight('#ffb48a', 0.5); rim.position.set(40, 6, -60); MK.add(rim);
}

// ---------------- timeline ----------------
const PHI_LOOP = t => -0.785 + 0.12 * (t - DUR);               // shared by the hook, the last shots and the loop frame
const PHI_A = t => -0.785 + 0.12 * t;
function hookCam(t) { const k = eo(seg(t, 0, 0.9)); const a = LV([0.4, 2.0, 12.8, -0.5, 0.5, 0, 50], [-0.3, 1.1, 10.2, -0.5, 0.6, 0, 50], k); a[0] += 0.25 * Math.sin(t * 0.7); a[1] += 0.12 * Math.sin(t * 0.5); return a; }
function hideAll() { for (const o of [RD.g, WD.g, OWD.g, PROG.g, GIANT.g, SUNR.g, PLAN, PL_RING, R_RD, R_WD, R_OUT, GHOST, MK]) o.visible = false; PL_LIGHT.visible = false; }
function placePair(phi) { const p = pairPos(phi); RD.g.position.copy(p.rd); WD.g.position.copy(p.wd); return p; }
function wdHalo(S, t, k = 1) { const d = cam.position.distanceTo(S.g.getWorldPosition(new THREE.Vector3())); const s = Math.max(0.17 * 2.6, d * 0.035) * k; S.halo.scale.set(s, s, 1); }
let STATE = {};
function update(t) {
  hideAll(); const ph = LOOPPH(t); for (const S of [RD, WD, OWD, PROG, GIANT, SUNR]) { S.m.uniforms.uPh.value.set(ph[0], ph[1]); S.g.scale.setScalar(1); S.m.uniforms.uPulse.value = 0; S.halo.material.uniforms.uI.value = 1; }
  SKY.visible = true; BAND.visible = true; BAND.material.uniforms.uOp.value = 0.22; bloom.strength = 0.55; renderer.toneMappingExposure = 1.0; RD.g.rotation.set(0.2, t * 0.05, 0);
  STATE = {};
  const showTrio = (phi) => { RD.g.visible = WD.g.visible = OWD.g.visible = true; OWD.g.position.copy(OWD_POS); placePair(phi); wdHalo(WD, t, 1.4); wdHalo(OWD, t, 0.8); };
  if (t < 4.56) {                                                       // A: the impossible trio, moving from frame 1
    showTrio(PHI_A(t)); look(...hookCam(t));
    const f = Math.exp(-t * 3.5); RD.m.uniforms.uPulse.value = 0.5 * f; bloom.strength = 0.55 + 0.6 * f;
  } else if (t < 12.86) {                                               // B + C: hunting for planets around a small cool star
    RD.g.visible = true; BAND.visible = false; PL_LIGHT.visible = true; const p = placePair(0.4); const c = RD.g.position;
    if (t < 7.06) { const k = seg(t, 4.56, 7.06); const a = 0.6 + 0.25 * k; look(c.x + Math.sin(a) * 340, c.y + 60 - 15 * k, c.z + Math.cos(a) * 340, c.x + 8 * Math.sin(t), c.y, c.z, 38); }
    else { const k = eio(seg(t, 7.06, 8.4)); const d = lerp(340, 10.5, Math.pow(k, 0.32)); const a = 0.85 + 0.9 * eio(seg(t, 7.06, 12.86)); look(c.x + Math.sin(a) * d, c.y + lerp(45, 1.6, k), c.z + Math.cos(a) * d, c.x, c.y - 0.2 * k, c.z, 38); }
    if (t > 8.2) { PL_RING.visible = true; PL_RING.position.copy(c); PL_RING.rotation.set(0.1, 0, 0); PL_RING.material.opacity = 0.6 * ss(seg(t, 8.2, 8.9)) * (1 - ss(seg(t, 12.2, 12.8)));
      PLAN.visible = true; const a = Math.PI / 2 - (0.85 + 0.9 * eio(seg(t, 7.06, 12.86))) + Math.PI + 1.15 + 0.1 * (t - 11); PLAN.position.set(c.x + Math.cos(a) * 1.75, c.y - Math.sin(a) * 1.75 * Math.sin(0.1), c.z + Math.sin(a) * 1.75); PLAN.scale.setScalar(ss(seg(t, 8.4, 9.0)) * (1 - ss(seg(t, 12.2, 12.8)))); PL_LIGHT.position.copy(c); }
  } else if (t < 19.96) {                                               // D: the star swings — something invisible pulls it
    RD.g.visible = true; const phi = 0.4 + 1.25 * (t - 12.86); const p = placePair(phi);
    STATE.ghost = p.wd; STATE.rd = p.rd;
    const k = seg(t, 12.86, 19.96); look(lerp(-3, 3, k), lerp(4.5, 3.2, k), lerp(26, 22, k), 0, -2.6, 0, 38);
  } else if (t < 23.8) {                                                // E: Gemini North on Mauna Kea, the slit opens
    MK.visible = true; BAND.visible = true; bloom.strength = 0.35; renderer.toneMappingExposure = 1.15;
    const op = eio(seg(t, 20.5, 22.4)); const sl = MK.userData.slit; sl.geometry.dispose(); const w = 0.002 + 0.38 * op; sl.geometry = new THREE.SphereGeometry(4.23, 64, 32, 1.13 - w / 2, w, 0.02, Math.PI / 2 - 0.02);
    MK.userData.dome.rotation.y = lerp(-0.9, 0.0, eio(seg(t, 19.96, 21.2)));
    const k = seg(t, 19.96, 23.8); look(lerp(-13, -10, k), lerp(0.8, 1.2, k), lerp(19, 15.5, k), lerp(-1.5, 0, k), lerp(5.0, 5.8, k), -6, 44);
  } else if (t < 31.08) {                                               // F: the white dwarf appears; pull back to the far one
    showTrio(0.3 + 0.32 * (t - 23.8)); const ap = eo(seg(t, 23.85, 24.5)); WD.g.scale.setScalar(Math.max(0.001, ap)); WD.halo.material.uniforms.uI.value = 1 + 3.5 * Math.exp(-(t - 23.85) * 4) * (t > 23.85);
    R_RD.visible = R_WD.visible = t > 26.9; R_RD.material.opacity = 0.45 * ss(seg(t, 26.9, 27.6)); R_WD.material.opacity = 0.55 * ss(seg(t, 26.9, 27.6));
    R_OUT.visible = t > 29.0; R_OUT.material.opacity = 0.35 * ss(seg(t, 29.0, 29.8));
    const k = eio(seg(t, 27.82, 30.4)); const a = 0.25 + 0.06 * (t - 23.8);
    const near = [...orb(15, a, 3.2), 0, 0, 0], far = [...orb(300, -0.25, 120), -8, 20, -70]; look(...LV(near, far, Math.pow(k, 1.6)));
  } else if (t < 34.08) {                                               // G: wide — three stars, two dead
    showTrio(0.3 + 0.32 * (t - 23.8)); R_RD.visible = R_WD.visible = R_OUT.visible = true; R_RD.material.opacity = 0.45; R_WD.material.opacity = 0.55; R_OUT.material.opacity = 0.35;
    const k = seg(t, 31.08, 34.08); look(...orb(lerp(300, 285, k), -0.25 + 0.04 * k, 120), -8, 20, -70);
  } else if (t < 43.56) {                                               // H: rewind — the dead star before it died, swelling into a giant
    const phi = 1.4 - 0.05 * (t - 34.08); const p = placePair(phi); RD.g.visible = true;
    const sw = eio(seg(t, 36.1, 37.2)), gr = eio(seg(t, 39.3, 42.0));
    if (t < 36.1 || sw < 1) { WD.g.visible = true; wdHalo(WD, t, 1.4); WD.g.scale.setScalar(1 - sw * 0.99); }
    if (sw > 0) { PROG.g.visible = gr < 0.35; PROG.g.position.copy(p.wd); PROG.g.scale.setScalar(Math.max(0.01, sw * (1 + 1.6 * gr))); }
    if (t > 36.4 && t < 39.6) { SUNR.g.visible = true; SUNR.g.position.copy(p.wd).add(V3(0, 2.7, 0)); SUNR.g.scale.setScalar(0.62 * ss(seg(t, 36.5, 37.0)) * (1 - ss(seg(t, 39.2, 39.6))) + 0.001); }
    if (gr > 0.2) { GIANT.g.visible = true; GIANT.g.position.copy(p.wd); GIANT.g.scale.setScalar(lerp(1.4, 7.4, (gr - 0.2) / 0.8)); GIANT.halo.material.uniforms.uI.value = (gr - 0.2) / 0.8 * 1.3; }
    const hit = t > 41.7 ? Math.exp(-(t - 41.7) * 2.2) : 0; bloom.strength = 0.55 + 0.9 * hit; if (GIANT.g.visible) GIANT.m.uniforms.uPulse.value = hit;
    STATE.rd = p.rd; STATE.hit = hit;
    const c0 = [...orb(17, 0.6, 3.5), 0, 0.4, 0], c1 = [...orb(38, 0.85, 9), p.wd.x * 0.5, 1.5, p.wd.z * 0.5]; look(...LV(c0, c1, eio(seg(t, 39.0, 42.4))));
  } else {                                                              // I + J + K: it survived — calm orbit, then back to the opening frame
    showTrio(PHI_LOOP(t)); const p = pairPos(PHI_LOOP(t));
    const gk = seg(t, 43.56, 45.6); if (gk < 1) { GHOST.visible = true; GHOST.position.copy(p.wd); GHOST.material.uniforms.uScale.value = lerp(7.4, 13, eo(gk)); GHOST.material.uniforms.uOp.value = Math.pow(1 - gk, 1.5) * 1.2; }
    const mid = [...orb(lerp(16, 13, seg(t, 43.56, 53.2)), 0.9 + 0.05 * (t - 43.56), lerp(4.5, 2.5, seg(t, 43.56, 53.2))), 0, 0, 0, 38];
    if (t < 53.2) look(...mid); else look(...LV(mid, hookCam(0), eio(seg(t, 53.2, 58.5))));
    STATE.rd = p.rd;
  }
}
