import { THREE, clamp, mix as lerp, TAU, rng as mulberry } from './pro/gl.js'; import { MarchingCubes } from 'three/addons/objects/MarchingCubes.js'; import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export function mouseKit(renderer) { const DUR = 55; const ss = x => { x = clamp(x); return x*x*(3-2*x); }; const ENV = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(),.04).texture;
// ================= «Miipʉvʉchi» — mouse by code (1 unit = 1 cm) =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);
function sdRC(px, py, pz, a, b, ra, rb) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; const qx = px - a[0], qy = py - a[1], qz = pz - a[2];
  let t = (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = qx - bx * t, dy = qy - by * t, dz = qz - bz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t); }
function sdEll(px, py, pz, c, r) { const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2]; const k0 = Math.sqrt(x * x + y * y + z * z);
  const x1 = x / r[0], y1 = y / r[1], z1 = z / r[2]; const k1 = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1); return k0 * (k0 - 1) / Math.max(k1, 1e-6); }
function smin(a, b, k) { const h = clamp(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); }
// bake an SDF into a static mesh with vertex colours (Marching Cubes once)
function bakeSDF(sdf, colf, C, HALF, res, mat) {
  const mc = new MarchingCubes(res, mat, false, true, 400000); mc.isolation = 0; mc.reset(); mc.field.fill(-10);
  const n = mc.size, hs = n / 2, F = mc.field, PAL = mc.palette;
  for (let z = 1; z < n - 1; z++) { const wz = (z - hs) / hs * HALF + C[2];
    for (let y = 1; y < n - 1; y++) { const wy = (y - hs) / hs * HALF + C[1];
      for (let x = 1; x < n - 1; x++) { const wx = (x - hs) / hs * HALF + C[0]; const d = sdf(wx, wy, wz); const idx = z * n * n + y * n + x; F[idx] = -d * 40;
        if (d < 0.2) { const c = colf(wx, wy, wz); PAL[idx * 3] = c[0]; PAL[idx * 3 + 1] = c[1]; PAL[idx * 3 + 2] = c[2]; } } } }
  mc.update(); const cnt = mc.count; const pos = new Float32Array(cnt * 3), nor = new Float32Array(cnt * 3), col = new Float32Array(cnt * 3);
  for (let i = 0; i < cnt; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = mc.positionArray[i * 3 + k] * HALF + C[k]; nor[i * 3 + k] = mc.normalArray[i * 3 + k]; col[i * 3 + k] = mc.colorArray[i * 3 + k]; } }
  for (let i = 0; i < cnt; i++) { const l = Math.hypot(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]) || 1; nor[i * 3] /= l; nor[i * 3 + 1] /= l; nor[i * 3 + 2] /= l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
// tube along a polyline (legs, tail)
function makeTube(N, RAD, mat) {
  const nv = (N + 1) * (RAD + 1); const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3); const idx = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = true; mesh.receiveShadow = true;
  const curve = new THREE.CatmullRomCurve3([V3(), V3(), V3()], false, 'centripetal'); const P = [], T = [], U = [], S = [];
  for (let i = 0; i <= N; i++) { P.push(V3()); T.push(V3()); U.push(V3()); S.push(V3()); }
  const tmp = V3();
  mesh.userData.set = (pts, rad, colf, upHint = V3(0, 1, 0)) => {
    curve.points = pts; for (let i = 0; i <= N; i++) curve.getPointAt(i / N, P[i]);
    for (let i = 0; i <= N; i++) T[i].subVectors(P[Math.min(N, i + 1)], P[Math.max(0, i - 1)]).normalize();
    for (let i = 0; i <= N; i++) { U[i].copy(upHint).addScaledVector(T[i], -upHint.dot(T[i])).normalize(); S[i].crossVectors(T[i], U[i]).normalize(); }
    for (let i = 0; i <= N; i++) { const s = i / N, r = rad(s);
      for (let j = 0; j <= RAD; j++) { const ph = j / RAD * TAU, c = Math.cos(ph), sn = Math.sin(ph); const k = (i * (RAD + 1) + j) * 3;
        tmp.copy(U[i]).multiplyScalar(c).addScaledVector(S[i], sn); nor[k] = tmp.x; nor[k + 1] = tmp.y; nor[k + 2] = tmp.z;
        pos[k] = P[i].x + tmp.x * r; pos[k + 1] = P[i].y + tmp.y * r; pos[k + 2] = P[i].z + tmp.z * r; col.set(colf(s, j / RAD), k); } }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = g.attributes.color.needsUpdate = true; };
  return mesh;
}

