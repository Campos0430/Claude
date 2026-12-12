// ================= «La serpiente del frasco» (Thamnophis citlaltepetl) =================
await Promise.all(['800 40px Mont', '900 40px Mont', '600 40px Inter'].map(f => document.fonts.load(f, 'Aaéñ¿ÚÍ0')));
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 40, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const lookV = (p, q, fov, roll = 0) => look(p.x, p.y, p.z, q.x, q.y, q.z, fov, roll);
function canvasTex(w, h, draw, srgb = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const colorize = (geo, fn) => { const p = geo.attributes.position, n = geo.attributes.normal; const c = new Float32Array(p.count * 3); const v = new THREE.Vector3(), nn = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); nn.fromBufferAttribute(n, i); c.set(fn(v, nn, i), i * 3); } geo.setAttribute('color', new THREE.BufferAttribute(c, 3)); return geo; };
const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k)));
const hex = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const W2 = (g, x, y, z) => V3(x, y, z).add(g.position);
const shake = (t, a) => V3(Math.sin(t * 13.1) * a, Math.sin(t * 17.7 + 1) * a, 0);

// ===================================================================================
// SNAKE: tube along a spine with parallel-transport frames; skin texture with the
// conspicuous pale dorsal stripe; eyes and tongue placed on the skin every frame
// ===================================================================================
const SKIN = canvasTex(512, 1024, (x, w, h) => {
  // x axis = around the body (v), y axis = along the body (u). v=0.25 is the top (dorsal), v=0.75 the belly
  const band = (v0, hw, col) => { x.fillStyle = col; x.fillRect((v0 - hw) * w, 0, 2 * hw * w, h); };
  x.fillStyle = '#3a3a26'; x.fillRect(0, 0, w, h);
  // belly (cream, with faint plates)
  const g = x.createLinearGradient(0, 0, w, 0); g.addColorStop(0.50, 'rgba(0,0,0,0)'); g.addColorStop(0.58, '#cfc79a'); g.addColorStop(0.92, '#cfc79a'); g.addColorStop(1.0, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 32) { x.fillStyle = 'rgba(80,70,40,.35)'; x.fillRect(0.58 * w, y, 0.34 * w, 3); }
  // checkered dark blotches on each flank between the stripes
  const R = mulberry(5);
  for (let y = 0; y < h; y += 64) for (const [v, o] of [[0.15, 0], [0.35, 32], [0.07, 16], [0.43, 48]]) { x.fillStyle = 'rgba(12,12,6,.85)'; x.beginPath(); x.ellipse(v * w, y + o, 13 + R() * 4, 18, 0, 0, TAU); x.fill(); }
  // lateral pale stripes
  band(0.035, 0.022, '#b9ae78'); band(0.465, 0.022, '#b9ae78');
  // the conspicuous dorsal stripe (bright, sharp edges)
  band(0.25, 0.034, '#e8cf72'); band(0.25, 0.018, '#f3df8e');
  // scale grid: overlapping diamonds
  x.globalAlpha = 0.33; x.strokeStyle = '#000'; x.lineWidth = 2;
  for (let y = -32; y < h + 32; y += 32) for (let v = 0; v < w + 32; v += 32) { const ox = ((y / 32) % 2) * 16; x.beginPath(); x.moveTo(v + ox, y - 16); x.lineTo(v + ox + 16, y); x.lineTo(v + ox, y + 16); x.lineTo(v + ox - 16, y); x.closePath(); x.stroke(); }
  x.globalAlpha = 0.12; x.fillStyle = '#fff'; for (let y = -32; y < h + 32; y += 32) for (let v = 0; v < w + 32; v += 32) { const ox = ((y / 32) % 2) * 16; x.beginPath(); x.ellipse(v + ox, y - 6, 6, 4, 0, 0, TAU); x.fill(); }
  x.globalAlpha = 1;
});
SKIN.wrapS = SKIN.wrapT = THREE.RepeatWrapping; SKIN.repeat.set(1, 4);
const SKIN_LIVE = new THREE.MeshStandardMaterial({ map: SKIN, vertexColors: true, roughness: 0.42, metalness: 0, envMap: ENV, envMapIntensity: 0.25 });
const SKIN_PRES = new THREE.MeshStandardMaterial({ map: SKIN, vertexColors: true, roughness: 0.45, metalness: 0, color: '#d8ccaa', envMap: ENV, envMapIntensity: 0.22 });
const EYE_MAT = new THREE.MeshStandardMaterial({ color: '#090806', roughness: 0.06, metalness: 0.1, envMap: ENV, envMapIntensity: 1.6 });
const EYE_RIM = new THREE.MeshStandardMaterial({ color: '#c9b46a', roughness: 0.5 });
const TONGUE_MAT = new THREE.MeshStandardMaterial({ color: '#b3202a', roughness: 0.4 });

