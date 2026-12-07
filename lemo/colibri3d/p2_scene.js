// ================= «El colibrí de 3 gramos que voló 6.526 km» =================
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const TL = new THREE.TextureLoader();
const [T_DAY, T_SPEC, T_CLOUD] = await Promise.all(['tex/earth_atmos_2048.jpg', 'tex/earth_specular_2048.jpg', 'tex/clouds.jpg'].map(u => TL.loadAsync(u)));
T_DAY.colorSpace = THREE.SRGBColorSpace; for (const t of [T_DAY, T_SPEC, T_CLOUD]) t.anisotropy = 8;

// ---------------- lights (garden: warm low sun, sky fill, cool rim) ----------------
const SUNL = new THREE.DirectionalLight('#ffe2b8', 3.0); SUNL.position.set(-3, 5, 4); scene.add(SUNL);
const HEMI = new THREE.HemisphereLight('#bfe0ff', '#3a4a20', 0.9); scene.add(HEMI);
const RIM = new THREE.DirectionalLight('#cfe6ff', 2.2); RIM.position.set(4, 2, -5); scene.add(RIM);
const LDIR = V3(-3, 5, 4).normalize(), RDIR = V3(4, 2, -5).normalize();

// ---------------- garden backdrop: soft bokeh sphere ----------------
const GARDEN = new THREE.Mesh(new THREE.SphereGeometry(60, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `varying vec3 vD; uniform float uT;
    void main(){ vec3 d = vD; float n = fbm(d*2.2 + vec3(0., 0., uT*0.01));
      vec3 deep = vec3(0.05,0.12,0.05), leaf = vec3(0.20,0.38,0.12), sky = vec3(0.62,0.78,0.86), warm = vec3(0.95,0.72,0.35);
      vec3 c = mix(deep, leaf, smoothstep(-0.4, 0.5, n)); c = mix(c, sky*0.85, smoothstep(0.25, 0.9, d.y + 0.25*n)*0.8);
      // bokeh discs
      for (int i = 0; i < 3; i++){ vec3 q = d*(7.0 + float(i)*5.0); vec3 g = floor(q); vec3 f = fract(q) - 0.5; float h = fract(sin(dot(g, vec3(12.9,78.2,37.7)))*43758.5);
        float r = 0.18 + 0.12*h; float b = smoothstep(r, r - 0.04, length(f)) * step(0.72, h); c += mix(warm, vec3(0.8,1.0,0.6), fract(h*7.0)) * b * (0.18 - 0.04*float(i)); }
      gl_FragColor = vec4(c, 1.0); }` })); scene.add(GARDEN);

// ---------------- red tubular flowers (salvia-like) for scale and context ----------------
const FLOWERS = new THREE.Group(); scene.add(FLOWERS);
{ const stemM = new THREE.MeshStandardMaterial({ color: '#3f6a2a', roughness: 0.7 }); const petM = new THREE.MeshStandardMaterial({ color: '#d61f2a', roughness: 0.45, emissive: '#3a0005', emissiveIntensity: 0.4 });
  const leafM = new THREE.MeshStandardMaterial({ color: '#4c7f30', roughness: 0.6, side: THREE.DoubleSide });
  const mk = (x, y, z, h, s) => { const g = new THREE.Group(); g.position.set(x, y, z); FLOWERS.add(g);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 10), stemM); stem.position.y = -h / 2; g.add(stem);
    for (let i = 0; i < 7; i++) { const tub = new THREE.Group(); const a = i * 2.4, yy = -i * 0.16; tub.position.set(0, yy, 0); tub.rotation.set(0.9 * Math.cos(a), a, 0.9 * Math.sin(a) + 0.6); g.add(tub);
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.045 * s, 0.025 * s, 0.32 * s, 14, 1, true), petM); tube.position.y = 0.16 * s; tub.add(tube);
      const lip = new THREE.Mesh(new THREE.SphereGeometry(0.06 * s, 14, 10), petM); lip.scale.set(1, 0.5, 1.3); lip.position.y = 0.33 * s; tub.add(lip); }
    for (const s2 of [-1, 1]) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 8), leafM); lf.scale.set(1, 0.08, 0.45); lf.position.set(0.22 * s2, -1.3, 0); lf.rotation.z = -0.4 * s2; g.add(lf); }
    return g; };
  mk(-0.95, 0.55, -0.1, 3.0, 1.0); mk(-1.7, 0.2, -1.4, 3.0, 1.0); mk(1.6, -0.3, -2.2, 3.0, 1.0); }

