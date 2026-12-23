// ================= «Agujeros negros a la fuga» — recoil kicks of merged supermassive black holes =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
scene.remove(BAND);
function lookO(o, px, py, pz, tx, ty, tz, fov = 38, roll = 0) { const q = o.position; look(px + q.x, py + q.y, pz + q.z, tx + q.x, ty + q.y, tz + q.z, fov, roll); }
// word clock: every cue hangs on a word of the voice, so a new take re-times the whole film
const WS = i => WORDS[Math.min(i, WORDS.length - 1)].s, WE = i => WORDS[Math.min(i, WORDS.length - 1)].e;
const T = { a: 0, b: WS(14), c: WS(22), cWave: WS(27), cMerge: WS(36), cKick: WS(39), d: WS(43), dPend: WS(48), e: WS(64), f: WS(76), fQ: WS(85), fRed: WS(93), g: WS(101), gBars: WS(111), gX3: WS(121), h: WS(125), hHalf: WS(131), i: WS(144), j: WS(156), end: DUR };
window.T = T;

// ---------------- a black hole: horizon, accretion disc with Doppler beaming, lensed back-disc halo, photon ring ----------------
function discMat() {
  return new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uI: { value: 1 }, uRed: { value: 0 }, uRin: { value: 1.7 }, uRout: { value: 6.0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vL; varying vec3 vW; varying vec3 vC; varying vec3 vAx; void main(){ vL = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vC = (modelMatrix*vec4(0.,0.,0.,1.)).xyz; vAx = normalize((modelMatrix*vec4(0.,0.,1.,0.)).xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `uniform float uT, uI, uRed, uRin, uRout; varying vec3 vL; varying vec3 vW; varying vec3 vC; varying vec3 vAx;
      void main(){ float r = length(vL.xy); float a = atan(vL.y, vL.x);
        float x = (r - uRin)/(uRout - uRin); if (x < 0.0 || x > 1.0) discard;
        float om = 1.6/pow(r, 1.5);                                       // Kepler-ish: inner gas laps faster
        float sw = a + uT*om*6.0;
        float n = fbm(vec3(cos(sw)*r*0.9, sin(sw)*r*0.9, r*1.7)); float st = 0.55 + 0.45*sin(r*9.0 + n*4.0);
        float b = (0.55 + 0.6*n)*st; b *= smoothstep(0.0, 0.06, x)*pow(1.0 - x, 1.6)*(1.0/(0.35 + 2.2*x));
        vec3 hot = vec3(1.6, 1.35, 1.05), warm = vec3(1.5, 0.62, 0.18), cool = vec3(0.6, 0.12, 0.03);
        vec3 col = mix(hot, warm, smoothstep(0.0, 0.35, x)); col = mix(col, cool, smoothstep(0.35, 1.0, x));
        // Doppler beaming: the side that rushes towards us is brighter and bluer
        vec3 rad = normalize(vW - vC + vec3(1e-5)); vec3 ax = vAx;
        vec3 vel = normalize(cross(ax, rad)); float d = dot(vel, normalize(cameraPosition - vW)); float beam = pow(1.0 + 0.55*d, 3.0);
        col *= mix(vec3(1.0), vec3(0.85, 0.95, 1.2), clamp(d, 0.0, 1.0)*0.5);
        col = mix(col, col*vec3(1.25, 0.45, 0.22), uRed);
        gl_FragColor = vec4(col*b*beam*uI, 1.0); }` });
}
function haloMat() {
  return new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uI: { value: 1 }, uRed: { value: 0 }, uTilt: { value: 0.25 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv = (uv*2.-1.)*3.2; vec4 mv = modelViewMatrix*vec4(0.,0.,0.,1.); vec3 s = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), 1.); mv.xy += position.xy*s.xy; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: NOISE + `uniform float uT, uI, uRed, uTilt; varying vec2 vUv;
      void main(){ vec2 p = vUv; float r = length(p); float a = atan(p.y, p.x);
        float ring = exp(-pow((r - 1.12)*22.0, 2.0))*1.4;                               // photon ring
        float img = smoothstep(1.2, 1.4, r)*smoothstep(2.9, 1.7, r);                      // lensed image of the far side of the disc
        float n = fbm(vec3(cos(a + uT*0.8)*2.5, sin(a + uT*0.8)*2.5, r*3.0));
        float top = mix(0.25, 1.0, smoothstep(-0.4, 0.8, p.y/r));                       // wide arc over the top, thin under
        float side = 1.0 + 0.6*(-p.x/r);                                                   // approaching side brighter (matches the disc)
        float lane = 1.0 - 0.85*exp(-pow(p.y*(3.0 + 6.0*uTilt), 2.0))*step(1.3, r);       // the disc itself covers the middle band
        vec3 col = mix(vec3(1.55, 1.05, 0.6), vec3(1.4, 0.45, 0.15), smoothstep(1.3, 2.6, r));
        col = mix(col, col*vec3(1.25, 0.45, 0.22), uRed);
        float b = ring + img*(0.35 + 0.45*n)*top*side*lane*0.9;
        float glow = exp(-max(r - 1.0, 0.0)*1.4)*0.12;
        gl_FragColor = vec4((col*b + vec3(1.0, 0.6, 0.3)*glow)*uI, 1.0); }` });
}
function makeBH() {
  const g = new THREE.Group();
  const hor = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), new THREE.MeshBasicMaterial({ color: '#000000' })); hor.renderOrder = 1; g.add(hor);
  const disc = new THREE.Mesh(new THREE.RingGeometry(1.7, 6.0, 160, 8), discMat()); disc.rotation.x = -Math.PI / 2; disc.renderOrder = 2; g.add(disc);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), haloMat()); halo.scale.set(3.2, 3.2, 1); halo.renderOrder = 0; g.add(halo);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(0.9, 0.5, 0.22))); glow.scale.set(16, 16, 1); glow.material.uniforms.uR.value = 0.05; glow.material.uniforms.uI.value = 0.35; glow.renderOrder = 3; g.add(glow);
  g.userData = { hor, disc, halo, glow };
  g.setT = (t, I = 1, red = 0) => { disc.material.uniforms.uT.value = t; disc.material.uniforms.uI.value = I; disc.material.uniforms.uRed.value = red; halo.material.uniforms.uT.value = t; halo.material.uniforms.uI.value = I; halo.material.uniforms.uRed.value = red;
    glow.material.uniforms.uI.value = 0.13 * I; glow.material.uniforms.uCol.value.setRGB(lerp(0.9, 0.9, red), lerp(0.5, 0.22, red), lerp(0.22, 0.08, red)); };
  return g;
}
// trail of sprites behind a moving object (positions filled per frame)
function makeTrail(n, col) { const o = pointCloud(n, i => ({ p: [0, 0, 0], c: col.map(v => v * Math.pow(1 - i / n, 1.5) * (i < 4 ? 0 : 0.35)), s: 1.0 * (1 - i / n) + 0.3 }), 0.9, 1); o.renderOrder = 4; return o; }
function setTrail(tr, fn, t, dt) { const a = tr.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const p = fn(t - i * dt); a.setXYZ(i, p.x, p.y, p.z); } a.needsUpdate = true; }

