// ================= «Homo erectus vivió en la selva» =================
import { ParametricGeometry } from 'three/addons/geometries/ParametricGeometry.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 40) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const lookV = (p, q, fov) => look(p.x, p.y, p.z, q.x, q.y, q.z, fov);
const TL = new THREE.TextureLoader();
const [T_DAY, T_SPEC, T_NORM] = await Promise.all(['tex/earth_atmos_2048.jpg', 'tex/earth_specular_2048.jpg', 'tex/earth_normal_2048.jpg'].map(u => TL.loadAsync(u)));
T_DAY.colorSpace = THREE.SRGBColorSpace; for (const t of [T_DAY, T_SPEC, T_NORM]) t.anisotropy = 8;
const STATE = {};
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const colorize = (geo, fn) => { const p = geo.attributes.position, n = geo.attributes.normal; const c = new Float32Array(p.count * 3); const v = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); nn.fromBufferAttribute(n, i); c.set(fn(v, nn, i), i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k)));
const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };   // linear

// ===================================================================================
// 1) KARST: limestone towers in rainforest mist (Guangxi)
// ===================================================================================
const KARST = new THREE.Group(); scene.add(KARST);
const SKYDOME = new THREE.Mesh(new THREE.SphereGeometry(1800, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: V3(-0.55, 0.16, -0.82).normalize() }, uTop: { value: new THREE.Color('#5e7f97') }, uHor: { value: new THREE.Color('#d9dccf') }, uSunC: { value: new THREE.Color('#ffd9a0') } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `uniform vec3 uSun, uTop, uHor, uSunC; varying vec3 vD; void main(){ float h = clamp(vD.y, 0., 1.); vec3 c = mix(uHor, uTop, pow(h, 0.55)); float s = max(dot(vD, uSun), 0.); c += uSunC*(pow(s, 8.)*0.45 + pow(s, 200.)*3.0); c = mix(c, uHor*1.02, smoothstep(0.08, -0.05, vD.y)); gl_FragColor = vec4(c, 1.); }` }));
KARST.add(SKYDOME);
const KSUN = new THREE.DirectionalLight('#ffe6c0', 3.2); KSUN.position.set(-60, 55, 50); KARST.add(KSUN);
const KHEMI = new THREE.HemisphereLight('#c4d8cc', '#2c3a1c', 1.0); KARST.add(KHEMI);
const KRIM = new THREE.DirectionalLight('#9fc0d8', 0.8); KRIM.position.set(40, 20, 60); KARST.add(KRIM);
const KPTS = [[40, 24, 160], [23, 16, 108], [9, 11.5, 62], [3.5, 8, 22], [0.8, 5.6, -12], [0, 4.6, -30.6]];
const CX = z => { if (z <= -30.6) return 0; for (let i = KPTS.length - 1; i > 0; i--) { const a = KPTS[i], b = KPTS[i - 1]; if (z >= a[2] && z <= b[2]) return lerp(a[0], b[0], (z - a[2]) / (b[2] - a[2])); } return 40 + (z - 160) * 0.35; };
const CMASK = (x, z) => ss(seg(z, -36, -18)) * Math.exp(-(((x - CX(z)) / 7) ** 2));
const C_LEAF = [hex('#2c6a18'), hex('#3f8022'), hex('#205216'), hex('#5a8f26')], C_ROCK = hex('#8d8a7e'), C_ROCKD = hex('#4a4a42');
function tower(R, Hh, seed, mouth = false) {
  const pts = []; const N = 36; for (let i = 0; i <= N; i++) { const v = i / N; const r = R * Math.pow(Math.max(0, 1 - Math.pow(v, 2.6)), 0.55) * (1 + 0.12 * (1 - v)); pts.push(new THREE.Vector2(Math.max(r, 0.001), v * Hh)); }
  const g = new THREE.LatheGeometry(pts, 48); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.z, v.x); const n1 = jfbm(Math.cos(a) * 1.6 + seed, v.y / Hh * 3.2, Math.sin(a) * 1.6, 4), n2 = vnoise(Math.cos(a) * 6 + seed, v.y * 0.6, Math.sin(a) * 6);
    let k = 1 + 0.32 * n1 + 0.06 * n2; if (mouth) { const front = Math.max(0, Math.sin(a)) ; k = lerp(k, 1, ss(front * 2.2) * (1 - ss(seg(v.y, 6, 11)))); }
    v.x *= k; v.z *= k; v.y += (v.y > Hh * 0.6 ? n1 * R * 0.25 : 0); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals();
  colorize(g, (q, n) => { const leaf = C_LEAF[Math.floor((vnoise(q.x * .3, q.y * .3, q.z * .3 + seed) * .5 + .5) * 3.99)]; const cliff = clamp(1 - n.y * 2.2 + 0.9 * vnoise(q.x * .5 + seed, q.y * .15, q.z * .5) - 0.25);
    const streak = 0.5 + 0.5 * vnoise(q.x * 2 + seed, q.y * 0.12, q.z * 2); const rock = mixc(C_ROCK, C_ROCKD, streak);
    const sh = 0.75 + 0.35 * vnoise(q.x * 1.5, q.y * 1.5, q.z * 1.5); return mixc(leaf.map(x => x * sh), rock, clamp(cliff * 1.4 - 0.35)); });
  return g; }
let T0M; const KMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92, metalness: 0 });
const TOWERS = []; { const R = mulberry(21);
  const T0 = new THREE.Mesh(tower(12, 34, 3.3, true), KMAT); T0.position.set(0, -0.5, -43); KARST.add(T0); T0M = T0; TOWERS.push([0, -43, 13]);
  let tries = 0; while (TOWERS.length < 46 && tries < 3000) { tries++; const x = (R() * 2 - 1) * 170, z = -260 + R() * 330; const r = 6 + R() * 10;
    if (Math.abs(x - CX(z)) < r + 11 && z > -60 && z < 200) continue; if (TOWERS.some(([a, b, c]) => Math.hypot(a - x, b - z) < c + r + 3)) continue;
    const h = r * (2.1 + R() * 1.6) * (z < -120 ? 1.3 : 1); const m = new THREE.Mesh(tower(r, h, R() * 50), KMAT); m.position.set(x, -0.5, z); m.rotation.y = R() * TAU; KARST.add(m); TOWERS.push([x, z, r * 1.1]); } }
