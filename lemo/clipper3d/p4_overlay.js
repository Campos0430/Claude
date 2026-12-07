
// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
// real photos as cut-outs (white border, slight tilt, drop shadow, credit tag)
const PHOTOS = {};
for (const [k, f] of [['clipper', 'photos/clipper.jpg'], ['europa', 'photos/europa.jpg']]) { try { const r = await fetch(f); if (r.ok) { const im = new Image(); im.src = URL.createObjectURL(await r.blob()); await im.decode(); PHOTOS[k] = im; } } catch (e) {} }
const CREDIT = { clipper: 'Ilustración · NASA/JPL-Caltech', europa: 'Imagen real · sonda Galileo · NASA/JPL' };
function cutout(x, t, t0, t1, key, cx, cy, w, rot) { const im = PHOTOS[key]; if (!im || t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1, 0.25); const k = eo(seg(t, t0, t0 + 0.4));
  const h = w * im.height / im.width; x.save(); x.globalAlpha = a; x.translate(cx, cy + (1 - k) * 260); x.rotate(rot * (0.6 + 0.4 * k)); const s = 0.85 + 0.15 * k; x.scale(s, s);
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = '#f7f4ec'; x.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32 + 54); x.shadowColor = 'transparent';
  x.drawImage(im, -w / 2, -h / 2, w, h); x.fillStyle = '#1a1a1a'; x.font = '600 26px Inter'; x.textAlign = 'center'; x.fillText(CREDIT[key], 0, h / 2 + 48);
  x.fillStyle = 'rgba(255,240,180,.55)'; x.save(); x.translate(0, -h / 2 - 18); x.rotate(-0.06); x.fillRect(-70, -16, 140, 32); x.restore(); x.restore(); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  shadowText(x, 'NAVE DE 6 TONELADAS', W / 2, 270, '700 50px Inter', ACCC, 'center', a);
  x.save(); x.translate(W / 2, 410); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, 'ROZÓ', 0, 0, '900 150px Mont', '#fff', 'center', a); shadowText(x, 'LA TIERRA', 0, 150, '900 150px Mont', '#fff', 'center', a); x.restore();
  shadowText(x, 'a propósito', W / 2, 650, '800 64px Mont', ACCC, 'center', a); }
function ruler(x, p0, p1, s, a, col = '#fff') { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke();
  const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy), nx = -dy / L * 14, ny = dx / L * 14; for (const p of [p0, p1]) { x.beginPath(); x.moveTo(p[0] - nx, p[1] - ny); x.lineTo(p[0] + nx, p[1] + ny); x.stroke(); } x.restore();
  const mx = (p0[0] + p1[0]) / 2, rt = mx > W * 0.6; shadowText(x, s, mx + (rt ? -30 : 30), (p0[1] + p1[1]) / 2 + 14, '800 46px Mont', col, rt ? 'right' : 'left', a); }
function arrow(x, p, dir, len, col, a, wdt = 8) { if (a <= 0) return; const L = Math.hypot(dir[0], dir[1]) || 1, ux = dir[0] / L, uy = dir[1] / L; const e = [p[0] + ux * len, p[1] + uy * len];
  x.save(); x.globalAlpha = a; x.strokeStyle = col; x.fillStyle = col; x.lineWidth = wdt; x.lineCap = 'round'; x.shadowColor = col; x.shadowBlur = 16; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(e[0] - ux * 18, e[1] - uy * 18); x.stroke();
  x.beginPath(); x.moveTo(e[0], e[1]); x.lineTo(e[0] - ux * 34 - uy * 18, e[1] - uy * 34 + ux * 18); x.lineTo(e[0] - ux * 34 + uy * 18, e[1] - uy * 34 - ux * 18); x.closePath(); x.fill(); x.restore(); }