function makeSnake(L, R0, mat, N = 260, RAD = 28) {
  const nv = (N + 1) * (RAD + 1);
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), col = new Float32Array(nv * 3);
  const idx = []; for (let i = 0; i < N; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let i = 0; i <= N; i++) for (let j = 0; j <= RAD; j++) { const k = i * (RAD + 1) + j; uv[k * 2] = j / RAD; uv[k * 2 + 1] = i / N * L / 0.6; const s = i / N;
    const head = ss(seg(s, 0.935, 0.95)); const v = j / RAD; const belly = Math.exp(-(((v - 0.75) / 0.16) ** 2)); const c = lerp(1, 0.62, head * (1 - belly)); col.set([c, c * 0.98, c * 0.92], k * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = false;
  const grp = new THREE.Group(); grp.add(mesh);
  const eyes = [0, 1].map(() => { const e = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), EYE_MAT); const rim = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.16, 8, 24), EYE_RIM); e.add(rim); grp.add(e); return e; });
  const tongue = new THREE.Group(); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1, 6), TONGUE_MAT); m.geometry.translate(0, 0.5, 0); m.scale.set(1, 1, 1); tongue.add(m);
    for (const sd of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.2, 0.45, 5), TONGUE_MAT); f.geometry.translate(0, 0.225, 0); f.position.y = 1; f.rotation.z = sd * 0.45; m.add(f); } }
  tongue.children[0].children.forEach(c => { c.scale.set(1, 1 / 1, 1); }); grp.add(tongue);
  const P = Array.from({ length: N + 1 }, () => new THREE.Vector3()), T = P.map(() => new THREE.Vector3()), U = P.map(() => new THREE.Vector3()), S = P.map(() => new THREE.Vector3());
  const rad = s => { let r = R0; r *= lerp(0.12, 1, Math.pow(ss(seg(s, 0, 0.3)), 0.8)); r *= 1 - 0.13 * Math.exp(-(((s - 0.925) / 0.018) ** 2)); if (s > 0.935) { const h = (s - 0.935) / 0.065; r *= (1.38 - 0.3 * h) * Math.sqrt(Math.max(0, 1 - Math.pow(h, 3.2))); } return r; };
  const squash = s => lerp(0.86, 0.62, ss(seg(s, 0.93, 0.96)));
  const tmp = new THREE.Vector3(), q = new THREE.Quaternion();
  // spine(s, out) -> point; L = body length used for uv; flick 0..1 tongue extension
  function update(spine, flick = 0, up0 = V3(0, 1, 0)) {
    for (let i = 0; i <= N; i++) spine(i / N, P[i]);
    for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)]; T[i].subVectors(b, a).normalize(); }
    for (let i = 0; i <= N; i++) { U[i].copy(up0).addScaledVector(T[i], -up0.dot(T[i])); const l = U[i].length(); const fb = tmp.set(0, 0, 1).addScaledVector(T[i], -T[i].z); U[i].multiplyScalar(1 / Math.max(l, 1e-4)).multiplyScalar(ss(seg(l, 0.15, 0.6))).addScaledVector(fb.normalize(), 1 - ss(seg(l, 0.15, 0.6))).normalize(); }
    for (let k = 0; k < 3; k++) for (let i = 1; i < N; i++) { tmp.copy(U[i - 1]).add(U[i + 1]).multiplyScalar(0.5).lerp(U[i], 0.5); U[i].copy(tmp).addScaledVector(T[i], -tmp.dot(T[i])).normalize(); }
    for (let i = 0; i <= N; i++) S[i].crossVectors(T[i], U[i]).normalize();
    for (let i = 0; i <= N; i++) { const s = i / N, r = rad(s), sq = squash(s);
      for (let j = 0; j <= RAD; j++) { const a = (j / RAD) * TAU - Math.PI / 2 + Math.PI; // v=0.25 -> top
        const ca = Math.cos(a + Math.PI / 2 * 0), sa = Math.sin(a);
        const ang = (j / RAD) * TAU; const cx = Math.cos(ang - Math.PI / 2) , cy = Math.sin(ang - Math.PI / 2 + Math.PI); // see below
        // explicit: v=j/RAD, angle phi = (v-0.25)*TAU measured from up toward side
        const phi = (j / RAD - 0.25) * TAU; const up = Math.cos(phi), sd = Math.sin(phi); const flat = 1 - 0.12 * Math.max(0, -up);
        const k = (i * (RAD + 1) + j) * 3;
        tmp.copy(P[i]).addScaledVector(U[i], up * r * sq * flat).addScaledVector(S[i], sd * r); pos[k] = tmp.x; pos[k + 1] = tmp.y; pos[k + 2] = tmp.z;
        tmp.set(0, 0, 0).addScaledVector(U[i], up / Math.max(sq, 0.3)).addScaledVector(S[i], sd).normalize(); nor[k] = tmp.x; nor[k + 1] = tmp.y; nor[k + 2] = tmp.z; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
    // eyes on the skin of the head
    const ie = Math.round(0.962 * N), re = rad(0.962), sqe = squash(0.962);
    eyes.forEach((e, n) => { const sd = n ? 1 : -1; e.position.copy(P[ie]).addScaledVector(S[ie], sd * re * 0.9).addScaledVector(U[ie], re * sqe * 0.38); e.scale.setScalar(re * 0.21);
      const out = tmp.copy(S[ie]).multiplyScalar(sd).addScaledVector(U[ie], 0.35).normalize(); e.quaternion.setFromUnitVectors(V3(0, 0, 1), out); });
    // tongue from the snout tip
    const it = N - 2; tongue.position.copy(P[it]).addScaledVector(U[it], -rad(0.99) * 0.2); tongue.quaternion.setFromUnitVectors(V3(0, 1, 0), T[it]);
    const ext = clamp(flick); tongue.visible = ext > 0.02; tongue.scale.set(R0 * 0.09, R0 * 3.2 * ext, R0 * 0.09);
    grp.userData.head = P[Math.round(0.955 * N)]; grp.userData.T = T; grp.userData.P = P; grp.userData.U = U; grp.userData.S = S;
  }
  grp.userData.update = update; grp.userData.N = N; grp.userData.L = L; return grp;
}
const tongueFlick = (t, t0) => { const u = t - t0; if (u < 0 || u > 0.7) return 0; return Math.sin(Math.PI * clamp(u / 0.7)) * (0.75 + 0.25 * Math.sin(u * 60)); };

