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

// ---------------- the fish: real scales (pro/tetra.js), adapted to this film's helpers ----------------
const L = 4, zAt = (s, y) => flank(s, y).z; setEnv([.012,.05,.04],[.07,.30,.25],[1.35,2.3,1.9],[2.5,2.8,2.5]);
function makeFish(seed = 1, lod = 1) { const f = proFish(lod, seed * 1.7); f.U.uGlow = { value: 1 }; f.seed = seed; return f; }
function swim(f, t, rate = 9) { f.U.uPh.value = rate * t + f.seed * 1.7; G.uT.value = t; }
const HERO = makeFish(1, 0); scene.add(HERO.g);
const SCHOOL = []; { const R = mulberry(12); for (let i = 0; i < 13; i++) { const f = makeFish(i + 2); f.g.scale.setScalar(.82 + R() * .25); f.off = V3((R() - .5) * 17, (R() - .5) * 7.5, -1 - R() * 9); f.sp = .85 + R() * .3; f.yaw = (R() - .5) * .25; scene.add(f.g); SCHOOL.push(f); } }
// the hook title hangs in the water, behind the fish
const SIGN = (() => { const c = document.createElement('canvas'); c.width = 1080; c.height = 860; const x = c.getContext('2d'); x.textAlign = 'center'; x.fillStyle = '#fff'; x.font = '900 330px Mont'; x.fillText('LÁSER', 540, 380, 1040); x.font = '900 285px Mont'; x.fillText('DE PEZ', 540, 700, 1040); const t = new THREE.CanvasTexture(c); t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1080 / 860, 1), new THREE.ShaderMaterial({ transparent: true, fog: false, uniforms: { t: { value: t }, a: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 u; uniform sampler2D t; uniform float a; void main(){ float k=smoothstep(.35,.65,texture2D(t,u).a); if(k*a<.3) discard; gl_FragColor=vec4(mix(vec3(2.4),vec3(.16,3.,.42),step(.50,u.y)),k*a); }' })); m.visible = false; scene.add(m); return m; })();
function sign(a, t) { SIGN.visible = a > .01; if (a <= .01) return; const f = V3(0, 0, -1).applyQuaternion(cam.quaternion), D = cam.position.distanceTo(tgt) + 2.6, h = 2 * Math.tan(cam.fov * Math.PI / 360) * D, w = h * W / H * .93; SIGN.quaternion.copy(cam.quaternion); SIGN.position.copy(cam.position).addScaledVector(f, D).add(V3(0, h * .262, 0)); SIGN.scale.set(w / (1080 / 860), w / (1080 / 860), 1); SIGN.material.uniforms.a.value = a; HERO.U.uGreen.value = .6 * a * (.9 + .1 * Math.sin(t * 7)); }
