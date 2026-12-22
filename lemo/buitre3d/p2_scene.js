// ================= «Buitres de la selva con ADN de cachalote» — king vulture by code, Osa rainforest, beach with a stranded sperm whale (units: metres) =================
await Promise.all(['800 40px Mont', '900 40px Mont', '600 40px Inter'].map(f => document.fonts.load(f, 'Aaéñ¿ÚÍ0')));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 40, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const lookV = (p, q, fov, roll = 0) => look(p.x, p.y, p.z, q.x, q.y, q.z, fov, roll);
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);
const LV = (a, b, k) => V3(lerp(a.x, b.x, k), lerp(a.y, b.y, k), lerp(a.z, b.z, k));
renderer.shadowMap.enabled = false;

// ---------------- lights (shared by standard materials and the custom bird shaders) ----------------
const SUN = new THREE.DirectionalLight('#ffe6c0', 3.0); scene.add(SUN); scene.add(SUN.target);
const HEMI = new THREE.HemisphereLight('#bcd8ff', '#4a5a2a', 1.0); scene.add(HEMI);
const LU = { uL: { value: V3(0.4, 0.8, 0.45).normalize() }, uSun: { value: new THREE.Color('#ffe6c0').multiplyScalar(1.0) }, uSky: { value: new THREE.Color('#8fb0d0') }, uGnd: { value: new THREE.Color('#5a5030') } };
function setLight(dir, sunCol, sunI, sky, gnd, hemiI = 1.0) { const d = dir.clone().normalize(); SUN.position.copy(d).multiplyScalar(100); SUN.target.position.set(0, 0, 0); SUN.color.set(sunCol); SUN.intensity = sunI;
  HEMI.color.set(sky); HEMI.groundColor.set(gnd); HEMI.intensity = hemiI; LU.uL.value.copy(d); LU.uSun.value.set(sunCol).multiplyScalar(sunI / 3.0); LU.uSky.value.set(sky).multiplyScalar(hemiI * 0.55); LU.uGnd.value.set(gnd).multiplyScalar(hemiI * 0.55); }

// ---------------- custom lit material for the bird (regions by object-space position) ----------------
const LITF = /* glsl */`
uniform vec3 uL, uSun, uSky, uGnd;
vec3 litc(vec3 base, vec3 n, vec3 v, float spec, float sh){ float d = max(dot(n, uL), 0.0); float w = max(dot(n, uL)*0.5+0.5, 0.0);
  vec3 amb = mix(uGnd, uSky, n.y*0.5+0.5);
  vec3 c = base*(uSun*(0.75*d + 0.25*w*w) + amb);
  c += uSun*spec*pow(max(dot(reflect(-uL, n), v), 0.0), sh);
  c += (uSky*0.6 + uSun*0.25)*pow(1.0 - max(dot(n, v), 0.0), 3.0)*0.55*base*2.0;
  return c; }`;