// ===================================================================================
// 1) MUSEUM: fluid collection — shelves of jars, hero jar with the coiled specimen
// ===================================================================================
const MUSEUM = new THREE.Group(); scene.add(MUSEUM);
const MHEMI = new THREE.HemisphereLight('#8c7a62', '#140e08', 0.55); MUSEUM.add(MHEMI);
const MLAMP = new THREE.SpotLight('#ffd9a0', 60, 14, 0.55, 0.6, 1.6); MLAMP.position.set(-1.2, 4.2, 2.4); MLAMP.target.position.set(0, 0.9, 0); MUSEUM.add(MLAMP, MLAMP.target);
const MFILL = new THREE.PointLight('#7fa6c8', 4, 8, 1.5); MFILL.position.set(2.5, 1.8, -1.5); MUSEUM.add(MFILL);
const MKEY = new THREE.DirectionalLight('#ffe2b8', 0.7); MKEY.position.set(-3, 5, 4); MUSEUM.add(MKEY);
const GLASS = (op = 1) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uOp: { value: op }, uTint: { value: new THREE.Color('#cfe3e0') } },
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: `uniform float uOp; uniform vec3 uTint; varying vec3 vN; varying vec3 vV; varying vec2 vUv; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), vV)), 3.0); float streak = smoothstep(0.02,0.0,abs(fract(vUv.x*1.0+0.08)-0.5)-0.012)*0.55 + smoothstep(0.05,0.0,abs(fract(vUv.x+0.31)-0.5)-0.02)*0.25;
    float a = clamp(0.015 + f*0.35 + streak*0.28, 0., 1.)*uOp; gl_FragColor = vec4(uTint*(0.5 + f + streak*1.4), a); }` });
