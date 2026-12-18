// ================= «Miipʉvʉchi» — shrew by code + macro leaf litter (units: cm) =================
await Promise.all(['800 40px Mont', '900 40px Mont', '600 40px Inter'].map(f => document.fonts.load(f, 'Aaéñ¿ÚÍ0')));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 40, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const lookV = (p, q, fov, roll = 0) => look(p.x, p.y, p.z, q.x, q.y, q.z, fov, roll);
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function sdRC(px, py, pz, a, b, ra, rb) { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2]; const qx = px - a[0], qy = py - a[1], qz = pz - a[2];
  let t = (qx * bx + qy * by + qz * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t; const dx = qx - bx * t, dy = qy - by * t, dz = qz - bz * t; return [Math.sqrt(dx * dx + dy * dy + dz * dz) - (ra + (rb - ra) * t), t]; }
function sdEll(px, py, pz, c, r) { const x = (px - c[0]) / r[0], y = (py - c[1]) / r[1], z = (pz - c[2]) / r[2]; const k0 = Math.sqrt(x * x + y * y + z * z); const x1 = x / r[0], y1 = y / r[1], z1 = z / r[2]; const k1 = Math.sqrt(x1 * x1 + y1 * y1 + z1 * z1); return k0 * (k0 - 1) / Math.max(k1, 1e-6); }
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);
const smooth = (keys, s) => { { let i = 1; while (i < keys.length - 1 && s > keys[i][0]) i++; const a = keys[Math.max(0, i - 2)], b = keys[i - 1], c = keys[i], d = keys[Math.min(keys.length - 1, i + 1)]; const k = clamp((s - b[0]) / (c[0] - b[0])); const k2 = k * k, k3 = k2 * k; return b.slice(1).map((v, j) => { const p0 = a[j + 1], p1 = v, p2 = c[j + 1], p3 = d[j + 1]; return 0.5 * (2 * p1 + (-p0 + p2) * k + (2 * p0 - 5 * p1 + 4 * p2 - p3) * k2 + (-p0 + 3 * p1 - 3 * p2 + p3) * k3); }); } if (s <= keys[0][0]) return keys[0].slice(1); for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) { const a = keys[i - 1], b = keys[i]; const k = ss((s - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); } return keys[keys.length - 1].slice(1); };

// ---------------- light rig shared by the fur shader ----------------
const LIGHT = { key: V3(-0.45, 0.62, -0.64).normalize(), keyCol: new THREE.Color('#ffd7a8').multiplyScalar(2.6), sky: new THREE.Color('#9fb2cc').multiplyScalar(0.85), gnd: new THREE.Color('#6a5040').multiplyScalar(0.6), rim: 1.4 };

