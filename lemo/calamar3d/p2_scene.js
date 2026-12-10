
// ================= «Fuentes neurales» — hummingbird bobtail squid (Euprymna berryi) and its anterior chamber organs =================
SKY.visible = false; BAND.visible = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const WATER = new THREE.Color('#06182a');
scene.background = WATER.clone(); scene.fog = new THREE.FogExp2(WATER.getHex(), 0.07);
const GREEN = new THREE.Color('#5dff9c');

// ---------------- lights ----------------
const MOON = new THREE.DirectionalLight('#bcd8ff', 1.6); MOON.position.set(2, 12, 3); scene.add(MOON);
const HEMI = new THREE.HemisphereLight('#5d8fbf', '#1a1a18', 0.6); scene.add(HEMI);
const KEY = new THREE.DirectionalLight('#ffe6c8', 1.9); KEY.position.set(6, 4, 7); scene.add(KEY);
const RIM = new THREE.DirectionalLight('#7fd8ff', 1.4); RIM.position.set(-7, 3, -6); scene.add(RIM);

// ---------------- the squid (group space: mantle tail at -x, arms toward +x, head centre ≈ (0.25,0,0)) ----------------
const SPOTTEX = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); const R = mulberry(7);
  x.fillStyle = '#e2bf9c'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 300; i++) { const g = x.createRadialGradient(R() * 1024, R() * 1024, 0, R() * 1024, R() * 1024, 60); x.fillStyle = `rgba(${200 + R() * 40},${150 + R() * 30},${110 + R() * 30},0.08)`; x.beginPath(); x.arc(R() * 1024, R() * 1024, 30 + R() * 60, 0, TAU); x.fill(); }
  for (let i = 0; i < 5200; i++) { const r = 1.2 + Math.pow(R(), 3) * 4.5, px = R() * 1024, py = R() * 1024; const d = 0.4 + R() * 0.6; x.fillStyle = `rgba(${110 * d},${50 * d},${28 * d},${0.45 + R() * 0.45})`; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  for (let i = 0; i < 420; i++) { const r = 2 + R() * 4, px = R() * 1024, py = R() * 1024; x.fillStyle = R() < 0.5 ? 'rgba(80,190,255,0.95)' : 'rgba(90,255,170,0.9)'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; })();