function birdMat(colorCode, o = {}) {
  return new THREE.ShaderMaterial({ uniforms: { ...LU, uOp: { value: 1 } }, side: o.side ?? THREE.FrontSide, transparent: !!o.transparent,
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; varying vec2 vUv; void main(){ vP = position; vUv = uv; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + LITF + `uniform float uOp; varying vec3 vP; varying vec3 vN; varying vec3 vW; varying vec2 vUv;
      void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); if (!gl_FrontFacing) n = -n; vec3 p = vP; vec3 col = vec3(1.0); float spec = 0.05; float sh = 12.0;
        ${colorCode}
        gl_FragColor = vec4(litc(col, n, v, spec, sh), uOp); }` });
}
// feather scallops helper (GLSL snippet producing float sc (0..1 inside feather) and edge)
const SCALLOP = (fx, fy) => `vec2 fc = vec2(p.x*${fx} + 0.5*snoise(p*30.0), atan(p.z, p.y)*${fy} + 0.5*snoise(p*31.0+4.0)); fc.y += 0.5*floor(fc.x); vec2 ce = fract(fc) - vec2(0.15, 0.5);
  float sc = smoothstep(0.55, 0.3, length(ce*vec2(1.0, 1.25))); float edge = smoothstep(0.3, 0.52, length(ce*vec2(1.0,1.25))); float fine = 0.5 + 0.5*snoise(p*160.0);`;

const M_BODY = birdMat(`${SCALLOP('90.0', '14.0')}
  vec3 cream = vec3(0.93, 0.88, 0.76); vec3 black = vec3(0.035, 0.032, 0.03);
  float lo = snoise(p*18.0); col = cream*(0.86 + 0.07*sc + 0.07*fine + 0.06*lo) * (1.0 - 0.08*edge); col = mix(col, col*vec3(0.85,0.8,0.72), smoothstep(0.0,0.6,snoise(vec3(p.x*30.0, p.y*8.0, p.z*8.0)))*0.4);
  col = mix(col, black*(0.8+0.5*fine), smoothstep(-0.16, -0.26, p.x));          // dark rump / tail base
  col = mix(col, vec3(0.97,0.95,0.9)*(0.9+0.1*fine), smoothstep(-0.02, -0.09, p.y)*0.6); // white belly
  spec = 0.03; sh = 8.0;`);
const M_WINGF = birdMat(`vec3 q = p; float fine = 0.5 + 0.5*snoise(p*90.0); float bands = 0.5 + 0.5*sin(p.x*55.0 + 3.0*snoise(p*8.0));
  vec3 cream = vec3(0.92, 0.86, 0.72); vec3 black = vec3(0.03, 0.03, 0.03);
  float blk = max(smoothstep(-0.05, -0.35, p.x), smoothstep(-0.25, -0.65, p.y));
  col = mix(cream*(0.82+0.12*bands+0.08*fine), black*(0.8+0.6*bands), blk);
  spec = mix(0.03, 0.18, blk); sh = 30.0;`);
const M_BLACK = birdMat(`float fine = 0.5 + 0.5*snoise(p*120.0); float bands = 0.5 + 0.5*sin(p.x*120.0 + 2.0*snoise(p*10.0)); col = vec3(0.035,0.034,0.033)*(0.8+0.5*bands+0.2*fine); spec = 0.2; sh = 40.0;`, { side: THREE.DoubleSide });
const M_RUFF = birdMat(`float f = 0.5 + 0.5*snoise(p*90.0); float f2 = 0.5+0.5*snoise(p*25.0); col = mix(vec3(0.22,0.23,0.25), vec3(0.48,0.5,0.53), f*0.7+f2*0.3); spec = 0.02; sh = 6.0;`);
// bare head skin: red-orange crown, purple/blue cheeks and ear patch, yellow-orange nape folds, wrinkles
const M_SKIN = birdMat(`float wr = 0.5 + 0.5*snoise(vec3(p.x*120.0, p.y*420.0, p.z*120.0)); float bump = snoise(p*140.0);
  vec3 red = vec3(0.86, 0.22, 0.10), org = vec3(0.98, 0.52, 0.12), yel = vec3(1.0, 0.78, 0.22), pur = vec3(0.42, 0.22, 0.48), blu = vec3(0.30, 0.36, 0.62);
  col = org;
  col = mix(col, red, smoothstep(-0.02, 0.045, p.y + 0.01*bump)*0.8);
  col = mix(col, mix(pur, blu, smoothstep(-0.01, 0.02, p.y)), smoothstep(0.022, 0.034, abs(p.z)) * smoothstep(0.03, -0.02, p.x) * smoothstep(0.03, -0.01, p.y));
  col = mix(col, yel, smoothstep(-0.03, -0.06, p.x) * smoothstep(0.02, -0.02, p.y));
  col = mix(col, vec3(0.16,0.10,0.14), smoothstep(0.028, 0.034, abs(p.z))*smoothstep(-0.005, 0.03, p.x)*smoothstep(0.03, 0.0, p.y)*0.55);
  col *= 0.9 + 0.1*wr + 0.06*bump; spec = 0.3; sh = 28.0;`);
const M_NECK = birdMat(`float wr = 0.5 + 0.5*snoise(vec3(p.x*90.0, p.y*300.0, p.z*90.0)); vec3 org = vec3(0.98,0.5,0.12), yel = vec3(1.0,0.8,0.3), pur = vec3(0.45,0.25,0.5);
  col = mix(yel, org, smoothstep(-0.02, 0.04, p.y)); col = mix(col, pur, smoothstep(0.01, 0.03, abs(p.z))*0.4); col *= 0.88 + 0.14*wr; spec = 0.3; sh = 24.0;`);
const M_BILL = birdMat(`col = mix(vec3(0.07,0.06,0.06), vec3(0.92,0.34,0.12), smoothstep(0.068, 0.09, p.x)); col = mix(col, vec3(0.98,0.78,0.6), smoothstep(0.102, 0.11, p.x)*0.6); spec = 0.6; sh = 40.0;`);
const M_CAR = birdMat(`float b = snoise(p*260.0); col = vec3(1.0, 0.48, 0.08)*(0.85 + 0.2*b); spec = 0.5; sh = 30.0;`);
const M_LEG = birdMat(`float sc = 0.5 + 0.5*sin(p.y*400.0); col = vec3(0.55,0.56,0.6)*(0.8+0.2*sc); spec = 0.2; sh = 20.0;`);
const M_EYEW = new THREE.MeshStandardMaterial({ color: '#f4f1e8', roughness: 0.08, envMap: ENV, envMapIntensity: 1.2 });
const M_EYEB = new THREE.MeshStandardMaterial({ color: '#050505', roughness: 0.05, envMap: ENV, envMapIntensity: 1.4 });
const M_EYER = new THREE.MeshStandardMaterial({ color: '#d23a1c', roughness: 0.4 });

const G_SPH = new THREE.SphereGeometry(1, 40, 28);
function ell(mat, r, p = [0, 0, 0]) { const m = new THREE.Mesh(G_SPH, mat); m.scale.set(r[0], r[1], r[2]); m.position.set(p[0], p[1], p[2]); return m; }

// ================= KING VULTURE (Sarcoramphus papa) — local frame: +x forward, +y up, +z left; ≈ 0.8 m long, 1.8 m wingspan =================
const wingShapeArm = (() => { const s = new THREE.Shape(); s.moveTo(0.06, 0); s.bezierCurveTo(0.09, 0.15, 0.08, 0.32, 0.07, 0.46); s.lineTo(-0.16, 0.46); s.bezierCurveTo(-0.2, 0.3, -0.21, 0.12, -0.17, 0); s.lineTo(0.06, 0); return s; })();
const wingShapeHand = (() => { const s = new THREE.Shape(); s.moveTo(0.07, 0); s.bezierCurveTo(0.075, 0.12, 0.06, 0.22, 0.04, 0.3); s.lineTo(-0.14, 0.3); s.bezierCurveTo(-0.17, 0.2, -0.17, 0.08, -0.16, 0); s.lineTo(0.07, 0); return s; })();
function wingGeo(shape) { const g = new THREE.ShapeGeometry(shape, 18); g.rotateX(Math.PI / 2); return g; }
const G_ARM = wingGeo(wingShapeArm), G_HAND = wingGeo(wingShapeHand);
const G_FINGER = (() => { const s = new THREE.Shape(); s.moveTo(-0.022, 0); s.quadraticCurveTo(-0.028, 0.1, -0.006, 0.19); s.quadraticCurveTo(0.0, 0.2, 0.008, 0.19); s.quadraticCurveTo(0.024, 0.1, 0.022, 0); s.lineTo(-0.022, 0); const g = new THREE.ShapeGeometry(s, 10); g.rotateX(Math.PI / 2); return g; })();
// upper wing: white coverts on the leading half of the arm, black flight feathers behind; underside similar
const M_WARM = birdMat(`float fine = 0.5+0.5*snoise(p*110.0); float vane = 0.5+0.5*sin(p.z*140.0 + 3.0*snoise(p*12.0));
  float wht = smoothstep(-0.07, -0.02, p.x) * (1.0 - smoothstep(0.38, 0.46, p.z)*0.6);
  col = mix(vec3(0.035,0.033,0.03)*(0.75+0.6*vane), vec3(0.93,0.88,0.76)*(0.85+0.12*fine), wht);
  col *= 1.0 - 0.25*smoothstep(-0.12, -0.17, p.x)*vane; spec = 0.12; sh = 30.0;`, { side: THREE.DoubleSide });
const M_WHAND = birdMat(`float vane = 0.5+0.5*sin(p.z*150.0 + 3.0*snoise(p*12.0)); float wht = smoothstep(0.0, 0.05, p.x)*(1.0 - smoothstep(0.05, 0.2, p.z));
  col = mix(vec3(0.035,0.033,0.03)*(0.75+0.6*vane), vec3(0.9,0.85,0.73), wht*0.85); spec = 0.15; sh = 30.0;`, { side: THREE.DoubleSide });

function makeVulture(o = {}) {
  const R = new THREE.Group();                 // root: feet / centre of mass
  const BODY = new THREE.Group(); R.add(BODY);
  // body (lathe along x)
  const prof = [[0.0, -0.30], [0.05, -0.27], [0.1, -0.2], [0.13, -0.1], [0.145, 0.0], [0.14, 0.08], [0.12, 0.16], [0.085, 0.22], [0.04, 0.255], [0.0, 0.265]].map(([r, y]) => new THREE.Vector2(r, y));
  const bg = new THREE.LatheGeometry(prof, o.lo ? 18 : 56); bg.rotateZ(-Math.PI / 2); { const p = bg.attributes.position; for (let i = 0; i < p.count; i++) { p.setZ(i, p.getZ(i) * 0.92); p.setY(i, p.getY(i) * 0.95 + 0.012 * Math.sin(p.getX(i) * 9)); } bg.computeVertexNormals(); }
  const body = new THREE.Mesh(bg, M_BODY); BODY.add(body);
  // tail: short black fan
  const tail = ell(M_BLACK, [0.13, 0.016, 0.075], [-0.36, 0.0, 0]); tail.rotation.z = 0.08; BODY.add(tail);
  // ruff (grey downy collar) at the base of the neck
  const ruffG = new THREE.TorusGeometry(0.05, 0.036, o.lo ? 8 : 22, o.lo ? 16 : 48); { const p = ruffG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.18 * jfbm(x * 40, y * 40, z * 40, 3); p.setXYZ(i, x * k, y * k, z * k * 1.1); } ruffG.computeVertexNormals(); }
  const RUFF = new THREE.Mesh(ruffG, M_RUFF);
  // neck + head (head group stays level, independent of the body pitch)
  const NECKP = new THREE.Group(); NECKP.position.set(0.22, 0.08, 0); BODY.add(NECKP);
  const HEAD = new THREE.Group(); HEAD.position.set(0.03, 0.085, 0); NECKP.add(HEAD);
  const neckG = new THREE.CylinderGeometry(0.026, 0.034, 0.12, o.lo ? 8 : 32, o.lo ? 2 : 16); { const p = neckG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.16 * jfbm(x * 60, y * 45, z * 60, 3); p.setX(i, x * k); p.setZ(i, z * k); } neckG.computeVertexNormals(); } const neck = new THREE.Mesh(neckG, M_NECK); NECKP.add(neck); RUFF.rotation.x = Math.PI / 2; RUFF.position.set(0, -0.03, 0); RUFF.scale.set(1.1, 1.1, 0.75); NECKP.add(RUFF); R.userData.neck = neck;
  const skull = ell(M_SKIN, [0.052, 0.038, 0.034], [0, 0, 0]); HEAD.add(skull);
  const brow = ell(M_SKIN, [0.03, 0.016, 0.03], [0.02, 0.022, 0]); HEAD.add(brow);
  // bill: tapered cone along +x, bent down into a hook near the tip
  const bgm = new THREE.CylinderGeometry(0.003, 0.015, 0.072, o.lo ? 8 : 24, 12); bgm.rotateZ(-Math.PI / 2); bgm.translate(0.075, -0.006, 0);
  { const p = bgm.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); const k = clamp((x - 0.075) / 0.036); p.setY(i, p.getY(i) * (1 + 0.35 * (1 - k)) - 0.02 * k * k * k); p.setZ(i, p.getZ(i) * 0.75); } bgm.computeVertexNormals(); }
  const bill = new THREE.Mesh(bgm, M_BILL); HEAD.add(bill);
  // caruncle: fleshy orange wattle on top of the cere
  const carG = new THREE.SphereGeometry(1, 24, 16); { const p = carG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.22 * jfbm(x * 3 + 5, y * 3, z * 3, 3); p.setXYZ(i, x * k, y * k, z * k); } carG.computeVertexNormals(); }
  const car = new THREE.Mesh(carG, M_CAR); car.scale.set(0.017, 0.011, 0.011); car.position.set(0.05, 0.012, 0); car.rotation.z = -0.3; HEAD.add(car);
  // eyes ON the skin surface: white iris, black pupil, red eye-ring
  for (const s of [-1, 1]) { const dir = V3(0.3, 0.32, 0.9 * s).normalize(); const c = V3(0.016, 0.007, 0).add(V3(dir.x * 0.052 * 0.6, dir.y * 0.038 * 0.6, dir.z * 0.031));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.0058, 0.0011, 10, 24), M_EYER); ring.position.copy(c); ring.lookAt(c.clone().add(dir)); HEAD.add(ring);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 20, 14), M_EYEW); e.position.copy(c).add(dir.clone().multiplyScalar(0.001)); HEAD.add(e);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.0022, 14, 10), M_EYEB); pu.position.copy(c).add(dir.clone().multiplyScalar(0.0045)); HEAD.add(pu); }
  // folded wings (perched): white coverts, black flight feathers along the back and lower edge + long black primaries
  const FOLD = new THREE.Group(); BODY.add(FOLD);
  for (const s of [-1, 1]) { const w = ell(M_WINGF, [0.28, 0.11, 0.05], [-0.07, 0.04, s * 0.112]); w.rotation.set(s * 0.12, s * 0.05, -0.08); FOLD.add(w);
    const pr = ell(M_BLACK, [0.17, 0.035, 0.022], [-0.33, 0.0, s * 0.07]); pr.rotation.set(0, s * 0.12, -0.05); FOLD.add(pr); }
  // spread wings (flight): shoulder → arm → hand → 6 primaries (fingers)
  const SPREAD = new THREE.Group(); BODY.add(SPREAD); const wings = [];
  for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.04, 0.05, s * 0.1); if (s < 0) sh.scale.z = -1; SPREAD.add(sh);
    const arm = new THREE.Mesh(G_ARM, M_WARM); sh.add(arm);
    const hand = new THREE.Group(); hand.position.set(0, 0, 0.46); sh.add(hand); const hm = new THREE.Mesh(G_HAND, M_WHAND); hand.add(hm);
    const fing = []; for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(G_FINGER, M_BLACK); f.position.set(0.03 - i * 0.032, 0, 0.27 - i * 0.008); f.rotation.y = 0.35 - i * 0.16; hand.add(f); fing.push(f); }
    wings.push({ s, sh, hand, fing }); }
  // legs + feet (perched)
  const LEGS = new THREE.Group(); R.add(LEGS);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.13, 10), M_LEG); l.position.set(0.0, 0.065, s * 0.05); LEGS.add(l);
    for (let k = -1; k <= 1; k++) { const toe = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.009, 0.07, 8), M_LEG); toe.rotation.z = -Math.PI / 2 + 0.15; toe.rotation.y = k * 0.4; toe.position.set(0.03, 0.006, s * 0.05 + k * 0.012); LEGS.add(toe); }
    const hind = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.008, 0.04, 8), M_LEG); hind.rotation.z = Math.PI / 2 - 0.2; hind.position.set(-0.02, 0.006, s * 0.05); LEGS.add(hind); }
  R.userData = { ...R.userData, BODY, HEAD, NECKP, FOLD, SPREAD, wings, LEGS, body };
  // pose: {fly:0/1, flap (rad), phase, pitch, headYaw, headPitch, hop, bob, t}
  R.userData.pose = (q = {}) => { const fly = q.fly ?? 0; const t = q.t ?? 0;
    FOLD.visible = !fly; SPREAD.visible = !!fly; LEGS.visible = !fly;
    if (fly) { BODY.position.set(0, 0, 0); BODY.rotation.set(q.roll ?? 0, 0, q.pitch ?? 0.0);
      const ph = q.phase ?? t * 4.2; const fl = (q.flap ?? 0) * Math.sin(ph) + (q.dihedral ?? 0.1);
      for (const w of wings) { w.sh.rotation.set(-fl, 0, 0); w.hand.rotation.set(-(q.flap ?? 0) * 0.5 * Math.sin(ph - 0.6) + 0.04, 0, 0); w.fing.forEach((f, i) => { f.rotation.x = -0.08 * i * (q.flap ?? 0) * Math.sin(ph - 1.0); }); }
      NECKP.rotation.set(0, 0, q.neck ?? -1.15); HEAD.rotation.set(0, q.headYaw ?? 0, -NECKP.rotation.z + (q.headPitch ?? 0));
    } else { const bob = q.bob ?? 0; BODY.position.set(0, 0.2 + 0.004 * Math.sin(t * 2.1) * bob + (q.hop ?? 0), 0); BODY.rotation.set(0, 0, q.pitch ?? 0.5);
      const nk = q.neck ?? -0.45; NECKP.rotation.set(0, 0, nk - (q.pitch ?? 0.5)); HEAD.rotation.set(0, q.headYaw ?? 0, -nk + (q.headPitch ?? 0));
      if (q.half) { FOLD.visible = false; SPREAD.visible = true; for (const w of wings) { w.sh.rotation.set(-0.5 - 0.35 * Math.sin(t * 9), -0.3, 0.6); w.hand.rotation.set(0.6, 0, 0); } }
    } };
  R.userData.pose({});
  return R;
}
// low-detail flier for the circling flock
function makeFlier() { const R = new THREE.Group(); const b = ell(M_BODY, [0.3, 0.12, 0.11]); R.add(b); const h = ell(M_SKIN, [0.06, 0.04, 0.035], [0.3, 0.04, 0]); R.add(h); const tl = ell(M_BLACK, [0.12, 0.015, 0.07], [-0.34, 0, 0]); R.add(tl);
  const ws = []; for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(0.03, 0.03, s * 0.08); if (s < 0) sh.scale.z = -1; R.add(sh); const a = new THREE.Mesh(G_ARM, M_WARM); sh.add(a); const hd = new THREE.Group(); hd.position.z = 0.46; sh.add(hd); hd.add(new THREE.Mesh(G_HAND, M_WHAND)); for (let i = 0; i < 6; i++) { const f = new THREE.Mesh(G_FINGER, M_BLACK); f.position.set(0.03 - i * 0.032, 0, 0.27); f.rotation.y = 0.35 - i * 0.16; hd.add(f); } ws.push({ sh, hd }); }
  R.userData.flap = (ph, a) => { for (const w of ws) { w.sh.rotation.x = -(a * Math.sin(ph) + 0.12); w.hd.rotation.x = -a * 0.5 * Math.sin(ph - 0.6); } }; return R; }

