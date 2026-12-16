// ================= «La ameba de fuego» — Incendiamoeba cascadensis (Lassen Volcanic NP) =================
SKY.visible = false; BAND.visible = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const STATE = {};
const HOT = new THREE.Color(1.0, 0.42, 0.12), COOL = new THREE.Color(0.3, 0.72, 1.0);

// ---------------- lights ----------------
const KEY = new THREE.DirectionalLight('#ffe2c0', 2.2); KEY.position.set(4, 8, 6); scene.add(KEY);
const HEMI = new THREE.HemisphereLight('#bcd6ff', '#3a2a20', 0.7); scene.add(HEMI);
const RIM = new THREE.DirectionalLight('#ffb27a', 1.2); RIM.position.set(-6, 2, -5); scene.add(RIM);

// ================= MICRO: hot spring water under the microscope =================
const MICRO = new THREE.Group(); scene.add(MICRO);
const BGMAT = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: { value: 0 }, uHot: { value: 1 }, uMol: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uT, uHot, uMol; varying vec3 vD;
    void main(){ vec3 d = normalize(vD);
      float c = fbm(d*3.0 + vec3(0., uT*0.12, uT*0.05)); float caus = pow(1.0 - abs(snoise(d*7.0 + vec3(uT*0.3, -uT*0.5, 0.))), 6.0);
      vec3 hot = mix(vec3(0.10,0.025,0.01), vec3(0.42,0.12,0.03), 0.5 + 0.5*d.y) + vec3(0.5,0.18,0.05)*caus*0.35;
      vec3 cool = mix(vec3(0.01,0.04,0.08), vec3(0.06,0.22,0.34), 0.5 + 0.5*d.y) + vec3(0.1,0.35,0.5)*caus*0.3;
      vec3 col = mix(cool, hot, uHot)*(0.8 + 0.4*c);
      vec3 mol = mix(vec3(0.05,0.03,0.02), vec3(0.28,0.16,0.06), 0.5+0.5*d.y)*(0.8+0.4*c);
      gl_FragColor = vec4(mix(col, mol, uMol), 1.0); }` });
const BG = new THREE.Mesh(new THREE.SphereGeometry(80, 48, 32), BGMAT); BG.renderOrder = -10; scene.add(BG);

// amoeba membrane: one deformable sphere (pseudopods, rounding up into a cyst, splitting in two)
const AMO_GLSL = /* glsl */`
uniform float uT, uLobe, uSplit, uSeed;
vec3 splitMap(vec3 q){ float s = uSplit; q.x = q.x*(1.0 + 0.25*s) + tanh(q.x*5.0)*0.62*s; float pinch = 1.0 - 0.94*s*exp(-q.x*q.x*9.0); q.yz *= pinch; return q; }
vec3 shape(vec3 p){ vec3 d = normalize(p);
  float n1 = snoise(d*0.95 + vec3(uSeed, uT*0.21, uT*0.13)); float n2 = snoise(d*1.7 + vec3(uT*0.3, uSeed, -uT*0.17));
  float lobes = smoothstep(0.0, 0.9, n1)*0.62 + smoothstep(0.2, 1.0, n2)*0.22;
  float r = 1.0 + uLobe*(lobes + 0.015*snoise(d*2.5 + uT*0.4)) + (1.0 - uLobe)*0.02*snoise(d*7.0);
  return splitMap(d*r); }`;
const AMOMAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  uniforms: { uT: { value: 0 }, uLobe: { value: 1 }, uSplit: { value: 0 }, uSeed: { value: 3.1 }, uTint: { value: HOT.clone() }, uOp: { value: 1 } },
  vertexShader: NOISE + AMO_GLSL + `varying vec3 vN; varying vec3 vW; varying vec3 vO;
    void main(){ vec3 d = normalize(position); vec3 q = shape(d);
      vec3 t1 = normalize(cross(d, abs(d.y) > 0.9 ? vec3(1.,0.,0.) : vec3(0.,1.,0.))); vec3 t2 = cross(d, t1); float e = 0.012;
      vec3 n = normalize(cross(shape(normalize(d + t1*e)) - q, shape(normalize(d + t2*e)) - q)); if (dot(n, q) < 0.) n = -n;
      vO = d; vN = normalize(mat3(modelMatrix)*n); vec4 w = modelMatrix*vec4(q, 1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uTint; uniform float uOp, uT; varying vec3 vN; varying vec3 vW; varying vec3 vO;
    void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float fr = pow(1.0 - abs(dot(n, v)), 2.0);
      vec3 L = normalize(vec3(0.45, 0.8, 0.55)); float dif = max(dot(n, L), 0.); float spec = pow(max(dot(reflect(-L, n), v), 0.), 36.);
      float tx = 0.5 + 0.5*snoise(vO*6.0 + uT*0.1);
      vec3 base = vec3(0.78, 0.74, 0.68)*(0.30 + 0.70*dif)*(0.8 + 0.35*tx);
      vec3 col = base + uTint*fr*0.95 + vec3(1.0)*spec*0.6;
      gl_FragColor = vec4(col, mix(0.16, 0.9, fr)*uOp); }` });
const AMO = new THREE.Group(); MICRO.add(AMO);
const MEMB = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), AMOMAT); MEMB.renderOrder = 5; MEMB.frustumCulled = false; AMO.add(MEMB);
// cytoplasm granules (follow the split)
const GRAN = (() => { const R = mulberry(21), N = 1500; const pos = new Float32Array(N * 3), col = new Float32Array(N * 3), s = new Float32Array(N);
  for (let i = 0; i < N; i++) { let v; do { v = [R() * 2 - 1, R() * 2 - 1, R() * 2 - 1]; } while (v[0] ** 2 + v[1] ** 2 + v[2] ** 2 > 1); const r = 0.82; pos.set([v[0] * r, v[1] * r, v[2] * r], i * 3);
    const k = R(); const c = k < 0.08 ? [0.95, 0.88, 0.7] : k < 0.6 ? [0.22, 0.17, 0.12] : [0.42, 0.36, 0.28]; col.set(c, i * 3); s[i] = k < 0.08 ? 1.1 : 0.5 + R() * 0.7; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexColors: true, uniforms: { uSplit: AMOMAT.uniforms.uSplit, uT: AMOMAT.uniforms.uT, uLobe: AMOMAT.uniforms.uLobe, uSeed: AMOMAT.uniforms.uSeed, uPx: { value: H / (2 * Math.tan(THREE.MathUtils.degToRad(38) / 2)) }, uOp: { value: 1 } },
    vertexShader: NOISE + AMO_GLSL + `attribute float aS; uniform float uPx; varying vec3 vC; void main(){ vC = color; vec3 p = position; p += 0.04*vec3(snoise(p*3.+uT*0.3), snoise(p*3.+7.+uT*0.3), snoise(p*3.+13.)); p = splitMap(p); vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = max(1.5, 0.022*aS*uPx/-mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uOp; varying vec3 vC; void main(){ vec2 d = gl_PointCoord*2.-1.; float r = dot(d,d); if (r>1.) discard; gl_FragColor = vec4(vC, (1.0 - r)*0.7*uOp); }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; o.renderOrder = 3; AMO.add(o); return o; })();
const nucMat = new THREE.MeshStandardMaterial({ color: '#d9cdb8', roughness: 0.35, transparent: true, opacity: 0.85, emissive: '#3a2a18', emissiveIntensity: 0.4 });
const nolMat = new THREE.MeshStandardMaterial({ color: '#7a5a40', roughness: 0.5 });
const NUCS = [0, 1].map(() => { const g = new THREE.Group(); const n = new THREE.Mesh(new THREE.SphereGeometry(0.24, 48, 32), nucMat); n.renderOrder = 2; g.add(n); const o = new THREE.Mesh(new THREE.SphereGeometry(0.09, 24, 16), nolMat); g.add(o); AMO.add(g); return g; });
const NUC_GLOW = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(1.0, 0.55, 0.2))); NUC_GLOW.scale.set(0.9, 0.9, 1); NUC_GLOW.renderOrder = 4; AMO.add(NUC_GLOW);
// cyst wall: two crusty hemispheres that close and later crack open
const CRUST = new THREE.ShaderMaterial({ transparent: true, side: THREE.DoubleSide, uniforms: { uOp: { value: 0 }, uTint: AMOMAT.uniforms.uTint },
  vertexShader: `varying vec3 vN; varying vec3 vW; varying vec3 vO; void main(){ vO = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform float uOp; uniform vec3 uTint; varying vec3 vN; varying vec3 vW; varying vec3 vO;
    void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); vec3 L = normalize(vec3(0.45,0.8,0.55));
      float c = fbm(vO*5.0); float cells = 1.0 - smoothstep(0.0, 0.08, abs(snoise(vO*9.0)));
      float dif = max(dot(n, L), 0.0); float fr = pow(1.0 - abs(dot(n, v)), 2.5);
      vec3 col = mix(vec3(0.45,0.33,0.2), vec3(0.82,0.66,0.42), 0.5 + 0.5*c)*(0.25 + 0.8*dif) - cells*0.18 + uTint*fr*0.6;
      if (!gl_FrontFacing) col *= 0.45;
      gl_FragColor = vec4(col, uOp*(0.78 + 0.2*fr)); }` });
