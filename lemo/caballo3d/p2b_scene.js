// ===================================================================================
// CELL: inside a horse muscle cell — mitochondria, H2S molecules, SQOR enzymes
// ===================================================================================
const mixc = (a, b, k) => a.map((v, i) => lerp(v, b[i], clamp(k)));
const CELL = new THREE.Group(); scene.add(CELL);
const CELL_BG = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 }, uDim: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uT, uDim; varying vec3 vD; void main(){ float n = fbm(vD*3.0 + vec3(0.,0.,uT*0.03)); vec3 c = mix(vec3(0.10,0.025,0.03), vec3(0.32,0.09,0.07), 0.5+0.5*n);
    c += vec3(0.25,0.08,0.03)*pow(max(0.,fbm(vD*7.0-uT*0.02)),2.0); c *= 1.0 - 0.55*uDim; gl_FragColor = vec4(c,1.); }` }));
CELL.add(CELL_BG);
CELL.add(new THREE.HemisphereLight('#ffb59a', '#3a0d10', 1.1));
const CKEY = new THREE.PointLight('#ffd2a8', 40, 30, 1.6); CKEY.position.set(3, 4, 5); CELL.add(CKEY);
const CRIM = new THREE.DirectionalLight('#7fb4ff', 1.2); CRIM.position.set(-4, 2, -5); CELL.add(CRIM);
// muscle fibres (background): long striated cylinders
const FIB_TEX = canvasTex(64, 512, (x, w, h) => { x.fillStyle = '#7a2420'; x.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { x.fillStyle = 'rgba(255,170,150,.35)'; x.fillRect(0, y, w, 6); x.fillStyle = 'rgba(40,0,0,.35)'; x.fillRect(0, y + 9, w, 3); } });
FIB_TEX.wrapS = FIB_TEX.wrapT = THREE.RepeatWrapping; FIB_TEX.repeat.set(2, 18);
const FIB_MAT = new THREE.MeshStandardMaterial({ map: FIB_TEX, roughness: 0.55, color: '#ffffff', emissive: '#300808' });
{ const R = mulberry(21); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 60, 24, 1, true), FIB_MAT); const a = R() * TAU, r = 10 + R() * 8; m.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.7, -6); m.rotation.set(Math.PI / 2 + (R() - .5) * 0.25, 0, (R() - .5) * 0.25); m.scale.setScalar(0.8 + R() * 0.8); CELL.add(m); } }
// mitochondrion: translucent outer membrane (fresnel shell) + folded cristae inside (emissive with energy)
function makeMito(len = 2.6, rad = 0.85) {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CapsuleGeometry(rad, len, 16, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uE: { value: 1 }, uT: { value: 0 } },
    vertexShader: `varying vec3 vN, vV, vP; void main(){ vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: NOISE + `uniform float uE, uT; varying vec3 vN, vV, vP; void main(){ float f = pow(1.0-abs(dot(vN,vV)), 2.2); float n = 0.5+0.5*snoise(vP*2.5+uT*0.2);
      vec3 c = mix(vec3(0.9,0.35,0.25), vec3(1.0,0.75,0.4), n); float a = 0.18 + 0.75*f; gl_FragColor = vec4(c*(0.25+0.7*f)*(0.4+0.6*uE), a); }` }));
  shell.rotation.z = Math.PI / 2; g.add(shell);
  const cm = new THREE.MeshStandardMaterial({ color: '#d35a3a', emissive: '#ff8a2a', emissiveIntensity: 1.0, roughness: 0.5, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const x = -len / 2 - rad * 0.4 + (i + 0.5) / 9 * (len + rad * 0.8); const rr = Math.sqrt(Math.max(0.05, 1 - Math.pow(Math.max(0, Math.abs(x) - len / 2) / rad, 2))) * rad * 0.82;
    const pg = new THREE.PlaneGeometry(rr * 1.7, rr * 1.2, 20, 12); const p = pg.attributes.position; for (let k = 0; k < p.count; k++) { const y = p.getY(k), z = p.getX(k); p.setZ(k, 0.12 * Math.sin(y * 6 + i) * Math.cos(z * 3)); } pg.computeVertexNormals();
    const pl = new THREE.Mesh(pg, cm); pl.position.x = x; pl.rotation.y = Math.PI / 2 + (i % 2 ? 0.12 : -0.12); g.add(pl); }
  const core = new THREE.Mesh(new THREE.CapsuleGeometry(rad * 0.7, len * 0.95, 8, 20), new THREE.MeshBasicMaterial({ color: '#ff9a3a', transparent: true, opacity: 0.25, blending: THREE.AdditiveBlending, depthWrite: false })); core.rotation.z = Math.PI / 2; g.add(core);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMaterial('#ffa040', 0.25)); glow.scale.set(len * 2.6, len * 2.0, 1); g.add(glow);
  g.userData = { setE(e, t) { shell.material.uniforms.uE.value = e; shell.material.uniforms.uT.value = t; cm.emissiveIntensity = 0.08 + 0.8 * e; cm.color.setRGB(0.83 * (0.45 + 0.55 * e), 0.35 * (0.4 + 0.6 * e), 0.23 * (0.6 + 0.4 * e)); core.material.opacity = 0.02 + 0.12 * e; glow.material.uniforms.uI.value = 0.02 + 0.22 * e; } };
  return g;
}
const MITO = makeMito(); CELL.add(MITO);
const MITOS = []; { const R = mulberry(8); for (let i = 0; i < 7; i++) { const m = makeMito(1.6 + R() * 1.4, 0.55 + R() * 0.3); const a = i / 7 * TAU + R(); m.position.set(Math.cos(a) * (5 + R() * 3), (R() - .5) * 5, Math.sin(a) * (4 + R() * 3) - 4); m.rotation.set(R() * 3, R() * 3, R() * 3); CELL.add(m); MITOS.push(m); } }
// H2S molecules: instanced S (yellow) + 2 H (white), 92° apart
const NMOL = 160;
const S_MESH = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 20, 14), new THREE.MeshStandardMaterial({ color: '#f2d23a', roughness: 0.3, emissive: '#5a4200', envMap: ENV, envMapIntensity: 0.8 }), NMOL);
const H_MESH = new THREE.InstancedMesh(new THREE.SphereGeometry(0.095, 16, 12), new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 0.3, envMap: ENV, envMapIntensity: 0.8 }), NMOL * 2);
const B_MESH = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), new THREE.MeshStandardMaterial({ color: '#d8c68a', roughness: 0.4 }), NMOL * 2);
[S_MESH, H_MESH, B_MESH].forEach(m => { m.frustumCulled = false; CELL.add(m); });
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V3(), _s = V3(1, 1, 1);
const HA = [V3(Math.cos(0.8), Math.sin(0.8), 0), V3(Math.cos(0.8 + 1.606), Math.sin(0.8 + 1.606), 0)]; // 92° bond angle
function placeMol(i, p, rot, sc = 1) { _q.setFromEuler(_e.set(rot.x, rot.y, rot.z)); _s.setScalar(sc); _m4.compose(p, _q, _s); S_MESH.setMatrixAt(i, _m4);
  for (let k = 0; k < 2; k++) { const d = HA[k].clone().applyQuaternion(_q); _m4.compose(_v.copy(p).addScaledVector(d, 0.27 * sc), _q, _s); H_MESH.setMatrixAt(i * 2 + k, _m4);
    const bq = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d); _m4.compose(_v.copy(p).addScaledVector(d, 0.13 * sc), bq, V3(sc, 0.26 * sc, sc)); B_MESH.setMatrixAt(i * 2 + k, _m4); } }
