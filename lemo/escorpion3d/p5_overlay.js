// ---------------- overlay ----------------
const _box = new THREE.Box3();
function boxOf(obj) { obj.updateMatrixWorld(true); _box.makeEmpty(); obj.traverse(m => { if (m.isMesh && m.visible) { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); _box.union(b); } }); return _box.clone(); }
function overlay(t) { const x = OX; x.clearRect(0, 0, W, H);
  // hook (and loop end)
  if (t < 3.04 || t > LOOP - 0.45) { const a = t < 3.04 ? fadeOut(t, 2.85, 0.2) : ss(seg(t, LOOP - 0.45, LOOP - 0.05)); const pop = t < 3.04 ? 0.9 + 0.1 * eo(seg(t, 0, 0.25)) + 0.04 * t / 3 : 1; topShade(x, a, 820);
    x.save(); x.translate(W / 2, 340); x.scale(pop, pop); big(x, '1 METRO', 0, 0, 240, '#fff', a); x.restore(); shadowText(x, 'de escorpión', W / 2, 460, '800 66px Mont', YEL, 'center', a);
    const g = t < 3.04 ? fadeIn(t, 1.35, .2) : a; pill(x, a * g, '= una guitarra', W / 2, 580, 54, AMB); }
  if (t > 3.06 && t < 6.6) { const a = fadeIn(t, 3.08, .15) * fadeOut(t, 6.4); topShade(x, a, 640); big(x, '+ DE UN SIGLO', W / 2, 300, 130, '#fff', a); shadowText(x, 'creyendo que era…', W / 2, 410, '800 62px Mont', YEL, 'center', a * fadeIn(t, 3.9, .2));
    stamp(x, t, 5.5, 6.4, '¿UNA COCHINILLA?', W / 2, 1180, 104, RED, -0.07); }
  if (t > 6.6 && t < 9.58) { const a = fadeIn(t, 6.62, .15) * fadeOut(t, 9.4, .15); topShade(x, a, 640); const v = Math.round(415 * (1 - Math.pow(1 - seg(t, 6.7, 8.2), 2.4)));
    big(x, `${v} MILLONES`, W / 2, 320, 150, '#fff', a); shadowText(x, 'de años', W / 2, 425, '800 66px Mont', YEL, 'center', a); }
  if (t > 9.58 && t < 11.54) { const a = fadeIn(t, 9.6, .15) * fadeOut(t, 11.4, .15); topShade(x, a, 640); big(x, 'ANTES DE', W / 2, 300, 130, '#fff', a); big(x, 'LOS ÁRBOLES', W / 2, 430, 130, YEL, a * fadeIn(t, 10.75, .15)); pill(x, a, 'Devónico inferior', W / 2, 1300, 46, '#fff'); }
  if (t > 11.54 && t < 14.08) { const a = fadeIn(t, 11.56, .2) * fadeOut(t, 13.9, .15); topShade(x, a, 640); shadowText(x, 'lo que hoy es', W / 2, 270, '800 62px Mont', '#fff', 'center', a); big(x, 'GRAN BRETAÑA', W / 2, 400, 130, YEL, a * fadeIn(t, 12.9, .2)); shadowText(x, 'Inglaterra y Gales', W / 2, 480, '600 44px Inter', '#fff', 'center', a * fadeIn(t, 13.1, .2)); }
  if (t > 14.1 && t < 18.8) { const a = fadeIn(t, 14.12, .2) * fadeOut(t, 18.6, .15); topShade(x, a, 660);
    if (t < 16.05) { const b = fadeOut(t, 15.9, .15); shadowText(x, 'Praearcturus gigas', W / 2, 290, 'italic 900 100px Mont', '#fff', 'center', a * b); big(x, '≈ 1 METRO', W / 2, 420, 120, YEL, a * b * fadeIn(t, 15.28, .15)); }
    else { const b = fadeIn(t, 16.08, .15); big(x, '× 4', W / 2, 330, 210, AMB, a * b); shadowText(x, 'el escorpión más grande de hoy', W / 2, 440, '800 56px Mont', '#fff', 'center', a * b); }
    const bx = boxOf(SCO); const p0 = toScreen(V3(bx.min.x, 0.3, 0.0)), p1 = toScreen(V3(bx.max.x, 0.3, 0.0)); const k = eo(seg(t, 15.2, 15.9)); bracket(x, p0, p1, k * a, '');
    if (t > 16.6) { const pm = toScreen(MODERN.position.clone().add(V3(0.06, 0.07, 0))); marker(x, pm, '≈ 23 cm', a * fadeIn(t, 16.7, .2), 1, 0); } }
  if (t > 18.8 && t < 22.24) { const a = fadeIn(t, 18.82, .2) * fadeOut(t, 22.05, .15); topShade(x, a, 640); big(x, 'UNA PINZA', W / 2, 290, 130, '#fff', a); big(x, '+ DE 16 cm', W / 2, 430, 140, AMB, a * fadeIn(t, 20.5, .15));
    const P = SCO.userData.palp[1]; P.wr.updateMatrixWorld(true); const p0 = toScreen(P.wr.localToWorld(V3(0.0, 0.07, 0))), p1 = toScreen(P.wr.localToWorld(V3(0.24, 0.07, 0))); bracket(x, p0, p1, eo(seg(t, 20.4, 21.0)) * a, ''); }
  if (t > 22.24 && t < 23.98) { const a = fadeIn(t, 22.26, .12) * fadeOut(t, 23.8, .12); topShade(x, a, 600); big(x, 'LO RARO', W / 2, 310, 150, '#fff', a); big(x, 'VIENE AHORA', W / 2, 450, 120, YEL, a); }
  if (t > 23.98 && t < 26.68) { const a = fadeIn(t, 24.0, .15) * fadeOut(t, 26.5, .15); topShade(x, a, 600); big(x, 'A TROZOS', W / 2, 300, 140, '#fff', a); big(x, 'Y SIN COLA', W / 2, 440, 130, YEL, a * fadeIn(t, 25.85, .15)); }
  if (t > 26.68 && t < 30.9) { const a = fadeIn(t, 26.7, .15) * fadeOut(t, 30.75, .15); topShade(x, a, 640); big(x, '1871', W / 2, 340, 220, '#fff', a); shadowText(x, '«un crustáceo gigante»', W / 2, 460, '800 64px Mont', YEL, 'center', a * fadeIn(t, 29.5, .2)); }
  if (t > 30.9 && t < 32.7) { const a = fadeIn(t, 30.92, .15) * fadeOut(t, 32.55, .12); topShade(x, a, 640); big(x, '¿PARIENTE DE', W / 2, 290, 120, '#fff', a); big(x, 'LAS COCHINILLAS?', W / 2, 410, 120, AMB, a); pill(x, a, 'la lectura de 1871', W / 2, 1300, 44, AMB); }
  if (t > 32.7 && t < 36.46) { const a = fadeIn(t, 32.72, .15) * fadeOut(t, 36.3, .15); topShade(x, a, 680); const v = Math.round(150 * (1 - Math.pow(1 - seg(t, 32.8, 34.6), 2.2)));
    big(x, `+${v} AÑOS`, W / 2, 330, 190, '#fff', a); shadowText(x, 'en un cajón del Museo de', W / 2, 440, '800 56px Mont', YEL, 'center', a * fadeIn(t, 34.3, .2)); shadowText(x, 'Historia Natural de Londres', W / 2, 510, '800 56px Mont', YEL, 'center', a * fadeIn(t, 34.5, .2)); }
  if (t > 36.46 && t < 41.8) { const a = fadeIn(t, 36.5, .15) * fadeOut(t, 41.6, .15); topShade(x, a, 620); big(x, 'COMPARADO', W / 2, 290, 120, '#fff', a); shadowText(x, 'con fósiles mejor conservados', W / 2, 390, '800 56px Mont', '#9fe6ff', 'center', a * fadeIn(t, 37.6, .2)); }
  if (t > 41.8 && t < 44.68) { const a = fadeOut(t, 44.5, .15); topShade(x, a, 600); stamp(x, t, 41.8, 44.5, 'ES UN ESCORPIÓN', W / 2, 330, 120, GRN, -0.06); big(x, 'el más grande conocido', W / 2, 470, 70, YEL, a * fadeIn(t, 42.8, .2)); }
  if (t > 44.68 && t < 49.28) { const a = fadeIn(t, 44.7, .15) * fadeOut(t, 49.1, .15); topShade(x, a, 640);
    if (t < 46.0) big(x, '¿POR QUÉ TAN GRANDE?', W / 2, 340, 120, '#fff', a * fadeOut(t, 45.85, .12));
    else { const b = fadeIn(t, 46.02, .15); big(x, 'CASI SIN', W / 2, 300, 140, '#fff', a * b); big(x, 'RIVALES', W / 2, 440, 140, YEL, a * fadeIn(t, 48.2, .15)); pill(x, a * fadeIn(t, 47.3, .2), 'aún no había vertebrados en tierra', W / 2, 1300, 40, '#fff'); } }
  if (t > 49.28 && t < 52.44) { const a = fadeIn(t, 49.3, .2) * fadeOut(t, 52.3, .15); topShade(x, a, 640); big(x, '¿TE LO ENCONTRARÍAS', W / 2, 290, 100, '#fff', a); big(x, 'EN EL CAMPO?', W / 2, 410, 120, YEL, a);
    const b = fadeIn(t, 51.15, .15); pill(x, a * b, 'SÍ', W / 2 - 170, 1290, 78, GRN); pill(x, a * fadeIn(t, 51.45, .15), 'NO', W / 2 + 170, 1290, 78, RED); }
  if (t > 52.44 && t < LOOP - 0.5) { const a = fadeIn(t, 52.46) * fadeOut(t, LOOP - 0.75, .25); x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(90, 1180, 900, 170, 85); x.fill(); x.restore();
    shadowText(x, 'Cada día, un descubrimiento', W / 2, 1255, '800 50px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 1320, '600 42px Inter', YEL, 'center', a * fadeIn(t, 55.6)); }
  if (t > 3.06 || t < LOOP) shadowText(x, 'recreación 3D', W - 40, 1860, '600 28px Inter', 'rgba(255,255,255,.75)', 'right', 0.8);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay, SCO, bank, museum, scoAt, lookV, V3, composer, OX, GUITAR, MODERN, LOUSE, sunAt, hBank };
for (const tw of [1, 5, 8, 16, 20, 23, 27, 40, 46, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  bank(2); scoAt(SCO, 0, 0, 0.62, { t: 50, v: 0, curl: 1, sway: 0, open: 0.8, raise: 0.35, palpSpread: 0.3 }); sunAt(0, 0);
  GUITAR.visible = true; GUITAR.position.set(-0.32, hBank(-0.32, -0.42) + 0.01, -0.42); GUITAR.rotation.set(0, 0.45, 0);
  lookV(V3(1.3, 0.85, 1.1), V3(0.12, 0.3, -0.15), 50); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  big(x, 'MEDÍA', W / 2, 250, 170, '#fff'); big(x, '1 METRO', W / 2, 450, 240, YEL);
  shadowText(x, 'recreación 3D', W / 2, 1890, '600 30px Inter', '#fff', 'center');
};
