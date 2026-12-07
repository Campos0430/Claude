// ================= «Europa Clipper usa la Tierra como tirachinas» =================
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const tgt = new THREE.Vector3();
function look(px, py, pz, tx, ty, tz, fov = 38) { cam.position.set(px, py, pz); tgt.set(tx, ty, tz); cam.fov = fov; cam.up.set(0, 1, 0); cam.lookAt(tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(); }
const LV = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const pmrem = new THREE.PMREMGenerator(renderer); const ENV = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const TL = new THREE.TextureLoader();
const [T_DAY, T_SPEC, T_CLOUD, T_NIGHT, T_NORM] = await Promise.all(['tex/earth_atmos_2048.jpg', 'tex/earth_specular_2048.jpg', 'tex/clouds.jpg', 'tex/earth_lights_2048.png', 'tex/earth_normal_2048.jpg'].map(u => TL.loadAsync(u)));
T_DAY.colorSpace = THREE.SRGBColorSpace; T_NIGHT.colorSpace = THREE.SRGBColorSpace; for (const t of [T_DAY, T_SPEC, T_CLOUD, T_NIGHT, T_NORM]) t.anisotropy = 8;
const SUN = V3(1, 0.35, 0.55).normalize();
const sunLight = new THREE.DirectionalLight('#fff4e6', 3.2); scene.add(sunLight); scene.add(sunLight.target);
const fill = new THREE.HemisphereLight('#3a5a9a', '#05070c', 0.25); scene.add(fill);

// ---------------- EARTH: day map, glint on the sea, city lights on the night side, clouds, blue rim ----------------
function earthMat() {
  return new THREE.ShaderMaterial({ uniforms: { uDay: { value: T_DAY }, uSpec: { value: T_SPEC }, uNight: { value: T_NIGHT }, uCloud: { value: T_CLOUD }, uSun: { value: SUN.clone() }, uRot: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vW; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform sampler2D uDay, uSpec, uNight, uCloud; uniform vec3 uSun; uniform float uRot; varying vec2 vUv; varying vec3 vN; varying vec3 vW;
      void main(){ vec3 n = normalize(vN); vec3 v = normalize(cameraPosition - vW); float d = dot(n, uSun);
        vec3 day = texture2D(uDay, vUv).rgb; float sea = texture2D(uSpec, vUv).r; vec3 night = texture2D(uNight, vUv).rgb;
        float cl = texture2D(uCloud, vUv + vec2(uRot, 0.)).r;
        float lit = smoothstep(-0.12, 0.25, d);
        vec3 h = normalize(uSun + v); float gl = pow(max(dot(n, h), 0.), 140.) * sea * 0.45;
        vec3 col = day * (0.08 + 1.25*max(d, 0.)) + vec3(1.0,0.9,0.75)*gl*lit;
        col = mix(col, vec3(1.0)*(0.06 + 1.2*max(d,0.)), cl*0.85);
        col += night * vec3(1.0,0.75,0.45) * 1.6 * (1.0 - smoothstep(-0.25, 0.05, d)) * (1.0 - cl);
        float fr = pow(1.0 - max(dot(n, v), 0.), 3.0); col += vec3(0.3,0.55,1.0) * fr * (0.15 + 1.2*lit);
        gl_FragColor = vec4(col, 1.0); }` });
}
function atmoMat(col = [0.35, 0.6, 1.0], k = 1) {
  return new THREE.ShaderMaterial({ uniforms: { uSun: { value: SUN.clone() }, uCol: { value: new THREE.Color(...col) }, uK: { value: k } }, side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform vec3 uSun, uCol; uniform float uK; varying vec3 vN; varying vec3 vW; void main(){ vec3 v = normalize(cameraPosition - vW); float r = dot(-normalize(vN), v); float a = pow(clamp(1.0 - r, 0., 1.), 1.0) * smoothstep(0.0, 0.35, r); float lit = smoothstep(-0.4, 0.5, dot(-normalize(vN), uSun)); gl_FragColor = vec4(uCol * a * (0.25 + 1.6*lit) * uK, 1.0); }` });
}
const ER = 6.371;                                                     // 1 unit = 1000 km in the orbital shots
const EARTH = new THREE.Group(); scene.add(EARTH);
const EMESH = new THREE.Mesh(new THREE.SphereGeometry(ER, 160, 120), earthMat()); EARTH.add(EMESH);
const EATM = new THREE.Mesh(new THREE.SphereGeometry(ER * 1.035, 96, 64), atmoMat()); EARTH.add(EATM);
// aim a lat/lon point of the Earth toward a world direction (texture u=0 at lon -180, SphereGeometry convention)
function llDir(lat, lon) { const ph = (lon + 180) * Math.PI / 180, th = (90 - lat) * Math.PI / 180; return V3(-Math.cos(ph) * Math.sin(th), Math.cos(th), Math.sin(ph) * Math.sin(th)); }
function aimEarth(lat, lon, dir, spin = 0) { const q = new THREE.Quaternion().setFromUnitVectors(llDir(lat, lon), dir.clone().normalize()); const qs = new THREE.Quaternion().setFromAxisAngle(dir.clone().normalize(), spin); EMESH.quaternion.copy(qs.multiply(q)); }
const FLY = [8, -18];                                                   // closest approach: over the Atlantic, west of Africa

// ---------------- EUROPA CLIPPER (schematic, proportions of the real craft: 30.5 m span) ----------------
function panelTex() { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#0b1636'; x.fillRect(0, 0, 512, 256); for (let i = 0; i < 32; i++) for (let j = 0; j < 16; j++) { const g = 30 + ((i * 7 + j * 13) % 9) * 3; x.fillStyle = `rgb(${g * 0.35},${g * 0.55},${g * 1.6})`; x.fillRect(i * 16 + 1, j * 16 + 1, 14, 14); }
  x.strokeStyle = '#c9ced8'; x.lineWidth = 4; x.strokeRect(2, 2, 508, 252); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const SHIP = new THREE.Group(); scene.add(SHIP);
{
  const foil = new THREE.MeshStandardMaterial({ color: '#d8b46a', metalness: 0.9, roughness: 0.32, envMap: ENV, envMapIntensity: 1.2 });
  const white = new THREE.MeshStandardMaterial({ color: '#e9ecef', metalness: 0.1, roughness: 0.45, envMap: ENV, envMapIntensity: 0.6 });
  const dark = new THREE.MeshStandardMaterial({ color: '#2a2e35', metalness: 0.6, roughness: 0.5, envMap: ENV });
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 1.7, 48), foil); SHIP.add(bus);
  const vault = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.5, 0.85), white); vault.position.y = 0.45; SHIP.add(vault);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.12, 48), white); deck.position.y = 0.9; SHIP.add(deck);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.0, 64, 16, 0, TAU, 0, 0.55), white); dish.scale.set(1, 0.6, 1); dish.rotation.x = Math.PI; dish.position.y = 1.55; SHIP.add(dish);
  const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.55, 12), dark); feed.position.y = 1.25; SHIP.add(feed);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 0.35, 32, 1, true), dark); nozzle.position.y = -1.0; SHIP.add(nozzle);
  const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.8, 8), white); boom.rotation.z = Math.PI / 2; boom.rotation.y = Math.PI / 4; boom.position.set(-1.34, -0.6, 1.34); SHIP.add(boom);
  const pm = new THREE.MeshStandardMaterial({ map: panelTex(), metalness: 0.35, roughness: 0.3, envMap: ENV, envMapIntensity: 0.9, side: THREE.DoubleSide });
  const back = new THREE.MeshStandardMaterial({ color: '#cfd3da', metalness: 0.3, roughness: 0.6 });
  for (const s of [-1, 1]) { const wing = new THREE.Group(); SHIP.add(wing); wing.position.set(s * 0.55, 0.0, 0);
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 8), white); yoke.rotation.z = Math.PI / 2; yoke.position.x = s * 0.2; wing.add(yoke);
    for (let i = 0; i < 5; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.37, 0.03), [back, back, back, back, pm, back]); p.position.set(s * (0.45 + i * 0.9 + 0.43), 0, 0); wing.add(p); } }
  SHIP.rotation.order = 'YXZ';
}
// a tiny bright glyph for the ship when it is seen from thousands of km away
const GLYPH = pointCloud(1, () => ({ p: [0, 0, 0], c: [2.2, 2.0, 1.6], s: 1 }), 0.25, 1); scene.add(GLYPH);

