
// ================= «Peces del siglo XIX» — blue suckers (Cycleptus elongatus) of the Missouri River, their otoliths and the bomb pulse =================
SKY.visible = false; BAND.visible = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const WATER = new THREE.Color('#1d3b3a');
scene.background = WATER.clone(); scene.fog = new THREE.FogExp2(WATER.getHex(), 0.045);
renderer.toneMappingExposure = 1.15;

// ---------------- lights ----------------
const SUNL = new THREE.DirectionalLight('#fff1d6', 2.6); SUNL.position.set(4, 20, 6); scene.add(SUNL);
const HEMI = new THREE.HemisphereLight('#9fd6cf', '#3a3222', 1.1); scene.add(HEMI);
const RIM = new THREE.DirectionalLight('#8fd0ff', 0.9); RIM.position.set(-8, 4, -10); scene.add(RIM);

// ---------------- the fish ----------------
const L = 4;
const BACK = new THREE.Color('#33465e'), SIDE = new THREE.Color('#7489a0'), BELLY = new THREE.Color('#d9dcdf');
function bendMat(params, U) {
  const m = new THREE.MeshStandardMaterial(params);
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uPh, uAmp, uK, uHead, uLen;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      `vec3 transformed = vec3(position); float sb = clamp((uHead - position.x) / uLen, 0.0, 1.5); transformed.z += uAmp * (0.10 + sb * sb * 1.1) * sin(uK * sb - uPh);`);
  };
  return m;
}
function fishGeometry() {
  const NX = 140, NT = 56, pos = [], col = [], idx = [], uvs = [];
  const hmax = 0.155 * L;
  for (let i = 0; i <= NX; i++) {
    const s = i / NX * 0.84;                                   // 0 = snout … 0.84 = tail base
    let h = s < 0.27 ? hmax * Math.pow(Math.sin(Math.PI / 2 * Math.min(1, (s + 0.025) / 0.295)), 0.85) : hmax * (1 - (s - 0.27) / 0.57 * 0.8);
    if (s < 0.05) h *= 0.55 + 0.45 * Math.sqrt(s / 0.05);
    const w = h * 0.62 * (s < 0.12 ? 1.05 : 1), yc = s < 0.3 ? 0.06 * h * s / 0.3 : 0.06 * h;
    const x = L * (0.45 - s);
    for (let j = 0; j <= NT; j++) {
      const th = j / NT * TAU, sy = Math.sin(th), cz = Math.cos(th);
      const y = yc + h / 2 * sy * (sy < 0 ? 0.86 : 1), z = w / 2 * cz;
      pos.push(x, y, z); uvs.push(s / 0.84, j / NT);
      const k = (sy + 1) / 2; const c = k > 0.55 ? SIDE.clone().lerp(BACK, (k - 0.55) / 0.45) : BELLY.clone().lerp(SIDE, Math.pow(k / 0.55, 1.6));
      const n = 0.92 + 0.08 * Math.sin(i * 1.7 + j * 2.3) * Math.sin(i * 0.9 - j * 1.1);   // faint scale texture
      col.push(c.r * n, c.g * n, c.b * n);
    }
  }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  // snout cap
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const FISHGEO = fishGeometry();
const SCALETEX = (() => { const c = document.createElement('canvas'); c.width = 2048; c.height = 512; const x = c.getContext('2d'); x.fillStyle = '#f6f6f6'; x.fillRect(0, 0, 2048, 512);
  const nu = 46, nv = 16, du = 2048 / nu, dv = 512 / nv;
  for (let j = -1; j <= nv; j++) for (let i = -1; i <= nu; i++) { const cx = i * du + (j % 2) * du / 2, cy = j * dv + dv / 2; const g = x.createRadialGradient(cx - du * 0.1, cy, 2, cx, cy, du * 0.75); g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#ececec'); g.addColorStop(1, '#b4b4b4');
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, du * 0.62, -Math.PI / 2, Math.PI / 2, false); x.closePath(); x.fill(); x.strokeStyle = 'rgba(60,60,60,.35)'; x.lineWidth = 2; x.beginPath(); x.arc(cx, cy, du * 0.62, -Math.PI / 2 - 0.2, Math.PI / 2 + 0.2, false); x.stroke(); }
  x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(0, 512 * 0.03, 2048, 5); x.fillRect(0, 512 * 0.47, 2048, 5);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; })();