function hideMol(i) { _m4.makeScale(0, 0, 0); S_MESH.setMatrixAt(i, _m4); H_MESH.setMatrixAt(i * 2, _m4); H_MESH.setMatrixAt(i * 2 + 1, _m4); B_MESH.setMatrixAt(i * 2, _m4); B_MESH.setMatrixAt(i * 2 + 1, _m4); }
function molsDone() { S_MESH.instanceMatrix.needsUpdate = H_MESH.instanceMatrix.needsUpdate = B_MESH.instanceMatrix.needsUpdate = true; }
const MOLR = Array.from({ length: NMOL }, (_, i) => { const R = mulberry(i * 13 + 2); return { p: V3((R() - .5) * 14, (R() - .5) * 10, (R() - .5) * 8 - 1), v: V3(R() - .5, R() - .5, R() - .5).normalize(), w: V3(R() * 2, R() * 2, R() * 2), ph: R(), sp: 0.3 + R() * 0.5 }; });
const ENZ = [];
// mode: 'drift' | 'feed' (flow into MITO) | 'swarm' (cover MITO) | 'eat' (into enzymes); n = how many visible
function molecules(t, mode, n, k = 1) {
  for (let i = 0; i < NMOL; i++) { if (i >= n) { hideMol(i); continue; } const M = MOLR[i]; const rot = V3(M.w.x * t, M.w.y * t, M.w.z * t);
    let p = M.p.clone().addScaledVector(M.v, Math.sin(t * M.sp + M.ph * 6) * 0.6); let sc = 1;
    if (mode === 'feed') { const u = (t * 0.35 * M.sp + M.ph) % 1; const tg = MITO.position.clone().add(V3((M.ph - .5) * 2.4, (((i * 7) % 5) / 5 - .4) * 1.2, 0)); p.lerp(tg, ss(u)); sc = 1 - ss(seg(u, 0.82, 1)); }
    if (mode === 'swarm') { const a = M.ph * TAU + t * 0.3 * (i % 2 ? 1 : -1), b = ((i * 0.618) % 1) * Math.PI; const tg = MITO.position.clone().add(V3(Math.cos(a) * Math.sin(b) * 2.4, Math.cos(b) * 1.15, Math.sin(a) * Math.sin(b) * 1.15)); p.lerp(tg, k); }
    if (mode === 'eat') { const e = ENZ[i % ENZ.length]; const u = (t * 0.3 * M.sp + M.ph) % 1; const tg = e.position.clone().add(V3(0.35, 0.15, 0.45)); p.lerp(tg, ss(u)); sc = 1 - ss(seg(u, 0.8, 0.95)); }
    placeMol(i, p, rot, sc); }
  molsDone(); }