// ---------------- fur (shell) shader ----------------
const FUR_N = 12, FUR_LEN = 0.085;
function furMaterial(shell) {
  return new THREE.ShaderMaterial({ transparent: false, side: THREE.FrontSide,
    uniforms: { uSh: { value: shell }, uLen: { value: FUR_LEN }, uL: { value: LIGHT.key }, uKey: { value: LIGHT.keyCol }, uSky: { value: LIGHT.sky }, uGnd: { value: LIGHT.gnd }, uRim: { value: LIGHT.rim },
      uBack: { value: new THREE.Color('#5a3f2c') }, uBelly: { value: new THREE.Color('#b3a896') }, uTip: { value: new THREE.Color('#a07c5c') }, uX: { value: 0 } },
    vertexShader: `attribute vec3 comb; attribute float aBack; attribute float aMask; uniform float uSh, uLen; varying vec3 vN, vW; varying vec2 vUv; varying float vBack, vMask;
      void main(){ vUv = uv; vBack = aBack; vMask = aMask; float L = uLen*aMask; vec3 p = position + normal*L*uSh + comb*L*uSh*uSh*0.9 - vec3(0.,1.,0.)*L*uSh*uSh*0.25;
        vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uSh, uRim, uX; uniform vec3 uL, uKey, uSky, uGnd, uBack, uBelly, uTip; varying vec3 vN, vW; varying vec2 vUv; varying float vBack, vMask;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
      void main(){ vec2 g = vUv*vec2(330., 300.); vec2 c = floor(g); vec2 f = fract(g) - 0.5; float r = h2(c), r2 = h2(c+17.3);
        f += (vec2(h2(c+3.1), h2(c+7.7)) - 0.5)*0.35;
        if (uSh > 0.001) { if (vMask < 0.05) discard; float len = 0.55 + 0.45*r; if (uSh > len) discard; float rad = 0.5*(1.0 - uSh/len); if (length(f) > rad) discard; }
        float back = smoothstep(-0.38, -0.08, vBack + (r2-0.5)*0.12);
        vec3 col = mix(uBelly, uBack, back); col *= 0.82 + 0.36*r2; col = mix(col, uTip, smoothstep(0.55, 1.0, uSh)*0.45*back);
        if (vMask < 0.5 && uSh < 0.001) col = mix(vec3(0.55,0.36,0.32), col, vMask*2.0);
        vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N; vec3 V = normalize(cameraPosition - vW);
        float ao = mix(0.32, 1.0, pow(uSh, 0.7)); if (uSh < 0.001) ao = 0.28 + 0.72*(1.0 - vMask*0.9);
        float dif = clamp((dot(N, uL) + 0.35)/1.35, 0., 1.); float hemi = 0.5 + 0.5*N.y;
        float rim = pow(1.0 - clamp(dot(N, V), 0., 1.), 2.5) * clamp(dot(-V, uL)*0.6 + 0.6, 0., 1.);
        vec3 lit = col*(uKey*dif + mix(uGnd, uSky, hemi))*ao + uKey*rim*uRim*0.25*(0.5+uSh) * mix(vec3(1.), col*2.0, 0.4);
        lit = mix(lit, lit*vec3(0.35,0.65,1.2)*1.6, uX);
        gl_FragColor = vec4(lit, 1.0); }` });
}
const SKIN_MAT = new THREE.MeshStandardMaterial({ color: '#b98476', roughness: 0.55, envMap: ENV, envMapIntensity: 0.4 });
const EYE_MAT = new THREE.MeshPhysicalMaterial({ color: '#020202', roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, envMap: ENV, envMapIntensity: 0.35 });
const TAIL_MAT = new THREE.MeshStandardMaterial({ color: '#3a2a22', roughness: 0.85, envMap: ENV, envMapIntensity: 0.3 });

// ---------------- shrew ----------------
// spine param s: 0 = nose tip, 1 = rump. Local frame: +x forward, y up, ground y = 0.
const SL = 4.9;                    // nose to rump (cm); tail ≈ 2.9 → total ≈ 7.6 cm with the curve
const PROF = [ // s, halfWidth, halfHeight, centreY
  [0.0, 0.035, 0.035, 0.44], [0.03, 0.11, 0.10, 0.44], [0.1, 0.17, 0.16, 0.46], [0.18, 0.27, 0.25, 0.50], [0.27, 0.47, 0.42, 0.57],
  [0.36, 0.58, 0.51, 0.63], [0.46, 0.71, 0.62, 0.68], [0.6, 0.86, 0.73, 0.73], [0.74, 0.92, 0.77, 0.75], [0.86, 0.84, 0.72, 0.73], [0.95, 0.6, 0.55, 0.70], [1.0, 0.0, 0.0, 0.66]];