// ---------------- THE HUMMINGBIRD (male rufous hummingbird, body length ≈ 8 cm → 1 unit ≈ 8 cm) ----------------
// body + head share one shader: regions by object-space position (rufous back, white chest band, iridescent scarlet-copper gorget)
const birdMat = new THREE.ShaderMaterial({ uniforms: { uL: { value: LDIR.clone() }, uR: { value: RDIR.clone() } },
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uL, uR; varying vec3 vP; varying vec3 vN; varying vec3 vW;
    void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); vec3 p = vP;
      float fine = 0.5 + 0.5*snoise(p*140.0);
      // overlapping feather scallops
      float ang = atan(p.z, p.y); vec2 fc = vec2(p.x*75.0 + 0.6*snoise(p*30.0), ang*15.0 + 0.6*snoise(p*31.0+4.0)); fc.y += 0.5*floor(fc.x); vec2 ce = fract(fc) - vec2(0.15, 0.5);
      float sc = smoothstep(0.55, 0.35, length(ce*vec2(1.0, 1.25))); float edge = smoothstep(0.32, 0.5, length(ce*vec2(1.0,1.25)));
      float big = 0.5 + 0.5*snoise(vec3(p.x*9.0, ang*2.0, 1.0)); vec3 ruf = mix(vec3(0.55,0.18,0.04), vec3(0.86,0.38,0.09), 0.3 + 0.2*sc + 0.25*fine + 0.25*big);
      ruf *= 1.0 - 0.12*edge;
      vec3 col = ruf;
      float belly = smoothstep(0.0, -0.13, p.y); col = mix(col, vec3(0.88,0.55,0.30)*(0.9+0.1*fine), belly*0.55);
      float crown = smoothstep(0.30, 0.40, p.x) * smoothstep(0.05, 0.13, p.y); col = mix(col, vec3(0.50,0.30,0.10)*(0.85+0.3*sc), crown*0.7);
      float chest = smoothstep(0.06, 0.11, p.x) * (1.0 - smoothstep(0.2, 0.24, p.x)) * smoothstep(0.03, -0.06, p.y); col = mix(col, vec3(0.96,0.94,0.90)*(0.9+0.1*fine), chest*0.95);
      float gor = smoothstep(0.2, 0.25, p.x) * smoothstep(0.085, 0.05, p.y) * (1.0 - smoothstep(0.43, 0.47, p.x));
      float mu = max(dot(n, v), 0.0); vec3 iri = mix(vec3(0.75,0.06,0.03), vec3(1.0,0.28,0.06), pow(mu, 1.5)); iri = mix(iri, vec3(1.0,0.7,0.15), pow(max(dot(reflect(-uL, n), v), 0.), 6.0)); iri *= 0.8 + 0.4*sc;
      col = mix(col, iri, gor);
      float d1 = max(dot(n, uL), 0.), d2 = max(dot(n, uR), 0.);
      vec3 lit = col*(0.22 + 0.9*d1) + col*vec3(0.5,0.6,0.7)*0.25*max(n.y, 0.) + vec3(0.8,0.9,1.0)*0.45*pow(1.0 - mu, 3.0)*d2;
      lit += (gor*1.6 + 0.12)*pow(max(dot(reflect(-uL, n), v), 0.), 24.0)*vec3(1.0,0.85,0.6);
      gl_FragColor = vec4(lit, 1.0); }` });
const BIRD = new THREE.Group(); scene.add(BIRD);         // root: position + heading
const BODY = new THREE.Group(); BIRD.add(BODY);           // body pitch (hovering ≈ 40° nose-up)
{
  const prof = [[0.0, -0.36], [0.035, -0.34], [0.08, -0.26], [0.125, -0.13], [0.145, -0.02], [0.14, 0.08], [0.115, 0.17], [0.098, 0.23], [0.108, 0.29], [0.108, 0.35], [0.085, 0.41], [0.045, 0.455], [0.0, 0.47]].map(([r, y]) => new THREE.Vector2(r, y));
  const bg = new THREE.LatheGeometry(prof, 72); bg.rotateZ(-Math.PI / 2); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const lift = 0.06 * ss((x - 0.18) / 0.25); p.setY(i, p.getY(i) * (x > 0.2 ? 0.95 : 0.9) + lift); p.setZ(i, p.getZ(i) * 0.94); } bg.computeVertexNormals(); }
  BODY.add(new THREE.Mesh(bg, birdMat));
  // bill: long, straight, black; root sits inside the head, tip far forward
  const bill = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.016, 0.42, 12), new THREE.MeshStandardMaterial({ color: '#141210', roughness: 0.35, metalness: 0.2, envMap: ENV, envMapIntensity: 0.5 }));
  bill.rotation.z = -Math.PI / 2 - 0.05; bill.position.set(0.66, 0.05, 0); BODY.add(bill);
  // eyes: ON the head surface (centre pushed out along the normal), black glossy with a catch-light
  const eyeM = new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.08, metalness: 0.0, envMap: ENV, envMapIntensity: 1.4 });
  const hlM = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) { const dir = V3(0.5, 0.3, 0.81 * s).normalize(); const c = V3(0.33, 0.065, 0).add(dir.clone().multiplyScalar(0.1));
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 16), eyeM); e.position.copy(c); BODY.add(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.008, 10, 8), hlM); hl.position.copy(c.clone().add(dir.clone().multiplyScalar(0.02)).add(V3(0.005, 0.009, 0))); BODY.add(hl);
  }
  // tail: fan of rufous feathers with dark tips
  const tailM = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { uL: { value: LDIR.clone() } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 uL; varying vec2 vUv; varying vec3 vN; void main(){ vec3 c = mix(vec3(0.72,0.26,0.06), vec3(0.06,0.04,0.03), smoothstep(0.72, 0.86, vUv.y)); c *= 0.85 + 0.15*sin(vUv.x*40.0); c = mix(c, vec3(0.97,0.95,0.9), smoothstep(0.93,0.97,vUv.y)*0.6); float d = abs(dot(normalize(vN), uL)); gl_FragColor = vec4(c*(0.6 + 0.6*d), 1.0); }` });
  const fs = new THREE.Shape(); fs.moveTo(-0.025, 0); fs.quadraticCurveTo(-0.06, 0.15, -0.05, 0.27); fs.quadraticCurveTo(0, 0.31, 0.05, 0.27); fs.quadraticCurveTo(0.06, 0.15, 0.025, 0); fs.lineTo(-0.025, 0);
  const fg = new THREE.ShapeGeometry(fs, 12); fg.computeBoundingBox(); const uvA = fg.attributes.uv, pA = fg.attributes.position; for (let i = 0; i < pA.count; i++) uvA.setXY(i, 0.5 + pA.getX(i) * 8, pA.getY(i) / 0.31);
  const TAIL = new THREE.Group(); TAIL.position.set(-0.32, -0.005, 0); BODY.add(TAIL);
  for (let i = -2; i <= 2; i++) { const f = new THREE.Mesh(fg, tailM); f.rotation.set(Math.PI / 2, 0, Math.PI / 2 + i * 0.3); f.position.set(0, -0.004 * Math.abs(i), 0); TAIL.add(f); }
  BODY.userData.tail = TAIL;
  // the tag (BlūMorpho-like: ~0.06 g, a tiny solar cell on top), glued on the back between the wings
  const TAG = new THREE.Group(); TAG.position.set(-0.02, 0.128, 0); TAG.rotation.z = -0.05; BODY.add(TAG);
  const tagBox = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.02, 0.055, 3, 0.006), new THREE.MeshStandardMaterial({ color: '#d9d4c8', roughness: 0.4, envMap: ENV, envMapIntensity: 0.6 })); TAG.add(tagBox);
  const cell = new THREE.Mesh(new THREE.PlaneGeometry(0.058, 0.04), new THREE.MeshStandardMaterial({ color: '#1a2f6a', roughness: 0.15, metalness: 0.6, envMap: ENV, envMapIntensity: 1.5, emissive: '#0a1640', emissiveIntensity: 0.6 })); cell.rotation.x = -Math.PI / 2; cell.position.y = 0.0105; TAG.add(cell);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.12, 6), new THREE.MeshStandardMaterial({ color: '#888', metalness: 0.8, roughness: 0.3 })); ant.rotation.z = Math.PI / 2 - 0.1; ant.position.set(-0.09, 0.0, 0); TAG.add(ant);
  BODY.userData.tag = TAG; BODY.userData.cell = cell;
}
// wings: blade-shaped, pivot at the shoulder; N ghost copies across the stroke = motion blur of a 50 Hz wingbeat at 30 fps
const wingShape = new THREE.Shape(); wingShape.moveTo(0, -0.02); wingShape.bezierCurveTo(0.12, -0.07, 0.45, -0.09, 0.66, -0.035); wingShape.bezierCurveTo(0.7, -0.01, 0.62, 0.03, 0.5, 0.04); wingShape.bezierCurveTo(0.3, 0.06, 0.1, 0.06, 0, 0.03); wingShape.lineTo(0, -0.02);
const wingGeo = new THREE.ShapeGeometry(wingShape, 24); wingGeo.rotateX(Math.PI / 2); wingGeo.scale(0.82, 1, 1.15);   // wing lies in the body's x–z plane, span along +x of the wing frame
{ const p = wingGeo.attributes.position, uv = wingGeo.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 0.7, p.getZ(i) * 5 + 0.5); }
function wingMat(op) { return new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: op < 1, depthWrite: op >= 1, uniforms: { uL: { value: LDIR.clone() }, uOp: { value: op } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 uL; uniform float uOp; varying vec2 vUv; varying vec3 vN; void main(){ float vane = 0.5 + 0.5*sin(vUv.x*70.0 + vUv.y*6.0); vec3 c = mix(vec3(0.16,0.13,0.12), vec3(0.36,0.30,0.27), vane*0.35 + 0.25*(1.0-vUv.x)); c = mix(c, vec3(0.55,0.25,0.08), smoothstep(0.25,0.0,vUv.x)*0.6); float d = abs(dot(normalize(vN), uL)); gl_FragColor = vec4(c*(0.45 + 0.9*d) + vec3(0.25,0.2,0.15)*pow(1.0-vUv.x,3.0)*0.0, uOp); }` }); }
const NG = 6; const WINGS = [];
for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.06, 0.1, 0.09 * s); sh.rotation.z = -0.45; BODY.add(sh); const list = [];
  for (let i = 0; i < NG; i++) { const piv = new THREE.Group(); sh.add(piv); const m = new THREE.Mesh(wingGeo, wingMat(0.3)); m.rotation.y = -s * Math.PI / 2; piv.add(m); list.push(piv); }
  const crisp = new THREE.Group(); sh.add(crisp); const cm = new THREE.Mesh(wingGeo, wingMat(1)); cm.rotation.y = -s * Math.PI / 2; crisp.add(cm); WINGS.push({ s, list, crisp }); }
// one stroke pose: phase φ → sweep (fore/aft), elevation, feather pitch
function wingPose(g, s, ph) { const sweep = 1.0 * Math.sin(ph), elev = 0.15 + 0.15 * Math.cos(2 * ph), pitch = 0.8 * Math.cos(ph);
  g.rotation.set(0, 0, 0); g.rotateY(s * sweep); g.rotateX(-s * elev); g.rotateZ(pitch * 0.6); }
// slow = 0: blurred hover (ghosts spread across the stroke); slow = 1: crisp wing, real-time slow motion
function setWings(t, slow = 0, rate = 1) { for (const w of WINGS) { for (let i = 0; i < NG; i++) { const ph = (i / NG) * TAU + t * 3; wingPose(w.list[i], w.s, ph); w.list[i].visible = slow < 0.5; }
    w.crisp.visible = true; w.crisp.children[0].material.uniforms.uOp.value = slow >= 0.5 ? 1 : 0.75; w.crisp.children[0].material.transparent = slow < 0.5; wingPose(w.crisp, w.s, slow >= 0.5 ? t * TAU * rate : t * 37.0); } }
// hover pose helpers
function placeBird(x, y, z, yaw = 0, pitch = 0.65, t = 0) { BIRD.visible = true; BIRD.position.set(x, y + 0.02 * Math.sin(t * 5.3), z); BIRD.rotation.set(0, yaw, 0); BODY.rotation.set(0, 0, pitch + 0.03 * Math.sin(t * 3.1)); BODY.userData.tail.rotation.z = 0.15 * Math.sin(t * 4.0) - 0.25; }

// ---------------- rice grain (scale for the tag) ----------------
const RICE = new THREE.Mesh(new THREE.SphereGeometry(0.04, 24, 16), new THREE.MeshStandardMaterial({ color: '#f4efe2', roughness: 0.35, envMap: ENV, envMapIntensity: 0.4 })); RICE.scale.set(1.9, 0.75, 0.75); scene.add(RICE);

// ---------------- pulses (Bluetooth ping rings) ----------------
const PULSES = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.85, 2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(m); PULSES.push(m); }
function pulse(i, c, age, rMax = 1.2, w = 1) { const m = PULSES[i]; if (age < 0 || age > 1.6) { m.visible = false; return; } m.visible = true; m.position.copy(c); m.lookAt(cam.position); const r = 0.05 + rMax * eo(age / 1.6); m.scale.setScalar(r); m.material.opacity = (1 - age / 1.6) * 0.9 * w; }

// ---------------- phones ----------------
function phoneScreen() { const c = document.createElement('canvas'); c.width = 360; c.height = 720; return { c, x: c.getContext('2d'), tex: new THREE.CanvasTexture(c) }; }
const PHONES = new THREE.Group(); scene.add(PHONES); const PH = [];
for (let i = 0; i < 3; i++) { const g = new THREE.Group(); PHONES.add(g);
  const b = new THREE.Mesh(new RoundedBoxGeometry(0.5, 1.0, 0.05, 4, 0.06), new THREE.MeshStandardMaterial({ color: '#16181c', roughness: 0.35, metalness: 0.4, envMap: ENV, envMapIntensity: 0.8 })); g.add(b);
  const s = phoneScreen(); s.tex.colorSpace = THREE.SRGBColorSpace; const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.93), new THREE.MeshBasicMaterial({ map: s.tex, toneMapped: false })); scr.position.z = 0.0265; g.add(scr); PH.push({ g, s }); }
function drawScreen(s, on, t, label) { const x = s.x; x.fillStyle = '#0d1520'; x.fillRect(0, 0, 360, 720);
  // a little map: coast-ish blobs + a ping
  x.fillStyle = '#1d3a2a'; x.beginPath(); x.ellipse(120, 360, 160, 260, 0.3, 0, TAU); x.fill(); x.fillStyle = '#16304a'; x.fillRect(250, 0, 110, 720);
  x.fillStyle = '#e8eef5'; x.font = '600 26px Inter'; x.textAlign = 'center'; x.fillText(on ? 'Señal recibida' : 'Buscando…', 180, 70);
  if (on) { const k = (t * 1.2) % 1; x.strokeStyle = `rgba(110,200,255,${1 - k})`; x.lineWidth = 6; x.beginPath(); x.arc(180, 380, 20 + 90 * k, 0, TAU); x.stroke(); x.fillStyle = '#ffb15c'; x.beginPath(); x.arc(180, 380, 16, 0, TAU); x.fill();
    x.fillStyle = '#ffffff'; x.font = '800 30px Mont'; x.fillText(label, 180, 600); x.font = '600 22px Inter'; x.fillStyle = '#9fd4ff'; x.fillText('Bluetooth · colibrí', 180, 640); }
  s.tex.needsUpdate = true; }

// ---------------- the globe for the route ----------------
const ER = 6.371;
const EARTH = new THREE.Group(); scene.add(EARTH);
const EMESH = new THREE.Mesh(new THREE.SphereGeometry(ER, 192, 144), new THREE.ShaderMaterial({ uniforms: { uDay: { value: T_DAY }, uSpec: { value: T_SPEC }, uCloud: { value: T_CLOUD }, uSun: { value: V3(-0.3, 0.6, 1).normalize() } },
  vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform sampler2D uDay, uSpec, uCloud; uniform vec3 uSun; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
    void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float d = dot(n, uSun);
      vec3 day = texture2D(uDay, vUv).rgb; float sea = texture2D(uSpec, vUv).r; float cl = texture2D(uCloud, vUv).r;
      vec3 col = day*(0.25 + 1.0*max(d, 0.)); col = mix(col, vec3(0.9)*(0.3 + 0.8*max(d,0.)), cl*0.45);
      float fr = pow(1.0 - max(dot(n, v), 0.), 3.0); col += vec3(0.3,0.55,1.0)*fr*0.8; gl_FragColor = vec4(col, 1.0); }` })); EARTH.add(EMESH);
