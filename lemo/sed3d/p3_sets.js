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

// ---------------- GLASS of water on a counter ----------------
const GLS = grp('GLS');
const GLS_BG = bgSphere('0.06,0.09,0.13', '0.015,0.02,0.03', 400, BOKEH); GLS.add(GLS_BG);
const COUNTER = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshPhysicalMaterial({ color: '#1b2230', roughness: 0.25, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.15, envMap: ENV, envMapIntensity: 0.5 }));
COUNTER.rotation.x = -Math.PI / 2; COUNTER.receiveShadow = true; GLS.add(COUNTER);
const GR = 3.6, GH2 = 11.5;   // glass radius / height
const GLASS = (() => { const pts = [V3(0, 0, 0)]; const prof = [[0, 0], [GR * 0.86, 0], [GR * 0.9, 0.15], [GR * 0.9, 0.7], [GR, GH2], [GR - 0.18, GH2], [GR * 0.9 - 0.18, 0.95], [0, 0.95]];
  const g = new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 96);
  const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#dfeeff', metalness: 0, roughness: 0.05, transparent: true, opacity: 0.1, envMap: ENV, envMapIntensity: 0.5, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  m.castShadow = false; GLS.add(m); return m; })();
const WATER_MAT = new THREE.MeshPhysicalMaterial({ color: '#1f78d8', emissive: '#041c40', metalness: 0, roughness: 0.08, transparent: true, opacity: 0.7, envMap: ENV, envMapIntensity: 0.35, clearcoat: 1, depthWrite: false });
const WATER = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 96, 1), WATER_MAT); GLS.add(WATER);
const WSURF = (() => { const g = new THREE.CircleGeometry(1, 96, 0, TAU); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#5fb0ff', emissive: '#0a2a5a', roughness: 0.03, metalness: 0, transparent: true, opacity: 0.8, envMap: ENV, envMapIntensity: 0.6, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }));
  m.userData.base = Float32Array.from(g.attributes.position.array); GLS.add(m); return m; })();
// condensation droplets on the glass
const DROPS = (() => { const R = mulberry(5); const n = 160; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.22, envMap: ENV, envMapIntensity: 0.9, clearcoat: 1 }), n);
  for (let i = 0; i < n; i++) { const a = R() * TAU, y = 1.2 + R() * (GH2 * 0.75); const r = lerp(GR * 0.9, GR, y / GH2) + 0.02; const s = 0.05 + R() * R() * 0.16; _m4.compose(V3(Math.cos(a) * r, y, Math.sin(a) * r), _q.setFromEuler(_e.set(0, -a, 0)), _s.set(s * 0.45, s, s)); im.setMatrixAt(i, _m4); } GLS.add(im); return im; })();
