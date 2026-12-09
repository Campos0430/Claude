// ================= «Ve los ojos de su gata en caras humanas» =================
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
SKY.visible = false; BAND.visible = false;
// ---------- CPU noise ----------
const h3 = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
function n3(x, y, z) { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi; const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const c = (i, j, k) => h3(xi + i, yi + j, zi + k);
  return lerp(lerp(lerp(c(0, 0, 0), c(1, 0, 0), u), lerp(c(0, 1, 0), c(1, 1, 0), u), v), lerp(lerp(c(0, 0, 1), c(1, 0, 1), u), lerp(c(0, 1, 1), c(1, 1, 1), u), v), w); }
const f3 = (x, y, z) => n3(x, y, z) * 0.55 + n3(x * 2.1, y * 2.1, z * 2.1) * 0.3 + n3(x * 4.3, y * 4.3, z * 4.3) * 0.15;
const G2 = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2) / (2 * sx * sx) - ((y - cy) ** 2) / (2 * sy * sy));

// ================= EYE SHADER (human ↔ cat), drawn on the front of a sphere =================
const EYE_GLSL = /* glsl */`
uniform float uCat, uPupil, uOpen, uFur, uT, uProj, uK; uniform vec3 uSkin, uIrisH, uIrisC;
varying vec3 vL; varying vec3 vN; varying vec3 vW;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
void main(){
  vec3 n = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  vec2 p = vL.xy * uK / max(0.35, vL.z + 0.65);          // front projection of the eyeball
  // almond aperture: human = wide, flatter; cat = rounder, tilted up at the outer corner
  float tilt = mix(0.0, 0.22, uCat) * sign(p.x) * -1.0;
  vec2 q = vec2(p.x, p.y - tilt*p.x);
  float w = mix(0.92, 0.86, uCat), h = mix(0.66, 0.66, uCat) * uOpen;
  float lid = q.y*q.y - h*h*(1.0 - pow(abs(q.x)/w, mix(2.0, 1.6, uCat)));
  float inside = 1.0 - smoothstep(-0.004, 0.006, lid);
  float rim = smoothstep(-0.02, 0.0, lid) * (1.0 - smoothstep(0.0, 0.03, lid));
  // iris & pupil
  float r = length(p);
  float rI = mix(0.55, 0.9, uCat);
  float pr = mix(0.26, 0.44, uCat) * uPupil;
  vec2 pp = vec2(p.x / mix(1.0, mix(0.35, 1.0, uPupil), uCat), p.y);   // cat pupil narrows into a slit when small
  float pupil = 1.0 - smoothstep(pr - 0.015, pr + 0.01, length(pp));
  float ang = atan(p.y, p.x);
  float fib = 0.65 + 0.35*vnoise(vec2(ang*14.0, r*9.0));
  vec3 iris = mix(uIrisH, uIrisC, uCat) * fib * mix(0.75, 1.15, smoothstep(pr, rI, r));
  iris = mix(iris, iris*0.45, smoothstep(rI - 0.05, rI, r));
  float inIris = 1.0 - smoothstep(rI - 0.01, rI + 0.005, r);
  vec3 sclera = mix(vec3(0.97,0.96,0.94), vec3(0.85,0.75,0.55), uCat) * (0.85 + 0.15*(1.0 - r));
  vec3 eye = mix(sclera, iris, inIris); eye = mix(eye, vec3(0.01), pupil); float pupilM = pupil;
  // lighting for the wet eye: diffuse + sharp highlight
  vec3 Ld = normalize(vec3(0.4, 0.7, 0.8));
  float dif = 0.45 + 0.55*max(dot(n, Ld), 0.0);
  float spec = pow(max(dot(reflect(-Ld, n), V), 0.0), 120.0);
  eye = eye*dif + vec3(1.0)*spec*1.6; float cl = 1.0 - smoothstep(0.06, 0.09, length(p - vec2(-0.16, 0.2))); eye = mix(eye, vec3(1.2), cl*inside*(1.0-uFur*0.0));
  // outside the aperture: plaster (or tabby fur on the macro shot)
  float sh = 0.78 + 0.22*max(dot(n, normalize(vec3(0.3, 0.8, 0.6))), 0.0);
  vec3 skin = uSkin * sh;
  if (uFur > 0.0) { float s = 0.5 + 0.5*sin((vL.x*1.0 + vnoise(vL.xy*3.0)*0.6)*14.0); float f = vnoise(vec2(atan(vL.y,vL.x)*40.0, length(vL.xy)*60.0)); skin = mix(skin, mix(vec3(0.22,0.2,0.18), vec3(0.62,0.58,0.52), s) * (0.6 + 0.5*f) * sh, uFur); }
  vec3 col = mix(skin, eye, inside);
  col = mix(col, mix(skin*0.55, vec3(0.04,0.03,0.03), uCat), rim*0.85);
  // projector tint: the cat features arrive as warm light
  col += vec3(0.12,0.08,0.0) * uProj * inside * (1.0 - pupilM);
  gl_FragColor = vec4(col, 1.0);
}`;
function eyeMat() { return new THREE.ShaderMaterial({ uniforms: { uK: { value: 1.6 }, uCat: { value: 0 }, uPupil: { value: 0.6 }, uOpen: { value: 1 }, uFur: { value: 0 }, uT: { value: 0 }, uProj: { value: 0 }, uSkin: { value: new THREE.Color('#e9e4dc') }, uIrisH: { value: new THREE.Color(0.35, 0.22, 0.12) }, uIrisC: { value: new THREE.Color(0.72, 0.6, 0.1) } },
  vertexShader: `varying vec3 vL; varying vec3 vN; varying vec3 vW; void main(){ vL = normalize(position); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: EYE_GLSL }); }

// ---------- cosy pastel room ----------
scene.background = new THREE.Color('#f6e6d8');
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const sun = new THREE.DirectionalLight('#fff4e4', 2.4); sun.position.set(5, 9, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 6; Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -0.0015; scene.add(sun); scene.add(sun.target);
const hemi = new THREE.HemisphereLight('#fff6ee', '#e3b9a0', 1.3); scene.add(hemi);
const rim = new THREE.DirectionalLight('#c8dcff', 0.8); rim.position.set(-6, 4, -6); scene.add(rim);
const ROOM = new THREE.Group(); scene.add(ROOM);
{ const fl = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#e9c9a8', roughness: 0.9 })); fl.rotation.x = -Math.PI / 2; fl.position.y = -3.3; fl.receiveShadow = true; ROOM.add(fl);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), new THREE.MeshStandardMaterial({ color: '#f3dcc8', roughness: 1 })); wall.position.set(0, 10, -7); wall.receiveShadow = true; ROOM.add(wall);
  // a window with soft daylight and a couple of frames on the wall
  const win = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.2), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.15, 1.12, 1.05) })); win.position.set(-4.2, 2.4, -6.95); ROOM.add(win);
  const fr = new THREE.Mesh(new THREE.BoxGeometry(3.5, 4.5, 0.12), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 })); fr.position.set(-4.2, 2.4, -7.02); ROOM.add(fr);
  for (const [x, y, c] of [[3.2, 3.2, '#f2a65a'], [5.0, 2.2, '#7cc4b4']]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 0.08), new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 })); p.position.set(x, y, -6.95); ROOM.add(p); }
  const rug = new THREE.Mesh(new THREE.CircleGeometry(5, 64), new THREE.MeshStandardMaterial({ color: '#d98b6f', roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.y = -3.29; rug.receiveShadow = true; ROOM.add(rug);
  const plant = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.9, 32), new THREE.MeshStandardMaterial({ color: '#c96f4a', roughness: 0.7 })); pot.position.y = -2.85; plant.add(pot);
  for (let i = 0; i < 7; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 16), new THREE.MeshStandardMaterial({ color: '#5fae6b', roughness: 0.7 })); l.scale.set(0.5, 1.4, 0.25); const a = i / 7 * TAU; l.position.set(Math.cos(a) * 0.3, -1.7 + (i % 2) * 0.3, Math.sin(a) * 0.3); l.rotation.set(Math.sin(a) * 0.5, a, Math.cos(a) * 0.5); plant.add(l); }
  plant.position.set(5.2, 0, -4.5); ROOM.add(plant); ROOM.traverse(o => { if (o.isMesh) o.castShadow = true; }); fl.castShadow = false; wall.castShadow = false; }
const SPARK = pointCloud(240, (i) => { const R = mulberry(50 + i); return { p: [(R() - .5) * 3, (R() - .5) * 3, (R() - .5) * 1.5], c: [1.4, 1.1, 0.5].map(v => v * (0.4 + R() * 0.6)), s: 0.6 + R() }; }, 0.09, 1); scene.add(SPARK); SPARK.visible = false;
function sparkAt(p, k) { SPARK.visible = k > 0.01 && k < 0.99; SPARK.position.copy(p); SPARK.material.uniforms.uScale.value = 0.3 + 1.2 * k; SPARK.material.uniforms.uOp.value = Math.sin(Math.PI * k); }
const std = (c, r = 0.6) => new THREE.MeshStandardMaterial({ color: c, roughness: r });

// ================= CARTOON PERSON =================
const SKINS = ['#f2c7a5', '#d9a07a', '#8d5a3b', '#f6d2b8', '#b87850'], HAIRS = ['#3b2a20', '#1d1a1a', '#c4672f', '#e0b45a', '#6b4a3a'], SHIRTS = ['#4f8fd9', '#e0605a', '#5cb88a', '#f0b23c', '#9a6fd1'];
function makeToon(i = 0, o = {}) {
  const g = new THREE.Group(); const skin = SKINS[(o.skin ?? i) % 5], hairC = HAIRS[(o.hair ?? i) % 5], shirt = SHIRTS[(o.shirt ?? i) % 5];
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), std(skin, 0.55)); head.scale.set(1, 0.95, 0.92); g.add(head);
  const style = o.style ?? (i % 3);
  if (style === 0) { const h = new THREE.Mesh(new THREE.SphereGeometry(1.05, 64, 32, 0, TAU, 0, 1.25), std(hairC, 0.7)); h.rotation.x = -0.35; h.position.y = 0.04; g.add(h); }
  else if (style === 1) { const h = new THREE.Mesh(new THREE.SphereGeometry(1.08, 64, 32, 0, TAU, 0, 1.9), std(hairC, 0.7)); h.rotation.x = -0.75; h.position.set(0, 0.0, -0.06); g.add(h); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 24), std(hairC, 0.7)); b.position.set(0, 1.0, -0.45); g.add(b); }
  else { const R = mulberry(77 + i); for (let k = 0; k < 46; k++) { const a = R() * TAU, z = R() * 0.85 + 0.1; const r = Math.sqrt(1 - z * z); const c = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), std(hairC, 0.8)); const d = V3(Math.cos(a) * r, z, Math.sin(a) * r); if (d.z > 0.45 && d.y < 0.75) continue; c.position.copy(d.multiplyScalar(1.0)); g.add(c); } }
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.2, 24, 16), std(skin, 0.55)); ear.scale.set(0.6, 1, 0.8); ear.position.set(s * 0.98, -0.05, 0); g.add(ear); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.13, 24, 16), std(new THREE.Color(skin).multiplyScalar(0.9), 0.5)); nose.position.set(0, -0.12, 0.9); g.add(nose);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 10, 32, Math.PI), std('#8c2f39', 0.5)); mouth.position.set(0, -0.36, 0.83); mouth.rotation.set(0.25, 0, Math.PI); g.add(mouth);
  const blushM = new THREE.MeshBasicMaterial({ color: '#ff8f8f', transparent: true, opacity: 0.35, depthWrite: false });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), blushM); b.position.set(s * 0.55, -0.22, 0.76); b.lookAt(V3(s * 1.3, -0.3, 2.0)); g.add(b); }
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.78, 0.9, 12, 32), std(shirt, 0.7)); body.position.y = -1.95; body.scale.set(1, 1, 0.8); g.add(body);
  const em = eyeMat(); em.uniforms.uSkin.value.set(skin); const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.29, 64, 48), em); e.position.set(s * 0.36, 0.08, 0.58); e.rotation.y = s * 0.1; g.add(e); eyes.push(e); }
  // the cat's features that the brain pastes on: tabby stripes on the forehead and cheeks (dark rounded dashes)
  const stripes = new THREE.Group(); g.add(stripes); const sm = std(new THREE.Color(skin).multiplyScalar(0.45), 0.6);
  const dash = (x, y, z, rz, L) => { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, L, 6, 12), sm); d.position.set(x, y, z); d.lookAt(V3(x * 2, y * 2, z * 2)); d.rotateX(Math.PI / 2); d.rotateZ(rz); stripes.add(d); };
  dash(0, 0.46, 0.84, 0, 0.18); dash(-0.2, 0.43, 0.84, 0.25, 0.15); dash(0.2, 0.43, 0.84, -0.25, 0.15);
  for (const s of [-1, 1]) { dash(s * 0.78, -0.05, 0.52, s * 1.35, 0.2); dash(s * 0.74, -0.22, 0.55, s * 1.25, 0.16); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { em, eyes, stripes, mouth, curls: null };
  return g;
}
function setCat(h, cat, pupil = 0.6, proj = 0, stripe = 0) { const u = h.userData; u.em.uniforms.uCat.value = cat; u.em.uniforms.uPupil.value = pupil; u.stripes.visible = stripe > 0.02; u.stripes.scale.setScalar(Math.max(0.01, eo(stripe))); }
function addPoodle(h) { const c = new THREE.Group(); const R = mulberry(9); const m = std('#fbf7f0', 0.9);
  for (let k = 0; k < 40; k++) { const a = R() * TAU, z = 0.35 + R() * 0.65; const r = Math.sqrt(1 - z * z); const d = V3(Math.cos(a) * r, z, Math.sin(a) * r); const s = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 12), m); s.position.copy(d.multiplyScalar(1.1)); c.add(s); }
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), m); ear.scale.set(0.55, 1.2, 0.6); ear.position.set(s * 1.05, -0.2, -0.05); c.add(ear); }
  h.add(c); h.userData.curls = c; c.visible = false; return c; }

// ================= LUNA, the grey tabby =================
function makeCat() {
  const g = new THREE.Group(); const fur = std('#9b958c', 0.8), dark = std('#4d4843', 0.8), white = std('#f4f1ec', 0.8), pink = std('#f19aa6', 0.5);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 64), fur); head.scale.set(1.1, 0.9, 0.9); g.add(head);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.7, 32), fur); ear.position.set(s * 0.6, 0.85, -0.05); ear.rotation.z = -s * 0.35; g.add(ear);
    const inn = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.45, 24), pink); inn.position.set(s * 0.58, 0.8, 0.1); inn.rotation.z = -s * 0.35; g.add(inn); }
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), white); m.position.set(s * 0.2, -0.3, 0.72); m.scale.set(1, 0.8, 0.8); g.add(m); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), pink); nose.scale.set(1.3, 0.8, 0.8); nose.position.set(0, -0.12, 0.9); g.add(nose);
  const wm = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), wm); w.position.set(s * 0.65, -0.28 + k * 0.07, 0.75); w.rotation.z = Math.PI / 2 + s * k * 0.12; g.add(w); }
  const stripes = new THREE.Group(); g.add(stripes);
  const dash = (x, y, z, rz, L) => { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, L, 6, 12), dark); d.position.set(x, y, z); d.lookAt(V3(x * 2, y * 2, z * 2)); d.rotateX(Math.PI / 2); d.rotateZ(rz); stripes.add(d); };
  dash(0, 0.55, 0.7, 0, 0.25); dash(-0.22, 0.52, 0.71, 0.3, 0.2); dash(0.22, 0.52, 0.71, -0.3, 0.2);
  for (const s of [-1, 1]) { dash(s * 0.85, 0.05, 0.42, s * 1.35, 0.22); dash(s * 0.82, -0.12, 0.45, s * 1.25, 0.18); }
  const body = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), fur); body.scale.set(0.95, 1.0, 1.25); body.position.set(0, -1.45, -0.6); g.add(body);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16), white); p.scale.set(1, 0.6, 1.3); p.position.set(s * 0.45, -2.3, 0.35); g.add(p); }
  const tailPts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; tailPts.push(V3(0.9 + 0.6 * u, -2.2 + 1.6 * u * u, -1.4 + 0.4 * Math.sin(u * 3))); }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(tailPts), 40, 0.16, 12), fur); g.add(tail);
  const em = eyeMat(); em.uniforms.uSkin.value.set('#9b958c'); em.uniforms.uCat.value = 1; em.uniforms.uPupil.value = 0.7; const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.28, 64, 48), em); e.position.set(s * 0.42, 0.12, 0.56); e.rotation.y = s * 0.15; g.add(e); eyes.push(e); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData = { em, eyes, stripes, tail }; return g;
}
// ================= BRAIN (right temporal lobe) =================
const BRAIN = new THREE.Group(); scene.add(BRAIN);
const brainU = { uHi: { value: 0 }, uCut: { value: 0 } };
const brainMat = new THREE.MeshPhysicalMaterial({ vertexColors: true, color: 0xffffff, roughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.15, sheenColor: new THREE.Color(0xffd0d0), side: THREE.DoubleSide });
brainMat.onBeforeCompile = (s) => { Object.assign(s.uniforms, brainU);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB = position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
    varying vec3 vB; uniform float uHi, uCut; float bh(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }`)
   .replace('#include <color_fragment>', `#include <color_fragment>
    float tl = smoothstep(0.35, 0.65, vB.x) * smoothstep(-0.02, -0.18, vB.y) * smoothstep(-0.85, -0.55, vB.y) * smoothstep(0.75, 0.45, vB.z) * smoothstep(-0.95, -0.65, vB.z);
    float cutR = smoothstep(0.4, 0.62, vB.x) * smoothstep(-0.12, -0.22, vB.y) * smoothstep(-0.7, -0.6, vB.y) * smoothstep(0.05, -0.05, vB.z) * smoothstep(-0.75, -0.62, vB.z);
    if (cutR > 0.5 && bh(floor(vB*60.0)) < uCut) discard;
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.55, 0.15), tl*uHi*0.75);`)
   .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(1.0,0.45,0.1)*tl*uHi*0.35;'); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const ssr = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
function hemiMesh(side) { const g = new THREE.SphereGeometry(1, 200, 150); const p = g.attributes.position, col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let X = x * 0.86, Y = y * 0.8, Z = z * 1.25; if (side * X < 0) X = -side * 0.16 * Math.pow(Math.abs(x), 0.12);
    if (Y < -0.15) { Y *= lerp(1, 0.82, ssr(-0.15, -0.8, y)); }
    // temporal lobe bulge low on the side
    if (side * x > 0.3 && y < -0.1) { Y -= 0.08 * ssr(0.3, 0.9, side * x) * ssr(-0.1, -0.5, y); }
    const len = Math.hypot(x, y, z), nx = x / len, ny = y / len, nz = z / len;
    const w = f3(x * 1.3 + 7 * side, y * 1.3, z * 1.3); const v = f3(x * 2.6 + w * 1.8 + side * 3, y * 2.6 + w * 1.8, z * 2.6 - w * 1.8);
    const band = Math.abs(2 * ((v * 7) % 1) - 1); const gy = ssr(0.05, 0.55, band); const d = 0.065 * gy - 0.02;
    p.setXYZ(i, X + (side * x < 0 ? 0 : nx * d) + side * 0.165, Y + ny * d + 0.05, Z + nz * d);
    col.set(mix3([0.42, 0.2, 0.24], [0.9, 0.66, 0.66], gy), i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, brainMat); }
BRAIN.add(hemiMesh(-1), hemiMesh(1));
{ const cg = new THREE.SphereGeometry(0.55, 64, 48); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const d = 0.025 * Math.abs(Math.sin(y * 40 + x * 3)); p.setXYZ(i, x * 1.35 * (1 + d), y * 0.7 * (1 + d), z * 0.85 * (1 + d)); } cg.computeVertexNormals();
  cg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cg.attributes.position.count * 3).fill(0.75), 3)); const cb = new THREE.Mesh(cg, brainMat); cb.position.set(0, -0.62, -0.95); BRAIN.add(cb);
  const stg = new THREE.CylinderGeometry(0.15, 0.1, 0.7, 24); stg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(stg.attributes.position.count * 3).fill(0.8), 3)); const st = new THREE.Mesh(stg, brainMat); st.position.set(0, -0.82, -0.4); st.rotation.x = 0.35; BRAIN.add(st); }