function waterSpheres(x, t) { if (t < 31.8 || t > 35.95) return; const a = fadeIn(t, 31.85) * fadeOut(t, 35.7);
  const draw = (cx, cy, r, c0, c1, lab, sub, t0) => { if (t < t0) return; const b = a * fadeIn(t, t0, .3); const rr = r * eo(seg(t, t0, t0 + .5)); x.save(); x.globalAlpha = b; const g = x.createRadialGradient(cx - rr * .35, cy - rr * .4, rr * .1, cx, cy, rr); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.shadowColor = c1; x.shadowBlur = 40; x.beginPath(); x.arc(cx, cy, rr, 0, TAU); x.fill(); x.restore();
    shadowText(x, lab, cx, cy + r + 66, '800 44px Mont', '#fff', 'center', b); shadowText(x, sub, cx, cy + r + 110, '600 30px Inter', 'rgba(255,255,255,.85)', 'center', b); };
  x.save(); x.globalAlpha = a * 0.55; x.fillStyle = '#000'; x.beginPath(); x.roundRect(60, 1000, 960, 560, 30); x.fill(); x.restore();
  draw(300, 1220, 110, '#9fd8ff', '#1d5fae', 'Tierra', 'todos sus océanos', 31.9); draw(720, 1205, 140, '#bfe6ff', '#2a7fd0', 'Europa', 'más del doble', 32.7);
  shadowText(x, 'Volumen de agua · estimación NASA', W / 2, 1535, '600 26px Inter', 'rgba(255,255,255,.7)', 'center', a); }
function question(x, t) { if (t < 48.0 || t > 53.2) return; const a = fadeIn(t, 48.05) * fadeOut(t, 52.95);
  shadowText(x, '¿Vida fuera', W / 2, 330, '900 104px Mont', '#fff', 'center', a); shadowText(x, 'de la Tierra', W / 2, 445, '900 104px Mont', '#fff', 'center', a); shadowText(x, 'antes de 2050?', W / 2, 565, '900 100px Mont', ACCC, 'center', a * fadeIn(t, 50.0));
  for (const [s, cx, t0, hot] of [['SÍ', 330, 51.75, 51.86], ['NO', 750, 51.9, 52.55]]) { if (t < t0) continue; const b = a * fadeIn(t, t0, .2), on = t > hot && t < hot + 0.45;
    x.save(); x.globalAlpha = b; x.fillStyle = on ? ACCC : 'rgba(0,0,0,.55)'; x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.roundRect(cx - 130, 1250, 260, 130, 65); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, 1342, '900 80px Mont', on ? '#000' : '#fff', 'center', b); } }