// energy sparks (additive) around MITO
const SPARKS = pointCloud(700, i => { const R = mulberry(i * 3 + 9); return { p: [(R() - .5) * 5, (R() - .5) * 2.2, (R() - .5) * 2.2], c: [1, 0.7, 0.3], s: 0.4 + R() }; }, 0.04, 0.35); CELL.add(SPARKS);
// SQOR enzymes: lumpy protein blobs with a cleft
const ENZ_MAT = new THREE.MeshStandardMaterial({ roughness: 0.5, emissive: '#06262a', envMap: ENV, envMapIntensity: 0.25, vertexColors: true });
for (let e = 0; e < 3; e++) { const g = new THREE.SphereGeometry(0.75, 96, 64); const p = g.attributes.position; const col = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const n = V3(p.getX(i), p.getY(i), p.getZ(i)).normalize(); const blob = 0.22 * jfbm(n.x * 2.4 + e, n.y * 2.4, n.z * 2.4, 3) + 0.08 * jfbm(n.x * 7, n.y * 7 + e, n.z * 7, 2);
    const cleft = Math.exp(-((n.x - 0.45) ** 2 + (n.y - 0.2) ** 2 + (n.z - 0.6) ** 2) * 6) * 0.45; const v = n.clone().multiplyScalar(0.75 * (1 + blob - cleft)); p.setXYZ(i, v.x, v.y, v.z); col.set(mixc(hex('#1fa892'), hex('#6a3cc0'), 0.5 + 0.5 * jfbm(n.x * 3, n.y * 3, n.z * 3 + e, 2)), i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, ENZ_MAT); CELL.add(m); ENZ.push(m); }

