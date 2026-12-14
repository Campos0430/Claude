const LOOPPH = t => [Math.cos(TAU * t / DUR), Math.sin(TAU * t / DUR)];

// ================= «Mercurio: 430 °C… y hielo» — BepiColombo splits in two at Mercury =================
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const ICE = '#9fe3ff';

const HASH = /* glsl */`
vec3 hash3(vec3 p){ p = vec3(dot(p,vec3(127.1,311.7,74.7)), dot(p,vec3(269.5,183.3,246.1)), dot(p,vec3(113.5,271.9,124.6))); return fract(sin(p)*43758.5453); }
// crater field on the unit sphere: returns (height, albedo shift)
vec2 craters(vec3 p, float sc, float dens, float depth){
  vec3 c = floor(p*sc); vec3 f = p*sc; float h = 0., al = 0.;
  for (int i=-1;i<=1;i++) for (int j=-1;j<=1;j++) for (int k=-1;k<=1;k++){
    vec3 g = c + vec3(float(i),float(j),float(k)); vec3 r = hash3(g); if (r.x > dens) continue;
    vec3 cp = g + hash3(g + 7.1); float R = 0.18 + 0.42*hash3(g + 3.3).x; float d = length(f - cp)/R;
    if (d < 2.2){ float bowl = d < 1.0 ? (d*d - 1.0) : 0.; float rim = 0.32*exp(-pow((d - 1.0)/0.17, 2.)); float ej = d > 1.0 ? 0.06*exp(-(d - 1.)*3.) : 0.;
      h += (bowl*depth + rim + ej)*R; al += (d < 1.15 && d > 0.7 ? 0.07 : 0.)*(r.y - 0.3) + (d < 2.0 ? 0.05*exp(-(d-1.)*2.)*step(0.8, r.z) : 0.); } }
  return vec2(h/sc, al);
}`;
// ---------------- Mercury: relief baked once into a cube map (height in R, albedo in G) ----------------
const POLE_CR = [[0.0, 1.0, 0.0, 0.085], [0.16, 0.985, 0.05, 0.05], [-0.12, 0.99, 0.09, 0.045], [0.07, 0.985, -0.16, 0.06], [-0.2, 0.975, -0.08, 0.04], [0.24, 0.965, 0.16, 0.05]].map(([x, y, z, r]) => { const v = V3(x, y, z).normalize(); return [v.x, v.y, v.z, r]; });
const bakeMat = new THREE.ShaderMaterial({ side: THREE.BackSide, toneMapped: false, depthWrite: false,
  vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + HASH + `uniform vec4 uPC[6]; varying vec3 vD;
    void main(){ vec3 d = normalize(vD);
      vec2 a = craters(d, 3.2, 0.55, 0.8), b = craters(d, 9.0, 0.6, 0.9), c = craters(d, 24.0, 0.55, 0.9), e = craters(d, 60.0, 0.5, 0.8);
      float h = a.x + 0.8*b.x + 0.7*c.x + 0.5*e.x + 0.006*fbm(d*6.0) + 0.002*fbm(d*30.0);
      float al = 0.5 + 0.08*fbm(d*3.0 + 4.0) + 0.05*fbm(d*12.0) + a.y + b.y + c.y;
      float ice = 0.;
      for (int i=0;i<6;i++){ float dd = acos(clamp(dot(d, uPC[i].xyz), -1., 1.))/uPC[i].w; if (dd < 2.0){ float bowl = dd < 1.0 ? (dd*dd - 1.0) : 0.; h += (bowl*0.75 + 0.3*exp(-pow((dd-1.0)/0.17,2.)))*uPC[i].w*0.45; if (dd < 0.82) ice = max(ice, smoothstep(0.82, 0.5, dd)*(0.6 + 0.4*fbm(d*90.0 + float(i)))); } }
      gl_FragColor = vec4(h, al, ice, 1.0); }`,
  uniforms: { uPC: { value: POLE_CR.map(a => new THREE.Vector4(...a)) } } });