const IRIDTEX = (() => { const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d'); const R = mulberry(8); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 420; i++) { const r = 2 + R() * 4, px = R() * 1024, py = R() * 1024; x.fillStyle = R() < 0.5 ? '#2f86c8' : '#2fc87e'; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const skinMat = (rep = [1, 1]) => { const m = new THREE.MeshStandardMaterial({ map: SPOTTEX.clone(), emissiveMap: IRIDTEX, emissive: '#ffffff', emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.0, transparent: true, opacity: 0.94, side: THREE.DoubleSide }); m.map.repeat.set(...rep); m.map.needsUpdate = true; return m; };
const SKINS = [];

function mantleGeo() { // lathe along x, rounded bobtail mantle, opening toward the head
  const NX = 80, NT = 64, pos = [], uv = [], idx = [];
  for (let i = 0; i <= NX; i++) { const s = i / NX; const x = lerp(-1.75, 0.06, s);
    const r = 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, s * 0.62 + 0.0) * 0.999 + 0.0001), 0.62) * (s > 0.72 ? 1 - 0.42 * Math.pow((s - 0.72) / 0.28, 1.4) : 1);
    for (let j = 0; j <= NT; j++) { const a = j / NT * TAU; pos.push(x, r * Math.cos(a) * 0.9, r * Math.sin(a)); uv.push(s * 2, j / NT * 2); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function taperTube(pts, r0, r1, segs = 48, rad = 12) {
  const curve = new THREE.CatmullRomCurve3(pts); const frames = curve.computeFrenetFrames(segs, false); const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segs; i++) { const u = i / segs; const P = curve.getPointAt(u); const r = lerp(r0, r1, Math.pow(u, 0.8)); const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= rad; j++) { const a = j / rad * TAU; const c = Math.cos(a), s = Math.sin(a); pos.push(P.x + r * (c * N.x + s * B.x), P.y + r * (c * N.y + s * B.y), P.z + r * (c * N.z + s * B.z)); uv.push(u, j / rad * 0.25); } }
  for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const tip = new THREE.SphereGeometry(r1, 8, 6); tip.translate(...curve.getPointAt(1).toArray());
  return g;
}
const SQ = new THREE.Group(); scene.add(SQ);
const MANTLE = new THREE.Mesh(mantleGeo(), skinMat()); SQ.add(MANTLE); SKINS.push(MANTLE.material);
const RIMM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uI: { value: 0 } },
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uI; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 2.5); gl_FragColor = vec4(vec3(0.45,0.75,1.0)*f*uI, 1.0); }` });
SQ.add(new THREE.Mesh(MANTLE.geometry, RIMM));
const HEADC = V3(0.25, 0.02, 0);
const HEAD = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64).scale(0.44, 0.36, 0.43).translate(HEADC.x, HEADC.y, 0), skinMat([2, 1])); SQ.add(HEAD); SKINS.push(HEAD.material); SQ.add(new THREE.Mesh(HEAD.geometry, RIMM));
// fins: rounded "ears" on the sides of the mantle, hinged at the mantle wall
const FINS = [-1, 1].map(sgn => { const piv = new THREE.Group(); piv.position.set(-1.0, 0.05, sgn * 0.47); SQ.add(piv);
  const sh = new THREE.Shape(); sh.moveTo(-0.36, 0); sh.bezierCurveTo(-0.38, 0.32, 0.3, 0.42, 0.32, 0.0); sh.lineTo(-0.36, 0);
  const g = new THREE.ShapeGeometry(sh, 24); g.rotateX(Math.PI / 2 * sgn); // lies in the xz plane, extends outward along ±z
  const uvA = g.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, uvA.getX(i) * 1.5, uvA.getY(i) * 1.5);
  const m = skinMat(); m.opacity = 0.8; SKINS.push(m); const f = new THREE.Mesh(g, m); piv.add(f); piv.userData.sgn = sgn; return piv; });
// eyes: on the skin (outside the head ellipsoid), facing sideways
const EYES = [-1, 1].map(sgn => { const g = new THREE.Group(); g.position.set(0.3, 0.07, sgn * 0.38); SQ.add(g);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.17, 40, 28).scale(1.1, 1, 0.75), new THREE.MeshPhysicalMaterial({ color: '#0b0c10', roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.05 })); g.add(ball);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.096, 0.006, 8, 48), new THREE.MeshStandardMaterial({ color: '#8f8a6a', roughness: 0.3, metalness: 0.5, emissive: '#2a4a44', emissiveIntensity: 0.5 })); ring.position.z = sgn * 0.107; ring.scale.set(1.12, 1, 1); g.add(ring);
  return g; });
// arms (8) + two short tentacles, hinged at the head front
const ARMS = []; { const R = mulberry(12);
  for (let k = 0; k < 10; k++) { const tent = k >= 8; const a = tent ? (k === 8 ? -0.5 : 0.5) + Math.PI / 2 * 0 : (k / 8) * TAU + 0.2; const by = 0.15 * Math.sin(a), bz = 0.17 * Math.cos(a);
    const piv = new THREE.Group(); piv.position.set(0.6, -0.02 + by * 0.8, bz * 0.9); SQ.add(piv);
    const L = tent ? 0.62 : 0.36 + R() * 0.14; const out = V3(0, by, bz).normalize();
    const pts = [V3(-0.06, 0, 0), V3(L * 0.3, out.y * 0.06 - 0.02, out.z * 0.07), V3(L * 0.65, out.y * 0.12 - 0.08, out.z * 0.14), V3(L, out.y * 0.1 - 0.12 - R() * 0.05, out.z * 0.2), V3(L * 1.08, out.y * 0.1 - 0.22, out.z * 0.15)];
    const m = new THREE.Mesh(taperTube(pts, tent ? 0.028 : 0.06, 0.012), skinMat()); SKINS.push(m.material); piv.add(m); piv.userData = { ph: R() * TAU, out }; ARMS.push(piv); } }
// funnel under the head
{ const f = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 0.3, 20, 1, true).rotateZ(Math.PI / 2 - 0.3).translate(0.02, -0.26, 0), skinMat()); SKINS.push(f.material); SQ.add(f); }

// ---------------- inside: brain lobes and the anterior chamber organs ----------------
const BRAIN = new THREE.Group(); SQ.add(BRAIN);
const brainMat = new THREE.MeshStandardMaterial({ color: '#f1c7b4', roughness: 0.55, emissive: '#6d3b30', emissiveIntensity: 0.35 });
function lumpy(rx, ry, rz, seed, amp = 0.06) { const g = new THREE.SphereGeometry(1, 64, 48); const p = g.attributes.position; const v = new THREE.Vector3(); const R = mulberry(seed); const f = [R() * 3 + 3, R() * 3 + 4, R() * 3 + 2];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + amp * Math.sin(v.x * f[0] + seed) * Math.sin(v.y * f[1]) * Math.cos(v.z * f[2]); p.setXYZ(i, v.x * rx * n, v.y * ry * n, v.z * rz * n); } g.computeVertexNormals(); return g; }
const CB_C = V3(0.12, 0.07, 0), OL_C = [V3(0.16, 0.05, -0.2), V3(0.16, 0.05, 0.2)];
const CBRAIN = new THREE.Mesh(lumpy(0.16, 0.13, 0.11, 3), brainMat.clone()); CBRAIN.position.copy(CB_C); BRAIN.add(CBRAIN);
const OLOBES = OL_C.map((c, i) => { const m = new THREE.Mesh(lumpy(0.1, 0.14, 0.075, 5 + i), brainMat.clone()); m.position.copy(c); BRAIN.add(m); return m; });
const ACO_C = [V3(0.36, -0.01, -0.28), V3(0.36, -0.01, 0.28)];
const acoMat = () => new THREE.MeshStandardMaterial({ color: '#d8ffe4', roughness: 0.4, emissive: '#3dff8a', emissiveIntensity: 0.9 });
const ACOS = ACO_C.map((c, i) => { const g = new THREE.Group(); g.position.copy(c); BRAIN.add(g);
  const front = new THREE.Mesh(lumpy(0.045, 0.04, 0.035, 11 + i, 0.12), acoMat()); front.position.x = 0.03; g.add(front);
  const back = new THREE.Mesh(lumpy(0.045, 0.04, 0.035, 13 + i, 0.12), acoMat()); back.position.x = -0.03; g.add(back);
  return { g, front, back }; });
// neuron streams: front of each organ → central brain; back → optic lobe of the same side
const STREAMS = []; ACO_C.forEach((c, i) => { const sgn = i ? 1 : -1;
  STREAMS.push({ side: i, kind: 'cb', curve: new THREE.CatmullRomCurve3([V3(c.x + 0.05, c.y, c.z), V3(0.34, 0.06, sgn * 0.17), V3(0.26, 0.12, sgn * 0.07), V3(CB_C.x + 0.08, CB_C.y + 0.03, sgn * 0.02)]) });
  STREAMS.push({ side: i, kind: 'ol', curve: new THREE.CatmullRomCurve3([V3(c.x - 0.05, c.y, c.z), V3(0.29, -0.02, sgn * 0.27), V3(0.24, 0.02, sgn * 0.24), V3(OL_C[i].x + 0.05, OL_C[i].y, OL_C[i].z)]) }); });
const NPS = 170;
function cellsMat(size) { return new THREE.ShaderMaterial({ uniforms: { uSize: { value: size }, uPx: { value: H / (2 * Math.tan(THREE.MathUtils.degToRad(38) / 2)) }, uOp: { value: 1 } }, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, vertexColors: true,
  vertexShader: `attribute float aS; uniform float uSize, uPx; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = max(1.5, uSize*aS*uPx/-mv.z); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uOp; varying vec3 vC; void main(){ vec2 d = gl_PointCoord*2.-1.; float r = dot(d,d); if (r>1.) discard; float a = exp(-r*2.6); gl_FragColor = vec4(vC*a*uOp, 1.0); }` }); }
STREAMS.forEach((s, k) => { const R = mulberry(50 + k); const pos = new Float32Array(NPS * 3), col = new Float32Array(NPS * 3), sz = new Float32Array(NPS);
  s.off = []; for (let i = 0; i < NPS; i++) { s.off.push([R(), (R() - 0.5) * 0.022, (R() - 0.5) * 0.022, (R() - 0.5) * 0.022, 0.8 + R() * 0.4]); const b = 0.18 + R() * 0.3; col.set([0.36 * b, 1.0 * b, 0.6 * b], i * 3); sz[i] = 0.6 + R() * 0.8; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
  s.pts = new THREE.Points(g, cellsMat(0.022)); s.pts.frustumCulled = false; s.pts.renderOrder = 10; BRAIN.add(s.pts); s.flow = 1; });
function streamsAt(t, flowFn) { for (const s of STREAMS) { const f = flowFn ? flowFn(s) : 1; s.pts.visible = f > 0.001; if (!s.pts.visible) continue; const p = s.pts.geometry.attributes.position;
  for (let i = 0; i < NPS; i++) { const o = s.off[i]; const u = (o[0] + t * 0.22 * o[4]) % 1; if (u > f) { p.setXYZ(i, 0, -50, 0); continue; } const P = s.curve.getPointAt(u); const w = Math.sin(Math.PI * u) * 1.2 + 0.3; p.setXYZ(i, P.x + o[1] * w, P.y + o[2] * w, P.z + o[3] * w); }
  p.needsUpdate = true; } }
// marked cells inside the brain (appear over "days")
const BCELLS = (() => { const R = mulberry(77), N = 1600; const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), sz = new Float32Array(N);
  for (let i = 0; i < N; i++) { const k = R(); const c = k < 0.4 ? CB_C : OL_C[k < 0.7 ? 0 : 1]; const r = k < 0.4 ? [0.15, 0.12, 0.1] : [0.09, 0.13, 0.07]; let v; do { v = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]; } while (v[0] ** 2 + v[1] ** 2 + v[2] ** 2 > 1);
    const sh = 0.75 + 0.25 * R(); pos.set([c.x + v[0] * r[0] * sh, c.y + v[1] * r[1] * sh, c.z + v[2] * r[2] * sh], i * 3); const b = 0.16 + R() * 0.28; col.set([0.36 * b, 1.0 * b, 0.6 * b], i * 3); sz[i] = 0.6 + R() * 0.7; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.BufferAttribute(sz, 1));
  const o = new THREE.Points(g, cellsMat(0.02)); o.frustumCulled = false; o.renderOrder = 11; BRAIN.add(o); o.userData.N = N; return o; })();

// ---------------- the seabed at night ----------------
const BED = new THREE.Group(); scene.add(BED);
{ const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); const R = mulberry(4); x.fillStyle = '#4f5150'; x.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 60000; i++) { const v = 55 + R() * 60; x.fillStyle = `rgba(${v},${v - 4},${v - 18},0.5)`; x.fillRect(R() * 1024, R() * 1024, 1 + R() * 2, 1 + R() * 2); }
  for (let i = 0; i < 400; i++) { x.fillStyle = `rgba(${120 + R() * 40},${120 + R() * 30},${110},0.6)`; x.beginPath(); x.ellipse(R() * 1024, R() * 1024, 2 + R() * 5, 1 + R() * 3, R() * 3, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const g = new THREE.PlaneGeometry(200, 200, 260, 260); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i); p.setY(i, 0.06 * Math.sin(X * 3.1 + Math.sin(Z * 0.7) * 1.5) + 0.12 * Math.sin(X * 0.4 + Z * 0.3) + 0.05 * Math.sin(Z * 1.3)); }
  g.computeVertexNormals(); BED.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 })));
  const R2 = mulberry(21), N = 120; const rock = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#6c6f6a', roughness: 0.9 }), N); const M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) { const s = 0.05 + Math.pow(R2(), 3) * 0.5; let X = (R2() - 0.5) * 40, Z = (R2() - 0.5) * 40 - 6; if (Math.abs(X) < 2.5 && Math.abs(Z) < 2.5) Z -= 6; M.compose(V3(X, -s * 0.3, Z), q.setFromEuler(new THREE.Euler(R2() * 3, R2() * 3, R2() * 3)), V3(s * (1 + R2()), s * 0.5, s * (1 + R2() * 0.6))); rock.setMatrixAt(i, M); }
  BED.add(rock);
  // sea grass tufts
  const R3 = mulberry(33); const bl = new THREE.MeshStandardMaterial({ color: '#3d5a3a', roughness: 0.8, side: THREE.DoubleSide }); BED.userData.grass = [];
  for (let i = 0; i < 70; i++) { const X = (R3() - 0.5) * 30, Z = -3 - R3() * 14; for (let k = 0; k < 5; k++) { const h = 0.4 + R3() * 0.9; const g2 = new THREE.PlaneGeometry(0.05, h, 1, 6); g2.translate(0, h / 2, 0); const m = new THREE.Mesh(g2, bl); m.position.set(X + (R3() - 0.5) * 0.3, 0, Z + (R3() - 0.5) * 0.3); m.rotation.y = R3() * 3; m.userData.ph = R3() * 6; BED.add(m); BED.userData.grass.push(m); } } }
const SNOW = (() => { const R = mulberry(41); return pointCloud(4000, () => ({ p: [(R() - 0.5) * 16, R() * 6, (R() - 0.5) * 16], c: [0.6, 0.7, 0.8].map(v => v * (0.15 + R() * 0.3)), s: 0.4 + R() }), 0.025, 1); })(); scene.add(SNOW);
const MOONSHAFT = (() => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uI: { value: 0.07 } }, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float uI; varying vec2 vUv; void main(){ float a = smoothstep(0.0,0.5,vUv.x)*smoothstep(1.0,0.5,vUv.x)*pow(vUv.y,1.3); gl_FragColor = vec4(vec3(0.6,0.8,1.0)*a*uI, 1.0); }` });
  const g = new THREE.Group(); const R = mulberry(31); for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.8 + R() * 1.5, 9), m); s.position.set((R() - 0.5) * 12, 3.5, (R() - 0.5) * 8 - 3); s.rotation.z = 0.2; g.add(s); } scene.add(g); return g; })();