// ================= ENVIRONMENT =================
// sky dome (gradient + sun glow + soft clouds)
const SKY = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uL: LU.uL, uTop: { value: new THREE.Color('#5f8fc4') }, uHor: { value: new THREE.Color('#e9dcc4') }, uT: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `varying vec3 vD; uniform vec3 uL, uTop, uHor; uniform float uT; void main(){ vec3 d = normalize(vD); float h = clamp(d.y, -0.2, 1.0);
    vec3 c = mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.55)); float s = max(dot(d, normalize(uL)), 0.0); c += vec3(1.0,0.85,0.6)*(pow(s, 300.0)*3.0 + pow(s, 8.0)*0.25);
    vec2 uv = d.xz/(d.y+0.15); float cl = smoothstep(0.15, 0.7, fbm(vec3(uv*1.2, uT*0.01))); c = mix(c, vec3(1.0,0.97,0.92), cl*0.55*smoothstep(0.02, 0.25, d.y)); gl_FragColor = vec4(c, 1.0); }` }));
scene.add(SKY);

// ---- tree crowns: 3 lumpy variants, instanced ----
function crownGeo(seed) { const g = new THREE.IcosahedronGeometry(1, 3); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.32 * jfbm(x * 1.6 + seed, y * 1.6, z * 1.6, 3) + 0.12 * vnoise(x * 5 + seed, y * 5, z * 5); p.setXYZ(i, x * k, y * k * 0.72, z * k); } g.computeVertexNormals(); return g; }
const CROWNG = [crownGeo(1), crownGeo(7), crownGeo(13)];
const crownMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.95, metalness: 0 });
crownMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
    float lf = snoise(vOP*9.0); float lf2 = snoise(vOP*26.0); diffuseColor.rgb *= 0.62 + 0.28*lf + 0.16*lf2; diffuseColor.rgb *= mix(0.55, 1.05, smoothstep(-0.6, 0.7, vOP.y));`); };
function forestPatch(n, R, place, cols) { const out = new THREE.Group(); const per = Math.ceil(n / 3); const dummy = new THREE.Object3D(); const col = new THREE.Color();
  for (let v = 0; v < 3; v++) { const im = new THREE.InstancedMesh(CROWNG[v], crownMat, per); im.frustumCulled = false; for (let i = 0; i < per; i++) { const q = place(R); dummy.position.set(q[0], q[1], q[2]); dummy.scale.setScalar(q[3]); dummy.rotation.set(0, R() * TAU, 0); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); col.set(cols[Math.floor(R() * cols.length)]).multiplyScalar(0.8 + 0.35 * R()); im.setColorAt(i, col); } im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; out.add(im); }
  return out; }
const LEAF = ['#2f5a1e', '#3d6b22', '#4a7a2a', '#28501f', '#56802e', '#6b8a30', '#355f2a', '#7a9a3a'];
// --- rainforest relief (FOREST) ---
const FOREST = new THREE.Group(); scene.add(FOREST);
const hF = (x, z) => 18 * jfbm(x * 0.004, 0.3, z * 0.004, 4) + 10 * jfbm(x * 0.012 + 3, 0.1, z * 0.012, 3) - 0.0 * x;
{ const g = new THREE.PlaneGeometry(1600, 1600, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, x > 420 ? -30 : Math.max(hF(x, z) - 4, -1) + (x > 380 ? -(x - 380) * 0.6 : 0)); } g.computeVertexNormals();
  FOREST.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#2a4418', roughness: 1 })));
  const R = mulberry(5); FOREST.add(forestPatch(8000, R, R => { const x = -420 + R() * 800, z = -500 + R() * 1000; const s = 6 + 7 * R() + (R() < 0.05 ? 7 : 0); return [x, Math.max(hF(x, z) - 4, -1) + 4 + s * 0.4, z, s]; }, LEAF)); }
// ocean (shared shader): waves via normal perturbation, foam band near the shore line x = uShore
function oceanMat(shore, dir = 1) { return new THREE.ShaderMaterial({ uniforms: { ...LU, uT: { value: 0 }, uShore: { value: shore }, uDir: { value: dir }, uFogC: { value: new THREE.Color('#d9d4c8') }, uFogN: { value: 200 }, uFogF: { value: 2200 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uL, uSun, uSky, uGnd, uFogC; uniform float uT, uShore, uDir, uFogN, uFogF; varying vec3 vW;
    void main(){ vec2 q = vW.xz; float e = 0.25;
      float h0 = 0.25*sin(q.x*0.35*uDir - uT*1.6) + 0.12*snoise(vec3(q*0.12, uT*0.25)) + 0.05*snoise(vec3(q*0.6, uT*0.6));
      float hx = 0.25*sin((q.x+e)*0.35*uDir - uT*1.6) + 0.12*snoise(vec3((q+vec2(e,0.))*0.12, uT*0.25)) + 0.05*snoise(vec3((q+vec2(e,0.))*0.6, uT*0.6));
      float hz = 0.25*sin(q.x*0.35*uDir - uT*1.6) + 0.12*snoise(vec3((q+vec2(0.,e))*0.12, uT*0.25)) + 0.05*snoise(vec3((q+vec2(0.,e))*0.6, uT*0.6));
      vec3 n = normalize(vec3(-(hx-h0)/e*0.6, 1.0, -(hz-h0)/e*0.6)); vec3 v = normalize(cameraPosition - vW);
      float fr = 0.04 + 0.96*pow(1.0 - max(dot(n, v), 0.0), 5.0);
      float dsh = (vW.x - uShore)*uDir; vec3 deep = vec3(0.03, 0.17, 0.24), shal = vec3(0.12, 0.42, 0.42);
      vec3 c = mix(shal, deep, smoothstep(2.0, 40.0, dsh)); c = mix(c, uSky*1.6 + vec3(0.2), fr*0.7);
      c += uSun*pow(max(dot(reflect(-uL, n), v), 0.0), 120.0)*2.0;
      float foam = smoothstep(0.55, 0.9, sin(dsh*0.9 - uT*1.6 + 2.0*snoise(vec3(q*0.08, uT*0.1)))*0.5+0.5) * smoothstep(14.0, 2.0, dsh);
      foam += smoothstep(1.2, 0.0, dsh)*0.8; c = mix(c, vec3(0.95), clamp(foam, 0.0, 1.0)*0.85);
      float fd = smoothstep(uFogN, uFogF, length(cameraPosition - vW)); c = mix(c, uFogC, fd);
      gl_FragColor = vec4(c, 1.0); }` }); }