const hAt = s => { const hmax = 0.155 * L; return s < 0.27 ? hmax * Math.pow(Math.sin(Math.PI / 2 * Math.min(1, (s + 0.025) / 0.295)), 0.85) : hmax * (1 - (s - 0.27) / 0.57 * 0.8); };
function finShape(pts) { const sh = new THREE.Shape(); pts.forEach(([s, y], i) => { const x = L * (0.45 - s); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }); return new THREE.ShapeGeometry(sh, 24); }
function makeFish(seed = 1, scale = 1) {
  const U = { uPh: { value: 0 }, uAmp: { value: 0.11 }, uK: { value: 5.5 }, uHead: { value: L * 0.45 }, uLen: { value: L } };
  const g = new THREE.Group(); const body = new THREE.Mesh(FISHGEO, bendMat({ vertexColors: true, map: SCALETEX, roughness: 0.38, metalness: 0.1, transparent: true, opacity: 1 }, U)); g.add(body);
  const finM = bendMat({ color: '#4a5d74', roughness: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }, U);
  const top = s => hAt(s) * 0.5 + 0.06 * hAt(s) - 0.01, bot = s => -hAt(s) * 0.43 + 0.05 * hAt(s) + 0.01;
  // tall falcate dorsal fin (long base)
  const dorsal = new THREE.Mesh(finShape([[0.24, top(0.24)], [0.255, top(0.24) + 0.52], [0.29, top(0.24) + 0.5], [0.31, top(0.3) + 0.22], [0.36, top(0.36) + 0.11], [0.47, top(0.47) + 0.05], [0.5, top(0.5)]]), finM); g.add(dorsal);
  // forked caudal fin
  const tb = 0.84, ty = 0.06 * hAt(0.84);
  const caudal = new THREE.Mesh(finShape([[tb - 0.02, ty + 0.1], [tb + 0.07, ty + 0.36], [tb + 0.16, ty + 0.52], [tb + 0.11, ty + 0.26], [tb + 0.075, ty + 0.02], [tb + 0.11, ty - 0.24], [tb + 0.16, ty - 0.48], [tb + 0.07, ty - 0.32], [tb - 0.02, ty - 0.09]]), finM); g.add(caudal);
  const anal = new THREE.Mesh(finShape([[0.66, bot(0.66)], [0.67, bot(0.66) - 0.2], [0.71, bot(0.7) - 0.16], [0.74, bot(0.74)]]), finM); g.add(anal);
  for (const sgn of [-1, 1]) {
    const pec = new THREE.Mesh(finShape([[0.17, 0], [0.2, -0.05], [0.29, -0.06], [0.26, 0.02]]), finM); pec.position.z = sgn * 0.13; pec.rotation.x = sgn * 1.0; pec.position.y = bot(0.18) + 0.05; g.add(pec);
    const pel = new THREE.Mesh(finShape([[0.45, 0], [0.47, -0.04], [0.54, -0.05], [0.52, 0.01]]), finM); pel.position.z = sgn * 0.09; pel.rotation.x = sgn * 1.1; pel.position.y = bot(0.47) + 0.04; g.add(pel);
    const ex = L * (0.45 - 0.07); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.027, 24, 16).scale(1, 1, 0.55).translate(ex, 0.04, sgn * 0.104), bendMat({ color: '#07080a', roughness: 0.1, metalness: 0.3 }, U)); g.add(eye);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.031, 0.009, 10, 28).translate(ex, 0.04, sgn * 0.106), bendMat({ color: '#c2a254', roughness: 0.35, metalness: 0.35 }, U)); g.add(ring);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.016, 8, 20).rotateX(Math.PI / 2).translate(L * (0.45 - 0.03), -0.075, 0), bendMat({ color: '#8a7f78', roughness: 0.7 }, U)); g.add(mouth);
  // the two ear-stones (only visible in the x-ray)
  const otoM = bendMat({ color: '#fff4dc', emissive: '#ffcf80', emissiveIntensity: 0, roughness: 0.4, transparent: true, opacity: 0 }, U);
  const otos = [-1, 1].map(sgn => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 14).scale(1.5, 1, 0.6).translate(L * (0.45 - 0.12), 0.0, sgn * 0.05), otoM); o.userData.c = V3(L * (0.45 - 0.12), 0.0, sgn * 0.05); g.add(o); return o; });
  g.scale.setScalar(scale);
  return { g, U, body, finM, otoM, otos, seed };
}
const HERO = makeFish(1, 1); scene.add(HERO.g);
const SCHOOL = []; { const R = mulberry(9); for (let i = 0; i < 9; i++) { const f = makeFish(i + 2, 0.82 + R() * 0.3); f.off = V3((R() - 0.5) * 16, (R() - 0.5) * 2.2, (R() - 0.5) * 10); f.ph = R() * 10; f.sp = 0.8 + R() * 0.35; scene.add(f.g); SCHOOL.push(f); } }
const HROT = TAU * 69 / DUR;
function swim(f, t, rate = HROT) { f.U.uPh.value = rate * t + (f.seed * 1.7); }