// ---------------- state helpers ----------------
const SQPOS = V3(0, 0.95, 0);
function squidAt(t, x = 0, y = 0, z = 0, yaw = 0) { SQ.visible = true; SQ.position.set(SQPOS.x + x, SQPOS.y + y + 0.035 * Math.sin(t * 1.4), SQPOS.z + z); SQ.rotation.set(0.03 * Math.sin(t * 0.9), yaw, 0.04 * Math.sin(t * 1.1));
  FINS.forEach(f => { f.rotation.x = -f.userData.sgn * (0.95 + 0.3 * Math.sin(t * 6.5)); });
  ARMS.forEach(a => { a.rotation.set(0.12 * Math.sin(t * 1.7 + a.userData.ph), 0.1 * Math.sin(t * 1.3 + a.userData.ph) * a.userData.out.z, 0.1 * Math.sin(t * 1.5 + a.userData.ph) * a.userData.out.y); }); }
function xray(k) { RIMM.uniforms.uI.value = 0.55 * k; BED.visible = k < 0.6; scene.fog.density = lerp(0.07, 0.11, k); renderer.toneMappingExposure = lerp(1.2, 1.1, k); for (const m of SKINS) { m.opacity = lerp(0.94, 0.16, k); m.depthWrite = k < 0.05; m.emissiveIntensity = lerp(0.35, 0.15, k); }
  BRAIN.visible = k > 0.02; const inner = ss(seg(k, 0.2, 1)); for (const m of [CBRAIN, ...OLOBES]) { m.material.transparent = inner < 1; m.material.opacity = inner; }
  for (const a of ACOS) for (const m of [a.front, a.back]) { m.material.transparent = inner < 1; m.material.opacity = inner; } }
