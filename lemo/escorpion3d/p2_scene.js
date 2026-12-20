// ================= «Praearcturus gigas» — scorpion by code, Devonian riverbank, museum drawer (units: metres) =================
await Promise.all(['800 40px Mont', '900 40px Mont', '600 40px Inter'].map(f => document.fonts.load(f, 'Aaéñ¿ÚÍ0')));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 40, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const lookV = (p, q, fov, roll = 0) => look(p.x, p.y, p.z, q.x, q.y, q.z, fov, roll);
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);
const UPY = V3(0, 1, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

// ---------------- chitin material (procedural micro-bumps + colour mottling) ----------------
function chitin(col, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: col, roughness: o.rough ?? 0.42, metalness: 0, clearcoat: o.cc ?? 0.65, clearcoatRoughness: 0.3, envMap: ENV, envMapIntensity: o.env ?? 0.45, transparent: !!o.transparent });
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float nn = fbm(vOP*${(o.nf ?? 9).toFixed(1)}); diffuseColor.rgb *= 0.78 + 0.32*nn; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.25,1.1,0.8), smoothstep(0.2,0.6,snoise(vOP*3.0))*0.35);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 q = vOP*${(o.bf ?? 60).toFixed(1)}; float e = 0.02; float b0 = snoise(q); vec3 g = vec3(snoise(q+vec3(e,0,0))-b0, snoise(q+vec3(0,e,0))-b0, snoise(q+vec3(0,0,e))-b0)/e;
          normal = normalize(normal - ${(o.bs ?? 0.012).toFixed(4)}*(g - dot(g,normal)*normal)); }`);
  };
  return m;
}
// ghost (comparison) material: fresnel glow
function ghostMat(col = '#7fe0ff', op = 1) {
  return new THREE.ShaderMaterial({ uniforms: { uC: { value: new THREE.Color(col) }, uO: { value: op } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN, vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uC; uniform float uO; varying vec3 vN, vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 2.0); gl_FragColor = vec4(uC*(0.08 + 1.2*f)*uO, 1.0); }` });
}

// ---------------- geometry primitives ----------------
const G_SPH = new THREE.SphereGeometry(1, 36, 24);
const G_CYL = (() => { const g = new THREE.CylinderGeometry(1, 1, 1, 16, 1, false); g.translate(0, 0.5, 0); return g; })();   // y: 0..1
function taperCyl(r0, r1) { const g = new THREE.CylinderGeometry(r1, r0, 1, 16, 1, false); g.translate(0, 0.5, 0); return g; }
function ell(mat, r, p = [0, 0, 0]) { const m = new THREE.Mesh(G_SPH, mat); m.scale.set(r[0], r[1], r[2]); m.position.set(p[0], p[1], p[2]); m.castShadow = true; return m; }
const _d = new THREE.Vector3();
function placeBone(m, a, b) { _d.subVectors(b, a); const L = _d.length(); m.position.copy(a); m.quaternion.setFromUnitVectors(UPY, _d.divideScalar(L)); m.scale.set(1, L, 1); }
// x-oriented tapered limb for nested chains
function xlimb(mat, len, r0, r1) { const g = new THREE.CylinderGeometry(r1, r0, len, 14); g.rotateZ(-Math.PI / 2); g.translate(len / 2, 0, 0); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }

// ================= SCORPION BUILDER =================
// local frame: +x forward, +y up, +z left. Length ≈ 1 m (chelae tip to telson, tail extended).
function makeScorpion(o = {}) {
  const mat = o.mat ?? chitin('#4a3420'); const dark = o.dark ?? chitin('#2a140a', { rough: 0.55, cc: 0.2, env: 0.25 }); const leg = o.legMat ?? chitin('#5c4428', { nf: 14 });
  const S = new THREE.Group(); const BODY = new THREE.Group(); S.add(BODY);
  const parts = { body: [], tail: [], palps: [], legs: [], extra: [] };
  // carapace (prosoma) + eye mound + median eyes
  const car = ell(mat, [0.098, 0.042, 0.074], [0.38, 0.074, 0]); BODY.add(car); parts.body.push(car);
  const mound = ell(mat, [0.022, 0.012, 0.018], [0.405, 0.112, 0]); BODY.add(mound); parts.body.push(mound);
  for (const s of [-1, 1]) { const e = ell(o.eyeMat ?? new THREE.MeshPhysicalMaterial({ color: '#050403', roughness: 0.05, clearcoat: 1, envMap: ENV, envMapIntensity: 1.6 }), [0.0085, 0.0085, 0.0085], [0.41, 0.121, s * 0.0105]); BODY.add(e); parts.body.push(e); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const e = ell(dark, [0.004, 0.004, 0.004], [0.462 - k * 0.008, 0.088, s * (0.05 + k * 0.004)]); BODY.add(e); parts.body.push(e); }
  // chelicerae
  for (const s of [-1, 1]) { const c = ell(mat, [0.016, 0.01, 0.01], [0.472, 0.066, s * 0.014]); BODY.add(c); parts.body.push(c); }
  // mesosoma: 7 tergites, overlapping plates
  const TW = [0.074, 0.082, 0.087, 0.088, 0.085, 0.076, 0.060];
  for (let i = 0; i < 7; i++) { const x = 0.275 - i * 0.062; const t = ell(i % 2 ? mat : chitin('#4f3823'), [0.046, 0.032 - i * 0.001, TW[i]], [x, 0.064, 0]); t.rotation.z = -0.05; BODY.add(t); parts.body.push(t);
    const rim = ell(dark, [0.012, 0.03 - i * 0.001, TW[i] * 0.98], [x - 0.03, 0.064, 0]); BODY.add(rim); parts.body.push(rim);
    // lateral flap-like pleurae (the "lobster" flaps hinted in the fossils, underside)
    const fl = ell(dark, [0.03, 0.008, TW[i] * 0.92], [x, 0.036, 0]); BODY.add(fl); parts.extra.push(fl); }
  // metasoma (tail): chain of 5 segments + telson, curling up over the back
  const TAIL = new THREE.Group(); TAIL.position.set(-0.13, 0.066, 0); BODY.add(TAIL);
  let cur = TAIL; const tailG = [];
  const TL = [0.068, 0.072, 0.076, 0.08, 0.092], TR = [0.034, 0.031, 0.029, 0.027, 0.026];
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); cur.add(g); if (i > 0) g.position.x = -TL[i - 1];
    const segm = ell(i % 2 ? mat : chitin('#4d3621'), [TL[i] * 0.58, TR[i], TR[i] * 1.05], [-TL[i] * 0.5, 0, 0]); g.add(segm); parts.tail.push(segm);
    for (const s of [-1, 1]) { const k = ell(mat, [TL[i] * 0.4, 0.005, 0.005], [-TL[i] * 0.5, TR[i] * 0.8, s * TR[i] * 0.45]); g.add(k); parts.tail.push(k); }
    tailG.push(g); cur = g; }
  const TEL = new THREE.Group(); TEL.position.x = -TL[4]; cur.add(TEL); tailG.push(TEL);
  const bulb = ell(chitin('#6a4a2a'), [0.042, 0.028, 0.03], [-0.038, 0, 0]); TEL.add(bulb); parts.tail.push(bulb);
  const acu = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.07, 12).rotateZ(Math.PI / 2).translate(-0.035, 0, 0), dark); acu.position.set(-0.07, -0.006, 0); acu.rotation.z = 0.7; acu.castShadow = true; TEL.add(acu); parts.tail.push(acu);
  // pedipalps (nested): shoulder → femur → patella → chela (manus + fixed finger + movable finger)
  const palp = [];
  for (const s of [-1, 1]) { const root = new THREE.Group(); root.position.set(0.455, 0.07, s * 0.045); BODY.add(root);
    const fem = xlimb(leg, 0.12, 0.022, 0.019); root.add(fem);
    const knee = new THREE.Group(); knee.position.x = 0.12; root.add(knee); const pat = xlimb(leg, 0.115, 0.02, 0.026); knee.add(pat);
    const kj = ell(leg, [0.024, 0.023, 0.023]); knee.add(kj);
    const wr = new THREE.Group(); wr.position.x = 0.115; knee.add(wr); const wj = ell(leg, [0.02, 0.02, 0.02]); wr.add(wj);
    const manus = ell(mat, [0.078, 0.036, 0.046], [0.068, 0, 0]); wr.add(manus);
    const fixedF = new THREE.Group(); fixedF.position.set(0.13, 0, -s * 0.014); wr.add(fixedF);
    const ff = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.11, 12).rotateZ(-Math.PI / 2).translate(0.055, 0, 0), dark); ff.castShadow = true; fixedF.add(ff); fixedF.rotation.y = s * 0.12;
    const movF = new THREE.Group(); movF.position.set(0.125, 0, s * 0.016); wr.add(movF);
    const mf = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.11, 12).rotateZ(-Math.PI / 2).translate(0.055, 0, 0), dark); mf.castShadow = true; movF.add(mf);
    palp.push({ s, root, knee, wr, movF, fixedF, manus }); parts.palps.push(root); }
  // walking legs: two-bone IK (femur+patella / tibia+tarsus) on capsules in body space
  const LEGS = [];
  const legG = [taperCyl(0.015, 0.012), taperCyl(0.012, 0.005)];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const hip = V3(0.44 - i * 0.046, 0.055, s * 0.055); const rest = V3(hip.x + [0.09, 0.03, -0.04, -0.12][i], 0, s * (0.19 + 0.014 * i));
    const a = new THREE.Mesh(legG[0], leg), b = new THREE.Mesh(legG[1], leg); a.castShadow = b.castShadow = true; BODY.add(a); BODY.add(b);
    const kj = ell(leg, [0.014, 0.014, 0.014]); BODY.add(kj);
    LEGS.push({ i, s, hip, rest, a, b, kj, A: 0.125 + i * 0.006, B: 0.14 + i * 0.008, ph: (((i % 2) === 0) === (s > 0) ? 0 : 0.5) + i * 0.06 }); parts.legs.push(a, b, kj); }
  const foot = V3(), kn = V3(), u = V3(), w = V3();
  // pose: { t, walk (m/s), period, tailCurl, tailSway, palpOpen, palpRaise, flat }
  S.userData.pose = { t: 0, v: 0, period: 0.62, curl: 1, sway: 0, open: 0.25, raise: 0, palpSpread: 0 };
  S.userData.update = (P) => { Object.assign(S.userData.pose, P); const p = S.userData.pose; const t = p.t;
    const duty = 0.62, stride = p.v * p.period * duty;
    BODY.position.y = 0.006 * Math.sin(t * TAU / p.period * 2) * (p.v > 0 ? 1 : 0.2) + (p.lift ?? 0); BODY.rotation.z = (p.pitch ?? 0);
    for (const L of LEGS) { let ph = ((t / p.period + L.ph) % 1 + 1) % 1; let fx, fy;
      if (ph < duty) { const q = ph / duty; fx = stride * (0.5 - q); fy = 0; } else { const q = (ph - duty) / (1 - duty); fx = stride * (-0.5 + q); fy = 0.045 * Math.sin(Math.PI * q) * (p.v > 0 ? 1 : 0); }
      foot.set(L.rest.x + fx + (p.flat ? 0.04 * Math.sign(L.rest.x - L.hip.x + 0.001) : 0), fy - BODY.position.y, L.rest.z * (p.flat ? 1.18 : 1)); if (p.flat) foot.y = 0.03;
      const hipW = L.hip; u.subVectors(foot, hipW); let Ld = u.length(); const A = L.A, Bb = L.B; Ld = Math.min(Ld, A + Bb - 1e-3); u.normalize();
      const x = (A * A - Bb * Bb + Ld * Ld) / (2 * Ld); const h = Math.sqrt(Math.max(0, A * A - x * x));
      w.set(0, 1, 0).addScaledVector(u, -u.y).add(V3(0, 0, L.s * 0.6)).normalize();
      kn.copy(hipW).addScaledVector(u, x).addScaledVector(w, h); const fEnd = hipW.clone().addScaledVector(u, Ld);
      placeBone(L.a, hipW, kn); placeBone(L.b, kn, fEnd); L.kj.position.copy(kn); }
    // tail
    const C = [0.42, 0.46, 0.5, 0.5, 0.42, 0.55];
    tailG.forEach((g, i) => { g.rotation.z = -C[i] * p.curl + (i === 0 ? 0.25 * (1 - p.curl) : 0); g.rotation.y = p.sway * (0.1 + 0.05 * i) * Math.sin(t * 1.3 + i * 0.4); });
    // pedipalps
    for (const P2 of palp) { const s = P2.s; P2.root.rotation.set(0, -s * (1.0 + 0.3 * p.palpSpread), 0.18 + 0.45 * p.raise);
      P2.knee.rotation.set(0, s * (1.15 + 0.2 * p.palpSpread), -0.12 * p.raise); P2.wr.rotation.set(0, s * (0.1 + 0.06 * Math.sin(t * 0.9 + s)), -0.15 * p.raise);
      const op = p.open * (0.5 + 0.5 * Math.sin(t * 2.1 + s)); P2.movF.rotation.y = -s * (0.04 + 0.45 * op); }
  };
  S.userData.parts = parts; S.userData.palp = palp; S.userData.BODY = BODY; S.userData.tailG = tailG;
  S.userData.update({}); return S;
}