function makeShrew() {
  const grp = new THREE.Group(); const NS = 150, NA = 64; const nv = (NS + 1) * (NA + 1);
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uvs = new Float32Array(nv * 2), comb = new Float32Array(nv * 3), back = new Float32Array(nv), mask = new Float32Array(nv); const idx = [];
  for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('comb', new THREE.BufferAttribute(comb, 3)); geo.setAttribute('aBack', new THREE.BufferAttribute(back, 1)); geo.setAttribute('aMask', new THREE.BufferAttribute(mask, 1)); geo.setIndex(idx);
  const shells = []; for (let k = 0; k <= FUR_N; k++) { const m = new THREE.Mesh(geo, furMaterial(k / FUR_N)); m.frustumCulled = false; m.renderOrder = k; grp.add(m); shells.push(m); }
  const eyes = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.078, 24, 16), EYE_MAT); grp.add(e); return e; });
  const ears = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10), furMaterial(0)); e.material.uniforms.uSh.value = 0; e.scale.set(0.5, 1, 1); grp.add(e); return e; });
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 10), SKIN_MAT); grp.add(nose);
  const WN = 44, WSEG = 5; const wpos = new Float32Array(WN * WSEG * 2 * 3); const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(wpos, 3));
  const whisk = new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: '#d8cfc4', transparent: true, opacity: 0.55 })); whisk.frustumCulled = false; grp.add(whisk);
  const WR = Array.from({ length: WN }, (_, i) => { const R = mulberry(i * 13 + 7); return [R(), R(), R(), R()]; });
  const LEG_MAT = new THREE.MeshStandardMaterial({ color: '#8a6a5a', roughness: 0.75 }); const legs = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.085, 1, 10), LEG_MAT); grp.add(m); return m; });
  const feet = [0, 1, 2, 3].map(() => { const f = new THREE.Group(); const pad = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 8), SKIN_MAT); pad.scale.set(1.6, 0.45, 1.0); f.add(pad);
    for (let k = 0; k < 5; k++) { const toe = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), SKIN_MAT); const a = (k - 2) * 0.34; toe.position.set(0.15 * Math.cos(a), -0.01, 0.13 * Math.sin(a)); toe.scale.set(1.6, 0.7, 1); f.add(toe); } grp.add(f); return f; });
  const TN = 40, TR = 10; const tailG = new THREE.BufferGeometry(); const tp = new Float32Array((TN + 1) * (TR + 1) * 3), tn = new Float32Array((TN + 1) * (TR + 1) * 3); const ti = [];
  for (let i = 0; i < TN; i++) for (let j = 0; j < TR; j++) { const a = i * (TR + 1) + j, b = a + TR + 1; ti.push(a, a + 1, b, b, a + 1, b + 1); }
  tailG.setAttribute('position', new THREE.BufferAttribute(tp, 3)); tailG.setAttribute('normal', new THREE.BufferAttribute(tn, 3)); tailG.setIndex(ti); const tail = new THREE.Mesh(tailG, TAIL_MAT); tail.frustumCulled = false; grp.add(tail);
  const C = [], T = [], U = [], Sd = []; for (let i = 0; i <= NS; i++) { C.push(V3()); T.push(V3()); U.push(V3()); Sd.push(V3()); }
  const prof = []; for (let i = 0; i <= NS; i++) prof.push(smooth(PROF, i / NS));
  const up = V3(0, 1, 0), tmp = V3(), tmp2 = V3();
  const EYE_S = 0.255, EYE_A = 0.4, EAR_S = 0.37, EAR_A = 0.95;
  // surface point helper (after spine is built)
  const surf = (s, a, out, extra = 0) => { const f = s * NS, i = Math.min(NS - 1, Math.floor(f)), k = f - i; const p = prof[i], q = prof[i + 1]; const w = lerp(p[0], q[0], k), h = lerp(p[1], q[1], k);
    const c = tmp2.copy(C[i]).lerp(C[i + 1], k); const ca = Math.cos(a), sa = Math.sin(a); const se = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
    const hh = sa < 0 ? h * 0.86 : h; const ex = se(ca, 2.3), ey = se(sa, 2.3); const sd = Sd[i].clone().lerp(Sd[i + 1], k).normalize(), uu = U[i].clone().lerp(U[i + 1], k).normalize();
    out.copy(c).addScaledVector(sd, (w + extra) * ex).addScaledVector(uu, (hh + extra) * ey); return { sd, uu, n: sd.clone().multiplyScalar(ex / Math.max(w, 1e-3)).addScaledVector(uu, ey / Math.max(hh, 1e-3)).normalize() }; };
  // o: { t, run (0..1), phase (cycles), turn (head yaw), lift (head pitch), sniff, breath }
  function update(o) {
    const t = o.t || 0, run = o.run || 0, ph = o.phase || 0, W2 = TAU * ph; const turn = o.turn || 0, lift = o.lift || 0, sn = o.sniff ?? 1;
    const breath = 1 + 0.025 * Math.sin(t * 2 * TAU * 2.6);
    for (let i = 0; i <= NS; i++) { const s = i / NS; const x = SL * (0.5 - s); const hs = Math.max(0, 0.42 - s) / 0.42;
      let z = run * 0.08 * Math.sin(W2 - s * 4) * (0.3 + s) + turn * Math.pow(hs, 1.4) * 1.1;
      let y = prof[i][2] + run * 0.04 * Math.sin(2 * W2 + 0.5 - s * 2) + lift * Math.pow(hs, 1.3) * 0.7 - 0.08 * Math.pow(hs, 3);
      const st = Math.max(0, 0.16 - s) / 0.16; z += sn * st * st * (0.05 * Math.sin(t * 41) + 0.03 * Math.sin(t * 67 + 1)); y += sn * st * st * 0.04 * Math.sin(t * 53 + 2);
      C[i].set(x - turn * Math.pow(hs, 2) * 0.25, y, z); }
    for (let i = 0; i <= NS; i++) { T[i].subVectors(C[Math.max(0, i - 1)], C[Math.min(NS, i + 1)]).normalize(); U[i].copy(up).addScaledVector(T[i], -up.dot(T[i])).normalize(); Sd[i].crossVectors(T[i], U[i]).normalize(); }
    const R = mulberry(5);
    for (let i = 0; i <= NS; i++) { const s = i / NS; let [w, h] = prof[i]; const bb = s > 0.4 && s < 0.97 ? breath : 1; w *= bb; h *= bb; const tipr = Math.sqrt(clamp(s / 0.012)); w *= tipr; h *= tipr;
      for (let j = 0; j <= NA; j++) { const a = j / NA * TAU - Math.PI / 2; const ca = Math.cos(a), sa = Math.sin(a); const se = (v, n) => Math.sign(v) * Math.pow(Math.abs(v), 2 / n);
        const hh = sa < 0 ? h * 0.86 : h; const ex = se(ca, 2.3), ey = se(sa, 2.3); const k = (i * (NA + 1) + j);
        tmp.copy(C[i]).addScaledVector(Sd[i], w * ex).addScaledVector(U[i], hh * ey); pos[k * 3] = tmp.x; pos[k * 3 + 1] = tmp.y; pos[k * 3 + 2] = tmp.z;
        comb[k * 3] = -T[i].x; comb[k * 3 + 1] = -T[i].y; comb[k * 3 + 2] = -T[i].z; back[k] = sa; uvs[k * 2] = s * 1.0; uvs[k * 2 + 1] = j / NA;
        // fur mask: bare nose tip, short fur on the snout, clear rings around the eyes, short on the belly
        let m = ss(clamp((s - 0.02) / 0.1)) * (0.55 + 0.45 * ss(clamp((s - 0.12) / 0.12)));
        for (const sg of [-1, 1]) { const ea = sg > 0 ? EYE_A : Math.PI - EYE_A; const da = Math.atan2(Math.sin(a - ea), Math.cos(a - ea)); const de = Math.hypot((s - EYE_S) * SL / 0.5, da * 0.5 / 0.55); m *= ss(clamp((de - 0.13) / 0.12)); }
        if (sa < -0.2) m *= 0.7; mask[k] = m; } }
    geo.attributes.position.needsUpdate = geo.attributes.comb.needsUpdate = geo.attributes.aMask.needsUpdate = true; geo.attributes.uv.needsUpdate = geo.attributes.aBack.needsUpdate = true; geo.computeVertexNormals();
    // eyes: on the skin, same spine → they move with the head
    eyes.forEach((e, k) => { const sg = k ? 1 : -1; const r = surf(EYE_S, sg > 0 ? EYE_A : Math.PI - EYE_A, e.position, -0.03); e.position.addScaledVector(r.n, 0.0); e.scale.set(1.15, 1, 1); });
    ears.forEach((e, k) => { const sg = k ? 1 : -1; const r = surf(EAR_S, sg > 0 ? EAR_A : Math.PI - EAR_A, e.position, -0.06); e.lookAt(e.position.clone().add(r.n)); e.rotateY(Math.PI / 2); });
    surf(0.004, 0, nose.position, -0.01); nose.scale.set(1.2, 0.9, 1.3);
    // whiskers
    let o2 = 0; for (let k = 0; k < WN; k++) { const r = WR[k]; const sg = k % 2 ? 1 : -1; const s0 = 0.05 + 0.1 * r[0], aa = (r[1] - 0.45) * 1.0, a0 = sg > 0 ? aa : Math.PI - aa; const root = V3(); const fr = surf(s0, a0, root, -0.02);
      const dir = fr.n.clone().multiplyScalar(0.75).addScaledVector(T[Math.round(s0 * NS)], -0.55).addScaledVector(up, (r[2] - 0.5) * 0.5).normalize(); const L2 = 0.45 + 0.55 * r[3];
      let prev = root.clone(); for (let q = 1; q <= WSEG; q++) { const f = q / WSEG; const p = root.clone().addScaledVector(dir, L2 * f); p.y -= 0.12 * f * f * L2 + sn * 0.01 * Math.sin(t * 30 + k); wpos.set([prev.x, prev.y, prev.z, p.x, p.y, p.z], o2); o2 += 6; prev = p; } }
    wg.attributes.position.needsUpdate = true;
    // legs: trot, stance on the ground
    const HIP = [[0.42, 1], [0.42, -1], [0.8, 1], [0.8, -1]]; const offs = [0, 0.5, 0.5, 0]; const duty = 0.55, stride = 0.55 * run;
    HIP.forEach(([s, sg], L) => { const hip = V3(); surf(s, sg > 0 ? -1.0 : Math.PI + 1.0, hip, -0.18); const front = L < 2; const q = (ph + offs[L]) % 1; let fx = 0, fy = 0;
      if (run > 0) { if (q < duty) { fx = stride * (0.5 - q / duty); } else { const k = (q - duty) / (1 - duty); fx = stride * (-0.5 + k); fy = Math.sin(Math.PI * k) * 0.22 * run; } }
      const foot = V3(hip.x + fx + (front ? 0.12 : 0.05), 0.04 + fy, hip.z + sg * 0.12); const mid = hip.clone().add(foot).multiplyScalar(0.5); const d = foot.clone().sub(hip); const len = d.length();
      legs[L].position.copy(mid); legs[L].scale.set(1, len, 1); legs[L].quaternion.setFromUnitVectors(up, d.normalize()); feet[L].position.copy(foot); feet[L].rotation.set(0, 0, fy > 0 ? 0.5 : 0); });
    // tail from the rump, low and curving
    const tb = V3(); surf(0.975, Math.PI / 2, tb, -0.25); const sway = Math.sin(t * 3.1) * 0.25 + run * 0.12 * Math.sin(W2 + 1);
    const pts = [tb, V3(tb.x - 0.65, tb.y - 0.12, tb.z + sway * 0.2), V3(tb.x - 1.4, tb.y - 0.32, tb.z + sway * 0.6), V3(tb.x - 2.1, tb.y - 0.42, tb.z + sway), V3(tb.x - 2.7, tb.y - 0.45 + 0.05 * Math.sin(t * 2), tb.z + sway * 1.3)];
    const cv = new THREE.CatmullRomCurve3(pts); let pT = V3(), pp = V3();
    for (let i = 0; i <= TN; i++) { const s = i / TN; cv.getPointAt(s, pp); cv.getTangentAt(s, pT); const u2 = up.clone().addScaledVector(pT, -up.dot(pT)).normalize(); const s2 = pT.clone().cross(u2); const r = lerp(0.13, 0.055, s);
      for (let j = 0; j <= TR; j++) { const a = j / TR * TAU; const n = u2.clone().multiplyScalar(Math.cos(a)).addScaledVector(s2, Math.sin(a)); const k = (i * (TR + 1) + j) * 3; tn[k] = n.x; tn[k + 1] = n.y; tn[k + 2] = n.z; tp[k] = pp.x + n.x * r; tp[k + 1] = pp.y + n.y * r; tp[k + 2] = pp.z + n.z * r; } }
    tailG.attributes.position.needsUpdate = tailG.attributes.normal.needsUpdate = true;
  }
  function setX(v) { shells.forEach(m => m.material.uniforms.uX.value = v); }
  grp.userData = { update, eyes, shells, setX, surf, C };
  return grp;
}