const HCUBE = new THREE.WebGLCubeRenderTarget(1024, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
{ const bs = new THREE.Scene(); bs.add(new THREE.Mesh(new THREE.SphereGeometry(10, 64, 32), bakeMat)); const cc = new THREE.CubeCamera(0.1, 100, HCUBE); const tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; cc.update(renderer, bs); renderer.toneMapping = tm; }

const SUN_DIR = V3(-1, 0.06, -0.55).normalize();
const merMat = new THREE.ShaderMaterial({
  uniforms: { uH: { value: HCUBE.texture }, uL: { value: SUN_DIR.clone() }, uRot: { value: 0 }, uIce: { value: 0 }, uBump: { value: 26 }, uAmb: { value: 0.06 } },
  vertexShader: `varying vec3 vO; varying vec3 vN; varying vec3 vW; void main(){ vO = position; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform samplerCube uH; uniform vec3 uL; uniform float uRot, uIce, uBump, uAmb; varying vec3 vO; varying vec3 vN; varying vec3 vW;
    vec3 rotY(vec3 v, float a){ float c = cos(a), s = sin(a); return vec3(c*v.x + s*v.z, v.y, -s*v.x + c*v.z); }
    void main(){
      vec3 d = normalize(vO); vec3 q = rotY(d, uRot);
      vec3 up = abs(q.y) < 0.95 ? vec3(0.,1.,0.) : vec3(1.,0.,0.); vec3 T = normalize(cross(up, q)), B = cross(q, T); float e = 0.0016;
      vec4 s0 = textureCube(uH, q); float hT = textureCube(uH, normalize(q + T*e)).r, hB = textureCube(uH, normalize(q + B*e)).r;
      vec3 nq = normalize(q - uBump*((hT - s0.r)/e*T + (hB - s0.r)/e*B));
      vec3 n = rotY(nq, -uRot); vec3 N = normalize(mat3(1.)*n);
      vec3 V = normalize(cameraPosition - vW); vec3 L = normalize(uL);
      float mu0 = max(dot(N, L), 0.0), mu = max(dot(N, V), 0.05);
      float ls = mu0/(mu0 + mu)*2.0;                                       // Lommel–Seeliger: airless, dusty, like the Moon
      float term = smoothstep(-0.02, 0.08, dot(normalize(vN), L));          // large-scale terminator
      vec3 alb = vec3(0.50, 0.47, 0.44)*s0.g; alb = mix(alb, vec3(0.42,0.40,0.42), 0.3);
      vec3 col = alb*ls*term*vec3(1.25, 1.18, 1.08)*1.6 + alb*uAmb;
      // ice: only on the floors that never see the Sun
      float shade = 1.0 - smoothstep(0.0, 0.12, mu0*term);
      float ice = s0.b*shade*uIce; col = mix(col, vec3(0.55, 0.85, 1.25)*(0.55 + 0.45*fbm(q*140.0)), clamp(ice, 0., 1.)*0.85);
      col += vec3(0.25, 0.6, 1.0)*ice*0.25;
      float rim = pow(1.0 - max(dot(normalize(vN), V), 0.), 6.0)*term*0.15; col += vec3(1.0,0.9,0.8)*rim;
      gl_FragColor = vec4(col, 1.0); }` });
const MER = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 192), merMat); scene.add(MER);

// the Sun: big, white-hot, far away along SUN_DIR
const SUN = makeStar(1, [3.4, 2.9, 2.2], [1.6, 0.9, 0.35], 3.0); scene.add(SUN.g);

// ---------------- the polar crater set: real shadows, Sun grazing the horizon ----------------
const CRATER = new THREE.Group(); scene.add(CRATER);
const GSUN = new THREE.DirectionalLight('#fff3e0', 5.0); GSUN.castShadow = true; GSUN.shadow.mapSize.set(2048, 2048);
Object.assign(GSUN.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 260 }); GSUN.shadow.bias = -0.0015; GSUN.shadow.normalBias = 0.25;
const GDIR = V3(-1, 0.105, -0.12).normalize(); GSUN.position.copy(GDIR.clone().multiplyScalar(120)); GSUN.target.position.set(0, 0, 0); CRATER.add(GSUN, GSUN.target);
const GAMB = new THREE.HemisphereLight('#6d7c99', '#1a1a1a', 1.6); CRATER.add(GAMB);
const VN = (() => { const hs = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); }; const n = (x, z) => { const i = Math.floor(x), j = Math.floor(z), fx = x - i, fz = z - j; const u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz); return lerp(lerp(hs(i, j), hs(i + 1, j), u), lerp(hs(i, j + 1), hs(i + 1, j + 1), u), v) * 2 - 1; };
  return (x, z, o = 4) => { let a = 0.5, s = 0, f = 1; for (let k = 0; k < o; k++) { s += a * n(x * f + k * 17.3, z * f - k * 9.1); f *= 2.07; a *= 0.5; } return s; }; })();
const groundH = (() => { const R = mulberry(11); const cr = [[0, 0, 13, 1.0]]; for (let i = 0; i < 260; i++) { const r = 0.25 + Math.pow(R(), 3) * 5; cr.push([(R() - .5) * 110, (R() - .5) * 110, r, 0.8]); }
  return (x, z) => { let h = 0; for (const [cx, cz, r, dp] of cr) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 2.2) h += r * ((d < 1 ? (d * d - 1) * 0.42 * dp : 0) + 0.13 * Math.exp(-Math.pow((d - 1) / 0.2, 2)) + (d > 1 ? 0.03 * Math.exp(-(d - 1) * 3) : 0)); }
    return h + 1.6 * VN(x * 0.05, z * 0.05, 3) + 0.35 * VN(x * 0.4, z * 0.4, 4); }; })();