// ---------------- the river ----------------
const RIVER = new THREE.Group(); scene.add(RIVER);
function gravelTex() { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const R = mulberry(4); x.fillStyle = '#6a5f4c'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2600; i++) { const r = 2 + Math.pow(R(), 3) * 18, px = R() * 512, py = R() * 512; const v = 60 + R() * 90; x.fillStyle = `rgb(${v + 18},${v + 10},${v - 8})`; x.beginPath(); x.ellipse(px, py, r, r * (0.6 + R() * 0.4), R() * 3, 0, TAU); x.fill(); x.fillStyle = 'rgba(0,0,0,.18)'; x.beginPath(); x.ellipse(px + r * .2, py + r * .25, r, r * .6, 0, 0, TAU); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(40, 40); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
const BED_Y = -1.6;
{
  const g = new THREE.PlaneGeometry(400, 400, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, BED_Y + 0.35 * Math.sin(x * 0.21) * Math.cos(z * 0.17) + 0.15 * Math.sin(x * 0.6 + z * 0.4) + 0.012 * z * z * (Math.abs(z) > 8 ? 1 : 0) * 0.3); }
  g.computeVertexNormals(); RIVER.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: gravelTex(), roughness: 0.95 })));
  // rocks
  const R = mulberry(21), N = 260; const rock = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#77705f', roughness: 0.9, flatShading: false }), N); const M = new THREE.Matrix4(), q = new THREE.Quaternion();
  for (let i = 0; i < N; i++) { const s = 0.15 + Math.pow(R(), 3) * 1.1; const x = (R() - 0.5) * 90, z = (R() - 0.5) * 50 - 6; M.compose(V3(x, BED_Y - s * 0.3, z), q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)), V3(s * (1 + R()), s * 0.6, s * (1 + R() * 0.6))); rock.setMatrixAt(i, M); }
  RIVER.add(rock);
  // caustics on the bed (additive)
  const cau = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `uniform float uT; varying vec3 vW; void main(){ vec2 p = vW.xz*0.55; float a = abs(snoise(vec3(p, uT*0.35))); float b = abs(snoise(vec3(p*1.7+3.0, uT*0.5))); float c = pow(1.0 - min(a,b), 7.0); float d = length(vW.xz - cameraPosition.xz); gl_FragColor = vec4(vec3(1.0,0.95,0.75)*c*0.13*smoothstep(28.,4.,d), 1.0); }` }));
  cau.rotation.x = -Math.PI / 2; cau.position.y = BED_Y + 0.25; RIVER.add(cau); RIVER.userData.cau = cau;
  // water surface seen from below
  const surf = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.ShaderMaterial({ side: THREE.DoubleSide, transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } },
    vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `uniform float uT; varying vec3 vW; void main(){ float n = fbm(vec3(vW.xz*0.12, uT*0.2)); float d = length(vW.xz - cameraPosition.xz); vec3 c = mix(vec3(0.25,0.45,0.42), vec3(0.85,0.95,0.85), smoothstep(0.0,0.6,n)); gl_FragColor = vec4(c, 0.9*smoothstep(45.,8.,d)); }` }));
  surf.rotation.x = Math.PI / 2; surf.position.y = 7; RIVER.add(surf); RIVER.userData.surf = surf;
  // light shafts
  const shM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uI: { value: 0.12 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uI; varying vec2 vUv; void main(){ float a = smoothstep(0.0,0.5,vUv.x)*smoothstep(1.0,0.5,vUv.x)*pow(vUv.y,1.4); gl_FragColor = vec4(vec3(0.9,1.0,0.85)*a*uI, 1.0); }` });
  RIVER.userData.shafts = []; const R2 = mulberry(31);
  for (let i = 0; i < 14; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.2 + R2() * 2.5, 12), shM); s.position.set((R2() - 0.5) * 40, 1.5, (R2() - 0.5) * 24 - 4); s.rotation.set(0, R2() * 3, 0.25); RIVER.add(s); RIVER.userData.shafts.push(s); }
  // suspended sediment
  const SED = (() => { const R = mulberry(41); return pointCloud(5000, () => ({ p: [(R() - 0.5) * 40, BED_Y + R() * 8, (R() - 0.5) * 30], c: [0.5, 0.55, 0.45].map(v => v * (0.15 + R() * 0.25)), s: 0.4 + R() }), 0.05, 1); })();
  RIVER.add(SED); RIVER.userData.sed = SED;
  // the dam (far upstream, at x = 60): concrete wall with buttress lines and a spillway lip
  const dam = new THREE.Group(); dam.position.set(60, 0, 0); RIVER.add(dam);
  const conc = new THREE.MeshStandardMaterial({ color: '#8e8c84', roughness: 0.92 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(3, 14, 60), conc); wall.position.set(0, 5.4, 0); dam.add(wall);
  for (let k = -5; k <= 5; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 14, 0.5), new THREE.MeshStandardMaterial({ color: '#77756e', roughness: 0.95 })); b.position.set(-1.6, 5.4, k * 4.2); dam.add(b); }
  const algae = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, 60), new THREE.MeshStandardMaterial({ color: '#3f5a2c', roughness: 1 })); algae.position.set(-1.56, BED_Y + 1.1, 0); dam.add(algae);
  RIVER.userData.dam = dam;
}

// ---------------- the lab: the otolith and its thin section ----------------
const LAB = new THREE.Group(); LAB.position.set(0, 200, 0); scene.add(LAB);
const LABBG = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `varying vec3 vD; void main(){ float h = vD.y*0.5+0.5; gl_FragColor = vec4(mix(vec3(0.015,0.03,0.04), vec3(0.08,0.13,0.15), h), 1.0); }` })); LAB.add(LABBG);
// lumpy 3D otolith (a flattened, lobed stone)
const OTO = (() => { const g = new THREE.SphereGeometry(1, 128, 96); const p = g.attributes.position; const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const a = Math.atan2(v.y, v.x); let r = 1 + 0.025 * Math.sin(a * 9) + 0.015 * Math.sin(a * 17 + 1) + 0.28 * Math.exp(-Math.pow((a - 0.25) / 0.22, 2)); if (v.x < -0.4) r *= 1 - 0.18 * (-v.x - 0.4); v.multiplyScalar(r); v.x *= 1.45; v.z *= 0.42 * (1 - 0.25 * v.y * v.y); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#f3ead8', roughness: 0.35, transmission: 0, clearcoat: 0.6, clearcoatRoughness: 0.4, sheen: 0.3 })); })();
LAB.add(OTO);
const LABKEY = new THREE.DirectionalLight('#fff4e0', 2.4); LABKEY.position.set(3, 5, 6); LAB.add(LABKEY); LAB.add(LABKEY.target);
const LABRIM = new THREE.DirectionalLight('#7fc8ff', 1.4); LABRIM.position.set(-6, 2, -4); LAB.add(LABRIM);
// the polished thin section: 130 translucent annual rings, highlight by count, a carbon-14 band
const SECT = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.0), new THREE.ShaderMaterial({ transparent: true, fog: false, uniforms: { uCount: { value: 0 }, uBand: { value: 0 }, uOp: { value: 1 }, uN: { value: 130 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uCount, uBand, uOp, uN; varying vec2 vUv;
    void main(){ vec2 p = (vUv - vec2(0.47, 0.5)) * vec2(4.2, 3.0); float a = atan(p.y, p.x);
      float edge = 1.0 + 0.025*sin(a*9.0) + 0.015*sin(a*17.0+1.0) + 0.28*exp(-pow((a-0.25)/0.22, 2.0)); vec2 q = p / vec2(1.92, 1.32);
      float r = length(q) / edge; if (r > 1.0) discard;
      float rr = pow(r, 0.85) * uN + 0.6*snoise(vec3(p*1.4, 2.0));          // ring index (0 = core, 130 = edge), slightly wobbly
      float fw = fwidth(rr); float ring = smoothstep(0.30 - fw, 0.30 + fw, abs(fract(rr) - 0.5)) * clamp(1.6 - fw * 2.0, 0.0, 1.0);             // dark winter line at each year boundary
      float wide = smoothstep(0.25, 0.0, r) * 0.08;
      vec3 base = mix(vec3(0.93,0.86,0.70), vec3(0.78,0.66,0.46), r) + wide;
      vec3 col = base * (1.0 - 0.5*ring);
      float counted = step(rr, uCount); col = mix(col, col*vec3(1.15,1.0,0.75) + vec3(0.08,0.05,0.0), counted*0.55);
      float band = uBand * smoothstep(65.5, 66.5, rr) * smoothstep(75.5, 74.5, rr); col = mix(col, vec3(0.3,1.0,0.5), band*0.95);
      float rim = smoothstep(0.96, 1.0, r); col *= 1.0 - 0.5*rim;
      gl_FragColor = vec4(col, uOp); }` }));