// ===================================================================================
// LITTER: forest floor macro set
// ===================================================================================
const LITTER = new THREE.Group(); scene.add(LITTER);
const GTEX = canvasTex(2048, 2048, (x, w, h) => { const R = mulberry(21); x.fillStyle = '#3a2a1e'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = R(); x.fillStyle = v < 0.5 ? `rgba(70,50,34,${0.4 + R() * 0.4})` : v < 0.8 ? `rgba(30,22,15,${0.5})` : `rgba(110,90,62,${0.35})`; const s = 2 + R() * 6; x.beginPath(); x.ellipse(R() * w, R() * h, s, s * (0.5 + R()), R() * 3, 0, TAU); x.fill(); }
  for (let i = 0; i < 2600; i++) { const px = R() * w, py = R() * h, a = R() * TAU, L = 30 + R() * 60; x.strokeStyle = R() < 0.5 ? `rgba(${100 + R() * 40},${70 + R() * 25},${42 + R() * 15},.6)` : `rgba(${60 + R() * 25},${45 + R() * 15},${30},.7)`; x.lineWidth = 2 + R() * 1.5; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke(); }
  for (let i = 0; i < 260; i++) { const px = R() * w, py = R() * h, s = 18 + R() * 26; x.save(); x.translate(px, py); x.rotate(R() * TAU); const c = R() < 0.6 ? [150 + R() * 60, 100 + R() * 50, 30 + R() * 20] : [90, 60, 35]; x.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},.95)`; x.beginPath(); x.ellipse(0, 0, s, s * 0.8, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(60,40,20,.5)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(-s, 0); x.lineTo(s, 0); x.stroke(); x.restore(); }
  for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(${60 + R() * 30},${90 + R() * 40},${30},.8)`; const px = R() * w, py = R() * h; for (let k = 0; k < 30; k++) { x.fillRect(px + (R() - .5) * 40, py + (R() - .5) * 40, 3, 3); } } });
