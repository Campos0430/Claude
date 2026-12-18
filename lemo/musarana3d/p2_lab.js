// ===================================================================================
// LAB: skulls on black velvet (units: cm), X-ray scan, DNA
// ===================================================================================
const LAB = new THREE.Group(); scene.add(LAB);
// skull by SDF + Marching Cubes (static). Local: +x forward (snout), length ≈ 1.3 at scale 1.
const SKULL_GEO = (() => { const res = 90; const mc = new MarchingCubes(res, new THREE.MeshStandardMaterial(), false, false, 200000); mc.isolation = 0; const n = mc.size, hs = n / 2, F = mc.field; const HALF = 0.8;
  const capsule = (x, y, z, a, b, ra, rb) => sdRC(x, y, z, a, b, ra, rb)[0];
  const smin = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
  for (let zi = 0; zi < n; zi++) for (let yi = 0; yi < n; yi++) for (let xi = 0; xi < n; xi++) { const x = (xi - hs) / hs * HALF, y = (yi - hs) / hs * HALF, z = (zi - hs) / hs * HALF;
    let d = sdEll(x, y, z, [-0.28, 0.04, 0], [0.36, 0.2, 0.27]);                                          // braincase
    d = smin(d, sdEll(x, y, z, [-0.05, 0.0, 0], [0.22, 0.15, 0.17]), 0.06);
    d = smin(d, capsule(x, y, z * 1.25, [-0.05, -0.01, 0], [0.58, -0.07, 0], 0.13, 0.05), 0.08);          // long rostrum
    for (const s of [-1, 1]) d = smin(d, capsule(x, y, z, [0.02, -0.08, 0.12 * s], [0.4, -0.1, 0.07 * s], 0.045, 0.03), 0.04); // tooth row bone
    d = Math.max(d, -sdEll(x, y, z, [0.05, 0.08, 0.16], [0.11, 0.07, 0.07]), -sdEll(x, y, z, [0.05, 0.08, -0.16], [0.11, 0.07, 0.07])); // orbits
    d = Math.max(d, -(y + 0.14));                                                                         // flat base
    d += 0.006 * vnoise(x * 40, y * 40, z * 40);
    F[zi * n * n + yi * n + xi] = -d * 40; }
  mc.update(); const g = mc.geometry.clone(); g.setDrawRange(0, mc.count); g.scale(HALF, HALF, HALF); g.computeBoundingSphere(); return g; })();
const BONE_MAT = new THREE.MeshStandardMaterial({ color: '#cfc3ab', roughness: 0.6, envMap: ENV, envMapIntensity: 0.25 });
const TOOTH_MAT = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.3, emissive: '#4a453a' }), TIP_MAT = new THREE.MeshStandardMaterial({ color: '#9a3212', roughness: 0.35, emissive: '#6a1c06' });
const XRAY_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uI: { value: 1 }, uScan: { value: 0 } },
  vertexShader: `varying vec3 vN, vV; varying float vX; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vX = (modelMatrix*vec4(position,1.)).y; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uI, uScan; varying vec3 vN, vV; varying float vX; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.6); float sc = exp(-pow((vX-uScan)*8.0, 2.0));
    gl_FragColor = vec4(vec3(0.45,0.75,1.0)*(0.08 + f*0.9)*uI + vec3(0.7,1.0,1.0)*sc*0.6*uI, 1.0); }` });
function makeSkull(scale) { const g = new THREE.Group(); const m = new THREE.Mesh(SKULL_GEO, BONE_MAT); m.castShadow = true; g.add(m); const teeth = [];
  for (const s of [-1, 1]) for (let k = 0; k < 7; k++) { const u = k / 6; const L = k === 0 ? 0.16 : k < 3 ? 0.07 : 0.09; const tt = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(k === 0 ? 0.03 : 0.028, L, 10), TOOTH_MAT); const tip = new THREE.Mesh(new THREE.ConeGeometry(k === 0 ? 0.018 : 0.016, L * 0.35, 10), TIP_MAT); tip.position.y = -L * 0.35; c.add(tip);
    c.rotation.z = Math.PI; c.position.y = -L / 2; tt.add(c); const x = lerp(0.48, 0.02, u) * 0.8, z = lerp(0.04, 0.1, u) * s * 0.8; tt.position.set(x, -0.1 * 0.8 + 0.0, z); if (k === 0) tt.rotation.z = -0.9; g.add(tt); teeth.push(tt); }
  g.scale.setScalar(scale); g.userData = { mesh: m, teeth }; return g; }