// cave mouth on T0 (faces +z), dark interior with a rock lip
const MOUTH = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.ShaderMaterial({ fog: false, uniforms: {}, vertexShader: `varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `varying vec2 vU; void main(){ float r = length(vU) + 0.12*snoise(vec3(vU*3.,1.)); vec3 c = mix(vec3(0.0), vec3(0.09,0.08,0.06), smoothstep(0.55, 1.0, r)); gl_FragColor = vec4(c, 1.); }` }));
T0M.updateMatrixWorld(true); const MZ = (() => { const rc = new THREE.Raycaster(V3(0, 4.6, 0), V3(0, 0, -1)); const h = rc.intersectObject(T0M); return h.length ? h[0].point.z : -30; })();
MOUTH.scale.set(4.2, 5.8, 1); MOUTH.position.set(0, 4.6, MZ + 0.9); MOUTH.rotation.x = -0.12; KARST.add(MOUTH);
{ const lip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.16, 12, 48), KMAT); const g = lip.geometry; colorize(g, () => C_ROCKD.map(x => x * 1.2)); lip.scale.set(4.3, 5.9, 3); lip.position.set(0, 4.6, MZ + 0.8); lip.rotation.x = -0.12; KARST.add(lip);
  // hanging roots/vines over the mouth
  const vm = new THREE.MeshStandardMaterial({ color: '#2b4a1c', roughness: 0.9 }); const R = mulberry(8);
  for (let i = 0; i < 26; i++) { const x = (R() * 2 - 1) * 4.6, y0 = 10.2 + R() * 1.5, L = 1.5 + R() * 3.5; const c = new THREE.CatmullRomCurve3([V3(x, y0, MZ + 1.0), V3(x + 0.2 * (R() - .5), y0 - L * .5, MZ + 1.2 + R() * .3), V3(x + 0.3 * (R() - .5), y0 - L, MZ + 1.3)]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.035 + R() * 0.04, 5), vm); KARST.add(m); } }
// rainforest floor + canopy blobs
{ const g = new THREE.PlaneGeometry(900, 900, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, jfbm(x * .02, 0, z * .02) * 3 - 3.5 * CMASK(x, z)); } g.computeVertexNormals();
  colorize(g, q => mixc(hex('#1f3a14'), hex('#335a1e'), vnoise(q.x * .05, 0, q.z * .05) * .5 + .5)); KARST.add(new THREE.Mesh(g, KMAT)); }
const CANOPY_GEO = (() => { const g = new THREE.SphereGeometry(1, 30, 20); const p = g.attributes.position; const v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = 1 + 0.22 * vnoise(v.x * 1.8, v.y * 1.8, v.z * 1.8) + 0.07 * vnoise(v.x * 4, v.y * 4, v.z * 4); v.multiplyScalar(k); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return g; })();
const CANOPY_MAT = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
function canopyField(n, seed, place) { const R = mulberry(seed); const im = new THREE.InstancedMesh(CANOPY_GEO, CANOPY_MAT, n); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), pp = new THREE.Vector3(), c = new THREE.Color();
  let k = 0, guard = 0; while (k < n && guard < n * 20) { guard++; const r = place(R); if (!r) continue; pp.set(...r.p); q.setFromEuler(new THREE.Euler(R() * .5, R() * TAU, R() * .5)); s.set(r.s, r.s * (0.6 + R() * .3), r.s); m.compose(pp, q, s); im.setMatrixAt(k, m);
    const base = C_LEAF[Math.floor(R() * 3.99)]; const b = 0.7 + R() * 0.6; c.setRGB(base[0] * b, base[1] * b * (0.95 + R() * .15), base[2] * b); im.setColorAt(k, c); k++; }
  im.count = k; im.instanceMatrix.needsUpdate = true; return im; }
KARST.add(canopyField(9000, 4, R => { const far = R() < 0.3; const x = (R() * 2 - 1) * (far ? 260 : 90), z = far ? -300 + R() * 440 : -160 + R() * 260; if (TOWERS.some(([a, b, r]) => Math.hypot(a - x, b - z) < r * 0.8)) return null; const cm = CMASK(x, z); if (cm > 0.45) return null; const s = (far ? 2.2 : 1.3) + R() * 2.0; return { p: [x, jfbm(x * .02, 0, z * .02) * 3 - 3.5 * cm + s * .35, z], s }; }));
{ const g = new THREE.PlaneGeometry(9, 260, 4, 200); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + 98; const zz = Math.max(z, -24); p.setXYZ(i, p.getX(i) * (zz < -18 ? 0.5 : 1) + CX(zz), -1.1, zz); } g.computeVertexNormals(); KARST.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#4f6f68', roughness: 0.08, metalness: 0.35, envMap: ENV, envMapIntensity: 1.0 }))); }
// mist layers
const PUFF = canvasTex(256, 256, (x, w, h) => { const id = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = i / w * 2 - 1, v = j / h * 2 - 1; const r = Math.hypot(u, v); const n = jfbm(u * 2.5, v * 2.5, 3) * .5 + .5; const a = clamp((1 - r) * 1.6) * (0.4 + 0.8 * n); const o = (j * w + i) * 4; id.data[o] = id.data[o + 1] = id.data[o + 2] = 255; id.data[o + 3] = clamp(a) * 255; } x.putImageData(id, 0, 0); }, false);
const MISTS = []; { const R = mulberry(15); for (let i = 0; i < 140; i++) { const z = -200 + R() * 330; const side = R() < .5 ? -1 : 1; const x = CX(z) + side * (18 + R() * 100); const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: PUFF, color: '#e8eeea', transparent: true, opacity: 0.12 + R() * 0.16, depthWrite: false, fog: true })); const s = 25 + R() * 45; sp.scale.set(s, s * 0.35, 1); sp.position.set(x, 2 + R() * 10, z); KARST.add(sp); MISTS.push(sp); } }
const KBIRDS = pointCloud(40, i => { const R = mulberry(100 + i); return { p: [(R() * 2 - 1) * 60, 18 + R() * 14, -60 - R() * 80], c: [0.05, 0.05, 0.05], s: 0.6 + R() * .4 }; }, 0.5, 1, false); KARST.add(KBIRDS);
KPTS[5][2] = MZ + 1.5; KPTS[4][2] = MZ + 18; const KCURVE = new THREE.CatmullRomCurve3(KPTS.map(a => V3(...a)), false, 'centripetal');
const KS0 = 2 / 5;

// ===================================================================================
// 2) TEETH: Homo erectus premolar + orangutan molar (procedural)
// ===================================================================================
function toothGeo(o) {   // parametric: v 0..1 = root apex → cervical line → crown wall → occlusal centre
  const S = 96, T = 110; const hOcc = (x, z) => { let h = 0; for (const c of o.cusps) h += c[2] * Math.exp(-(((x / o.w - c[0]) ** 2) + ((z / o.d - c[1]) ** 2)) / c[3]); h -= o.fis * Math.exp(-((z / o.d) ** 2) / 0.012) * Math.exp(-((x / o.w) ** 2) / 0.5); h += o.wr * (vnoise(x * 18 + o.seed, z * 18, 1) * .6 + vnoise(x * 40, z * 40, o.seed) * .3); return h; };
  const se = (a, n) => [Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 2 / n), Math.sign(Math.sin(a)) * Math.pow(Math.abs(Math.sin(a)), 2 / n)];
  const fn = (u, v, tg) => { const a = u * TAU; const [ca, sa] = se(a, o.n);
    if (v < 0.55) { const s = v / 0.55; const tt = 1 - s; let rr = Math.sqrt(Math.max(0, 1 - Math.pow(tt, 2.6))) * (0.8 + 0.2 * s); let gx = 1; if (o.roots === 2) gx = 1 - 0.38 * Math.exp(-(Math.cos(a) ** 2) / 0.04) * s ** 0.5 * (1 - s) * 2.2;
      const x = ca * o.w * 0.66 * rr * (o.roots === 2 ? 1.15 : 1), z = sa * o.d * 0.82 * rr * gx; tg.set(x + o.curve * (1 - s) ** 2, -o.root * (1 - s), z); return; }
    if (v < 0.86) { const c = (v - 0.55) / 0.31; const wf = 0.66 + 0.36 * Math.sin(Math.min(c / 0.42, 1) * Math.PI / 2) - 0.1 * Math.max(0, (c - 0.42) / 0.58) ** 2; const df = 0.82 + 0.2 * Math.sin(Math.min(c / 0.42, 1) * Math.PI / 2) - 0.08 * Math.max(0, (c - 0.42) / 0.58) ** 2;
      const k = c < 0.08 ? lerp(1, 0, 0) : 1; const x = ca * o.w * wf, z = sa * o.d * df; const cerv = 0.03 * Math.cos(a * 2) * (1 - c); tg.set(x, c * o.h + cerv + c ** 3 * hOcc(x, z), z); return; }
    const q = (v - 0.86) / 0.14; const r = 0.92 * (1 - q); const x = ca * o.w * r, z = sa * o.d * 0.9 * (1 - q) * 1.0; tg.set(x, o.h + hOcc(x, z), z); };
  const g = new ParametricGeometry(fn, S, T); { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const a = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = a; } } const p = g.attributes.position; const en = new Float32Array(p.count); for (let i = 0; i <= T; i++) for (let j = 0; j <= S; j++) en[i * (S + 1) + j] = ss(seg(i / T, 0.545, 0.575));
  g.computeVertexNormals(); const nn = g.attributes.normal; for (let i = 0; i <= T; i++) { const a = i * (S + 1), b = a + S; const n = new THREE.Vector3().fromBufferAttribute(nn, a).add(new THREE.Vector3().fromBufferAttribute(nn, b)).normalize(); nn.setXYZ(a, n.x, n.y, n.z); nn.setXYZ(b, n.x, n.y, n.z); }
  g.setAttribute('aEn', new THREE.BufferAttribute(en, 1));
  colorize(g, (q, n, i) => { const e = en[i]; const st = vnoise(q.x * 9 + o.seed, q.y * 9, q.z * 9) * .5 + .5, st2 = vnoise(q.x * 30, q.y * 30 + o.seed, q.z * 30) * .5 + .5, crack = Math.pow(Math.abs(vnoise(q.x * 6, q.y * 22, q.z * 6 + o.seed)), 0.25);
    const enamel = mixc(hex('#7a6247'), hex('#c4a77c'), st * .9).map(x => x * (0.8 + .3 * st2) * (0.75 + 0.25 * crack)); const root = mixc(hex('#3e2a1a'), hex('#7a5a3a'), st).map(x => x * (0.7 + .45 * st2));
    const occ = clamp((q.y - o.h * 0.9) * 4); return mixc(root, mixc(enamel, enamel.map(x => x * 0.7), occ * (1 - st2) * 0.6), e); });
  return g; }
const PRE_O = { w: 0.46, d: 0.58, h: 0.5, root: 1.1, roots: 1, curve: 0.1, wr: 0.012, fis: 0.07, n: 2.6, seed: 3, cusps: [[0, 0.42, 0.26, 0.16], [0, -0.45, 0.17, 0.13], [0.62, 0.05, 0.05, 0.04], [-0.62, 0.05, 0.05, 0.04]] };
const MOL_O = { w: 0.68, d: 0.62, h: 0.45, root: 0.9, roots: 2, curve: 0.04, wr: 0.045, fis: 0.06, n: 3.2, seed: 9, cusps: [[0.45, 0.42, 0.2, 0.1], [-0.45, 0.42, 0.18, 0.1], [0.45, -0.42, 0.17, 0.1], [-0.45, -0.42, 0.15, 0.1]] };
const PRE_GEO = toothGeo(PRE_O), MOL_GEO = toothGeo(MOL_O);
const TOOTH_MAT = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.45, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.35, envMap: ENV, envMapIntensity: 0.25 });
// X-ray: fresnel enamel shell + glowing dentine core + isotope dots
function xrayMat(col, strength = 1) { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(col) }, uI: { value: strength }, uT: { value: 0 } },
  vertexShader: `attribute float aEn; varying float vE; varying vec3 vN, vV, vP; void main(){ vE = aEn; vP = position; vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uC; uniform float uI, uT; varying float vE; varying vec3 vN, vV, vP; void main(){ float f = 1.0 - abs(dot(normalize(vN), vV)); float a = pow(f, 2.2)*(0.55 + 0.9*vE) + 0.05; float scan = 0.5 + 0.5*sin(vP.y*40.0 - uT*6.0); a *= 0.85 + 0.15*scan; gl_FragColor = vec4(uC*a*uI, 1.0); }` }); }

// ===================================================================================
// 3) CAVE interior (Baxian / Naxian-like): ochre limestone, red sediment, light shaft from the mouth
// ===================================================================================
const CAVE = new THREE.Group(); CAVE.position.set(1000, 0, 0); scene.add(CAVE);
const CEIL = (x, z) => 3.2 + 9.5 * Math.sqrt(Math.max(0, 1 - (x / 34) ** 2 - (z / 24) ** 2));
{ const g = new THREE.SphereGeometry(1, 128, 72); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = jfbm(v.x * 3, v.y * 3, v.z * 3, 5); const k = 1 + 0.12 * n; let x = v.x * 34 * k, z = v.z * 24 * k, y = 3.2 + v.y * 9.5 * (1 + 0.2 * n); if (y < 0.2) y = -0.6; p.setXYZ(i, x, y, z); }
  g.computeVertexNormals();
  colorize(g, q => { const a = vnoise(q.x * .2, q.y * .9, q.z * .2) * .5 + .5, b = vnoise(q.x * 1.3, q.y * 1.3, q.z * 1.3) * .5 + .5; const c = mixc(hex('#6b5440'), hex('#b39470'), a); const flow = clamp((vnoise(q.x * .6, q.y * .1, q.z * .6) - .2) * 2); return mixc(c, hex('#d8c9a8'), flow * .5).map(x => x * (0.7 + .45 * b)); });
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0, side: THREE.BackSide })); CAVE.add(m); }
const FLOOR_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
{ const g = new THREE.PlaneGeometry(70, 50, 220, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const fl = ss(seg(Math.hypot(x, z), 1.5, 4)); p.setY(i, (0.25 * jfbm(x * .3, 0, z * .3) + 0.12) * fl + 0.012 * vnoise(x * 12, 0, z * 12) - 0.02); } g.computeVertexNormals();
  colorize(g, q => { const a = vnoise(q.x * .5, 0, q.z * .5) * .5 + .5, b = vnoise(q.x * 8, 0, q.z * 8) * .5 + .5; return mixc(hex('#5c2f1a'), hex('#9a5f38'), a).map(x => x * (0.7 + .5 * b)); });
  CAVE.add(new THREE.Mesh(g, FLOOR_MAT)); }
// pebbles + bone fragments on the floor
{ const R = mulberry(31); const pg = new THREE.IcosahedronGeometry(1, 1); const im = new THREE.InstancedMesh(pg, new THREE.MeshStandardMaterial({ roughness: .8 }), 1400); const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < 1400; i++) { const near = i < 700; let x = near ? (R() * 2 - 1) * 1.2 : (R() * 2 - 1) * 26, z = near ? (R() * 2 - 1) * 1.2 : (R() * 2 - 1) * 18; if (!near && (Math.hypot(x, z) < 4 || Math.hypot(x - 6, z - 5) < 3 || Math.hypot(x + 7, z - 6) < 4 || (x > -6 && x < 3 && z < -1 && z > -18))) { x += 30; } const s = near ? 0.002 + R() * 0.008 : 0.05 + R() * 0.35;
    m.compose(V3(x, 0.02 + s * .3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V3(s * (1 + R()), s * .6, s)); im.setMatrixAt(i, m); const k = .5 + R() * .6; c.setRGB(0.32 * k, 0.22 * k, 0.15 * k); if (R() < .15) c.setRGB(.55 * k, .48 * k, .36 * k); im.setColorAt(i, c); }
  CAVE.add(im); }
// stalactites / stalagmites
{ const R = mulberry(41); const sm = new THREE.MeshStandardMaterial({ color: '#a8916f', roughness: 0.4 }); const cg = new THREE.ConeGeometry(1, 1, 10, 4); const im = new THREE.InstancedMesh(cg, sm, 160); const m = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < 120; i++) { const a = R() * TAU, rr = Math.sqrt(R()) * 0.85; const x = Math.cos(a) * rr * 34, z = Math.sin(a) * rr * 24; const y = CEIL(x, z); const L = 0.6 + R() * 3.2 * (1 - rr * .5), r = 0.12 + R() * .35;
    m.compose(V3(x, y - L / 2 + 0.3, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)), V3(r, L, r)); im.setMatrixAt(k++, m); }
  for (let i = 0; i < 40; i++) { const a = R() * TAU, rr = 0.55 + R() * 0.35; const x = Math.cos(a) * rr * 30, z = Math.sin(a) * rr * 21; const L = 0.4 + R() * 2.2, r = 0.25 + R() * .5; m.compose(V3(x, L / 2, z), new THREE.Quaternion(), V3(r, L, r)); im.setMatrixAt(k++, m); }
  im.count = k; CAVE.add(im); }
// opening: bright jungle light at the far end (-z), volumetric shaft + dust
const OPEN = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.6, 2.0) })); OPEN.scale.set(5.5, 4.2, 1); OPEN.position.set(-4, 5.2, -22.6); OPEN.rotation.y = 0.12; CAVE.add(OPEN);
const SHAFT_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uI: { value: 1 } },
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition-w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform float uT, uI; varying vec3 vP, vN, vV; void main(){ float along = clamp(0.5 - vP.y, 0., 1.); float edge = pow(abs(dot(normalize(vN), vV)), 1.6); float n = 0.65 + 0.35*snoise(vec3(vP.x*3., vP.y*2. - uT*0.15, vP.z*3.));
    float a = edge*(1.0 - along*0.75)*n*0.13*uI; gl_FragColor = vec4(vec3(1.0,0.92,0.72)*a, 1.0); }` });
const SHAFT = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 4.2, 1, 40, 1, true), SHAFT_MAT); { const a = V3(-4, 5.2, -22.3), b = V3(-2, 0, -9); const mid = a.clone().add(b).multiplyScalar(.5); SHAFT.position.copy(mid); SHAFT.scale.set(1, a.distanceTo(b), 1); SHAFT.quaternion.setFromUnitVectors(V3(0, -1, 0), b.clone().sub(a).normalize()); CAVE.add(SHAFT); }
const DUST = pointCloud(2600, i => { const R = mulberry(500 + i); const u = R(); const a = V3(-4, 5.2, -22.3), b = V3(-2, 0, -9); const p = a.clone().lerp(b, u); const r = lerp(3, 4, u) * Math.sqrt(R()); const ang = R() * TAU; return { p: [p.x + Math.cos(ang) * r, p.y + Math.sin(ang) * r * .5 + 0.5, p.z + Math.sin(ang) * r * .5], c: [1.0, 0.85, 0.6].map(x => x * (0.25 + R() * .6)), s: 0.3 + R() * .8 }; }, 0.05, 0.9); DUST.material.uniforms.uDrift.value = 0.25; CAVE.add(DUST);
const CSPOT = new THREE.SpotLight('#ffe2b0', 260, 60, 0.5, 0.6, 1.6); CSPOT.position.set(-4, 5.5, -21.5); CSPOT.target.position.set(0.3, 0, 0.4); CAVE.add(CSPOT, CSPOT.target);
const CFILL = new THREE.HemisphereLight('#8aa0a8', '#3a2414', 0.35); CAVE.add(CFILL);
const CBOUNCE = new THREE.PointLight('#ff9e5a', 6, 14, 2); CBOUNCE.position.set(1.5, 1.2, 2); CAVE.add(CBOUNCE);
// the eight teeth on the sediment (premolars; a few slightly varied)
const TEETH = []; { const R = mulberry(77); const spots = [[-0.42, 0.05], [-0.18, -0.22], [0.08, 0.1], [0.3, -0.12], [0.5, 0.2], [-0.05, 0.38], [0.24, 0.42], [-0.32, 0.32]];
  spots.forEach(([x, z], i) => { const m = new THREE.Mesh(i % 3 === 2 ? MOL_GEO : PRE_GEO, TOOTH_MAT); const s = (i % 3 === 2 ? 0.075 : 0.085) * (0.92 + R() * .16); m.scale.setScalar(s); m.position.set(x, 0.0 + s * 0.42, z); m.rotation.set(Math.PI / 2 * (0.75 + R() * .3), R() * TAU, R() * .6 - .3); CAVE.add(m); TEETH.push(m); }); }