const SEA_F = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000, 1, 1), oceanMat(430)); SEA_F.rotation.x = -Math.PI / 2; SEA_F.position.set(430 + 3000, -1.5, 0); FOREST.add(SEA_F);

// --- forest-floor / perch backdrop: bokeh sphere ---
const BOKEH = new THREE.Mesh(new THREE.SphereGeometry(60, 64, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 }, uWarm: { value: 1 }, uDark: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `varying vec3 vD; uniform float uT, uWarm, uDark;
    void main(){ vec3 d = vD; float n = fbm(d*2.4 + vec3(0., 0., uT*0.01));
      vec3 deep = vec3(0.03,0.08,0.03), leaf = vec3(0.16,0.32,0.10), sky = vec3(0.75,0.85,0.78), warm = vec3(1.0,0.82,0.45);
      vec3 c = mix(deep, leaf, smoothstep(-0.4, 0.5, n)); c = mix(c, sky*0.9, smoothstep(0.35, 0.95, d.y + 0.3*n)*0.7);
      for (int i = 0; i < 3; i++){ vec3 q = d*(6.0 + float(i)*5.0); vec3 g = floor(q); vec3 f = fract(q) - 0.5; float h = fract(sin(dot(g, vec3(12.9,78.2,37.7)))*43758.5);
        float r = 0.2 + 0.12*h; float b = smoothstep(r, r - 0.05, length(f)) * step(0.7, h); c += mix(warm, vec3(0.75,1.0,0.6), fract(h*7.0)) * b * (0.2 - 0.05*float(i)) * uWarm; }
      c *= 1.0 - 0.75*uDark; gl_FragColor = vec4(c, 1.0); }` }));
