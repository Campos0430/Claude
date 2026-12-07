
// ---------------- overlay for this film ----------------
function bigNum(x, s, px, py, size, col = '#fff', a = 1, align = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, align, a); }
const PHOTOS = {};
for (const [k, f] of [['colibri', 'photos/colibri.jpg']]) { try { const r = await fetch(f); if (r.ok) { const im = new Image(); im.src = URL.createObjectURL(await r.blob()); await im.decode(); PHOTOS[k] = im; } } catch (e) {} }
const CREDIT = { colibri: 'Foto real · Wikimedia Commons' };
function cutout(x, t, t0, t1, key, cx, cy, w, rot) { const im = PHOTOS[key]; if (!im || t < t0 || t > t1 + 0.3) return; const a = fadeOut(t, t1, 0.25); const k = eo(seg(t, t0, t0 + 0.4));
  const h = w * im.height / im.width; x.save(); x.globalAlpha = a; x.translate(cx, cy + (1 - k) * 260); x.rotate(rot * (0.6 + 0.4 * k)); const s = 0.85 + 0.15 * k; x.scale(s, s);
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.shadowOffsetY = 18; x.fillStyle = '#f7f4ec'; x.fillRect(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32 + 54); x.shadowColor = 'transparent';
  x.drawImage(im, -w / 2, -h / 2, w, h); x.fillStyle = '#1a1a1a'; x.font = '600 26px Inter'; x.textAlign = 'center'; x.fillText(CREDIT[key], 0, h / 2 + 48);
  x.fillStyle = 'rgba(255,240,180,.55)'; x.save(); x.translate(0, -h / 2 - 18); x.rotate(-0.06); x.fillRect(-70, -16, 140, 32); x.restore(); x.restore(); }
function hookText(x, t, t0, t1) { if (t < t0 - 0.01 || t > t1 + 0.3) return; const a = (t0 <= 0 ? 1 : fadeIn(t, t0, .3)) * fadeOut(t, t1); const pop = t0 <= 0 ? 1 : eo(seg(t, t0, t0 + .35));
  x.save(); x.translate(W / 2, 330); x.scale(0.85 + 0.15 * pop, 0.85 + 0.15 * pop); shadowText(x, '3 GRAMOS', 0, 0, '900 150px Mont', '#fff', 'center', a); shadowText(x, '6.500 KM', 0, 165, '900 170px Mont', ACCC, 'center', a); x.restore();
  shadowText(x, 'en 38 días', W / 2, 590, '800 60px Mont', '#fff', 'center', a); }
function ruler(x, p0, p1, s, a, col = '#fff') { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.moveTo(p0[0], p0[1]); x.lineTo(p1[0], p1[1]); x.stroke(); x.restore(); shadowText(x, s, p1[0] + 16, p1[1] + 14, '800 46px Mont', col, 'left', a); }
function pin(x, p, s, a, side = 1, acc = false) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.fillStyle = acc ? ACCC : '#fff'; x.beginPath(); x.arc(p[0], p[1], 9, 0, TAU); x.fill(); x.strokeStyle = 'rgba(0,0,0,.5)'; x.lineWidth = 2; x.stroke(); x.restore(); shadowText(x, s, p[0] + side * 22, p[1] + 12, '700 36px Inter', acc ? ACCC : '#fff', side > 0 ? 'left' : 'right', a); }
function recordBars(x, t) { if (t < 44.5 || t > 48.0) return; const a = fadeIn(t, 44.55) * fadeOut(t, 47.8); const X0 = 100, X1 = 980, y1 = 1260, y2 = 1400;
  x.save(); x.globalAlpha = a * 0.55; x.fillStyle = '#000'; x.beginPath(); x.roundRect(60, 1150, 960, 340, 28); x.fill(); x.restore();
  const k1 = eo(seg(t, 44.7, 45.4)), k2 = eo(seg(t, 45.3, 46.3)); const L = v => (X1 - X0) * v / 6526;
  x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillRect(X0, y1 - 26, L(5632) * k1, 40); x.fillStyle = ACCC; x.shadowColor = ACCC; x.shadowBlur = 20; x.fillRect(X0, y2 - 26, L(6526) * k2, 48); x.restore();
  shadowText(x, 'Récord anterior (2010) · 5.632 km', X0, y1 - 40, '600 30px Inter', '#fff', 'left', a * k1); shadowText(x, 'Este colibrí · 6.526 km', X0, y2 - 40, '800 34px Mont', ACCC, 'left', a * k2); }
