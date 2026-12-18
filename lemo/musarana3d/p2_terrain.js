// ===================================================================================
// MOUNTAINS: San Juan Mountains relief (1 unit = 100 m; y = (altitude − 2000 m)/100). Day / night / fire.
// ===================================================================================
const MOUNT = new THREE.Group(); scene.add(MOUNT);
const SITE = [V3(-6, 0, 4), V3(5, 0, -3)];          // the two capture sites (on the mesa)
const MESA_C = V3(0, 0, 0);
function hMount(x, z) { // ridged fbm mountains to the north (−z) and a gentle forested mesa around the origin
  const r = Math.hypot(x, z); let ridge = 0, a = 1, f = 0.018; for (let o = 0; o < 5; o++) { const n = 1 - Math.abs(vnoise(x * f + 11, o * 3.1, z * f - 7)); ridge += a * n * n; a *= 0.5; f *= 2.05; }
  const north = ss(clamp((-z - 40) / 120)) + 0.35 * ss(clamp((Math.abs(x) - 70) / 100));
  const mesa = 4.0 + 0.6 * jfbm(x * 0.05, 2, z * 0.05, 3) - 2.6 * ss(clamp((r - 26) / 30));          // ≈ 2.400 m plateau
  const canyon = -3.5 * Math.exp(-(((x + 0.45 * z - 34) / 7) ** 2));
  return Math.max(mesa + canyon, 0.5 + north * (8 + 14 * ridge)) + 0.25 * jfbm(x * 0.3, 5, z * 0.3, 2); }
const MGEO = (() => { const g = new THREE.PlaneGeometry(520, 520, 360, 360); g.rotateX(-Math.PI / 2); const p = g.attributes.position; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, hMount(x, z)); }
  g.computeVertexNormals(); const n = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i), ny = n.getY(i); const x = p.getX(i), z = p.getZ(i); const v = 0.5 + 0.5 * jfbm(x * 0.12, 9, z * 0.12, 3);
    let c = new THREE.Color('#3d4a2c').lerp(new THREE.Color('#2a3a22'), v);                                         // conifer forest
    if (v > 0.62 && y < 9) c.lerp(new THREE.Color('#b89a3a'), 0.55 * ss((v - 0.62) / 0.1));                         // aspen patches (golden)
    c.lerp(new THREE.Color('#7a7064'), ss(clamp((0.8 - ny) / 0.18)) * 0.85 + ss(clamp((y - 11) / 3)) * 0.7);          // rock on steep / high ground
    c.lerp(new THREE.Color('#f2f4f8'), ss(clamp((y - 15.5 + 2 * v) / 1.5)) * ss(clamp((ny - 0.55) / 0.2)));          // snow
    col.set([c.r, c.g, c.b], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; })();
const MMAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 });
MMAT.userData.u = { uB0: { value: 3.0 }, uB1: { value: 6.0 }, uBand: { value: 0 }, uR: { value: 40 }, uFire: { value: 0 }, uNight: { value: 0 }, uFC: { value: SITE[0].clone().lerp(SITE[1], 0.5) } };
MMAT.onBeforeCompile = sh => { Object.assign(sh.uniforms, MMAT.userData.u);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP;').replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvWP = (modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWP; uniform float uB0,uB1,uBand,uR,uFire,uNight; uniform vec3 uFC;')
    .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float inB = smoothstep(uB0-0.15, uB0+0.15, vWP.y)*(1.0 - smoothstep(uB1-0.15, uB1+0.15, vWP.y));
      float rr = length(vWP.xz - uFC.xz); float reg = 1.0 - smoothstep(uR*0.85, uR, rr);
      float edge = abs(rr - uR*0.92) < 0.6 ? 1.0 : 0.0;
      totalEmissiveRadiance += vec3(1.0,0.72,0.25)*uBand*inB*reg*0.55 + vec3(1.0,0.8,0.4)*uBand*edge*inB*1.2;
      float fn = sin(vWP.x*1.3+vWP.z*0.7)*0.5+0.5; float fr = 1.0 - smoothstep(0.0, 9.0, length(vWP.xz - uFC.xz - vec2(-3.0,6.0)));
      totalEmissiveRadiance += vec3(1.0,0.32,0.05)*uFire*fr*(0.6+0.8*fn)*3.0;
      diffuseColor.rgb *= 1.0 - 0.45*uNight;`);
};
const MTN = new THREE.Mesh(MGEO, MMAT); MOUNT.add(MTN);
// conifer forest: instanced cones on mid slopes
const TREE_N = 9000; const TREES = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 1.0, 6).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9 }), TREE_N);
{ const R = mulberry(77); const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(); let n = 0; for (let k = 0; k < 60000 && n < TREE_N; k++) { const x = (R() - .5) * 220, z = (R() - .5) * 200 - 20; const y = hMount(x, z); if (y > 12 || y < 1.5) continue; const dx = hMount(x + 0.5, z) - y, dz = hMount(x, z + 0.5) - y; if (Math.hypot(dx, dz) > 0.55) continue; if (jfbm(x * 0.12, 9, z * 0.12, 3) > 0.25 && R() < 0.8) continue;
    const sc = 0.7 + R() * 0.7; m4.compose(V3(x, y - 0.05, z), q.identity(), s.set(sc, sc * (1.2 + R() * 0.8), sc)); TREES.setMatrixAt(n, m4); TREES.setColorAt(n, new THREE.Color().setHSL(0.3 + R() * 0.06, 0.35, 0.1 + R() * 0.06)); n++; } TREES.count = n; }
MOUNT.add(TREES);
const MSKY = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uNight: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); vec4 p = projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position = p.xyww; }`,
  fragmentShader: `uniform float uNight; varying vec3 vD; float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);} void main(){ float y = clamp(vD.y,0.,1.);
    vec3 day = mix(vec3(0.86,0.9,0.95), vec3(0.32,0.52,0.82), pow(y,0.5)); vec3 night = mix(vec3(0.06,0.09,0.17), vec3(0.01,0.02,0.05), pow(y,0.5));
    vec3 c = mix(day, night, uNight); float st = step(0.9975, h(floor(vD*400.)))*uNight*smoothstep(0.02,0.2,y); gl_FragColor = vec4(c + st, 1.); }` }));