const PERCH = new THREE.Group(); scene.add(PERCH); scene.add(BOKEH);
const barkMat = new THREE.MeshStandardMaterial({ color: '#6a5a48', roughness: 0.95 });
barkMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
    float s = snoise(vec3(vOP.x*3.0, vOP.y*40.0, vOP.z*40.0)); float m = snoise(vOP*6.0); diffuseColor.rgb *= 0.6 + 0.3*s; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.32,0.42,0.18), smoothstep(0.35, 0.8, m)*0.6);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 q = vec3(vOP.x*4.0, vOP.y*50.0, vOP.z*50.0); float e = 0.02; float b0 = snoise(q); vec3 g = vec3(snoise(q+vec3(e,0,0))-b0, snoise(q+vec3(0,e,0))-b0, snoise(q+vec3(0,0,e))-b0)/e; normal = normalize(normal - 0.02*(g - dot(g,normal)*normal)); }`); };
{ const curve = new THREE.CatmullRomCurve3([V3(-3, -0.25, -0.6), V3(-1, -0.05, -0.1), V3(0, 0, 0), V3(1.2, 0.08, 0.2), V3(3, 0.35, 0.9)]);
  const br = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.055, 18, false), barkMat); br.position.y = -0.055; PERCH.add(br);
  const tw = new THREE.CatmullRomCurve3([V3(1.0, 0.03, 0.15), V3(1.5, 0.4, -0.1), V3(1.9, 0.7, -0.4)]); PERCH.add(new THREE.Mesh(new THREE.TubeGeometry(tw, 30, 0.018, 10, false), barkMat));
  const leafM = new THREE.MeshStandardMaterial({ color: '#3e7a2a', roughness: 0.6, side: THREE.DoubleSide }); const R = mulberry(9);
  for (let i = 0; i < 26; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), leafM); l.scale.set(0.16, 0.012, 0.06); const u = 0.3 + R() * 0.7; const p = tw.getPoint(u); l.position.copy(p).add(V3((R() - .5) * 0.3, (R() - .3) * 0.2, (R() - .5) * 0.3)); l.rotation.set(R() * 2, R() * 6, R() * 2); PERCH.add(l); } }
const VUL = makeVulture(); scene.add(VUL);

// --- DNA swab (cotton bud) + glowing helix ---
const SWAB = new THREE.Group(); scene.add(SWAB);
{ const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0028, 0.16, 12), new THREE.MeshStandardMaterial({ color: '#f2efe8', roughness: 0.5 })); stick.rotation.z = Math.PI / 2; stick.position.x = -0.08; SWAB.add(stick);
  const tipG = new THREE.SphereGeometry(1, 24, 16); { const p = tipG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.06 * vnoise(x * 9, y * 9, z * 9); p.setXYZ(i, x * k, y * k, z * k); } tipG.computeVertexNormals(); }
  const tip = new THREE.Mesh(tipG, new THREE.MeshStandardMaterial({ color: '#fbfaf6', roughness: 0.95 })); tip.scale.set(0.014, 0.0075, 0.0075); SWAB.add(tip); }
const HELIX = (() => { const N = 900; const o = pointCloud(N, i => { const s = i % 2; const u = Math.floor(i / 2) / (N / 2); const a = u * TAU * 5 + s * Math.PI; return { p: [Math.cos(a) * 0.022, u * 0.42, Math.sin(a) * 0.022], c: s ? [0.4, 0.95, 1.0] : [0.55, 1.0, 0.8], s: 0.8 + 0.4 * Math.random() }; }, 0.011, 1.0);
  const rungs = pointCloud(500, i => { const u = Math.floor(i / 20) / 25; const a = u * TAU * 5; const k = (i % 20) / 19 * 2 - 1; return { p: [Math.cos(a) * 0.022 * k, u * 0.42, Math.sin(a) * 0.022 * k], c: [0.9, 0.95, 1.0], s: 0.5 }; }, 0.007, 0.6);
  const g = new THREE.Group(); g.add(o, rungs); g.userData.mats = [o.material, rungs.material]; scene.add(g); return g; })();
function helixAt(pos, k, t, scale = 1) { HELIX.visible = k > 0.001; HELIX.position.copy(pos); HELIX.scale.set(scale, scale * k, scale); HELIX.rotation.y = t * 1.6; for (const m of HELIX.userData.mats) { m.uniforms.uT.value = t; m.uniforms.uOp.value = clamp(k * 1.4); } }

// ---------------- BEACH of Osa: sand, ocean, forest edge, stranded sperm whale ----------------
const BEACH = new THREE.Group(); scene.add(BEACH);
const hB = (x, z) => -0.045 * x + 0.25 * jfbm(x * 0.05, 0.2, z * 0.05, 3) + (x < -30 ? (-30 - x) * 0.12 : 0);
const sandMat = new THREE.MeshStandardMaterial({ color: '#c9b48c', roughness: 0.95 });
sandMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix*vec4(transformed,1.0)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
    float g = snoise(vWP*7.0)*0.5 + snoise(vWP*40.0)*0.5; diffuseColor.rgb *= 0.86 + 0.14*g; float wet = smoothstep(6.0, 14.0, vWP.x); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(0.55,0.52,0.48), wet);
    float rip = 0.5 + 0.5*sin(vWP.x*3.0 + 2.0*snoise(vWP*0.3)); diffuseColor.rgb *= 0.95 + 0.05*rip;`); };
{ const g = new THREE.PlaneGeometry(500, 500, 200, 200); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, hB(p.getX(i), p.getZ(i))); g.computeVertexNormals(); BEACH.add(new THREE.Mesh(g, sandMat)); }
const SEA_B = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1), oceanMat(13)); SEA_B.rotation.x = -Math.PI / 2; SEA_B.position.y = -0.6; BEACH.add(SEA_B);
{ const R = mulberry(21); BEACH.add(forestPatch(1800, R, R => { const x = -34 - R() * 200, z = -300 + R() * 600; const s = 4 + 6 * R(); return [x, hB(x, z) + s * 0.35, z, s]; }, LEAF));
  // a few palms at the forest edge
  const trunkM = new THREE.MeshStandardMaterial({ color: '#8a7a62', roughness: 0.9 }); const frondM = new THREE.MeshStandardMaterial({ color: '#4f7f2e', roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 14; i++) { const x = -26 - R() * 8, z = -60 + i * 9 + R() * 4; const h = 7 + R() * 5; const lean = (R() - 0.3) * 0.5; const P = new THREE.Group(); P.position.set(x, hB(x, z), z); P.rotation.z = -lean; BEACH.add(P);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, h, 10), trunkM); tr.position.y = h / 2; P.add(tr);
    for (let f = 0; f < 9; f++) { const fr = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6), frondM); fr.scale.set(2.4, 0.05, 0.35); const a = f / 9 * TAU; fr.position.set(Math.cos(a) * 1.8, h - 0.3 - 0.4 * Math.abs(Math.sin(a * 2)), Math.sin(a) * 1.8); fr.rotation.set(0, -a, -0.35); P.add(fr); } } }