const SHELL = [0, 1].map(i => { const piv = new THREE.Group(); const g = new THREE.SphereGeometry(1.12, 96, 48, 0, TAU, i ? Math.PI / 2 : 0, Math.PI / 2);
  const p = g.attributes.position; const v = new THREE.Vector3(); for (let k = 0; k < p.count; k++) { v.fromBufferAttribute(p, k); const f = 1 + 0.035 * Math.sin(v.x * 13 + i) * Math.sin(v.y * 11) * Math.sin(v.z * 15); p.setXYZ(k, v.x * f, v.y * f, v.z * f); } g.computeVertexNormals();
  const m = new THREE.Mesh(g, CRUST); m.renderOrder = 6; piv.add(m); AMO.add(piv); return piv; });

// heat bubbles, specks and a few bacilli
function softPts(n, fn, size, blend = THREE.AdditiveBlending, ring = false) { const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { const r = fn(i); pos.set(r.p, i * 3); col.set(r.c, i * 3); s[i] = r.s ?? 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: blend, vertexColors: true, uniforms: { uSize: { value: size }, uPx: { value: H / (2 * Math.tan(THREE.MathUtils.degToRad(38) / 2)) }, uOp: { value: 1 } },
    vertexShader: `attribute float aS; uniform float uSize, uPx; varying vec3 vC; void main(){ vC = color; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = clamp(uSize*aS*uPx/-mv.z, 1.5, 400.); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: ring ? `uniform float uOp; varying vec3 vC; void main(){ vec2 d = gl_PointCoord*2.-1.; float r = length(d); if (r>1.) discard; float a = smoothstep(0.7,0.92,r)*(1.0-smoothstep(0.92,1.0,r)) + 0.12*(1.0-r) + 0.6*exp(-dot(d-vec2(-0.35,-0.35),d-vec2(-0.35,-0.35))*40.); gl_FragColor = vec4(vC, a*uOp); }`
      : `uniform float uOp; varying vec3 vC; void main(){ vec2 d = gl_PointCoord*2.-1.; float r = dot(d,d); if (r>1.) discard; gl_FragColor = ${blend === THREE.AdditiveBlending ? 'vec4(vC*exp(-r*2.5)*uOp, 1.0)' : 'vec4(vC, exp(-r*2.5)*uOp)'}; }` });
  const o = new THREE.Points(g, m); o.frustumCulled = false; return o; }
const BUB = (() => { const R = mulberry(31), N = 160; const o = softPts(N, () => ({ p: [0, 0, 0], c: [1, 0.9, 0.8], s: 0.4 + Math.pow(R(), 3) * 2.2 }), 0.12, THREE.NormalBlending, true); o.userData.seed = Array.from({ length: N }, () => [R() * 10 - 5, R() * 8 - 6, R() * 10 - 6, 0.5 + R() * 1.2, R() * 100]); o.renderOrder = 8; MICRO.add(o); return o; })();
function bubblesAt(t, speed) { const p = BUB.geometry.attributes.position; BUB.userData.seed.forEach((s, i) => { const y = ((s[1] + 6 + (t + s[4]) * s[3] * speed) % 12) - 6; p.setXYZ(i, s[0] + 0.15 * Math.sin(t * 2 + s[4]), y, s[2]); }); p.needsUpdate = true; }
const SPECK = (() => { const R = mulberry(32); return softPts(900, () => ({ p: [R() * 24 - 12, R() * 24 - 12, R() * 20 - 14], c: [0.5, 0.35, 0.2].map(v => v * (0.3 + R() * 0.7)), s: 0.3 + R() * 1.5 }), 0.05); })(); MICRO.add(SPECK);
const BOKEH = (() => { const R = mulberry(33); return softPts(70, () => ({ p: [R() * 30 - 15, R() * 30 - 15, -12 - R() * 20], c: [1.0, 0.5, 0.2].map(v => v * (0.05 + R() * 0.12)), s: 2 + R() * 5 }), 1.4); })(); MICRO.add(BOKEH);
const BACMAT = new THREE.MeshStandardMaterial({ color: '#a8b89a', roughness: 0.3, transparent: true, opacity: 0.85, emissive: '#2a3a20', emissiveIntensity: 0.4 });
const BACS = (() => { const R = mulberry(41), N = 44; const geo = new THREE.CapsuleGeometry(0.045, 0.16, 6, 12); geo.rotateZ(Math.PI / 2); const m = new THREE.InstancedMesh(geo, BACMAT, N); m.userData.s = Array.from({ length: N }, () => [R() * 9 - 4.5, R() * 7 - 3.5, R() * 4 - 2.5, R() * TAU, 0.3 + R() * 0.5, R() * TAU]); MICRO.add(m); return m; })();
function bacsAt(t, vis) { BACS.visible = vis > 0.01; BACMAT.opacity = 0.85 * vis; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  BACS.userData.s.forEach((s, i) => { let x = s[0] + Math.cos(s[3]) * s[4] * t * 0.5, y = s[1] + Math.sin(s[3]) * s[4] * t * 0.35, z = s[2]; if (Math.hypot(x, y, z) < 1.6) { const k = 1.6 / Math.hypot(x, y, z); x *= k; y *= k; z *= k; }
    e.set(0.3 * Math.sin(t * 3 + s[5]), 0, s[3] + 0.25 * Math.sin(t * 5 + s[5])); q.setFromEuler(e); M.compose(V3(x, y, z), q, V3(1, 1, 1)); BACS.setMatrixAt(i, M); }); BACS.instanceMatrix.needsUpdate = true; }

// ================= MOLECULAR: membrane surface with charged proteins, and the DNA helix =================
const MOL = new THREE.Group(); scene.add(MOL);
const SHEET = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(30, 30, 200, 200); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.25 * Math.sin(x * 0.5) * Math.cos(z * 0.4) + 0.06 * Math.sin(x * 2.1 + z * 1.7)); } g.computeVertexNormals(); return g; })(),
  new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `uniform float uT; varying vec3 vN; varying vec3 vW; void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float dif = max(dot(n, normalize(vec3(0.3,1.,0.4))), 0.);
      float h = pow(0.5 + 0.5*snoise(vW*2.2), 3.0); float heads = smoothstep(0.55, 0.75, 0.5 + 0.5*snoise(vW*vec3(9.,1.,9.)));
      vec3 col = mix(vec3(0.55,0.4,0.25), vec3(0.95,0.78,0.5), heads)*(0.35 + 0.75*dif) + vec3(1.0,0.5,0.2)*pow(1.-abs(dot(n,v)),3.)*0.4 + h*0.05;
      gl_FragColor = vec4(col, 1.0); }` })); MOL.add(SHEET);
function lumpy(rx, ry, rz, seed, amp = 0.12) { const g = new THREE.SphereGeometry(1, 64, 48); const p = g.attributes.position; const v = new THREE.Vector3(); const R = mulberry(seed); const f = [R() * 4 + 4, R() * 4 + 5, R() * 4 + 3];
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = 1 + amp * Math.sin(v.x * f[0] + seed) * Math.sin(v.y * f[1]) * Math.cos(v.z * f[2]) + amp * 0.6 * Math.sin(v.y * 9 + v.z * 7); p.setXYZ(i, v.x * rx * n, v.y * ry * n, v.z * rz * n); } g.computeVertexNormals(); return g; }
const PLUSTEX = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 10, 64, 64, 62); g.addColorStop(0, 'rgba(90,190,255,0.95)'); g.addColorStop(0.7, 'rgba(40,120,255,0.55)'); g.addColorStop(1, 'rgba(40,120,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(64, 64, 62, 0, TAU); x.fill();
  x.fillStyle = '#fff'; x.fillRect(40, 56, 48, 16); x.fillRect(56, 40, 16, 48); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const PROTS = []; const PLUS = []; { const R = mulberry(61); const cols = ['#5fc9b8', '#b48ad8', '#e8b85a', '#7aa8e8', '#e07a6a'];
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU * 2.3 + R(), r = 1.0 + R() * 5.5; const x = Math.cos(a) * r, z = Math.sin(a) * r - 1.5; const s = 0.5 + R() * 0.45;
    const m = new THREE.Mesh(lumpy(s, s * (1.1 + R() * 0.6), s * 0.9, 70 + i), new THREE.MeshPhysicalMaterial({ color: cols[i % 5], roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3, sheen: 0.5 }));
    m.position.set(x, 0.25 + s * 0.6, z); m.rotation.set(R(), R() * 3, R() * 0.4); MOL.add(m); PROTS.push(m);
    for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PLUSTEX, transparent: true, depthWrite: false, depthTest: true, toneMapped: false })); const d = randDir(R); d[1] = Math.abs(d[1]) * 0.8 + 0.4;
      sp.position.set(x + d[0] * s * 1.15, 0.25 + s * 0.6 + d[1] * s * 1.2, z + d[2] * s * 1.15); sp.scale.setScalar(0.42); sp.userData.ph = R() * TAU; MOL.add(sp); PLUS.push(sp); } } }
// DNA double helix (with a gap that gets repaired)
const DNA = new THREE.Group(); MOL.add(DNA); DNA.position.set(0, 4.5, 30);
const NRUNG = 44, DH = 0.34, DR = 0.9;
const helixPt = (k, ph) => V3(DR * Math.cos(k * 0.55 + ph), k * DH - NRUNG * DH / 2, DR * Math.sin(k * 0.55 + ph));
for (const ph of [0, Math.PI * 0.8]) { const pts = []; for (let k = -2; k <= NRUNG + 2; k += 0.25) pts.push(helixPt(k, ph)); DNA.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 600, 0.12, 12), new THREE.MeshPhysicalMaterial({ color: ph ? '#e8a25a' : '#8fc4ff', roughness: 0.3, clearcoat: 0.8 }))); }
const RUNGS = []; { const cols = ['#ff7a5a', '#ffd25a', '#6fe39a', '#6fb3ff'];
  for (let k = 0; k <= NRUNG; k++) { const a = helixPt(k, 0), b = helixPt(k, Math.PI * 0.8); const mid = a.clone().add(b).multiplyScalar(0.5); const L = a.distanceTo(b);
    const g = new THREE.Group(); g.position.copy(mid); g.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize());
    const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, L / 2, 10), new THREE.MeshStandardMaterial({ color: cols[k % 4], roughness: 0.4 })); h1.position.y = -L / 4; g.add(h1);
    const h2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, L / 2, 10), new THREE.MeshStandardMaterial({ color: cols[(k + 2) % 4], roughness: 0.4 })); h2.position.y = L / 4; g.add(h2);
    DNA.add(g); RUNGS.push(g); } }
const GAP = [20, 21, 22, 23];
const SPARK = (() => { const R = mulberry(81); const o = softPts(220, () => ({ p: [0, 0, 0], c: [1.4, 1.1, 0.6], s: 0.5 + R() * 1.2 }), 0.08); o.userData.d = Array.from({ length: 220 }, () => randDir(R).concat([0.5 + R()])); DNA.add(o); return o; })();
function sparkAt(t0, t) { const u = t - t0; SPARK.visible = u > 0 && u < 1.6; if (!SPARK.visible) return; const p = SPARK.geometry.attributes.position; const c = helixPt(21.5, 0.4).multiplyScalar(0.4);
  SPARK.userData.d.forEach((d, i) => { const r = eo(u / 1.2) * 1.6 * d[3]; p.setXYZ(i, c.x + d[0] * r, c.y + d[1] * r, c.z + d[2] * r); }); p.needsUpdate = true; SPARK.material.uniforms.uOp.value = 1 - seg(u, 0.6, 1.6); }

// ================= MACRO: steaming volcanic stream in Lassen, the peak behind =================
const LAND = new THREE.Group(); scene.add(LAND);
const vnoise = (() => { const P = new Uint8Array(512); const R = mulberry(9); for (let i = 0; i < 256; i++) P[i] = i; for (let i = 255; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [P[i], P[j]] = [P[j], P[i]]; } for (let i = 0; i < 256; i++) P[i + 256] = P[i];
  const h = (x, y) => P[P[x & 255] + (y & 255)] / 255; const f = t => t * t * (3 - 2 * t);
  return (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = f(x - X), v = f(y - Y); return lerp(lerp(h(X, Y), h(X + 1, Y), u), lerp(h(X, Y + 1), h(X + 1, Y + 1), u), v) * 2 - 1; }; })();
const fbm2 = (x, y, o = 5) => { let a = 0.5, s = 0; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); x *= 2.03; y *= 2.03; a *= 0.5; } return s; };
const streamX = z => 7 * Math.sin(z * 0.045) + 3 * Math.sin(z * 0.11 + 1);
const PEAK = V3(-30, 0, -330);
function landH(x, z) { const dx = x - streamX(z); let h = fbm2(x * 0.03, z * 0.03) * 7 + fbm2(x * 0.15, z * 0.15, 3) * 0.8;
  h += 3.5 * (1 - Math.exp(-(dx * dx) / 200)); h -= 1.8 * Math.exp(-(dx * dx) / 6);
  const r = Math.hypot(x - PEAK.x, z - PEAK.z); h += 120 * Math.pow(Math.max(0, 1 - r / 150), 1.7) + 6 * fbm2(x * 0.05, z * 0.05) * Math.max(0, 1 - r / 150);
  return h; }
{ const S = 640, NS = 340; const g = new THREE.PlaneGeometry(S, S, NS, NS); g.rotateX(-Math.PI / 2); g.translate(0, 0, -200); const p = g.attributes.position; const col = new Float32Array(p.count * 3); const R = mulberry(10);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const h = landH(x, z); p.setY(i, h); const dx = Math.abs(x - streamX(z)); const n = fbm2(x * 0.2, z * 0.2, 3);
    let c = [0.30 + 0.05 * n, 0.27 + 0.04 * n, 0.25 + 0.03 * n];                                   // volcanic gray-brown
    const near = Math.exp(-dx * dx / 14); const mats = Math.exp(-Math.pow(dx - 2.4, 2) / 1.2);
    c = LV(c, [0.86, 0.82, 0.72], near * 0.75 * (0.6 + 0.4 * n));                                // white sinter
    c = LV(c, [0.85, 0.66, 0.18], Math.exp(-Math.pow(dx - 5, 2) / 8) * 0.55 * (0.5 + 0.5 * vnoise(x * 0.3, z * 0.3)));  // sulfur
    c = LV(c, [0.75, 0.3, 0.08], mats * 0.8);                                                     // orange microbial mats along the edge
    if (h > 95) c = LV(c, [0.92, 0.94, 0.98], seg(h, 95, 105));
    col.set(c, i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals();
  LAND.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))); }
// the stream itself: milky turquoise ribbon that flows
const WATERMAT = new THREE.ShaderMaterial({ transparent: true, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform float uT; varying vec2 vUv; varying vec3 vW; void main(){ vec3 v = normalize(cameraPosition - vW); float fr = pow(1.0 - max(v.y, 0.), 4.0);
    float rip = snoise(vec3(vUv.x*3.0, vUv.y*0.4 + uT*1.2, uT*0.3))*0.5 + 0.5; float edge = smoothstep(0.0, 0.18, vUv.x)*smoothstep(1.0, 0.82, vUv.x);
    vec3 col = mix(vec3(0.25,0.62,0.66), vec3(0.62,0.85,0.86), rip*0.6) + vec3(0.8,0.85,0.9)*fr*0.6;
    gl_FragColor = vec4(col, 0.92*edge + 0.0); }` });
{ const pos = [], uv = [], idx = []; const NZ = 500; for (let i = 0; i <= NZ; i++) { const z = lerp(60, -280, i / NZ); for (let j = 0; j <= 1; j++) { const x = streamX(z) + (j ? 1.5 : -1.5); pos.push(x, landH(streamX(z), z) + 0.55, z); uv.push(j, i / NZ * 120); } }
  for (let i = 0; i < NZ; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, WATERMAT); m.renderOrder = 2; LAND.add(m); }