const LIQ = (c, op = 0.22) => new THREE.MeshStandardMaterial({ color: c, transparent: true, opacity: op, roughness: 0.1, depthWrite: false, emissive: c, emissiveIntensity: 0.04 });
function jar(r, h, liquid = '#c8a04a', lidCol = '#1a1612') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 48, 1, true), GLASS()); body.position.y = h / 2; body.renderOrder = 3; g.add(body);
  const bot = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.03, 48), GLASS(0.8)); bot.position.y = 0.015; g.add(bot);
  const liq = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.97, r * 0.97, h * 0.86, 40), LIQ(liquid)); liq.position.y = h * 0.43 + 0.02; liq.renderOrder = 2; g.add(liq);
  const shoulder = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r, h * 0.06, 48, 1, true), GLASS()); shoulder.position.y = h + h * 0.03; g.add(shoulder);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.9, r * 0.9, h * 0.09, 48), new THREE.MeshStandardMaterial({ color: lidCol, roughness: 0.45, metalness: 0.2 })); lid.position.y = h * 1.105; g.add(lid);
  g.userData = { body, liq, r, h }; return g;
}
// hero jar
const HJ = jar(0.62, 1.55, '#d1a650'); MUSEUM.add(HJ);
const LABEL = canvasTex(512, 300, (x, w, h) => { x.fillStyle = '#efe6cc'; x.fillRect(0, 0, w, h); x.strokeStyle = '#6b5a3a'; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = '#2a2418'; x.font = '900 64px Mont'; x.textAlign = 'center'; x.fillText('Thamnophis', w / 2, 100); x.font = '600 40px Inter'; x.fillText('Veracruz, México', w / 2, 170); x.font = '900 76px Mont'; x.fillStyle = '#8a2a1a'; x.fillText('1965', w / 2, 262); });
const TAG = new THREE.Mesh(new THREE.CylinderGeometry(0.625, 0.625, 0.36, 32, 1, true, -0.62, 1.24), new THREE.MeshStandardMaterial({ map: LABEL, roughness: 0.9, side: THREE.DoubleSide })); TAG.position.y = 0.42; TAG.rotation.y = 0; HJ.add(TAG);
// coiled preserved specimen
let SPEC_NECK = null; const SPEC = makeSnake(8.6 * 0.17, 0.06, SKIN_PRES, 300, 24); HJ.add(SPEC);
{ const Lr = 0.95; // coil: three stacked rings at the bottom, then the neck rises through the middle
  SPEC.userData.update((s, o) => { const L = 1.0; const u = s; if (u < 0.82) { const turns = 3.1; const a = u / 0.82 * turns * TAU; const rr = lerp(0.43, 0.34, u / 0.82) + 0.025 * Math.sin(a * 3); o.set(Math.cos(a) * rr, 0.09 + 0.105 * (u / 0.82) * turns + 0.01 * Math.sin(a * 2), Math.sin(a) * rr); }
    else { const k = (u - 0.82) / 0.18; const a0 = 3.1 * TAU; const p0 = V3(Math.cos(a0) * 0.34, 0.09 + 0.105 * 3.1, Math.sin(a0) * 0.34); const c = SPEC_NECK || (SPEC_NECK = new THREE.CatmullRomCurve3([p0, V3(0.2, 0.5, 0.05), V3(-0.12, 0.7, 0.1), V3(0.06, 0.88, 0.24), V3(0.02, 0.95, 0.42)])); o.copy(c.getPoint(k)); } }, 0, V3(0, 1, 0)); }
// shelves full of jars
const SHELF_MAT = new THREE.MeshStandardMaterial({ color: '#4a3524', roughness: 0.7 });
const SPECS_SMALL = [];
{ const R = mulberry(31); const liqs = ['#c8a04a', '#b98f3e', '#d6b768', '#a98a44', '#c9a35a'];
  for (const [z, x0, x1, rot] of [[-2.6, -7, 7, 0], [-6.5, -9, 9, 0]]) for (let lv = 0; lv < 5; lv++) { const y = -1.2 + lv * 1.25; const sh = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.07, 1.0), SHELF_MAT); sh.position.set((x0 + x1) / 2, y, z); MUSEUM.add(sh);
    let x = x0 + 0.3; while (x < x1 - 0.3) { const r = 0.16 + R() * 0.2, h = r * (2.2 + R() * 1.4); if (h > 1.05) { x += 0.1; continue; } const j = jar(r, h, liqs[Math.floor(R() * 5)]); j.position.set(x + r, y + 0.035, z + (R() - .5) * 0.3); MUSEUM.add(j);
      const blob = new THREE.Mesh(new THREE.TorusGeometry(r * 0.55, r * 0.17, 8, 24, TAU * (2 + R())), new THREE.MeshStandardMaterial({ color: ['#5a5236', '#6b6040', '#4a3f2a', '#7a6a48'][Math.floor(R() * 4)], roughness: 0.4 }));
      blob.rotation.x = Math.PI / 2; blob.position.y = r * 0.3 + 0.04; j.add(blob); const b2 = blob.clone(); b2.position.y += r * 0.34; b2.rotation.z = 1.3; b2.scale.setScalar(0.9); j.add(b2);
      x += 2 * r + 0.08 + R() * 0.12; } }
  // vertical posts
  for (const z of [-2.6, -6.5]) for (const x of [-7, -3.5, 0, 3.5, 7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.09, 6.4, 1.0), SHELF_MAT); p.position.set(x, 1.8, z); MUSEUM.add(p); } }