const GEO_G = new THREE.PlaneGeometry(120, 120, 360, 360); GEO_G.rotateX(-Math.PI / 2); { const p = GEO_G.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i))); GEO_G.computeVertexNormals(); }
{ const p = GEO_G.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const n = 0.8 + 0.22 * VN(x * 0.12, z * 0.12, 4) + 0.08 * VN(x * 1.3, z * 1.3, 2); c.set([n * 0.62, n * 0.6, n * 0.57], i * 3); } GEO_G.setAttribute('color', new THREE.BufferAttribute(c, 3)); }
const GROUND = new THREE.Mesh(GEO_G, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 0 })); GROUND.castShadow = GROUND.receiveShadow = true; CRATER.add(GROUND);
// the ice sheet on the crater floor (glows when "revealed")
const GEO_I = new THREE.CircleGeometry(9.5, 160, 0, TAU); GEO_I.rotateX(-Math.PI / 2); { const p = GEO_I.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, groundH(p.getX(i), p.getZ(i)) + 0.04); }
const iceMat = new THREE.ShaderMaterial({ uniforms: { uI: { value: 0 }, uT: { value: 0 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uI, uT; varying vec3 vP; void main(){ float r = length(vP.xz)/9.5; float m = smoothstep(1.0, 0.55, r)*(0.55 + 0.45*smoothstep(-0.2, 0.5, fbm(vP*0.35 + 3.0)));
    float sp = pow(max(snoise(vP*3.0 + vec3(0., uT*0.2, 0.)), 0.), 8.0); vec3 c = vec3(0.35, 0.7, 1.0)*m*0.55 + vec3(0.8,0.95,1.0)*sp*m*1.6; gl_FragColor = vec4(c*uI, 1.0); }` });
const ICESHEET = new THREE.Mesh(GEO_I, iceMat); CRATER.add(ICESHEET);
CRATER.position.set(0, -400, 0);

// ---------------- Washington-sized city + a 3 km slab of ice (1 unit = 1 km) ----------------
const CITY = new THREE.Group(); scene.add(CITY); CITY.position.set(0, 600, 0);
{ const R = mulberry(21); const n = 2600; const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, 0.5, 0);
  const im = new THREE.InstancedMesh(box, new THREE.MeshStandardMaterial({ color: '#d9d3c7', roughness: 0.8 }), n); const m = new THREE.Matrix4(); const col = new THREE.Color();
  for (let i = 0; i < n; i++) { const x = (R() - .5) * 13, z = (R() - .5) * 13; const c = 1 - Math.hypot(x, z) / 9.5; const h = 0.012 + Math.pow(R(), 3) * 0.05 + Math.max(0, c) * 0.02; const w = 0.06 + R() * 0.12;
    m.makeScale(w, h, w * (0.6 + R())); m.setPosition(Math.round(x / 0.22) * 0.22, 0, Math.round(z / 0.22) * 0.22); im.setMatrixAt(i, m); col.setHSL(0.08 + R() * 0.05, 0.12, 0.62 + R() * 0.25); im.setColorAt(i, col); }
  im.castShadow = im.receiveShadow = true; CITY.add(im);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: '#56664a', roughness: 1 })); gr.rotation.x = -Math.PI / 2; gr.receiveShadow = true; CITY.add(gr);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 40), new THREE.MeshStandardMaterial({ color: '#2f4f68', roughness: 0.3 })); river.rotation.set(-Math.PI / 2, 0, 0.6); river.position.set(-5.5, 0.005, 2); CITY.add(river);
  const ob = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.013, 0.169, 4), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#555555' })); ob.position.set(0, 0.0845, 0); CITY.add(ob); }
const SLAB = new THREE.Mesh(new THREE.BoxGeometry(13.4, 1, 13.4), new THREE.MeshStandardMaterial({ color: '#bfe9ff', roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.78, emissive: '#1d4a66' })); SLAB.geometry.translate(0, 0.5, 0); SLAB.castShadow = true; CITY.add(SLAB);
const SLABE = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(13.4, 1, 13.4).translate(0, 0.5, 0)), new THREE.LineBasicMaterial({ color: '#e8f8ff', transparent: true, opacity: 0.9 })); CITY.add(SLABE);
const CSUN = new THREE.DirectionalLight('#fff1dc', 3.2); CSUN.position.set(30, 40, 18); CSUN.castShadow = true; CSUN.shadow.mapSize.set(2048, 2048); Object.assign(CSUN.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 120 }); CITY.add(CSUN, CSUN.target);
const CHEMI = new THREE.HemisphereLight('#bcd6f0', '#3d4a30', 1.1); CITY.add(CHEMI);

// ---------------- BepiColombo: MPO (gold foil, white radiator, long solar wing) + MOSIF sunshield with Mio inside ----------------
const BEPI = new THREE.Group(), MPO = new THREE.Group(), MIO = new THREE.Group(); BEPI.add(MPO, MIO); scene.add(BEPI);
{
  const foilTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); const R = mulberry(77); g.fillStyle = '#c08a2e'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 900; i++) { const x = R() * 512, y = R() * 512, r = 8 + R() * 40; g.fillStyle = `hsl(${36 + R() * 10},${55 + R() * 25}%,${38 + R() * 32}%)`; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R(); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); }
    g.strokeStyle = 'rgba(80,50,10,.5)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 512); g.stroke(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const foil = new THREE.MeshStandardMaterial({ map: foilTex, color: '#ffffff', metalness: 0.45, roughness: 0.35, emissive: '#2a1a04' });
  const white = new THREE.MeshStandardMaterial({ color: '#e9eaec', metalness: 0.15, roughness: 0.45 });
  const rad = new THREE.MeshStandardMaterial({ color: '#f4f6f8', metalness: 0.6, roughness: 0.15 });
  const bus = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.7, 2.0), foil); MPO.add(bus);
  for (const [x, z] of [[0.8, 0.7], [-0.8, 0.7], [0.8, -0.7], [-0.8, -0.7]]) { const th = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#555a60', metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); th.position.set(x, -0.95, z); MPO.add(th); }
  for (let i = 0; i < 3; i++) { const box = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 0.3), white); box.position.set(0.5 - i * 0.45, 0.4 - i * 0.3, 1.08); MPO.add(box); }
  const radp = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.6, 3.6), rad); radp.position.set(-1.25, 0.2, 0); radp.rotation.z = 0.0; MPO.add(radp);
  for (let i = -6; i <= 6; i++) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 3.5), white); fin.position.set(-1.38, 0.2 + i * 0.2, 0); MPO.add(fin); }
  const panelM = new THREE.ShaderMaterial({ vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec2 vUv; void main(){ vec2 g = abs(fract(vUv*vec2(18.,3.)) - .5); float l = step(.45, max(g.x, g.y)); vec3 c = mix(vec3(0.04,0.07,0.22), vec3(0.55,0.56,0.6), l); c += vec3(0.08,0.12,0.3)*vUv.x*0.6; gl_FragColor = vec4(c, 1.); }` });
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), white); boom.rotation.z = Math.PI / 2; boom.position.set(1.8, 0, 0); MPO.add(boom);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 1.5), panelM); wing.position.set(6.0, 0, 0); wing.rotation.x = 0.5; MPO.add(wing);
  const hga = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 16, 0, TAU, 0, Math.PI / 2.4), white); hga.rotation.x = Math.PI; hga.position.set(0.4, -1.25, 0.5); MPO.add(hga);
  const ad = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 1.4), white); ad.position.y = 0.94; MPO.add(ad);
  // Mio (octagonal, solar cells + mirrors) inside MOSIF (open cone, white blanket)
  const mioM = new THREE.MeshStandardMaterial({ color: '#3a4a7a', metalness: 0.5, roughness: 0.3, emissive: '#0b1230' });
  const mio = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.9, 8), mioM); mio.position.y = 0.55; MIO.add(mio);
  const mtop = new THREE.Mesh(new THREE.CylinderGeometry(0.97, 0.97, 0.06, 8), white); mtop.position.y = 1.02; MIO.add(mtop);
  const mosif = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.55, 1.6, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#e4e2dc', metalness: 0.1, roughness: 0.75, side: THREE.DoubleSide })); mosif.position.y = 0.8; MIO.add(mosif);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const st = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.62, 0.04), white); st.position.set(Math.cos(a) * 1.36, 0.8, Math.sin(a) * 1.36); st.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); MIO.add(st); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.53, 0.05, 8, 48), foil); ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; MIO.add(ring);
  MIO.position.set(0, 0.95, 0);
}
BEPI.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });
const BLIT = new THREE.DirectionalLight('#fff4e6', 3.2); scene.add(BLIT, BLIT.target);
const BFILL = new THREE.AmbientLight('#3a4a70', 0.5); scene.add(BFILL);
// separation puffs (little cloud of bright specks)
const PUFF = (() => { const R = mulberry(9); return pointCloud(160, () => { const d = randDir(R); const s = 0.3 + R() * 1.2; const b = 0.3 + R() * 0.7; return { p: [d[0] * s, d[1] * s * 0.5, d[2] * s], c: [1.3 * b, 1.25 * b, 1.2 * b], s: 0.4 + R() }; }, 0.035); })(); scene.add(PUFF);