const EATM = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.03, 96, 64), new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `varying vec3 vN; varying vec3 vW; void main(){ vec3 v = normalize(cameraPosition - vW); float r = dot(-normalize(vN), v); float a = pow(clamp(1.0 - r, 0., 1.), 1.5)*smoothstep(0.0, 0.3, r); gl_FragColor = vec4(vec3(0.35,0.6,1.0)*a*1.4, 1.0); }` })); EARTH.add(EATM);
function llPos(lat, lon, r = ER) { const ph = (lon + 180) * Math.PI / 180, th = (90 - lat) * Math.PI / 180; return V3(-Math.cos(ph) * Math.sin(th) * r, Math.cos(th) * r, Math.sin(ph) * Math.sin(th) * r); }
// approximate route (schematic): Lillian (Alabama) → west across northern Mexico → north along the Pacific coast → Juneau (Alaska)
const WP = [[30.4, -87.4], [29.6, -91.5], [29.0, -96.5], [28.6, -101.5], [29.3, -106.5], [30.6, -111.5], [32.4, -115.6], [34.3, -119.4], [37.2, -122.4], [40.6, -124.2], [44.5, -124.1], [48.2, -124.7], [51.5, -128.2], [54.6, -131.2], [57.0, -134.0], [58.3, -134.4]];
const ROUTE_CURVE = new THREE.CatmullRomCurve3(WP.map(([a, b]) => llPos(a, b, ER * 1.004)));
const ROUTE = new THREE.Mesh(new THREE.TubeGeometry(ROUTE_CURVE, 700, 0.022, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.1, 0.35), toneMapped: false })); EARTH.add(ROUTE); const ROUTE_TOT = ROUTE.geometry.index.count;
const HEAD = pointCloud(1, () => ({ p: [0, 0, 0], c: [3, 2.0, 0.9], s: 1 }), 0.35, 1); EARTH.add(HEAD);
// previous record (2010, banded in Florida, found in Alaska): drawn only as a dashed comparison length in the overlay
function aimGlobe(lat, lon, dir) { EMESH.parent.quaternion.setFromUnitVectors(llPos(lat, lon).normalize(), dir.clone().normalize()); }