// the desk under the hero jar + floor + back wall
{ const desk = new THREE.Mesh(new THREE.BoxGeometry(5, 0.12, 2.6), new THREE.MeshStandardMaterial({ color: '#3b2a1c', roughness: 0.55, envMap: ENV, envMapIntensity: 0.3 })); desk.position.set(0, -0.06, 0.4); MUSEUM.add(desk);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: '#1a130d', roughness: 0.9 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.2; MUSEUM.add(floor);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), new THREE.MeshStandardMaterial({ color: '#1d1712', roughness: 1 })); wall.position.set(0, 3, -8); MUSEUM.add(wall); }
// magnifier (1972 examination)
const LOUPE = new THREE.Group(); { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 12, 48), new THREE.MeshStandardMaterial({ color: '#b08a4a', metalness: 0.8, roughness: 0.3, envMap: ENV })); LOUPE.add(ring);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.31, 40), GLASS(0.8)); LOUPE.add(lens); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.7, 12), new THREE.MeshStandardMaterial({ color: '#2a1a10', roughness: 0.6 })); h.position.y = -0.66; LOUPE.add(h); MUSEUM.add(LOUPE); }
// dust motes in the lamp light
const MDUST = pointCloud(900, i => { const R = mulberry(i * 7 + 3); return { p: [(R() - .5) * 6, R() * 4 - 0.5, (R() - .5) * 5 + 0.3], c: [1, 0.85, 0.6], s: 0.4 + R() }; }, 0.022, 0.5); MUSEUM.add(MDUST);
// comparison jars (other local garter snakes), in a row on the desk
const CMP = []; { const cols = ['#a89a6a', '#8a7a52', '#9a8a60']; for (let i = 0; i < 3; i++) { const j = jar(0.36, 0.95, '#c39a48'); j.position.set(-2.1 + i * 0.75 + (i > 0 ? 0 : 0), 0, 0.2 - Math.abs(i - 1) * 0.05); j.visible = false; MUSEUM.add(j); CMP.push(j);
  const sk = makeSnake(0.95, 0.03, new THREE.MeshStandardMaterial({ color: cols[i], roughness: 0.3, envMap: ENV, envMapIntensity: 0.8 }), 160, 14); j.add(sk);
  sk.userData.update((s, o) => { const a = s * 2.6 * TAU; const rr = 0.2 + 0.03 * Math.sin(a * 2 + i); o.set(Math.cos(a) * rr, 0.06 + s * 0.42, Math.sin(a) * rr); }); } }

// ===================================================================================
// 2) CLOUD FOREST: mossy floor, ferns, trunks, mist — the live snake
// ===================================================================================
const FOREST = new THREE.Group(); scene.add(FOREST); FOREST.position.set(0, 0, 400);
const FSUN = new THREE.DirectionalLight('#fff1d6', 2.4); FSUN.position.set(-6, 14, -4); FOREST.add(FSUN); FOREST.add(FSUN.target);
const FHEMI = new THREE.HemisphereLight('#c9dccd', '#22301a', 1.05); FOREST.add(FHEMI);
const FSKY = new THREE.Mesh(new THREE.SphereGeometry(300, 24, 12), new THREE.MeshBasicMaterial({ color: '#b9cbc1', side: THREE.BackSide, fog: false })); FOREST.add(FSKY);
{ const g = new THREE.PlaneGeometry(80, 80, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, jfbm(x * 0.15, 0, z * 0.15) * 0.6 + jfbm(x * 1.2, 1, z * 1.2) * 0.06 - 0.1); } g.computeVertexNormals();
  colorize(g, q => { const n = vnoise(q.x * .7, 0, q.z * .7) * .5 + .5, m = vnoise(q.x * 3, 2, q.z * 3) * .5 + .5; return mixc(mixc(hex('#22361a'), hex('#3c5220'), n), hex('#3a2a1a'), clamp((m - 0.45) * 2.2)); });
  FOREST.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }))); }
// mossy fallen log where the snake crawls
const LOG = new THREE.Mesh((() => { const g = new THREE.CylinderGeometry(0.26, 0.31, 9, 40, 30); g.rotateZ(Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const k = 1 + 0.08 * jfbm(v.x * 1.5, v.y * 3, v.z * 3); p.setY(i, v.y * k); p.setZ(i, v.z * k); } g.computeVertexNormals();
  return colorize(g, (q, n) => { const moss = clamp(n.y * 1.4 + 0.25 * vnoise(q.x * 4, q.y * 4, q.z * 4)); return mixc(hex('#3a2a1a'), mixc(hex('#3b5a1c'), hex('#5c7a2a'), vnoise(q.x * 9, q.y * 9, q.z * 9) * .5 + .5), moss); }); })(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }));