// ---------------- inner solar system schematic ----------------
const SYS = new THREE.Group(); scene.add(SYS); SYS.rotation.y = Math.PI / 2; const SW = v => v.clone().applyAxisAngle(V3(0, 1, 0), Math.PI / 2);
function ring(r, col, op, dashed = false, n = 256) { const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; pts.push(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
  const g = new THREE.BufferGeometry().setFromPoints(pts); const m = dashed ? new THREE.LineDashedMaterial({ color: col, dashSize: r * 0.05, gapSize: r * 0.04, transparent: true, opacity: op, depthWrite: false }) : new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false });
  const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); return l; }
const RM = 2.0, RV = 3.6, RE = 5.0;
const RINGS = [ring(RM, '#c9c2b8', 0.55), ring(RV, '#f0d49a', 0.45), ring(RE, '#8fc3ff', 0.45)]; RINGS.forEach(r => SYS.add(r));
const PL = (r, c, e) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 16), new THREE.MeshStandardMaterial({ color: c, emissive: e, roughness: 0.8 })); SYS.add(m); return m; };
const P_M = PL(0.13, '#9d968c', '#1a1814'), P_V = PL(0.2, '#e8cf98', '#2a2210'), P_E = PL(0.21, '#5b93d6', '#0c1a30');
const SLIGHT = new THREE.PointLight('#fff2dd', 60, 0, 1.6); SYS.add(SLIGHT);
const TRAIL_N = 900; const trailGeo = new THREE.BufferGeometry(); trailGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(TRAIL_N * 3), 3));
const TRAIL = new THREE.Line(trailGeo, new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95 })); TRAIL.frustumCulled = false; SYS.add(TRAIL);
const SHIP = pointCloud(1, () => ({ p: [0, 0, 0], c: [3, 2.8, 2.5], s: 1 }), 0.16); SYS.add(SHIP);
const FLASH = pointCloud(1, () => ({ p: [0, 0, 0], c: [1.6, 2.4, 3.0], s: 1 }), 0.45); SYS.add(FLASH);
const PE_ANG = 0.0;                                               // Earth sits on +x when the fall starts
const AH = (RE + RM) / 2, EH = (RE - RM) / (RE + RM);
const hohmann = nu => { const r = AH * (1 - EH * EH) / (1 + EH * Math.cos(nu)); const a = nu - Math.PI + PE_ANG; return V3(Math.cos(a) * r, 0, -Math.sin(a) * r); };  // nu = π at Earth → 2π at Mercury's orbit
const spiralR = u => lerp(lerp(RE, RV, ss(seg(u, 0.08, 0.3))), RM, ss(seg(u, 0.52, 0.74))) + 0.12 * Math.sin(u * 40) * (1 - ss(seg(u, 0.74, 0.9)));
const spiral = u => { const a = u * TAU * 3.3; const r = spiralR(u); return V3(Math.cos(a) * r, 0, -Math.sin(a) * r); };
const FLY = [0.04, 0.33, 0.47, 0.76, 0.8, 0.85, 0.9, 0.95, 0.99];          // positions along the spiral (1 Earth, 2 Venus, 6 Mercury)
const FLY_T = [31.98, 32.62, 32.84, 33.12, 33.24, 33.36, 33.48, 33.6, 33.72];
function setTrail(fn, u1) { const a = trailGeo.attributes.position; const n = Math.max(2, Math.floor(TRAIL_N * clamp(u1))); for (let i = 0; i < n; i++) { const p = fn(i / (TRAIL_N - 1)); a.setXYZ(i, p.x, p.y, p.z); } a.needsUpdate = true; trailGeo.setDrawRange(0, n); }
function setPt(o, p) { o.geometry.attributes.position.setXYZ(0, p.x, p.y, p.z); o.geometry.attributes.position.needsUpdate = true; }