// hero tooth on a small limestone ledge (for the macro orbit), and the dating sample block
const HERO = new THREE.Group(); HERO.position.set(6, 0, 5); CAVE.add(HERO);
{ const g = new THREE.CylinderGeometry(0.55, 0.7, 0.5, 40, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = jfbm(x * 3, y * 3, z * 3); p.setXYZ(i, x * (1 + .15 * n), y + (y > .2 ? n * .04 : 0), z * (1 + .15 * n)); } g.computeVertexNormals(); colorize(g, q => hex('#8a7356').map(x => x * (0.7 + .5 * (vnoise(q.x * 9, q.y * 9, q.z * 9) * .5 + .5))));
  const ledge = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7 })); ledge.position.y = 0.25; HERO.add(ledge); }
const HTOOTH = new THREE.Mesh(PRE_GEO, TOOTH_MAT); HTOOTH.scale.setScalar(0.16); HTOOTH.position.set(0, 0.5 + 0.16 * 1.45 + 0.02, 0); HERO.add(HTOOTH);
const HSPOT = new THREE.SpotLight('#fff0d8', 22, 8, 0.35, 0.5, 1.5); HSPOT.position.set(-1.5, 2.6, 1.6); HSPOT.target = HTOOTH; HERO.add(HSPOT);
const HRIM = new THREE.PointLight('#9cc8ff', 3, 5, 2); HRIM.position.set(1.2, 1.4, -1.2); HERO.add(HRIM);
// dating: a sediment sample block (red clay / sand / flowstone cap) with a tooth showing on its face; 5 scanner sweeps
const SAMPLE = new THREE.Group(); SAMPLE.position.set(-7, 0, 6); CAVE.add(SAMPLE);
const STRATA = canvasTex(512, 512, (x, w, h) => { const L = [['#e8dcc4', .14], ['#cdbb98', .05], ['#8e4a2a', .18], ['#b5773f', .12], ['#6e3a22', .2], ['#c59a5e', .1], ['#5a2e1c', .21]]; let y = 0;
  for (const [c, f] of L) { x.fillStyle = c; x.fillRect(0, y, w, f * h + 1); y += f * h; }
  for (let i = 0; i < 9000; i++) { const a = Math.random(); x.fillStyle = `rgba(${a < .5 ? '255,240,220' : '40,20,10'},${Math.random() * .16})`; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 2); }
  x.strokeStyle = 'rgba(40,20,10,.25)'; for (let i = 0; i < 7; i++) { x.beginPath(); let yy = h * (0.14 + i * 0.12); x.moveTo(0, yy); for (let xx = 0; xx <= w; xx += 16) x.lineTo(xx, yy + Math.sin(xx * .05 + i) * 3); x.stroke(); } });