// ---------------- lines: trajectory, ISS orbit ----------------
function polyline(pts, col, op = 1, dashed = false) { const g = new THREE.BufferGeometry().setFromPoints(pts); const m = dashed ? new THREE.LineDashedMaterial({ color: col, dashSize: 0.5, gapSize: 0.35, transparent: true, opacity: op, depthWrite: false }) : new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false }); const l = new THREE.Line(g, m); if (dashed) l.computeLineDistances(); l.frustumCulled = false; return l; }
// hyperbolic flyby in the plane y=0: periapsis r_p = ER + 3.228 at angle PA, eccentricity e
const RP = ER + 3.228, ECC = 2.0, PA = -0.25;
function hyp(nu) { const p = RP * (1 + ECC); const r = p / (1 + ECC * Math.cos(nu)); const a = nu + PA; return V3(Math.cos(a) * r, 0, Math.sin(a) * r); }
const NU_MAX = Math.acos(-1 / ECC) * 0.93;
const TRAJ_PTS = []; for (let i = 0; i <= 400; i++) TRAJ_PTS.push(hyp(lerp(-NU_MAX, NU_MAX, i / 400)));
// a ribbon tube for the trajectory so it reads on the phone
function tube(pts, r, col) { const c = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(c, 600, r, 8); const m = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1, depthWrite: false, blending: THREE.AdditiveBlending }); const o = new THREE.Mesh(g, m); o.frustumCulled = false; return o; }
const TRAJ = tube(TRAJ_PTS, 0.06, new THREE.Color(1.6, 0.9, 0.35)); scene.add(TRAJ);
const TRAJ_TOT = TRAJ.geometry.index.count;
const ISS_R = ER + 0.42; const ISS_PTS = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * TAU; ISS_PTS.push(V3(Math.cos(a) * ISS_R, Math.sin(a) * ISS_R * 0.45, Math.sin(a) * ISS_R * 0.89)); }
const ISS = tube(ISS_PTS, 0.035, new THREE.Color(0.6, 0.9, 1.4)); scene.add(ISS);
// straight "without the Earth" path for the slingshot comparison
const STRAIGHT = polyline([hyp(-1.3), hyp(-1.3).clone().add(hyp(-1.299).sub(hyp(-1.3)).normalize().multiplyScalar(45))], '#9fd4ff', 0.8, true); scene.add(STRAIGHT);

