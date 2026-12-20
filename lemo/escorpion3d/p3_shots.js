// ---------------- shots ----------------
const LOOP = 58.6;
const GROUPS = { BANK, MUSEUM };
function show(...names) { for (const [k, g] of Object.entries(GROUPS)) g.visible = names.includes(k); }
function bank(t) { show('BANK'); scene.fog = FOG_B; scene.background = new THREE.Color('#d9cdb6'); renderer.toneMappingExposure = 1.0; bloom.strength = 0.18; WATER.userData.uT && (WATER.userData.uT.value = t); HAZE.material.uniforms.uT.value = t; HAZE.material.uniforms.uDrift.value = 0.05;
  SCO.visible = true; MODERN.visible = false; GUITAR.visible = false; LOUSE.visible = false; CSH.visible = true; }
function museum(t) { show('MUSEUM'); scene.fog = null; scene.background = new THREE.Color('#0d0a08'); renderer.toneMappingExposure = 1.05; bloom.strength = 0.25; DUSTM.material.uniforms.uT.value = t; DUSTM.material.uniforms.uDrift.value = 0.04;
  GHOST.visible = false; LGHOST.visible = false; CARD2.visible = false; DR.position.z = 0; }
const V_WALK = 0.16; const FOG_AIR = new THREE.Fog('#d9cdb6', 60, 650);
// hook / loop shot (τ may be negative for the loop end)
function runShot(tau) { const x = -0.55 + V_WALK * tau; scoAt(SCO, x, 0, 0, { t: tau + 50, v: V_WALK, curl: 1, sway: 1, open: 0.4, raise: 0.15, palpSpread: 0.2 }); sunAt(x, 0);
  const k = eo(clamp((tau + 0.3) / 3.2)); const hx = x + 0.15;
  const p = V3(hx + lerp(1.3, 1.0, k), lerp(0.9, 0.7, k), lerp(1.3, 1.02, k)).add(shake(tau, 0.003)); lookV(p, V3(hx + 0.12, 0.0, 0.08), 44);
  // the guitar slides in alongside at τ = 1.3
  const g = ss(seg(tau, 1.25, 1.75)); GUITAR.visible = g > 0; if (g > 0) { const gx = -0.55 + V_WALK * 2.0 - 0.15; GUITAR.position.set(gx, hBank(gx, 0.38) + 0.01 + 0.25 * (1 - g), lerp(1.3, 0.38, g)); GUITAR.rotation.set(0, 0, 0); } }