const GKEY = new THREE.SpotLight('#ffffff', 5000, 0, 0.5, 0.6, 2); GKEY.position.set(-25, 45, 30); GKEY.castShadow = true; GKEY.shadow.mapSize.set(1024, 1024); GLS.add(GKEY); GLS.add(GKEY.target);
const GRIM = new THREE.SpotLight('#7fc4ff', 6000, 0, 0.5, 0.6, 2); GRIM.position.set(20, 25, -40); GLS.add(GRIM); GLS.add(GRIM.target);
GLS.add(new THREE.HemisphereLight('#8fa8c8', '#101418', 0.5));
// a falling drop + splash ring (hook, sips)
const FDROP = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), WATER_MAT); GLS.add(FDROP);
const RING = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 64), new THREE.MeshBasicMaterial({ color: '#cfeeff', transparent: true, opacity: 0.6, depthWrite: false })); RING.rotation.x = -Math.PI / 2; GLS.add(RING);
const SPL = pointCloud(260, i => { const R = mulberry(i * 13 + 1); return { p: [0, 0, 0], c: [0.8, 0.93, 1], s: 0.5 + R() }; }, 0.25, 0.9, true); GLS.add(SPL);
const SPLR = Array.from({ length: 260 }, (_, i) => { const R = mulberry(i * 7 + 3); return [R() * TAU, 0.6 + R() * 1.6, 3 + R() * 5]; });
function glassAt(t, level, salt = 0) { // level 0..1 fill; ripple amplitude driven by global ripple time
  const h = 0.95 + level * (GH2 - 1.5); const rr = lerp(GR * 0.9 - 0.2, GR - 0.2, h / GH2);
  WATER.visible = level > 0.01; WATER.scale.set(lerp(GR * 0.9 - 0.2, rr, 0.5), h - 0.95, lerp(GR * 0.9 - 0.2, rr, 0.5)); WATER.position.y = 0.95 + (h - 0.95) / 2;
  WSURF.visible = level > 0.01; WSURF.position.y = h; WSURF.scale.set(rr, 1, rr);
  const p = WSURF.geometry.attributes.position, b = WSURF.userData.base; const rt = GLS.userData.rip || []; for (let i = 0; i < p.count; i++) { const x = b[i * 3], z = b[i * 3 + 2]; const d = Math.hypot(x, z); let y = 0; for (const [t0, a] of rt) { const age = t - t0; if (age < 0 || age > 3) continue; y += a * Math.sin(d * 18 - age * 14) * Math.exp(-age * 1.4) * Math.exp(-Math.abs(d - age * 0.8) * 2.5); } p.setY(i, y * 0.12); }
  p.needsUpdate = true; WSURF.geometry.computeVertexNormals(); 
  GLS_BG.material.uniforms.uT.value = t; return h; }
function splash(t, t0, h) { const age = t - t0; const on = age > 0 && age < 1.3; SPL.visible = on; RING.visible = age > 0 && age < 1.5; if (!on && !RING.visible) return;
  const pos = SPL.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const [a, v, u] = SPLR[i]; const r = v * age * 2.2; const y = h + u * age - 9.8 * age * age; pos.setXYZ(i, Math.cos(a) * r * 0.8, Math.max(h, y), Math.sin(a) * r * 0.8); } pos.needsUpdate = true; SPL.material.uniforms.uOp.value = 1 - age / 1.3;
  RING.position.y = h + 0.02; const rs = 0.5 + age * 2.6; RING.scale.set(rs, rs, 1); RING.material.opacity = 0.6 * (1 - age / 1.5); }
// salt crystals falling into the glass
const SALT = (() => { const n = 120; const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, envMap: ENV }), n); GLS.add(im); im.userData.R = Array.from({ length: n }, (_, i) => { const R = mulberry(i * 3 + 9); return [R(), R(), R(), R()]; }); return im; })();
function saltAt(t, t0, h) { const R = SALT.userData.R; SALT.visible = t > t0; for (let i = 0; i < R.length; i++) { const [a, b, c, d] = R[i]; const age = t - t0 - a * 0.9; const y = age < 0 ? 99 : Math.max(0.95 + c * 0.2, h + 9 - 30 * age * age); _m4.compose(V3((b - .5) * 2.4, y, (d - .5) * 2.4), _q.setFromEuler(_e.set(a * 6, b * 6, c * 6)), _s.set(1, 1, 1)); SALT.setMatrixAt(i, _m4); } SALT.instanceMatrix.needsUpdate = true; }

