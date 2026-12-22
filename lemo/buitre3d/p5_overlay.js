// ---------------- overlay ----------------
const CYAN = '#7fe6ff';
function tileLabel(x, name, s, a, col) { const ms = TL.filter(m => m.userData.name === name); if (!ms.length || a <= 0) return; let cx = 0, cy = 0; for (const m of ms) { const p = toScreen(m.position); cx += p[0]; cy += p[1]; } cx /= ms.length; cy /= ms.length; pill(x, a, s, clamp(cx, 260, 820), clamp(cy + 30, 700, 1300), 50, col); }
function overlay(t) { const x = OX; x.clearRect(0, 0, W, H);
  // hook (and loop end): the strongest fact on screen from frame 0
  if (t < 4.62 || t > LOOP - 0.45) { const a = t < 4.62 ? fadeOut(t, 4.45, 0.17) : ss(seg(t, LOOP - 0.45, LOOP - 0.05)); const pop = t < 4.62 ? 0.92 + 0.08 * eo(seg(t, 0, 0.25)) + 0.03 * t / 4.6 : 0.92; topShade(x, a, 820);
    x.save(); x.translate(W / 2, 300); x.scale(pop, pop); big(x, 'ADN DE', 0, 0, 150, '#fff', a); big(x, 'CACHALOTE', 0, 165, 170, YEL, a); x.restore();
    pill(x, a * (t < 4.62 ? fadeIn(t, 0.9, .2) : 1), 'en un buitre de la selva', W / 2, 610, 50, '#fff'); }
  if (t > 4.68 && t < 7.84) { const a = fadeIn(t, 4.7, .15) * fadeOut(t, 7.65, .15); topShade(x, a, 640); big(x, '¿UNA BALLENA', W / 2, 300, 130, '#fff', a); big(x, 'EN LA JUNGLA?', W / 2, 440, 130, YEL, a * fadeIn(t, 6.6, .15)); pill(x, a, 'buitre rey · Sarcoramphus papa', W / 2, 1300, 40, '#fff'); }
  if (t > 7.84 && t < 12.08) { const a = fadeIn(t, 7.86, .15) * fadeOut(t, 11.9, .15); topShade(x, a, 640); const v = Math.round(45 * (1 - Math.pow(1 - seg(t, 9.5, 10.5), 2.2)));
    big(x, `${v} BUITRES`, W / 2, 330, 160, '#fff', a * fadeIn(t, 9.5, .15)); shadowText(x, 'atrapados y liberados', W / 2, 430, '800 58px Mont', YEL, 'center', a * fadeIn(t, 10.2, .2));
    pill(x, a * fadeIn(t, 11.1, .2), 'COSTA RICA  ·  PERÚ', W / 2, 1300, 56, AMB); }
  if (t > 12.08 && t < 14.12) { const a = fadeIn(t, 12.1, .15) * fadeOut(t, 13.95, .15); topShade(x, a, 640); big(x, 'CEBO:', W / 2, 290, 130, '#fff', a); big(x, 'UN CERDO PODRIDO', W / 2, 420, 120, YEL, a * fadeIn(t, 12.7, .15)); pill(x, a, 'trampa de jaula', W / 2, 1300, 44, '#fff'); }
  if (t > 14.12 && t < 17.94) { const a = fadeIn(t, 14.14, .15) * fadeOut(t, 17.75, .15); topShade(x, a, 640); big(x, 'UN', W / 2, 270, 110, '#fff', a); big(x, 'BASTONCILLO', W / 2, 400, 140, YEL, a * fadeIn(t, 15.3, .12));
    pill(x, a * fadeIn(t, 16.2, .2), 'pico  +  cloaca', W / 2, 1300, 56, '#fff'); }
  if (t > 17.94 && t < 24.04) { const a = fadeIn(t, 17.96, .15) * fadeOut(t, 23.85, .15); topShade(x, a, 640);
    if (t < 22.15) { const v = Math.round(86 * (1 - Math.pow(1 - seg(t, 20.15, 21.3), 2.2))); big(x, t < 20.15 ? 'ADN DE…' : `${v} ESPECIES`, W / 2, 330, 150, '#fff', a); if (t > 21.4) shadowText(x, 'distintas', W / 2, 430, '800 62px Mont', YEL, 'center', a * fadeIn(t, 21.45, .2)); }
    else { big(x, '13 PRIMATES', W / 2, 330, 150, '#ffb347', a * fadeIn(t, 22.2, .12)); shadowText(x, 'monos aulladores, monos araña…', W / 2, 430, '800 56px Mont', '#fff', 'center', a * fadeIn(t, 23.0, .2)); } }
  if (t > 24.04 && t < 28.56) { const a = fadeIn(t, 24.06, .12) * fadeOut(t, 28.45, .1); topShade(x, a, 680);
    if (t < 25.2) { big(x, 'PEREZOSOS', W / 2, 330, 150, '#9be37a', a * fadeOut(t, 25.05, .12)); shadowText(x, 'y sus parientes: armadillos, osos hormigueros', W / 2, 425, '800 40px Mont', '#fff', 'center', a * fadeOut(t, 25.05, .12)); }
    else { const b = fadeIn(t, 25.22, .12); big(x, '5 FELINOS', W / 2, 330, 160, YEL, a * b);
      const names = [['jaguar', 26.5], ['puma', 27.42], ['ocelote', 28.28]]; names.forEach(([s, t0], i) => pill(x, a * fadeIn(t, t0, .12), s, W / 2 + (i - 1) * 310, 1300, 54, i === 0 ? AMB : '#fff')); } }
  if (t > 28.56 && t < 30.86) { const a = fadeIn(t, 28.58, .12) * fadeOut(t, 30.7, .12); topShade(x, a, 600); big(x, 'LO RARO', W / 2, 310, 150, '#fff', a); big(x, 'VIENE AHORA', W / 2, 450, 120, YEL, a); tileLabel(x, 'cetáceos', '2 cetáceos', a * fadeIn(t, 29.3, .2), CYAN); }
  if (t > 30.86 && t < 34.3) { const a = fadeIn(t, 30.88, .15) * fadeOut(t, 34.15, .15); topShade(x, a, 640); big(x, 'PENÍNSULA', W / 2, 290, 130, '#fff', a); big(x, 'DE OSA', W / 2, 420, 130, YEL, a * fadeIn(t, 32.3, .15)); pill(x, a * fadeIn(t, 32.8, .2), 'Costa Rica · costa del Pacífico', W / 2, 1300, 44, '#fff'); }
  if (t > 34.3 && t < 40.22) { const a = fadeIn(t, 34.32, .15) * fadeOut(t, 40.05, .15); topShade(x, a, 640); big(x, 'ADN DE', W / 2, 280, 110, '#fff', a); big(x, 'CACHALOTE', W / 2, 410, 140, CYAN, a * fadeIn(t, 35.0, .12));
    WHALE.updateMatrixWorld(true); const pw = toScreen(WHALE.localToWorld(V3(-1.0, 1.2, 0))); pw[0] = clamp(pw[0], 80, 700); marker(x, pw, 'cachalote', a * fadeIn(t, 35.1, .2), 1, 0);
    DWARF.updateMatrixWorld(true); const pd = toScreen(DWARF.localToWorld(V3(0, 0.4, 0))); if (pd[0] > 60 && pd[0] < 1020) marker(x, pd, 'cachalote enano', a * fadeIn(t, 36.0, .2), pd[0] > 600 ? -1 : 1, 0);
    pill(x, a * fadeIn(t, 37.3, .2), 'seguramente, ballenas varadas', W / 2, 1300, 46, '#fff'); }
  if (t > 40.22 && t < 45.62) { const a = fadeOut(t, 45.45, .15); topShade(x, a, 640); stamp(x, t, 40.22, 45.4, 'OJO', W / 2, 330, 150, RED, -0.06);
    big(x, 'RASTRO ≠ COMIDA', W / 2, 480, 100, '#fff', a * fadeIn(t, 40.9, .15)); pill(x, a * fadeIn(t, 43.3, .2), 'pudieron tocarlo al compartir el cadáver', W / 2, 1300, 40, YEL); }
  if (t > 45.62 && t < 50.32) { const a = fadeIn(t, 45.64, .15) * fadeOut(t, 50.15, .15); topShade(x, a, 680); const v = Math.round(100 * (1 - Math.pow(1 - seg(t, 46.0, 47.2), 2.2)));
    big(x, `${v} %`, W / 2, 330, 200, '#fff', a); shadowText(x, 'de los buitres rey de Costa Rica', W / 2, 430, '800 52px Mont', '#fff', 'center', a * fadeIn(t, 46.8, .2));
    big(x, 'ADN DE VACA', W / 2, 560, 120, YEL, a * fadeIn(t, 48.45, .12)); }
  if (t > 50.32 && t < 52.74) { const a = fadeIn(t, 50.34, .15) * fadeOut(t, 52.6, .12); topShade(x, a, 640); big(x, '¿QUÉ ANIMAL DE SU', W / 2, 290, 100, '#fff', a); big(x, 'MENÚ TE SORPRENDE?', W / 2, 410, 100, YEL, a);
    [['mono', AMB], ['jaguar', YEL], ['cachalote', CYAN], ['vaca', '#fff']].forEach(([s, c], i) => pill(x, a * fadeIn(t, 50.9 + i * 0.18, .12), s, 170 + i * 247, 1290, 44, c)); }
  if (t > 52.74 && t < LOOP - 0.5) { const a = fadeIn(t, 52.76) * fadeOut(t, LOOP - 0.75, .25); x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(90, 1180, 900, 170, 85); x.fill(); x.restore();
    shadowText(x, 'Cada día, un descubrimiento', W / 2, 1255, '800 50px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 1320, '600 42px Inter', YEL, 'center', a * fadeIn(t, 55.9)); }
  if (!(t >= 17.94 && t < 30.86)) shadowText(x, 'recreación 3D', W - 40, 1860, '600 28px Inter', 'rgba(255,255,255,.75)', 'right', 0.8);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR; window.DBG = { cam, scene, THREE, update, overlay, VUL, BV, PV, TV, WHALE, DWARF, perchS, beachS, forestS, pastS, trapS, tilesS, perchPose, lookV, V3, headW, composer, OX, hB, hF, beachBirds, SWAB, HELIX, swabTo, helixAt };
for (const tw of [0.5, 3, 6, 9, 13, 16, 20, 25, 33, 42, 48, 51, 55]) renderFrame(tw); window.READY = true;
window.renderCover = () => {
  beachS(10); const P = BV[0].position.clone(); lookV(P.clone().add(V3(-2.1, 0.75, 2.6)), P.clone().add(V3(0.5, -0.05, -0.4)), 42); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, 'rgba(0,0,0,.82)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 820);
  big(x, 'ADN DE', W / 2, 260, 180, '#fff'); big(x, 'CACHALOTE', W / 2, 450, 200, YEL); pill(x, 1, 'en un buitre de la selva', W / 2, 610, 58, '#fff');
  WHALE.updateMatrixWorld(true); const pw = toScreen(WHALE.localToWorld(V3(-1.5, 0.6, 1.0))); pw[0] = clamp(pw[0], 200, 760); pw[1] = clamp(pw[1], 1150, 1500); marker(x, pw, 'cachalote varado', 1, -1, 0);
  BV[0].updateMatrixWorld(true); const pb = toScreen(BV[0].userData.BODY.localToWorld(V3(0, 0, 0))); marker(x, pb, 'buitre rey', 1, pb[0] > 560 ? -1 : 1, 0);
  shadowText(x, 'recreación 3D', W / 2, 1890, '600 30px Inter', '#fff', 'center');
};