// ================= WOODLOUSE (isopod) BUILDER — "the 1871 interpretation" =================
function makeWoodlouse(o = {}) {
  const mat = o.mat ?? chitin('#57524c', { rough: 0.5, cc: 0.25, nf: 7 }); const pale = o.pale ?? chitin('#8a847a', { rough: 0.6, cc: 0.1 });
  const S = new THREE.Group();
  for (let i = 0; i < 11; i++) { const x = 0.36 - i * 0.068; const wz = 0.2 * Math.sqrt(Math.max(0.05, 1 - Math.pow((i - 4.2) / 6.6, 2)));
    const pl = ell(mat, [0.05, 0.075 * (wz / 0.2) + 0.012, wz], [x, 0.01, 0]); pl.rotation.z = -0.12; S.add(pl);
    const ed = ell(pale, [0.012, 0.06 * (wz / 0.2) + 0.01, wz * 0.99], [x - 0.04, 0.008, 0]); S.add(ed); }
  const head = ell(mat, [0.06, 0.05, 0.085], [0.43, 0.025, 0]); S.add(head);
  for (const s of [-1, 1]) { const e = ell(new THREE.MeshPhysicalMaterial({ color: '#0a0908', roughness: 0.2, clearcoat: 1, envMap: ENV }), [0.014, 0.012, 0.012], [0.45, 0.05, s * 0.06]); S.add(e);
    const a1 = new THREE.Mesh(G_CYL, pale), a2 = new THREE.Mesh(G_CYL, pale); a1.castShadow = a2.castShadow = true; S.add(a1); S.add(a2);
    const p0 = V3(0.48, 0.03, s * 0.05), p1 = V3(0.62, 0.09, s * 0.16), p2 = V3(0.74, 0.04, s * 0.27); placeBone(a1, p0, p1); placeBone(a2, p1, p2); a1.scale.x = a1.scale.z = 0.011; a2.scale.x = a2.scale.z = 0.008;
    const ur = ell(pale, [0.05, 0.01, 0.014], [-0.37, 0.0, s * 0.06]); ur.rotation.y = -s * 0.4; S.add(ur); }
  S.scale.y = 1.15; S.traverse(m => { if (m.isMesh) m.castShadow = true; });
  return S;
}