GTEX.wrapS = GTEX.wrapT = THREE.RepeatWrapping; GTEX.repeat.set(6, 6);
const GROUND = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(160, 160, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.25 * jfbm(p.getX(i) * 0.08, 0, p.getZ(i) * 0.08, 3) - 0.1); g.computeVertexNormals(); return g; })(),
  new THREE.MeshStandardMaterial({ map: GTEX, roughness: 0.95 })); LITTER.add(GROUND);
// 3D aspen leaves, conifer needles, twigs, pebbles
const LEAF_TEX = canvasTex(256, 256, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = '#fff'; x.beginPath(); x.moveTo(128, 10); x.bezierCurveTo(250, 60, 230, 200, 128, 246); x.bezierCurveTo(26, 200, 6, 60, 128, 10); x.fill();
  x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 20); x.lineTo(128, 240); x.stroke(); x.lineWidth = 2; for (let k = 0; k < 5; k++) { const y = 60 + k * 36; x.beginPath(); x.moveTo(128, y); x.lineTo(60, y - 30); x.moveTo(128, y); x.lineTo(196, y - 30); x.stroke(); } });
const LEAF_G = (() => { const g = new THREE.PlaneGeometry(1, 1, 6, 6); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, 0.12 * (x * x * 2) + 0.06 * Math.sin(y * 3)); } g.rotateX(-Math.PI / 2); g.computeVertexNormals(); return g; })();
const LEAVES = new THREE.InstancedMesh(LEAF_G, new THREE.MeshStandardMaterial({ map: LEAF_TEX, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7, vertexColors: false }), 260);
{ const R = mulberry(8); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3(); for (let i = 0; i < 260; i++) { const r = 2 + Math.pow(R(), 0.7) * 45, a = R() * TAU; let x = Math.cos(a) * r, z = Math.sin(a) * r; if ((z > -3.2 && z < 9 && x > -50 && x < 25) || r < 12) { z = -6 - R() * 30; } const sc = 2.8 + R() * 2.2;
  e.set((R() - .5) * 0.5, R() * TAU, (R() - .5) * 0.5); q.setFromEuler(e); m4.compose(V3(x, 0.05 + R() * 0.15, z), q, s.set(sc, sc, sc * 1.1)); LEAVES.setMatrixAt(i, m4); const c = new THREE.Color().setHSL(0.08 + R() * 0.05, 0.55 + R() * 0.3, 0.25 + R() * 0.25); LEAVES.setColorAt(i, c); } }
