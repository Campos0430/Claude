// ================= «Caballos de azufre» — quadrupeds by code =================
await Promise.all(['800 40px Mont', '900 40px Mont', '600 40px Inter'].map(f => document.fonts.load(f, 'Aaéñ¿ÚÍ0')));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 40, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const lookV = (p, q, fov, roll = 0) => look(p.x, p.y, p.z, q.x, q.y, q.z, fov, roll);
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);

// ---- coat material: vertex colour encodes (dark points, stripe coordinate, light patches) ----
function coatMaterial(o) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: o.rough ?? 0.5, metalness: 0, envMap: ENV, envMapIntensity: 0.45, sheen: o.wrinkle ? 0 : 0.55, sheenRoughness: 0.45, sheenColor: new THREE.Color(o.sheen || '#ffd2a0'), specularIntensity: 0.6 });
  m.userData.u = { uBase: { value: new THREE.Color(o.base) }, uDark: { value: new THREE.Color(o.dark) }, uLight: { value: new THREE.Color(o.light) }, uStripe: { value: o.stripes ? 1 : 0 }, uWrinkle: { value: o.wrinkle ? 1 : 0 } };
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP; uniform vec3 uBase,uDark,uLight; uniform float uStripe,uWrinkle;\nfloat h3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\nfloat vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}')
      .replace('#include <color_fragment>', `
        float dk = clamp(vColor.r,0.,1.), lt = clamp(vColor.b,0.,1.);
        vec3 col = mix(uBase, uLight, lt);
        if (uStripe > 0.5) { float s = vColor.g; float w = fwidth(s)*1.2; float st = smoothstep(0.42-w,0.42+w, abs(fract(s)-0.5)*2.0); col = mix(uBase, uDark, st); col = mix(col, uDark, dk); }
        else col = mix(col, uDark, dk);
        float n = vn(vOP*38.0)*0.5 + vn(vOP*9.0)*0.5;
        col *= 0.9 + 0.2*n;
        if (uWrinkle > 0.5) col *= 0.82 + 0.3*vn(vOP*vec3(14.,40.,14.));
        diffuseColor.rgb *= col;`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + 0.12*(vn(vOP*30.0)-0.5), 0.2, 1.0);');
  };
  return m;
}
const EYE_MAT = new THREE.MeshStandardMaterial({ color: '#0a0706', roughness: 0.12, metalness: 0.0, envMap: ENV, envMapIntensity: 0.9 });
const HOOF_MAT = new THREE.MeshStandardMaterial({ color: '#1c1814', roughness: 0.55 });
const HORN_MAT = new THREE.MeshStandardMaterial({ color: '#a89c88', roughness: 0.7 });

// ---- SDF helpers (CPU) ----
function sdRC(px, py, pz, a, b, ra, rb) { // round cone approx: capsule with lerped radius; returns [d, t]
  const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; const qx = px - a[0], qy = py - a[1], qz = pz - a[2];
  let t = (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t;
  const dx = qx - bx * t, dy = qy - by * t, dz = qz - bz * t; return [Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t), t];
}
function sdEll(px, py, pz, c, r) { const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2]; const k0 = Math.sqrt(x * x + y * y + z * z);
  const x1 = x / r[0], y1 = y / r[1], z1 = z / r[2]; const k1 = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1); return k0 * (k0 - 1) / Math.max(k1, 1e-6); }

// ---- tube along a polyline (legs, tail) with a radius profile ----
function makeTube(N, RAD, mat) {
  const nv = (N + 1) * (RAD + 1); const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3); const idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const curve = new THREE.CatmullRomCurve3([V3(), V3(), V3()], false, 'centripetal'); const P = [], T = [], U = [], S = [];
  for (let i = 0; i <= N; i++) { P.push(V3()); T.push(V3()); U.push(V3()); S.push(V3()); }
  const tmp = V3();
  // pts: Vector3[]; rad(s) -> radius; colf(s, v) -> [dark, stripe, light]; side: preferred "up" for frames
  mesh.userData.set = (pts, rad, colf, upHint = V3(0, 0, 1)) => {
    curve.points = pts; for (let i = 0; i <= N; i++) curve.getPointAt(i / N, P[i]);
    for (let i = 0; i <= N; i++) T[i].subVectors(P[Math.min(N, i + 1)], P[Math.max(0, i - 1)]).normalize();
    for (let i = 0; i <= N; i++) { U[i].copy(upHint).addScaledVector(T[i], -upHint.dot(T[i])).normalize(); S[i].crossVectors(T[i], U[i]).normalize(); }
    for (let i = 0; i <= N; i++) { const s = i / N, r = rad(s);
      for (let j = 0; j <= RAD; j++) { const ph = j / RAD * TAU, c = Math.cos(ph), sn = Math.sin(ph); const k = (i * (RAD + 1) + j) * 3;
        tmp.copy(U[i]).multiplyScalar(c).addScaledVector(S[i], sn); nor[k] = tmp.x; nor[k + 1] = tmp.y; nor[k + 2] = tmp.z;
        pos[k] = P[i].x + tmp.x * r; pos[k + 1] = P[i].y + tmp.y * r; pos[k + 2] = P[i].z + tmp.z * r; col.set(colf(s, j / RAD), k); } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.color.needsUpdate = true; };
  mesh.userData.P = P; mesh.userData.T = T; return mesh;
}

