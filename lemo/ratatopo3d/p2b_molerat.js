// ================= Naked mole-rat by code (1 unit = 1 cm; x forward, y up, ground y = 0) =================
// rest-pose SDF: long wrinkled cylinder body, broad flat head, blunt snout, no ears, tiny eyes
const MR = {
  prims: [
    { e: [-2.7, 1.05, 0], r: [1.55, 1.0, 1.08] },
    { e: [-0.6, 1.12, 0], r: [2.3, 1.08, 1.14] },
    { e: [1.7, 1.08, 0], r: [1.7, 1.0, 1.05] },
    { e: [3.55, 1.05, 0], r: [1.25, 0.86, 1.0], k: 0.7 },
    { rc: [[4.2, 0.98, 0], [5.15, 0.84, 0], 0.66, 0.42], k: 0.45 },
    { e: [5.15, 0.86, 0], r: [0.3, 0.32, 0.4], k: 0.2 },
  ],
};
function mrSDF(x, y, z) { let d = 1e9; for (const p of MR.prims) { const di = p.e ? sdEll(x, y, z, p.e, p.r) : sdRC(x, y, z, ...p.rc); d = d > 1e8 ? di : smin(d, di, p.k ?? 0.6); }
  // skin folds as tiny real displacement (big rings) so the silhouette is wrinkly too
  const ring = Math.sin(x * 4.2 + jfbm(x * 0.6, y * 0.6, z * 0.6, 2) * 3.0); d -= 0.035 * ring * ss((4.0 - x) / 1.0);
  return d; }
const MR_SKIN = [0.60, 0.29, 0.25], MR_BELLY = [0.68, 0.37, 0.32], MR_SNOUT = [0.68, 0.27, 0.25];
function mrCol(x, y, z) { const bel = ss((0.75 - y) / 0.5); let c = MR_SKIN.map((v, i) => lerp(v, MR_BELLY[i], bel)); const sn = ss((x - 4.3) / 0.6); c = c.map((v, i) => lerp(v, MR_SNOUT[i], sn));
  const n = jfbm(x * 1.7, y * 1.7, z * 1.7, 3); c = c.map(v => v * (0.93 + 0.12 * n)); return c; }
// shared deformation (GLSL + JS): lateral body wave while walking, head pitch, breathing
const MR_DEF = /* glsl */`
uniform float uBend, uPh, uPitch, uBreath, uYaw;
vec3 mrDef(vec3 p){
  p.z += uBend*0.38*sin(p.x*0.62 + uPh);
  float w = smoothstep(2.4, 3.6, p.x); vec2 q = p.xy - vec2(2.9, 1.05); float a = uPitch*w; q = mat2(cos(a),sin(a),-sin(a),cos(a))*q; p.xy = q + vec2(2.9, 1.05);
  vec2 r = vec2(p.x-2.9, p.z); float b = uYaw*w; r = mat2(cos(b),-sin(b),sin(b),cos(b))*r; p.x = r.x+2.9; p.z = r.y;
  float k = 1.0 + uBreath*(1.0-w)*0.04; p.y = 1.05 + (p.y-1.05)*k; p.z *= k; return p; }
`;
function mrDefJS(p, u) { let [x, y, z] = p;
  z += u.uBend * 0.38 * Math.sin(x * 0.62 + u.uPh);
  const w = ss((x - 2.4) / 1.2); let qx = x - 2.9, qy = y - 1.05; const a = u.uPitch * w; let c = Math.cos(a), s = Math.sin(a); [qx, qy] = [c * qx - s * qy, s * qx + c * qy]; x = qx + 2.9; y = qy + 1.05;
  let rx = x - 2.9, rz = z; const b = u.uYaw * w; c = Math.cos(b); s = Math.sin(b); [rx, rz] = [c * rx + s * rz, -s * rx + c * rz]; x = rx + 2.9; z = rz;
  const k = 1 + u.uBreath * (1 - w) * 0.04; y = 1.05 + (y - 1.05) * k; z *= k; return [x, y, z]; }