LITTER.add(LEAVES);
const NEEDLES = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 700);
{ const R = mulberry(9); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = V3(); for (let i = 0; i < 700; i++) { const r = 3 + Math.pow(R(), 0.8) * 40, a = R() * TAU; let x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z) < 1.8 && x > -48 && x < 30) z += Math.sign(z || 1) * 1.8;
  e.set(0, R() * TAU, (R() - .5) * 0.15); q.setFromEuler(e); m4.compose(V3(x, 0.03 + R() * 0.03, z), q, s.set(1.4 + R() * 1.4, 0.8, 0.8)); NEEDLES.setMatrixAt(i, m4); NEEDLES.setColorAt(i, new THREE.Color().setHSL(0.07 + R() * 0.03, 0.5, 0.18 + R() * 0.2)); } }
LITTER.add(NEEDLES);
const TWIG_MAT = new THREE.MeshStandardMaterial({ color: '#4a3526', roughness: 0.9 });
{ const R = mulberry(12); for (let i = 0; i < 14; i++) { const r = 5 + R() * 35, a = R() * TAU; const L = 4 + R() * 10; const g = new THREE.CylinderGeometry(0.12 + R() * 0.12, 0.18 + R() * 0.15, L, 8); g.rotateZ(Math.PI / 2); const m = new THREE.Mesh(g, TWIG_MAT); m.position.set(Math.cos(a) * r, 0.2, Math.sin(a) * r); if (Math.abs(m.position.z) < 5) m.position.z = 3.5 * Math.sign(m.position.z || 1); m.rotation.y = R() * TAU; LITTER.add(m); } }
const PEB = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), new THREE.MeshStandardMaterial({ color: '#a49c8c', roughness: 0.8 }), 30);
{ const R = mulberry(14); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(); for (let i = 0; i < 30; i++) { const r = 6 + R() * 40, a = R() * TAU; const sc = 0.15 + R() * 0.35; q.setFromEuler(new THREE.Euler(R(), R(), R())); m4.compose(V3(Math.cos(a) * r, sc * 0.3, Math.sin(a) * r), q, s.set(sc, sc * 0.6, sc * 0.9)); PEB.setMatrixAt(i, m4); } }
LITTER.add(PEB);
// moss tufts
const MOSS = pointCloud(5000, i => { const R = mulberry(i * 3 + 1); const cx = Math.floor(R() * 30); const R2 = mulberry(cx * 7 + 2); const a = R2() * TAU, r = 6 + R2() * 35; let mx = Math.cos(a) * r + (R() - .5) * 3, mz = Math.sin(a) * r + (R() - .5) * 3; if (mz > -2.5 && mz < 10 && mx > -50 && mx < 25) mz = -4 - Math.abs(mz) * 2; return { p: [mx, 0.1 + R() * 0.35, mz], c: [0.18, 0.32 + R() * 0.15, 0.08], s: 0.6 + R() * 0.6 }; }, 0.35, 0.9, false); LITTER.add(MOSS);
// blurred backdrop (painted bokeh forest)
const BACK_TEX = canvasTex(2048, 1024, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#e8ecd8'); g.addColorStop(0.4, '#a3ac78'); g.addColorStop(0.72, '#5c4a32'); g.addColorStop(1, '#3a2a1c'); x.fillStyle = g; x.fillRect(0, 0, w, h); const R = mulberry(31);
  x.filter = 'blur(18px)'; for (let i = 0; i < 40; i++) { const px = R() * w, wd = 20 + R() * 70; x.fillStyle = `rgba(${40 + R() * 30},${32 + R() * 20},${24},${0.6 + R() * 0.3})`; x.fillRect(px, 0, wd, h * (0.7 + R() * 0.3)); }
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${70 + R() * 50},${110 + R() * 60},${50},${0.35})`; x.beginPath(); x.arc(R() * w, R() * h * 0.6, 40 + R() * 90, 0, TAU); x.fill(); }
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${220 + R() * 35},${170 + R() * 60},${80 + R() * 40},${0.25 + R() * 0.3})`; x.beginPath(); x.arc(R() * w, R() * h * 0.65, 10 + R() * 34, 0, TAU); x.fill(); }
  x.filter = 'blur(8px)'; for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(255,${220 + R() * 30},${160 + R() * 50},${0.5 + R() * 0.4})`; const r = 8 + R() * 22; x.beginPath(); x.arc(R() * w, R() * h * 0.55, r, 0, TAU); x.fill(); } });
const BACKDROP = new THREE.Mesh(new THREE.CylinderGeometry(70, 70, 60, 64, 1, true, 0, TAU), new THREE.MeshBasicMaterial({ map: BACK_TEX, side: THREE.BackSide, fog: false })); BACKDROP.position.y = 22; LITTER.add(BACKDROP);
BACK_TEX.wrapS = THREE.RepeatWrapping; BACK_TEX.repeat.set(2, 1);
// lights
const L_HEMI = new THREE.HemisphereLight('#a9bcd8', '#4a3424', 0.8); LITTER.add(L_HEMI);
const L_SUN = new THREE.DirectionalLight('#ffd7a8', 2.6); L_SUN.position.copy(LIGHT.key).multiplyScalar(40); L_SUN.castShadow = true; L_SUN.shadow.mapSize.set(2048, 2048); Object.assign(L_SUN.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 100 }); L_SUN.shadow.bias = -0.0004; LITTER.add(L_SUN); LITTER.add(L_SUN.target);
const L_FILL = new THREE.DirectionalLight('#9fb5ff', 0.5); L_FILL.position.set(20, 15, 30); LITTER.add(L_FILL);
GROUND.receiveShadow = true;
// soft contact shadow under the shrew
const CSH = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: canvasTex(256, 256, (x, w, h) => { const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
LITTER.add(CSH);
// floating dust in the light
const DUST = pointCloud(500, i => { const R = mulberry(i * 7 + 3); return { p: [(R() - .5) * 30, R() * 12, (R() - .5) * 30], c: [1, 0.9, 0.7], s: 0.4 + R() }; }, 0.06, 0.8); LITTER.add(DUST);

const SHREW = makeShrew(); LITTER.add(SHREW);
// generic copper coin (no real design): Ø 1.63 cm
const COIN_TEX = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#b8683a'; x.fillRect(0, 0, w, h); const g = x.createRadialGradient(256, 256, 40, 256, 256, 256); g.addColorStop(0, 'rgba(255,200,150,.25)'); g.addColorStop(1, 'rgba(60,20,0,.35)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  x.strokeStyle = 'rgba(70,30,10,.7)'; x.lineWidth = 10; x.beginPath(); x.arc(256, 256, 226, 0, TAU); x.stroke(); x.fillStyle = 'rgba(80,35,12,.85)'; x.strokeStyle = 'rgba(80,35,12,.6)'; x.lineWidth = 6; x.beginPath(); x.arc(256, 256, 120, 0, TAU); x.stroke(); for (let k = 0; k < 7; k++) { const a = k / 7 * TAU; x.beginPath(); x.ellipse(256 + Math.cos(a) * 60, 256 + Math.sin(a) * 60, 30, 12, a, 0, TAU); x.fill(); }
  for (let k = 0; k < 24; k++) { const a = k / 24 * TAU; x.beginPath(); x.arc(256 + Math.cos(a) * 196, 256 + Math.sin(a) * 196, 6, 0, TAU); x.fill(); } const R = mulberry(4); for (let i = 0; i < 3000; i++) { x.fillStyle = `rgba(${R() < .5 ? 40 : 255},${R() < .5 ? 20 : 200},10,.08)`; x.fillRect(R() * w, R() * h, 2, 2); } });
COIN_TEX.wrapS = THREE.RepeatWrapping; COIN_TEX.repeat.x = -1; COIN_TEX.offset.x = 1;
const COIN_SIDE = new THREE.MeshStandardMaterial({ color: '#c47a4a', metalness: 1, roughness: 0.35, envMap: ENV, envMapIntensity: 1.4 });
const COIN_FACE = new THREE.MeshStandardMaterial({ map: COIN_TEX, color: '#ffd2b0', metalness: 1, roughness: 0.3, envMap: ENV, envMapIntensity: 1.5 });
const COIN = new THREE.Mesh(new THREE.CylinderGeometry(0.815, 0.815, 0.167, 64), [COIN_SIDE, COIN_FACE, COIN_FACE]); COIN.castShadow = true; LITTER.add(COIN);
// plastic ruler (cm)
const RULER_TEX = canvasTex(2048, 256, (x, w, h) => { x.fillStyle = 'rgba(240,236,220,1)'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1a1a'; x.textAlign = 'center'; x.font = '700 56px Inter';
  for (let mm = 0; mm <= 100; mm++) { const px = 64 + mm * 19.2; const L = mm % 10 === 0 ? 110 : mm % 5 === 0 ? 80 : 50; x.fillRect(px - 2, 0, 4, L); if (mm % 10 === 0) x.fillText(String(mm / 10), px, 180); } });
const RULER = new THREE.Mesh(new THREE.BoxGeometry(10.67, 0.08, 1.4), [0, 0, new THREE.MeshStandardMaterial({ map: RULER_TEX, roughness: 0.35, transparent: true, opacity: 0.93 }), 0, 0, 0].map(m => m || new THREE.MeshStandardMaterial({ color: '#e8e4d6', roughness: 0.4 })));
RULER.castShadow = true; LITTER.add(RULER);