// ---------------- JUPITER + EUROPA ----------------
const JUP = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), new THREE.ShaderMaterial({ uniforms: { uSun: { value: SUN.clone() }, uT: { value: 0 } },
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uSun; uniform float uT; varying vec3 vP; varying vec3 vN; varying vec3 vW;
    void main(){ vec3 p = normalize(vP); float lat = p.y; float lon = atan(p.z, p.x);
      float w = fbm(vec3(lon*2.0 + uT*0.05, lat*18.0, 1.0)) * 0.10 + snoise(vec3(lon*6.0, lat*40.0, 2.0))*0.03;
      float b = lat + w; float s = sin(b * 34.0) * 0.5 + 0.5; float s2 = sin(b * 13.0 + 1.3)*0.5+0.5;
      vec3 cream = vec3(0.93,0.86,0.74), tan = vec3(0.72,0.52,0.36), brown = vec3(0.45,0.30,0.22), blue = vec3(0.55,0.6,0.66);
      vec3 col = mix(cream, tan, smoothstep(0.35, 0.75, s)); col = mix(col, brown, smoothstep(0.7, 0.95, s2)*0.55*smoothstep(0.75,0.2,abs(lat)));
      col = mix(col, blue, smoothstep(0.75, 1.0, abs(lat))*0.5);
      vec2 rs = vec2(lon - 0.9, (lat + 0.37)*2.6); float spot = smoothstep(0.22, 0.12, length(rs)); col = mix(col, vec3(0.78,0.36,0.22), spot*0.85);
      vec3 n = normalize(vN); float d = dot(n, uSun); vec3 v = normalize(cameraPosition - vW); float mu = max(dot(n, v), 0.);
      vec3 c = col * (0.02 + 1.15*max(d, 0.)) * (0.55 + 0.45*pow(mu, 0.4));
      gl_FragColor = vec4(c, 1.0); }` })); scene.add(JUP);
// Europa: bright water ice criss-crossed by reddish-brown lineae; a wedge that can be cut away to show the ocean
function europaMat(cut = 0) { return new THREE.ShaderMaterial({ uniforms: { uSun: { value: SUN.clone() }, uCut: { value: cut }, uInner: { value: new THREE.Color(0.9, 0.95, 1.0) } }, side: THREE.DoubleSide,
  vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW; void main(){ vP = position; vN = normalize(mat3(modelMatrix)*normal); vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uSun, uInner; uniform float uCut; varying vec3 vP; varying vec3 vN; varying vec3 vW;
    float lin(vec3 p, float f){ return 1.0 - smoothstep(0.0, 0.045, abs(snoise(p*f))); }
    void main(){ vec3 p = normalize(vP);
      if (uCut > 0.5 && p.x > 0.0 && p.z > 0.0) discard;
      if (!gl_FrontFacing) { gl_FragColor = vec4(uInner, 1.0); return; }
      float l = max(max(lin(p, 2.1), lin(p.yzx + 3.0, 3.3)*0.8), lin(p.zxy + 7.0, 5.7)*0.6);
      float chaos = smoothstep(0.35, 0.6, fbm(p*3.0 + 11.0));
      vec3 ice = mix(vec3(0.86,0.84,0.80), vec3(0.95,0.95,0.97), 0.5 + 0.5*snoise(p*9.0));
      vec3 col = mix(ice, vec3(0.62,0.42,0.30), l*0.85); col = mix(col, vec3(0.70,0.55,0.45), chaos*0.6);
      vec3 n = normalize(vN); float d = dot(n, uSun); col *= 0.03 + 1.1*max(d, 0.);
      gl_FragColor = vec4(col, 1.0); }` }); }