// ---------------- THROAT: schematic sagittal cut (no face) ----------------
const THR = grp('THR');
THR.add(bgSphere('0.10,0.04,0.06', '0.02,0.01,0.02', 400));
const THR_PATH = new THREE.CatmullRomCurve3([V3(-12, 8, 0), V3(-6, 8.5, 0), V3(-1.5, 7.6, 0), V3(1.2, 5.2, 0), V3(1.8, 1, 0), V3(1.8, -4, 0), V3(1.6, -12, 0), V3(1.4, -22, 0)]);
const TISSUE = new THREE.Mesh(new THREE.TubeGeometry(THR_PATH, 200, 2.6, 48, false), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, uP: { value: -9 }, uG: { value: 0 } },
  vertexShader: `varying vec3 vN, vV, vP; varying vec2 vUv; void main(){ vUv = uv; vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: NOISE + `uniform float uT, uP, uG; varying vec3 vN, vV, vP; varying vec2 vUv; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 1.6); float n = 0.5+0.5*fbm(vP*0.6);
    vec3 c = mix(vec3(0.75,0.25,0.3), vec3(1.0,0.55,0.55), n)*(0.15+0.9*f); float pr = exp(-pow((vUv.x*1.0 - uP)*14.0, 2.0)); c += vec3(0.4,0.8,1.0)*pr*uG*1.6; gl_FragColor = vec4(c, 0.25+0.6*f); }` }));
THR.add(TISSUE);
const THR_IN = new THREE.Mesh(new THREE.TubeGeometry(THR_PATH, 200, 1.25, 32, false), new THREE.MeshStandardMaterial({ color: '#7a1d2a', roughness: 0.6, side: THREE.BackSide, emissive: '#2a0508' })); THR.add(THR_IN);
const BOLUS = new THREE.Mesh(new THREE.SphereGeometry(1.1, 32, 20), new THREE.MeshPhysicalMaterial({ color: '#7fd0ff', emissive: '#1a5a8a', roughness: 0.05, transmission: 0.5, thickness: 1, envMap: ENV, envMapIntensity: 1.5 })); THR.add(BOLUS);
// nerve from the pharynx up to the brain (signal path)
const NERVE_PATH = new THREE.CatmullRomCurve3([V3(3.2, 2.5, 0), V3(6, 6, 1), V3(7, 14, 1.5), V3(4, 22, 1), V3(-2, 26, 0)]);
const NERVE = new THREE.Mesh(new THREE.TubeGeometry(NERVE_PATH, 120, 0.22, 10, false), new THREE.MeshStandardMaterial({ color: '#ffe2a8', emissive: '#7a5a20', roughness: 0.5 })); THR.add(NERVE);
const SPARK = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#9fe0ff', 0.25)); SPARK.scale.set(4, 4, 1); THR.add(SPARK);
THR.add(new THREE.HemisphereLight('#ffd0d0', '#200808', 1.0)); { const d = new THREE.PointLight('#ffffff', 600, 0, 2); d.position.set(8, 10, 18); THR.add(d); }
const THR_BRAIN = new THREE.Mesh(new THREE.SphereGeometry(6, 32, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uOn: { value: 1 } },
  vertexShader: `varying vec3 vN, vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `uniform float uOn; varying vec3 vN, vV; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.0); gl_FragColor = vec4(mix(vec3(0.3,0.6,1.0), vec3(1.0,0.35,0.25), uOn)*f*0.9, 1.); }` }));
THR_BRAIN.scale.set(1.3, 0.85, 1); THR_BRAIN.position.set(-4, 28, 0); THR.add(THR_BRAIN);

