// ===================================================================================
// ARENA: dusty plain at golden hour (gallops, lineup, question, loop)
// ===================================================================================
const ARENA = new THREE.Group(); scene.add(ARENA);
const SUN_DIR = V3(0.62, 0.34, -0.71).normalize();
const SKY = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { uSun: { value: SUN_DIR } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `uniform vec3 uSun; varying vec3 vD; void main(){ float h = clamp(vD.y,-0.2,1.); vec3 top = vec3(0.16,0.27,0.48), hor = vec3(1.0,0.62,0.33), low = vec3(0.55,0.36,0.24);
    vec3 c = mix(hor, top, pow(clamp(h,0.,1.),0.55)); c = mix(low, c, smoothstep(-0.12,0.02,h)); float s = max(dot(normalize(vD),uSun),0.);
    c += vec3(1.0,0.7,0.35)*pow(s,8.0)*0.9 + vec3(1.0,0.85,0.6)*pow(s,300.0)*6.0; gl_FragColor = vec4(c,1.); }` }));
SKY.renderOrder = -10; ARENA.add(SKY);
// ground: displaced, sandy/dry grass, long
const GROUND_H = (x, z) => 0.18 * jfbm(x * 0.05, 0, z * 0.05, 3) + 0.04 * jfbm(x * 0.4, 1, z * 0.4, 2) + Math.max(0, (Math.abs(z) - 40) * 0.08);
const GND = (() => { const g = new THREE.PlaneGeometry(600, 300, 300, 150); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, GROUND_H(p.getX(i), p.getZ(i))); g.computeVertexNormals();
  const tex = canvasTex(1024, 1024, (x, w, h) => { x.fillStyle = '#a47a4e'; x.fillRect(0, 0, w, h); const R = mulberry(3);
    for (let i = 0; i < 26000; i++) { const v = R(); x.fillStyle = v < 0.5 ? `rgba(120,84,50,${0.25 + R() * 0.3})` : v < 0.8 ? `rgba(200,160,110,${0.2 + R() * 0.3})` : `rgba(90,70,40,${0.3})`; const s = 1 + R() * 3; x.fillRect(R() * w, R() * h, s, s); }
    for (let i = 0; i < 1600; i++) { x.strokeStyle = `rgba(${150 + R() * 60},${130 + R() * 40},${60 + R() * 30},0.55)`; x.lineWidth = 1.2; const px = R() * w, py = R() * h; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (R() - .5) * 8, py - 6 - R() * 10); x.stroke(); } });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(90, 45);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, color: '#ffffff' })); m.receiveShadow = true; return m; })();
ARENA.add(GND);
// distant hills (layered silhouettes)
for (let k = 0; k < 3; k++) { const R = mulberry(40 + k); const pts = []; const N = 160; for (let i = 0; i <= N; i++) { const a = i / N; pts.push(a); }
  const g = new THREE.BufferGeometry(); const pos = []; const r = 260 + k * 90; const hh = [26, 40, 60][k];
  for (let i = 0; i < N; i++) { const a0 = -Math.PI * 0.95 + i / N * Math.PI * 1.9, a1 = -Math.PI * 0.95 + (i + 1) / N * Math.PI * 1.9; const h0 = hh * (0.4 + 0.6 * (0.5 + 0.5 * jfbm(i * 0.08 + k * 10, 0, 0, 3))), h1 = hh * (0.4 + 0.6 * (0.5 + 0.5 * jfbm((i + 1) * 0.08 + k * 10, 0, 0, 3)));
    const P = (a, y) => [Math.sin(a) * r, y, -Math.cos(a) * r]; pos.push(...P(a0, -5), ...P(a1, -5), ...P(a1, h1), ...P(a0, -5), ...P(a1, h1), ...P(a0, h0)); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const col = new THREE.Color(['#9c6a55', '#7f5a55', '#6c5363'][k]);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide, fog: false })); m.material.color.lerp(new THREE.Color('#f0a36a'), 0.35 - k * 0.1); ARENA.add(m); }
// lights
const HEMI = new THREE.HemisphereLight('#9fb6e0', '#6b4a30', 0.9); ARENA.add(HEMI);
const SUN = new THREE.DirectionalLight('#ffc48a', 3.4); SUN.castShadow = true; SUN.shadow.mapSize.set(2048, 2048); SUN.shadow.bias = -0.0005; SUN.shadow.normalBias = 0.02;
Object.assign(SUN.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 80 }); ARENA.add(SUN); ARENA.add(SUN.target);
const FILL = new THREE.DirectionalLight('#8fb0ff', 0.6); FILL.position.set(5, 6, 8); ARENA.add(FILL);
function sunAt(p) { SUN.position.copy(p).addScaledVector(SUN_DIR, 30); SUN.target.position.copy(p); SUN.target.updateMatrixWorld(); }
// dust: kicked-up puffs behind hooves + floating motes
const DUSTC = pointCloud(2600, i => { const R = mulberry(i * 11 + 5); return { p: [R(), R(), R()], c: [1.0, 0.78, 0.55], s: 0.5 + R() }; }, 0.09, 0.32, false);
DUSTC.material.uniforms.uOp.value = 0.35; ARENA.add(DUSTC);
const MOTES = pointCloud(900, i => { const R = mulberry(i * 5 + 77); return { p: [(R() - .5) * 60, R() * 6, (R() - .5) * 40], c: [1, 0.85, 0.6], s: 0.4 + R() }; }, 0.035, 0.7); ARENA.add(MOTES);
// dust trail: a list of puffs spawned at each hoof strike (deterministic from time)
function dustFor(animals, t) { // animals: [{grp, x0, v, phase0, freq}] ; writes particle positions
  const pos = DUSTC.geometry.attributes.position; const n = pos.count; let k = 0; const per = Math.floor(n / Math.max(1, animals.length));
  animals.forEach((A, ai) => { const R = mulberry(ai * 999 + 1); for (let i = 0; i < per; i++) { const age = R() * 1.6; const tt = t - age; const bx = A.x0 + A.v * tt; const side = (R() - .5) * 0.8;
      const sp = 0.6 + R() * 1.6; const up = age * (0.5 + R() * 0.8) - age * age * 0.15; const dx = -A.v * 0 + (R() - .5) * sp * age; const ang = A.heading || 0;
      const lx = bx - 0.3 - R() * 0.6 + dx, lz = side + (R() - .5) * sp * age, ly = 0.05 + Math.max(0, up);
      const c = Math.cos(ang), s = Math.sin(ang); pos.setXYZ(k++, A.ox + lx * c - lz * s, ly, A.oz + lx * s + lz * c); } });
  for (; k < n; k++) pos.setXYZ(k, 0, -50, 0); pos.needsUpdate = true; }

const HORSE = makeQuad('horse', 132); ARENA.add(HORSE);
const ZEBRA = makeQuad('zebra', 120); ARENA.add(ZEBRA);
const DONKEY = makeQuad('donkey', 110); ARENA.add(DONKEY);
const RHINO = makeQuad('rhino', 110); ARENA.add(RHINO);