// --- sperm whale (Physeter macrocephalus), ≈ 11 m, by code: box-like head (≈1/3 of length), wrinkled dark grey skin ---
const whaleMat = new THREE.MeshStandardMaterial({ color: '#3f3b38', roughness: 0.55, metalness: 0.0, envMap: ENV, envMapIntensity: 0.35 });
whaleMat.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
    float wr = 0.5 + 0.5*sin(vOP.x*7.0 + 3.0*snoise(vOP*0.8)); float m = snoise(vOP*1.4); float sc = smoothstep(0.92, 1.0, abs(snoise(vec3(vOP.x*0.3, vOP.y*6.0, vOP.z*6.0))));
    diffuseColor.rgb *= 0.78 + 0.18*wr + 0.12*m; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.75,0.72,0.68), sc*0.5); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55,0.5,0.45), smoothstep(-0.5, -1.1, vOP.y)*0.5);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78,0.7,0.58), smoothstep(-0.6, -1.15, vOP.y)*0.5);`)
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 q = vec3(vOP.x*9.0, vOP.y*2.0, vOP.z*2.0); float e = 0.02; float b0 = sin(q.x + 3.0*snoise(vOP*0.8)); float b1 = sin(q.x + e*9.0 + 3.0*snoise((vOP+vec3(e,0,0))*0.8)); normal = normalize(normal + vec3(0.0, 0.0, 0.0) - 0.12*(b1-b0)/e*0.02*vec3(1.0,0.0,0.0)); }`); };
const WHALE = new THREE.Group(); BEACH.add(WHALE);
{ const prof = [[0.0, -5.5], [0.35, -5.3], [0.55, -4.6], [0.85, -3.6], [1.15, -2.2], [1.3, -0.8], [1.3, 0.5], [1.25, 1.8], [1.25, 3.0], [1.22, 4.4], [1.12, 5.2], [0.9, 5.55], [0.0, 5.6]].map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(prof, 64); g.rotateZ(-Math.PI / 2); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); let y = p.getY(i), z = p.getZ(i);
      if (x > 1.8) { // boxy head: square-off the cross-section
        const k = ss((x - 1.8) / 1.5); const r = Math.hypot(y, z) || 1; const sq = Math.max(Math.abs(y), Math.abs(z)) / r; y = y / lerp(1, sq, 0.55 * k); z = z / lerp(1, sq, 0.55 * k); y *= 1.08; }
      z *= 0.92; p.setXYZ(i, x, y, z); } g.computeVertexNormals(); }
  const body = new THREE.Mesh(g, whaleMat); WHALE.add(body);
  const jaw = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 3.6, 16), whaleMat); jaw.rotation.z = Math.PI / 2; jaw.position.set(3.6, -1.15, 0); WHALE.add(jaw);
  const flkS = new THREE.Shape(); flkS.moveTo(0, 0); flkS.bezierCurveTo(-0.6, 0.6, -1.4, 1.6, -1.1, 2.1); flkS.bezierCurveTo(-0.6, 1.6, -0.2, 0.9, 0.15, 0.2); flkS.lineTo(0, 0);
  for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.ExtrudeGeometry(flkS, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 2 }), whaleMat); f.rotation.x = s * Math.PI / 2; f.position.set(-5.4, 0, 0); WHALE.add(f); }
  const fl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), whaleMat); fl.scale.set(0.6, 0.08, 0.3); fl.position.set(1.2, -0.7, 1.15); fl.rotation.set(0.6, 0.3, -0.4); WHALE.add(fl);
  for (let i = 0; i < 6; i++) { const k = ell(whaleMat, [0.3, 0.07, 0.16], [-2.0 - i * 0.55, 1.12 - i * 0.14, 0]); WHALE.add(k); }   // dorsal knuckles
  WHALE.position.set(4, -0.55, 0); WHALE.rotation.set(0.22, 0.25, 0.02); }