// arteriovenous malformation: a tangle of red vessels on the right temporal surface
const AVM = new THREE.Group(); BRAIN.add(AVM);
{ const R = mulberry(5); const mat = new THREE.MeshStandardMaterial({ color: '#b0101a', emissive: '#ff2030', emissiveIntensity: 0.6, roughness: 0.35 });
  for (let k = 0; k < 9; k++) { const pts = []; let q = V3(0.98, -0.32, -0.3); for (let i = 0; i < 9; i++) { pts.push(q.clone()); q = q.clone().add(V3((R() - 0.5) * 0.08, (R() - 0.5) * 0.18, (R() - 0.5) * 0.22)); q.x = 0.95 + 0.06 * R(); }
    AVM.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.012 + R() * 0.012, 8), mat)); } }


// ================= cast =================
const KARL = makeToon(0, { style: 0, skin: 3, hair: 0, shirt: 0 }); scene.add(KARL);
const LUNA = makeCat(); scene.add(LUNA);
const FAM = [makeToon(1, { style: 1, skin: 1, hair: 1, shirt: 1 }), makeToon(2, { style: 2, skin: 2, hair: 2, shirt: 2 }), makeToon(3, { style: 0, skin: 0, hair: 3, shirt: 3 })]; FAM.forEach(h => scene.add(h));
// memory: a thought bubble full of little remembered eyes
const MEM = new THREE.Group(); scene.add(MEM); const MEMS = [];
{ const bub = new THREE.Mesh(new THREE.SphereGeometry(2.1, 64, 48), new THREE.MeshPhysicalMaterial({ color: '#dff1ff', transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false })); bub.scale.set(1.25, 0.9, 0.6); MEM.add(bub);
  for (const [x, y, r] of [[-1.2, -1.9, 0.28], [-0.7, -2.5, 0.18]]) { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), bub.material); b.position.set(x, y, 0); MEM.add(b); }
  const R = mulberry(9); for (let i = 0; i < 16; i++) { const m = eyeMat(); m.uniforms.uSkin.value.set('#ffffff'); m.uniforms.uCat.value = i % 2; m.uniforms.uPupil.value = 0.5 + R() * 0.4; m.uniforms.uIrisH.value.setRGB(0.15 + R() * 0.3, 0.12 + R() * 0.3, 0.1 + R() * 0.4);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.29, 48, 32), m); const c = i % 4, r = Math.floor(i / 4); e.userData.home = V3((c - 1.5) * 0.95 + (R() - .5) * 0.2, (r - 1.5) * 0.62, 0.3); e.userData.ph = R() * TAU; MEM.add(e); MEMS.push(e); } }