const BLOCK = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.6, 0.5, 30, 20, 20), new THREE.MeshStandardMaterial({ map: STRATA, roughness: .85 })); { const g = BLOCK.geometry, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = vnoise(x * 9, y * 9, z * 9) * 0.012; p.setXYZ(i, x + n, y + (y > .29 ? vnoise(x * 4, 0, z * 4) * .03 : n), z + n); } g.computeVertexNormals(); }
BLOCK.position.y = 0.3 + 0.62; SAMPLE.add(BLOCK);
{ const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.62, 30), new THREE.MeshStandardMaterial({ color: '#6f5c46', roughness: .8 })); stand.position.y = 0.31; SAMPLE.add(stand); }
const STOOTH = new THREE.Mesh(PRE_GEO, TOOTH_MAT); STOOTH.scale.setScalar(0.07); STOOTH.position.set(0.08, 0.92 - 0.03, 0.235); STOOTH.rotation.set(0.25, 0.4, 1.35); SAMPLE.add(STOOTH);
const SCAN_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color('#62e6ff') }, uA: { value: 0 } },
  vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 uC; uniform float uA; varying vec2 vU; void main(){ float e = smoothstep(0.0, 0.08, vU.x)*smoothstep(1.0, 0.92, vU.x)*smoothstep(0.0, 0.08, vU.y)*smoothstep(1.0, 0.92, vU.y); float grid = step(0.94, fract(vU.x*14.))+step(0.94, fract(vU.y*10.)); gl_FragColor = vec4(uC*(0.18 + 0.5*grid)*e*uA, 1.); }` });
const SCAN = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.85), SCAN_MAT); SCAN.rotation.y = Math.PI / 2; SAMPLE.add(SCAN);
const SAMPLE_L = new THREE.SpotLight('#fff1dc', 30, 8, 0.45, 0.5, 1.5); SAMPLE_L.position.set(-1.6, 2.6, 2.4); SAMPLE_L.target = BLOCK; SAMPLE.add(SAMPLE_L);

// ===================================================================================
// 4) LAB: X-ray comparison (erectus premolar vs orangutan molar) + strontium
// ===================================================================================
const LAB = new THREE.Group(); LAB.position.set(0, 0, -1000); scene.add(LAB);
{ const grid = new THREE.GridHelper(40, 80, '#1d4b5c', '#0e2630'); grid.position.y = -1.6; LAB.add(grid);
  const bg = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 vD; void main(){ vec3 c = mix(vec3(0.004,0.012,0.02), vec3(0.02,0.06,0.08), smoothstep(-0.2, 0.6, vD.y)); gl_FragColor = vec4(c,1.); }` })); LAB.add(bg); }