LOG.position.set(0, 0.16, -1.0); LOG.rotation.y = 0.25; FOREST.add(LOG);
// trunks with moss + epiphytes
const TRUNK_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
{ const R = mulberry(17); for (let i = 0; i < 40; i++) { const x = (R() - .5) * 40, z = -4 - R() * 34; if (Math.abs(x) < 1.5 && z > -8) continue; const r = 0.25 + R() * 0.45; const g = new THREE.CylinderGeometry(r * 0.8, r * 1.1, 26, 14, 20); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const v = V3(p.getX(k), p.getY(k), p.getZ(k)); const f = 1 + 0.12 * jfbm(v.x * 2 + i, v.y * 0.4, v.z * 2); p.setX(k, v.x * f + Math.sin(v.y * 0.15 + i) * 0.3); p.setZ(k, v.z * f); } g.computeVertexNormals();
    colorize(g, (q, n) => mixc(hex('#4a3a2a'), hex('#557a2a'), clamp(0.4 + 0.6 * vnoise(q.x * 3 + i, q.y * 0.8, q.z * 3)))); const m = new THREE.Mesh(g, TRUNK_MAT); m.position.set(x, 12, z); FOREST.add(m); } }
// ferns: alpha-textured fronds
const FERN = canvasTex(256, 512, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#3f6a1e'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, h); x.quadraticCurveTo(w / 2 + 10, h / 2, w / 2, 8); x.stroke();
  for (let i = 0; i < 26; i++) { const y = h - 20 - i * 18.5; const L = (w / 2 - 14) * Math.sin(Math.PI * (0.15 + 0.85 * (i / 26))) ; for (const s of [-1, 1]) { x.fillStyle = i % 2 ? '#4f8a26' : '#5a9a2c'; x.beginPath(); x.moveTo(w / 2, y); x.quadraticCurveTo(w / 2 + s * L * 0.6, y - 14, w / 2 + s * L, y - 4); x.quadraticCurveTo(w / 2 + s * L * 0.6, y + 4, w / 2, y + 6); x.fill(); } } });