// ---------------- SET 1 · the runaway (hook, speed, loop) ----------------
const RUN = new THREE.Group(); scene.add(RUN);
const BH1 = makeBH(); RUN.add(BH1);
const TR1 = makeTrail(90, [1.2, 0.7, 0.4]); RUN.add(TR1);
// near stars that whip past (parallax = speed)
const NEAR = (() => { const R = mulberry(11); return pointCloud(5000, () => { const x = (R() - .5) * 900, y = (R() - .5) * 260, z = -40 - R() * 260; const k = R(); const c = k < .3 ? [0.75, 0.85, 1.3] : [1.3, 1.05, 0.8]; const b = Math.pow(R(), 3) * 1.4 + 0.15; return { p: [x, y, z], c: c.map(v => v * b), s: 0.6 + R() * 1.2 }; }, 1.1); })();
RUN.add(NEAR);
// a far galaxy behind the chase (soft spiral of sprites) so it reads "out of its galaxy"
function makeGalaxy(n, seed, R0 = 150, arms = 2, warm = 1) {
  const g = new THREE.Group(); const R = mulberry(seed);
  const pts = pointCloud(n, i => { const bulge = R() < 0.28; let x, y, z;
    if (bulge) { x = gauss(R) * R0 * 0.16; y = gauss(R) * R0 * 0.09; z = gauss(R) * R0 * 0.16; }
    else { const r = R0 * (0.12 + Math.pow(R(), 0.75) * 0.9); const arm = Math.floor(R() * arms); const a = arm * TAU / arms + Math.log(r / (R0 * 0.1)) * 2.4 + gauss(R) * 0.32; x = Math.cos(a) * r; z = Math.sin(a) * r; y = gauss(R) * R0 * 0.018; }
    const rr = Math.hypot(x, z) / R0; const k = R(); const c = bulge || rr < 0.2 ? [1.35, 0.95, 0.6] : (k < .45 ? [0.7, 0.85, 1.4] : k < .8 ? [1.2, 1.1, 1.0] : [1.35, 0.7, 0.5]);
    const b = (Math.pow(R(), 4) * 1.4 + 0.05) * (bulge ? 0.9 : 0.6) * warm; return { p: [x, y, z], c: c.map(v => v * b), s: 0.6 + Math.pow(R(), 3) * 2 }; }, R0 * 0.0045);
  pts.material.uniforms.uMax.value = 9; g.add(pts); const core = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(0.9, 0.6, 0.35))); core.scale.set(R0 * 0.55, R0 * 0.55, 1); core.material.uniforms.uR.value = 0.05; core.material.uniforms.uI.value = 0.35; g.add(core);
  g.userData = { pts, core }; return g; }