// steam
const STEAM = (() => { const R = mulberry(12), N = 1800; const o = softPts(N, () => ({ p: [0, 0, 0], c: [0.95, 0.95, 0.97].map(v => v * (0.7 + R() * 0.3)), s: 1 + R() * 2.5 }), 0.55, THREE.NormalBlending); o.userData.s = Array.from({ length: N }, () => [lerp(40, -150, Math.pow(R(), 0.8)), R() * 2 - 1, R(), 0.4 + R() * 0.8]); o.renderOrder = 9; LAND.add(o); return o; })();
function steamAt(t) { const p = STEAM.geometry.attributes.position; STEAM.userData.s.forEach((s, i) => { const u = (s[2] + t * 0.12 * s[3]) % 1; const z = s[0]; const x = streamX(z) + s[1] * 1.2 + u * 2.5 * Math.sin(z + t * 0.3); p.setXYZ(i, x, landH(streamX(z), z) + 0.6 + u * 6, z); }); p.needsUpdate = true; STEAM.material.uniforms.uOp.value = 0.16; }
// conifers
{ const R = mulberry(14), N = 900; const g = new THREE.ConeGeometry(1, 3.2, 7); g.translate(0, 1.6, 0); const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: '#1d3324', roughness: 1 }), N); const M = new THREE.Matrix4(); let k = 0;
  while (k < N) { const z = lerp(50, -260, R()), x = lerp(-120, 120, R()); if (Math.abs(x - streamX(z)) < 14 || Math.hypot(x - PEAK.x, z - PEAK.z) < 100) continue; const h = landH(x, z); const s = 1.2 + R() * 1.8; M.compose(V3(x, h - 0.2, z), new THREE.Quaternion(), V3(s, s * (1 + R() * 0.6), s)); m.setMatrixAt(k++, M); }
  LAND.add(m); }