// ---------------- mouse SDF (rest pose; x forward, y up, ground y = 0) ----------------
const SH = {
  prims: [
    { e: [0.0, 1.38, 0], r: [2.45, 1.22, 1.32] },
    { e: [-1.75, 1.28, 0], r: [1.45, 1.18, 1.28] },
    { e: [1.65, 1.22, 0], r: [1.3, 1.02, 1.04] },
    { e: [2.9, 1.3, 0], r: [1.2, 0.95, 0.9] },
    { rc: [[3.4, 1.15, 0], [4.45, 0.85, 0], 0.68, 0.26], k: 0.4 },
    { e: [4.6, 0.86, 0], r: [0.16, 0.14, 0.16], k: 0.12 },
    { e: [2.45, 2.25, 0.78], r: [0.12, 0.58, 0.52], k: 0.18 }, { e: [2.45, 2.25, -0.78], r: [0.12, 0.58, 0.52], k: 0.18 },
  ],
};
function mouseSDF(x, y, z) { let d = 1e9; for (const p of SH.prims) { const di = p.e ? sdEll(x, y, z, p.e, p.r) : sdRC(x, y, z, ...p.rc); d = d > 1e8 ? di : smin(d, di, p.k ?? 0.5); } return d; }
const C_BACK = [0.26, 0.22, 0.19], C_BELLY = [0.36, 0.33, 0.31], C_PINK = [0.5, 0.32, 0.3], C_SNOUT = [0.13, 0.10, 0.09];
function mouseCol(x, y, z) {
  const bel = ss((1.0 - y) / 0.5) * (x < 4.0 ? 1 : 0.4); let c = C_BACK.map((v, i) => lerp(v, C_BELLY[i], bel));
  const ear = ss((x - 2.1) / 0.1) * ss((y - 1.95) / 0.2) * ss((Math.abs(z) - 0.55) / 0.15); c = c.map((v, i) => lerp(v, [0.62, 0.42, 0.4][i], ear * 0.8));
  const pk = ss((x - 4.5) / 0.1); c = c.map((v, i) => lerp(v, C_PINK[i], pk));
  return c; }
// deformation shared by GLSL and JS: sniff, head pitch/yaw, breathing
const DEF_GLSL = /* glsl */`
uniform float uYaw, uPitch, uSniff, uSniffA, uBreath;
vec3 mouseDef(vec3 p){
  float s = smoothstep(3.6, 4.8, p.x); p.y += s*s*0.10*sin(uSniff)*uSniffA; p.z += s*s*0.07*sin(uSniff*1.7+1.0)*uSniffA;
  float w = smoothstep(1.4, 2.6, p.x); vec2 q = p.xy - vec2(1.9,1.4); float a = uPitch*w; q = mat2(cos(a),sin(a),-sin(a),cos(a))*q; p.xy = q + vec2(1.9,1.4);
  vec2 r = vec2(p.x-1.9, p.z); float b = uYaw*w; r = mat2(cos(b),-sin(b),sin(b),cos(b))*r; p.x = r.x+1.9; p.z = r.y;
  float k = 1.0 + uBreath*(1.0-w)*0.035; p.y = 1.45 + (p.y-1.45)*k; p.z *= k; return p; }
vec3 mouseDefN(vec3 p, vec3 n){ float w = smoothstep(1.4, 2.6, p.x); float a = uPitch*w; n.xy = mat2(cos(a),sin(a),-sin(a),cos(a))*n.xy; float b = uYaw*w; vec2 r = mat2(cos(b),-sin(b),sin(b),cos(b))*vec2(n.x,n.z); n.x = r.x; n.z = r.y; return n; }
`;
function mouseDefJS(p, u) { let x = p[0], y = p[1], z = p[2];
  const s = ss((x - 3.6) / 1.2); y += s * s * 0.10 * Math.sin(u.uSniff) * u.uSniffA; z += s * s * 0.07 * Math.sin(u.uSniff * 1.7 + 1) * u.uSniffA;
  const w = ss((x - 1.4) / 1.2); let qx = x - 1.9, qy = y - 1.4; const a = u.uPitch * w; let c = Math.cos(a), sn = Math.sin(a); [qx, qy] = [c * qx - sn * qy, sn * qx + c * qy]; x = qx + 1.9; y = qy + 1.4;
  // GLSL mat2(c,s,-s,c)*v = (c*vx - s*vy, s*vx + c*vy)
  let rx = x - 1.9, rz = z; const b = u.uYaw * w; c = Math.cos(b); sn = Math.sin(b); [rx, rz] = [c * rx + sn * rz, -sn * rx + c * rz]; x = rx + 1.9; z = rz;
  const k = 1 + u.uBreath * (1 - w) * 0.035; y = 1.45 + (y - 1.45) * k; z *= k; return [x, y, z]; }