function question(x, t) { if (t < 48.1 || t > 51.4) return; const a = fadeIn(t, 48.15) * fadeOut(t, 51.2);
  shadowText(x, '¿Has visto', W / 2, 300, '900 110px Mont', '#fff', 'center', a); shadowText(x, 'un colibrí', W / 2, 420, '900 110px Mont', '#fff', 'center', a); shadowText(x, 'en persona?', W / 2, 540, '900 110px Mont', ACCC, 'center', a * fadeIn(t, 48.6));
  if (t > 50.25) { const b = a * fadeIn(t, 50.3, .2); x.save(); x.globalAlpha = b; x.fillStyle = ACCC; x.beginPath(); x.roundRect(W / 2 - 300, 1250, 600, 130, 65); x.fill(); x.restore(); shadowText(x, '¿Dónde? 👇', W / 2, 1338, '900 70px Mont', '#000', 'center', b); } }
function cta(x, t) { if (t < 51.5 || t > 56.2) return; const a = fadeIn(t, 51.55) * fadeOut(t, 55.95);
  x.save(); x.globalAlpha = a * 0.6; x.fillStyle = '#000'; x.beginPath(); x.roundRect(110, 230, 860, 170, 85); x.fill(); x.restore();
  shadowText(x, 'Cada día, un descubrimiento', W / 2, 305, '800 48px Mont', '#fff', 'center', a); shadowText(x, 'Sígueme para el de mañana', W / 2, 370, '600 40px Inter', ACCC, 'center', a * fadeIn(t, 52.4)); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H);
  hookText(x, t, -1, 4.4); hookText(x, t, 56.1, 99);
  // B
  title(x, t, 4.65, 7.6, 'LO SIGUIERON CON', 'Móviles de', 'desconocidos', { size: 104 });
  // C
  title(x, t, 7.85, 9.85, 'MACHO', 'Colibrí rufo', '', { size: 104 }); label(x, t, 8.4, 9.85, 'Selasphorus rufus', 80, 520, { size: 36 });
  cutout(x, t, 8.2, 9.9, 'colibri', 600, 1180, 640, 0.05);
  // D
  title(x, t, 10.05, 12.5, 'MARZO DE 2025', 'Costa de', 'Alabama', { size: 110 });
  if (t > 12.7 && t < 17.4 && STATE.tag) { const a = fadeIn(t, 12.75) * fadeOut(t, 17.2); const p = toScreen(STATE.tag); marker(x, p, 'transmisor', a, 1, (t * 1.2) % 1); }
  title(x, t, 13.8, 17.3, 'PESA', '0,06 g', '', { size: 190 });
  if (t > 16.0 && t < 17.4 && STATE.rice) { const a = fadeIn(t, 16.05) * fadeOut(t, 17.2); marker(x, toScreen(STATE.rice), 'un grano de arroz', a, -1); }
  // E
  title(x, t, 17.55, 20.7, 'SIN BATERÍA', 'Placa solar', 'diminuta', { size: 110 });
  // F
  title(x, t, 20.95, 26.6, 'EMITE POR BLUETOOTH', 'Cada 3 s', '', { size: 150 });
  if (STATE.ping) for (const p0 of STATE.ping) if (t > p0 && t < p0 + 0.6 && STATE.tag) { const p = toScreen(STATE.tag); shadowText(x, 'BIP', p[0] + 60, p[1] - 60, '900 64px Mont', '#9fd4ff', 'left', 1 - (t - p0) / 0.6); }
  label(x, t, 23.0, 26.6, 'Cualquier móvil cercano con la app', 80, 1480, { size: 36, acc: true });
  // G: route
  if (t > 27.0 && t < 28.25) { const a = fadeIn(t, 27.0, .2) * fadeOut(t, 28.05, .2); bigNum(x, 'PERO…', W / 2, 420, 150, '#fff', a); }
  if (t > 27.2 && t < 40.3) { const a = fadeIn(t, 27.3) * fadeOut(t, 40.1); const P = (la, lo) => toScreen(EARTH.localToWorld(llPos(la, lo, ER * 1.004)));
    pin(x, P(30.4, -87.4), 'Alabama', a, 1); if (STATE.u > 0.22) pin(x, P(27.5, -104), 'México', a * fadeIn(t, 30.6), -1);
    if (STATE.u > 0.5) pin(x, P(37.0, -125.8), 'Pacífico', a * fadeIn(t, 32.9), 1); if (STATE.u > 0.97) pin(x, P(58.3, -134.4), 'Juneau, Alaska', a * fadeIn(t, 35.5), 1, true);
    label(x, t, 28.4, 40.2, 'Ruta aproximada', W / 2, 1560, { size: 26, align: 'center' }); }
  title(x, t, 28.3, 30.4, 'NO FUE RECTO AL NORTE', 'Rodeó', 'hacia el oeste', { size: 100 });
  if (t > 36.65 && t < 40.3) { const a = fadeIn(t, 36.7) * fadeOut(t, 40.1); const d = Math.round(38 * clamp((t - 36.7) / 1.1)); const km = Math.round(170 * clamp((t - 38.85) / 0.9));
    bigNum(x, d + ' días', W - 80, 520, 150, '#fff', a, 'right'); if (t > 38.85) { bigNum(x, '≈' + km + ' km', W - 80, 680, 110, ACCC, a * fadeIn(t, 38.85, .2), 'right'); shadowText(x, 'cada día', W - 80, 745, '700 44px Inter', '#fff', 'right', a * fadeIn(t, 39.0)); } }
  // H2
  title(x, t, 40.55, 44.2, 'CON ALAS QUE BATEN', 'Decenas de', 'veces por segundo', { size: 92 });
  if (t > 40.5 && t < 44.3) { const a = fadeIn(t, 40.6) * fadeOut(t, 44.1); shadowText(x, 'CÁMARA LENTA', W - 80, 1500, '700 34px Inter', '#ffffff', 'right', a * (0.6 + 0.4 * Math.sin(t * 6))); }
  // I
  title(x, t, 44.5, 47.9, 'RÉCORD', 'El viaje más largo', 'medido en un colibrí', { size: 82 }); recordBars(x, t);
  question(x, t); cta(x, t);
  subs(x, t);
}
function renderFrame(t) { update(t); composer.render(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [1, 6, 9, 14, 19, 23, 30, 42, 46, 0]) renderFrame(tw); window.READY = true;
// cover: the bird with its tag, big data, route scale
window.renderCover = () => {
  update(39.5); look(0.2, 2.6, 19.5, 0, 1.1, 0, 40); composer.render();
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  shadowText(x, '6.526 KM', W / 2, 260, '900 190px Mont', ACCC, 'center'); shadowText(x, 'DE ALABAMA A ALASKA', W / 2, 370, '900 76px Mont', '#fff', 'center');
  x.save(); x.fillStyle = 'rgba(255,177,92,.3)'; x.strokeStyle = '#ffb15c'; x.lineWidth = 4; x.beginPath(); x.roundRect(W / 2 - 330, 425, 660, 110, 55); x.stroke(); x.fill(); x.restore(); shadowText(x, 'con unos 3 gramos', W / 2, 500, '800 58px Mont', '#fff', 'center');
  const P = (la, lo) => toScreen(EARTH.localToWorld(llPos(la, lo, ER * 1.004))); pin(x, P(30.4, -87.4), 'Alabama', 1, -1); pin(x, P(58.3, -134.4), 'Alaska', 1, 1, true);
  if (PHOTOS.colibri) { const im = PHOTOS.colibri, w = 430, h = w * im.height / im.width; x.save(); x.translate(790, 1000); x.rotate(-0.05); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 40; x.fillStyle = '#f7f4ec'; x.fillRect(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28); x.shadowColor = 'transparent'; x.drawImage(im, -w / 2, -h / 2, w, h); x.fillStyle = 'rgba(255,255,255,.85)'; x.font = '600 22px Inter'; x.textAlign = 'right'; x.fillText('Foto real · Wikimedia Commons', w / 2 - 10, h / 2 - 12); x.restore(); }
};