const EUR = new THREE.Group(); scene.add(EUR);
const EUR_S = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), europaMat(0)); EUR.add(EUR_S);
// interior layers (cutaway): ice shell, ocean, rocky mantle, metal core — shown only in the cut shot
function shellMat(col, emi) { return new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, emissive: emi, emissiveIntensity: 0.5, side: THREE.DoubleSide }); }
const CUT = new THREE.Group(); EUR.add(CUT);
function wedgeSphere(r, mat) { const g = new THREE.SphereGeometry(r, 128, 96, Math.PI, TAU * 0.75); return new THREE.Mesh(g, mat); }   // three-quarter sphere, the missing quarter faces +x+z
const OCEAN = wedgeSphere(0.93, new THREE.MeshStandardMaterial({ color: '#1b5fa8', roughness: 0.15, metalness: 0.0, emissive: '#0a3a7a', emissiveIntensity: 0.9, side: THREE.DoubleSide })); CUT.add(OCEAN);
const MANT = wedgeSphere(0.85, shellMat('#7a5a44', '#2a1a10')); CUT.add(MANT);
const CORE = wedgeSphere(0.42, shellMat('#b9a08a', '#5a3a20')); CUT.add(CORE);
// flat caps closing each wedge face
function caps(r, col, emi) { const g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: col, emissive: emi, emissiveIntensity: 0.7, side: THREE.DoubleSide, roughness: 0.7 });
  const c1 = new THREE.Mesh(new THREE.CircleGeometry(r, 64, -Math.PI / 2, Math.PI), m); c1.rotation.y = 0; g.add(c1);                       // face x=0 plane? (rotated below)
  const c2 = new THREE.Mesh(new THREE.CircleGeometry(r, 64, -Math.PI / 2, Math.PI), m); c2.rotation.y = -Math.PI / 2; g.add(c2); return g; }
const CAP_I = caps(0.995, '#e8eef5', '#506070'), CAP_O = caps(0.93, '#1f6fc0', '#0b4a9a'), CAP_M = caps(0.85, '#7a5a44', '#2a1a10'), CAP_C = caps(0.42, '#c9b097', '#6a4a2a');
for (const c of [CAP_I, CAP_O, CAP_M, CAP_C]) { c.children[0].rotation.y = -Math.PI / 2; c.children[0].position.z = 0; c.children[1].rotation.y = 0; c.position.set(0, 0, 0); CUT.add(c); }
CAP_I.renderOrder = 0; CAP_O.position.set(0.004, 0, 0.004); CAP_M.position.set(0.008, 0, 0.008); CAP_C.position.set(0.012, 0, 0.012);