function skinMaterial(U) {
  const m = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.48, metalness: 0, clearcoat: 0.35, clearcoatRoughness: 0.45, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffc4b8'), envMap: ENV, envMapIntensity: 0.35 });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + MR_DEF + '\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', 'vec3 transformed = mrDef(position); vObj = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE + '\nuniform float uVein, uGlow, uPup; varying vec3 vObj;')
      .replace('#include <color_fragment>', `#include <color_fragment>
        float v1 = 1.0 - abs(snoise(vObj*vec3(0.9,1.6,1.6)+vec3(3.1,0.,0.))); float v2 = 1.0 - abs(snoise(vObj*vec3(2.1,3.2,3.2)+vec3(0.,7.,1.)));
        float vein = max(pow(v1, 28.0), 0.65*pow(v2, 34.0)) * smoothstep(4.6, 3.6, vObj.x);
        float veinA = vein*(0.35 + 0.65*uVein);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.55,0.16,0.22), vec3(0.45,0.12,0.30), v2), veinA*0.95);
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.08,0.86,0.86), uPup*0.6);
        float folds = 0.5+0.5*sin(vObj.x*9.0 + snoise(vObj*1.3)*2.5); diffuseColor.rgb *= mix(1.0, 0.86 + 0.14*folds, 1.0-uPup*0.6);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { float h = (0.5+0.5*sin(vObj.x*9.0 + snoise(vObj*1.3)*2.5))*0.6 + 0.4*snoise(vObj*vec3(3.0,6.0,6.0)) + 0.15*snoise(vObj*18.0);
          h *= 0.035*(1.0-uPup*0.6)*smoothstep(5.0, 4.0, vObj.x);
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition); vec3 R1 = cross(sy, normal), R2 = cross(normal, sx); float det = dot(sx, R1);
          vec2 dh = vec2(dFdx(h), dFdy(h)); vec3 gr = sign(det)*(dh.x*R1 + dh.y*R2); normal = normalize(abs(det)*normal - gr); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float fr = pow(1.0 - abs(dot(normalize(normal), normalize(vViewPosition))), 2.5); totalEmissiveRadiance += vec3(0.55,0.16,0.14)*fr*(0.18 + 0.45*uPup) + vec3(0.25,0.03,0.04)*uPup*0.35;
          float v1b = 1.0 - abs(snoise(vObj*vec3(0.9,1.6,1.6)+vec3(3.1,0.,0.))); totalEmissiveRadiance += vec3(1.0,0.18,0.15)*pow(v1b, 26.0)*uGlow*1.6*smoothstep(4.6, 3.6, vObj.x); }`);
  };
  return m;
}
const MR_GEO = bakeSDF(mrSDF, mrCol, [1.1, 1.0, 0], 4.6, 150, new THREE.MeshBasicMaterial());
// probes on the skin (rest pose)
function probeZ(x, y, z0 = 0, dir = 1) { let z = z0; for (let k = 0; k < 400; k++) { if (mrSDF(x, y, z) > 0) break; z += 0.005 * dir; } return z; }
function probeY(x, z, y0 = 1.0) { let y = y0; for (let k = 0; k < 400; k++) { if (mrSDF(x, y, z) > 0) break; y += 0.005; } return y; }
const MR_EYE = [4.0, 1.42, probeZ(4.0, 1.42) - 0.03];
const MR_EAR = [3.2, 1.35, probeZ(3.2, 1.35) - 0.02];
// sensory hairs: sparse long single hairs all over the body
const MR_HAIR = []; { const R = mulberry(41); for (let i = 0; i < 110; i++) { const x = lerp(-4.0, 5.2, R()), a = R() * TAU; const dir = [0, Math.sin(a), Math.cos(a)];
  let r = 0.2; for (let k = 0; k < 400; k++) { if (mrSDF(x, 1.05 + dir[1] * r, dir[2] * r) > 0) break; r += 0.006; } const base = [x, 1.05 + dir[1] * r, dir[2] * r]; if (base[1] < 0.35) continue;
  const L = x > 4.6 ? 0.9 + R() * 0.8 : 0.35 + R() * 0.55; const tip = [base[0] + (R() - 0.5) * 0.3 + (x > 4.6 ? 0.4 : -0.15), base[1] + dir[1] * L * 0.8, base[2] + dir[2] * L * 0.8]; MR_HAIR.push([base, tip]); } }
// skin sample points (rest) for the gas particles
const MR_SURF = (() => { const p = MR_GEO.attributes.position, n = MR_GEO.attributes.normal; const R = mulberry(9); const out = []; let guard = 0;
  while (out.length < 2600 && guard++ < 200000) { const i = Math.floor(R() * p.count); const x = p.getX(i); if (x > 4.9 || p.getY(i) < 0.25) continue; out.push([x, p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), R(), R()]); } return out; })();

const TOOTH_MAT = new THREE.MeshPhysicalMaterial({ color: '#cdb27a', roughness: 0.25, clearcoat: 0.8, envMap: ENV, envMapIntensity: 0.6 });
const MR_EYE_MAT = new THREE.MeshPhysicalMaterial({ color: '#0a0606', roughness: 0.1, clearcoat: 1, envMap: ENV, envMapIntensity: 0.5 });
const HAIR_MAT = new THREE.LineBasicMaterial({ color: '#f3e3d6', transparent: true, opacity: 0.55 });
const MR_LEG_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, envMap: ENV, envMapIntensity: 0.3 });