function update(t) {
  // A — hook: the scorpion walks at us, a guitar for scale
  if (t < 3.06) { bank(t); runShot(t); return; }
  // B — "we mistook it for a woodlouse": high angle, then it turns into a woodlouse
  if (t < 6.6) { bank(t); const x = -0.55 + V_WALK * 3.06; const sw = t > 5.45; const k = ss(seg(t, 3.06, 6.6));
    scoAt(SCO, x, 0, 0, { t: t + 50, v: sw ? 0 : 0.05, curl: 1, sway: 1, open: 0.5, raise: 0.1 }); sunAt(x, 0); SCO.visible = !sw;
    if (sw) { LOUSE.visible = true; const p = eo(seg(t, 5.45, 5.75)); LOUSE.position.set(x, hBank(x, 0) + 0.06, 0); LOUSE.scale.set(p, 1.15 * p, p); LOUSE.rotation.y = 0.0; CSH.visible = true; }
    lookV(V3(x + lerp(0.9, 0.7, k), lerp(1.35, 1.15, k), lerp(0.85, 0.7, k)), V3(x + 0.08, 0.02, 0), 40); return; }
  // C — 415 million years ago, before trees: aerial over the floodplain
  if (t < 14.1) { bank(t); scene.fog = FOG_AIR; scoAt(SCO, 0, 0, 0.3, { t, v: 0.1, curl: 1 }); sunAt(0, 0, 4); const k = ss(seg(t, 6.6, 14.1));
    lookV(V3(lerp(-60, -6, k), lerp(42, 3.2, k), lerp(55, 8, k)), V3(lerp(-10, 0, k), 0, lerp(-6, 0, k)), lerp(50, 42, k)); return; }
  // D — about a metre; then the biggest living scorpion walks in (~23 cm)
  if (t < 18.8) { bank(t); scoAt(SCO, 0, 0, 0, { t, v: 0, curl: 0.55, sway: 0.5, open: 0.2, raise: 0, palpSpread: 0 }); sunAt(0, 0);
    const m = seg(t, 15.9, 17.3); MODERN.visible = t > 15.9; scoAt(MODERN, lerp(-0.35, 0.05, eo(m)), 0.42, 0, { t: t * 1.6, v: m < 1 ? 0.3 : 0, curl: 1, open: 0.3 });
    const k = ss(seg(t, 14.1, 18.8)); lookV(V3(lerp(0.1, 0.12, k), lerp(0.8, 0.95, k), lerp(3.4, 3.2, k)), V3(0.1, 0.02, 0.2), 46); return; }
  // E — one pincer > 16 cm: close-up with snapping chela
  if (t < 22.24) { bank(t); scoAt(SCO, 0, 0, 0, { t, v: 0, curl: 0.6, open: 1.0, raise: 0.2, palpSpread: 0.1 }); sunAt(0, 0, 0.8);
    const k = ss(seg(t, 18.8, 22.24)); lookV(V3(lerp(0.98, 0.9, k), lerp(0.36, 0.3, k), lerp(0.72, 0.62, k)), V3(0.62, 0.06, 0.1), 40); return; }
  // F — "but the strange part comes now": whip orbit
  if (t < 23.98) { bank(t); scoAt(SCO, 0, 0, 0, { t, v: 0, curl: 1, open: 0.5, raise: 0.4 }); sunAt(0, 0); const k = eio(seg(t, 22.24, 23.98)); const a = lerp(0.6, 0.6 + 2.6, k);
    lookV(V3(0.15 + Math.cos(a) * 1.3, lerp(0.35, 0.9, k), Math.sin(a) * 1.3), V3(0.15, 0.1, 0), 40, 0.15 * Math.sin(k * Math.PI)); renderer.toneMappingExposure = 1.0 - 0.5 * ss(seg(t, 23.4, 23.98)); return; }
  // G — the drawer: fragments without a tail, 1871 "giant crustacean"
  if (t < 32.7) { museum(t); const k = ss(seg(t, 23.98, 32.7));
    const lg = ss(seg(t, 30.9, 31.6)) * (1 - ss(seg(t, 32.4, 32.7))); LGHOST.visible = lg > 0; ghostOp(LGHOST, lg * (0.8 + 0.2 * Math.sin(t * 5)));
    if (t < 26.68) { const kk = ss(seg(t, 23.98, 26.68)); lookV(V3(lerp(-0.7, -0.25, kk), lerp(0.75, 0.95, kk), lerp(0.75, 0.85, kk)), V3(lerp(-0.1, 0.12, kk), 0.0, 0.05), 40); }
    else if (t < 30.0) { const kk = ss(seg(t, 26.68, 30.0)); lookV(V3(lerp(0.75, 0.6, kk), lerp(0.62, 0.55, kk), lerp(0.95, 0.85, kk)), V3(lerp(0.4, 0.45, kk), 0.0, 0.22), 38); }
    else { const kk = ss(seg(t, 30.0, 32.7)); lookV(V3(lerp(0.1, 0.08, kk), lerp(1.45, 1.3, kk), lerp(0.9, 0.75, kk)), V3(0.1, 0, 0.05), 42); } return; }
  // H — more than a century in the Natural History Museum: pull back, drawer closes a bit, dust
  if (t < 36.46) { museum(t); const k = ss(seg(t, 32.7, 36.46)); DR.position.z = 0; lookV(V3(lerp(0.08, 0.4, k), lerp(1.3, 1.7, k), lerp(0.75, 2.3, k)), V3(0.08, lerp(0, -0.3, k), 0), 42); return; }
  // I — compared with better-preserved fossils → it's a scorpion
  if (t < 44.68) { museum(t); const g = ss(seg(t, 37.0, 39.4)); GHOST.visible = g > 0; ghostOp(GHOST, g * (0.85 + 0.15 * Math.sin(t * 4)));
    GHOST.position.set(FOSSIL.position.x, FOSSIL.position.y + 0.25 * (1 - g), FOSSIL.position.z); GHOST.userData.update({ t, v: 0, curl: lerp(0.15, 0.15, g), open: 0, palpSpread: 0.6, flat: 1 });
    CARD2.visible = t > 41.8; CARD2.position.y = 0.004 + 0.05 * (1 - eo(seg(t, 41.8, 42.1)));
    const k = ss(seg(t, 36.46, 44.68)); lookV(V3(lerp(-0.1, 0.08, k), lerp(1.75, 1.55, k), lerp(1.1, 0.95, k)), V3(0.1, 0, 0.08), 44); return; }
  // J — why so big? almost no rivals on land: the scorpion alone in a vast floodplain, crane up
  if (t < 49.28) { bank(t); const x = -1.0 + 0.14 * (t - 44.68); scoAt(SCO, x, 0.2, 0.15, { t, v: 0.14, curl: 1, sway: 1, open: 0.3 }); sunAt(x, 0.2, 3);
    const k = ss(seg(t, 44.68, 49.28)); lookV(V3(x + lerp(1.2, 3.5, k), lerp(0.25, 3.8, k), lerp(1.4, 6.5, k)), V3(x + 0.2, 0.05, 0.1), lerp(38, 44, k)); return; }
  // K — the question: it faces us, pedipalps raised
  if (t < 52.44) { bank(t); scoAt(SCO, 0, 0, 0, { t, v: 0, curl: 1, sway: 1, open: 0.8, raise: 0.6 * ss(seg(t, 49.3, 50.0)), palpSpread: 0.5 }); sunAt(0, 0);
    const k = ss(seg(t, 49.28, 52.44)); lookV(V3(lerp(1.5, 1.25, k), lerp(0.3, 0.26, k), lerp(0.1, 0.05, k)), V3(0.28, 0.1, 0), 36); return; }
  // L — subscribe: slow orbit, then back to the opening shot (loop)
  if (t < 56.0) { bank(t); scoAt(SCO, 0, 0, 0, { t, v: 0, curl: 1, sway: 1, open: 0.3, raise: 0.1 }); sunAt(0, 0); const k = ss(seg(t, 52.44, 56.0)); const a = lerp(0.9, 1.6, k);
    lookV(V3(0.2 + Math.cos(a) * 1.5, lerp(0.7, 0.5, k), Math.sin(a) * 1.5), V3(0.2, 0.08, 0), 40); return; }
  bank(t); runShot(t - LOOP);
}