function xrayTooth(geo, col) { const g = new THREE.Group(); const shell = new THREE.Mesh(geo, xrayMat(col, 1.2)); g.add(shell); const core = new THREE.Mesh(geo, xrayMat('#ff9a4a', 0.55)); core.scale.set(0.74, 0.86, 0.74); core.position.y = -0.06; g.add(core); return { g, shell, core }; }
const XPRE = xrayTooth(PRE_GEO, '#5fe0ff'); XPRE.g.position.set(-0.95, 0, 0); XPRE.g.scale.setScalar(0.9); LAB.add(XPRE.g);
const XMOL = xrayTooth(MOL_GEO, '#5fe0ff'); XMOL.g.position.set(0.95, 0.05, 0); XMOL.g.scale.setScalar(0.85); LAB.add(XMOL.g);
// isotope dots living inside the enamel of each tooth (green = forest signal); Sr dots (magenta) for the second half
function isoDots(n, geo, scale, seed, col) { const R = mulberry(seed); const p = geo.attributes.position, en = geo.attributes.aEn; const pts = [];
  while (pts.length < n) { const i = Math.floor(R() * p.count); if (en.getX(i) < 0.9) continue; pts.push([p.getX(i) * .93 * scale, p.getY(i) * .93 * scale, p.getZ(i) * .93 * scale]); }
  return pointCloud(n, i => ({ p: pts[i], c: col.map(x => x * (0.6 + R() * .6)), s: 0.5 + R() })); }