// gas particles living on the skin: mode +1 = out (CO2 leaving), -1 = in (O2 entering)
function gasMaterial(U, col, dir) {
  return new THREE.ShaderMaterial({ uniforms: { ...U, uT: { value: 0 }, uAmt: { value: 0 }, uCol: { value: new THREE.Color(col) }, uDist: { value: 1.6 }, uSize: { value: 0.075 }, uPx: { value: H / (2 * Math.tan(THREE.MathUtils.degToRad(40) / 2)) }, uDir: { value: dir } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: MR_DEF + `attribute vec3 aN; attribute vec2 aR; uniform float uT, uAmt, uDist, uSize, uPx, uDir; varying float vA;
      void main(){ float ph = fract(uT*(0.35+0.25*aR.y) + aR.x*7.0); float d = uDir > 0.0 ? ph : 1.0-ph;
        vec3 p = mrDef(position + aN*(0.04 + d*uDist*(0.6+0.6*aR.y)) + vec3(0.0, d*d*0.5*uDir, 0.0));
        vA = step(aR.x, uAmt) * smoothstep(0.0,0.15,ph) * smoothstep(1.0,0.6,ph);
        vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = max(1.5, uSize*(0.6+0.8*aR.y)*uPx/-mv.z); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uCol; varying float vA; void main(){ if (vA < 0.01) discard; vec2 d = gl_PointCoord*2.-1.; float r = dot(d,d); if (r>1.) discard; float a = exp(-r*2.5)*vA; float core = exp(-r*12.0); gl_FragColor = vec4((uCol*0.8 + core*0.35)*a, a); }` });
}

function makeMoleRat(opt = {}) {
  const grp = new THREE.Group();
  const U = { uBend: { value: 0 }, uPh: { value: 0 }, uPitch: { value: 0 }, uBreath: { value: 0 }, uYaw: { value: 0 }, uVein: { value: 0 }, uGlow: { value: 0 }, uPup: { value: opt.pup ? 1 : 0 } };
  const body = new THREE.Mesh(MR_GEO, skinMaterial(U)); body.castShadow = true; body.receiveShadow = true; body.frustumCulled = false; grp.add(body);
  const eyes = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), MR_EYE_MAT); grp.add(e); return e; });
  const ears = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: '#7a3a30' })); e.scale.set(1, 1.3, 0.4); grp.add(e); return e; });
  // incisors: upper pair curves down, lower pair longer and pointing up-forward (outside the lips)
  const teeth = []; for (const [sd, up] of [[1, 1], [-1, 1], [1, 0], [-1, 0]]) { const m = makeTube(8, 8, TOOTH_MAT); grp.add(m); teeth.push([m, sd, up]); }
  const hg = new THREE.BufferGeometry(); const hpos = new Float32Array(MR_HAIR.length * 6); hg.setAttribute('position', new THREE.BufferAttribute(hpos, 3)); const hairs = new THREE.LineSegments(hg, HAIR_MAT); hairs.frustumCulled = false; grp.add(hairs);
  const legs = [0, 1, 2, 3].map(() => { const m = makeTube(10, 10, MR_LEG_MAT); grp.add(m); return m; });
  const feet = [0, 1, 2, 3].map(() => { const f = new THREE.Group(); const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshStandardMaterial({ color: '#d49488', roughness: 0.55 })); sole.scale.set(0.42, 0.11, 0.26); sole.position.x = 0.14; sole.castShadow = true; f.add(sole);
    for (let k = 0; k < 5; k++) { const toe = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), sole.material); toe.position.set(0.5 + 0.05 * Math.cos((k - 2) * 0.5), 0.02, (k - 2) * 0.1); f.add(toe); } grp.add(f); return f; });
  const tail = makeTube(16, 10, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 })); grp.add(tail);
  // gas clouds
  const n = MR_SURF.length; const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), rr = new Float32Array(n * 2);
  MR_SURF.forEach((s, i) => { pos.set(s.slice(0, 3), i * 3); nor.set(s.slice(3, 6), i * 3); rr.set(s.slice(6, 8), i * 2); });
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); gg.setAttribute('aN', new THREE.BufferAttribute(nor, 3)); gg.setAttribute('aR', new THREE.BufferAttribute(rr, 2));
  const co2 = new THREE.Points(gg, gasMaterial(U, '#ffb27a', 1)); co2.frustumCulled = false; grp.add(co2);
  const o2 = new THREE.Points(gg, gasMaterial(U, '#5fd6ff', -1)); o2.frustumCulled = false; grp.add(o2);
  const HIPS = [[2.3, 0.62, 0.72], [2.3, 0.62, -0.72], [-2.6, 0.6, 0.78], [-2.6, 0.6, -0.78]];
  function update(o) { // {t, walk, walkAmt, pitch, yaw, co2, o2, vein, glow}
    const t = o.t || 0; const wa = o.walkAmt ?? 0, ph = o.walk ?? 0;
    U.uBend.value = wa * 0.5 + (o.bend || 0); U.uPh.value = ph * TAU; U.uPitch.value = o.pitch || 0; U.uYaw.value = o.yaw || 0; U.uBreath.value = Math.sin(t * TAU * 1.3);
    U.uVein.value = o.vein || 0; U.uGlow.value = o.glow || 0;
    const u = { uBend: U.uBend.value, uPh: U.uPh.value, uPitch: U.uPitch.value, uYaw: U.uYaw.value, uBreath: U.uBreath.value };
    eyes.forEach((e, i) => { const p = mrDefJS([MR_EYE[0], MR_EYE[1], (i ? 1 : -1) * MR_EYE[2]], u); e.position.set(...p); e.scale.set(1.2, 0.8, 0.6); });
    ears.forEach((e, i) => { const p = mrDefJS([MR_EAR[0], MR_EAR[1], (i ? 1 : -1) * MR_EAR[2]], u); e.position.set(...p); });
    for (const [m, sd, up] of teeth) { const z = sd * 0.085; const pts = up ? [[5.28, 0.98, z], [5.5, 0.8, z], [5.58, 0.55, z]] : [[5.02, 0.62, z], [5.4, 0.55, z], [5.72, 0.74, z]];
      m.userData.set(pts.map(q => V3(...mrDefJS(q, u))), s => lerp(0.085, 0.06, s) * (up ? 1 : 0.95), () => [0.94, 0.86, 0.66], V3(0, 0, 1)); }
    MR_HAIR.forEach(([b, tp], i) => { const B = mrDefJS(b, u), Tp = mrDefJS(tp, u); hpos.set(B, i * 6); hpos.set([Tp[0], Tp[1] + 0.03 * Math.sin(t * 3 + i), Tp[2]], i * 6 + 3); }); hg.attributes.position.needsUpdate = true;
    for (let i = 0; i < 4; i++) { const H0 = mrDefJS(HIPS[i], u); const q = ((ph + [0, 0.5, 0.5, 0][i]) % 1 + 1) % 1; const st = q < 0.55; const kk = st ? q / 0.55 : (q - 0.55) / 0.45;
      const fx = HIPS[i][0] + 0.3 + wa * (st ? 0.6 * (1 - 2 * kk) : 0.6 * (-1 + 2 * kk)), fy = wa * (st ? 0 : 0.3 * Math.sin(Math.PI * kk));
      const F = [fx, fy + 0.06, H0[2] * 1.2]; const J = [(H0[0] + F[0]) / 2 + (i < 2 ? -0.12 : 0.22), (H0[1] + F[1]) / 2 + 0.04, H0[2] * 1.12];
      legs[i].userData.set([V3(...H0), V3(...J), V3(...F)], s => lerp(0.3, 0.13, s), () => [0.6, 0.29, 0.25], V3(0, 0, 1)); feet[i].position.set(F[0], F[1], F[2]); feet[i].rotation.z = st ? 0 : -0.4 * Math.sin(Math.PI * kk) * wa; }
    const tb = mrDefJS([-4.0, 0.95, 0], u); const sw = 0.2 * Math.sin(t * 2.1) * (1 + wa); const tp = []; for (let i = 0; i <= 4; i++) { const f = i / 4; tp.push(V3(tb[0] - f * 3.0, tb[1] - 0.45 * f, tb[2] + sw * f * f)); }
    tail.userData.set(tp, s => lerp(0.3, 0.06, s), () => [0.58, 0.28, 0.24], V3(0, 1, 0));
    for (const g of [co2, o2]) { g.material.uniforms.uT.value = t; } co2.material.uniforms.uAmt.value = o.co2 || 0; o2.material.uniforms.uAmt.value = o.o2 || 0; co2.visible = (o.co2 || 0) > 0.001; o2.visible = (o.o2 || 0) > 0.001;
  }
  grp.userData = { update, U, co2, o2 };
  return grp;
}