// ===================================================================================
// DNA: double helix with the duplicated Cars1 gene
// ===================================================================================
const DNA = new THREE.Group(); scene.add(DNA);
DNA.add(new THREE.HemisphereLight('#a8c8ff', '#0a0f1e', 1.0)); const DKEY = new THREE.PointLight('#ffffff', 50, 40, 1.5); DKEY.position.set(4, 3, 6); DNA.add(DKEY);
const DNA_BG = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uT: { value: 0 } },
  vertexShader: `varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: NOISE + `uniform float uT; varying vec3 vD; void main(){ float n = fbm(vD*2.5+uT*0.02); vec3 c = mix(vec3(0.01,0.02,0.05), vec3(0.04,0.10,0.2), 0.5+0.5*n); gl_FragColor = vec4(c,1.); }` }));
DNA.add(DNA_BG);
const BB_MAT = new THREE.MeshStandardMaterial({ color: '#6fa8ff', roughness: 0.3, emissive: '#0b2a66', envMap: ENV, envMapIntensity: 0.8 });
const RUNG_COLS = ['#ff5a6a', '#43d17a', '#ffd04a', '#4ab8ff'].map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, emissive: c, emissiveIntensity: 0.15 }));
const GENE_MAT = new THREE.MeshStandardMaterial({ color: '#ffb43a', roughness: 0.35, emissive: '#c86a10', emissiveIntensity: 0 });
const COPY_MAT = new THREE.MeshStandardMaterial({ color: '#ffd84a', roughness: 0.35, emissive: '#b08000', emissiveIntensity: 0.4 });
function helix(nTurns, perTurn, R0, pitch, y0, geneRange, matGene, matB) {
  const g = new THREE.Group(); const N = nTurns * perTurn; const sph = new THREE.SphereGeometry(0.17, 14, 10); const cyl = new THREE.CylinderGeometry(0.06, 0.06, 1, 8);
  for (let i = 0; i < N; i++) { const a = i / perTurn * TAU, y = y0 + i / perTurn * pitch; const inGene = geneRange && i >= geneRange[0] && i < geneRange[1];
    const p1 = V3(Math.cos(a) * R0, y, Math.sin(a) * R0), p2 = V3(Math.cos(a + Math.PI * 0.8) * R0, y, Math.sin(a + Math.PI * 0.8) * R0);
    for (const p of [p1, p2]) { const s = new THREE.Mesh(sph, inGene ? matGene : matB); s.position.copy(p); g.add(s); }
    const mid = p1.clone().add(p2).multiplyScalar(0.5); const d = p2.clone().sub(p1); for (const [a0, col] of [[p1, i % 4], [p2, (i + 2) % 4]]) { const c = new THREE.Mesh(cyl, inGene ? matGene : RUNG_COLS[col]); c.position.copy(a0.clone().lerp(mid, 0.5)); c.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); c.scale.set(1.4, d.length() / 2, 1.4); g.add(c); }
    if (i < N - 1) for (const off of [0, Math.PI * 0.8]) { const b = i + 1, ab = b / perTurn * TAU, yb = y0 + b / perTurn * pitch; const q1 = V3(Math.cos(a + off) * R0, y, Math.sin(a + off) * R0), q2 = V3(Math.cos(ab + off) * R0, yb, Math.sin(ab + off) * R0);
      const c = new THREE.Mesh(cyl, inGene && b < geneRange[1] ? matGene : matB); c.position.copy(q1).lerp(q2, 0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), q2.clone().sub(q1).normalize()); c.scale.set(1.6, q1.distanceTo(q2), 1.6); g.add(c); } }
  return g;
}
const HELIX = helix(7, 10, 0.9, 3.4, -12, [40, 50], GENE_MAT, BB_MAT); DNA.add(HELIX);
const GENE_Y0 = -12 + 4 * 3.4, GENE_Y1 = GENE_Y0 + 3.4; // gene span (local y)
const COPY = helix(1, 10, 0.9, 3.4, 0, [0, 10], COPY_MAT, COPY_MAT); COPY.visible = false; DNA.add(COPY);
const DSPARK = pointCloud(500, i => { const R = mulberry(i * 7 + 1); return { p: [(R() - .5) * 40, (R() - .5) * 30, -R() * 30 - 5], c: [0.6, 0.8, 1], s: 0.4 + R() }; }, 0.06, 0.7); DNA.add(DSPARK);
// sulfur compounds emitted by the copy (small yellow spheres)
const SULF = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 14, 10), new THREE.MeshStandardMaterial({ color: '#f2d23a', emissive: '#806000', emissiveIntensity: 0.4, roughness: 0.3 }), 80); SULF.frustumCulled = false; DNA.add(SULF);

// ===================================================================================
// LAB: a culture dish of horse cells under the microscope light
// ===================================================================================
const LAB = new THREE.Group(); scene.add(LAB);
LAB.add(new THREE.HemisphereLight('#cfe3ff', '#20242c', 0.7));
const LSPOT = new THREE.SpotLight('#eaf3ff', 22, 20, 0.55, 0.6, 1.5); LSPOT.position.set(0, 6, 0.5); LAB.add(LSPOT); LAB.add(LSPOT.target);
const BENCH = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#1d2228', roughness: 0.35, metalness: 0.2 })); BENCH.rotation.x = -Math.PI / 2; LAB.add(BENCH);
const DISH = new THREE.Group(); LAB.add(DISH);
{ const glass = new THREE.MeshPhysicalMaterial({ color: '#dff2ff', roughness: 0.05, metalness: 0, transparent: true, opacity: 0.28, envMap: ENV, envMapIntensity: 2.5, side: THREE.DoubleSide });
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(2, 2, 0.45, 64, 1, true), glass); wall.position.y = 0.225; DISH.add(wall);
  const med = new THREE.Mesh(new THREE.CylinderGeometry(1.97, 1.97, 0.16, 64), new THREE.MeshStandardMaterial({ color: '#d84a62', roughness: 0.15, transparent: true, opacity: 0.45, envMap: ENV, envMapIntensity: 0.6 })); med.position.y = 0.09; DISH.add(med);
  const cg = new THREE.SphereGeometry(0.05, 10, 8); cg.scale(1, 0.35, 1); const cm = new THREE.MeshStandardMaterial({ color: '#ffd9b8', roughness: 0.45, emissive: '#ff8a40', emissiveIntensity: 0.12 });
  const cells = new THREE.InstancedMesh(cg, cm, 900); const R = mulberry(5); for (let i = 0; i < 900; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 1.85; _m4.compose(V3(Math.cos(a) * r, 0.03, Math.sin(a) * r), _q.setFromEuler(_e.set(0, R() * 3, 0)), V3(0.6 + R(), 1, 0.5 + R() * 1.5)); cells.setMatrixAt(i, _m4); } DISH.add(cells);
  const lid = new THREE.Mesh(new THREE.TorusGeometry(2.0, 0.03, 8, 64), glass); lid.rotation.x = Math.PI / 2; lid.position.y = 0.45; DISH.add(lid); }
const OBJ = new THREE.Group(); { const met = new THREE.MeshStandardMaterial({ color: '#c9ccd2', metalness: 0.9, roughness: 0.25, envMap: ENV, envMapIntensity: 1.5 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.6, 32), met); OBJ.add(b);
  const r = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 32), new THREE.MeshStandardMaterial({ color: '#d33', roughness: 0.4 })); r.position.y = -0.4; OBJ.add(r); const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.3, 32), met); tip.position.y = -0.95; OBJ.add(tip); }
OBJ.position.set(0.5, 2.4, -0.3); LAB.add(OBJ);
// a gas aura that drifts off the galloping horse (sulfur glints) — lives in the arena
const GAS = pointCloud(700, i => { const R = mulberry(i * 17 + 3); return { p: [R(), R(), R()], c: [1.0, 0.86, 0.25], s: 0.4 + R() }; }, 0.05, 0.8); ARENA.add(GAS);
const GASR = Array.from({ length: 700 }, (_, i) => { const R = mulberry(i * 31 + 7); return [R(), R(), R(), R()]; });