// ================= GUITAR (scale object) =================
function makeGuitar() {
  const G = new THREE.Group();
  const sh = new THREE.Shape(); // classical body outline, length 0.49 m along x, centred at origin
  const pts = []; for (let k = 0; k <= 64; k++) { const a = k / 64 * TAU; const x = Math.cos(a); const lower = x < 0.1; const wid = x < -0.15 ? 0.185 : (x > 0.35 ? 0.145 : 0.12 + 0.06 * Math.abs(x - 0.1));
      pts.push(new THREE.Vector2(x * 0.245, Math.sin(a) * (lower ? 0.185 : 0.14) * (1 - 0.22 * Math.exp(-Math.pow((x - 0.18) / 0.18, 2))))); }
  sh.setFromPoints(pts);
  const body = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 3, curveSegments: 48 }),
    [new THREE.MeshPhysicalMaterial({ color: '#d9a35a', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.1, envMap: ENV }), new THREE.MeshPhysicalMaterial({ color: '#6b3a1a', roughness: 0.35, clearcoat: 1, envMap: ENV })]);
  body.rotation.x = -Math.PI / 2; body.position.y = 0.0; body.castShadow = true; G.add(body);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.043, 40), new THREE.MeshBasicMaterial({ color: '#120a05' })); hole.rotation.x = -Math.PI / 2; hole.position.set(0.1, 0.0975, 0); G.add(hole);
  const ros = new THREE.Mesh(new THREE.RingGeometry(0.045, 0.056, 48), new THREE.MeshStandardMaterial({ color: '#3a2412' })); ros.rotation.x = -Math.PI / 2; ros.position.set(0.1, 0.0972, 0); G.add(ros);
  const neckM = new THREE.MeshPhysicalMaterial({ color: '#4a2a14', roughness: 0.4, clearcoat: 0.6, envMap: ENV });
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.022, 0.052), neckM); neck.position.set(0.245 + 0.2, 0.085, 0); neck.castShadow = true; G.add(neck);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.02, 0.075), neckM); head.position.set(0.245 + 0.44 + 0.07, 0.08, 0); head.rotation.z = -0.2; head.castShadow = true; G.add(head);
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.01, 0.1), neckM); bridge.position.set(-0.13, 0.1, 0); G.add(bridge);
  for (let k = 0; k < 6; k++) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.85, 4).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#eeeeee', metalness: 0.8, roughness: 0.3 })); st.position.set(0.29, 0.1, -0.022 + k * 0.0088); G.add(st); }
  return G;   // total length ≈ 1.0 m (from −0.25 to +0.75)
}

// ================= DEVONIAN RIVERBANK =================
const BANK = new THREE.Group(); scene.add(BANK);
function hBank(x, z) { // river runs along x at z ≈ −6 (meandering); floodplain mud with ripples; levee near the channel
  const rc = -6 + 4.5 * Math.sin(x * 0.045) + 2 * Math.sin(x * 0.11 + 1); const d = z - rc;
  const chan = -0.9 * Math.exp(-Math.pow(d / 3.2, 2)); const lev = 0.18 * Math.exp(-Math.pow((d - 4.5) / 2.0, 2));
  const far = 0.6 * ss(clamp((Math.abs(z) - 40) / 60)) * (0.5 + 0.5 * jfbm(x * 0.02, 1, z * 0.02, 3)) + 2.5 * ss(clamp((-z - 90) / 80));
  return chan + lev + 0.06 * jfbm(x * 0.35, 3, z * 0.35, 3) + 0.012 * Math.sin(x * 9 + z * 2 + 3 * vnoise(x, 0, z)) + far + 0.25 * jfbm(x * 0.05, 7, z * 0.05, 2); }