// ---- hair strands: many thin tapered tubes in one geometry ----
function makeStrands(NS, SEG, RAD, mat) {
  const per = (SEG + 1) * (RAD + 1); const pos = new Float32Array(NS * per * 3), nor = new Float32Array(NS * per * 3); const idx = [];
  for (let k = 0; k < NS; k++) for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = k * per + i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true;
  const T = V3(), U = V3(), Sd = V3(), tmp = V3(), up = V3(0, 1, 0);
  mesh.userData.set = (strands, rad) => { // strands: array of arrays of (SEG+1) Vector3
    for (let k = 0; k < NS; k++) { const P = strands[k]; for (let i = 0; i <= SEG; i++) { const q = P ? P[i] : null;
        if (!q) { for (let j = 0; j <= RAD; j++) { const o = (k * per + i * (RAD + 1) + j) * 3; pos[o] = pos[o + 1] = pos[o + 2] = 0; } continue; }
        T.subVectors(P[Math.min(SEG, i + 1)], P[Math.max(0, i - 1)]).normalize(); U.copy(Math.abs(T.y) > 0.9 ? tmp.set(1, 0, 0) : up).addScaledVector(T, -(Math.abs(T.y) > 0.9 ? T.x : T.y)).normalize(); Sd.crossVectors(T, U);
        const r = rad(i / SEG, k); for (let j = 0; j <= RAD; j++) { const a = j / RAD * TAU, c = Math.cos(a), sn = Math.sin(a); const o = (k * per + i * (RAD + 1) + j) * 3;
          tmp.copy(U).multiplyScalar(c).addScaledVector(Sd, sn); nor[o] = tmp.x; nor[o + 1] = tmp.y; nor[o + 2] = tmp.z; pos[o] = q.x + tmp.x * r; pos[o + 1] = q.y + tmp.y * r; pos[o + 2] = q.z + tmp.z * r; } } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; };
  return mesh;
}
const HAIR_MAT = new THREE.MeshStandardMaterial({ color: '#120b08', roughness: 0.42, metalness: 0, envMap: ENV, envMapIntensity: 0.55 });

// ---- species ----
const SPECIES = {
  horse:  { base: '#5f2a12', dark: '#100a08', light: '#e9dfcf', S: 1.0, legLen: 1.0, neck: 1.0, earL: 0.17, bodyR: 1.0, mane: true, tailHair: true, horns: 0, stripes: false, legDark: 0.92, muzzleDark: 0.45 },
  zebra:  { base: '#efeae0', dark: '#0d0b0a', light: '#efeae0', S: 0.88, legLen: 0.95, neck: 0.95, earL: 0.2, bodyR: 1.02, mane: true, tailHair: false, horns: 0, stripes: true, legDark: 0.0, muzzleDark: 0.9 },
  donkey: { base: '#7a7066', dark: '#2f2924', light: '#ddd6ca', S: 0.78, legLen: 0.9, neck: 0.85, earL: 0.36, bodyR: 1.05, mane: true, tailHair: false, horns: 0, stripes: false, legDark: 0.15, muzzleDark: 0.0, lightMuzzle: true },
  rhino:  { base: '#6e6862', dark: '#3c3835', light: '#6e6862', S: 1.0, legLen: 0.62, neck: 0.4, earL: 0.14, bodyR: 1.45, mane: false, tailHair: false, horns: 2, stripes: false, legDark: 0.3, muzzleDark: 0.0, wrinkle: true, rough: 0.85 },
};

// Builds one animal. update(time, opts) poses it in its local frame (x forward, y up, ground at y=0).
function makeQuad(kind, res = 128) {
  const sp = SPECIES[kind]; const S = sp.S; const grp = new THREE.Group(); const mat = coatMaterial({ ...sp });
  const HALF = 1.6 * S, CX = 0.32 * S, CY = 1.45 * S;            // MC cube: body+neck+head
  const mc = new MarchingCubes(res, mat, false, true, 260000); mc.isolation = 0; mc.scale.set(HALF, HALF, HALF); mc.position.set(CX, CY, 0); mc.castShadow = true; mc.receiveShadow = true; mc.frustumCulled = false; grp.add(mc);
  const legs = [0, 1, 2, 3].map(() => { const m = makeTube(46, 18, mat); grp.add(m); return m; });
  const hooves = legs.map(() => { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.052 * S, 0.068 * S, 0.09 * S, 18), HOOF_MAT); h.castShadow = true; grp.add(h); return h; });
  const tail = makeTube(30, 12, mat); grp.add(tail);
  const MANE_N = 168, TAIL_N = 130, SEGH = 9; const mane = sp.tailHair ? makeStrands(MANE_N, SEGH, 5, HAIR_MAT) : null, tailH = sp.tailHair ? makeStrands(TAIL_N, 12, 5, HAIR_MAT) : null; if (mane) { grp.add(mane); grp.add(tailH); }
  const HR = Array.from({ length: 400 }, (_, i) => { const R = mulberry(i * 17 + 5); return [R(), R(), R(), R()]; });
  const eyes = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.026 * S, 20, 14), EYE_MAT); grp.add(e); return e; });
  const horns = []; for (let i = 0; i < sp.horns; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(i ? 0.06 : 0.1, i ? 0.16 : 0.34, 16), HORN_MAT); h.castShadow = true; grp.add(h); horns.push(h); }
  const st = { prims: [] };
  const rot = (p, c, a) => { const s = Math.sin(a), co = Math.cos(a); const x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * co - y * s, c[1] + x * s + y * co, p[2]]; };
  function legIK(H, F, a, b, front) { const dx = F[0] - H[0], dy = F[1] - H[1]; let d = Math.hypot(dx, dy); const dd = Math.min(Math.max(d, 1e-3), (a + b) * 0.999);
    const al = Math.acos(clamp((a * a + dd * dd - b * b) / (2 * a * dd), -1, 1)) * (front ? 1 : -1); const ux = dx / d, uy = dy / d; const c = Math.cos(al), s = Math.sin(al);
    const jx = H[0] + a * (ux * c - uy * s), jy = H[1] + a * (ux * s + uy * c); const fx = H[0] + ux * dd, fy = H[1] + uy * dd; return [[jx, jy, H[2]], [fx, fy, F[2]]]; }

  // opts: { gait:'gallop'|'stand'|'walk', phase (cycles), x (world-forward offset of the body for planted feet), speed, look (head turn) }
  function update(o) {
    const g = o.gait || 'gallop'; const ph = o.phase || 0; const u = ph - Math.floor(ph); const W2 = TAU * ph;
    const run = g === 'gallop' ? 1 : g === 'walk' ? 0.35 : 0;
    const bob = run * 0.055 * S * Math.sin(2 * W2 + 0.6) + (g === 'stand' ? 0.006 * Math.sin(o.t * 1.6) : 0), pitch = run * 0.07 * Math.sin(W2 + 0.3);
    const PIV = [0, 1.3 * S, 0]; const B = p => { const q = rot([p[0] * S, p[1] * S, p[2] * S], PIV, pitch); q[1] += bob; return q; };
    const R = sp.bodyR;
    const nod = run * 0.06 * Math.sin(W2 - 0.9) + (o.headDip || 0);
    const prims = [];
    // torso
    const lowB = sp.legLen < 0.8 ? -0.25 : 0; // rhino: body sits low
    const yy = v => v + lowB;
    const EQ = kind !== 'rhino';
    const E = (c, r, extra = {}) => prims.push({ e: true, c, r, dk: 0, ax: 'x', ...extra });
    const C = (c, c2, r1, r2, extra = {}) => prims.push({ c, c2, r1, r2, dk: 0, ax: 'x', ...extra });
    let nb, nt, headDir, HL, poll, muz, headP, muzzleBall, eyeP = null;
    if (EQ) {
      const w = R;
      E(B([0.0, 1.3, 0]), [0.70 * S, 0.31 * S, 0.29 * S * w]);
      E(B([0.5, 1.31, 0]), [0.40 * S, 0.33 * S, 0.26 * S * w]);
      E(B([0.15, 1.1, 0]), [0.46 * S, 0.17 * S, 0.25 * S * w], { belly: 1 });
      E(B([-0.58, 1.38, 0]), [0.42 * S, 0.29 * S, 0.29 * S * w]);
      E(B([-0.84, 1.31, 0]), [0.2 * S, 0.24 * S, 0.24 * S * w]);
      E(B([-0.3, 1.17, 0]), [0.34 * S, 0.2 * S, 0.27 * S * w]);
      C(B([0.22, 1.5, 0]), B([0.66, 1.56, 0]), 0.13 * S, 0.12 * S, { zs: 1.9 });
      C(B([-0.25, 1.5, 0]), B([-0.7, 1.55, 0]), 0.14 * S, 0.12 * S, { zs: 1.4 });
      for (const z of [-1, 1]) {
        C(B([0.46, 1.52, 0.13 * z * w]), B([0.74, 1.08, 0.14 * z * w]), 0.12 * S, 0.11 * S, { zs: 1.3 });
        E(B([0.84, 1.17, 0.09 * z * w]), [0.11 * S, 0.13 * S, 0.1 * S]);
        C(B([-0.68, 1.4, 0.15 * z * w]), B([-0.44, 1.0, 0.15 * z * w]), 0.21 * S, 0.12 * S);
      }
      nb = B([0.62, 1.5, 0]); nt = B([0.62 + 0.5 * sp.neck, 1.5 + 0.56 * sp.neck, 0]); nt[1] += nod;
      C(nb, nt, 0.17 * S, 0.1 * S, { ax: 'neck', zs: 1.7 });
      const thr = [nt[0] - 0.15 * S, nt[1] - 0.03 * S, 0];
      const cb = B([0.82, 1.22, 0]);
      C(cb, thr, 0.19 * S, 0.085 * S, { ax: 'neck', zs: 1.5 });
      C([(nb[0] + cb[0]) / 2, (nb[1] + cb[1]) / 2, 0], [(nt[0] + thr[0]) / 2, (nt[1] + thr[1]) / 2, 0], 0.2 * S, 0.095 * S, { ax: 'neck', zs: 1.6 });
      const ang = (kind === 'donkey' ? -0.95 : -0.8) + nod * 2 + (o.headUp || 0); headDir = [Math.cos(ang), Math.sin(ang)]; HL = (kind === 'donkey' ? 0.58 : 0.64) * S;
      const back = [headDir[1], -headDir[0]];
      poll = [nt[0] + 0.07 * S, nt[1] + 0.03 * S, 0]; muz = [poll[0] + headDir[0] * HL, poll[1] + headDir[1] * HL, 0];
      const at = (f, b2 = 0) => [poll[0] + headDir[0] * HL * f + back[0] * b2, poll[1] + headDir[1] * HL * f + back[1] * b2, 0];
      // sculpted head: side profile (forehead/nasal line + rounded jaw) swept with elliptical cross-sections, nostrils and mouth carved in
      const L = HL, dxh = headDir[0], dyh = headDir[1], bx = back[0], by = back[1], DK = kind === 'donkey';
      const vt = u => (-0.04 - 0.012 * Math.exp(-(((u - 0.9) / 0.08) ** 2))) * S;                 // straight forehead/nasal line, muzzle rounding forward
      const vb = u => (0.16 + 0.15 * Math.exp(-(((u - 0.24) / (DK ? 0.2 : 0.17)) ** 2)) - 0.03 * u + 0.025 * Math.exp(-(((u - 0.86) / 0.07) ** 2))) * S; // big round jaw → deep muzzle + lower lip
      const ww = u => (0.082 + 0.04 * Math.exp(-(((u - 0.2) / 0.2) ** 2)) + 0.008 * Math.exp(-(((u - 0.9) / 0.07) ** 2))) * S * (DK ? 1.05 : 1); // broad forehead/jaws, wide face, muzzle ~2/3 of the forehead
      const NOS = [0.9, 0.3], MOUTH = 0.88;
      const sdHead = (x, y, z) => { const qx = x - poll[0], qy = y - poll[1]; const u = (qx * dxh + qy * dyh) / L, v = qx * bx + qy * by;
        const uc = clamp(u, 0, 1); const t = vt(uc), bt2 = vb(uc), hh = (bt2 - t) / 2, vc = (bt2 + t) / 2, w = ww(uc);
        // cross-section: ellipse, a bit flatter (narrower) under the jaw
        const dv = (v - vc) / hh, wz = w * (dv > 0 ? Math.max(0.6, 1 - 0.25 * dv * dv) : 1); const NN = 2.7; const e = Math.pow(Math.pow(Math.abs(dv), NN) + Math.pow(Math.abs(z / wz), NN), 1 / NN); let d = (e - 1) * Math.min(hh, wz);
        { const du = u > 1 ? (u - 1) * L : u < 0 ? -u * L - 0.04 * S : -1e9; if (du > -1e8) d = Math.hypot(Math.max(d, 0), Math.max(du, 0)) + Math.min(Math.max(d, du), 0); }
        // nostrils (carved on the upper sides of the muzzle)
        for (const sz of [-1, 1]) { const nu = NOS[0], nv = t + 0.0; const cx = (nu - u) * L, cv = v - (vt(nu) + (vb(nu) - vt(nu)) * NOS[1]), cz = z - sz * ww(nu) * 0.62; d = Math.max(d, -(Math.hypot(cx * 1.1, cv * 0.75, cz * 1.3) - 0.03 * S)); }
        // mouth line (closed lips), carved only near the surface
        if (u > 0.78) { const mv = vt(MOUTH) + (vb(MOUTH) - vt(MOUTH)) * 0.7; const cv = Math.max(Math.abs(v - mv) - 0.004 * S, (0.82 - u) * L, -(d + 0.018 * S)); d = Math.max(d, -cv); }
        // bony orbit above the eye
        for (const sz of [-1, 1]) { const ou = 0.29; const ov = vt(ou) + 0.045 * S; const od = Math.hypot((u - ou) * L * 0.8, v - ov, z - sz * ww(ou) * 0.78) - 0.03 * S; d = Math.min(d, od); }
        return d; };
      headP = { f: sdHead, dk: 0, ax: 'head', head: 1, kk: 0.55, r1: 0.12 * S, r2: 0.065 * S }; prims.push(headP);
      muzzleBall = at(0.93, 0.07 * S); eyeP = at(0.3, vt(0.3) + 0.068 * S);
    } else {
      prims.push({ e: true, c: B([0.0, yy(1.3), 0]), r: [0.95 * S, 0.40 * S * R, 0.34 * S * R], dk: 0, ax: 'x' });
      prims.push({ e: true, c: B([0.55, yy(1.32), 0]), r: [0.45 * S, 0.37 * S * R, 0.33 * S * R], dk: 0, ax: 'x' });
      prims.push({ e: true, c: B([-0.58, yy(1.36), 0]), r: [0.48 * S, 0.43 * S * R, 0.37 * S * R], dk: 0, ax: 'x' });
      prims.push({ e: true, c: B([0.05, yy(1.12), 0]), r: [0.62 * S, 0.24 * S * R, 0.28 * S * R], dk: 0, ax: 'x', belly: 1 });
      for (const z of [-1, 1]) { prims.push({ e: true, c: B([0.6, yy(1.16), 0.16 * z * R]), r: [0.2 * S, 0.28 * S, 0.14 * S], dk: 0, ax: 'x' }); prims.push({ e: true, c: B([-0.6, yy(1.13), 0.17 * z * R]), r: [0.25 * S, 0.32 * S, 0.16 * S], dk: 0, ax: 'x' }); }
      nb = B([0.72, yy(1.45), 0]); nt = B([0.72 + 0.42 * sp.neck, yy(1.45 + 0.56 * sp.neck) + nod, 0]); HL = 0.8 * S;
      poll = [nb[0] + 0.42, nb[1] + 0.1 + nod, 0]; headDir = [Math.cos(-0.8 + nod), Math.sin(-0.8 + nod)]; muz = [poll[0] + headDir[0] * HL, poll[1] + headDir[1] * HL, 0];
      prims.push({ c: nb, c2: poll, r1: 0.29 * S * R, r2: 0.26 * S, dk: 0, ax: 'neck', zs: 1 });
      headP = { c: poll, c2: muz, r1: 0.22 * S, r2: 0.12 * S, dk: 0, ax: 'head', head: 1, zs: 1.05 }; prims.push(headP);
      prims.push({ e: true, c: [poll[0] + headDir[0] * 0.13 * S - 0.03 * S, poll[1] + headDir[1] * 0.13 * S - 0.07 * S, 0], r: [0.17 * S, 0.165 * S, 0.11 * S], dk: 0, ax: 'head', head: 0.3 });
      muzzleBall = [muz[0] - headDir[0] * 0.06 * S, muz[1] - headDir[1] * 0.06 * S - 0.01 * S, 0]; prims.push({ e: true, c: muzzleBall, r: [0.072 * S, 0.082 * S, 0.06 * S], dk: 0, lt: 0, ax: 'head', head: 1 });
    }
    // ears
    const earA = o.earA ?? 0.25; for (const z of [-1, 1]) { const b0 = [poll[0] - 0.02 * S, poll[1] + 0.07 * S, 0.06 * z * S]; const b1 = [b0[0] - Math.sin(earA) * sp.earL * S * 0.4, b0[1] + sp.earL * S, (0.06 + 0.05 * (sp.earL > 0.3 ? 1 : 0.3)) * z * S]; prims.push({ c: b0, c2: b1, r1: 0.035 * S * (sp.earL > 0.3 ? 1.6 : 1), r2: (sp.earL > 0.3 ? 0.02 : 0.012) * S, dk: kind === 'donkey' ? 0.4 : kind === 'zebra' ? 0.3 : 0.1, ax: 'ear', sharp: 1 }); }
    // mane: ridge along the top of the neck
    const sdfAt = (x, y, z) => { let dsm = 1e9; const K0 = 0.09 * S; for (const p of prims) { let di; if (p.f) di = p.f(x, y, z); else if (p.e) di = sdEll(x, y, z, p.c, p.r); else di = sdRC(x, y, z * (p.zs || 1), p.c, p.c2, p.r1, p.r2)[0]; const k = (p.kk ?? (p.sharp || p.mane ? 0.35 : 1)) * K0; const h = clamp(0.5 + 0.5 * (dsm - di) / k); dsm = lerp(dsm, di, h) - k * h * (1 - h); } return dsm; };
    if (sp.mane) { const ndx = nt[0] - nb[0], ndy = nt[1] - nb[1], nl = Math.hypot(ndx, ndy); const px = -ndy / nl, py = ndx / nl; // perpendicular (up-back side of the neck)
      const surf = (q, dx, dy) => { let a = 0; for (let i = 0; i < 60; i++) { const d = sdfAt(q[0] + dx * a, q[1] + dy * a, 0); if (d > 0) break; a += 0.008 * S; } return [q[0] + dx * a, q[1] + dy * a, 0]; };
      const q0 = [nb[0] * 0.8 + nt[0] * 0.2, nb[1] * 0.8 + nt[1] * 0.2], q1 = [nt[0] * 0.9 + poll[0] * 0.1, nt[1] * 0.9 + poll[1] * 0.1]; const s0 = surf(q0, px, py), s1 = surf(q1, px, py);
      const m0 = [s0[0] - px * 0.01 * S, s0[1] - py * 0.01 * S, 0], m1 = [s1[0] + px * 0.005 * S, s1[1] + py * 0.005 * S, 0];
      prims.push({ c: m0, c2: m1, r1: 0.085 * S, r2: 0.06 * S, dk: kind === 'zebra' ? 0.5 : 1, ax: 'mane', mane: 1, zs: 2.1 }); }
    // throat / jowl
    // ---- legs ----
    const EQL = kind !== 'rhino';
    const HIPS = (EQL ? [[0.64, 1.04, 0.15], [0.64, 1.04, -0.15], [-0.45, 1.02, 0.16], [-0.45, 1.02, -0.16]] : [[0.6, 1.12, 0.16], [0.6, 1.12, -0.16], [-0.6, 1.18, 0.17], [-0.6, 1.18, -0.17]]).map(h => B([h[0], yy(h[1]), h[2] * R]));
    const TOPS = EQL ? [[0.7, 1.3], [0.7, 1.3], [-0.62, 1.32], [-0.62, 1.32]] : null;
    const offs = g === 'gallop' ? [0.62, 0.52, 0.1, 0.0] : [0.5, 0.0, 0.75, 0.25];
    const duty = g === 'gallop' ? 0.36 : 0.62; const stride = (g === 'gallop' ? 1.05 : 0.42) * S; const LA = sp.legLen;
    const LEGP = [];
    for (let L = 0; L < 4; L++) { const front = L < 2; const H = HIPS[L]; let F;
      if (g === 'stand') F = [H[0] + (front ? 0.02 : 0.08) * S, 0.12 * S, H[2] * 0.9];
      else { const q = (u + offs[L]) % 1; if (q < duty) { const k = q / duty; F = [H[0] + stride * (0.5 - k) + (front ? 0.08 : 0.04) * S, 0.12 * S, H[2] * 0.9]; }
        else { const k = (q - duty) / (1 - duty); const lift = Math.sin(Math.PI * k); F = [H[0] + stride * (-0.5 + k) + (front ? 0.08 : 0.04) * S + (front ? 0.1 : -0.06) * lift * S * run, 0.12 * S + lift * (front ? 0.4 : 0.3) * S * (g === 'gallop' ? 1 : 0.4), H[2] * 0.9]; } }
      const a = (EQL ? (front ? 0.5 : 0.52) : (front ? 0.62 : 0.66)) * S * LA, b = (EQL ? 0.4 : (front ? 0.46 : 0.5)) * S * LA; const [J, Fp] = legIK(H, F, a, b, front);
      const top = EQL ? B([TOPS[L][0], yy(TOPS[L][1]), H[2] / S * 0.85]) : [H[0], H[1] + 0.14 * S, H[2]];
      LEGP.push({ front, H, J, Fp, a, b, top });
      if (EQL) { const fj = front ? 0.32 : 0.36; const m = [H[0] + (J[0] - H[0]) * fj, H[1] + (J[1] - H[1]) * fj, H[2]]; prims.push({ c: top, c2: m, r1: (front ? 0.1 : 0.13) * S, r2: (front ? 0.083 : 0.095) * S, dk: 0, ax: 'x', leg: 1 }); } }
    st.prims = prims; st.poll = poll; st.muz = muz; st.headDir = headDir;
    // ---- field ----
    mc.reset(); mc.field.fill(-10); const n = mc.size, hs = n / 2, F = mc.field, PAL = mc.palette, K = 0.09 * S;
    const zmax = 0.62 * S * R;
    for (let z = 1; z < n - 1; z++) { const wz = (z - hs) / hs * HALF; if (Math.abs(wz) > zmax) { continue; }
      for (let y = 1; y < n - 1; y++) { const wy = (y - hs) / hs * HALF + CY; if (wy < 0.25 * S + lowB) continue;
        for (let x = 1; x < n - 1; x++) { const wx = (x - hs) / hs * HALF + CX; let d = 1e9, best = null, bt = 0; let dsm = 1e9;
          for (let i = 0; i < prims.length; i++) { const p = prims[i]; let di, ti = 0;
            if (p.f) di = p.f(wx, wy, wz); else if (p.e) di = sdEll(wx, wy, wz, p.c, p.r); else { const rr = sdRC(wx, p.ry ? p.c[1] + (wy - p.c[1]) / p.ry : wy, wz * (p.zs || 1), p.c, p.c2, p.r1, p.r2); di = rr[0]; ti = rr[1]; }
            if (di < d) { d = di; best = p; bt = ti; }
            const k = (p.kk ?? (p.sharp || p.mane ? 0.35 : 1)) * K; const h = clamp(0.5 + 0.5 * (dsm - di) / k); dsm = lerp(dsm, di, h) - k * h * (1 - h); }
          const idx = z * n * n + y * n + x; F[idx] = -dsm * 40;
          if (dsm < 0.06) { let dk = best.dk || 0, lt = best.lt || 0, sc = 0;
            if (sp.lightMuzzle && (best.belly || best.ax === 'x')) lt = 0.75 * ss(clamp((1.08 * S + lowB - wy) / (0.12 * S)));
            if (best.head) { const dm = Math.hypot(wx - muzzleBall[0], wy - muzzleBall[1], wz); const mk = ss(clamp((0.17 * S - dm) / (0.09 * S))); if (sp.lightMuzzle) lt = Math.max(lt, 0.8 * mk); else dk = Math.max(dk, sp.muzzleDark * mk); }
            if (sp.stripes) { if (best.ax === 'x' || best.ax === 'neck' || best.ax === 'mane') { const b0 = wx * 6.2 / S + Math.sin(wy * 3) * 0.4 + (wx < -0.3 * S ? (wy - 1.3 * S) * 3.5 * clamp((-0.3 * S - wx) / (0.4 * S)) : 0); const n0 = (wx * 0.75 - wy * 0.66) * 7.5 / S + 4.6; const wN = ss(clamp((wx - 0.5 * S) / (0.35 * S))); sc = lerp(b0, n0, wN); } else if (best.ax === 'head') { const pr = ((wx - poll[0]) * headDir[0] + (wy - poll[1]) * headDir[1]) / HL; const n1 = (wx * 0.75 - wy * 0.66) * 7.5 / S + 4.6; sc = lerp(n1, pr * 6.5 + 1.3, ss(clamp((pr + 0.15) / 0.3))); } else sc = 0.5; }
            if (kind === 'horse' && best.head && best.c2) { /* small white star on the forehead */ const fx = poll[0] + headDir[0] * 0.2 * S, fy = poll[1] + headDir[1] * 0.2 * S; const dd = Math.hypot(wx - fx, wy - fy, Math.abs(wz) * 0.4); if (dd < 0.05 * S && wy > fy - 0.1) lt = Math.max(lt, 1 - dd / (0.05 * S)); }
            if (best.head) { const ex = eyeP ? eyeP[0] : poll[0] + headDir[0] * HL * 0.3, ey = eyeP ? eyeP[1] : poll[1] + headDir[1] * HL * 0.3 + 0.035 * S; const de = Math.hypot(wx - ex, wy - ey); if (de < 0.058 * S && Math.abs(wz) > 0.05 * S) dk = Math.max(dk, 0.8 * (1 - de / (0.058 * S))); if (kind !== 'rhino') { const nx = poll[0] + headDir[0] * HL * 0.95, ny = poll[1] + headDir[1] * HL * 0.95; const dn = Math.hypot(wx - nx, wy - ny, Math.abs(wz) - 0.045 * S); if (dn < 0.03 * S) dk = Math.max(dk, 0.95 * (1 - dn / (0.03 * S))); } }
            PAL[idx * 3] = dk; PAL[idx * 3 + 1] = sc; PAL[idx * 3 + 2] = lt; } } } }
    mc.update();
    // ---- eyes on the skin of the head ----
    const hdx = headDir[0], hdy = headDir[1];
    for (const [i, z] of [[0, -1], [1, 1]]) { const tt = 0.3; const cx = eyeP ? eyeP[0] : poll[0] + hdx * HL * tt, cy = eyeP ? eyeP[1] : poll[1] + hdy * HL * tt + 0.035 * S; const r = lerp(headP.r1, headP.r2, tt);
      let zz = 0; for (let k = 0; k < 80; k++) { if (sdfAt(cx, cy, zz) > 0) break; zz += 0.004 * S; } eyes[i].position.set(cx, cy, z * (zz - 0.016 * S)); if (eyeP) { eyes[i].scale.set(1.3, 0.85, 0.75); eyes[i].rotation.set(0, 0, Math.atan2(headDir[1], headDir[0]) + 0.5); } }
    // ---- leg tubes ----
    for (let L = 0; L < 4; L++) { const { front, H, J, Fp, a, b, top } = LEGP[L];
      const lift = clamp((Fp[1] - 0.12 * S) / (0.3 * S)); const pastA = -1.15 + (front ? 1.6 : 1.0) * lift; const pl = 0.13 * S * Math.max(LA, 0.75);
      const hoof = [Fp[0] + Math.cos(pastA) * pl * 0.5, Fp[1] - Math.abs(Math.sin(pastA)) * pl, Fp[2]];
      const pts = [V3(...top), V3(...H), V3((H[0] + J[0]) / 2, (H[1] + J[1]) / 2, H[2]), V3(...J), V3((J[0] + Fp[0]) / 2, (J[1] + Fp[1]) / 2, Fp[2]), V3(...Fp), V3(...hoof)];
      const thick = kind === 'rhino' ? 1.9 : kind === 'donkey' ? 1.05 : 1;
      const l0 = Math.hypot(top[0] - H[0], top[1] - H[1]), tot = l0 + a + b + pl * 0.75; const sH = l0 / tot, sJ = (l0 + a) / tot, sF = (l0 + a + b) / tot;
      const gb = (s, c, w) => Math.exp(-(((s - c) / w) ** 2));
      const radF = s => { if (!EQL) { let r = s < 0.33 ? lerp(front ? 0.13 : 0.17, 0.075, ss(s / 0.33)) : s < 0.5 ? lerp(0.075, 0.07, (s - 0.33) / 0.17) : lerp(0.055, 0.05, (s - 0.5) / 0.5); r += 0.012 * gb(s, 0.5, 0.04) + 0.016 * gb(s, 0.84, 0.04); return r; }
        let r; const fj = front ? 0.32 : 0.36; if (s < sH) r = 0.05; else if (s < sJ) { const k = (s - sH) / (sJ - sH); r = k < fj ? lerp(0.05, front ? 0.08 : 0.09, ss(k / fj)) : (front ? lerp(0.083, 0.055, (k - fj) / (1 - fj)) : lerp(0.095, 0.056, Math.pow((k - fj) / (1 - fj), 0.8))); } else if (s < sF) r = front ? 0.046 : 0.049; else r = lerp(0.044, 0.052, (s - sF) / (1 - sF));
        r += (front ? 0.016 : 0.022) * gb(s, sJ, 0.028) + 0.017 * gb(s, sF, 0.025); return r; };
      legs[L].userData.set(pts, s => radF(s) * S * thick,
        s => [(kind === 'rhino' ? 0.22 : sp.legDark * ss(seg(s, sJ - 0.06, sJ + 0.04))) + (s > 0.95 ? 0.4 : 0), sp.stripes ? s * 9 : 0, 0], V3(0, 0, 1));
      hooves[L].position.set(hoof[0], hoof[1] - 0.025 * S, hoof[2]); hooves[L].rotation.set(0, 0, (front ? 0.1 : 0.05) - lift * 0.9); hooves[L].scale.setScalar(kind === 'rhino' ? 1.7 : 1); }
    // ---- tail ----
    const tb = B([-0.98, yy(1.5), 0]); const sw = Math.sin(W2 * (run ? 1 : 0) + (o.t || 0) * 1.3) * (0.1 + run * 0.15);
    const lift = run * 0.35; const tt0 = o.t || 0;
    if (sp.tailHair) {
      const dock = [V3(tb[0] + 0.12, tb[1], 0), V3(...tb), V3(tb[0] - 0.14 * S, tb[1] - 0.07 * S + lift * 0.06, 0), V3(tb[0] - 0.22 * S - lift * 0.08, tb[1] - 0.18 * S + lift * 0.12, sw * 0.15)];
      tail.userData.set(dock, s => lerp(0.07, 0.05, s) * S, s => [clamp(s * 2), 0, 0], V3(0, 0, 1));
      const end = dock[3]; const strands = [];
      for (let k = 0; k < TAIL_N; k++) { const r = HR[k]; const L2 = (0.62 + 0.25 * r[0]) * S; const a0 = r[1] * TAU, rr = 0.045 * Math.sqrt(r[2]) * S; const base = V3(end.x + Math.cos(a0) * rr * 0.6, end.y + Math.sin(a0) * rr * 0.5, end.z + Math.sin(a0 * 1.3) * rr);
        const P = []; for (let i = 0; i <= 12; i++) { const f = i / 12; const ang = -1.35 + lift * (0.9 + 0.3 * f) * (1 - 0.3 * r[3]); const fl = Math.sin(tt0 * (run ? 9 : 2) - f * 4 + r[3] * 6) * (0.02 + 0.06 * run) * f * S;
          P.push(V3(base.x + Math.cos(ang) * L2 * f - 0.08 * f * f * S * run, base.y + Math.sin(ang) * L2 * f + fl * 0.5, base.z + (sw * 0.6 + (r[2] - 0.5) * 0.18) * f * S + fl)); }
        strands.push(P); }
      tailH.userData.set(strands, (s, k) => lerp(0.012, 0.003, s) * S);
      // mane: strands from the crest, falling to one side, streaming back when galloping
      const ndx = nt[0] - nb[0], ndy = nt[1] - nb[1], nl = Math.hypot(ndx, ndy); const px = -ndy / nl, py = ndx / nl; const ms = [];
      for (let k = 0; k < MANE_N - 8; k++) { const r = HR[k + 140]; const f = (k + r[0] * 0.8) / (MANE_N - 8); const q = [lerp(nb[0] - 0.06 * S, poll[0] - 0.02 * S, f), lerp(nb[1] + 0.02 * S, poll[1] + 0.02 * S, f)];
        let a2 = 0; for (let i = 0; i < 50; i++) { if (sdfAt(q[0] + px * a2, q[1] + py * a2, 0) > 0) break; a2 += 0.006 * S; }
        const root = V3(q[0] + px * (a2 - 0.012 * S), q[1] + py * (a2 - 0.012 * S), (r[1] - 0.5) * 0.03 * S); const L2 = (0.13 + 0.11 * r[2]) * S * (f > 0.9 ? 0.7 : 1);
        const P = []; for (let i = 0; i <= SEGH; i++) { const h = i / SEGH; const fl = Math.sin(tt0 * (run ? 11 : 2.5) - h * 3 + r[3] * 6 + f * 5) * (0.01 + 0.035 * run) * h * S;
          P.push(V3(root.x - (0.04 + 0.12 * run) * h * S * (0.6 + r[3]) + px * 0.03 * Math.sin(h * 3) * S, root.y + 0.03 * Math.sin(h * 2.5) * S - L2 * h * h * 0.9 + fl * 0.4, root.z + (0.06 + 0.9 * L2 / S * 0.32) * h * S + fl)); }
        ms.push(P); }
      // forelock
      for (let k = 0; k < 8; k++) { const r = HR[k + 380]; const root = V3(poll[0] - 0.01 * S + (r[0] - 0.5) * 0.04 * S, poll[1] + 0.07 * S, (r[1] - 0.5) * 0.05 * S); const P = [];
        for (let i = 0; i <= SEGH; i++) { const h = i / SEGH; P.push(V3(root.x + headDir[0] * 0.17 * h * S + 0.03 * h * S, root.y + headDir[1] * 0.17 * h * S + 0.025 * Math.sin(h * 3) * S, root.z + (r[2] - 0.5) * 0.06 * h * S)); } ms.push(P); }
      while (ms.length < MANE_N) ms.push(null); mane.userData.set(ms.slice(0, MANE_N), (s) => lerp(0.012, 0.003, s) * S);
    } else {
      const tlen = 0.55;
      const tpts = [V3(tb[0] + 0.12, tb[1], 0), V3(...tb), V3(tb[0] - 0.22 * S, tb[1] - 0.12 * S + lift * 0.12, sw * 0.3), V3(tb[0] - 0.32 * S - lift * 0.2, tb[1] - tlen * 0.55 * S + lift * 0.25, sw * 0.8), V3(tb[0] - 0.32 * S - lift * 0.45, tb[1] - tlen * S + lift * 0.4, sw * 1.2)];
      tail.userData.set(tpts, s => (lerp(0.05, 0.012, s) + (s > 0.82 && kind !== 'rhino' ? 0.035 : 0)) * S, s => [s > 0.8 ? 0.8 : 0, sp.stripes ? s * 4 : 0, 0], V3(0, 0, 1));
    }
    // ---- horns (rhino) ----
    horns.forEach((h, i) => { const tt = i ? 0.62 : 0.86; const bx = poll[0] + (muz[0] - poll[0]) * tt, by0 = poll[1] + (muz[1] - poll[1]) * tt; let yy2 = by0; for (let k = 0; k < 80; k++) { if (sdfAt(bx, yy2, 0) > 0) break; yy2 += 0.005; } const hh = i ? 0.16 : 0.34; h.position.set(bx + 0.06 * hh, yy2 + hh * 0.42, 0); h.rotation.set(0, 0, -0.32); });
  }
  grp.userData = { update, st, eyes, mc, legs, sp };
  return grp;
}