const FERN_MAT = new THREE.MeshStandardMaterial({ map: FERN, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.8 });
{ const R = mulberry(41); const fg = new THREE.PlaneGeometry(0.7, 1.4); fg.translate(0, 0.7, 0);
  for (let c = 0; c < 70; c++) { let cx = (R() - .5) * 22, cz = -R() * 18 + 3; if (cz > -6.5 && cz < 2 && Math.abs(cx) < 4.5) cz -= 9; const n = 5 + Math.floor(R() * 4), sc = 0.7 + R() * 0.9;
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(fg, FERN_MAT); m.position.set(cx, -0.05, cz); m.rotation.set(0, i / n * TAU + R(), 0); m.rotateX(-0.6 - R() * 0.4); m.scale.setScalar(sc); FOREST.add(m); } } }
// mist + light shafts + floating spores
const MIST_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color('#d8e4dc') }, uA: { value: 0.35 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uT, uA; uniform vec3 uC; varying vec2 vUv; void main(){ float n = fbm(vec3(vUv*vec2(3.,1.5), uT*0.05)); float e = smoothstep(0.,0.25,vUv.x)*smoothstep(1.,0.75,vUv.x)*smoothstep(0.,0.35,vUv.y)*smoothstep(1.,0.6,vUv.y); gl_FragColor = vec4(uC, clamp(n*0.8+0.35,0.,1.)*e*uA); }` });
const MISTS = []; { const R = mulberry(9); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 5), MIST_MAT); m.position.set((R() - .5) * 10, 1 + R() * 3, -6 - i * 3.5); FOREST.add(m); MISTS.push(m); } }
const SPORES = pointCloud(500, i => { const R = mulberry(i * 3 + 1); return { p: [(R() - .5) * 10, R() * 4, -R() * 10 + 2], c: [1, 0.97, 0.85], s: 0.4 + R() }; }, 0.03, 0.4); FOREST.add(SPORES);
const LIVE = makeSnake(8.6 * 0.17, 0.052, SKIN_LIVE, 300, 28); FOREST.add(LIVE);
// six live snakes found: five companions far in the scene, revealed one by one
const SIX = []; for (let i = 0; i < 5; i++) { const s = makeSnake(1.4, 0.05, SKIN_LIVE, 200, 20); FOREST.add(s); SIX.push(s); }
const SIX_POS = [[-2.2, -2.4, 0.6], [2.0, -2.9, 2.4], [-1.4, -4.4, 1.2], [1.4, -4.9, 3.6], [-0.2, -5.6, 5.0]];
// live snake spine: serpentine crawl over the log / ground. Head at s=1 moves along +x
function crawl(t, base, dir, speed, amp = 0.16, yfn = null) {
  return (s, o) => { const L = 1.46; const along = (s - 1) * L + speed * t; const lat = amp * Math.sin(along * 4.6 - 0) * (0.35 + 0.65 * (1 - s) + 0.2) * (s > 0.9 ? lerp(1, 0.35, ss(seg(s, 0.9, 1))) : 1);
    const x = base.x + dir.x * along - dir.z * lat, z = base.z + dir.z * along + dir.x * lat; const y = yfn ? yfn(x, z, s) : base.y; o.set(x, y, z); }; }
const logTop = (x, z) => { const p = V3(x, 0, z).sub(LOG.position); const ax = V3(Math.cos(LOG.rotation.y), 0, -Math.sin(LOG.rotation.y)); const along = p.dot(ax); const perp = p.clone().addScaledVector(ax, -along); const d = Math.hypot(perp.x, perp.z); const r = lerp(0.31, 0.26, (along + 4.5) / 9);
  return LOG.position.y + Math.sqrt(Math.max(0, r * r - d * d)) + 0.045; };
const ground = (x, z) => jfbm(x * 0.15, 0, z * 0.15) * 0.6 + 0.04;

// ===================================================================================
// 3) LAB board: measured specimen (50 characters) + DNA helix
// ===================================================================================
const LAB = new THREE.Group(); scene.add(LAB); LAB.position.set(400, 0, 0);
LAB.add(new THREE.HemisphereLight('#e8eef5', '#40464e', 1.1)); { const d = new THREE.DirectionalLight('#ffffff', 1.6); d.position.set(-2, 6, 4); LAB.add(d); }
const BOARD = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.06, 2.6), new THREE.MeshStandardMaterial({ color: '#e9e6dc', roughness: 0.8 })); BOARD.position.y = -0.03; LAB.add(BOARD);
const RULER = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.012, 0.22), new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(2048, 110, (x, w, h) => { x.fillStyle = '#e8c860'; x.fillRect(0, 0, w, h); x.fillStyle = '#222'; for (let i = 0; i <= 100; i++) { const X = 20 + i * (w - 40) / 100; x.fillRect(X - 1.5, 0, 3, i % 10 ? (i % 5 ? 28 : 42) : 60); if (!(i % 10)) { x.font = '700 30px Inter'; x.textAlign = 'center'; x.fillText(String(i), X, 95); } } }) }));
RULER.position.set(0, 0.006, 1.05); LAB.add(RULER);
const MEAS = makeSnake(8.6 * 0.17, 0.052, SKIN_PRES, 260, 24); LAB.add(MEAS);
MEAS.userData.update((s, o) => { const x = (s - 0.5) * 1.46 * 2.55; o.set(x, 0.045, 0.42 * Math.sin(s * 2.2 * Math.PI + 0.4) * (0.3 + 0.7 * s) - 0.1); });
const DNA = new THREE.Group(); LAB.add(DNA); DNA.position.set(0, 0.8, 0);
const DNA_HL = [];
{ const nb = 40, rise = 0.11, rr = 0.42; const mA = new THREE.MeshStandardMaterial({ color: '#7fd0ff', roughness: 0.3, emissive: '#1b4a66', emissiveIntensity: 0.6 }); const mB = new THREE.MeshStandardMaterial({ color: '#9fe6c8', roughness: 0.3, emissive: '#1b5a44', emissiveIntensity: 0.6 });
  const mR = new THREE.MeshStandardMaterial({ color: '#d8e2ea', roughness: 0.4, emissive: '#2a3440', emissiveIntensity: 0.5 }); const sg = new THREE.SphereGeometry(0.07, 14, 10); const R = mulberry(77);
  const hl = new Set([6, 17, 27, 35]);
  for (let i = 0; i < nb; i++) { const a = i * 0.55, y = (i - nb / 2) * rise; const pA = V3(Math.cos(a) * rr, y, Math.sin(a) * rr), pB = V3(-Math.cos(a) * rr, y, -Math.sin(a) * rr);
    const sA = new THREE.Mesh(sg, mA); sA.position.copy(pA); DNA.add(sA); const sB = new THREE.Mesh(sg, mB); sB.position.copy(pB); DNA.add(sB);
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2 * rr, 8), hl.has(i) ? new THREE.MeshStandardMaterial({ color: '#ffc35a', emissive: '#ff9a20', emissiveIntensity: 0 }) : mR); rung.position.set(0, y, 0); rung.quaternion.setFromUnitVectors(V3(0, 1, 0), pA.clone().sub(pB).normalize()); DNA.add(rung); if (hl.has(i)) DNA_HL.push(rung); } }
DNA.scale.setScalar(1.25);

// ===================================================================================
// 4) PEAK: Citlaltépetl / Pico de Orizaba above a sea of clouds; 5) CANOPY loss from above
// ===================================================================================
const PEAK = new THREE.Group(); scene.add(PEAK); PEAK.position.set(-400, 0, 0);
const PSKY = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {},
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `varying vec3 vD; void main(){ float h = clamp(vD.y,0.,1.); vec3 c = mix(vec3(1.0,0.72,0.45), vec3(0.22,0.36,0.62), pow(h,0.45)); float s = max(dot(vD, normalize(vec3(0.7,0.12,-0.7))),0.); c += vec3(1.,0.8,0.5)*pow(s,12.)*0.8; gl_FragColor = vec4(c,1.); }` })); PEAK.add(PSKY);
{ const g = new THREE.PlaneGeometry(400, 400, 260, 260); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const d = Math.hypot(x, z + 60); let y = 52 * Math.exp(-Math.pow(d / 34, 1.35)) + 8 * jfbm(x * 0.03, 0, z * 0.03) + 3 * jfbm(x * 0.15, 4, z * 0.15) * clamp(d / 30); y += 2.2 * Math.abs(jfbm(x * 0.08 + 3, 1, z * 0.08)) * Math.exp(-d / 60) * 3; p.setY(i, y - 6); }
  g.computeVertexNormals(); colorize(g, (q, n) => { const snow = clamp((q.y - 26 + 6 * vnoise(q.x * 0.2, 0, q.z * 0.2)) / 4) * clamp(n.y * 1.6 - 0.2); const rock = mixc(hex('#4a3e36'), hex('#6a5a4c'), vnoise(q.x * .4, q.y * .4, q.z * .4) * .5 + .5); return mixc(rock, hex('#f4f6fa'), snow); });
  PEAK.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }))); }
const PSUN = new THREE.DirectionalLight('#ffd2a0', 3.0); PSUN.position.set(80, 30, -80); PEAK.add(PSUN); PEAK.add(new THREE.HemisphereLight('#9ab4dc', '#3a2c22', 0.9));
const CLOUDSEA = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform float uT; varying vec3 vW; void main(){ float n = fbm(vec3(vW.xz*0.012 + vec2(uT*0.01,0.), uT*0.02)); float n2 = fbm(vec3(vW.xz*0.05, 2.)); float a = smoothstep(-0.25, 0.25, n + n2*0.3); vec3 c = mix(vec3(0.95,0.78,0.66), vec3(1.0,0.95,0.9), n2*0.5+0.5); gl_FragColor = vec4(c, a*0.97); }` }));
CLOUDSEA.rotation.x = -Math.PI / 2; CLOUDSEA.position.y = 5; PEAK.add(CLOUDSEA);
const CANOPY = new THREE.Group(); scene.add(CANOPY); CANOPY.position.set(0, 0, -400);
const CAN_MAT = new THREE.ShaderMaterial({ uniforms: { uLoss: { value: 0 }, uT: { value: 0 } }, lights: false,
  vertexShader: NOISE + `uniform float uLoss; varying float vH; varying float vBare; varying vec3 vW; void main(){ vec3 p = position; float h = fbm(vec3(p.xz*0.35, 0.)); float bump = pow(abs(snoise(vec3(p.xz*1.7, 1.))), 0.6);
    float loss = fbm(vec3(p.xz*0.06, 5.))*0.5 + 0.5 + 0.08*snoise(vec3(p.xz*0.5,3.)); vBare = smoothstep(uLoss, uLoss - 0.04, 1.0 - loss); p.y += (1.0 - vBare)*(1.2*h + 0.9*bump) - vBare*0.6; vH = bump; vW = p; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
  fragmentShader: NOISE + `varying float vH; varying float vBare; varying vec3 vW; void main(){ vec3 g = mix(vec3(0.07,0.18,0.06), vec3(0.25,0.42,0.13), vH); g *= 0.75 + 0.5*smoothstep(-0.5,0.8,snoise(vec3(vW.xz*0.9,7.)));
    vec3 bare = mix(vec3(0.55,0.42,0.28), vec3(0.62,0.6,0.32), smoothstep(-0.3,0.4,snoise(vec3(vW.xz*0.2,9.)))); vec3 c = mix(g, bare, vBare); float fog = smoothstep(30.,110.,length(vW.xz)); c = mix(c, vec3(0.78,0.84,0.82), fog); gl_FragColor = vec4(pow(c, vec3(1.0)), 1.); }` });
{ const g = new THREE.PlaneGeometry(260, 260, 360, 360); g.rotateX(-Math.PI / 2); CANOPY.add(new THREE.Mesh(g, CAN_MAT)); const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 16, 8), new THREE.MeshBasicMaterial({ color: '#c8d6d2', side: THREE.BackSide, fog: false })); CANOPY.add(sky); }
const CMIST = []; { const R = mulberry(3); for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), MIST_MAT); m.rotation.x = -Math.PI / 2; m.position.set((R() - .5) * 60, 4 + R() * 3, (R() - .5) * 60); CANOPY.add(m); CMIST.push(m); } }