const BGEO = (() => { const g = new THREE.PlaneGeometry(400, 400, 420, 420); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  // densify near origin by warping the grid
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i); const f = (v) => Math.sign(v) * 200 * Math.pow(Math.abs(v) / 200, 2.2); x = f(x); z = f(z); p.setXYZ(i, x, hBank(x, z), z); }
  g.computeVertexNormals(); const n = g.attributes.normal; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const v = 0.5 + 0.5 * jfbm(x * 0.3, 9, z * 0.3, 3); const v2 = 0.5 + 0.5 * jfbm(x * 0.03, 4, z * 0.03, 3);
    let c = new THREE.Color('#6b5a45').lerp(new THREE.Color('#8a7658'), v);                         // silt
    c.lerp(new THREE.Color('#3b3024'), ss(clamp((0.05 - y) / 0.25)));                               // wet mud near water
    c.lerp(new THREE.Color('#4d5a2a'), ss(clamp((v2 - 0.5) / 0.12)) * 0.75 * ss(clamp((y - 0.02) / 0.1)));   // green mats of low plants
    c.lerp(new THREE.Color('#6d6a50'), ss(clamp((Math.abs(z) - 60) / 60)) * 0.5);
    col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; })();
const BMAT = chitin('#ffffff', { rough: 0.92, cc: 0.0, env: 0.25, nf: 2, bf: 14, bs: 0.05 }); BMAT.vertexColors = true;
const BTER = new THREE.Mesh(BGEO, BMAT); BTER.receiveShadow = true; BANK.add(BTER);
const WATER = new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#2d3a30', roughness: 0.22, metalness: 0.1, envMap: ENV, envMapIntensity: 1.2, transparent: true, opacity: 0.86 }));
WATER.position.y = -0.22; WATER.material.onBeforeCompile = sh => { sh.uniforms.uT = WATER.userData.uT = { value: 0 };
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP2 = (modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP2; uniform float uT;\n' + NOISE).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
    { vec3 q = vec3(vWP2.x*1.5 - uT*0.6, uT*0.3, vWP2.z*3.0); float e = 0.05; float b0 = snoise(q); vec3 g = vec3(snoise(q+vec3(e,0,0))-b0, 0.0, snoise(q+vec3(0,0,e))-b0)/e; normal = normalize(normal + 0.06*(mat3(viewMatrix)*vec3(-g.x,0.,-g.z))); }`); };
BANK.add(WATER);
// sky dome: hazy, warm low sun (Devonian greenhouse)
const BSKY = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uS: { value: V3(-0.6, 0.25, -0.75).normalize() } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `uniform vec3 uS; varying vec3 vD; void main(){ float y = clamp(vD.y,0.,1.); vec3 c = mix(vec3(0.93,0.86,0.74), vec3(0.45,0.58,0.72), pow(y,0.45)); float s = max(dot(vD,uS),0.); c += vec3(1.0,0.8,0.55)*(pow(s,60.)*1.5 + pow(s,6.)*0.25); gl_FragColor = vec4(c,1.); }` }));
BSKY.renderOrder = -10; BANK.add(BSKY);
const L_SUN = new THREE.DirectionalLight('#ffe2b8', 3.0); L_SUN.castShadow = true; L_SUN.shadow.mapSize.set(2048, 2048); Object.assign(L_SUN.shadow.camera, { left: -1.6, right: 1.6, top: 1.6, bottom: -1.6, near: 0.5, far: 40 }); L_SUN.shadow.bias = -0.0005; L_SUN.shadow.radius = 3; BANK.add(L_SUN); BANK.add(L_SUN.target);
const SUN_DIR = V3(-0.55, 0.55, -0.6).normalize();
const L_HEMI = new THREE.HemisphereLight('#c3d2e8', '#6a5a40', 1.0); BANK.add(L_HEMI);
const L_RIM = new THREE.DirectionalLight('#ffd0a0', 1.2); L_RIM.position.set(-10, 4, -12); BANK.add(L_RIM);
const FOG_B = new THREE.Fog('#d9cdb6', 18, 220);
function sunAt(x, z, size = 1.6) { L_SUN.target.position.set(x, 0, z); L_SUN.position.set(x, 0, z).addScaledVector(SUN_DIR, 20); Object.assign(L_SUN.shadow.camera, { left: -size, right: size, top: size, bottom: -size }); L_SUN.shadow.camera.updateProjectionMatrix(); L_SUN.target.updateMatrixWorld(); }
// Devonian plants: dichotomously branching leafless stems (Cooksonia / Psilophyton-like) with sporangia, plus low mats
const PLANT_GEO = (() => { const geos = []; const R = mulberry(5);
  function branch(p, dir, len, r, depth) { const end = p.clone().addScaledVector(dir, len); const g = new THREE.CylinderGeometry(r * 0.75, r, len, 5, 1); g.translate(0, len / 2, 0); const q = new THREE.Quaternion().setFromUnitVectors(UPY, dir); g.applyQuaternion(q); g.translate(p.x, p.y, p.z); geos.push(g);
    if (depth === 0) { const s = new THREE.SphereGeometry(r * 2.4, 6, 4); s.scale(1, 1.4, 1); s.translate(end.x, end.y + r, end.z); geos.push(s); return; }
    const side = V3(R() - .5, 0, R() - .5).normalize(); for (const k of [-1, 1]) { const d = dir.clone().addScaledVector(side, k * 0.42).normalize(); branch(end, d, len * 0.78, r * 0.75, depth - 1); } }
  branch(V3(0, 0, 0), V3(0.02, 1, 0).normalize(), 0.06, 0.0035, 3);
  return mergeGeos(geos); })();
function mergeGeos(geos) { let n = 0, ni = 0; geos.forEach(g => { g.deleteAttribute('uv'); n += g.attributes.position.count; ni += g.index.count; }); const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = new Uint32Array(ni); let o = 0, oi = 0;
  for (const g of geos) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); for (let k = 0; k < g.index.count; k++) idx[oi + k] = g.index.array[k] + o; o += g.attributes.position.count; oi += g.index.count; }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setIndex(new THREE.BufferAttribute(idx, 1)); return m; }
const PLANT_N = 16000; const PLANTS = new THREE.InstancedMesh(PLANT_GEO, new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.85 }), PLANT_N);
{ const R = mulberry(77); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(); let n = 0;
  for (let k = 0; k < 200000 && n < PLANT_N; k++) { const rr = Math.pow(R(), 1.6) * 30, a = R() * TAU; const x = Math.cos(a) * rr, z = Math.sin(a) * rr; const y = hBank(x, z); if (y < -0.05) continue;
    if (z > -1.0 && z < 3.5 && x > -4 && x < 4) continue;                    // keep the scorpion's path and the camera side clear
    if (z > -1.0 && z < 9 && x > -3 && x < 6 && R() < 0.85) continue;
    if (jfbm(x * 0.5, 2, z * 0.5, 3) < -0.05 && R() < 0.85) continue;      // clumps
    const sc = 0.8 + R() * 2.6 * (rr > 3 ? 1 : 0.5); q.setFromAxisAngle(UPY, R() * TAU).multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), (R() - .5) * 0.25));
    m4.compose(V3(x, y - 0.01, z), q, s.set(sc, sc * (0.8 + R() * 0.8), sc)); PLANTS.setMatrixAt(n, m4); PLANTS.setColorAt(n, new THREE.Color().setHSL(0.2 + R() * 0.07, 0.45, 0.17 + R() * 0.12)); n++; } PLANTS.count = n; }
PLANTS.castShadow = true; PLANTS.receiveShadow = true; BANK.add(PLANTS);
// pebbles
const PEB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), chitin('#8a8070', { rough: 0.8, cc: 0, nf: 4 }), 900);
{ const R = mulberry(3); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(); for (let k = 0; k < 900; k++) { const rr = Math.pow(R(), 1.3) * 12, a = R() * TAU; const x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (Math.abs(z) < 0.7 && x > -6 && x < 4) { k--; continue; } const sc = 0.008 + R() * 0.03;
  q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)); m4.compose(V3(x, hBank(x, z), z), q, s.set(sc * (1 + R()), sc * 0.6, sc)); PEB.setMatrixAt(k, m4); PEB.setColorAt(k, new THREE.Color().setHSL(0.08, 0.12, 0.3 + R() * 0.25)); } }
PEB.castShadow = true; PEB.receiveShadow = true; BANK.add(PEB);
// drifting haze / spores
const HAZE = pointCloud(1600, i => { const R = mulberry(i * 13 + 1); return { p: [(R() - .5) * 14, R() * 1.6, (R() - .5) * 14], c: [1.0, 0.92, 0.75], s: 0.4 + R() }; }, 0.012, 0.5); BANK.add(HAZE);

const SCO = makeScorpion(); SCO.traverse(m => { if (m.isMesh) m.receiveShadow = true; }); SCO.scale.setScalar(0.8); BANK.add(SCO);
const MODERN = makeScorpion({ mat: chitin('#16110c', { rough: 0.25, cc: 0.9 }), dark: chitin('#0a0806', { rough: 0.2 }), legMat: chitin('#221a12', { rough: 0.3 }) }); MODERN.scale.setScalar(0.185); BANK.add(MODERN);
const GUITAR = makeGuitar(); BANK.add(GUITAR);
const LOUSE = makeWoodlouse(); BANK.add(LOUSE);
// contact shadow blob under the scorpion
const CSH = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: `varying vec2 vUv; void main(){ vUv = uv*2.-1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `varying vec2 vUv; void main(){ float r = length(vUv); gl_FragColor = vec4(0.,0.,0., 0.35*smoothstep(1.,0.2,r)); }` }));
BANK.add(CSH);
function scoAt(S, x, z, rotY, pose, sc = 1) { S.position.set(x, hBank(x, z), z); S.rotation.y = rotY; S.userData.update(pose); if (S === SCO) { CSH.position.set(x + 0.1 * Math.cos(rotY), hBank(x, z) + 0.004, z - 0.1 * Math.sin(rotY)); CSH.rotation.y = rotY; CSH.scale.set(0.9, 1, 0.42); } }