// velvet tray + soft top light
const VELVET = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#141018', roughness: 1 })); VELVET.receiveShadow = true; LAB.add(VELVET);
const LAB_KEY = new THREE.SpotLight('#fff4e6', 9, 40, 0.5, 0.7, 1.6); LAB_KEY.position.set(-3, 9, 4); LAB_KEY.castShadow = true; LAB_KEY.shadow.mapSize.set(1024, 1024); LAB.add(LAB_KEY); LAB.add(LAB_KEY.target);
const LAB_RIM = new THREE.DirectionalLight('#9fc0ff', 0.9); LAB_RIM.position.set(4, 3, -6); LAB.add(LAB_RIM); LAB.add(new THREE.HemisphereLight('#6a6a80', '#100c10', 0.35)); { const f = new THREE.PointLight('#ffe8d0', 3, 12, 1.5); f.position.set(-1.5, 0.4, 3.5); LAB.add(f); }
// skulls: three larger shrew skulls and the tiny one (scale: 1.3 cm vs ≈ 1.8–2.2 cm)
const SKX = [0, -2.6, -5.4, -8.4]; const SKULLS = [1.3, 1.7, 1.85, 2.0].map((sc, i) => { const s = makeSkull(sc); s.position.set(SKX[i], 0.19 * sc, 0); LAB.add(s); return s; });
const TINY = SKULLS[0];
const TINY_GLOW = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#ffc35a', 0.2)); TINY_GLOW.scale.setScalar(2.6); LAB.add(TINY_GLOW);
// lab ruler (re-uses the ruler texture)
const RULER2 = RULER.clone(); LAB.add(RULER2);
// X-ray stage: skull with fresnel shader + scan ring
const XR = new THREE.Group(); scene.add(XR);
const XSK = new THREE.Mesh(SKULL_GEO, XRAY_MAT); XSK.scale.setScalar(2.2); XR.add(XSK);
const XRING = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.02, 12, 96), new THREE.MeshBasicMaterial({ color: '#9fe8ff' })); XRING.rotation.y = Math.PI / 2; XR.add(XRING);
const XGRID = new THREE.GridHelper(12, 48, '#1f4f6a', '#123247'); XGRID.position.y = -0.6; XR.add(XGRID);
const XPTS = pointCloud(700, i => { const R = mulberry(i * 3 + 9); return { p: [(R() - .5) * 10, (R() - .5) * 8, (R() - .5) * 6 - 2], c: [0.4, 0.7, 1], s: 0.3 + R() }; }, 0.04, 0.6); XR.add(XPTS);
// DNA helix
const DNA = new THREE.Group(); scene.add(DNA);
const DNA_N = 120; const DNA_B = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshStandardMaterial({ roughness: 0.35, envMap: ENV, envMapIntensity: 0.8 }), DNA_N * 2);
const DNA_R = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 8), new THREE.MeshStandardMaterial({ roughness: 0.4, envMap: ENV, envMapIntensity: 0.6, emissive: '#000000' }), DNA_N);
{ const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(); const R = mulberry(2); const BC = ['#ffb43a', '#5fd0ff', '#ff6a5a', '#9be37a'];
  for (let i = 0; i < DNA_N; i++) { const y = (i - DNA_N / 2) * 0.12, a = i * 0.32; const p1 = V3(Math.cos(a) * 0.55, y, Math.sin(a) * 0.55), p2 = V3(-Math.cos(a) * 0.55, y, -Math.sin(a) * 0.55);
    m4.compose(p1, q.identity(), s.set(1, 1, 1)); DNA_B.setMatrixAt(i * 2, m4); m4.compose(p2, q, s); DNA_B.setMatrixAt(i * 2 + 1, m4); DNA_B.setColorAt(i * 2, new THREE.Color('#dfe8f2')); DNA_B.setColorAt(i * 2 + 1, new THREE.Color('#dfe8f2'));
    const mid = p1.clone().add(p2).multiplyScalar(0.5); q.setFromUnitVectors(V3(0, 1, 0), p2.clone().sub(p1).normalize()); m4.compose(mid, q, s.set(1, 1.1, 1)); DNA_R.setMatrixAt(i, m4); DNA_R.setColorAt(i, new THREE.Color(BC[Math.floor(R() * 4)])); } }
DNA.add(DNA_B); DNA.add(DNA_R); DNA.add(new THREE.HemisphereLight('#bcd4ff', '#20140a', 1.2)); { const d = new THREE.DirectionalLight('#ffffff', 2.0); d.position.set(3, 4, 5); DNA.add(d); }
const DNA_P = pointCloud(900, i => { const R = mulberry(i * 5 + 1); return { p: [(R() - .5) * 14, (R() - .5) * 18, (R() - .5) * 10 - 3], c: [0.5, 0.75, 1], s: 0.3 + R() }; }, 0.05, 0.7); DNA.add(DNA_P);