const ISO_A = isoDots(420, PRE_GEO, 1, 5, [0.35, 1.3, 0.45]); XPRE.g.add(ISO_A);
const ISO_B = isoDots(480, MOL_GEO, 1, 6, [0.35, 1.3, 0.45]); XMOL.g.add(ISO_B);
const SR = isoDots(380, PRE_GEO, 1, 7, [1.5, 0.35, 1.2]); XPRE.g.add(SR); for (const o of [ISO_A, ISO_B, SR]) o.material.uniforms.uSize.value = 0.035;

// ===================================================================================
// 5) FOREST interior: buttressed trunks, ferns, lianas, shafts of light, mist (and fireflies at dusk)
// ===================================================================================
const FOREST = new THREE.Group(); FOREST.position.set(-1000, 0, 0); scene.add(FOREST);
const FSKY = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ color: '#9fb79a', side: THREE.BackSide, fog: false })); FOREST.add(FSKY);
const FSUN = new THREE.DirectionalLight('#fff0c8', 2.2); FSUN.position.set(-20, 60, -30); FOREST.add(FSUN);
const FHEMI = new THREE.HemisphereLight('#a9c99a', '#20180c', 0.9); FOREST.add(FHEMI);
{ const g = new THREE.PlaneGeometry(240, 240, 140, 140); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.6 * jfbm(p.getX(i) * .08, 0, p.getZ(i) * .08)); g.computeVertexNormals();
  colorize(g, q => { const a = vnoise(q.x * 1.1, 0, q.z * 1.1) * .5 + .5, b = vnoise(q.x * 6, 0, q.z * 6) * .5 + .5; return mixc(hex('#2a1d10'), hex('#5a4020'), a).map((x, j) => x * (0.6 + .6 * b) * (j === 1 ? 1.08 : 1)); });
  FOREST.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }))); }