// Europa surface close-up (25 km flyover): displaced ice with ridges and lineae
const SURF = new THREE.Mesh(new THREE.PlaneGeometry(220, 220, 440, 440), new THREE.ShaderMaterial({ uniforms: { uSun: { value: V3(0.6, 0.35, -0.7).normalize() } },
  vertexShader: NOISE + `varying vec3 vW; varying float vH; varying vec2 vXY; varying vec3 vNrm;
    float ridge(vec2 p){ return pow(1.0 - abs(snoise(vec3(p, 3.0))), 6.0); }
    float H(vec2 q){ return 0.7*ridge(q) + 0.5*ridge(q*1.7 + 5.0) + 0.2*ridge(q*4.0+2.0) + 0.35*snoise(vec3(q*0.6, 1.0)); }
    void main(){ vec3 p = position; vec2 q = p.xy*0.035; float h = H(q); float e = 0.25*0.035;
      float hx = H(q + vec2(e,0.)) - h, hy = H(q + vec2(0.,e)) - h; vec3 nl = normalize(vec3(-hx/0.25, -hy/0.25, 1.0));
      vNrm = normalize(mat3(modelMatrix)*nl); p.z = h; vH = h; vXY = p.xy; vec4 w = modelMatrix*vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
  fragmentShader: NOISE + `uniform vec3 uSun; varying vec3 vW; varying float vH; varying vec2 vXY; varying vec3 vNrm;
    void main(){ vec3 n = normalize(vNrm); float d = max(dot(n, uSun), 0.);
      float l = 1.0 - smoothstep(0.0, 0.06, abs(snoise(vec3(vXY*0.012, 7.0))));
      vec3 ice = mix(vec3(0.80,0.80,0.79), vec3(0.97,0.97,1.0), smoothstep(0.0, 2.2, vH)) * (0.92 + 0.08*snoise(vec3(vXY*0.6, 2.0)));
      vec3 col = mix(ice, vec3(0.62,0.42,0.30), l*0.75*(1.0 - smoothstep(0.8,2.2,vH)));
      float fog = smoothstep(40.0, 110.0, length(vW - cameraPosition));
      vec3 c = col*(0.05 + 1.1*d); c = mix(c, vec3(0.015,0.02,0.035), fog);
      gl_FragColor = vec4(c, 1.0); }` }));
SURF.rotation.x = -Math.PI / 2; scene.add(SURF);

// ---------------- the inner solar system for the route shot ----------------
const SUNB = makeStar(1, [3.0, 2.2, 1.2], [1.4, 0.7, 0.2], 2.6); scene.add(SUNB.g);
const ORB_E = ring(10, '#7fb0ff', 0.5), ORB_J = ring(52, '#ffcf9a', 0.4); scene.add(ORB_E, ORB_J);
function ring(r, col, op) { const pts = []; for (let i = 0; i <= 256; i++) { const a = i / 256 * TAU; pts.push(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); } return polyline(pts, col, op); }
// cruise path: Earth (t0) -> Jupiter, a spiral-ish arc
const CRUISE_PTS = []; for (let i = 0; i <= 300; i++) { const u = i / 300; const a = lerp(0.2, 0.2 + 2.6, u); const r = lerp(10, 52, Math.pow(u, 1.4)); CRUISE_PTS.push(V3(Math.cos(a) * r, 0, Math.sin(a) * r)); }
const CRUISE = tube(CRUISE_PTS, 0.25, new THREE.Color(1.6, 0.9, 0.35)); scene.add(CRUISE); const CRUISE_TOT = CRUISE.geometry.index.count;
const PE = new THREE.Mesh(new THREE.SphereGeometry(1.1, 48, 32), new THREE.MeshStandardMaterial({ color: '#4f8fe0', emissive: '#12345a', emissiveIntensity: 0.6 })); scene.add(PE);
const PJ = new THREE.Mesh(new THREE.SphereGeometry(4.0, 64, 48), JUP.material); scene.add(PJ);
// flyby petals around Jupiter (≈50 passes of Europa)
const PETALS = new THREE.Group(); scene.add(PETALS);
{ for (let k = 0; k < 50; k++) { const pts = []; const rot = k / 50 * TAU * 0.9 - 0.4; const ra = 9.0 + 1.5 * Math.sin(k * 1.7), rp = 2.0;
    for (let i = 0; i <= 120; i++) { const nu = lerp(-2.6, 2.6, i / 120); const e = (ra - rp) / (ra + rp), p = rp * (1 + e); const r = p / (1 + e * Math.cos(nu)); pts.push(V3(Math.cos(nu + rot) * r, 0.05 * Math.sin(k), Math.sin(nu + rot) * r)); }
    const l = polyline(pts, '#ffb15c', 0.0); l.userData.k = k; PETALS.add(l); } }
const EUR_ORB = ring(4.5, '#bcd4ff', 0.6); scene.add(EUR_ORB);

function llDirW() { return V3(0.95, 0.45, 0.25); }
// ---------------- timeline ----------------
// opening / loop shot: Clipper streaks over the sunlit Atlantic, Earth's limb below
const HOOK_E = V3(0, -70, -10); const HOOK_R = 64;
function hookShot(t) { // t in [0,4]; t<0 for the loop tail
  EARTH.visible = true; EARTH.position.copy(HOOK_E); EARTH.scale.setScalar(HOOK_R / ER); EMESH.material.uniforms.uRot.value = 0.002 * t; aimEarth(4, -32 + 0.15 * t, V3(0, 1, 0.42), 0.15);
  SHIP.visible = true; const sx = lerp(-3.2, 3.2, (t + 1.2) / 6.4); SHIP.position.set(sx, 0.6 + 0.1 * Math.sin(t), 0); SHIP.rotation.set(0.25, 0.45 + 0.08 * t, -0.12);
  const k = eo(seg(t, 0, 1.0)); const c = LV([sx - 5.5, 4.4, 9.5, sx + 0.4, 2.2, -1], [sx - 3.6, 3.6, 7.6, sx + 0.6, 2.2, -1], k); look(...c, 46);
}
function hideAll() { for (const o of [EARTH, SHIP, GLYPH, TRAJ, ISS, STRAIGHT, JUP, EUR, CUT, SURF, SUNB.g, ORB_E, ORB_J, CRUISE, PE, PJ, PETALS, EUR_ORB]) o.visible = false; }
let STATE = {};
function update(t) {
  hideAll(); STATE = {}; SHIP.scale.setScalar(1); TRAJ.geometry.setDrawRange(0, Infinity); SKY.visible = true; BAND.visible = true; BAND.material.uniforms.uOp.value = 0.18; bloom.strength = 0.45; renderer.toneMappingExposure = 1.0;
  EARTH.scale.setScalar(1); EARTH.position.set(0, 0, 0); EUR.scale.setScalar(1); EUR.position.set(0, 0, 0); EUR_S.material = EUR_S.userData.m0 || (EUR_S.userData.m0 = EUR_S.material);
  sunLight.position.copy(SUN).multiplyScalar(100); sunLight.target.position.set(0, 0, 0); sunLight.intensity = 3.2;
  if (t < 3.95) { hookShot(t); }
  else if (t < 7.9) {                                                   // B: who it is — slow orbit around the craft, Earth far below
    EARTH.visible = true; EARTH.position.set(0, -75, -30); EARTH.scale.setScalar(64 / ER); aimEarth(FLY[0] + 4, FLY[1], V3(0, 1, 0.5), 0.1); SHIP.visible = true; SHIP.position.set(0, 0, 0); SHIP.rotation.set(0.15, 0.4 + 0.12 * (t - 3.95), -0.08);
    const k = seg(t, 3.95, 7.9); const a = lerp(-0.5, 0.35, eio(k)); const d = lerp(11.5, 13.5, k); look(Math.sin(a) * d, lerp(4.0, 3.0, k), Math.cos(a) * d, 0, 1.6, 0, 42);
  } else if (t < 15.85) {                                               // C: the flyby seen from space — trajectory, 3,228 km vs the ISS
    EARTH.visible = true; aimEarth(FLY[0], FLY[1], llDirW()); TRAJ.visible = true; GLYPH.visible = true;
    const k = seg(t, 7.9, 15.85); const draw = clamp((t - 8.1) / 3.0); TRAJ.geometry.setDrawRange(0, Math.floor(TRAJ_TOT * lerp(0.15, 0.62, eio(draw)) / 3) * 3);
    const nu = lerp(-NU_MAX * 0.85, NU_MAX * 0.24, eio(draw)); const sp = hyp(nu); GLYPH.position.copy(sp); STATE.ship = sp; STATE.peri = hyp(0);
    ISS.visible = t > 12.9; ISS.material.opacity = ss(seg(t, 12.9, 13.5));
    const a = lerp(-0.6, -0.15, k); look(Math.cos(a) * 30 + 2, lerp(16, 12, k), Math.sin(a) * 30 + 14, -1.5, -1, 0.5, 40);
  } else if (t < 18.4) {                                                // D1: "¿para qué?" — the craft right over the planet
    EARTH.visible = true; EARTH.position.set(0, -68, -6); EARTH.scale.setScalar(64 / ER); aimEarth(FLY[0], FLY[1], V3(0, 1, 0.1), 0.3); SHIP.visible = true; SHIP.position.set(0, 0, 0); SHIP.rotation.set(0.15, -0.5 + 0.12 * (t - 15.85), -0.1); bloom.strength = 0.35;
    const k = seg(t, 15.85, 18.4); look(lerp(3, 5, k), lerp(-1.2, -0.6, k), lerp(12, 11, k), 0, 1.4, 0, 44);
  } else if (t < 25.35) {                                               // D2: the slingshot from above — path bends, speed grows
    EARTH.visible = true; aimEarth(FLY[0], FLY[1], V3(0, 1, 0)); TRAJ.visible = true; TRAJ.scale.set(1, 1, 1); GLYPH.visible = true; STRAIGHT.visible = t > 19.3; STRAIGHT.material.opacity = 0.7 * ss(seg(t, 19.3, 19.8));
    TRAJ.geometry.setDrawRange(0, TRAJ_TOT);
    const u = clamp((t - 18.6) / 5.6); const nu = lerp(-NU_MAX * 0.95, NU_MAX * 0.95, u * u * (3 - 2 * u)); const sp = hyp(nu); GLYPH.position.copy(sp); STATE.ship = sp; STATE.nu = nu;
    const k = seg(t, 18.4, 25.35); const ax = V3(Math.cos(PA), 0, Math.sin(PA)); const c = ax.clone().multiplyScalar(3); cam.up.set(Math.sin(PA), 0, -Math.cos(PA)); cam.position.set(c.x, lerp(66, 72, k), c.z); cam.fov = 40; cam.lookAt(c.x, 0, c.z); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  } else if (t < 29.6) {                                                // E1: arrival at Jupiter, close on Europa
    JUP.visible = true; EUR.visible = true; BAND.visible = false; JUP.scale.setScalar(30); JUP.position.set(-24, 6, -70); JUP.material.uniforms.uT.value = t;
    EUR.position.set(0, 0, 0); EUR.rotation.set(0.1, 0.4 + 0.05 * t, 0);
    const k = eio(seg(t, 25.35, 29.0)); const d = lerp(60, 3.6, Math.pow(k, 0.5)); look(1.2 + d * 0.25, 0.6 + d * 0.15, d, lerp(-8, 0, k), lerp(2, 0, k), lerp(-20, 0, k), 40);
  } else if (t < 31.7) {                                                // E2: the cutaway — an ocean under the ice
    JUP.visible = true; EUR.visible = true; CUT.visible = true; BAND.visible = false; JUP.scale.setScalar(30); JUP.position.set(-24, 6, -70);
    if (!EUR_S.userData.m1) EUR_S.userData.m1 = europaMat(1); EUR_S.material = EUR_S.userData.m1; EUR.rotation.set(0.1, 0.4 + 0.05 * t, 0);
    const cutk = eo(seg(t, 29.65, 30.4)); CUT.scale.setScalar(Math.max(0.001, cutk)); STATE.cut = cutk;
    const k = seg(t, 29.6, 31.7); const ang = 0.4 + 0.05 * t + Math.PI / 4; look(Math.sin(ang) * 6.2, lerp(1.6, 2.0, k), Math.cos(ang) * 6.2, 0, -0.35, 0, 40);
  } else if (t < 35.95) {                                               // E3: water comparison (overlay draws the two water spheres); Europa cut stays behind
    JUP.visible = true; EUR.visible = true; CUT.visible = true; BAND.visible = false; JUP.scale.setScalar(30); JUP.position.set(-24, 6, -70);
    if (!EUR_S.userData.m1) EUR_S.userData.m1 = europaMat(1); EUR_S.material = EUR_S.userData.m1; EUR.rotation.set(0.1, 0.4 + 0.05 * t, 0); CUT.scale.setScalar(1);
    const k = seg(t, 31.7, 35.95); const ang = 0.4 + 0.05 * t + Math.PI / 4; look(Math.sin(ang) * lerp(6.2, 7.5, eio(k)), lerp(2.0, 2.8, k), Math.cos(ang) * lerp(6.2, 7.5, eio(k)), 0, lerp(-0.35, -2.4, eio(k)), 0, 40);
  } else if (t < 40.25) {                                               // F1: the cruise — Earth to Jupiter, ~2.9 billion km
    SUNB.g.visible = true; SUNB.g.scale.setScalar(3); ORB_E.visible = ORB_J.visible = true; CRUISE.visible = true; PE.visible = true; PJ.visible = true; GLYPH.visible = true; BAND.visible = true;
    PE.position.set(Math.cos(0.2) * 10, 0, Math.sin(0.2) * 10); PJ.position.copy(CRUISE_PTS[300]); JUP.material.uniforms.uT.value = t;
    const u = eio(clamp((t - 36.1) / 3.6)); CRUISE.geometry.setDrawRange(0, Math.floor(CRUISE_TOT * u / 3) * 3); const gp = CRUISE_PTS[Math.round(u * 300)]; GLYPH.position.copy(gp); GLYPH.material.uniforms.uSize.value = 1.2; STATE.km = u; STATE.gp = gp;
    sunLight.position.set(0, 20, 0); sunLight.target.position.copy(PJ.position);
    const k = seg(t, 35.95, 40.25); cam.up.set(-1, 0, 0); cam.position.set(-30 + 3 * k, lerp(122, 110, k), 14); cam.fov = 40; cam.lookAt(-30 + 3 * k, 0, 14); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  } else if (t < 42.65) {                                               // F2: ≈50 flybys — petals drawn one after another around Jupiter
    JUP.visible = true; JUP.position.set(0, 0, 0); JUP.scale.setScalar(1.6); PETALS.visible = true; EUR_ORB.visible = true; EUR.visible = true; EUR.scale.setScalar(0.18); JUP.material.uniforms.uT.value = t;
    const ea = 0.3 + 0.4 * (t - 40.25); EUR.position.set(Math.cos(ea) * 4.5, 0, Math.sin(ea) * 4.5);
    const n = Math.floor(clamp((t - 40.3) / 2.1) * 50); PETALS.children.forEach(l => { l.material.opacity = l.userData.k < n ? 0.55 : 0; }); STATE.petals = n;
    const k = seg(t, 40.25, 42.65); look(lerp(2, -1, k), lerp(19, 16, k), lerp(13, 11, k), 0, 0, 0.5, 42);
  } else if (t < 47.95) {                                               // F3: skimming the ice at 25 km
    SURF.visible = true; BAND.visible = false; JUP.visible = true; JUP.scale.setScalar(120); JUP.position.set(-150, 70, -380); JUP.material.uniforms.uT.value = t;
    SHIP.visible = true; const k = seg(t, 42.65, 47.95); const z = lerp(30, -30, k); SHIP.position.set(0, 6.0, z); SHIP.rotation.set(-0.35, 0.2, 0.03 * Math.sin(t)); SHIP.scale.setScalar(0.32);
    sunLight.position.set(60, 35, -70); sunLight.target.position.set(0, 0, 0);
    look(-1.8 + 1.0 * k, 7.9, z + 6.5, 0, 5.0, z - 6, 50); STATE.alt = 1;
  } else if (t < 53.25) {                                               // G: the question — Europa and Jupiter, slow drift
    JUP.visible = true; EUR.visible = true; BAND.visible = true; JUP.scale.setScalar(30); JUP.position.set(-24, 6, -70); JUP.material.uniforms.uT.value = t; EUR.rotation.set(0.1, 0.4 + 0.05 * t, 0);
    const k = seg(t, 47.95, 53.25); look(lerp(1.6, 2.4, k), lerp(-1.6, -1.2, k), lerp(5.2, 4.8, k), -1.2, 1.2, 0, 44);
  } else {                                                              // H: back to the opening frame (loop)
    hookShot(t - DUR); const k = eio(seg(t, 53.25, 54.6)); if (k < 1) { const c0 = cam.position.clone(); cam.position.lerp(c0.clone().add(V3(-6, 4, 8)), 1 - k); cam.lookAt(SHIP.position.clone().add(V3(0.6, 1.6, -1))); cam.updateMatrixWorld(); }
  }
  GLYPH.material.uniforms.uSize.value = (t >= 35.95 && t < 40.25) ? 1.6 : (t >= 18.4 && t < 25.35) ? 1.1 : 0.6;
}
