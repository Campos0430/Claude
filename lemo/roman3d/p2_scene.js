const LOOPPH = t => [Math.cos(TAU * t / DUR), Math.sin(TAU * t / DUR)];
// ================= «300 millones de estrellas» — NASA Roman: first images + the coronagraph that switches a star off =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
scene.remove(BAND);
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const ENV = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
const amb = new THREE.AmbientLight('#8090b0', 0.25); scene.add(amb);
const KEY = new THREE.DirectionalLight('#fff4e6', 2.6); KEY.position.set(-6, 5, 8); scene.add(KEY);
const RIM = new THREE.DirectionalLight('#9fc4ff', 1.2); RIM.position.set(8, 2, -6); scene.add(RIM);

// ---------------- GALAXY CORE: ~320k stars in a barred bulge + a thin disc, dust sheets, warm core glow ----------------
const GAL = new THREE.Group(); scene.add(GAL);
const GSTARS = (() => { const R = mulberry(79); return pointCloud(320000, i => {
  const disc = R() < 0.3; let x, y, z;
  if (disc) { const r = 30 + Math.pow(R(), 0.7) * 160, a = R() * TAU; x = Math.cos(a) * r; z = Math.sin(a) * r * 0.9; y = gauss(R) * 3.5; }
  else { x = gauss(R) * 42; y = gauss(R) * 17; z = gauss(R) * 30; const k = Math.exp(-(x * x / 1800 + y * y / 300)); if (R() < 0.35) { x *= 0.45; y *= 0.45; z *= 0.45; } }
  const k = R(); const c = k < .07 ? [0.75, 0.85, 1.35] : k < .35 ? [1.25, 1.12, 0.95] : k < .75 ? [1.35, 0.95, 0.6] : [1.35, 0.68, 0.42];
  const b = Math.pow(R(), 5) * 2.2 + 0.05; return { p: [x, y, z], c: c.map(v => v * b), s: 0.6 + Math.pow(R(), 3) * 1.8 }; }, 0.11); })();
GAL.add(GSTARS);
// unresolved glow of the bulge (many faint stars) as soft big sprites
const GHAZE = (() => { const R = mulberry(80); return pointCloud(5000, () => { const x = gauss(R) * 40, y = gauss(R) * 15, z = gauss(R) * 28; const r = Math.hypot(x / 40, y / 15); return { p: [x, y, z], c: [1.0, 0.62, 0.36].map(v => v * 0.010 * (1.2 - Math.min(r, 1))), s: 18 + R() * 30 }; }, 0.5, 1); })();
GAL.add(GHAZE);
const CORE = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(0.55, 0.32, 0.16))); CORE.scale.set(90, 60, 1); CORE.material.uniforms.uR.value = 0.05; CORE.material.uniforms.uI.value = 0.3; GAL.add(CORE);
// dust: dark, wispy sheets near the mid-plane (normal blending, fade near the camera)
const dustMat = (seed) => new THREE.ShaderMaterial({ uniforms: { uSeed: { value: seed }, uOp: { value: 0.88 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv = uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: NOISE + `uniform float uSeed, uOp; varying vec2 vUv; varying float vD; void main(){ vec2 p = vUv*vec2(6.,1.6); float n = fbm(vec3(p, uSeed)); float lane = exp(-pow((vUv.y-0.5 - 0.08*snoise(vec3(vUv.x*3., uSeed, 1.)))*5.2, 2.));
    float a = smoothstep(-0.05, 0.45, n + 0.55*lane - 0.35) * lane; a *= smoothstep(0.0, 0.12, vUv.x)*smoothstep(1.0, 0.88, vUv.x); a *= smoothstep(4.0, 22.0, vD);
    gl_FragColor = vec4(0.012, 0.006, 0.004, a*uOp); }` });
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(260, 46), dustMat(i * 3.7 + 1)); m.position.set((i - 3) * 6, -3 + (i % 3) * 3.5, 55 - i * 16); m.rotation.z = (i % 2 ? 1 : -1) * 0.05; m.renderOrder = 1; GAL.add(m); }