const BARK = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9 }); const TRUNKS = [];
{ const R = mulberry(61); for (let i = 0; i < 70; i++) { const x = (R() * 2 - 1) * 60, z = -80 + R() * 95; if (Math.abs(x) < 2.2 && z > -30) continue; const r = 0.25 + R() * R() * 1.3, h = 28 + R() * 14;
    const g = new THREE.CylinderGeometry(r * .65, r, h, 18, 24); const p = g.attributes.position; for (let k = 0; k < p.count; k++) { const X = p.getX(k), Y = p.getY(k), Z = p.getZ(k); const a = Math.atan2(Z, X); const n = vnoise(Math.cos(a) * 3 + i, Y * .4, Math.sin(a) * 3); const base = Math.exp(-(Y + h / 2) / 1.6) * (r > .7 ? 1.4 : .5) * Math.pow(Math.abs(Math.sin(a * 2.5 + i)), 6); const s = 1 + .12 * n + base; p.setXYZ(k, X * s + Math.sin(Y * .08 + i) * .3, Y, Z * s); }
    g.computeVertexNormals(); g.translate(0, h / 2, 0); colorize(g, q => { const a = vnoise(q.x * 3 + i, q.y * 1.2, q.z * 3) * .5 + .5; const moss = clamp(vnoise(q.x * .8 + i, q.y * .3, q.z * .8) * 1.5 - 0.1); return mixc(mixc(hex('#3a2c1e'), hex('#6e5c44'), a), hex('#3d5a22'), moss * .7); });
    const m = new THREE.Mesh(g, BARK); m.position.set(x, -0.3, z); FOREST.add(m); TRUNKS.push([x, z, r]); } }
FOREST.add(canopyField(2200, 9, R => { const x = (R() * 2 - 1) * 70, z = -100 + R() * 120; return { p: [x, 22 + R() * 14, z], s: 3 + R() * 4.5 }; }));
FOREST.add(canopyField(900, 10, R => { const x = (R() * 2 - 1) * 50, z = -80 + R() * 95; if (Math.abs(x) < 2 && z > -12) return null; return { p: [x, 0.4 + R() * 1.2, z], s: 0.5 + R() * 1.1 }; }));   // understory shrubs
const FERN_TEX = canvasTex(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#4b7a2b'; x.lineWidth = 5; x.beginPath(); x.moveTo(w / 2, h); x.quadraticCurveTo(w / 2 + 10, h / 2, w / 2 - 5, 10); x.stroke();
  for (let i = 0; i < 26; i++) { const y = h - 20 - i * (h - 40) / 26; const L = (w / 2 - 10) * Math.sin(Math.PI * (0.15 + 0.85 * i / 26)) * (1 - i / 34); for (const s of [-1, 1]) { x.fillStyle = `hsl(${95 + Math.random() * 18},${45 + Math.random() * 15}%,${24 + Math.random() * 12}%)`; x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + s * L * .6, y - 18, w / 2 + s * L, y - 6); x.quadraticCurveTo(w / 2 + s * L * .5, y + 4, w / 2, y + 2); x.fill(); } } });
{ const R = mulberry(71); const g = new THREE.PlaneGeometry(0.8, 1.6); g.translate(0, 0.8, 0); g.rotateX(-0.5); const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: FERN_TEX, alphaTest: 0.4, side: THREE.DoubleSide, roughness: .8 }), 1600); const m = new THREE.Matrix4(); let k = 0;
  for (let i = 0; i < 1600; i++) { const x = (R() * 2 - 1) * 30, z = -40 + R() * 48; if (Math.abs(x) < 0.9 && z > -6) continue; const s = 0.6 + R() * 1.2; m.compose(V3(x, -0.1, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, R() * TAU, 0)), V3(s, s, s)); im.setMatrixAt(k++, m); } im.count = k; FOREST.add(im); }
{ const R = mulberry(81); const vm = new THREE.MeshStandardMaterial({ color: '#3b3a1e', roughness: .9 }); for (let i = 0; i < 46; i++) { const x = (R() * 2 - 1) * 26, z = -45 + R() * 50, top = 20 + R() * 8, L = 8 + R() * 16; const pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(V3(x + Math.sin(u * 3 + i) * .6 + u * (R() - .5), top - u * L, z + Math.cos(u * 2 + i) * .4)); }
    FOREST.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.04 + R() * .08, 5), vm)); } }
const FSHAFTS = []; for (const [x, z, s] of [[-3, -14, 1], [4, -22, .8], [-8, -30, .9], [7, -8, .6]]) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.2 * s, 2.6 * s, 1, 24, 1, true), SHAFT_MAT.clone()); const a = V3(x - 6, 30, z - 4), b = V3(x, 0, z); m.position.copy(a.clone().add(b).multiplyScalar(.5)); m.scale.set(1, a.distanceTo(b), 1); m.quaternion.setFromUnitVectors(V3(0, -1, 0), b.clone().sub(a).normalize()); FOREST.add(m); FSHAFTS.push(m); }
const FDUST = pointCloud(1800, i => { const R = mulberry(900 + i); return { p: [(R() * 2 - 1) * 14, R() * 12, -30 + R() * 34], c: [1, .9, .6].map(x => x * (.15 + R() * .4)), s: .3 + R() * .8 }; }, 0.04, 0.8); FDUST.material.uniforms.uDrift.value = 0.4; FOREST.add(FDUST);
const FLIES = pointCloud(260, i => { const R = mulberry(1200 + i); return { p: [(R() * 2 - 1) * 10, 0.3 + R() * 4, -22 + R() * 24], c: [0.9, 1.6, 0.35].map(x => x * (.6 + R() * .8)), s: .5 + R() }; }, 0.07, 1); FLIES.material.uniforms.uDrift.value = 0.8; FOREST.add(FLIES);