// ================= MUSEUM DRAWER =================
const MUSEUM = new THREE.Group(); scene.add(MUSEUM); MUSEUM.position.set(0, 0, 0);
const WOOD = chitin('#5a3a22', { rough: 0.55, cc: 0.35, nf: 3, bf: 30, bs: 0.01 });
WOOD.onBeforeCompile = (old => sh => { old(sh); sh.fragmentShader = sh.fragmentShader.replace('float nn = fbm(vOP*3.0);', 'float nn = fbm(vec3(vOP.x*0.6, vOP.y*40.0, vOP.z*40.0));'); })(WOOD.onBeforeCompile);
const DR = new THREE.Group(); MUSEUM.add(DR);
{ const fl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.03, 1.0), WOOD); fl.position.y = -0.015; fl.receiveShadow = true; DR.add(fl);
  const felt = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.9).rotateX(-Math.PI / 2), chitin('#23402f', { rough: 1, cc: 0, env: 0.2, nf: 30, bf: 200, bs: 0.08 })); felt.position.y = 0.001; felt.receiveShadow = true; DR.add(felt);
  for (const [w, d, x, z] of [[1.6, 0.05, 0, 0.5], [1.6, 0.05, 0, -0.5], [0.05, 1.0, 0.8, 0], [0.05, 1.0, -0.8, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), WOOD); b.position.set(x, 0.06, z); b.castShadow = b.receiveShadow = true; DR.add(b); }
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.008, 8, 24, Math.PI), new THREE.MeshPhysicalMaterial({ color: '#b08a4a', metalness: 1, roughness: 0.3, envMap: ENV })); handle.position.set(0, 0.07, 0.53); DR.add(handle); }
// cabinet around (other drawers, dark)
const CAB = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.4, 1.1), WOOD); CAB.position.set(0, -1.25, -0.6); CAB.receiveShadow = true; MUSEUM.add(CAB);
const MBACK = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ color: '#1a1410', roughness: 1 })); MBACK.position.set(0, 2, -4); MUSEUM.add(MBACK);
const MFLOOR = new THREE.Mesh(new THREE.PlaneGeometry(30, 30).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#2b2118', roughness: 0.9 })); MFLOOR.position.y = -2.45; MUSEUM.add(MFLOOR);
// rock slabs with the fossil fragments (flattened relief of the same scorpion, no tail)
const STONE = chitin('#8d8270', { rough: 0.9, cc: 0.0, env: 0.3, nf: 5, bf: 40, bs: 0.05 });
const FOSS = chitin('#6a5c4a', { rough: 0.85, cc: 0.0, env: 0.25, nf: 12, bf: 50, bs: 0.06 });
function slab(w, d, seed) { const g = new THREE.BoxGeometry(w, 0.045, d, 24, 1, 24); const p = g.attributes.position; const R = mulberry(seed);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let y = p.getY(i); const ex = 1 + 0.18 * jfbm(x * 6 + seed, 1, z * 6, 3); p.setX(i, x * ex); p.setZ(i, z * (1 + 0.15 * jfbm(x * 5, 2, z * 5 + seed, 3))); if (y > 0) p.setY(i, y + 0.006 * jfbm(x * 20, 3, z * 20, 2)); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, STONE); m.castShadow = m.receiveShadow = true; return m; }
const FOSSIL = makeScorpion({ mat: FOSS, dark: FOSS, legMat: FOSS, eyeMat: FOSS }); FOSSIL.userData.update({ t: 0, v: 0, curl: 0, open: 0, raise: 0, palpSpread: 0.6, flat: 1 });
FOSSIL.userData.tailG.forEach(g => g.visible = false); FOSSIL.userData.parts.extra.forEach(m => m.visible = false);
// hide pieces that are "missing": right palp, two legs, last tergites
FOSSIL.userData.palp[0].root.visible = false;
{ let k = 0; FOSSIL.userData.BODY.children.forEach(m => { if (m.isMesh && m.position.x < -0.02 && m.position.y > 0.03) m.visible = false; }); }
FOSSIL.scale.set(1, 0.16, 1); FOSSIL.userData.parts.legs.forEach(m => m.visible = false); FOSSIL.position.set(-0.02, 0.012, 0.02); FOSSIL.rotation.y = 0.12; MUSEUM.add(FOSSIL);
const SLABS = [slab(0.5, 0.44, 1), slab(0.32, 0.32, 2), slab(0.3, 0.26, 3)]; SLABS[0].position.set(0.47, 0.022, 0.03); SLABS[1].position.set(0.07, 0.022, 0.0); SLABS[2].position.set(-0.24, 0.022, 0.06); SLABS.forEach(s => MUSEUM.add(s));
FOSSIL.position.y = 0.036;
// clip the fossil to the slabs: anything beyond is hidden by making off-slab bits invisible (legs that overhang)
FOSSIL.userData.BODY.children.forEach(m => { if (!m.isMesh) return; m.updateMatrixWorld(true); const p = new THREE.Vector3(); m.getWorldPosition(p); if (p.x < -0.4 || p.x > 0.72 || Math.abs(p.z) > 0.22) m.visible = false; });
// 1871 label card
const CARD_TEX = canvasTex(1024, 560, (x, w, h) => { x.fillStyle = '#efe4c8'; x.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(120,90,40,${Math.random() * 0.06})`; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  x.strokeStyle = '#7a5a30'; x.lineWidth = 6; x.strokeRect(20, 20, w - 40, h - 40); x.fillStyle = '#2a1a0a'; x.font = 'italic 600 86px Inter'; x.fillText('Praearcturus gigas', 60, 150);
  x.font = '600 58px Inter'; x.fillText('Crustáceo (isópodo) gigante', 60, 260); x.font = '600 48px Inter'; x.fillText('Devónico inferior · Gran Bretaña', 60, 350); x.font = 'italic 600 64px Inter'; x.fillText('Descrito en 1871', 60, 470); });
const CARD = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.164).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: CARD_TEX, roughness: 0.9 })); CARD.position.set(0.5, 0.003, 0.33); CARD.rotation.y = 0.05; CARD.receiveShadow = true; MUSEUM.add(CARD);
const CARD2_TEX = canvasTex(1024, 300, (x, w, h) => { x.fillStyle = '#f7f4ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2a6a3a'; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28); x.fillStyle = '#1a3a22'; x.font = '900 78px Mont'; x.fillText('ESCORPIÓN', 50, 120); x.font = '600 48px Inter'; x.fillText('Howard et al., Palaeontology 2026', 50, 220); });
const CARD2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.088).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: CARD2_TEX, roughness: 0.8 })); CARD2.position.set(-0.3, 0.004, 0.34); CARD2.rotation.y = -0.06; MUSEUM.add(CARD2);
// the ghost of the complete animal (better-preserved fossils) and the ghost of the 1871 woodlouse reading
const GHOST = makeScorpion({ mat: ghostMat('#7fe0ff'), dark: ghostMat('#7fe0ff'), legMat: ghostMat('#7fe0ff'), eyeMat: ghostMat('#7fe0ff') }); GHOST.traverse(m => { if (m.isMesh) m.castShadow = false; }); MUSEUM.add(GHOST);
GHOST.position.copy(FOSSIL.position); GHOST.rotation.y = FOSSIL.rotation.y; GHOST.userData.update({ t: 0, v: 0, curl: 0.15, open: 0, raise: 0, palpSpread: 0.6, flat: 1 });
const LGHOST = makeWoodlouse({ mat: ghostMat('#ffb15c'), pale: ghostMat('#ffb15c') }); LGHOST.traverse(m => { if (m.isMesh) m.castShadow = false; }); LGHOST.position.set(0.05, 0.03, 0.02); LGHOST.rotation.y = 0.12; MUSEUM.add(LGHOST);
const ghostOp = (G, o) => G.traverse(m => { if (m.isMesh && m.material.uniforms) m.material.uniforms.uO.value = o; });
const LAMP = new THREE.SpotLight('#ffd9a8', 30, 8, 0.6, 0.6, 1.2); LAMP.position.set(0.6, 2.2, 1.2); LAMP.castShadow = true; LAMP.shadow.mapSize.set(2048, 2048); LAMP.shadow.bias = -0.0003; MUSEUM.add(LAMP); MUSEUM.add(LAMP.target); LAMP.target.position.set(0.05, 0, 0);
const M_FILL = new THREE.HemisphereLight('#8090b0', '#302018', 0.35); MUSEUM.add(M_FILL);
const DUSTM = pointCloud(900, i => { const R = mulberry(i * 7 + 3); return { p: [(R() - .5) * 2.4, R() * 1.6, (R() - .5) * 1.8], c: [1, 0.9, 0.7], s: 0.4 + R() }; }, 0.006, 0.7); MUSEUM.add(DUSTM);