// ---------------- the "first image": render the galaxy once into a wide HDR texture ----------------
const RT = new THREE.WebGLRenderTarget(1792, 1024, { type: THREE.HalfFloatType, samples: 4 });
{ const c = new THREE.PerspectiveCamera(30, 1792 / 1024, 1, 3000); c.position.set(0, 4, 245); c.lookAt(0, 0, 0); c.updateMatrixWorld();
  const vis = scene.children.map(o => o.visible); scene.children.forEach(o => o.visible = o === GAL || o === SKY);
  const ps = GSTARS.material.uniforms.uPx.value; GSTARS.material.uniforms.uPx.value = 1024 / (2 * Math.tan(THREE.MathUtils.degToRad(15))) * 0.85;
  renderer.setRenderTarget(RT); renderer.render(scene, c); renderer.setRenderTarget(null);
  GSTARS.material.uniforms.uPx.value = ps; scene.children.forEach((o, i) => o.visible = vis[i]); }
// image material: shows a sub-rectangle of the image, optional TV bezel grid, optional highlight
function imgMat(u0, v0, u1, v1) { return new THREE.ShaderMaterial({ uniforms: { uT: { value: RT.texture }, uR: { value: new THREE.Vector4(u0, v0, u1, v1) }, uTV: { value: new THREE.Vector2(16, 9) }, uTVa: { value: 0 }, uG: { value: 1 }, uLit: { value: 0 } }, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform sampler2D uT; uniform vec4 uR; uniform vec2 uTV; uniform float uTVa, uG, uLit; varying vec2 vUv;
    void main(){ vec2 uv = mix(uR.xy, uR.zw, vUv); vec3 c = texture2D(uT, uv).rgb*uG;
      vec2 g = fract(uv*uTV); vec2 fw = fwidth(uv*uTV); vec2 e = smoothstep(vec2(0.0), fw*1.5 + 0.03, g)*smoothstep(vec2(0.0), fw*1.5 + 0.03, 1.0-g);
      float bez = 1.0 - e.x*e.y; c = mix(c, vec3(0.02), bez*uTVa); c += vec3(0.06,0.07,0.09)*uTVa*(1.0-bez)*0.15;
      gl_FragColor = vec4(c + uLit*vec3(0.15,0.25,0.35), 1.0); }` }); }
imgMat.fw = true;
// mosaic: 7 × 4 = 28 tiles (Roman's 28 fields), 4 units each, small gaps that close
const MOS = new THREE.Group(); scene.add(MOS); const TILES = []; const TW = 4, TH = 4 * 16 / 28 * 7 / 4 * 4 / 4; // tile 4 × 2.2857 → whole 28 × 16
const MW = 28, MH = 16, NX = 7, NY = 4;
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(MW / NX, MH / NY), imgMat(i / NX, j / NY, (i + 1) / NX, (j + 1) / NY)); const R = mulberry(i * 7 + j * 13 + 5);
  m.userData = { home: V3(-MW / 2 + (i + .5) * MW / NX, -MH / 2 + (j + .5) * MH / NY, 0), off: V3((R() - .5) * 40, (R() - .5) * 30, -30 - R() * 60), rot: V3((R() - .5) * 1.5, (R() - .5) * 2.5, (R() - .5) * 1), d: R() * 0.9, i, j }; MOS.add(m); TILES.push(m); }
// a frame for one Roman field (tile) and for Hubble's camera (1/10 of the side → 1/100 of the area)
function rectLine(w, h, col, op = 1) { const g = new THREE.BufferGeometry().setFromPoints([V3(-w / 2, -h / 2, 0), V3(w / 2, -h / 2, 0), V3(w / 2, h / 2, 0), V3(-w / 2, h / 2, 0), V3(-w / 2, -h / 2, 0)]); return new THREE.Line(g, new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthTest: false })); }

// ---------------- the image laid on a city: 9 × 5 = 45 blocks under it ----------------
const CITY = new THREE.Group(); scene.add(CITY);
const BP = MW / 9;                                         // block pitch so 9 blocks = image width (5 blocks ≈ 15.6 ≈ height 16)
const FLAT = new THREE.Mesh(new THREE.PlaneGeometry(MW, BP * 5), imgMat(0, 0, 1, 1)); FLAT.rotation.x = -Math.PI / 2; FLAT.position.y = 0.06; CITY.add(FLAT);
const winTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); const R = mulberry(9);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { if (R() < 0.45) { x.fillStyle = R() < .7 ? '#ffd9a0' : '#bfe0ff'; x.globalAlpha = 0.5 + R() * 0.5; x.fillRect(i * 16 + 4, j * 8 + 2, 8, 4); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; return t; })();
{ const R = mulberry(31); const bm = new THREE.MeshStandardMaterial({ color: '#59616e', roughness: 0.85, metalness: 0.1, emissive: '#ffffff', emissiveMap: winTex, emissiveIntensity: 0.9 });
  const boxes = []; for (let bj = -9; bj <= 9; bj++) for (let bi = -11; bi <= 11; bi++) { const inImg = Math.abs(bi) <= 4 && Math.abs(bj) <= 2; if (inImg) continue; const cx = bi * BP, cz = bj * BP; const n = 2 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const w = BP * (0.3 + R() * 0.32), d = BP * (0.3 + R() * 0.32), h = 0.4 + Math.pow(R(), 2) * 3.4 * Math.exp(-(bi * bi + bj * bj) / 260); boxes.push([cx + (R() - .5) * (BP * 0.75 - w), cz + (R() - .5) * (BP * 0.75 - d), w, d, h]); } }
  const g = new THREE.BoxGeometry(1, 1, 1); g.translate(0, 0.5, 0); const IM = new THREE.InstancedMesh(g, bm, boxes.length); const M = new THREE.Matrix4();
  boxes.forEach((b, i) => { M.makeScale(b[2], b[4], b[3]); M.setPosition(b[0], 0, b[1]); IM.setMatrixAt(i, M); }); CITY.add(IM);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: '#15181e', roughness: 1 })); ground.rotation.x = -Math.PI / 2; CITY.add(ground);
  // streetlights grid (thin warm lines) to read as streets
  const pts = []; for (let i = -11; i <= 12; i++) { pts.push(V3((i - .5) * BP, 0.02, -9.5 * BP), V3((i - .5) * BP, 0.02, 9.5 * BP)); } for (let j = -9; j <= 10; j++) { pts.push(V3(-11.5 * BP, 0.02, (j - .5) * BP), V3(11.5 * BP, 0.02, (j - .5) * BP)); }
  const sl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#ffb46a', transparent: true, opacity: 0.55 })); CITY.add(sl); }
// block grid drawn over the image (45 blocks)
const BLK = (() => { const pts = []; for (let i = 0; i <= 9; i++) pts.push(V3(-MW / 2 + i * BP, 0.12, -2.5 * BP), V3(-MW / 2 + i * BP, 0.12, 2.5 * BP)); for (let j = 0; j <= 5; j++) pts.push(V3(-MW / 2, 0.12, (j - 2.5) * BP), V3(MW / 2, 0.12, (j - 2.5) * BP));
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthTest: false })); l.renderOrder = 5; return l; })(); CITY.add(BLK);
const cityLight = new THREE.HemisphereLight('#6d7fa8', '#1a1410', 0.0); scene.add(cityLight);

// ---------------- NASA Roman, built from simple parts ----------------
const ROMAN = new THREE.Group(); scene.add(ROMAN);
{ const white = new THREE.MeshStandardMaterial({ color: '#e9ebee', roughness: 0.45, metalness: 0.15 });
  const silver = new THREE.MeshStandardMaterial({ color: '#c9ccd2', roughness: 0.25, metalness: 0.85 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d9a640', roughness: 0.3, metalness: 0.9, emissive: '#3a2406' });
  const dark = new THREE.MeshStandardMaterial({ color: '#0d0f14', roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide });
  const cellTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#0b1a3a'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#4a6aa8'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * 32); x.lineTo(256, i * 32); x.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const solar = new THREE.MeshStandardMaterial({ map: cellTex, roughness: 0.3, metalness: 0.6, side: THREE.DoubleSide });
  // telescope barrel (outer baffle), open aperture with a dark inside and the secondary mirror struts
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 4.2, 64, 1, true), white); tube.position.y = 2.6; ROMAN.add(tube);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 4.1, 64, 1, true), dark); inner.position.y = 2.6; ROMAN.add(inner);
  const prim = new THREE.Mesh(new THREE.CircleGeometry(1.35, 64), new THREE.MeshStandardMaterial({ color: '#cfd6e6', roughness: 0.05, metalness: 1 })); prim.rotation.x = -Math.PI / 2; prim.position.y = 0.7; ROMAN.add(prim);
  for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.9, 6), silver); const a = k * TAU / 3; s.position.set(Math.cos(a) * 0.7, 3.6, Math.sin(a) * 0.7); s.rotation.set(Math.sin(a) * 0.45, 0, -Math.cos(a) * 0.45); ROMAN.add(s); }
  const sec = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 24), silver); sec.position.y = 4.65; ROMAN.add(sec);
  // the opened aperture cover, hinged on one side
  const lid = new THREE.Group(); lid.position.set(-1.45, 4.7, 0); const lm = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.08, 64), white); lm.position.x = 1.45; lid.add(lm); lid.rotation.z = 2.25; ROMAN.add(lid);
  // instrument carrier + hexagonal spacecraft bus (gold foil) under the barrel
  const ic = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.9, 64), silver); ic.position.y = 0.2; ROMAN.add(ic);
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 1.2, 6), gold); bus.position.y = -0.9; ROMAN.add(bus);
  const bdeck = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.08, 6), white); bdeck.position.y = -1.52; ROMAN.add(bdeck);
  // solar array sun shield: a curved wall of panels on one side of the barrel
  for (let k = 0; k < 3; k++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 5.4), solar); const a = Math.PI + (k - 1) * 0.62; p.position.set(Math.cos(a) * 2.05, 1.9, Math.sin(a) * 2.05); p.rotation.y = -a + Math.PI / 2; ROMAN.add(p);
    const back = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 5.4), white); back.position.copy(p.position).multiplyScalar(1.01); back.rotation.y = p.rotation.y + Math.PI; ROMAN.add(back); }
  // high-gain antenna
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 8), silver); arm.position.set(1.6, -1.4, 0.8); arm.rotation.z = 0.8; ROMAN.add(arm);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 12, 0, TAU, 0, 0.9), white); dish.material = white.clone(); dish.material.side = THREE.DoubleSide; dish.position.set(2.15, -1.9, 0.8); dish.rotation.z = 2.4; ROMAN.add(dish);
}

// ---------------- the deformable mirror: a disc of hexagonal actuator facets ----------------
const DM = (() => { const pts = []; const s = 0.1; for (let j = -26; j <= 26; j++) for (let i = -26; i <= 26; i++) { const x = (i + (j & 1) * 0.5) * s * 1.0, z = j * s * 0.866; if (Math.hypot(x, z) < 2.4) pts.push([x, z]); }
  const g = new THREE.CylinderGeometry(s * 0.56, s * 0.56, 0.12, 6); g.translate(0, -0.06, 0);
  const m = new THREE.MeshStandardMaterial({ color: '#f0cf8a', roughness: 0.22, metalness: 1.0, emissive: '#1a1003' });
  const IM = new THREE.InstancedMesh(g, m, pts.length); IM.userData.pts = pts; IM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(pts.length * 3).fill(1), 3); return IM; })();
const DMG = new THREE.Group(); DMG.add(DM); scene.add(DMG);
{ const base = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.7, 0.5, 64), new THREE.MeshStandardMaterial({ color: '#2a2d33', roughness: 0.5, metalness: 0.6 })); base.position.y = -0.38; DMG.add(base); }
const dmLight = new THREE.PointLight('#ffffff', 0, 30, 1.5); dmLight.position.set(0, 3, 2); scene.add(dmLight);
const DMM = new THREE.Matrix4(), DMC = new THREE.Color();
function dmUpdate(t, amp) { const P = DM.userData.pts; for (let i = 0; i < P.length; i++) { const [x, z] = P[i]; const h = amp * (0.06 * Math.sin(x * 3.1 + t * 2.3) * Math.cos(z * 2.7 - t * 1.7) + 0.04 * Math.sin(Math.hypot(x - 0.6, z + 0.3) * 7 - t * 5));
    DMM.makeTranslation(x, h, z); DM.setMatrixAt(i, DMM); const k = 0.85 + h * 2.2; DMC.setRGB(k, k, k); DM.setColorAt(i, DMC); } DM.instanceMatrix.needsUpdate = true; DM.instanceColor.needsUpdate = true; }

// ---------------- Beta Carinae: a hot white star with diffraction spikes; the occulting mask; a faint planet ----------------
const BCAR = new THREE.Group(); scene.add(BCAR);
const BSTAR = makeStar(1, [2.2, 2.4, 2.9], [0.9, 1.0, 1.4], 3.0); BCAR.add(BSTAR.g); BSTAR.halo.scale.set(6, 6, 1); BSTAR.halo.material.uniforms.uR.value = 0.08;
const HOTB = BSTAR.m.uniforms.uHot.value.clone(), COOLB = BSTAR.m.uniforms.uCool.value.clone();
const spikeMat = new THREE.ShaderMaterial({ uniforms: { uI: { value: 1 }, uCol: { value: new THREE.Color(0.9, 0.95, 1.2) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv*2.-1.; vec4 mv = modelViewMatrix*vec4(0.,0.,0.,1.); vec3 s = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), 1.); mv.xy += position.xy*s.xy; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uI; uniform vec3 uCol; varying vec2 vUv; void main(){ vec2 p = vUv; float r = length(p);
    float s = exp(-abs(p.y)*90.0)*exp(-abs(p.x)*2.2) + exp(-abs(p.x)*90.0)*exp(-abs(p.y)*2.2);
    vec2 q = mat2(0.7071,-0.7071,0.7071,0.7071)*p; s += 0.35*(exp(-abs(q.y)*140.0)*exp(-abs(q.x)*4.0) + exp(-abs(q.x)*140.0)*exp(-abs(q.y)*4.0));
    float halo = exp(-r*9.0)*0.8 + exp(-r*3.0)*0.15; gl_FragColor = vec4(uCol*(s + halo)*uI, 1.0); }` });
const SPIKE = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), spikeMat); SPIKE.scale.set(20, 20, 1); SPIKE.renderOrder = 3; BCAR.add(SPIKE);
const MASK = new THREE.Mesh(new THREE.CircleGeometry(1.25, 64), new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0 })); MASK.position.z = 1.2; MASK.renderOrder = 6; BCAR.add(MASK);
// residual "dark hole" speckle ring that remains after the mask
const SPECK = (() => { const R = mulberry(44); return pointCloud(900, () => { const a = R() * TAU, r = 2.0 + Math.pow(R(), 1.5) * 3.5; return { p: [Math.cos(a) * r, Math.sin(a) * r, 0.6], c: [0.55, 0.6, 0.9].map(v => v * (0.3 + R() * 0.5) * Math.exp(-(r - 2) * 0.6)), s: 0.6 + R() }; }, 0.045); })(); BCAR.add(SPECK);
const PL = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 32), new THREE.MeshStandardMaterial({ color: '#c79a6a', roughness: 0.8, emissive: '#2a1608' })); PL.position.set(3.9, 1.7, 0.5); BCAR.add(PL);
const PLG = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(0.9, 0.6, 0.35))); PLG.scale.set(1.6, 1.6, 1); PLG.position.copy(PL.position); BCAR.add(PLG);
const plLight = new THREE.PointLight('#dfe8ff', 0, 60, 1.2); BCAR.add(plLight);
function starGain(k) { BSTAR.m.uniforms.uHot.value.copy(HOTB).multiplyScalar(k * 0.6); BSTAR.m.uniforms.uCool.value.copy(COOLB).multiplyScalar(k * 0.6); BSTAR.halo.material.uniforms.uI.value = k * 0.3; spikeMat.uniforms.uI.value = k * 0.45; }