// small dwarf sperm whale nearby (≈ 2.5 m) half-buried, for "cachalote enano"
const DWARF = new THREE.Group(); BEACH.add(DWARF);
{ const prof = [[0, -1.3], [0.12, -1.2], [0.28, -0.7], [0.4, 0.0], [0.42, 0.6], [0.36, 1.0], [0.2, 1.22], [0, 1.25]].map(([r, y]) => new THREE.Vector2(r, y)); const g = new THREE.LatheGeometry(prof, 40); g.rotateZ(-Math.PI / 2);
  DWARF.add(new THREE.Mesh(g, whaleMat)); const fl = new THREE.Mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(-0.2, 0.2, -0.4, 0.5, -0.3, 0.6); s.bezierCurveTo(-0.15, 0.45, 0, 0.25, 0.05, 0.05); return s; })(), { depth: 0.04, bevelEnabled: false }), whaleMat); fl.rotation.x = Math.PI / 2; fl.position.x = -1.25; DWARF.add(fl);
  DWARF.position.set(7.8, hB(7.8, -2.9) + 0.12, -2.9); DWARF.rotation.set(0.35, 0.4, 0); DWARF.visible = true; }
// vultures on the beach (full rigs)
const BV = []; for (let i = 0; i < 5; i++) { const v = makeVulture({ lo: i > 1 }); BEACH.add(v); BV.push(v); }

// ---------------- PASTURE (cattle DNA): field, fence posts, forest edge ----------------
const PAST = new THREE.Group(); scene.add(PAST);
{ const gm = new THREE.MeshStandardMaterial({ color: '#7a9a3a', roughness: 1 }); gm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      float g = snoise(vWP*0.15)*0.5 + snoise(vWP*2.0)*0.3 + snoise(vWP*20.0)*0.2; diffuseColor.rgb *= 0.8 + 0.25*g; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62,0.6,0.3), smoothstep(0.3,0.8,snoise(vWP*0.05))*0.35);`); };
  const g = new THREE.PlaneGeometry(800, 800, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, 6 * jfbm(x * 0.008, 0.5, z * 0.008, 3) * clamp(Math.hypot(x, z) / 60)); } g.computeVertexNormals(); PAST.add(new THREE.Mesh(g, gm));
  const R = mulberry(33); PAST.add(forestPatch(1500, R, R => { const a = -1.9 + R() * 1.6, r = 110 + R() * 160; const x = Math.cos(a) * r, z = Math.sin(a) * r; const s = 5 + 6 * R(); return [x, s * 0.3, z, s]; }, LEAF));
  const postM = new THREE.MeshStandardMaterial({ color: '#6b5a44', roughness: 0.95 }); postM.onBeforeCompile = barkMat.onBeforeCompile;
  const wireM = new THREE.LineBasicMaterial({ color: '#9a9a9a', transparent: true, opacity: 0.8 });
  for (let i = -8; i <= 30; i++) { const z = i * 2.6; const h = 1.35 + 0.08 * Math.sin(i * 7.1); const pst = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, h, 10), postM); pst.position.set(0.05 * Math.sin(i * 3.3), h / 2, z); pst.rotation.z = 0.03 * Math.sin(i * 5.7); PAST.add(pst); }
  for (const y of [0.55, 0.85, 1.15]) { const pts = []; for (let i = -8; i <= 30; i++) pts.push(V3(0.05 * Math.sin(i * 3.3) + 0.065, y + 0.04 * Math.sin(i * 1.7), i * 2.6)); PAST.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), wireM)); } }
const PV = makeVulture(); PAST.add(PV);

// ---------------- TRAP scene (walk-in trap on the forest floor, bait mound, flies) ----------------
const TRAP = new THREE.Group(); scene.add(TRAP);
{ const lm = new THREE.MeshStandardMaterial({ color: '#5a4430', roughness: 1 }); lm.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;\n' + NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      float l = snoise(vWP*6.0); float l2 = snoise(vWP*1.3); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62,0.42,0.2), smoothstep(0.1,0.6,l)*0.6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.28,0.33,0.14), smoothstep(0.2,0.7,l2)*0.5); diffuseColor.rgb *= 0.75 + 0.3*snoise(vWP*22.0);`); };
  const g = new THREE.PlaneGeometry(60, 60, 60, 60); g.rotateX(-Math.PI / 2); TRAP.add(new THREE.Mesh(g, lm));
  const frameM = new THREE.MeshStandardMaterial({ color: '#7d7468', roughness: 0.5, metalness: 0.6, envMap: ENV, envMapIntensity: 0.5 });
  const Wd = 2.4, Dd = 1.6, Hh = 1.5; const bars = [];
  for (const x of [-Wd / 2, Wd / 2]) for (const z of [-Dd / 2, Dd / 2]) bars.push([V3(x, 0, z), V3(x, Hh, z)]);
  for (const y of [0.02, Hh]) { bars.push([V3(-Wd / 2, y, -Dd / 2), V3(Wd / 2, y, -Dd / 2)], [V3(-Wd / 2, y, Dd / 2), V3(Wd / 2, y, Dd / 2)], [V3(-Wd / 2, y, -Dd / 2), V3(-Wd / 2, y, Dd / 2)], [V3(Wd / 2, y, -Dd / 2), V3(Wd / 2, y, Dd / 2)]); }
  for (const [a, b] of bars) { const L = a.distanceTo(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, L, 8), frameM); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); TRAP.add(c); }
  // wire mesh on 3 sides + roof (door side z = +D/2 open)
  const pts = []; const st = 0.1;
  for (let x = -Wd / 2; x <= Wd / 2 + 1e-6; x += st) { pts.push(V3(x, 0, -Dd / 2), V3(x, Hh, -Dd / 2), V3(x, Hh, -Dd / 2), V3(x, Hh, Dd / 2)); }
  for (let y = 0; y <= Hh + 1e-6; y += st) { pts.push(V3(-Wd / 2, y, -Dd / 2), V3(Wd / 2, y, -Dd / 2), V3(-Wd / 2, y, -Dd / 2), V3(-Wd / 2, y, Dd / 2), V3(Wd / 2, y, -Dd / 2), V3(Wd / 2, y, Dd / 2)); }
  for (let z = -Dd / 2; z <= Dd / 2 + 1e-6; z += st) { pts.push(V3(-Wd / 2, 0, z), V3(-Wd / 2, Hh, z), V3(Wd / 2, 0, z), V3(Wd / 2, Hh, z), V3(-Wd / 2, Hh, z), V3(Wd / 2, Hh, z)); }
  TRAP.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#b8b2a8', transparent: true, opacity: 0.55 })));
  // bait: a dark lumpy mound (no gore) under leaf litter
  const mg = new THREE.SphereGeometry(1, 32, 20); { const p = mg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.25 * jfbm(x * 2 + 9, y * 2, z * 2, 3); p.setXYZ(i, x * k, Math.max(y, -0.2) * k, z * k); } mg.computeVertexNormals(); }
  const mound = new THREE.Mesh(mg, new THREE.MeshStandardMaterial({ color: '#5e4a44', roughness: 0.8 })); mound.scale.set(0.5, 0.22, 0.3); mound.position.set(-0.3, 0.05, -0.1); TRAP.add(mound);
  const R = mulberry(4); const trunkM = new THREE.MeshStandardMaterial({ color: '#4a3a2c', roughness: 1 }); trunkM.onBeforeCompile = barkMat.onBeforeCompile;
  for (let i = 0; i < 18; i++) { const a = R() * TAU, r = 5 + R() * 20; const h = 30; const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.25 + R() * 0.5, 0.4 + R() * 0.7, h, 14), trunkM); tr.position.set(Math.cos(a) * r, h / 2, Math.sin(a) * r - 6); TRAP.add(tr); }
  TRAP.add(forestPatch(300, R, R => { const a = Math.PI + R() * Math.PI, r = 4 + R() * 25; return [Math.cos(a) * r, 0.2 + R() * 0.6, Math.sin(a) * r - 2, 0.4 + R() * 0.9]; }, ['#2e5a1e', '#3f6e26', '#4d7d2a'])); }
