// =====================================================================
// SETS (1 unit = 1 cm)
// =====================================================================
const GROUPS = {};
function grp(name) { const g = new THREE.Group(); scene.add(g); GROUPS[name] = g; return g; }
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); }
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = V3(1, 1, 1), _e = new THREE.Euler();
function bgSphere(top, bot, r = 400, extra = '') { return new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform float uT; varying vec3 vD; void main(){ vec3 c = mix(vec3(${bot}), vec3(${top}), smoothstep(-0.4,0.7,vD.y)); ${extra} gl_FragColor = vec4(c,1.); }` })); }
const BOKEH = `for (int i=0;i<12;i++){ float fi=float(i); vec3 p = normalize(vec3(sin(fi*2.3)*1.4, -0.1+0.5*fract(fi*0.37), -1.0 + 0.4*cos(fi*1.7))); float d = 1.0-dot(vD,p); c += mix(vec3(0.3,0.6,1.0),vec3(1.0,0.75,0.45),fract(fi*0.53))*0.22*smoothstep(0.004,0.0025,d)*(0.75+0.25*sin(uT*0.7+fi)); }`;

// ---------------- TUNNEL: burrow interior (soil shader lit by a moving lamp) ----------------
const TUN = grp('TUN');
const TR = 3.0;
const TUN_PATH = new THREE.CatmullRomCurve3([V3(0, TR, 60), V3(1.5, TR, 35), V3(-1, TR, 12), V3(0, TR, 0), V3(1.2, TR, -15), V3(-2, TR + 0.5, -35), V3(3, TR + 1, -60), V3(6, TR, -90)]);
const TUN_MAT = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { uL1: { value: V3(0, 4, 10) }, uL2: { value: V3(0, 4, -20) }, uI1: { value: 1 }, uI2: { value: 0.5 }, uCool: { value: 0 }, uFogC: { value: new THREE.Color('#3a2214') } },
  vertexShader: `varying vec3 vP, vN; void main(){ vP = (modelMatrix*vec4(position,1.)).xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*vec4(vP,1.); }`,
  fragmentShader: NOISE + `uniform vec3 uL1, uL2, uFogC; uniform float uI1, uI2, uCool; varying vec3 vP, vN;
    void main(){ float n = fbm(vP*0.35); float g = snoise(vP*4.0); float pebble = smoothstep(0.55, 0.62, snoise(vP*1.2+7.0));
      vec3 base = mix(vec3(0.33,0.17,0.09), vec3(0.55,0.30,0.16), 0.5+0.5*n); base *= 0.85 + 0.2*g; base = mix(base, vec3(0.62,0.52,0.42), pebble*0.6);
      float root = smoothstep(0.97, 0.995, 1.0-abs(snoise(vP*vec3(0.15,0.6,0.15)+3.0))); base = mix(base, vec3(0.62,0.45,0.3), root*0.7);
      vec3 N = normalize(-vN + 0.35*vec3(snoise(vP*2.0), snoise(vP*2.0+5.0), snoise(vP*2.0+9.0)));
      vec3 c = vec3(0.0);
      vec3 L1 = uL1 - vP; float d1 = length(L1); c += base*vec3(1.0,0.78,0.55)*max(dot(N, L1/d1),0.0)*uI1*40.0/(d1*d1+6.0);
      vec3 L2 = uL2 - vP; float d2 = length(L2); c += base*vec3(1.0,0.6,0.4)*max(dot(N, L2/d2),0.0)*uI2*40.0/(d2*d2+6.0);
      c += base*0.24 + base*vec3(0.9,0.6,0.4)*0.18*smoothstep(-0.2,0.8,N.y); c = mix(c, vec3(dot(c,vec3(0.3,0.5,0.2)))*vec3(0.6,0.8,1.2), uCool);
      float fd = length(vP - cameraPosition); c = mix(c, uFogC, 1.0-exp(-fd*0.018)); gl_FragColor = vec4(c,1.); }` });
const TUN_MESH = new THREE.Mesh(new THREE.TubeGeometry(TUN_PATH, 400, TR, 48, false), TUN_MAT); TUN.add(TUN_MESH);
// side chamber (nest) — a sphere room off the tunnel at z ~ -30
const NEST_C = V3(-31, 8.7, -35);
const NEST_ROOM = new THREE.Mesh(new THREE.SphereGeometry(30, 72, 48), TUN_MAT); NEST_ROOM.position.copy(NEST_C); NEST_ROOM.scale.set(1, 0.6, 1); TUN.add(NEST_ROOM);
const FLOOR_MAT = new THREE.ShaderMaterial({ uniforms: TUN_MAT.uniforms, vertexShader: TUN_MAT.vertexShader, fragmentShader: TUN_MAT.fragmentShader.replace('vec3 N = normalize(-vN', 'vec3 N = normalize(vN') });
const ROOM_FLOOR = new THREE.Mesh(new THREE.CircleGeometry(29.6, 96), FLOOR_MAT); ROOM_FLOOR.rotation.x = -Math.PI / 2; ROOM_FLOOR.position.set(NEST_C.x, -0.32, NEST_C.z); TUN.add(ROOM_FLOOR);
const NEST = (() => { const R = mulberry(12); const n = 700; const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 5), new THREE.MeshStandardMaterial({ color: '#b89a5e', roughness: 0.9 }), n);
  for (let i = 0; i < n; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 5.0; _m4.compose(V3(NEST_C.x - 3 + Math.cos(a) * r, -0.45 + R() * 0.7 * (1 - r / 6), NEST_C.z - 3 + Math.sin(a) * r), _q.setFromEuler(_e.set(Math.PI / 2 + (R() - .5) * 0.3, (R() - .5) * 0.3, R() * TAU)), _s.set(1, 0.6 + R(), 1)); im.setMatrixAt(i, _m4);
    im.setColorAt(i, new THREE.Color().setHSL(0.11 + R() * 0.04, 0.45, 0.35 + R() * 0.25)); } TUN.add(im); return im; })();
const TLAMP = new THREE.PointLight('#ffd6a8', 260, 0, 2); TUN.add(TLAMP);
const TLAMP2 = new THREE.PointLight('#ff9a6a', 120, 0, 2); TUN.add(TLAMP2);
TUN.add(new THREE.HemisphereLight('#7a5a48', '#1a0c06', 0.35));
// floating dust in the burrow
const DUST = pointCloud(700, i => { const R = mulberry(i * 5 + 2); const z = 40 - R() * 110; const p = TUN_PATH.getPointAt(clamp((60 - z) / 150)); return { p: [p.x + (R() - .5) * 4.5, 0.6 + R() * 4.6, z], c: [1, 0.8, 0.6], s: 0.3 + R() }; }, 0.05, 0.5, true); TUN.add(DUST);
function tunnelLights(lp1, lp2, i1 = 1, i2 = 0.5, cool = 0) { TUN_MAT.uniforms.uL1.value.copy(lp1); TUN_MAT.uniforms.uL2.value.copy(lp2); TUN_MAT.uniforms.uI1.value = i1; TUN_MAT.uniforms.uI2.value = i2; TUN_MAT.uniforms.uCool.value = cool;
  TLAMP.position.copy(lp1); TLAMP.intensity = 260 * i1; TLAMP2.position.copy(lp2); TLAMP2.intensity = 120 * i2; }
// floor height along the tunnel (for placing the animal)
function tunAt(z) { const u = clamp((60 - z) / 150); const p = TUN_PATH.getPointAt(u); return p; }
// find u along path for a given z (approx, path roughly monotonic in z)
const _TZ = Array.from({ length: 601 }, (_, i) => TUN_PATH.getPointAt(i / 600));
function tunPoint(z) { let best = 0; for (let i = 0; i < _TZ.length; i++) if (Math.abs(_TZ[i].z - z) < Math.abs(_TZ[best].z - z)) best = i; return _TZ[best].clone(); }

// ---------------- SOIL: savanna cross-section with burrow network ----------------
const SOIL = grp('SOIL');
SOIL.add(bgSphere('0.95,0.62,0.36', '0.42,0.24,0.16', 1500, `float s = smoothstep(0.995,0.9995, dot(vD, normalize(vec3(-0.6,0.12,-1.0)))); c += vec3(1.0,0.85,0.6)*s*1.5; c += vec3(1.0,0.6,0.3)*0.25*pow(max(dot(vD, normalize(vec3(-0.6,0.12,-1.0))),0.0),8.0);`));
const SOIL_TEX = canvasTex(1024, 768, (x, w, h) => { const R = mulberry(31);
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#c27a45'); g.addColorStop(0.2, '#a8653a'); g.addColorStop(0.6, '#8c5230'); g.addColorStop(1, '#6e4026'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${120 + R() * 90},${70 + R() * 50},${40 + R() * 30},${0.12 + R() * 0.2})`; x.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 3); }
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${150 + R() * 60},${130 + R() * 50},${110 + R() * 40},0.5)`; x.beginPath(); x.ellipse(R() * w, h * 0.2 + R() * h * 0.8, 3 + R() * 10, 2 + R() * 7, R() * 3, 0, TAU); x.fill(); }
  // burrow network (dark tunnels with lit rims)
  const segs = []; let px = 40, py = 260; for (let k = 0; k < 26; k++) { const nx = px + 30 + R() * 50, ny = clamp(py + (R() - 0.5) * 70, 180, 640); segs.push([px, py, nx, ny]); if (R() < 0.35) { const bx = nx + (R() - 0.3) * 60, by = clamp(ny + (R() < 0.5 ? -1 : 1) * (40 + R() * 80), 120, 700); segs.push([nx, ny, bx, by]); if (by < 150) segs.push([bx, by, bx + 10, 0]); } px = nx; py = ny; }
  x.lineCap = 'round'; for (const [lw, col] of [[26, '#f0a060'], [20, '#3a2010']]) { x.strokeStyle = col; x.lineWidth = lw; for (const s of segs) { x.beginPath(); x.moveTo(s[0], s[1]); x.lineTo(s[2], s[3]); x.stroke(); } }
  for (const [cx, cy] of [[segs[8][2], segs[8][3]], [segs[17][2], segs[17][3]]]) { x.fillStyle = '#f0a060'; x.beginPath(); x.ellipse(cx, cy, 38, 24, 0, 0, TAU); x.fill(); x.fillStyle = '#3a2010'; x.beginPath(); x.ellipse(cx, cy, 32, 19, 0, 0, TAU); x.fill(); }
  SOIL.userData.segs = segs; });
const SOIL_W = 400, SOIL_H = 300, SOIL_D = 300;
const SOIL_BOX = new THREE.Mesh(new THREE.BoxGeometry(SOIL_W, SOIL_H, SOIL_D), [0, 1, 2, 3, 4, 5].map(i => i === 4 ? new THREE.MeshStandardMaterial({ map: SOIL_TEX, roughness: 0.95, emissive: '#2a1206', emissiveMap: SOIL_TEX, emissiveIntensity: 1.1 }) : new THREE.MeshStandardMaterial({ color: '#7a4424', roughness: 1 })));
SOIL_BOX.position.set(0, -SOIL_H / 2, 0); SOIL.add(SOIL_BOX);
const GROUND = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000, 1, 1), new THREE.MeshStandardMaterial({ color: '#a8622f', roughness: 1 })); GROUND.rotation.x = -Math.PI / 2; GROUND.position.set(0, 0.02, -SOIL_D / 2 - 2000 + 0.5); SOIL.add(GROUND);
const TOP = new THREE.Mesh(new THREE.PlaneGeometry(SOIL_W, SOIL_D), new THREE.MeshStandardMaterial({ color: '#b06a35', roughness: 1 })); TOP.rotation.x = -Math.PI / 2; TOP.position.y = 0.05; SOIL.add(TOP);
const GRASS = (() => { const R = mulberry(77); const n = 1600; const im = new THREE.InstancedMesh(new THREE.ConeGeometry(0.6, 14, 4), new THREE.MeshStandardMaterial({ color: '#c9a456', roughness: 0.9 }), n);
  for (let i = 0; i < n; i++) { const cx = (R() - .5) * 1400, cz = SOIL_D / 2 - R() * 1500; const a = R() * TAU, r = R() * 6; _m4.compose(V3(cx + Math.cos(a) * r, 5, cz + Math.sin(a) * r), _q.setFromEuler(_e.set((R() - .5) * 0.5, 0, (R() - .5) * 0.5)), _s.set(1, 0.4 + R() * 0.9, 1)); im.setMatrixAt(i, _m4); im.setColorAt(i, new THREE.Color().setHSL(0.1 + R() * 0.04, 0.5, 0.45 + R() * 0.2)); } SOIL.add(im); return im; })();
// a few acacia silhouettes far away
for (const [x, z, s] of [[-700, -2600, 1.6], [900, -3200, 2.0], [150, -3800, 2.2]]) { const t = new THREE.Group(); const trunk = new THREE.Mesh(new THREE.CylinderGeometry(4 * s, 6 * s, 120 * s, 6), new THREE.MeshStandardMaterial({ color: '#5a3c26' })); trunk.position.y = 60 * s; t.add(trunk);
  const crown = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8), new THREE.MeshStandardMaterial({ color: '#5a6a34', roughness: 1 })); crown.scale.set(110 * s, 18 * s, 90 * s); crown.position.y = 125 * s; t.add(crown); t.position.set(x, 0, z); SOIL.add(t); }
const SUN = new THREE.DirectionalLight('#ffcf99', 2.2); SUN.position.set(-300, 120, -500); SOIL.add(SUN);
const SFILL = new THREE.DirectionalLight('#ffb080', 1.2); SFILL.position.set(200, 150, 600); SOIL.add(SFILL);
SOIL.add(new THREE.HemisphereLight('#ffd0a0', '#3a2010', 0.6));

// ---------------- LAB: dual-chamber respirometer ----------------
const LAB = grp('LAB');
const LAB_BG = bgSphere('0.17,0.20,0.25', '0.05,0.06,0.08', 400, BOKEH); LAB.add(LAB_BG);
const BENCH = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshPhysicalMaterial({ color: '#1c222c', roughness: 0.65, clearcoat: 0.2, clearcoatRoughness: 0.6, envMap: ENV, envMapIntensity: 0.3 })); BENCH.rotation.x = -Math.PI / 2; BENCH.receiveShadow = true; LAB.add(BENCH);
const ACRYL = new THREE.MeshPhysicalMaterial({ color: '#e8f4ff', roughness: 0.05, transparent: true, opacity: 0.1, envMap: ENV, envMapIntensity: 0.8, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
function acrylBox(w, h, d, x, edgeCol) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), ACRYL); g.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), new THREE.LineBasicMaterial({ color: edgeCol, transparent: true, opacity: 0.9 })); g.add(e); g.position.set(x, h / 2 + 0.01, 0); LAB.add(g); return g; }
// body chamber (x from -7 to 3.6), head chamber (x from 3.6 to 8.6); collar hole in the divider around the neck at x ~3.6
const BODYCH = acrylBox(11.8, 4.2, 4.6, -2.3, '#ffb27a');
const HEADCH = acrylBox(5.0, 4.2, 4.6, 6.1, '#7fd4ff');
const DIVIDER = (() => { const s = new THREE.Shape(); s.moveTo(-2.3, 0); s.lineTo(2.3, 0); s.lineTo(2.3, 4.2); s.lineTo(-2.3, 4.2); s.lineTo(-2.3, 0); const hole = new THREE.Path(); hole.absellipse(0, 1.05, 0.95, 0.95, 0, TAU, true); s.holes.push(hole);
  const m = new THREE.Mesh(new THREE.ShapeGeometry(s, 32), new THREE.MeshPhysicalMaterial({ color: '#cfe8ff', roughness: 0.2, transparent: true, opacity: 0.35, side: THREE.DoubleSide, envMap: ENV, depthWrite: false })); m.rotation.y = Math.PI / 2; m.position.set(3.6, 0, 0); LAB.add(m);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.09, 12, 48), new THREE.MeshStandardMaterial({ color: '#2a2f38', roughness: 0.4 })); ring.rotation.y = Math.PI / 2; ring.position.set(3.6, 1.05, 0); LAB.add(ring); return m; })();
// tubes to an analyser
const ANA = new THREE.Mesh(new THREE.BoxGeometry(9, 6, 4), new THREE.MeshStandardMaterial({ color: '#2b313c', roughness: 0.5, metalness: 0.3, envMap: ENV })); ANA.position.set(2, 3, -11); LAB.add(ANA);
const SCREEN_C = document.createElement('canvas'); SCREEN_C.width = 512; SCREEN_C.height = 320; const SCREEN_T = new THREE.CanvasTexture(SCREEN_C); SCREEN_T.colorSpace = THREE.SRGBColorSpace;
const SCREEN = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshBasicMaterial({ map: SCREEN_T, toneMapped: false })); SCREEN.position.set(2, 3, -8.98); LAB.add(SCREEN);
function drawScreen(t, skinAmt) { const x = SCREEN_C.getContext('2d'); x.fillStyle = '#05080c'; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = 'rgba(255,255,255,.08)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, 320); x.stroke(); }
  const tr = (y0, col, amp, f, lab) => { x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 512; i++) { const tt = t * 1.6 - (512 - i) / 120; const v = amp * (0.5 + 0.5 * Math.sin(tt * f)); i ? x.lineTo(i, y0 - v) : x.moveTo(i, y0 - v); } x.stroke(); x.fillStyle = col; x.font = '700 26px Inter'; x.fillText(lab, 14, y0 - 90); };
  tr(140, '#7fd4ff', 60, 8.0, 'BOCA'); tr(290, '#ffb27a', 60 * skinAmt + 4, 8.0, 'PIEL'); SCREEN_T.needsUpdate = true; }
const TUBE_MAT = new THREE.MeshPhysicalMaterial({ color: '#d8ecff', roughness: 0.1, transparent: true, opacity: 0.45, envMap: ENV, clearcoat: 1 });
for (const [a, b, c, d] of [[V3(6.1, 4.2, 0), V3(6.5, 8, -2), V3(4, 8, -8), V3(3.5, 6, -9)], [V3(-3, 4.2, 0), V3(-3.5, 8, -2), V3(-1, 8.5, -8), V3(0.5, 6, -9)]]) LAB.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c, d]), 60, 0.22, 10), TUBE_MAT));
const LKEY = new THREE.SpotLight('#ffffff', 3000, 0, 0.5, 0.6, 2); LKEY.position.set(-12, 30, 22); LKEY.castShadow = true; LKEY.shadow.mapSize.set(1024, 1024); LAB.add(LKEY); LAB.add(LKEY.target);
const LRIM = new THREE.SpotLight('#ffb27a', 2500, 0, 0.5, 0.6, 2); LRIM.position.set(15, 14, -22); LAB.add(LRIM); LAB.add(LRIM.target);
const LRIM2 = new THREE.SpotLight('#7fd4ff', 2000, 0, 0.5, 0.6, 2); LRIM2.position.set(-20, 10, -18); LAB.add(LRIM2); LAB.add(LRIM2.target);
LAB.add(new THREE.HemisphereLight('#8fa8c8', '#101418', 0.6));
function labLights(tx, ty, tz) { for (const l of [LKEY, LRIM, LRIM2]) { l.target.position.set(tx, ty, tz); l.target.updateMatrixWorld(); } }