const BASE_MAT_PROTO = { vertexColors: true, roughness: 0.75, metalness: 0, envMap: ENV, envMapIntensity: 0.25 };
function furMaterial(U, h, L) {
  const m = new THREE.MeshStandardMaterial({ ...BASE_MAT_PROTO, transparent: false });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, { uH: { value: h }, uL: { value: L } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DEF_GLSL + '\nattribute float aFur; uniform float uH, uL; varying vec3 vBase; varying float vFur;')
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = mouseDefN(position, objectNormal);')
      .replace('#include <begin_vertex>', `vec3 pp = position + normal*uH*uL*aFur + vec3(-1.0,-0.35,0.0)*uH*uH*uL*0.8*aFur; vec3 transformed = mouseDef(pp); vBase = position; vFur = aFur;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uH; varying vec3 vBase; varying float vFur;\nfloat h31(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (uH > 0.0) { if (vFur < 0.05) discard; float best = 0.0;
          for (int k=0;k<2;k++){ vec3 q = vBase*(k==0?70.0:95.0) + float(k)*17.3; vec3 c = floor(q); float r = h31(c); vec3 f = fract(q)-0.5; float rad = 0.55*(1.0-uH*0.6);
            if (r > uH*0.9 && length(f) < rad) best = 1.0; }
          if (best < 0.5) discard; }
        float ao = mix(0.5, 1.15, uH); diffuseColor.rgb *= ao * (0.9 + 0.2*h31(floor(vBase*70.0))); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*1.6+0.02, smoothstep(0.75,1.0,uH)*0.5);`);
  };
  return m;
}
const EYE_MAT = new THREE.MeshPhysicalMaterial({ color: '#030202', roughness: 0.12, metalness: 0, clearcoat: 0.6, envMap: ENV, envMapIntensity: 0.35 });
const PINK_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMap: ENV, envMapIntensity: 0.3 });
const WHISK_MAT = new THREE.LineBasicMaterial({ color: '#cfc6bc', transparent: true, opacity: 0.45 });
const MOUSE_GEO = bakeSDF(mouseSDF, mouseCol, [1.2, 1.4, 0], 4.9, 156, new THREE.MeshBasicMaterial());
{ const p = MOUSE_GEO.attributes.position; const f = new Float32Array(p.count); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); f[i] = (x > 4.5 ? 0 : x > 3.7 ? lerp(1, 0.3, (x - 3.7) / 0.8) : 1) * (y < 0.3 ? 0.6 : 1) * (y > 1.95 && x > 2.1 ? 0.15 : 1); } MOUSE_GEO.setAttribute('aFur', new THREE.BufferAttribute(f, 1)); }
// eye positions on the skin (rest pose), probed from the SDF
const EYE_REST = (() => { const ex = 3.3, ey = 1.52; let z = 0; for (let k = 0; k < 200; k++) { if (mouseSDF(ex, ey, z) > 0) break; z += 0.005; } return [ex, ey, z + 0.04]; })();
// whiskers (rest pose): 14 per side from the snout
const WHISK = []; { const R = mulberry(77); for (const sd of [-1, 1]) for (let i = 0; i < 14; i++) { const bx = 3.95 + R() * 0.5, by = 0.82 + R() * 0.22; let z = 0; for (let k = 0; k < 200; k++) { if (mouseSDF(bx, by, z) > 0) break; z += 0.004; }
  const L = 1.6 + R() * 1.3; const dir = [0.35 + R() * 0.5, (R() - 0.55) * 0.6, 1]; const dl = Math.hypot(...dir); const pts = [];
  for (let s = 0; s <= 5; s++) { const f = s / 5; pts.push([bx + dir[0] / dl * L * f, by + dir[1] / dl * L * f - 0.25 * f * f * L * 0.3, sd * (z + dir[2] / dl * L * f)]); } WHISK.push(pts); } }