MSKY.renderOrder = -10; MOUNT.add(MSKY);
const M_SUN = new THREE.DirectionalLight('#fff0d8', 2.4); M_SUN.position.set(-120, 140, 80); MOUNT.add(M_SUN);
const M_HEMI = new THREE.HemisphereLight('#b8cff0', '#4a4030', 0.9); MOUNT.add(M_HEMI);
const FOG_M = new THREE.Fog('#c9d4e2', 160, 900), FOG_N = new THREE.Fog('#0a1020', 60, 380);
// trap lights (each dot ≈ many trap nights) and the 9 captures at the two sites
const TRAPS = pointCloud(3200, i => { const R = mulberry(i * 19 + 4); let x, z; const cl = Math.floor(R() * 40); const R2 = mulberry(cl * 31 + 9); const cx = (R2() - .5) * 150, cz = (R2() - .5) * 110 - 5;
  x = cx + (R() - .5) * 10; z = cz + (R() - .5) * 10; return { p: [x, hMount(x, z) + 0.35, z], c: [0.75, 0.9, 1.0], s: 0.6 + R() * 0.5 }; }, 1.1, 1.0);
TRAPS.userData.order = Float32Array.from({ length: 3200 }, (_, i) => mulberry(i * 7 + 1)()); MOUNT.add(TRAPS);
TRAPS.material.vertexShader = TRAPS.material.vertexShader.replace('attribute float aS;', 'attribute float aS; attribute float aO; uniform float uShow; varying float vOn;').replace('vC = color;', 'vC = color; vOn = step(aO, uShow);');
TRAPS.material.fragmentShader = TRAPS.material.fragmentShader.replace('varying float vA;', 'varying float vA; varying float vOn;').replace('if (r>1.) discard;', 'if (r>1. || vOn < 0.5) discard;');
TRAPS.material.uniforms.uShow = { value: 0 }; TRAPS.geometry.setAttribute('aO', new THREE.BufferAttribute(TRAPS.userData.order, 1));
const CAPT = []; { const R = mulberry(3); for (let i = 0; i < 9; i++) { const s = SITE[i < 5 ? 0 : 1]; const x = s.x + (R() - .5) * 3.2, z = s.z + (R() - .5) * 3.2; const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#ffb43a', 0.12)); g.position.set(x, hMount(x, z) + 0.5, z); g.scale.setScalar(4); MOUNT.add(g); CAPT.push(g); } }
const SITE_RING = SITE.map(s => { const m = new THREE.Mesh(new THREE.RingGeometry(3.6, 4.0, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc35a', transparent: true, opacity: 0.9, depthWrite: false })); m.position.set(s.x, hMount(s.x, s.z) + 0.6, s.z); MOUNT.add(m); return m; });
// smoke + embers for the fire
const SMOKE = pointCloud(1400, i => { const R = mulberry(i * 23 + 2); return { p: [R(), R(), R()], c: [0.55, 0.52, 0.5], s: 0.6 + R() }; }, 3.2, 0.55, false); MOUNT.add(SMOKE);
const SMOKER = Array.from({ length: 1400 }, (_, i) => { const R = mulberry(i * 41 + 5); return [R(), R(), R(), R()]; });
const EMBER = pointCloud(500, i => { const R = mulberry(i * 29 + 8); return { p: [R(), R(), R()], c: [1.0, 0.5, 0.12], s: 0.5 + R() }; }, 0.5, 1.0); MOUNT.add(EMBER);
function fireFx(t, amt) { SMOKE.visible = EMBER.visible = amt > 0; if (amt <= 0) return; const c = MMAT.userData.u.uFC.value; const ox = c.x - 3, oz = c.z + 6;
  const ps = SMOKE.geometry.attributes.position; for (let i = 0; i < ps.count; i++) { const r = SMOKER[i]; const age = (t * 0.12 + r[0]) % 1; const x = ox + (r[1] - .5) * 14 + age * 18, z = oz + (r[2] - .5) * 10 - age * 6; ps.setXYZ(i, x, hMount(ox, oz) + 1 + age * 26 * (0.7 + r[3] * 0.6), z); } ps.needsUpdate = true;
  SMOKE.material.uniforms.uOp.value = 0.3 * amt;
  const pe = EMBER.geometry.attributes.position; for (let i = 0; i < pe.count; i++) { const r = SMOKER[i]; const age = (t * 0.5 + r[0]) % 1; const x = ox + (r[1] - .5) * 12 + age * 4, z = oz + (r[2] - .5) * 9; pe.setXYZ(i, x, hMount(x, z) + 0.3 + age * 6 * r[3], z); } pe.needsUpdate = true;
  EMBER.material.uniforms.uOp.value = amt; EMBER.material.uniforms.uT.value = t; }