LAB.add(SECT);

// ---------------- timeline ----------------
const fishX = t => -1.0 + 0.95 * t;                                  // hero swims +x in the opening (and at the loop)
function hookCam(t) { const fx = fishX(t); const k = eo(seg(t, 0, 0.8)); return [fx + lerp(4.6, 3.9, k), lerp(0.3, 0.1, k), lerp(3.4, 2.7, k), fx + 1.25, 0.2, 0, 42]; }
function hideAll() { for (const o of [HERO.g, RIVER, LAB, ...SCHOOL.map(f => f.g)]) o.visible = false; }
function heroAt(x, y, z, yaw, t, rate = HROT) { HERO.g.visible = true; HERO.g.position.set(x, y, z); HERO.g.rotation.set(0, yaw, 0.02 * Math.sin(t * 1.3)); swim(HERO, t, rate); }
function schoolAt(t, cx, cz, yaw = 0, spread = 1, swimming = 1) { SCHOOL.forEach((f, i) => { f.g.visible = true; const o = f.off; f.g.position.set(cx + o.x * spread + (swimming ? f.sp * 0.8 * t : 0), 0.15 + o.y + 0.15 * Math.sin(t * 0.8 + f.ph), cz + o.z * spread); f.g.rotation.set(0, yaw + 0.12 * Math.sin(t * 0.4 + f.ph), 0); swim(f, t + f.ph, 6.2 * f.sp); }); }
function xray(k) { HERO.body.material.opacity = 1 - 0.78 * k; HERO.finM.opacity = 0.88 * (1 - 0.7 * k); HERO.body.material.depthWrite = k < 0.05; HERO.otoM.opacity = k; HERO.otoM.emissiveIntensity = 0.5 * k; HERO.body.material.opacity = 1 - 0.45 * k; }
let STATE = {};
function update(t) {
  hideAll(); STATE = {}; xray(0);
  RIVER.userData.cau.material.uniforms.uT.value = t; RIVER.userData.surf.material.uniforms.uT.value = t; RIVER.userData.sed.rotation.y = 0.004 * t;
  scene.fog.density = 0.045; scene.background.copy(WATER); bloom.strength = 0.25; renderer.toneMappingExposure = 1.15;
  for (const s of RIVER.userData.shafts) s.lookAt(cam.position.x, s.position.y, cam.position.z);
  const river = () => { RIVER.visible = true; };
  const lab = () => { LAB.visible = true; scene.fog.density = 0.0; scene.background.set('#020608'); bloom.strength = 0.35; };
  if (t < 5.04) {                                                     // A + B: the hero swims at us; "40" then "130"
    river(); heroAt(fishX(t), 0.15, 0, 0, t); let c = hookCam(t);
    if (t > 3.0) { const k = eio(seg(t, 3.0, 5.04)); const fx = fishX(t); c = LV(c, [fx + 0.6, 0.35, 4.6, fx + 0.4, 0.15, 0, 42], k); }
    look(...c);
    for (const s of RIVER.userData.shafts) s.lookAt(cam.position.x, s.position.y, cam.position.z);
  } else if (t < 9.68) {                                              // C: the school over the gravel
    river(); schoolAt(t - 5.04, -6, -2, 0, 1); heroAt(-4 + 0.9 * (t - 5.04), 0.3, 1.5, 0, t);
    const k = eio(seg(t, 5.04, 9.68)); look(lerp(-14, -6, k), lerp(5.5, 2.4, k), lerp(14, 11, k), lerp(-3, 0, k), 0, -1, 44);
  } else if (t < 14.24) {                                             // D: profile dolly, tail to head
    river(); heroAt(0.6 * (t - 9.68), 0.15, 0, 0, t, 6); const fx = 0.6 * (t - 9.68); const k = eio(seg(t, 9.68, 14.24));
    look(fx + lerp(-1.4, 1.4, k), 0.25, lerp(4.4, 4.0, k), fx + lerp(-0.9, 1.0, k), 0.15, 0, 40);
  } else if (t < 17.5) {                                             // E: into the head — x-ray, the ear-stones
    river(); const fx = 0.6 * (t - 9.68); heroAt(fx, 0.15, 0, 0, t, 5); const hx = fx + L * (0.45 - 0.12);
    const k = eio(seg(t, 14.24, 16.4)); look(hx + lerp(1.6, 0.9, k), lerp(0.5, 0.35, k), lerp(4.2, 2.1, k), hx - 0.1, 0.1, 0, 40);
    xray(ss(seg(t, 15.6, 16.3))); HERO.g.updateMatrixWorld(true); STATE.oto = HERO.g.localToWorld(HERO.otos[1].userData.c.clone());
  } else if (t < 34.44) {                                             // F–I: the lab — stone, section, microscope, timeline
    lab();
    const cut = eio(seg(t, 20.4, 21.8));
    OTO.visible = cut < 0.99; OTO.rotation.set(0.35 + 0.25 * Math.sin(t * 0.6), t * 0.6, 0.15); OTO.position.set(0, lerp(0, 4.5, cut), lerp(0, -2, cut)); OTO.scale.setScalar(Math.max(0.01, 1 - cut));
    SECT.visible = t > 20.5; SECT.material.uniforms.uOp.value = ss(seg(t, 20.5, 21.5)); SECT.position.set(0, 0, 0); SECT.rotation.set(lerp(-0.9, 0, cut), lerp(0.5, 0, cut), 0);
    SECT.material.uniforms.uCount.value = 0; SECT.material.uniforms.uBand.value = 0;
    if (t < 20.4) look(0, 200 + 0.4, lerp(7.2, 5.8, seg(t, 17.5, 20.4)), 0, 200, 0, 38);
    else if (t < 23.78) { const k = eio(seg(t, 20.4, 23.0)); look(0, 200 + lerp(0.4, 0, k), lerp(6.2, 11.0, k), 0, 200 - lerp(0, 0.3, k), 0, 38); }
    else if (t < 28.96) {                                             // microscope: pan from the core to the edge while counting
      const k = eio(seg(t, 24.6, 28.2)); const n = 130 * k; SECT.material.uniforms.uCount.value = n;
      const px = lerp(-0.06, 1.4, k); look(px, 200, 2.3, px, 200, 0, 38);
    } else { look(0, 200, lerp(11.6, 10.8, seg(t, 28.96, 34.44)), 0, 200 - 1.3, 0, 38); SECT.material.uniforms.uCount.value = 130; }
  } else if (t < 43.12) {                                             // J: the bomb pulse — the 1950s–60s rings light up
    lab(); SECT.visible = true; SECT.material.uniforms.uOp.value = 1; SECT.material.uniforms.uCount.value = 0; SECT.rotation.set(0, 0, 0);
    SECT.material.uniforms.uBand.value = ss(seg(t, 40.0, 40.8)); const k = seg(t, 34.44, 43.12);
    look(0, 200 + 1.4, lerp(11.8, 11.0, k), 0, 200 + 1.7, 0, 38);
  } else if (t < 50.18) {                                             // K: an old population
    river(); schoolAt(t - 43.12, -4, -1, 0, 0.8); heroAt(-2 + 0.8 * (t - 43.12), 0.4, 2.2, 0, t);
    const k = seg(t, 43.12, 50.18); look(lerp(-3, 3, k), lerp(1.2, 3.2, k), 12.5, lerp(0, 3, k), lerp(-1.4, -1.8, k), -1, 46);
  } else if (t < 53.04) {                                             // L: the dam
    river(); const k = seg(t, 50.18, 53.04); const turn = ss(seg(t, 51.6, 52.8));
    SCHOOL.forEach((f, i) => { f.g.visible = true; const o = f.off; const x = 50 + o.x * 0.35 + 4.5 * k - turn * 1.5; f.g.position.set(Math.min(x, 57.6), 0 + o.y * 0.8, o.z * 0.7); f.g.rotation.set(0, turn * Math.PI * (o.z > 0 ? 1 : -1) * 0.9, 0); swim(f, t + f.ph, 6.5 * f.sp); });
    look(lerp(44, 46, k), lerp(1.0, 1.5, k), lerp(11, 10, k), 58, 2.5, 0, 46);
  } else {                                                            // M + N: the question, then back to the opening frame
    river(); const fx = fishX(t - DUR); heroAt(fx, 0.15, 0, 0, t);
    const m = [fx + 0.4, 0.5, 5.0, fx + 0.6, 0.6, 0, 42];
    if (t < 55.48) look(...m); else look(...LV(m, hookCam(0 + (t - DUR)), eio(seg(t, 55.5, 60.9))));
  }
}