function makeMouse(opt = {}) {
  const grp = new THREE.Group();
  const U = { uYaw: { value: 0 }, uPitch: { value: 0 }, uSniff: { value: 0 }, uSniffA: { value: 1 }, uBreath: { value: 0 } };
  const NL = opt.shells ?? 14, L = 0.16;
  const tint = opt.tint || 1;
  const base = new THREE.Mesh(MOUSE_GEO, furMaterial(U, 0, L)); base.castShadow = true; base.receiveShadow = true; base.frustumCulled = false; grp.add(base);
  const shells = []; for (let i = 1; i <= NL; i++) { const m = new THREE.Mesh(MOUSE_GEO, furMaterial(U, i / NL, L)); m.frustumCulled = false; m.receiveShadow = true; grp.add(m); shells.push(m); }
  [base, ...shells].forEach(m => m.material.color.setScalar(tint));
  const eyes = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), EYE_MAT); grp.add(e); return e; });
  const wg = new THREE.BufferGeometry(); const wpos = new Float32Array(WHISK.length * 5 * 2 * 3); wg.setAttribute('position', new THREE.BufferAttribute(wpos, 3)); const whisk = new THREE.LineSegments(wg, WHISK_MAT); whisk.frustumCulled = false; grp.add(whisk);
  const legMat = PINK_MAT; const legs = [0, 1, 2, 3].map(() => { const m = makeTube(10, 10, legMat); grp.add(m); return m; });
  const feet = [0, 1, 2, 3].map(() => { const f = new THREE.Group(); const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: '#a87e72', roughness: 0.6 })); sole.scale.set(0.32, 0.1, 0.2); sole.position.x = 0.12; sole.castShadow = true; f.add(sole);
    for (let k = 0; k < 5; k++) { const toe = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), sole.material); toe.position.set(0.4 + 0.04 * Math.cos((k - 2) * 0.5), 0.02, (k - 2) * 0.08); f.add(toe); } grp.add(f); return f; });
  const tail = makeTube(26, 10, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); grp.add(tail);
  const HIPS = [[1.75, 0.5, 0.6], [1.75, 0.5, -0.6], [-1.6, 0.5, 0.7], [-1.6, 0.5, -0.7]];
  function update(o) { // o: {t, sniff, sniffA, yaw, pitch, walk (phase cycles), walkAmt}
    const t = o.t || 0; U.uSniff.value = o.sniff ?? t * 22; U.uSniffA.value = o.sniffA ?? 1; U.uYaw.value = o.yaw || 0; U.uPitch.value = o.pitch || 0; U.uBreath.value = Math.sin(t * TAU * 179 / DUR);
    const u = { uSniff: U.uSniff.value, uSniffA: U.uSniffA.value, uYaw: U.uYaw.value, uPitch: U.uPitch.value, uBreath: U.uBreath.value };
    eyes.forEach((e, i) => { const p = mouseDefJS([EYE_REST[0], EYE_REST[1], (i ? 1 : -1) * EYE_REST[2]], u); e.position.set(...p); e.scale.set(1.15, 0.9, 0.7); e.rotation.y = u.uYaw * 1; });
    let k = 0; for (const W of WHISK) { const P = W.map(q => mouseDefJS(q, u)); const sw = 0.04 * Math.sin(t * TAU * 80 / DUR + W[0][0] * 5); for (let s = 0; s < 5; s++) { wpos.set([P[s][0], P[s][1], P[s][2] + sw * s * Math.sign(P[s][2])], k); wpos.set([P[s + 1][0], P[s + 1][1], P[s + 1][2] + sw * (s + 1) * Math.sign(P[s][2])], k + 3); k += 6; } }
    wg.attributes.position.needsUpdate = true;
    const wa = o.walkAmt ?? 0, ph = o.walk ?? 0;
    for (let i = 0; i < 4; i++) { const H = HIPS[i]; const q = ((ph + [0, 0.5, 0.5, 0][i]) % 1 + 1) % 1; const st = q < 0.55; const kk = st ? q / 0.55 : (q - 0.55) / 0.45;
      const fx = H[0] + 0.35 + wa * (st ? 0.55 * (1 - 2 * kk) : 0.55 * (-1 + 2 * kk)), fy = wa * (st ? 0 : 0.28 * Math.sin(Math.PI * kk));
      const F = [fx, fy + 0.05, H[2] * 1.05]; const J = [(H[0] + F[0]) / 2 + (i < 2 ? -0.15 : 0.25), (H[1] + F[1]) / 2 + 0.05, H[2]];
      legs[i].userData.set([V3(...H), V3(...J), V3(...F)], s => lerp(0.2, 0.09, s), () => [0.42, 0.31, 0.28], V3(0, 0, 1)); feet[i].position.set(F[0], F[1], F[2]); feet[i].rotation.z = st ? 0 : -0.4 * Math.sin(Math.PI * kk) * wa; }
    const sw = 0.25 * Math.sin(t * TAU * 19 / DUR) + (o.tailSw || 0); const tb = [-2.9, 0.95, 0];
    const tp = []; for (let i = 0; i <= 5; i++) { const f = i / 5; tp.push(V3(tb[0] - f * 7.5, tb[1] - 0.75 * f + 0.2 * Math.sin(f * 2.5), sw * f * f * 1.6 + 0.12 * Math.sin(t * TAU * 27 / DUR - f * 3) * f)); }
    tail.userData.set(tp, s => lerp(0.26, 0.07, s), (s, v) => { const top = 0.5 + 0.5 * Math.cos(v * TAU); return [lerp(0.5, 0.66, 1 - top), lerp(0.37, 0.48, 1 - top), lerp(0.35, 0.45, 1 - top)]; }, V3(0, 1, 0));
  }
  grp.userData = { update, U };
  grp.traverse(o => { if (o.isMesh && o !== base && !shells.includes(o)) o.castShadow = true; });
  return grp;
}

return makeMouse; }