// ---------------- camera paths ----------------
// galaxy fly-through, s in seconds of travel: also used to close the loop
function fly(s, sway = 1) { const z = 150 - 20 * s, x = 9 * Math.sin(s * 0.35) * sway, y = 3 + 3 * Math.sin(s * 0.5 + 0.6);
  look(x, y, z, x * 0.3 - 2, y * 0.2 - 1, z - 60, 44, 0.06 * Math.sin(s * 0.4)); }
const STATE = {};
const PL_MARKS = (() => { const R = mulberry(66); const a = []; for (let i = 0; i < 70; i++) a.push({ p: V3(gauss(R) * 40, gauss(R) * 12, gauss(R) * 25 - 10), t: 46.6 + R() * 3.8 }); return a; })();

function setVis(list) { [GAL, SKY, MOS, CITY, ROMAN, DMG, BCAR].forEach(o => o.visible = list.includes(o)); }
function update(t) {
  scene.environment = null; STATE.tile = null; STATE.hub = null; STATE.bc = null; STATE.pl = null; STATE.rom = null; STATE.marks = null; cityLight.intensity = 0; dmLight.intensity = 0; plLight.intensity = 0; KEY.intensity = 2.6; amb.intensity = 0.25;
  bloom.strength = 0.5; bloom.threshold = 1.1; renderer.toneMappingExposure = 1.0;
  TILES.forEach(m => { m.material.uniforms.uLit.value = 0; m.material.uniforms.uTVa.value = 0; });
  GSTARS.material.uniforms.uTw.value = 0;
  // ---- A: fly into the core (0–4.6) and J: the loop back in (56.2–62.5)
  if (t < 4.62 || t >= 56.2) { setVis([GAL, SKY]); const s = t < 4.62 ? t : (t - DUR); fly(s); bloom.strength = 0.55; return; }
  // ---- B: it was a picture — 28 tiles assemble, Roman in front (4.62–9.45)
  if (t < 9.45) { setVis([MOS, SKY, ROMAN]); const u = seg(t, 4.62, 6.6);
    TILES.forEach(m => { const d = m.userData; const k = eo(seg(u, d.d * 0.45, d.d * 0.45 + 0.55)); m.position.copy(d.off).lerp(d.home, k); m.rotation.set(d.rot.x * (1 - k), d.rot.y * (1 - k), d.rot.z * (1 - k)); m.scale.setScalar(lerp(0.985, 0.985, k)); });
    MOS.position.set(0, 0, 0); MOS.rotation.set(0, 0, 0);
    ROMAN.position.set(8.5, -9.5, 29); ROMAN.rotation.set(-1.4, 0.2 + 0.15 * seg(t, 4.6, 9.4), 0.3); ROMAN.scale.setScalar(0.7);
    const k = eio(seg(t, 4.62, 9.45)); look(lerp(6, 9, k), lerp(-10, -8, k), lerp(44, 50, k), lerp(1, 0, k), lerp(-3, -1, k), 0, 40);
    STATE.rom = ROMAN.position.clone().add(V3(0, 2, 0)); return; }
  // ---- C: TVs and city blocks (9.45–17.5)
  if (t < 17.5) { setVis([CITY, SKY]); cityLight.intensity = 0.6; KEY.intensity = 0.8;
    const tvN = Math.round(lerp(3, 60, eio(seg(t, 11.9, 14.6)))); FLAT.material.uniforms.uTV.value.set(tvN * 1.8, tvN); FLAT.material.uniforms.uTVa.value = ss(seg(t, 11.0, 11.9)) * (1 - 0.6 * seg(t, 14.8, 15.6));
    BLK.material.opacity = ss(seg(t, 15.0, 15.7)) * 0.95;
    FLAT.material.uniforms.uG.value = 0.6; const k = eio(seg(t, 9.45, 17.5)); const h = lerp(9, 46, Math.pow(k, 1.2)); const back = lerp(3, 30, Math.pow(k, 1.2));
    look(lerp(-2, -6, k), h, back + 1, lerp(-1.5, 0, k), 0, lerp(-0.5, -2, k), lerp(46, 40, k)); STATE.cityk = k; return; }
  // ---- D: < 1 day, 100× Hubble (17.5–23.3)
  if (t < 23.3) { setVis([MOS, SKY]); TILES.forEach(m => { m.position.copy(m.userData.home); m.rotation.set(0, 0, 0); });
    const tile = TILES[2 * NX + 4]; const hp = tile.userData.home;
    if (t > 20.1) tile.material.uniforms.uLit.value = 0.22 * ss(seg(t, 20.15, 20.6));
    const k = eio(seg(t, 20.0, 23.3)); const kk = eio(seg(t, 17.5, 20.0));
    look(lerp(lerp(-3, 0, kk), hp.x, k), lerp(lerp(-2, 0, kk), hp.y, k), lerp(lerp(33, 30, kk), 14, k), lerp(0, hp.x, k), lerp(0, hp.y, k), 0, 40);
    STATE.tile = [V3(hp.x - 2, hp.y - MH / 8, 0), V3(hp.x + 2, hp.y + MH / 8, 0)]; const hs = 0.2, hc = V3(hp.x + 0.9, hp.y + 0.45, 0); STATE.hub = [V3(hc.x - hs, hc.y - hs * 0.571, 0), V3(hc.x + hs, hc.y + hs * 0.571, 0)]; return; }
  // ---- E1: Roman close, slewing (23.3–27.9)
  if (t < 27.88) { setVis([ROMAN, SKY]); ROMAN.position.set(0, 0, 0); ROMAN.scale.setScalar(1); const k = seg(t, 23.3, 27.88);
    ROMAN.rotation.set(-0.35 + 0.5 * eio(k), 0.4 + 1.3 * eio(k), 0.15); const a = 0.6 + 0.35 * k; const dd = lerp(25, 21, eio(k)); look(Math.cos(a) * dd, 4.5 - 2 * k, Math.sin(a) * dd, 0, 2.0, 0, 40); scene.environment = ENV; KEY.position.set(-8, 6, 6);
    STATE.rom = V3(0, 4.7, 0).applyEuler(ROMAN.rotation); return; }
  // ---- E2: Beta Carinae blinding (27.88–31.5)
  if (t < 31.5) { setVis([BCAR, SKY]); MASK.material.opacity = 0; SPECK.visible = false; PL.visible = PLG.visible = false; const k = seg(t, 27.88, 31.5);
    starGain(lerp(1.6, 1.25, k) * (1 + 0.04 * Math.sin(t * 9))); bloom.strength = 0.6; bloom.threshold = 1.0;
    look(0.4 * Math.sin(t), 0.3, lerp(26, 18, eo(k)), 0, 0, 0, 40, 0.05 * k); STATE.bc = V3(0, 0, 0); return; }
  // ---- F1: the deformable mirror (31.5–35.0)
  if (t < 35.0) { setVis([DMG, SKY]); dmLight.intensity = 6; KEY.intensity = 2.0; amb.intensity = 0.15; const k = seg(t, 31.5, 35.0);
    scene.environment = ENV; dmUpdate(t, 1 - 0.85 * ss(seg(t, 33.0, 34.9))); DMG.rotation.y = 0.3 * k; look(lerp(5.2, 4.2, eio(k)), lerp(4.6, 3.4, eio(k)), lerp(5.4, 4.4, eio(k)), 0, -0.3, 0, 40); return; }
  // ---- F2 + G: the star is switched off (35.0–39.4), then again with a planet (39.4–46.2)
  if (t < 46.2) { setVis([BCAR, SKY]); bloom.strength = 0.6; bloom.threshold = 1.0; SPECK.visible = true; PL.visible = PLG.visible = t >= 39.4;
    let off; if (t < 39.4) off = ss(seg(t, 35.4, 38.6)); else off = t < 44.25 ? 0 : ss(seg(t, 44.25, 45.4));
    starGain(lerp(1.4, 0.012, off)); MASK.material.opacity = Math.min(1, off * 1.6); MASK.scale.setScalar(lerp(0.4, 1, eo(off))); SPECK.material.uniforms.uOp.value = off * 0.9;
    plLight.intensity = 40 * (1 - off) + 3; PLG.material.uniforms.uI.value = 0.25 + 0.9 * ss(seg(off, 0.6, 1)); PL.material.emissiveIntensity = 1; const pv = t < 39.4 ? 0 : ss(seg(off, 0.35, 0.9)); PL.scale.setScalar(Math.max(pv, 0.001)); PLG.scale.setScalar(1.6 * Math.max(pv, 0.001)); PLG.scale.z = 1;
    const k = t < 39.4 ? seg(t, 35.0, 39.4) : seg(t, 39.4, 46.2); const z = t < 39.4 ? lerp(20, 16, eio(k)) : lerp(22, 18, eio(k));
    look(t < 39.4 ? 0 : 1.6, 0.2, z, t < 39.4 ? 0 : 1.7, 0.4, 0, 40); STATE.bc = V3(0, 0, 0); STATE.pl = PL.position.clone(); STATE.off = off; return; }
  // ---- H: 100,000 planets (46.2–50.95) and I: the question (50.95–56.2)
  setVis([GAL, SKY]); GSTARS.material.uniforms.uTw.value = 0.0;
  const k = seg(t, 46.2, 56.2); const a = -0.5 + 0.55 * k; look(Math.sin(a) * 120, 20 - 8 * k, Math.cos(a) * 120, 0, -2, 0, 40); STATE.marks = t < 51.0; bloom.strength = 0.5;
}