function worldOf(v) { SQ.updateMatrixWorld(true); return SQ.localToWorld(v.clone()); }
// camera around the head (squid local frame)
function headCam(dist, az, el, fov = 36, off = [0, 0, 0], tg = HEADC) { const T = worldOf(V3(tg.x + off[0], tg.y + off[1], tg.z + off[2])); const yaw = SQ.rotation.y; dist *= 2.0;
  const a = az + yaw; look(T.x + dist * Math.cos(el) * Math.cos(a), T.y + dist * Math.sin(el), T.z - dist * Math.cos(el) * Math.sin(a), T.x, T.y, T.z, fov); }
let STATE = {};
const HOOK = (t) => { const k = eo(seg(t, 0, 2.6)); return [lerp(1.45, 1.1, k), lerp(0.75, 0.6, k), lerp(0.45, 0.35, k)]; }; // dist, az, el
function update(t) {
  STATE = {}; SQ.visible = false; BED.visible = true; SNOW.visible = true;
  scene.fog.density = 0.07; bloom.strength = 0.55; bloom.threshold = 0.85; renderer.toneMappingExposure = 1.2;
  SNOW.rotation.y = 0.01 * t; SNOW.position.y = -((0.03 * t) % 1);
  for (const g of BED.userData.grass) g.rotation.z = 0.12 * Math.sin(t * 1.1 + g.userData.ph);
  CBRAIN.scale.setScalar(1); OLOBES.forEach(o => o.scale.setScalar(1)); BRAIN.scale.setScalar(1);
  ACOS.forEach(a => { a.front.visible = a.back.visible = true; a.front.material.emissiveIntensity = a.back.material.emissiveIntensity = 0.9; a.front.scale.setScalar(1); });
  [CBRAIN, ...OLOBES].forEach(m => m.material.emissiveIntensity = 0.35);
  BCELLS.geometry.setDrawRange(0, 0);
  let xr = 0, flow = null;
  if (t < 6.46) {                                         // A + B: x-ray hook, streams, follow one stream
    squidAt(t, 0, 0, 0, 0); xr = 1;
    if (t < 3.3) { const [d, az, el] = HOOK(t); headCam(d, az, el, 36, [0.0, 0.0, 0.08]); }
    else { const k = eio(seg(t, 3.3, 6.3)); const [d, az, el] = HOOK(3.3); headCam(lerp(d, 0.7, k), lerp(az, 0.35, k), lerp(el, 0.3, k), 36, [lerp(0, 0.04, k), lerp(0, 0.03, k), lerp(0.08, 0.2, k)]); }
    BCELLS.geometry.setDrawRange(0, 700);
  } else if (t < 9.3) {                                   // C: the whole animal over the sand
    const k = seg(t, 6.46, 9.3); squidAt(t, 0, 0, 0, -0.5 + 0.15 * k); xr = 1 - ss(seg(t, 6.46, 7.1));
    const T = SQ.position; look(T.x + lerp(2.4, 2.9, k), T.y + lerp(0.5, 0.75, k), T.z + lerp(3.2, 3.8, k), T.x - 0.2, T.y - 0.05, T.z, 40);
    if (xr > 0) BCELLS.geometry.setDrawRange(0, 700);
  } else if (t < 13.5) {                                  // D: the brain grows ×200 (in size)
    squidAt(t, 0, 0, 0, 0); xr = ss(seg(t, 9.3, 9.9)); const g = eio(seg(t, 10.7, 12.8)); BRAIN.scale.setScalar(1); [CBRAIN, ...OLOBES].forEach(m => m.scale.setScalar(lerp(0.3, 1, g)));
    ACOS.forEach(a => a.g.visible = true); flow = () => 0;
    const k = eio(seg(t, 9.3, 13.5)); headCam(lerp(2.2, 1.35, k), lerp(1.2, 0.9, k), 0.75, 36, [-0.05, 0, 0]);
  } else if (t < 19.9) {                                  // E: searching inside the brain — almost nothing
    squidAt(t, 0, 0, 0, 0); xr = 1; flow = () => 0; ACOS.forEach(a => { a.front.material.emissiveIntensity = a.back.material.emissiveIntensity = 0.0; });
    const k = seg(t, 13.5, 19.9); headCam(lerp(1.2, 1.0, k), lerp(1.45, 1.6, k), lerp(1.15, 1.05, k), 36, [-0.12, 0.05, 0]);
    BCELLS.geometry.setDrawRange(0, t > 17.0 ? 6 : 3);
  } else if (t < 25.6) {                                  // F: days later the brain fills with marked cells
    squidAt(t, 0, 0, 0, 0); xr = 1; flow = () => 0; ACOS.forEach(a => { a.front.material.emissiveIntensity = a.back.material.emissiveIntensity = 0.0; });
    const k = seg(t, 19.9, 25.6); headCam(lerp(1.05, 1.15, k), lerp(1.6, 1.25, k), lerp(1.05, 0.95, k), 36, [-0.12, 0.05, 0]);
    BCELLS.geometry.setDrawRange(0, Math.floor(6 + 894 * eio(seg(t, 22.2, 25.3))));
  } else if (t < 33.3) {                                  // G: reveal the two organs between eyes and brain
    squidAt(t, 0, 0, 0, 0); xr = 1; const lit = ss(seg(t, 26.3, 27.3)); ACOS.forEach(a => { a.front.material.emissiveIntensity = a.back.material.emissiveIntensity = 1.4 * lit; });
    flow = () => 0; BCELLS.geometry.setDrawRange(0, 900);
    const k = eio(seg(t, 25.6, 28.2)); headCam(lerp(1.15, 1.05, k), lerp(1.25, 0.55, k), lerp(0.95, 0.85, k), 36, [lerp(-0.12, 0.08, k), 0.02, 0]);
    if (t > 28.2) { const k2 = seg(t, 28.2, 33.3); headCam(lerp(1.05, 0.95, k2), lerp(0.55, 0.45, k2), 0.85, 36, [0.08, 0.02, 0]); }
    STATE.aco = ACO_C.map(c => worldOf(c));
  } else if (t < 41.8) {                                  // H: the neural fountains, two streams each
    squidAt(t, 0, 0, 0, 0); xr = 1; BCELLS.geometry.setDrawRange(0, 900); ACOS.forEach(a => { a.front.material.emissiveIntensity = a.back.material.emissiveIntensity = 1.4; });
    const fl = ss(seg(t, 35.8, 37.5)); flow = () => fl;
    const k = eio(seg(t, 33.3, 41.8)); headCam(lerp(1.0, 1.1, k), lerp(0.4, 1.05, k), lerp(0.9, 1.2, k), 36, [0.05, 0.03, 0]);
    STATE.cb = worldOf(V3(CB_C.x, CB_C.y + 0.1, 0)); STATE.ol = worldOf(V3(OL_C[0].x - 0.02, OL_C[0].y + 0.12, OL_C[0].z));
  } else if (t < 45.6) {                                  // I: cut the front of one organ → that side stops
    squidAt(t, 0, 0, 0, 0); xr = 1; BCELLS.geometry.setDrawRange(0, 900);
    const cut = ss(seg(t, 42.3, 42.9)); ACOS[1].front.scale.setScalar(Math.max(0.001, 1 - cut)); ACOS[1].front.visible = cut < 0.99; ACOS[1].back.material.emissiveIntensity = 1.4; ACOS[0].front.material.emissiveIntensity = ACOS[0].back.material.emissiveIntensity = 1.4;
    const stop = 1 - ss(seg(t, 42.9, 44.3)); flow = s => (s.side === 1 && s.kind === 'cb') ? stop : 1;
    CBRAIN.material.emissiveIntensity = 0.35;
    const k = eio(seg(t, 41.8, 45.6)); headCam(lerp(1.05, 0.95, k), lerp(1.2, 1.35, k), lerp(1.2, 1.25, k), 36, [0.1, 0.02, 0.08]);
    STATE.cut = worldOf(V3(ACO_C[1].x + 0.03, ACO_C[1].y, ACO_C[1].z));
  } else if (t < 53.6) {                                  // J: wide, the squid over the sand at night
    const k = seg(t, 45.6, 53.6); squidAt(t, -0.5 + 0.6 * k, 0, 0, -0.35); xr = 0;
    const T = SQ.position; look(T.x + lerp(3.4, 4.6, k), T.y + lerp(1.4, 2.2, k), T.z + lerp(4.6, 5.6, k), T.x - 0.2, T.y - 1.15, T.z, 42);
  } else if (t < 57.0) {                                  // K: the question — the squid faces us
    squidAt(t, 0, 0, 0, 0); xr = 0; const k = seg(t, 53.6, 57.0); headCam(lerp(1.55, 1.4, k), lerp(0.55, 0.35, k), 0.18, 38, [0.4, -0.1, 0]);
  } else {                                                // L: back into the head = frame 0 (loop)
    squidAt(t, 0, 0, 0, 0); const k = eio(seg(t, 57.0, 62.4)); xr = ss(seg(t, 59.6, 61.4));
    const a = [1.4, 0.35, 0.18], b = HOOK(0); headCam(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), lerp(38, 36, k), [lerp(0.3, 0, k), lerp(-0.08, 0, k), lerp(0, 0.08, k)]);
    if (t > 62.4) { const [d, az, el] = HOOK(t - 62.4); headCam(d, az, el, 36, [0, 0, 0.08]); }
    BCELLS.geometry.setDrawRange(0, Math.floor(700 * xr));
  }
  xray(xr); streamsAt(t, flow ? s => flow(s) * ss(seg(xr, 0.5, 1)) : () => ss(seg(xr, 0.5, 1)));
}
