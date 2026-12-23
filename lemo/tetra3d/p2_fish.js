// ================= «Láser de pez» — neon tetra, iridophores, laser bench =================
SKY.visible = false; BAND.visible = false;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const WS = i => WORDS[Math.min(i, WORDS.length - 1)].s;
const T = { b: WS(9), b2: WS(16), cm: WS(24), c: WS(27), c0: WS(32), d: WS(37), dPila: WS(42), hair: WS(49), e: WS(57), eBack: WS(63), f: WS(68), f2: WS(73), g: WS(78), gDye: WS(89), h: WS(95), i: WS(102), up: WS(107), beam: WS(110), j: WS(115), k: WS(126), k3: WS(130), l: WS(142), l2: WS(149), q: WS(157), s: WS(164), end: DUR };
window.EV = T;
const STATE = {};
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38, roll = 0) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(Math.sin(roll), Math.cos(roll), 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// ---- lights shared by every world
const SUNL = new THREE.DirectionalLight('#fff4de', 2.6); SUNL.position.set(3, 12, 9); scene.add(SUNL);
const HEMI = new THREE.HemisphereLight('#bfeee6', '#3b3a22', 1.2); scene.add(HEMI);
const RIM = new THREE.DirectionalLight('#8fd8ff', 1.2); RIM.position.set(-8, 5, -8); scene.add(RIM);

// ---------------- the fish: L = 4 units = 4 cm ----------------
const L = 4;
const PS = [0, .01, .03, .06, .12, .2, .3, .4, .5, .6, .7, .78, .84];
const PT = [.002, .016, .032, .052, .083, .109, .124, .123, .110, .088, .063, .052, .054];
const PB = [.002, .013, .026, .042, .070, .098, .120, .127, .114, .080, .052, .043, .046];
const PW = [.002, .012, .022, .033, .046, .055, .059, .057, .049, .037, .024, .014, .006];
function crv(A, s) { s = clamp(s, 0, .84); let i = 0; while (i < PS.length - 2 && s > PS[i + 1]) i++; const h = PS[i + 1] - PS[i], u = (s - PS[i]) / h;
  const m = k => k <= 0 ? (A[1] - A[0]) / (PS[1] - PS[0]) : k >= PS.length - 1 ? 0 : (A[k + 1] - A[k - 1]) / (PS[k + 1] - PS[k - 1]); const u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * A[i] + (u3 - 2 * u2 + u) * h * m(i) + (-2 * u3 + 3 * u2) * A[i + 1] + (u3 - u2) * h * m(i + 1); }
const X = s => L * (0.42 - s);
// half width of the flank at (s, y): ellipse in each half
function zAt(s, yy) { const h = yy > 0 ? crv(PT, s) : crv(PB, s); return crv(PW, s) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(yy) / h, 2.2)), 1 / 2.2) * L; }
const BODYGEO = (() => { const NX = 170, NT = 72, pos = [], idx = [];
  for (let i = 0; i <= NX; i++) { const s = .84 * Math.pow(i / NX, 1.25); const t = crv(PT, s), b = crv(PB, s), w = crv(PW, s);
    for (let j = 0; j <= NT; j++) { const a = j / NT * TAU, sy = Math.sin(a), cz = Math.cos(a), e = 2 / 2.2; const y = Math.sign(sy) * Math.pow(Math.abs(sy), e) * (sy > 0 ? t : b), z = Math.sign(cz) * Math.pow(Math.abs(cz), e) * w; pos.push(X(s), y * L, z * L); } }
  for (let i = 0; i < NX; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j, b = a + NT + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g; })();
const BEND = `float sb = clamp((1.68 - position.x) / 4.0, 0.0, 1.4); transformed.z += uAmp*(0.08 + sb*sb*1.15)*sin(4.6*sb - uPh);`;
function bendMat(M, U, frag) { M.onBeforeCompile = sh => { Object.assign(sh.uniforms, U);
    sh.vertexShader = 'uniform float uPh, uAmp; varying vec3 vL;\n' + sh.vertexShader.replace('#include <begin_vertex>', `vec3 transformed = vec3(position); vL = position; ${BEND}`);
    if (frag) { sh.fragmentShader = 'varying vec3 vL; uniform float uPig, uGlow, uT;\n' + NOISE + sh.fragmentShader.replace('#include <color_fragment>', frag.color).replace('#include <roughnessmap_fragment>', frag.rough).replace('#include <emissivemap_fragment>', frag.em); } };
  M.customProgramCacheKey = () => frag ? 'skin' : 'bend'; return M; }
const SKIN = {
  color: `
    float s = 0.42 - vL.x/4.0, y = vL.y/4.0;
    float yc = 0.020 + 0.026*sin(clamp((s-0.02)/0.70,0.,1.)*2.2);             // centre line of the stripe
    float th = 0.0165*smoothstep(0.005,0.07,s)*smoothstep(0.745,0.64,s) + 0.001;
    float st = smoothstep(th+0.0035, th-0.0035, abs(y-yc));
    st *= smoothstep(0.77,0.70,s);
    float redF = smoothstep(0.36,0.47,s + y*0.7) * smoothstep(yc-th+0.001, yc-th-0.006, y) ;
    float redTop = smoothstep(0.70,0.77,s); redF = max(redF, redTop*smoothstep(0.05,0.03,abs(y)));
    vec3 back = vec3(0.075,0.085,0.04), silver = vec3(0.55,0.62,0.62), belly = vec3(0.86,0.88,0.86);
    vec3 base = mix(silver, belly, smoothstep(0.0,-0.09,y)); base = mix(base, back, smoothstep(yc+0.004, yc+0.03, y));
    // scales: a fine diamond lattice
    vec2 q = vec2(s*62.0, y*62.0*1.15); float sc = abs(sin(3.14159*(q.x+q.y)))*abs(sin(3.14159*(q.x-q.y)));
    float body = smoothstep(0.17,0.22,s); base *= mix(1.0, 0.86 + 0.18*sqrt(sc), body); base *= 1.0 + 0.10*snoise(vec3(s*26.,y*70.,4.));
    float gill = smoothstep(0.012,0.0,abs(length(vec2(s-0.105,(y+0.004)*0.95))-0.082))*smoothstep(0.12,0.15,s)*smoothstep(0.075,0.05,abs(y)); base *= 1.0-0.42*gill;
    base += 0.05*snoise(vec3(s*40.,y*60.,1.));
    vec3 red = vec3(0.78,0.015,0.012)*(0.82+0.26*sqrt(sc));
    base = mix(base, red, clamp(redF,0.,1.)*0.94*smoothstep(0.845,0.80,s)); base = mix(base, vec3(0.30,0.36,0.33), smoothstep(0.80,0.84,s));
    vec3 grey = vec3(0.30,0.32,0.33);
    vec3 VN = normalize(vViewPosition); float ndv = clamp(dot(normalize(vNormal), VN), 0., 1.);
    vec3 irid = mix(vec3(0.0,0.80,0.80), vec3(0.0,0.20,1.0), smoothstep(0.35,0.98,ndv + 0.13*snoise(vec3(s*9.,y*30.,2.))));
    float cell = 0.78 + 0.22*sqrt(sc) + 0.25*pow(max(0.,snoise(vec3(s*150.,y*150.,uT*0.35))),3.);
    base = mix(base, mix(grey, irid*0.16, uPig), st);
    diffuseColor.rgb = base; float ST = st; vec3 IR = irid*cell; float SCL = sc;`,
  rough: `float roughnessFactor = mix(0.36, 0.22, ST);`,
  em: `totalEmissiveRadiance += IR*ST*uPig*uGlow; totalEmissiveRadiance += red*redF*0.16*smoothstep(0.845,0.80,s);` };
function finGeo(pts) { const sh = new THREE.Shape(); pts.forEach(([s, y], i) => { i ? sh.lineTo(X(s), y * L) : sh.moveTo(X(s), y * L); }); return new THREE.ShapeGeometry(sh, 24); }
function finSmooth(pts) { const sh = new THREE.Shape(); sh.moveTo(X(pts[0][0]), pts[0][1] * L); sh.splineThru(pts.slice(1).map(([s, y]) => new THREE.Vector2(X(s), y * L))); return new THREE.ShapeGeometry(sh, 24); }
const RAYTEX = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const x = c.getContext('2d'); x.fillStyle = 'rgb(150,150,150)'; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgb(215,215,215)'; x.lineWidth = 3; for (let i = 0; i < 17; i++) { x.beginPath(); x.moveTo(0, i * 16); x.lineTo(256, i * 16 ); x.stroke(); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1.5, 1.5); return t; })();
function makeFish(seed = 1) {
  const U = { uPh: { value: 0 }, uAmp: { value: 0.13 }, uPig: { value: 1 }, uGlow: { value: 0.75 }, uT: { value: 0 } };
  const g = new THREE.Group(); g.add(new THREE.Mesh(BODYGEO, bendMat(new THREE.MeshStandardMaterial({ metalness: 0.12 }), U, SKIN)));
  const fin = bendMat(new THREE.MeshStandardMaterial({ color: '#cfe3df', roughness: 0.4, side: THREE.DoubleSide, transparent: true, opacity: 0.62, alphaMap: RAYTEX, depthWrite: false }), U);
  const add = m => { g.add(m); return m; };
  add(new THREE.Mesh(finSmooth([[.37, .118], [.385, .205], [.415, .225], [.45, .185], [.475, .112]]), fin));                 // dorsal
  add(new THREE.Mesh(finSmooth([[.675, .062], [.70, .088], [.72, .085], [.712, .058]]), fin));                             // adipose
  add(new THREE.Mesh(finSmooth([[.52, -.105], [.545, -.185], [.58, -.165], [.65, -.095], [.715, -.047]]), fin));            // anal
  add(new THREE.Mesh(finSmooth([[.822, .046], [.86, .082], [.92, .132], [.985, .152], [.968, .10], [.93, .04], [.912, .003], [.93, -.034], [.968, -.094], [.985, -.144], [.92, -.122], [.86, -.074], [.822, -.04]]), fin)); // tail
  for (const sg of [-1, 1]) {
    const pel = add(new THREE.Mesh(finSmooth([[.35, 0], [.37, -.05], [.41, -.078], [.425, -.05], [.40, -.004]]).rotateX(-sg * 0.35).translate(0, -.108 * L, sg * .024 * L), fin));
    const pg = finSmooth([[.205, .006], [.235, .012], [.285, -.004], [.30, -.03], [.27, -.036], [.225, -.022], [.205, -.008]]).translate(-X(.205), 0, 0).rotateY(sg * 0.45).translate(X(.205), -.05 * L, sg * (zAt(.205, -.05) + .012)); add(new THREE.Mesh(pg, fin));
    const es = .083, ey = .012, er = .0335 * L, ez = zAt(es, ey);                                                         // big eye, sitting on the skin
    const c = [X(es), ey * L, sg * (ez - er * 0.12)]; const y = sg * 0.22;
    const E = (geo, mat) => add(new THREE.Mesh(geo.rotateY(y).translate(...c), bendMat(mat, U)));
    E(new THREE.SphereGeometry(er, 40, 28).scale(1, 1, .42), new THREE.MeshStandardMaterial({ color: '#b9cfd2', roughness: .22, metalness: .55, emissive: '#0c3a4a', emissiveIntensity: .6 }));
    E(new THREE.TorusGeometry(er * .78, er * .17, 12, 40, Math.PI * .9).rotateZ(.15).translate(0, 0, sg * er * .27), new THREE.MeshStandardMaterial({ color: '#00a8d8', emissive: '#00a5e0', emissiveIntensity: .8, roughness: .25 }));
    E(new THREE.SphereGeometry(er * .56, 32, 22).scale(1, 1, .42).translate(0, 0, sg * er * .27), new THREE.MeshStandardMaterial({ color: '#030405', roughness: .06, metalness: .1 }));
    E(new THREE.SphereGeometry(er * .13, 14, 10).translate(er * .2, er * .24, sg * er * .47), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  }
  add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([-1, -.6, 0, .6, 1].map(k => { const s = .004 + .032 * k * k; return V3(X(s) + .02 * (1 - k * k), (-.004 - .010 * k * k) * L, k * (zAt(s, -.010) + .004)); })), 24, .012, 8), bendMat(new THREE.MeshStandardMaterial({ color: '#4a4038', roughness: .7 }), U)));
  return { g, U, seed };
}
function swim(f, t, rate = 9) { f.U.uPh.value = rate * t + f.seed * 1.7; f.U.uT.value = t; }
const HERO = makeFish(1); scene.add(HERO.g);
const SCHOOL = []; { const R = mulberry(12); for (let i = 0; i < 13; i++) { const f = makeFish(i + 2); f.g.scale.setScalar(.82 + R() * .25); f.off = V3((R() - .5) * 17, (R() - .5) * 7.5, -1 - R() * 9); f.sp = .85 + R() * .3; f.yaw = (R() - .5) * .25; scene.add(f.g); SCHOOL.push(f); } }