// ---------------- Mercury's two orbits + magnetic field lines (schematic) ----------------
const ORBS = new THREE.Group(); scene.add(ORBS);
function ellipse(rp, ra, col, op) { const a = (rp + ra) / 2, c = a - rp, b = Math.sqrt(rp * ra); const pts = []; for (let i = 0; i <= 256; i++) { const t = i / 256 * TAU; pts.push(V3(0, Math.sin(t) * b, Math.cos(t) * a - c)); } return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false })); }
const O_MPO = ellipse(1.2, 1.62, '#ffd08a', 0.9), O_MIO = ellipse(1.24, 5.8, '#9fe3ff', 0.85); O_MIO.rotation.y = 0.35; ORBS.add(O_MPO, O_MIO);
const ellPos = (rp, ra, t) => { const a = (rp + ra) / 2, c = a - rp, b = Math.sqrt(rp * ra); return V3(0, Math.sin(t) * b, Math.cos(t) * a - c); };
const DOT_MPO = new THREE.Mesh(new THREE.SphereGeometry(0.05, 16, 8), new THREE.MeshBasicMaterial({ color: '#ffd08a' })), DOT_MIO = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 8), new THREE.MeshBasicMaterial({ color: '#9fe3ff' })); ORBS.add(DOT_MPO, DOT_MIO);
const FIELD = new THREE.Group(); ORBS.add(FIELD);
for (const L of [1.5, 2.1, 2.9, 3.9]) for (let k = 0; k < 6; k++) { const ph = k / 6 * TAU; const pts = []; for (let i = 0; i <= 120; i++) { const th = lerp(Math.asin(Math.sqrt(1 / L)), Math.PI - Math.asin(Math.sqrt(1 / L)), i / 120); const r = L * Math.sin(th) ** 2; pts.push(V3(r * Math.sin(th) * Math.cos(ph), r * Math.cos(th) + 0.2, r * Math.sin(th) * Math.sin(ph))); }
  FIELD.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#b48cff', transparent: true, opacity: 0.0, depthWrite: false }))); }

// ---------------- timeline ----------------
function hideAll() { for (const o of [MER, SUN.g, CRATER, CITY, BEPI, SYS, ORBS, PUFF]) o.visible = false; BLIT.visible = BFILL.visible = false; scene.background.set('#000000'); scene.fog = null; }
function sunAt(dist, size) { SUN.g.visible = true; SUN.g.position.copy(SUN_DIR).multiplyScalar(dist); SUN.g.scale.setScalar(size); }
// hook: close above Mercury's north pole, the Sun blazing on the limb
const HOOK0 = [0.35, 2.75, 2.2, -0.2, 0.62, 0.0, 40], HOOK1 = [0.25, 2.2, 1.55, -0.15, 0.72, 0.0, 38];
function hookCam(t) { const k = eo(seg(t, 0, 1.4)); return LV(HOOK0, HOOK1, k).map((v, i) => i < 3 ? v + (i === 0 ? 0.04 * Math.sin(t * 0.7) : 0) : v); }
let STATE = {};
function update(t) {
  hideAll(); STATE = {}; const ph = LOOPPH(t);
  SUN.m.uniforms.uPh.value.set(ph[0], ph[1]); SUN.m.uniforms.uPulse.value = 0; SUN.halo.material.uniforms.uI.value = 1.0; SUN.g.rotation.set(0.1, t * 0.03, 0);
  SKY.visible = true; BAND.visible = true; BAND.material.uniforms.uOp.value = 0.22; bloom.strength = 0.5; bloom.threshold = 1.1; renderer.toneMappingExposure = 1.0;
  merMat.uniforms.uRot.value = 0.4 + t * 0.004; merMat.uniforms.uIce.value = 0; merMat.uniforms.uL.value.copy(SUN_DIR); merMat.uniforms.uBump.value = 26;
  const space = () => { MER.visible = true; MER.position.set(0, 0, 0); MER.scale.setScalar(1); sunAt(150, 16); };
  if (t < 3.9 || t >= 49.6) {                                                       // A + J (back to the hook frame)
    space(); let c;
    if (t < 3.9) c = hookCam(t); else { const k = eio(seg(t, 49.6, 54.2)); c = LV([2.2, 3.4, 5.4, 0, 0.4, 0, 38], hookCam(0), k); }
    look(...c); merMat.uniforms.uIce.value = t < 3.9 ? lerp(0.35, 1.0, ss(seg(t, 2.5, 3.1))) : lerp(0.35, 1, ss(seg(t, 54.0, 54.6))) * (1 - 0.65 * ss(seg(t, 56.0, 56.9))) + 0.0;
    const f = t < 3.9 ? Math.exp(-t * 3.0) : 0; bloom.strength = 0.55 + 0.5 * f; SUN.m.uniforms.uPulse.value = 0.4 * f; SUN.halo.material.uniforms.uI.value = 1.4;
  } else if (t < 6.1) {                                                             // B: closest to the Sun
    MER.visible = true; sunAt(1, 1); SUN.g.position.set(0, 0, 0); SUN.g.scale.setScalar(2.2); SUN.halo.material.uniforms.uI.value = 0.7;
    const P = V3(7.5, 0, 3.0); MER.position.copy(P); MER.scale.setScalar(0.45); merMat.uniforms.uL.value.copy(P.clone().negate().normalize());
    const k = eio(seg(t, 3.9, 6.1)); look(lerp(12.5, 11.5, k), lerp(1.0, 2.0, k), lerp(17, 15, k), lerp(5.0, 4.6, k), 0, lerp(1.6, 1.4, k), 40);
    STATE.mer = P.clone(); STATE.sun = V3(0, 0, 0); bloom.strength = 0.6;
  } else if (t < 14.2) {                                                            // C + C2: the polar crater, the Sun never rises over its floor
    CRATER.visible = true; SKY.visible = true; BAND.visible = false; sunAt(1, 1); SUN.g.position.copy(CRATER.position).add(GDIR.clone().multiplyScalar(220)); SUN.g.scale.setScalar(9); SUN.halo.material.uniforms.uI.value = 1.6;
    const k = seg(t, 6.1, 14.2); const a = lerp(0.25, -0.1, eio(k)); const R = lerp(30, 21, eio(seg(t, 6.1, 10.4))); const y = lerp(19, 13, eio(seg(t, 6.1, 10.4)));
    const C = CRATER.position; look(C.x + Math.sin(a) * R, C.y + y, C.z + Math.cos(a) * R, C.x + 0.5, C.y - 3.0, C.z - 1.5, 42);
    iceMat.uniforms.uI.value = ss(seg(t, 12.6, 13.6)) * (0.9 + 0.1 * Math.sin(t * 6)); iceMat.uniforms.uT.value = t; bloom.strength = 0.6;
    STATE.cr = C.clone().add(V3(-1.5, -5, 1)); STATE.sunL = C.clone().add(GDIR.clone().multiplyScalar(30));
  } else if (t < 19.3) {                                                            // D: a slab of ice 3 km thick over a whole city
    CITY.visible = true; SKY.visible = BAND.visible = false; scene.background.set('#9cc0de'); scene.fog = new THREE.Fog('#9cc0de', 30, 90); bloom.strength = 0.2;
    const g = eio(seg(t, 16.4, 18.6)); SLAB.scale.y = Math.max(0.002, 3.2 * g); SLABE.scale.y = SLAB.scale.y; SLAB.visible = SLABE.visible = t > 16.35;
    const k = seg(t, 14.2, 19.3); const a = lerp(0.55, 0.85, k); const R = lerp(9, 26, eio(seg(t, 14.2, 17.2))); const y = lerp(3.2, 9.5, eio(seg(t, 14.2, 17.4)));
    look(CITY.position.x + Math.sin(a) * R, CITY.position.y + y, CITY.position.z + Math.cos(a) * R, 0, CITY.position.y + lerp(0.2, 1.4, eio(seg(t, 15.5, 18.4))), 0, 40);
    STATE.top = V3(6.7, CITY.position.y + SLAB.scale.y, 6.7); STATE.bot = V3(6.7, CITY.position.y, 6.7); STATE.ob = V3(0, CITY.position.y + 0.17, 0); STATE.slab = SLAB.scale.y;
  } else if (t < 25.8 || (t >= 28.9 && t < 34.9)) {                                 // E + F2: inner solar system schematic
    SYS.visible = true; sunAt(1, 1); SUN.g.position.set(0, 0, 0); SUN.g.scale.setScalar(0.55); SUN.halo.material.uniforms.uI.value = 1.3; bloom.strength = 0.6;
    P_E.position.set(Math.cos(0.2 * t) * RE, 0, -Math.sin(0.2 * t) * RE);
    P_V.position.set(Math.cos(1.9 + 0.33 * t) * RV, 0, -Math.sin(1.9 + 0.33 * t) * RV);
    if (t < 25.8) {
      const nu = Math.PI + Math.PI * 1.25 * eio(seg(t, 21.4, 25.3)) ; const sp = hohmann(Math.min(nu, 2 * Math.PI)); let p = sp;
      if (nu > 2 * Math.PI) { const extra = nu - 2 * Math.PI; p = hohmann(2 * Math.PI + extra); }
      P_E.position.set(RE, 0, 0);
      P_M.position.copy(hohmann(2 * Math.PI)).applyAxisAngle(V3(0, 1, 0), -0.55 * (1 - seg(t, 21.4, 24.0)) + 0.0);
      TRAIL.visible = false; if (t > 21.45) { const nu1 = Math.PI * 1.25 * eio(seg(t, 21.4, 25.3)); STATE.trail = u => SW(hohmann(Math.PI + nu1 * u)); } SHIP.visible = t > 21.4; setPt(SHIP, p);
      const vv = Math.sqrt(2 / Math.max(p.length(), 0.5) - 1 / AH); STATE.v = clamp((vv - 0.3) / 0.75); STATE.ship = SW(p); STATE.pm = SW(P_M.position);
      const k = seg(t, 19.3, 25.8); look(lerp(0.6, -0.4, k), lerp(17, 16, k), lerp(5.5, 4.5, k), 0, 0, lerp(-1.9, -1.5, k), 40);
    } else {
      const u = eio(seg(t, 29.0, 34.0)); TRAIL.visible = false; STATE.trail = v => SW(spiral(v * u)); SHIP.visible = true; const p = spiral(u); setPt(SHIP, p); STATE.ship = p.clone();
      P_E.position.copy(spiral(FLY[0]).setLength(RE)); P_V.position.copy(spiral(FLY[1]).setLength(RV)); P_M.position.copy(spiral(0.99).setLength(RM));
      const fi = FLY_T.findIndex((ft, i) => t >= ft && t < ft + 0.3); FLASH.visible = fi >= 0; if (fi >= 0) { setPt(FLASH, spiral(FLY[fi])); FLASH.material.uniforms.uOp.value = 1 - seg(t, FLY_T[fi], FLY_T[fi] + 0.3); }
      STATE.fly = FLY.map(f => SW(spiral(f))); STATE.u = u;
      const k = seg(t, 28.9, 34.9); look(lerp(-0.6, 0.6, k), lerp(17, 14.5, k), lerp(5.5, 4.5, k), 0, 0, lerp(-1.6, -1.2, k), 40);
    }
  } else if (t < 28.9) {                                                            // F1: BepiColombo close-up
    BEPI.visible = true; BLIT.visible = BFILL.visible = true; MER.visible = true; sunAt(150, 16); BEPI.position.set(0, 0, 0); BEPI.rotation.set(0.25, 0.6 + 0.05 * (t - 25.8), -0.1); MPO.position.set(0, 0, 0); MIO.position.set(0, 0.95, 0); MIO.rotation.y = 0;
    BEPI.rotation.set(0.2, -0.5 + 0.05 * (t - 25.8), 1.05); MER.position.set(-10, -34, -45); MER.scale.setScalar(24);
    const k = seg(t, 25.8, 28.9); const a = lerp(-0.3, 0.15, eio(k)); const R = lerp(17, 21, eo(k)); look(Math.sin(a) * R + 0.9, lerp(1.5, 2.6, k), Math.cos(a) * R, 0.9, 2.8, 0, 40);
    BLIT.position.copy(cam.position).add(V3(-6, 9, 2)); BLIT.target.position.set(0, 1, 0);
    STATE.bepi = V3(0, 0.3, 0);
  } else if (t < 40.3) {                                                            // G: above Mercury, 9 December — split in two
    space(); sunAt(150, 9); MER.scale.setScalar(16); MER.position.set(0, -18.5, 0); BEPI.visible = true; BLIT.visible = BFILL.visible = true;
    BEPI.position.set(0, 0, 0); BEPI.rotation.set(0.15, 0.9 + 0.03 * (t - 34.9), 0.12);
    const s = seg(t, 39.04, 40.3); MPO.position.set(0, -0.6 * eo(s), 0); MIO.position.set(0, 0.95 + 2.6 * eo(s), 0); MIO.rotation.y = 2.0 * s * s;
    PUFF.visible = t > 39.04 && t < 40.3; if (PUFF.visible) { PUFF.position.set(0, 1.0, 0).applyEuler(BEPI.rotation); PUFF.material.uniforms.uScale.value = 0.3 + 2.2 * eo(s); PUFF.material.uniforms.uOp.value = 1 - s; }
    const k = seg(t, 34.9, 40.3); const a = lerp(-1.2, -0.9, k); const R = lerp(17, 14, eio(seg(t, 34.9, 39.0))); look(Math.sin(a) * R, lerp(2.0, 3.0, k), Math.cos(a) * R, 0, lerp(-1.0, 0.9, eio(seg(t, 38.5, 40.3))), 0, 40);
    BLIT.position.copy(cam.position).add(V3(-4, 10, 3)); BLIT.target.position.set(0, 0, 0);
    STATE.mpo = MPO.position.clone().applyEuler(BEPI.rotation); STATE.mio = MIO.position.clone().applyEuler(BEPI.rotation);
  } else if (t < 47.6) {                                                            // H: two orbiters at once
    space(); ORBS.visible = true; const ph1 = 0.8 + (t - 40.3) * 1.1, ph2 = 2.6 + (t - 40.3) * 0.28;
    DOT_MPO.position.copy(ellPos(1.2, 1.62, ph1)); DOT_MIO.position.copy(ellPos(1.24, 5.8, ph2)).applyAxisAngle(V3(0, 1, 0), 0.35);
    O_MPO.material.opacity = 0.9 * ss(seg(t, 40.4, 41.2)); O_MIO.material.opacity = 0.85 * ss(seg(t, 41.4, 42.2)); DOT_MPO.visible = t > 40.5; DOT_MIO.visible = t > 41.5;
    const fo = 0.55 * ss(seg(t, 45.2, 46.4)); FIELD.children.forEach(l => l.material.opacity = fo); FIELD.rotation.y = 0.15 * t;
    const k = seg(t, 40.3, 47.6); const a = lerp(-1.95, -1.6, eio(k)); const R = lerp(9.5, 15.5, eio(seg(t, 40.3, 42.8))); look(Math.sin(a) * R, lerp(1.2, 2.6, k), Math.cos(a) * R, 0, lerp(0.2, 1.2, eio(seg(t, 40.3, 42.8))), 0, 40);
    STATE.dm = DOT_MPO.position.clone(); STATE.di = DOT_MIO.position.clone();
  } else {                                                                          // I: the pole, the ice, the question
    space(); merMat.uniforms.uIce.value = 1; const k = seg(t, 47.6, 49.6); look(lerp(0.75, 0.55, k), lerp(1.75, 1.55, k), lerp(1.5, 1.3, k), -0.04, 0.92, 0, 34);
  }
}