// ---------------- timeline ----------------
function hookShot(t) { // t∈[0,4.5] (and t<0 for the loop tail)
  GARDEN.visible = true; FLOWERS.visible = true; placeBird(0.15, 0.25, 0, 0.15, 0.62, t + 10); setWings(t);
  const k = eo(seg(t, 0, 1.2)); look(...LV([1.0, 0.05, 3.4, 0.2, 0.35, 0], [0.7, 0.15, 2.3, 0.25, 0.4, 0], k), 40);
}
function hideAll() { for (const o of [BIRD, GARDEN, FLOWERS, RICE, PHONES, EARTH, HEAD, ...PULSES]) o.visible = false; SKY.visible = false; BAND.visible = false; }
let STATE = {};
function update(t) {
  hideAll(); STATE = {}; bloom.strength = 0.25; renderer.toneMappingExposure = 1.0; GARDEN.material.uniforms.uT.value = t; BIRD.scale.setScalar(1); FLOWERS.position.set(0, 0, 0);
  if (t < 4.5) hookShot(t);
  else if (t < 7.7) {                                                   // B: phones of strangers pick it up
    GARDEN.visible = true; PHONES.visible = true; placeBird(lerp(-1.4, 1.5, seg(t, 4.5, 7.7)), 0.45, -0.6, 0, 0.25, t); setWings(t);
    const k = seg(t, 4.5, 7.7); const P = [[-0.85, -0.35, 0.3, 0.3], [0.1, -0.55, 0.6, -0.1], [0.95, -0.3, 0.2, -0.35]];
    PH.forEach((p, i) => { p.g.visible = true; p.g.scale.setScalar(1); p.g.position.set(P[i][0], P[i][1], P[i][2]); p.g.rotation.set(-0.35, P[i][3], 0.05 * i); const on = t > 5.2 + i * 0.55; drawScreen(p.s, on, t, ['Alabama', 'Texas', 'California'][i]); });
    for (let i = 0; i < 3; i++) pulse(i, BIRD.position, t - (4.9 + i * 0.55), 1.3);
    look(lerp(-0.2, 0.2, k), lerp(0.5, 0.35, k), lerp(6.4, 5.9, k), 0, -0.25, 0, 42);
  } else if (t < 9.95) {                                                // C: portrait — male rufous hummingbird (real photo cut-out)
    GARDEN.visible = true; FLOWERS.visible = true; placeBird(0, 0.2, 0, lerp(0.5, 0.2, eio(seg(t, 7.7, 9.95))), 0.55, t); setWings(t);
    const k = seg(t, 7.7, 9.95); look(lerp(0.2, 0.5, k), 0.15, 1.7, 0.25, 0.32, 0, 40);
  } else if (t < 17.45) {                                               // D: the tag on its back, a rice grain for scale
    GARDEN.visible = true; placeBird(0, 0, 0, 0, 0.3, t); setWings(t + 0.37);
    const k = eio(seg(t, 9.95, 12.6)); const tagW = BODY.userData.tag.getWorldPosition(new THREE.Vector3()); STATE.tag = tagW;
    if (t > 14.3) { RICE.visible = true; const r = eo(seg(t, 15.95, 16.5)); RICE.position.copy(tagW).add(V3(0.0, 0.03 + 0.25 * (1 - r), 0.075)); RICE.rotation.set(0, 0.3, 0.1); RICE.scale.set(0.95 * r + 0.001, 0.4 * r + 0.001, 0.4 * r + 0.001); STATE.rice = RICE.position.clone(); }
    const far = [-0.9, 0.9, 2.4, 0.05, 0.15, 0], near = [-0.25, 0.75, 1.25, tagW.x + 0.12, tagW.y - 0.08, tagW.z]; look(...LV(far, near, k), 40);
  } else if (t < 20.8) {                                                // E: no battery — the solar cell catches the sun
    GARDEN.visible = true; placeBird(0, 0, 0, 0, 0.3, t); setWings(t + 0.37); const tagW = BODY.userData.tag.getWorldPosition(new THREE.Vector3()); STATE.tag = tagW;
    BODY.userData.cell.material.emissiveIntensity = 0.6 + 1.6 * Math.exp(-Math.pow((t - 18.6) * 2.0, 2)); bloom.strength = 0.45;
    const k = seg(t, 17.45, 20.8); const a = lerp(-0.6, 0.4, k); look(tagW.x + Math.sin(a) * 0.85, tagW.y + 0.5, tagW.z + Math.cos(a) * 0.85, tagW.x + 0.1, tagW.y - 0.08, tagW.z, 40);
  } else if (t < 26.75) {                                               // F: every 3 seconds, a Bluetooth ping — a phone nearby logs it
    GARDEN.visible = true; placeBird(0, 0.25, 0, 0.3, 0.55, t); setWings(t); const tagW = BODY.userData.tag.getWorldPosition(new THREE.Vector3()); STATE.tag = tagW;
    for (let i = 0; i < 2; i++) { const t0 = 21.0 + i * 3.0; pulse(i, tagW, t - t0, 2.6); pulse(i + 2, tagW, t - t0 - 0.25, 2.6, 0.6); } STATE.ping = [21.0, 24.0];
    PHONES.visible = t > 22.9; PH.forEach((p, i) => { p.g.visible = i === 1; }); const ph = PH[1]; ph.g.position.set(0.55, -0.66, 0.3); ph.g.rotation.set(-0.25, -0.35, 0.05); drawScreen(ph.s, t > 24.3, t, 'Señal recibida'); ph.g.scale.setScalar(0.62 * eo(seg(t, 22.9, 23.4)) + 0.001);
    const k = seg(t, 20.8, 26.75); look(lerp(-0.4, 0.0, k), lerp(0.55, 0.45, k), lerp(2.6, 3.0, k), 0.15, lerp(0.25, 0.0, k), 0.2, 42);
  } else if (t < 40.4) {                                                // G + H1: the route on the globe
    EARTH.visible = true; SKY.visible = true; BAND.visible = true; HEAD.visible = true; bloom.strength = 0.5;
    aimGlobe(43, -103, V3(0, 0.05, 1)); EARTH.position.set(0, 0, 0);
    const u = t < 28.2 ? 0 : eio(clamp((t - 28.2) / 8.4)); ROUTE.geometry.setDrawRange(0, Math.max(0, Math.floor(ROUTE_TOT * u / 3) * 3)); const hp = ROUTE_CURVE.getPointAt(Math.max(0.0005, u)); HEAD.position.copy(hp); STATE.u = u; STATE.head = EARTH.localToWorld(hp.clone());
    const k = seg(t, 26.75, 40.4); const d = lerp(19.6, 17.8, eio(seg(t, 26.75, 30))) + 0.8 * seg(t, 36.6, 40.4); look(lerp(0.4, -0.3, k), lerp(-0.5, 0.2, k), d, 0, -0.1, 0, 40);
  } else if (t < 44.35) {                                               // H2: slow motion — the wings, dozens of beats a second
    GARDEN.visible = true; FLOWERS.visible = true; placeBird(0, 0.25, 0, 0.1, 0.6, t); setWings(t, 1, 0.45);
    const k = seg(t, 40.4, 44.35); look(lerp(0.0, 0.3, k), lerp(0.45, 0.4, k), lerp(1.9, 1.7, k), 0.15, 0.35, 0, 42);
  } else if (t < 48.05) {                                               // I: the record — bird hovering at a flower, comparison bars in overlay
    GARDEN.visible = true; FLOWERS.visible = true; placeBird(-0.4, 0.62, 0.05, -0.15, 0.5, t); setWings(t);
    const k = seg(t, 44.35, 48.05); look(lerp(0.3, 0.0, k), lerp(0.5, 0.6, k), lerp(3.6, 3.3, k), -0.4, 0.85, 0, 40);
  } else if (t < 51.45) {                                               // J: question
    GARDEN.visible = true; FLOWERS.visible = true; placeBird(-0.4, 0.62, 0.05, -0.15, 0.5, t); setWings(t);
    const k = seg(t, 48.05, 51.45); look(lerp(0.0, -0.2, k), lerp(0.6, 0.7, k), lerp(3.3, 3.1, k), -0.4, 0.95, 0, 40);
  } else {                                                              // K: back to the opening frame
    hookShot(t - DUR); const k = eio(seg(t, 51.45, 53.0)); if (k < 1) { const c0 = cam.position.clone(); cam.position.lerp(c0.clone().add(V3(1.2, 0.6, 1.4)), 1 - k); cam.lookAt(0.15, 0.3, 0); cam.updateMatrixWorld(); }
  }
}