const FARGAL = makeGalaxy(60000, 21, 150, 2); FARGAL.position.set(120, -40, -700); FARGAL.rotation.set(0.5, 0.3, 0.25); RUN.add(FARGAL);
// hook path: the hole rips across the frame right → left, the camera chasing a beat behind
const runPos = s => V3(40 - 34 * s, 2 * Math.sin(s * 0.8), -10 - 6 * s);

// ---------------- SET 2 · the merger on a sheet of space-time ----------------
const MER = new THREE.Group(); MER.position.set(0, 0, 3000); scene.add(MER);
const BHA = makeBH(), BHB = makeBH(); MER.add(BHA, BHB);
const BHR = makeBH(); MER.add(BHR); const TRR = makeTrail(140, [1.1, 0.7, 0.45]); MER.add(TRR);
const GRID = (() => { const N = 71, S = 240, SEG = 320; const pos = [];
  for (let i = 0; i < N; i++) { const c = -S / 2 + i * S / (N - 1); for (let k = 0; k < SEG; k++) { const a = -S / 2 + k * S / SEG, b = -S / 2 + (k + 1) * S / SEG; pos.push(a, 0, c, b, 0, c, c, 0, a, c, 0, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const m = new THREE.ShaderMaterial({ uniforms: { uA: { value: V3(0, 0, 0) }, uB: { value: V3(0, 0, 0) }, uMA: { value: 1 }, uMB: { value: 1 }, uOrb: { value: 0 }, uWave: { value: 0 }, uPh: { value: 0 }, uAsym: { value: 0 }, uKdir: { value: 0 }, uBurstR: { value: -100 }, uBurstA: { value: 0 }, uOp: { value: 1 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform vec3 uA, uB; uniform float uMA, uMB, uOrb, uWave, uPh, uAsym, uKdir, uBurstR, uBurstA; varying float vH; varying float vF;
      void main(){ vec3 p = position; vec2 q = p.xz; float ra = length(q - uA.xz), rb = length(q - uB.xz);
        float well = -14.0*(uMA/sqrt(ra*ra + 18.0) + uMB/sqrt(rb*rb + 18.0));
        float r = length(q); float ph = atan(q.y, q.x);
        float asym = 1.0 + uAsym*cos(ph - uKdir);
        float env = smoothstep(4.0, 14.0, r)*exp(-r*0.006);
        float wv = uWave*env*sin(0.16*r - uPh + 2.0*(ph - uOrb))*asym;
        float bs = uBurstA*exp(-pow((r - uBurstR)/7.0, 2.0))*asym*smoothstep(3.0, 12.0, r);
        p.y = well + wv*2.6 + bs*3.2; vH = wv + bs; vF = 1.0 - smoothstep(70.0, 120.0, r);
        gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
    fragmentShader: `uniform float uOp; varying float vH; varying float vF; void main(){ vec3 base = vec3(0.10, 0.32, 0.55); vec3 crest = vec3(0.55, 1.1, 1.5); float k = clamp(vH*0.9, 0.0, 1.5);
      gl_FragColor = vec4((base + crest*k)*vF*uOp, 1.0); }` });
  const o = new THREE.LineSegments(g, m); o.frustumCulled = false; return o; })();
MER.add(GRID);
const FLASH = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(1.6, 1.4, 1.2))); FLASH.scale.set(16, 16, 1); FLASH.material.uniforms.uR.value = 0.02; FLASH.renderOrder = 5; MER.add(FLASH);

// ---------------- SET 3 · the host galaxy, edge-on-ish, with a dusty core; the hole swings through it ----------------
const HOST = new THREE.Group(); HOST.position.set(0, 0, -3000); scene.add(HOST);
const HG = makeGalaxy(150000, 33, 160, 2); HOST.add(HG);
const dustMat2 = (seed) => new THREE.ShaderMaterial({ uniforms: { uSeed: { value: seed }, uOp: { value: 0.9 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uSeed, uOp; varying vec2 vUv; void main(){ vec2 c = vUv - 0.5; float r = length(c)*2.0; float a = atan(c.y, c.x);
    float n = fbm(vec3(c*7.0, uSeed)); float spiral = 0.5 + 0.5*sin(2.0*a - log(r + 0.05)*5.0 + n*2.0);
    float d = smoothstep(1.0, 0.25, r)*(0.35 + 0.65*spiral)*smoothstep(-0.1, 0.5, n + 0.35);
    d += 0.9*exp(-r*r*14.0)*(0.6 + 0.4*n);                     // the dense dusty heart
    gl_FragColor = vec4(0.03, 0.012, 0.006, clamp(d, 0.0, 1.0)*uOp); }` });
const HDUST = []; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), dustMat2(i * 4.1 + 2)); m.rotation.x = -Math.PI / 2; m.position.y = (i - 1) * 1.6; m.renderOrder = 2; HOST.add(m); HDUST.push(m); }
const QSO = new THREE.Group(); HOST.add(QSO);
const QGLOW = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(1.2, 1.1, 1.3))); QGLOW.scale.set(26, 26, 1); QGLOW.material.uniforms.uR.value = 0.04; QGLOW.renderOrder = 6; QSO.add(QGLOW);
const QBH = makeBH(); QBH.scale.setScalar(1.4); QSO.add(QBH);
const TRQ = makeTrail(220, [1.0, 0.8, 0.6]); HOST.add(TRQ);
const PEND_A = 62, PEND_W = 1.25;                           // swing amplitude (units) and angular speed (rad/s)
const pendX = s => PEND_A * Math.sin(PEND_W * s);

// ---------------- SET 4 · the data: 100,000 quasars, speed vs. redness; two bars ----------------
const DATA = new THREE.Group(); DATA.position.set(3000, 0, 0); scene.add(DATA);
const NQ = 100000;
const SCAT = (() => { const R = mulberry(77); return pointCloud(NQ, () => {
  const v = Math.pow(R(), 1.8);                               // speed 0..1 (most quasars slow)
  const red = clamp(0.35 + 0.16 * gauss(R) + 0.16 * v + (R() < 0.06 + 0.14 * v ? 0.35 + 0.2 * R() : 0), 0, 1);   // weak trend + more heavily obscured among the fast
  const x = -22 + v * 44, y = -18 + red * 36, z = (R() - .5) * 4;
  const c = [lerp(0.55, 1.45, red), lerp(0.75, 0.45, red), lerp(1.45, 0.2, red)]; const b = 0.35 + R() * 0.5; return { p: [x, y, z], c: c.map(q => q * b), s: 0.7 + R() * 0.8 }; }, 0.2, 1); })();
SCAT.material.uniforms.uMax.value = 5; DATA.add(SCAT);
const axisMat = new THREE.LineBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.8 });
DATA.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(-24, -20, 0), V3(25, -20, 0)]), axisMat));
DATA.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(-24, -20, 0), V3(-24, 21, 0)]), axisMat));
// trend: share of heavily obscured quasars rises with speed (6 % → 20 %)
const TREND = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(-22, -1, 3), V3(-6, 3, 3), V3(10, 8, 3), V3(22, 12, 3)]), 80, 0.35, 8), new THREE.MeshBasicMaterial({ color: '#ffb15c', transparent: true, opacity: 1 })); DATA.add(TREND);
const BARS = new THREE.Group(); DATA.add(BARS); BARS.position.set(0, -78, 0);
const barMat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.1, emissive: c, emissiveIntensity: 0.35 });
const BAR1 = new THREE.Mesh(new THREE.BoxGeometry(13, 1, 8), barMat('#7fb8ff')); BAR1.geometry.translate(0, 0.5, 0); BAR1.position.x = -10; BARS.add(BAR1);
const BAR2 = new THREE.Mesh(new THREE.BoxGeometry(13, 1, 8), barMat('#ff6a3a')); BAR2.geometry.translate(0, 0.5, 0); BAR2.position.x = 10; BARS.add(BAR2);
const dataLight = new THREE.DirectionalLight('#ffffff', 0); dataLight.position.set(3020, 40, 60); dataLight.target.position.set(3000, 0, 0); scene.add(dataLight, dataLight.target);

// ---------------- SET 5 · 100 quasars, about half with a recent merger; the Milky Way ----------------
const GRIDQ = new THREE.Group(); GRIDQ.position.set(-3000, 0, 0); scene.add(GRIDQ);
const QS = []; { const R = mulberry(5); for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(0.9, 0.85, 1.1))); m.scale.set(2.6, 2.6, 1); m.material.uniforms.uR.value = 0.12; m.position.set((i - 4.5) * 7, (j - 4.5) * 7, (R() - .5) * 4); m.userData = { half: R() < 0.5, d: R() }; GRIDQ.add(m); QS.push(m); } }
const MW = makeGalaxy(140000, 57, 160, 4, 0.75); MW.userData.core.material.uniforms.uI.value = 0.12; MW.position.set(0, -3000, 0); scene.add(MW);
const SGR = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(1.3, 1.0, 0.7))); SGR.scale.set(7, 7, 1); SGR.material.uniforms.uR.value = 0.1; MW.add(SGR);

const ALL = [RUN, MER, HOST, DATA, GRIDQ, MW];
function only(...list) { ALL.forEach(o => o.visible = list.includes(o)); }
const STATE = {};
const amb = new THREE.AmbientLight('#8090b0', 0.3); scene.add(amb);
const KEY = new THREE.DirectionalLight('#fff4e6', 0); KEY.position.set(-6, 5, 8); scene.add(KEY);

// ---------------- the merger timeline (local time s from T.c) ----------------
function binary(t) {   // returns positions of A and B (MER local), orbital phase, separation
  const tm = T.cMerge; const left = Math.max(tm - t, 0.0001); const D = tm - T.c;
  const sep = 3.2 + 30 * Math.pow(left / D, 0.6); const ph = -9.0 * Math.pow(left, 0.62) ;
  const a = V3(Math.cos(ph) * sep * 0.5, 0, Math.sin(ph) * sep * 0.5); return { a, b: a.clone().multiplyScalar(-1), ph, sep };
}
const KDIR = Math.PI;                                          // the remnant recoils towards −x; waves stronger towards +x
const kickPos = t => { const s = Math.max(t - T.cMerge, 0); return V3(-(1 - Math.exp(-s * 3)) * 6 - s * 9, 0, 0); };

function update(t) {
  scene.environment = null; amb.intensity = 0.3; KEY.intensity = 0; dataLight.intensity = 0; bloom.strength = 0.55; bloom.threshold = 0.95; bloom.radius = 0.4; renderer.toneMappingExposure = 1.0; SKY.visible = true;
  STATE.bh = null; STATE.qso = null; STATE.kick = null; STATE.waveDir = null; STATE.bars = null; STATE.center = null; STATE.sgr = null; STATE.ab = null;
  // ---- A/B (hook + speed) and the loop (J): the runaway
  if (t < T.c || t >= T.j) {
    only(RUN); let s;
    if (t < T.c) s = t; else { s = t - T.end; }                 // loop: the end runs into s≈0 again
    const p = runPos(s); BH1.position.copy(p); BH1.rotation.set(0.32, 0, -0.18); BH1.setT(t * 1.3, 0.75);
    BH1.userData.halo.material.uniforms.uTilt.value = 0.32;
    setTrail(TR1, q => runPos(q).add(V3(0, 0, 0)), s, 0.045);
    // camera: tracks with lag, slight shake on the first beat; on the speed line it pulls back and pans with the hole
    const lag = runPos(s - 0.35); const k = ss(seg(t, T.b - 0.4, T.b + 1.2)) * (t < T.c ? 1 : 0);
    const shake = 0.35 * Math.exp(-Math.max(t < T.c ? t : 99, 0) * 2.5) * Math.sin(t * 60);
    const push = t < T.c ? 14 * Math.exp(-t * 1.6) : 14 * ss(seg(t, T.end - 1.6, T.end)); look(lag.x + 6 + 10 * k + push * 0.3, lag.y + 2.4 + shake + 4 * k, lag.z + 24 + 22 * k + push, p.x - 3 + 3 * k, p.y + 0.6, p.z, 40 - 6 * k, -0.06 + 0.04 * k);
    STATE.bh = p.clone(); return;
  }
  // ---- C: merger on space-time (T.c → T.d)
  if (t < T.d) {
    only(MER); const bn = binary(t); const merged = t >= T.cMerge;
    BHA.visible = BHB.visible = !merged; BHR.visible = merged; TRR.visible = merged;
    const lift = 3.5;
    if (!merged) { BHA.position.copy(bn.a).add(V3(0, lift, 0)); BHB.position.copy(bn.b).add(V3(0, lift, 0)); const sc = 0.75; BHA.scale.setScalar(sc); BHB.scale.setScalar(sc); BHA.rotation.set(0.15, 0, 0.1); BHB.rotation.set(-0.1, 0, -0.12); BHA.setT(t * 2, 1); BHB.setT(t * 2 + 3, 1); }
    const kp = kickPos(t); BHR.position.copy(kp).add(V3(0, lift, 0)); BHR.scale.setScalar(1.05); BHR.rotation.set(0.2, 0, 0.08); BHR.setT(t * 1.6, 1.15);
    setTrail(TRR, q => kickPos(Math.max(q, T.cMerge)).add(V3(0, lift, 0)), t, 0.02);
    const g = GRID.material.uniforms; g.uA.value.copy(merged ? kp : bn.a); g.uB.value.copy(merged ? kp : bn.b); g.uMA.value = merged ? 1.6 : 1; g.uMB.value = merged ? 0 : 1; g.uOrb.value = bn.ph;
    g.uWave.value = merged ? 0.25 * Math.exp(-(t - T.cMerge) * 0.8) : 0.12 + 0.75 * ss(seg(t, T.c, T.cMerge)); g.uPh.value = t * 3 + (merged ? 0 : 0);
    g.uAsym.value = 0.15 + 0.75 * ss(seg(t, T.cWave, T.cWave + 1.2)); g.uKdir.value = 0;   // waves pile up towards +x
    g.uBurstR.value = merged ? (t - T.cMerge) * 55 : -100; g.uBurstA.value = merged ? 1.5 * Math.exp(-(t - T.cMerge) * 0.5) : 0;
    const fl = merged ? Math.exp(-(t - T.cMerge) * 5) : 0; FLASH.material.uniforms.uI.value = fl * 0.4; FLASH.position.set(0, lift, 0);
    bloom.strength = 0.55 + 0.3 * fl;
    // camera: high three-quarter over the sheet, pushing in during the inspiral, then a whip to follow the kick
    const k = eio(seg(t, T.c, T.cMerge)); const kk = eio(seg(t, T.cMerge + 0.2, T.d));
    const shake = merged ? 0.8 * Math.exp(-(t - T.cMerge) * 4) * Math.sin(t * 50) : 0;
    const fx = merged ? kp.x * ss(seg(t, T.cMerge + 0.1, T.cMerge + 1.2)) : 0; lookO(MER, lerp(18, 6, k) + fx + 4 * kk, lerp(46, 26, k) + shake - 6 * kk, lerp(70, 44, k) - 10 * kk, fx - 6 * kk, 0, 0, 40);
    STATE.ab = merged ? null : [MER.localToWorld(BHA.position.clone()), MER.localToWorld(BHB.position.clone())];
    STATE.kick = merged ? MER.localToWorld(BHR.position.clone()) : null; STATE.waveDir = MER.localToWorld(V3(30, 0, 0));
    return;
  }
  // ---- D/E: the host galaxy; the hole swings through like a pendulum (T.d → T.f)
  if (t < T.f) {
    only(HOST); HG.userData.pts.material.uniforms.uOp.value = 1; HG.userData.core.visible = true; const s = t - T.dPend; const swinging = t >= T.dPend;
    const x = swinging ? pendX(s) : -PEND_A * ss(seg(t, T.d, T.dPend)) * 0;
    const vx = swinging ? PEND_A * PEND_W * Math.cos(PEND_W * s) : 0; const sp = Math.abs(vx) / (PEND_A * PEND_W);
    QSO.position.set(x, 0.5, 0);
    const inDust = Math.exp(-x * x / 500);                        // the dusty heart
    const red = clamp(inDust * 1.1, 0, 1);
    QGLOW.material.uniforms.uCol.value.setRGB(lerp(1.2, 1.3, red), lerp(1.1, 0.45, red), lerp(1.3, 0.15, red)); QGLOW.material.uniforms.uI.value = lerp(1.0, 0.55, red);
    QBH.setT(t * 1.5, lerp(1.1, 0.6, red), red);
    setTrail(TRQ, q => V3(swinging && q > T.dPend ? pendX(q - T.dPend) : 0, 0.5, 0), t, 0.012); TRQ.material.uniforms.uOp.value = swinging ? 1 : 0;
    // camera: from wide (whole galaxy, tilted) to close over the core where the dust is
    const k = eio(seg(t, T.d, T.e)), kk = eio(seg(t, T.e, T.f));
    if (t < T.e) { const a = 0.5 + 0.25 * k; lookO(HOST, Math.sin(a) * lerp(420, 300, k), lerp(150, 80, k), Math.cos(a) * lerp(420, 300, k), 0, -5, 0, 40); QBH.visible = false; QGLOW.scale.set(16, 16, 1); QGLOW.material.uniforms.uI.value *= 0.7; }
    else { QBH.visible = true; QGLOW.scale.set(12, 12, 1); const cx = x * 0.35; lookO(HOST, cx + 8, lerp(95, 70, kk), lerp(150, 118, kk), cx * 0.8, 0, 0, 40); }
    STATE.qso = HOST.localToWorld(QSO.position.clone()); STATE.speed = sp; STATE.red = red; STATE.center = HOST.localToWorld(V3(0, 0, 0)); return;
  }
  // ---- F: the prediction — one quasar, close: faster → redder (T.f → T.g)
  if (t < T.g) {
    only(HOST); QBH.visible = true; HG.userData.pts.material.uniforms.uOp.value = 0.5; HG.userData.core.visible = false; bloom.strength = 0.4; const s = t - T.f;
    const x = 20 * Math.sin(1.1 * s); QSO.position.set(x, 2.6, 0); const inDust = Math.exp(-x * x / 60); const red = clamp(inDust * (0.4 + 0.6 * ss(seg(t, T.fRed - 0.3, T.fRed + 0.6))), 0, 1);
    QGLOW.material.uniforms.uCol.value.setRGB(lerp(1.2, 1.3, red), lerp(1.1, 0.4, red), lerp(1.3, 0.12, red)); QGLOW.material.uniforms.uI.value = lerp(0.45, 0.3, red); QGLOW.scale.set(5, 5, 1);
    QBH.setT(t * 1.5, lerp(1.3, 0.8, red), red); setTrail(TRQ, q => V3(20 * Math.sin(1.1 * (q - T.f)), 2.6, 0), t, 0.012); TRQ.material.uniforms.uOp.value = 0.8;
    const k = eio(seg(t, T.f, T.g)); lookO(HOST, x * 0.8 + lerp(8, -5, k), lerp(17, 13, k), lerp(42, 36, k), x * 0.8, 2.5, 0, 40);
    STATE.qso = HOST.localToWorld(QSO.position.clone()); STATE.speed = Math.abs(Math.cos(1.1 * s)); STATE.red = red; return;
  }
  // ---- G: the data (T.g → T.h)
  if (t < T.h) {
    only(DATA); dataLight.intensity = 2.2; amb.intensity = 0.5; bloom.strength = 0.4;
    const nShow = ss(seg(t, T.g + 0.2, T.g + 2.6)); SCAT.geometry.setDrawRange(0, Math.floor(NQ * nShow));
    TREND.material.opacity = ss(seg(t, T.gBars - 0.6, T.gBars + 0.2)) * (1 - ss(seg(t, T.gX3 - 1.6, T.gX3 - 0.8)) * 0.6);
    const kb = eo(seg(t, T.gBars + 0.3, T.gBars + 1.3)), kb2 = eo(seg(t, T.gX3 - 1.0, T.gX3 + 0.2));
    BAR1.scale.y = Math.max(0.01, 6 * 1.35 * kb); BAR2.scale.y = Math.max(0.01, 20 * 1.35 * kb2); BARS.visible = t > T.gBars;
    SCAT.material.uniforms.uOp.value = 0.7 - 0.4 * ss(seg(t, T.gBars, T.gBars + 0.8));
    const k = eio(seg(t, T.g, T.gBars)), kk = eio(seg(t, T.gBars, T.h));
    lookO(DATA, lerp(-14, 0, k) + 6 * kk, lerp(-2, 6, k) - 60 * kk, lerp(95, 125, k) - 10 * kk, lerp(-6, 0, k), lerp(2, 5, k) - 66 * kk, 0, 40);
    STATE.bars = [DATA.localToWorld(V3(-10, -78 + BAR1.scale.y, 0)), DATA.localToWorld(V3(10, -78 + BAR2.scale.y, 0)), DATA.localToWorld(V3(0, -78, 0))]; STATE.axis = [DATA.localToWorld(V3(25, -20, 0)), DATA.localToWorld(V3(-24, 21, 0))]; return;
  }
  // ---- H: a clue, not a proof — 100 quasars, about half light up (T.h → T.i)
  if (t < T.i) {
    only(GRIDQ); const kh = ss(seg(t, T.hHalf + 0.6, T.hHalf + 2.6));
    QS.forEach(m => { const on = m.userData.half ? ss(seg(kh, m.userData.d * 0.6, m.userData.d * 0.6 + 0.4)) : 0; const tw = 0.85 + 0.15 * Math.sin(t * 3 + m.userData.d * 20);
      m.material.uniforms.uCol.value.setRGB(lerp(0.75, 1.6, on), lerp(0.75, 0.95, on), lerp(0.95, 0.35, on)); m.material.uniforms.uI.value = lerp(0.7, 1.3, on) * tw; });
    const k = eio(seg(t, T.h, T.i)); lookO(GRIDQ, lerp(-12, 10, k), lerp(-8, 6, k), lerp(150, 135, k), 0, 8, 0, 40, 0.04 * k); return;
  }
  // ---- I: the Milky Way and Sagittarius A* (T.i → T.j)
  only(MW); const k = eio(seg(t, T.i, T.j)); MW.rotation.y = 0.08 * (t - T.i);
  lookO(MW, 50, lerp(300, 220, k), lerp(230, 170, k), 0, 0, 0, 40, -0.08);
  STATE.sgr = MW.localToWorld(V3(0, 0, 0)); bloom.strength = 0.6;
}