// ===================================================================================
// 6) SAVANNA (what we used to imagine)
// ===================================================================================
const SAV = new THREE.Group(); SAV.position.set(0, 0, 1000); scene.add(SAV);
SAV.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: V3(0.2, 0.06, -1).normalize() } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `uniform vec3 uSun; varying vec3 vD; void main(){ float h = clamp(vD.y,0.,1.); vec3 c = mix(vec3(0.85,0.48,0.22), vec3(0.22,0.30,0.48), pow(h,0.45)); float s = max(dot(vD,uSun),0.); c += vec3(1.0,0.7,0.35)*(pow(s,16.)*0.45 + pow(s,800.)*4.0); gl_FragColor = vec4(c,1.); }` })));
const SSUN = new THREE.DirectionalLight('#ffb870', 3.0); SSUN.position.set(20, 6, -100); SAV.add(SSUN); const SHEMI = new THREE.HemisphereLight('#8fa6c8', '#6a4a20', 0.9); SAV.add(SHEMI);
{ const g = new THREE.PlaneGeometry(800, 800, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 0.5 * jfbm(x * .03, 0, z * .03) + (z < -150 ? 12 * Math.max(0, jfbm(x * .01, 1, z * .01) + .2) : 0)); } g.computeVertexNormals();
  colorize(g, q => mixc(hex('#8a6a2a'), hex('#c49a48'), vnoise(q.x * .08, 0, q.z * .08) * .5 + .5)); SAV.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }))); }
{ const R = mulberry(91); const g = new THREE.ConeGeometry(0.025, 1, 3); g.translate(0, 0.5, 0); const im = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1 }), 26000); const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < 26000; i++) { const x = (R() * 2 - 1) * 26, z = -30 + R() * 34; const h = 0.4 + R() * 0.7; m.compose(V3(x, 0, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * .6, R() * 3, (R() - .5) * .6)), V3(1, h, 1)); im.setMatrixAt(i, m); const k = .7 + R() * .5; c.setRGB(.62 * k, .45 * k, .17 * k); im.setColorAt(i, c); } SAV.add(im); }
function acacia(x, z, s) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); const bm = new THREE.MeshStandardMaterial({ color: '#3a2a1c', roughness: .9 }); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.12, .2, 3.2, 8), bm); tr.position.y = 1.6; tr.rotation.z = .08; g.add(tr);
  for (const a of [0, 2.1, 4.2]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.05, .09, 1.6, 6), bm); b.position.set(Math.cos(a) * .5, 3.4, Math.sin(a) * .5); b.rotation.set(Math.sin(a) * .7, 0, -Math.cos(a) * .7); g.add(b); }
  const cm = new THREE.MeshStandardMaterial({ color: '#3d4a1e', roughness: .9 }); for (let k = 0; k < 7; k++) { const c = new THREE.Mesh(CANOPY_GEO, cm); const a = k * .9; c.position.set(Math.cos(a) * 1.3 * (k % 2 ? 1 : .5), 4.1 + (k % 3) * .1, Math.sin(a) * 1.1 * (k % 2 ? 1 : .5)); c.scale.set(1.3, .32, 1.1); g.add(c); } SAV.add(g); }
acacia(-6, -22, 1.4); acacia(9, -38, 1.7); acacia(-22, -60, 2); acacia(30, -90, 2.4);

// ===================================================================================
// 7) EARTH (coastlines only — texture without borders) for the strontium journey
// ===================================================================================
const EARTH = new THREE.Group(); EARTH.position.set(0, 3000, 0); scene.add(EARTH); const ER = 10;
const EMESH = new THREE.Mesh(new THREE.SphereGeometry(ER, 128, 96), new THREE.MeshPhongMaterial({ map: T_DAY, specularMap: T_SPEC, normalMap: T_NORM, normalScale: new THREE.Vector2(0.8, 0.8), shininess: 18, specular: new THREE.Color('#556677') })); EARTH.add(EMESH);
const ATMO = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.025, 96, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition-w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vN, vV; void main(){ float f = pow(1.0 - abs(dot(vN, vV)), 2.5); gl_FragColor = vec4(vec3(0.35,0.6,1.0)*f*1.3, 1.); }` })); EARTH.add(ATMO);
const ESUN = new THREE.DirectionalLight('#fff4e6', 2.6); ESUN.position.set(-25, 30, 5); ESUN.intensity = 3.4; EARTH.add(ESUN); EARTH.add(new THREE.AmbientLight('#556677', 1.1));
EARTH.add(pointCloud(5000, i => { const R = mulberry(3000 + i); const d = randDir(R); const b = Math.pow(R(), 5) * 1.5 + .08; return { p: d.map(v => v * 900), c: [1, 1, 1.1].map(v => v * b), s: .6 + R() }; }, 4, 1));
const llPos = (lat, lon, r = ER) => { const la = THREE.MathUtils.degToRad(lat), ph = THREE.MathUtils.degToRad(lon + 180); return V3(-Math.cos(ph) * Math.cos(la) * r, Math.sin(la) * r, Math.sin(ph) * Math.cos(la) * r); };
const GX = [23.0, 107.4], VN = [21.6, 105.3];   // approximate: SW Guangxi caves; northern Vietnam
// strontium range: glowing arcs from the caves to the south-west + a soft range blob
const ARCS = []; { const R = mulberry(5); const ends = [[21.6, 105.3], [22.3, 104.2], [20.9, 106.0], [22.8, 105.6], [21.2, 104.8]];
  for (const [la, lo] of ends) { const pts = []; for (let k = 0; k <= 40; k++) { const u = k / 40; const a = lerp(GX[0], la, u), b = lerp(GX[1], lo, u); pts.push(llPos(a, b, ER * (1.002 + 0.012 * Math.sin(Math.PI * u)))); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.006, 6), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uP: { value: 0 } },
      vertexShader: `varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `uniform float uP; varying vec2 vU; void main(){ float a = step(vU.x, uP)*(0.4 + 0.6*smoothstep(uP-0.25, uP, vU.x)); gl_FragColor = vec4(vec3(1.4,0.45,1.1)*a, 1.); }` }));
    EARTH.add(m); ARCS.push(m); } }
const RANGE = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 } }, vertexShader: `varying vec2 vU; void main(){ vU = position.xy; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uA; varying vec2 vU; void main(){ float r = length(vU); float a = smoothstep(1.0, 0.2, r)*0.12 + smoothstep(0.03, 0.0, abs(r-0.97))*0.3; gl_FragColor = vec4(vec3(1.2,0.4,1.0)*a*uA, 1.); }` }));
{ const c = llPos(22.2, 105.9, ER * 1.003); RANGE.position.copy(c); RANGE.lookAt(c.clone().multiplyScalar(2)); RANGE.scale.setScalar(0.3); EARTH.add(RANGE); }
const GXDOT = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#ffd27a', 0.15)); GXDOT.position.copy(llPos(...GX, ER * 1.004)); GXDOT.scale.setScalar(0.2); EARTH.add(GXDOT);