// bus (1986)
const BUS = new THREE.Group(); scene.add(BUS); const BUSH = [];
{ const wall = std('#ffd56b', 0.8), seatM = std('#3fa7a0', 0.7);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, 34), std('#8a8f99', 0.9)); fl.position.set(0, -2.3, -12); fl.receiveShadow = true; BUS.add(fl);
  const ce = new THREE.Mesh(new THREE.BoxGeometry(6, 0.1, 34), std('#fff3d6', 0.9)); ce.position.set(0, 3.0, -12); BUS.add(ce);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.1, 5.4, 34), wall); w.position.set(s * 3, 0.35, -12); BUS.add(w);
    for (let k = 0; k < 8; k++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.5), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.95, 1.2) })); win.position.set(s * 2.94, 1.2, 2 - k * 3.9); win.rotation.y = -s * Math.PI / 2; BUS.add(win); } }
  let n = 0; for (let r = 0; r < 6; r++) for (const s of [-1, 1]) { const seat = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 0.35), seatM); seat.position.set(s * 1.7, -1.1, -r * 3.4 - 0.9); seat.castShadow = true; BUS.add(seat);
    if (n < 10) { const h = makeToon(10 + n, { style: n % 3, skin: n, hair: n + 1, shirt: n + 2 }); h.scale.setScalar(0.55); h.position.set(s * 1.7, 0.55, -r * 3.4 - 0.45); addPoodle(h); BUS.add(h); BUSH.push(h); n++; } } }