function cta(x, t) { if (t < 53.3 || t > 57.9) return; const a = fadeIn(t, 53.35) * fadeOut(t, 57.6);
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(110, 230, 860, 170, 85); x.fill(); x.restore();
  shadowText(x, 'Cada día, un descubrimiento', W / 2, 305, '800 48px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 370, '600 40px Inter', ACCC, 'center', a * fadeIn(t, 54.2)); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, -1, 3.85); hookText(x, t, 58.1, 99);
  // B: who
  title(x, t, 4.05, 7.75, 'NASA · RUMBO A JÚPITER', 'Europa', 'Clipper', { size: 120 });
  label(x, t, 5.0, 7.75, '30,5 m con los paneles abiertos', 80, 1540, { size: 36, acc: true });
  cutout(x, t, 5.6, 7.75, 'clipper', 640, 830, 560, 0.05);
  // C: the flyby geometry
  title(x, t, 8.05, 12.9, 'JUEVES 3 DE DICIEMBRE', 'Pasó a', '3.228 km', { size: 120 });
  if (t > 9.3 && t < 15.8 && STATE.peri) { const a = fadeIn(t, 9.4) * fadeOut(t, 15.5); const pe = STATE.peri.clone(), su = pe.clone().setLength(ER); ruler(x, toScreen(su), toScreen(pe), '3.228 km', a, ACCC); label(x, t, 10.5, 15.6, 'Sobre el Atlántico, al oeste de África', 80, 1500, { size: 34 }); }
  if (t > 8.2 && t < 15.8 && STATE.ship) marker(x, toScreen(STATE.ship), 'Europa Clipper', fadeIn(t, 8.3) * fadeOut(t, 15.5) * (t < 12.8 ? 1 : 0.0), 1);
  title(x, t, 13.0, 15.6, 'MÁS ALTO QUE LA ESTACIÓN ESPACIAL', '×8', '', { size: 190 });
  label(x, t, 13.3, 15.6, 'Estación Espacial · ~400 km', 80, 1160, { size: 34, acc: true });
  // D1
  if (t > 15.95 && t < 18.35) { const a = fadeIn(t, 16.0, .2) * fadeOut(t, 18.2, .2); bigNum(x, '¿PARA QUÉ?', W / 2, 420, 140, '#fff', a); }
  label(x, t, 16.85, 18.3, 'Para robarle impulso', W / 2, 560, { size: 52, acc: true, align: 'center' });
  // D2: slingshot
  if (t > 18.5 && t < 25.3 && STATE.ship) { const a = fadeIn(t, 18.55) * fadeOut(t, 25.0); const p = toScreen(STATE.ship); const p2 = toScreen(hyp(STATE.nu + 0.01)); const dir = [p2[0] - p[0], p2[1] - p[1]];
    const sp = 1 / Math.sqrt(hyp(STATE.nu).length()); const L = 70 + 900 * (sp - 0.21); arrow(x, p, dir, Math.max(60, L), '#fff', a); marker(x, toScreen(V3(0, 0, 0)), 'Tierra', a * 0.9, -1); }
  title(x, t, 18.6, 21.9, 'LA GRAVEDAD LA CURVA', 'Y la lanza', 'más deprisa', { size: 104 });
  if (t > 22.0 && t < 25.3) { const a = fadeIn(t, 22.0, .25) * fadeOut(t, 25.05); bigNum(x, '0', 230, 1300, 220, ACCC, a); shadowText(x, 'litros de', 380, 1235, '700 46px Inter', '#fff', 'left', a); shadowText(x, 'combustible', 380, 1295, '800 56px Mont', '#fff', 'left', a); }
  title(x, t, 23.55, 25.2, 'ES UN', 'Tirachinas', 'gravitatorio', { size: 112 });
  label(x, t, 19.5, 21.9, '- - sin la Tierra, seguiría recta', 80, 1500, { size: 32 });
  // E1/E2/E3
  title(x, t, 25.5, 29.45, 'SU DESTINO', 'Europa', '', { size: 150 }); label(x, t, 28.3, 29.45, 'Una luna de Júpiter', 80, 560, { size: 40, acc: true });
  cutout(x, t, 26.9, 29.5, 'europa', 640, 1400, 560, -0.06);
  if (t > 29.7 && t < 31.65) { const a = fadeIn(t, 30.0) * fadeOut(t, 31.5); title(x, t, 29.75, 31.5, 'BAJO EL HIELO', 'Un océano', 'escondido', { size: 110 });
    const c = toScreen(EUR.localToWorld(V3(0.965, 0.25, 0.02))); marker(x, c, 'océano', a * (STATE.cut || 0), 1); label(x, t, 30.2, 31.5, 'Esquema · capas sin escala', W / 2, 1560, { size: 26, align: 'center' }); }
  title(x, t, 31.85, 35.7, 'SEGÚN LA NASA', 'Más del doble', 'de agua', { size: 104 });
  waterSpheres(x, t);
  // F1: cruise
  title(x, t, 36.1, 40.1, 'LLEGARÁ EN', '2030', '', { size: 190 });
  if (t > 37.5 && t < 40.15) { const a = fadeIn(t, 37.55) * fadeOut(t, 40.0); const km = Math.round(2900 * (STATE.km || 0)); bigNum(x, (km >= 1000 ? Math.floor(km / 1000) + '.' + String(km % 1000).padStart(3, '0') : km) + ' millones', W / 2, 1350, 84, '#fff', a); shadowText(x, 'de kilómetros de viaje', W / 2, 1420, '600 40px Inter', ACCC, 'center', a); }
  if (t > 36.2 && t < 40.1) { marker(x, toScreen(PE.position), 'Tierra', fadeIn(t, 36.3) * fadeOut(t, 39.9), 1); marker(x, toScreen(PJ.position), 'Júpiter', fadeIn(t, 38.6) * fadeOut(t, 39.9), -1); }
  // F2: petals
  if (t > 40.3 && t < 42.6) { const a = fadeIn(t, 40.35) * fadeOut(t, 42.45); bigNum(x, '≈' + (STATE.petals || 0), W / 2, 470, 200, '#fff', a); shadowText(x, 'pasadas junto a Europa', W / 2, 560, '700 50px Inter', ACCC, 'center', a); marker(x, toScreen(EUR.position), 'Europa', a, 1); }
  // F3: 25 km
  title(x, t, 42.8, 45.7, 'A VECES A SOLO', '25 km', 'del hielo', { size: 130 });
  if (t > 43.4 && t < 47.8) { const a = fadeIn(t, 43.5) * fadeOut(t, 47.6); const s = toScreen(SHIP.position), g = toScreen(SHIP.position.clone().setY(1.6)); ruler(x, [s[0] + 140, s[1]], [g[0] + 140, g[1]], '25 km', a, ACCC); }
  title(x, t, 45.95, 47.8, 'BUSCANDO', 'Ingredientes', 'para la vida', { size: 104 });
  question(x, t); cta(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 6, 10, 17, 20, 27, 30, 33, 38, 41, 45, 50, 0]) renderFrame(tw); window.READY = true;
// cover: Clipper with Europa and Jupiter behind, big claim + scale
window.renderCover = () => {
  hideAll(); SKY.visible = true; JUP.visible = true; EUR.visible = true; CUT.visible = true; SHIP.visible = true; JUP.scale.setScalar(20); JUP.position.set(-58, 4, -22); JUP.material.uniforms.uT.value = 3;
  if (!EUR_S.userData.m1) EUR_S.userData.m1 = europaMat(1); EUR_S.material = EUR_S.userData.m1; CUT.scale.setScalar(1);
  EUR.position.set(0.2, -1.25, 0); EUR.scale.setScalar(1.3); EUR.rotation.set(0.12, 0.25, 0);
  SHIP.position.set(0.9, 0.55, -1.4); SHIP.scale.setScalar(0.16); SHIP.rotation.set(0.4, 0.7, -0.2); sunLight.position.copy(SUN).multiplyScalar(100);
  const ang = 0.25 + Math.PI / 4; look(Math.sin(ang) * 9.0, 1.4, Math.cos(ang) * 9.0, 0.1, -0.2, 0, 44); bloom.strength = 0.4; composer.render(); const x = OX; x.clearRect(0, 0, W, H);
  const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  shadowText(x, 'OCÉANO', W / 2, 270, '900 170px Mont', '#fff', 'center'); shadowText(x, 'BAJO EL HIELO', W / 2, 400, '900 118px Mont', ACCC, 'center');
  x.save(); x.fillStyle = 'rgba(40,120,220,.55)'; x.strokeStyle = '#7fc4ff'; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 380, 455, 760, 120, 60); x.fill(); x.stroke(); x.restore(); shadowText(x, '×2 el agua de la Tierra', W / 2, 537, '800 58px Mont', '#fff', 'center');
  const oc = toScreen(EUR.localToWorld(V3(0.02, 0.45, 0.85))); marker(x, oc, 'océano', 1, -1);
  shadowText(x, 'Europa · 3.100 km de diámetro', W / 2, 1830, '700 40px Inter', '#fff', 'center');
};