const FLIES = pointCloud(40, i => ({ p: [0, 0, 0], c: [0.05, 0.05, 0.05], s: 1 }), 0.02, 1, false); TRAP.add(FLIES); FLIES.material.blending = THREE.NormalBlending;
function flies(t) { const p = FLIES.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const a = t * (2 + (i % 5)) + i * 1.7; p.setXYZ(i, -0.3 + 0.5 * Math.sin(a) * Math.cos(i), 0.35 + 0.2 * Math.sin(a * 1.3 + i), -0.1 + 0.4 * Math.cos(a * 0.9 + i * 0.5)); } p.needsUpdate = true; FLIES.material.uniforms.uT.value = t; }
const TV = makeVulture(); TRAP.add(TV);

// ---------------- DNA wall: 86 species tiles (group sizes from Whitworth et al. 2026) ----------------
const GROUPS86 = [['primates', 13, '#ffb347'], ['roedores', 13, '#c9a27a'], ['xenartros', 8, '#9be37a'], ['ungulados', 6, '#d6c06a'], ['reptiles', 6, '#6fd1a0'], ['felinos', 5, '#ffd84a'], ['carnívoros', 11, '#ff8a6a'],
  ['peces', 5, '#7fb8ff'], ['anfibios', 4, '#a6e07a'], ['marsupiales', 3, '#e0a0d0'], ['cetáceos', 2, '#5fe0ff'], ['murciélago', 1, '#b0a0ff'], ['conejo', 1, '#e8d0b0'], ['domésticos', 8, '#f0f0f0']];
const TILES = new THREE.Group(); scene.add(TILES); const TL = [];
{ const geo = new THREE.BoxGeometry(0.9, 0.9, 0.12); let idx = 0; const order = []; for (const [name, n, col] of GROUPS86) for (let i = 0; i < n; i++) order.push([name, col]);
  const R = mulberry(77); for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const COLS = 9; for (let i = 0; i < 86; i++) { const [name, col] = order[i]; const r = Math.floor(i / COLS), c = i % COLS; const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#1c2a2e', roughness: 0.35, metalness: 0.2, emissive: new THREE.Color(col), emissiveIntensity: 0.0, envMap: ENV, envMapIntensity: 0.6 }));
    const x = (c - (COLS - 1) / 2) * 1.08, y = (4.5 - r) * 1.08; const ang = x / 9; m.position.set(Math.sin(ang) * 9, y, -Math.cos(ang) * 9 + 9); m.rotation.y = -ang; m.userData = { name, col: new THREE.Color(col), home: m.position.clone(), seed: R() }; TILES.add(m); TL.push(m); } }
const DNAFIELD = pointCloud(1400, i => { const R = Math.random; return { p: [(R() - 0.5) * 16, (R() - 0.5) * 14, (R() - 0.5) * 10 - 2], c: [0.3, 0.8, 1.0], s: 0.3 + R() }; }, 0.05, 0.5); TILES.add(DNAFIELD);

// ---------------- flock of 45 circling over the canopy ----------------
const FLOCK = []; { const R = mulberry(45); for (let i = 0; i < 45; i++) { const f = makeFlier(); f.userData.r = 18 + R() * 55; f.userData.h = 60 + R() * 45; f.userData.ph = R() * TAU; f.userData.w = 0.18 + R() * 0.1; f.userData.cx = (R() - 0.5) * 30; f.userData.cz = (R() - 0.5) * 30; f.scale.setScalar(2.2); FOREST.add(f); FLOCK.push(f); } }
function flock(t, k = 1, cx = 0, cz = 0) { FLOCK.forEach((f, i) => { const u = f.userData; f.visible = i < Math.round(45 * k); const a = u.ph + t * u.w; f.position.set(cx + u.cx + Math.cos(a) * u.r, u.h, cz + u.cz + Math.sin(a) * u.r); f.rotation.order = 'YXZ'; f.rotation.set(0.35, -a - Math.PI / 2, 0); f.userData.flap(t * 3 + i, (i % 7 === 0) ? 0.35 : 0.04); }); }