// ================= timeline =================
const ALL = () => [KARL, LUNA, ...FAM, BRAIN, MEM, BUS, ROOM, SPARK];
function hideAll() { for (const o of ALL()) o.visible = false; }
function resetToon(h) { h.visible = true; h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); h.scale.setScalar(1); h.userData.eyes.forEach((e, i) => { e.position.set(i ? 0.36 : -0.36, 0.08, 0.58); e.scale.setScalar(1); e.visible = true; }); }
function roomLight() { scene.background.set('#f6e6d8'); sun.intensity = 2.4; hemi.intensity = 1.3; rim.intensity = 0.8; sun.position.set(5, 9, 8); sun.target.position.set(0, 0, 0); }
function bob(h, t, ph = 0) { h.position.y += 0.05 * Math.sin(t * 2.2 + ph); h.rotation.z = 0.04 * Math.sin(t * 1.3 + ph); }
let STATE = {};
// opening / loop shot: Karl with Luna's eyes and stripes, Luna peeking up at him
function hookShot(t) {
  roomLight(); ROOM.visible = true; resetToon(KARL); bob(KARL, t); const fl = (t > 1.55 && t < 1.75) ? 0 : 1; setCat(KARL, fl, 0.95, 0, fl);
  LUNA.visible = true; LUNA.position.set(1.3, -1.8, 2.0); LUNA.scale.setScalar(0.6); LUNA.rotation.set(0.15, -0.5, 0); LUNA.userData.em.uniforms.uCat.value = 1;
  const a = 0.3 - 0.1 * t, d = lerp(9.6, 8.6, eo(seg(t, 0, 1.2))); look(Math.sin(a) * d, 0.6, Math.cos(a) * d, 0.3, -0.1, 0, 40);
}
function update(t) {
  hideAll(); STATE = {}; bloom.strength = 0.15; renderer.toneMappingExposure = 1.0;
  if (t < 3.2) { hookShot(t); }
  else if (t < 5.4) {                                                 // A2: the family on the sofa-rug — cat eyes come and go
    roomLight(); ROOM.visible = true; [KARL, ...FAM].forEach((h, i) => { resetToon(h); h.position.set((i - 1.5) * 2.5, 0, -Math.abs(i - 1.5) * 0.6); h.rotation.y = -(i - 1.5) * 0.12; bob(h, t, i); const on = Math.abs((Math.sin(i * 12.9 + Math.floor(t * 5) * 7.3) * 43758.5) % 1) > 0.45 ? 1 : 0; setCat(h, on, 0.9, 0, on); });
    const k = seg(t, 3.2, 5.4); look(lerp(-1.5, 1.5, k), 0.8, lerp(13, 12, k), 0, -0.6, -0.5, 40);
  } else if (t < 7.0) {                                               // B1: "se llama Karl" — he waves hello (a little hop)
    roomLight(); ROOM.visible = true; resetToon(KARL); setCat(KARL, 0, 0.6, 0, 0); KARL.position.y = 0.25 * Math.abs(Math.sin((t - 5.4) * 4)) * (1 - seg(t, 5.4, 6.6)); KARL.rotation.y = 0.25 * Math.sin(t * 1.5);
    const k = seg(t, 5.4, 7.0); look(lerp(1.2, 0.6, k), 0.3, lerp(7.2, 6.4, k), 0, -0.6, 0, 40);
  } else if (t < 16.2) {                                              // B2/B3: the brain — malformation, then the right temporal lobe
    BRAIN.visible = true; scene.background.set('#f3e3f0'); sun.intensity = 2.2; sun.position.set(6, 5, 4); hemi.intensity = 1.0; rim.intensity = 1.0; bloom.strength = 0.25;
    AVM.visible = t < 11.4; AVM.children.forEach(m => m.material.emissiveIntensity = 0.4 + 0.5 * (0.5 + 0.5 * Math.sin(t * 6)));
    brainU.uHi.value = ss(seg(t, 11.0, 11.8)) * (0.75 + 0.25 * Math.sin(t * 4)); brainU.uCut.value = ss(seg(t, 11.9, 13.2)) * 0.95;
    BRAIN.rotation.set(0, 0.2 * Math.sin(t * 0.3), 0); const k = seg(t, 7.0, 16.2);
    const a = lerp(0.9, 1.5, eio(k)), d = lerp(9.5, 7.6, eio(seg(t, 7.0, 12.0))); look(Math.sin(a) * d, lerp(1.4, 0.5, k), Math.cos(a) * d, 0.2, -0.2, 0.65, 36);
    STATE.tl = BRAIN.localToWorld(V3(1.05, -0.4, -0.25)); STATE.avm = BRAIN.localToWorld(V3(1.0, -0.3, -0.3));
  } else if (t < 25.2) {                                              // C: Karl's family gets Luna's eyes, pupils, stripes — Luna on the rug
    roomLight(); ROOM.visible = true; const pup = lerp(0.55, 1.0, ss(seg(t, 22.5, 23.3)));
    FAM.forEach((h, i) => { resetToon(h); h.position.set((i - 1) * 2.6, 0, -0.4 * Math.abs(i - 1)); h.rotation.y = -(i - 1) * 0.15; bob(h, t, i); const d = i * 0.2; setCat(h, ss(seg(t, 19.3 + d, 19.9 + d)), pup, 0, ss(seg(t, 23.9 + d, 24.4 + d))); });
    LUNA.visible = true; LUNA.position.set(1.15, -1.95, 2.6); LUNA.scale.setScalar(0.55); LUNA.rotation.set(0, -0.25 + 0.1 * Math.sin(t), 0); LUNA.userData.em.uniforms.uCat.value = 1; LUNA.userData.em.uniforms.uPupil.value = pup * 0.8;
    const sk = seg(t, 19.3, 20.3); sparkAt(V3(0, 0.3, 1.2), sk);
    const k = seg(t, 16.2, 25.2); const z = lerp(13.5, 10.8, eio(seg(t, 16.2, 22.4))); look(lerp(1.2, 0.2, k), lerp(0.9, 0.4, k), z, 0, lerp(-0.8, -0.3, k), 0, 40);
    STATE.luna = LUNA.localToWorld(V3(0, 1.0, 0));
  } else if (t < 31.6) {                                              // D: Luna close-up — and then HER eyes turn human
    roomLight(); ROOM.visible = true; LUNA.visible = true; LUNA.position.set(0, 0, 0); LUNA.scale.setScalar(1); LUNA.rotation.set(0, 0.15 * Math.sin(t * 0.8), 0.05 * Math.sin(t * 1.3));
    const m = ss(seg(t, 28.6, 29.4)); LUNA.userData.em.uniforms.uCat.value = 1 - m; LUNA.userData.em.uniforms.uPupil.value = lerp(0.8, 0.6, m); sparkAt(V3(0, 0.2, 1.2), seg(t, 28.5, 29.6));
    const k = seg(t, 25.2, 31.6); look(lerp(0.6, -0.3, k), 0.2, lerp(6.0, 4.4, eio(k)), 0, -0.2, 0, 40);
  } else if (t < 35.0) {                                              // E1: only loose pieces — Karl's eyes boing out of his face
    roomLight(); ROOM.visible = true; resetToon(KARL); setCat(KARL, 1, 0.85, 0, 0); const k = seg(t, 32.0, 32.7); const b = k <= 0 ? 0 : 1 + Math.sin(k * 9) * Math.exp(-k * 4) * 0.25;
    KARL.userData.eyes.forEach((e, i) => { e.position.z += 1.1 * ss(k) * b; e.position.x += (i ? 1 : -1) * 0.4 * ss(k); e.position.y += 0.2 * ss(k); e.scale.setScalar(1 + 0.4 * ss(k)); });
    const a = lerp(0.45, 0.25, seg(t, 31.6, 35.0)); look(Math.sin(a) * 6.0, 0.6, Math.cos(a) * 6.0, 0, -0.3, 0.4, 40);
  } else if (t < 41.5) {                                              // E2: from memory to what he sees: two eyes fly out of the thought bubble into his face
    roomLight(); ROOM.visible = true; resetToon(KARL); KARL.position.set(-0.6, -1.0, 0); setCat(KARL, 0, 0.6, 0, 0); MEM.visible = true; MEM.position.set(0.9, 2.5, -0.5);
    MEMS.forEach((e, i) => { const h = e.userData.home; e.position.set(h.x + 0.05 * Math.sin(t * 1.5 + e.userData.ph), h.y + 0.05 * Math.cos(t * 1.7 + e.userData.ph), h.z); e.visible = !(i === 5 || i === 6) || t < 39.6; });
    KARL.userData.eyes.forEach(e => e.visible = t > 40.2);
    if (t > 39.6 && t < 40.3) { const u = eio(seg(t, 39.6, 40.25)); [5, 6].forEach((j, i) => { const e = MEMS[j]; e.visible = true; const tg = MEM.worldToLocal(KARL.localToWorld(V3(i ? 0.36 : -0.36, 0.08, 0.58))); e.position.lerpVectors(e.userData.home, tg, u); }); }
    if (t > 40.2) setCat(KARL, 1, 0.85, 0, 0); sparkAt(KARL.localToWorld(V3(0, 0.1, 1)), seg(t, 40.15, 41.0));
    const k = seg(t, 35.0, 41.5); look(lerp(-0.8, 0.4, k), lerp(0.8, 0.3, k), lerp(11.5, 9.0, eio(k)), 0.2, lerp(1.0, 0.4, k), 0, 40); STATE.mem = MEM.localToWorld(V3(-2.2, 1.6, 0));
  } else if (t < 49.3) {                                              // F: the bus, 1986 — poodle curls and ears pop on every passenger
    BUS.visible = true; scene.background.set('#cfe9ff'); sun.intensity = 1.4; sun.position.set(2, 8, 4); hemi.intensity = 1.6; rim.intensity = 0.4;
    BUSH.forEach((h, i) => { const d = i * 0.09; const c = seg(t, 44.7 + d, 45.0 + d); h.userData.curls.visible = c > 0; h.userData.curls.scale.setScalar(Math.max(0.01, eo(c) * (1 + 0.15 * Math.sin(c * 12) * (1 - c)))); setCat(h, 0, 0.7, 0, 0); h.position.y = 0.55 + 0.03 * Math.sin(t * 9 + i); });
    const k = seg(t, 41.5, 49.3); look(0, 1.1, lerp(5.0, 1.6, k), 0, -0.1, -14, 52);
  } else if (t < 52.8) {                                              // G: the question — Karl and Luna side by side, eyes cycling
    roomLight(); ROOM.visible = true; resetToon(KARL); KARL.position.set(-1.1, 0, 0); bob(KARL, t); const c = Math.floor(t * 2.2) % 2; setCat(KARL, c, 0.85, 0, c);
    LUNA.visible = true; LUNA.position.set(1.5, -1.2, 0.6); LUNA.scale.setScalar(0.65); LUNA.rotation.set(0, -0.3, 0); LUNA.userData.em.uniforms.uCat.value = 1 - c; LUNA.userData.em.uniforms.uPupil.value = 0.7;
    const a = lerp(-0.2, 0.1, seg(t, 49.3, 52.8)); look(Math.sin(a) * 9, 0.5, Math.cos(a) * 9, 0.2, -1.0, 0, 40);
  } else {                                                            // H: CTA, back into the opening frame (loop)
    hookShot(t - DUR); const k = eio(seg(t, 52.8, 57.6)); if (k < 1) { cam.position.lerp(V3(0, 1.0, 11), 1 - k); cam.lookAt(V3(0.3, -0.1 - 0.5 * (1 - k), 0)); cam.updateMatrixWorld(); }
  }
}