const SKYMAT = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 vD; void main(){ float y = normalize(vD).y; vec3 c = mix(vec3(0.86,0.83,0.78), vec3(0.32,0.52,0.8), smoothstep(0.0, 0.45, y)); gl_FragColor = vec4(c, 1.0); }` });
const SKYDOME = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), SKYMAT); LAND.add(SKYDOME);
const LANDFOG = new THREE.Fog('#c9cdd2', 140, 700);

// ================= timeline =================
function setMode(m) { KEY.color.set(m === 'land' ? '#fff4e6' : '#ffe2c0'); KEY.intensity = m === 'land' ? 2.6 : 2.2; MICRO.visible = m === 'micro'; AMO.visible = m === 'micro'; MOL.visible = m === 'mol'; LAND.visible = m === 'land'; BG.visible = m !== 'land'; scene.fog = m === 'land' ? LANDFOG : null; BGMAT.uniforms.uMol.value = m === 'mol' ? 1 : 0; }
function amoeba(t, o = {}) { // o: lobe, split, cyst, shell, crack, hot, nucSplit, scale, pos
  AMOMAT.uniforms.uT.value = t; AMOMAT.uniforms.uLobe.value = o.lobe ?? 1; AMOMAT.uniforms.uSplit.value = o.split ?? 0;
  AMOMAT.uniforms.uTint.value.copy(COOL).lerp(HOT, o.hot ?? 1);
  AMO.position.set(...(o.pos ?? [0, 0, 0])); AMO.scale.setScalar(o.scale ?? 0.72); AMO.rotation.set(0, o.rotY ?? 0, 0);
  const sp = o.split ?? 0, ns = o.nucSplit ?? 0; const mapX = x => x * (1 + 0.25 * sp) + Math.tanh(x * 5) * 0.62 * sp;
  NUCS[1].visible = ns > 0; NUCS[0].position.set(mapX(-0.3 * ns), 0.05, 0.05); NUCS[1].position.set(mapX(0.3 * ns), 0.05, 0.05);
  NUCS[0].scale.setScalar(1 - 0.15 * ns); NUCS[1].scale.setScalar(1 - 0.15 * ns);
  NUC_GLOW.visible = (o.nucGlow ?? 0) > 0; NUC_GLOW.material.uniforms.uI.value = o.nucGlow ?? 0; NUC_GLOW.position.copy(NUCS[0].position);
  const sh = o.shell ?? 0, cr = o.crack ?? 0; SHELL.forEach((p, i) => { p.visible = sh > 0.01; p.scale.setScalar(lerp(1.25, 1, eo(sh))); p.rotation.set(0, 0, (i ? -1 : 1) * 0.9 * eo(cr)); p.position.set(0.9 * eo(cr), (i ? -1 : 1) * 0.35 * eo(cr), 0); });
  CRUST.uniforms.uOp.value = clamp(sh); }
function update(t) {
  const T = (a, b) => seg(t, a, b);
  bubblesAt(t, 1); bacsAt(t, 0); steamAt(t); WATERMAT.uniforms.uT.value = t; BGMAT.uniforms.uT.value = t;
  SHEET.material.uniforms.uT.value = t; SPARK.visible = false; STATE.nuc = null; STATE.shell = null; STATE.amo = null;
  BGMAT.uniforms.uHot.value = 1;
  const hook = (u) => { // u∈[0,…]: the opening (also replayed for the loop)
    setMode('micro'); amoeba(t, { hot: 1 });
    const k = eo(clamp(u / 1.1)); const a = 0.35 + 0.25 * u;
    look(...LV([Math.sin(a) * 6.2, 1.6, Math.cos(a) * 6.2], [Math.sin(a) * 4.7, 0.9, Math.cos(a) * 4.7], k), 0, 0, 0, 40); };
  if (t < 4.25) { hook(t); }
  else if (t < 6.45) { setMode('micro'); amoeba(t, { hot: 1 }); const k = eio(T(4.25, 6.45)); const a = 1.42 + 0.4 * k; look(Math.sin(a) * lerp(4.8, 5.8, k), lerp(0.9, 1.9, k), Math.cos(a) * lerp(4.8, 5.8, k), 0, -0.2, 0, 40); bubblesAt(t, 1.6); }
  else if (t < 9.3) { // the division
    setMode('micro'); const s = eio(T(7.0, 8.9)); amoeba(t, { hot: 1, lobe: lerp(1, 0.35, eo(T(6.45, 7.0))) * (1 - 0.2 * s), split: s, nucSplit: eo(T(6.5, 7.3)) });
    const k = T(6.45, 9.3); look(lerp(-0.6, 0.4, k), lerp(2.6, 3.2, k), lerp(5.6, 6.6, k), 0, 0, 0, 40); }
  else if (t < 14.1) { setMode('micro'); amoeba(t, { hot: 1 }); const k = T(9.3, 14.1); const a = -0.6 + 1.3 * k; const r = lerp(5.6, 5.0, k); look(Math.sin(a) * r, lerp(-0.4, 1.0, k), Math.cos(a) * r, 0, 0.1, 0, 40); }
  else if (t < 18.0) { // volcanic stream in Lassen
    setMode('land'); const k = eio(T(14.1, 18.0)); const z = lerp(30, 6, k); look(streamX(z) + 8, landH(streamX(z), z) + lerp(30, 24, k), z + 14, streamX(z - 60), landH(streamX(z - 60), z - 60) + lerp(4, 16, k), z - 60, 55); }
  else if (t < 28.6) { // thermometer section: bacilli, the nucleus, then the record
    setMode('micro'); amoeba(t, { hot: 1, nucGlow: ss(T(22.4, 22.9)) * (1 - T(25.5, 26.2)) * 1.2 }); bacsAt(t, T(18.0, 18.6) * (1 - 0.7 * T(20.6, 21.4)));
    const k = eio(T(18.0, 28.6)); const a = 2.2 + 0.9 * k; const r = lerp(6.0, 3.9, eio(T(20.6, 23.0))); look(Math.sin(a) * r + 1.0, 1.9, Math.cos(a) * r, 1.0 - 1.4 * eio(T(20.6, 23.0)), 1.25, 0, 40);
    STATE.nuc = NUCS[0].getWorldPosition(new THREE.Vector3()); }
  else if (t < 30.7) { setMode('micro'); BGMAT.uniforms.uHot.value = 1 + 0.4 * T(28.6, 30.7); amoeba(t, { hot: 1 }); const k = eio(T(28.6, 30.7)); look(lerp(-3.2, -2.0, k), lerp(2.6, 0.8, k), lerp(4.2, 2.9, k), 0, 0, 0, 40); bubblesAt(t, 2.2); }
  else if (t < 36.1) { // 70 °C: rounds up, wall forms
    setMode('micro'); BGMAT.uniforms.uHot.value = 1.4; bubblesAt(t, 2.6); const lobe = 1 - eio(T(32.7, 33.7)); amoeba(t, { hot: 1, lobe, shell: T(33.8, 35.3) });
    const k = eio(T(30.7, 36.1)); const a = -0.8 + 0.7 * k; look(Math.sin(a) * lerp(4.4, 3.8, k), lerp(1.2, 0.6, k), Math.cos(a) * lerp(4.4, 3.8, k), 0, 0, 0, 40); STATE.shell = V3(0.8, 0.8, 0.4); }
  else if (t < 40.45) { // five minutes, cooled, wakes up
    setMode('micro'); const cool = eio(T(37.9, 38.8)); BGMAT.uniforms.uHot.value = 1.4 * (1 - cool); bubblesAt(t, lerp(2.6, 0.25, cool));
    const cr = T(38.8, 39.6), out = eio(T(39.1, 40.45)); amoeba(t, { hot: 1 - cool, lobe: eo(T(39.0, 40.0)), shell: 1, crack: cr, pos: [0, 0, 0] });
    AMOMAT.uniforms.uT.value = t + out * 2; MEMB.position.set(1.2 * out, 0, 0); GRAN.position.copy(MEMB.position); NUCS.forEach(n => n.position.x += 1.2 * out);
    const k = eio(T(36.1, 40.45)); const a = 0.2 + 0.4 * k; look(Math.sin(a) * lerp(4.0, 5.4, k) + 0.5 * out, lerp(0.6, 1.4, k), Math.cos(a) * lerp(4.0, 5.4, k), 0.5 * out, 0, 0, 40); }
  else if (t < 45.35) { // charged proteins on the membrane
    setMode('mol'); const k = eio(T(40.45, 45.35)); look(lerp(-1, 1.5, k), lerp(5.5, 3.6, k), lerp(9.5, 6.8, k), lerp(0, 0.5, k), 0.6, -1.5, 42);
    PLUS.forEach((p, i) => { const on = seg(t, 41.5 + (i % 12) * 0.08, 41.9 + (i % 12) * 0.08); p.visible = on > 0; p.scale.setScalar(0.42 * eo(on) * (1 + 0.08 * Math.sin(t * 5 + p.userData.ph))); }); }
  else if (t < 48.0) { // DNA repair
    setMode('mol'); const k = eio(T(45.35, 48.0)); DNA.rotation.y = t * 0.4; look(lerp(-2.5, 1.0, k), 4.5 + lerp(1.5, 0.2, k), 30 + lerp(9, 6.5, k), 0, 4.5, 30, 40);
    const fill = eo(T(46.6, 47.3)); GAP.forEach((g, i) => { RUNGS[g].scale.setScalar(Math.max(0.001, seg(fill, i * 0.18, i * 0.18 + 0.4))); }); sparkAt(46.6, t); }
  else if (t < 51.4) { setMode('land'); const k = eio(T(48.0, 51.4)); const z = lerp(-40, -70, k); look(streamX(z) - 8, landH(streamX(z), z) + 26, z + 10, streamX(z - 50), landH(streamX(z - 50), z - 50) + 8, z - 50, 50); }
  else if (t < 55.15) { setMode('micro'); amoeba(t, { hot: 1 }); const k = T(51.4, 55.15); const a = 3.4 + 0.5 * k; look(Math.sin(a) * 6.5, 1.8, Math.cos(a) * 6.5, 0, 0.6, 0, 40); }
  else { // M: back to the opening frame for the loop
    setMode('micro'); amoeba(t, { hot: 1 }); const k = eio(T(55.15, 60.3)); const a0 = 3.9, a1 = 0.35 + TAU;
    const a = lerp(a0, a1, k); const r = lerp(6.5, 6.2, k); look(Math.sin(a) * r, lerp(1.8, 1.6, k), Math.cos(a) * r, 0, lerp(0.6, 0, k), 0, 40); }
  if (t >= 60.3) hook(t - 60.3 - 0.0001 + 0);
  if (!(t >= 36.1 && t < 40.45)) { MEMB.position.set(0, 0, 0); GRAN.position.set(0, 0, 0); }
  STATE.amo = AMO.getWorldPosition(new THREE.Vector3());
}