// ---------------- VESSEL: inside a blood vessel (water slowly enters; sodium) ----------------
const VES = grp('VES');
const VES_TEX = canvasTex(512, 512, (x, w, h) => { const R = mulberry(3); x.fillStyle = '#5a0f14'; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${150 + R() * 80},${30 + R() * 30},${40 + R() * 20},${0.25})`; x.beginPath(); x.ellipse(R() * w, R() * h, 8 + R() * 20, 4 + R() * 10, R() * 3, 0, TAU); x.fill(); } });
VES_TEX.wrapS = VES_TEX.wrapT = THREE.RepeatWrapping; VES_TEX.repeat.set(4, 8);
const TUBE = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 400, 64, 1, true), new THREE.MeshStandardMaterial({ map: VES_TEX, side: THREE.BackSide, roughness: 0.5, emissive: '#3a0508', emissiveMap: VES_TEX })); TUBE.rotation.z = Math.PI / 2; VES.add(TUBE);
const RBC_GEO = (() => { const pts = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; const r = Math.sin(a) * 1.0; const th = 0.18 + 0.32 * Math.pow(Math.sin(a), 0.5) * (1 - 0.65 * Math.exp(-Math.pow(Math.cos(a) * 3, 2))); pts.push(new THREE.Vector2(Math.max(0.001, Math.abs(Math.cos(a))), Math.sin(a) > 0 ? th * (i < 12 ? 1 : -1) : 0)); }
  const prof = []; for (let i = 0; i <= 30; i++) { const u = i / 30; const r = u; const th = 0.42 * Math.sqrt(Math.max(0, 1 - r * r)) * (0.45 + 0.55 * r * r * 1.6) + 0.02; prof.push(new THREE.Vector2(r * 1.0, th)); } for (let i = 30; i >= 0; i--) { const u = i / 30; const th = 0.42 * Math.sqrt(Math.max(0, 1 - u * u)) * (0.45 + 0.55 * u * u * 1.6) + 0.02; prof.push(new THREE.Vector2(u, -th)); }
  const g = new THREE.LatheGeometry(prof, 32); g.computeVertexNormals(); return g; })();
const NRBC = 220; const RBC = new THREE.InstancedMesh(RBC_GEO, new THREE.MeshPhysicalMaterial({ color: '#c41e2a', roughness: 0.35, clearcoat: 0.5, sheen: 0.6, sheenColor: new THREE.Color('#ff8080'), envMap: ENV, envMapIntensity: 0.4 }), NRBC); VES.add(RBC);
const RBCR = Array.from({ length: NRBC }, (_, i) => { const R = mulberry(i * 11 + 2); return [R(), R(), R(), R(), R()]; });
const NH2O = 260; const H2O_O = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3, 16, 12), new THREE.MeshStandardMaterial({ color: '#4aa8ff', emissive: '#0a3a7a', roughness: 0.25, envMap: ENV }), NH2O);
const H2O_H = new THREE.InstancedMesh(new THREE.SphereGeometry(0.19, 12, 10), new THREE.MeshStandardMaterial({ color: '#f0f6ff', emissive: '#334455', roughness: 0.25, envMap: ENV }), NH2O * 2); VES.add(H2O_O, H2O_H);
const NNA = 70; const NA = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 18, 12), new THREE.MeshStandardMaterial({ color: '#b98cff', emissive: '#4a2a8a', roughness: 0.3, envMap: ENV }), NNA); VES.add(NA);
VES.add(new THREE.HemisphereLight('#ff9a9a', '#300408', 1.2)); { const d = new THREE.PointLight('#ffd8c8', 900, 0, 2); d.position.set(0, 4, 14); VES.add(d); VES.userData.light = d; }
// t: time; nWater: 0..1 visible water molecules; mode: 'enter' (molecules seep in through the wall) | 'dilute' (sodium spreading)
function vesselAt(t, nWater, dil = 0, showNa = 0) {
  for (let i = 0; i < NRBC; i++) { const [a, b, c, d, e] = RBCR[i]; const x = ((a * 200 + t * 6 * (0.8 + 0.4 * b)) % 200) - 100; const ang = c * TAU, rr = Math.sqrt(d) * 7.5; _m4.compose(V3(x, Math.cos(ang) * rr, Math.sin(ang) * rr), _q.setFromEuler(_e.set(e * 6 + t * 0.5, b * 6, c * 6 + t * 0.3)), _s.set(0.9, 0.9, 0.9)); RBC.setMatrixAt(i, _m4); } RBC.instanceMatrix.needsUpdate = true;
  const vis = Math.floor(nWater * NH2O);
  for (let i = 0; i < NH2O; i++) { const R = mulberry(i * 5 + 1); const a = R(), b = R(), c = R(), d = R(); const on = i < vis; const age = clamp((nWater * NH2O - i) / 30); const ang = c * TAU; const r0 = 9.2, r1 = Math.sqrt(d) * 7.5; const rr = lerp(r0, r1, eo(age));
    const x = ((a * 60 + t * 3) % 60) - 30; const p = V3(x, Math.cos(ang) * rr, Math.sin(ang) * rr); const s = on ? 1 : 0; _m4.compose(p, _q.identity(), _s.set(s, s, s)); H2O_O.setMatrixAt(i, _m4);
    for (let k = 0; k < 2; k++) { const ha = (k ? 1 : -1) * 0.91 + b * 6 + t; const hp = p.clone().add(V3(Math.cos(ha) * 0.34, Math.sin(ha) * 0.34, 0.1)); _m4.compose(hp, _q.identity(), _s.set(s, s, s)); H2O_H.setMatrixAt(i * 2 + k, _m4); } }
  H2O_O.instanceMatrix.needsUpdate = H2O_H.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < NNA; i++) { const R = mulberry(i * 17 + 4); const a = R(), c = R(), d = R(); const sp = 1 + dil * 2.2; const x = (((a * 30 + t * 2.5) % 30) - 15) * sp; const ang = c * TAU, rr = Math.sqrt(d) * 6.5; const s = showNa; _m4.compose(V3(x, Math.cos(ang) * rr, Math.sin(ang) * rr), _q.identity(), _s.set(s, s, s)); NA.setMatrixAt(i, _m4); } NA.instanceMatrix.needsUpdate = true; }

// ---------------- WATCH: chrome stopwatch ----------------
const WCH = grp('WCH');
WCH.add(bgSphere('0.07,0.10,0.15', '0.01,0.015,0.03', 400, BOKEH));
const FACE_CV = document.createElement('canvas'); FACE_CV.width = FACE_CV.height = 1024; const FACE_TEX = new THREE.CanvasTexture(FACE_CV); FACE_TEX.colorSpace = THREE.SRGBColorSpace;
function drawFace(sec, hot) { const x = FACE_CV.getContext('2d'), w = 1024, c = w / 2; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, w); x.translate(c, c); x.rotate(-Math.PI / 2); x.translate(-c, -c);
  for (let i = 0; i < 60; i++) { const a = i / 60 * TAU; const L = i % 5 ? 26 : 60; x.strokeStyle = i % 5 ? '#555' : '#111'; x.lineWidth = i % 5 ? 4 : 10; x.beginPath(); x.moveTo(c + Math.sin(a) * (470 - L), c - Math.cos(a) * (470 - L)); x.lineTo(c + Math.sin(a) * 470, c - Math.cos(a) * 470); x.stroke(); }
  x.fillStyle = '#111'; x.font = '900 70px Mont'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; x.fillText(String(i ? i * 5 : 60), c + Math.sin(a) * 345, c - Math.cos(a) * 345); }
  if (hot > 0) { x.fillStyle = `rgba(60,170,255,${0.35 * hot})`; x.beginPath(); x.moveTo(c, c); x.arc(c, c, 440, -Math.PI / 2, -Math.PI / 2 + sec / 60 * TAU); x.fill(); }
  const a = sec / 60 * TAU; x.strokeStyle = '#d42a1a'; x.lineWidth = 12; x.lineCap = 'round'; x.beginPath(); x.moveTo(c - Math.sin(a) * 60, c + Math.cos(a) * 60); x.lineTo(c + Math.sin(a) * 430, c - Math.cos(a) * 430); x.stroke(); x.fillStyle = '#d42a1a'; x.beginPath(); x.arc(c, c, 26, 0, TAU); x.fill(); FACE_TEX.needsUpdate = true; }
const WATCH = new THREE.Group(); WCH.add(WATCH);
{ const chrome = new THREE.MeshPhysicalMaterial({ color: '#dfe4ea', metalness: 1, roughness: 0.12, envMap: ENV, envMapIntensity: 1.6 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1.6, 96), [chrome, new THREE.MeshStandardMaterial({ map: FACE_TEX, roughness: 0.5 }), chrome]); body.rotation.x = Math.PI / 2; WATCH.add(body);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(6, 0.45, 24, 96), chrome); rim.position.z = 0.8; WATCH.add(rim);
  const glass = new THREE.Mesh(new THREE.SphereGeometry(6.2, 48, 24, 0, TAU, 0, 0.35), new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0.02, thickness: 0.3, envMap: ENV, envMapIntensity: 1.4, transparent: true })); 
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 32), chrome); stem.position.y = 6.9; WATCH.add(stem); const btn = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.8, 32), chrome); btn.position.y = 8.0; WATCH.add(btn); WATCH.userData.btn = btn;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.25, 16, 48), chrome); ring.position.y = 9.2; WATCH.add(ring); }
WCH.add(new THREE.HemisphereLight('#c8d8ff', '#101820', 0.8)); { const d = new THREE.SpotLight('#ffffff', 4000, 0, 0.5, 0.6, 2); d.position.set(-15, 20, 30); WCH.add(d); WCH.add(d.target); }

// ---------------- CAGE: lab mouse drinking from a bottle spout ----------------
const CAG = grp('CAG');
CAG.add(bgSphere('0.10,0.13,0.17', '0.03,0.035,0.045', 400, BOKEH));
const BED = canvasTex(1024, 1024, (x, w, h) => { const R = mulberry(8); x.fillStyle = '#b89a6a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { x.fillStyle = `rgba(${150 + R() * 80},${120 + R() * 60},${70 + R() * 40},${0.7})`; x.save(); x.translate(R() * w, R() * h); x.rotate(R() * 3); x.fillRect(-6, -2, 8 + R() * 10, 3 + R() * 3); x.restore(); } });
BED.wrapS = BED.wrapT = THREE.RepeatWrapping; BED.repeat.set(4, 4);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ map: BED, roughness: 0.95 })); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; CAG.add(g);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(200, 80), new THREE.MeshPhysicalMaterial({ color: '#dfe8ef', transmission: 0.9, roughness: 0.15, transparent: true, opacity: 0.4, side: THREE.DoubleSide })); wall.position.set(0, 40, -14); CAG.add(wall);
  // wire lid bars
  const bar = new THREE.MeshStandardMaterial({ color: '#c0c6cc', metalness: 1, roughness: 0.3, envMap: ENV }); for (let i = -12; i <= 12; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 60, 8), bar); b.rotation.x = Math.PI / 2; b.position.set(i * 1.6, 14, 0); CAG.add(b); } }
const BOTTLE = new THREE.Group(); CAG.add(BOTTLE);
{ const bmat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: 1, roughness: 0.05, thickness: 0.4, envMap: ENV, envMapIntensity: 1.2, transparent: true });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(3, 3, 14, 48), bmat); body.position.y = 7; BOTTLE.add(body); const water = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 10, 48), WATER_MAT); water.position.y = 6; BOTTLE.add(water);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 3, 2, 32), new THREE.MeshStandardMaterial({ color: '#5a6470', roughness: 0.6 })); cap.position.y = -1; BOTTLE.add(cap);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 7, 24), new THREE.MeshStandardMaterial({ color: '#d0d6dc', metalness: 1, roughness: 0.25, envMap: ENV })); spout.rotation.z = 0.9; spout.position.set(2.5, -4, 0); BOTTLE.add(spout);
  const dropB = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), WATER_MAT); dropB.position.set(5.2, -6.1, 0); BOTTLE.add(dropB); }
BOTTLE.scale.x = -1; BOTTLE.position.set(13.8, 8.3, 0);
const MOUSE = makeMouse(); CAG.add(MOUSE);
const CKEY = new THREE.SpotLight('#fff4e8', 5000, 0, 0.55, 0.6, 2); CKEY.position.set(-20, 40, 30); CKEY.castShadow = true; CKEY.shadow.mapSize.set(2048, 2048); CKEY.shadow.bias = -0.0004; CAG.add(CKEY); CAG.add(CKEY.target);
CAG.add(new THREE.HemisphereLight('#c8d8ff', '#3a2a18', 0.7));

// ---------------- BRAIN: translucent mouse brain, thirst neurons in the subfornical organ ----------------
const BRN = grp('BRN');
BRN.add(bgSphere('0.04,0.05,0.10', '0.005,0.008,0.02', 400));
function brainSDF(x, y, z) { let d = 1e9;
  for (const s of [-1, 1]) { d = smin(d, sdEll(x, y, z, [0.5, 0.2, 1.55 * s], [4.6, 2.5, 1.75]), 0.8); d = smin(d, sdEll(x, y, z, [5.4, -0.2, 0.75 * s], [1.6, 1.0, 0.75]), 0.6); }
  d = smin(d, sdEll(x, y, z, [-4.7, -0.6, 0], [1.7, 2.0, 3.0]), 0.8); d = smin(d, sdEll(x, y, z, [-1.5, -2.0, 0], [3.5, 1.3, 1.8]), 1.0);
  d = Math.max(d, -sdEll(x, y, z, [0.5, 3.2, 0], [4.5, 1.2, 0.12])); return d; }
const BRAIN_GEO = bakeSDF(brainSDF, () => [1, 1, 1], [0.2, -0.4, 0], 7.6, 110, new THREE.MeshBasicMaterial());
const BRAIN_MAT = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec3 vN, vV, vP; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
  fragmentShader: NOISE + `uniform float uT; varying vec3 vN, vV, vP; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.2); float n = 0.5+0.5*snoise(vP*1.6); vec3 c = mix(vec3(0.85,0.55,0.75), vec3(0.6,0.75,1.0), n)*(0.04+0.75*f); gl_FragColor = vec4(c, 1.); }` });
const BRAIN = new THREE.Group(); BRN.add(BRAIN); BRAIN.add(new THREE.Mesh(BRAIN_GEO, BRAIN_MAT));
const SFO_POS = V3(1.3, -0.2, 0);
const NEU = (() => { const n = 70; const R = mulberry(21); const pos = []; for (let i = 0; i < n; i++) { const d = randDir(R); const r = Math.cbrt(R()) * 0.9; pos.push(SFO_POS.clone().add(V3(d[0] * r * 1.1, d[1] * r * 0.8, d[2] * r * 0.8))); }
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), n); pos.forEach((p, i) => { _m4.compose(p, _q.identity(), _s.set(1, 1, 1)); im.setMatrixAt(i, _m4); im.setColorAt(i, new THREE.Color('#ff5030')); });
  BRAIN.add(im); const lg = new THREE.BufferGeometry(); const lp = []; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const d = randDir(R); const L = 0.4 + R() * 0.8; lp.push(pos[i].x, pos[i].y, pos[i].z, pos[i].x + d[0] * L, pos[i].y + d[1] * L, pos[i].z + d[2] * L); } lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  const lines = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#ff7050', transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false })); BRAIN.add(lines);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#ff4020', 0.2)); glow.position.copy(SFO_POS); glow.scale.set(5, 5, 1); BRAIN.add(glow);
  return { im, lines, glow, pos }; })();
function neuronsAt(t, act) { // act 0..1 activity (1 = thirsty, firing)
  const n = NEU.pos.length; const c = new THREE.Color(); for (let i = 0; i < n; i++) { const fire = act * (0.6 + 0.4 * Math.max(0, Math.sin(t * 9 + i * 1.7))); c.setRGB(lerp(0.25, 1.0, fire), lerp(0.45, 0.32, fire), lerp(0.9, 0.18, fire)); NEU.im.setColorAt(i, c); } NEU.im.instanceColor.needsUpdate = true;
  NEU.lines.material.color.setRGB(lerp(0.3, 1, act), lerp(0.5, 0.45, act), lerp(1, 0.3, act)); NEU.lines.material.opacity = 0.25 + 0.5 * act; NEU.glow.material.uniforms.uCol.value.setRGB(lerp(0.2, 1, act), lerp(0.4, 0.25, act), lerp(1, 0.12, act)); NEU.glow.material.uniforms.uI.value = 0.35 + 0.9 * act * (0.8 + 0.2 * Math.sin(t * 9)); }

// ---------------- PIEZO2: three-bladed pressure sensor in a membrane ----------------
const PZ = grp('PZ');
PZ.add(bgSphere('0.06,0.04,0.10', '0.01,0.01,0.03', 400));
const LIPID = (() => { const n = 2 * 34 * 34; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.38, 12, 8), new THREE.MeshStandardMaterial({ color: '#c8a878', roughness: 0.4, envMap: ENV, envMapIntensity: 0.6 }), n); PZ.add(im); return im; })();
const TAILS = (() => { const n = 34 * 34; const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6), new THREE.MeshStandardMaterial({ color: '#a88a50', roughness: 0.6 }), n * 2); PZ.add(im); return im; })();
const PIEZO = new THREE.Group(); PZ.add(PIEZO);
const PZ_MAT = new THREE.MeshPhysicalMaterial({ color: '#2f8fff', roughness: 0.3, clearcoat: 0.6, envMap: ENV, envMapIntensity: 0.8, emissive: '#0a3a90' });
const BLADES = [0, 1, 2].map(k => { const g = new THREE.Group(); PIEZO.add(g); const segs = []; for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), PZ_MAT); m.castShadow = true; g.add(m); segs.push(m); } g.rotation.y = k / 3 * TAU; return segs; });
const PORE = new THREE.Mesh(new THREE.CylinderGeometry(1.8, 2.2, 4.5, 32), PZ_MAT); PIEZO.add(PORE);
const PCAP = new THREE.Mesh(new THREE.SphereGeometry(2.2, 32, 16, 0, TAU, 0, Math.PI / 2), PZ_MAT); PCAP.position.y = 2.2; PIEZO.add(PCAP);
const IONS = (() => { const n = 40; const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.35, 14, 10), new THREE.MeshStandardMaterial({ color: '#ffd84a', emissive: '#8a6a00', roughness: 0.3 }), n); PZ.add(im); return im; })();
const PRESS = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#9fe0ff', 0.3)); PZ.add(PRESS);
PZ.add(new THREE.HemisphereLight('#d8e8ff', '#201828', 0.9)); { const d = new THREE.DirectionalLight('#ffffff', 2.2); d.position.set(10, 25, 15); PZ.add(d); }
// curvature c: 1 = curved dome (closed), 0 = flattened (open)
function piezoAt(t, c, ionAmt) {
  BLADES.forEach(segs => segs.forEach((m, i) => { const f = i / 15; const r = 2.5 + f * 11; const sw = f * 1.4; const yy = lerp(0, 6.5, c) * Math.pow(f, 1.3) + 2.3 + 0.15 * Math.sin(t * 3 + i); m.position.set(Math.cos(sw) * r, yy + 0.4, Math.sin(sw) * r); const s = lerp(1.3, 0.55, f); m.scale.set(s * 1.25, s * 0.55, s); }));
  PCAP.position.y = 4.2 + 0.4 * c; PORE.position.y = 2;
  let k = 0; const R = mulberry(1); for (let i = 0; i < 34; i++) for (let j = 0; j < 34; j++) { const x = (i - 16.5) * 1.0, z = (j - 16.5) * 1.0; const rr = Math.hypot(x, z); const dome = lerp(0, 6.5, c) * Math.pow(clamp((rr - 2.5) / 11), 1.3) * (rr < 14 ? 1 : Math.exp(-(rr - 14) * 0.25)) * (rr > 2.5 ? 1 : 0); const jx = (R() - .5) * 0.15;
    for (const [yy, ki] of [[1.6, 0], [-1.6, 1]]) { _m4.compose(V3(x + jx, yy + dome, z), _q.identity(), _s.set(1, 1, 1)); LIPID.setMatrixAt(k * 2 + ki, _m4); _m4.compose(V3(x + jx, yy * 0.45 + dome, z), _q.identity(), _s.set(1, 1, 1)); TAILS.setMatrixAt(k * 2 + ki, _m4); } k++; }
  LIPID.instanceMatrix.needsUpdate = TAILS.instanceMatrix.needsUpdate = true;
  for (let i = 0; i < 40; i++) { const R2 = mulberry(i * 7 + 5); const a = R2() * TAU, off = R2(); const age = ((t * 0.7 + off) % 1); const y = lerp(9, -9, age); const r = 0.4 + Math.abs(y) * 0.5 * (1 - ionAmt) + (Math.abs(y) < 2 ? 0 : 0); const s = ionAmt > 0 ? 1 : 0; _m4.compose(V3(Math.cos(a) * r, y, Math.sin(a) * r), _q.identity(), _s.set(s, s, s)); IONS.setMatrixAt(i, _m4); } IONS.instanceMatrix.needsUpdate = true; }
