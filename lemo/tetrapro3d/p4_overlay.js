// ---------------- overlay for this film ----------------
const GR = '#5dff8a', CY = '#4fd8ff';
function big(x, s, px, py, size, col = '#fff', a = 1, al = 'center') { shadowText(x, s, px, py, `900 ${size}px Mont`, col, al, a); }
function pill(x, s, cx, cy, a, o = {}) { if (a <= 0) return; const fs = o.size ?? 46; x.save(); x.font = `800 ${fs}px Mont`; const w = x.measureText(s).width + 80; x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,.62)'; x.strokeStyle = o.stroke ?? GR; x.lineWidth = 4; x.beginPath(); x.roundRect(cx - w / 2, cy - fs - 8, w, fs + 46, (fs + 46) / 2); x.fill(); x.stroke(); x.restore(); shadowText(x, s, cx, cy + 10, `800 ${fs}px Mont`, '#fff', 'center', a); }
function ruler(x, p, q, s, a) { if (a <= 0) return; const y = Math.max(p[1], q[1]); x.save(); x.globalAlpha = a; x.strokeStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 10; x.lineWidth = 6; x.beginPath(); x.moveTo(p[0], y); x.lineTo(q[0], y); for (let i = 0; i <= 8; i++) { const X = lerp(p[0], q[0], i / 8), h = i % 2 ? 16 : 34; x.moveTo(X, y); x.lineTo(X, y - h); } x.stroke(); x.restore(); big(x, s, (p[0] + q[0]) / 2, y + 120, 120, '#fff', a); }
function tag(x, p, q, s, a, col = '#fff', al = 'left') { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = col; x.lineWidth = 4; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 8; x.beginPath(); x.moveTo(...p); x.lineTo(...q); x.stroke(); x.fillStyle = col; x.beginPath(); x.arc(p[0], p[1], 9, 0, TAU); x.fill(); x.restore(); shadowText(x, s, q[0] + (al === 'left' ? 12 : al === 'right' ? -12 : 0), q[1] + (al === 'center' ? 50 : 14), '700 42px Inter', col, al, a); }
function hookText(x, a, k) { x.save(); x.translate(W / 2, 400); x.scale(k, k); big(x, 'LÁSER', 0, 0, 250, GR, a); big(x, 'DE PEZ', 0, 190, 200, '#fff', a); x.restore(); }
const win = (t, a, b, d = .25) => t < a - .01 || t > b + d ? 0 : fadeIn(t, a, d) * fadeOut(t, b, d);
function two(x, t, a, b, l1, l2, o = {}) { const v = win(t, a, b, .2); if (!v) return; const s = o.s ?? 120, y = o.y ?? 330; const k = .9 + .1 * eo(seg(t, a, a + .3)); x.save(); x.translate(W / 2, y); x.scale(k, k); big(x, l1, 0, 0, s, o.c1 ?? '#fff', v); if (l2) big(x, l2, 0, (o.s2 ?? s) * 1.05, o.s2 ?? s, o.c2 ?? GR, v * fadeIn(t, o.t2 ?? a, .2)); x.restore(); }
function overlay(t) {
  const x = OX; x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, 760); g.addColorStop(0, `rgba(0,0,0,${SIGN.visible ? .5 * (1 - SIGN.material.uniforms.a.value) : .5})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, W, 760);
  const foot = (a, b, s) => { const v = win(t, a, b); if (v) shadowText(x, s, W / 2, 1600, '600 30px Inter', 'rgba(255,255,255,.85)', 'center', v); };
  if (t < T.b) { const a = fadeOut(t, T.b - .35, .2); if (t > .35 && STATE.cell) { const p = toScreen(STATE.cell); tag(x, [p[0] + 60, p[1] + 40], [p[0] + 190, p[1] + 90], 'célula de su raya', a * fadeIn(t, .4, .25), '#fff', 'left'); } }
  foot(.4, T.b - .4, 'Recreación 3D · célula ampliada');
  two(x, t, T.b, T.b2 - .35, '¿LO TIENES', 'EN CASA?', { s: 130 });
  two(x, t, T.b2, T.c - .35, 'TETRA NEÓN', '', { s: 128, c1: CY });
  if (t > T.cm - .3 && t < T.c && STATE.nose) { const a = win(t, T.cm - .1, T.c - .35); const p = toScreen(STATE.tail), q = toScreen(STATE.nose); ruler(x, [p[0], p[1] + 260], [q[0], q[1] + 260], '4 cm', a); }
  two(x, t, T.c, T.c0 - .2, 'SU RAYA AZUL', 'TIENE TRUCO', { s: 112, c1: CY, c2: '#fff' });
  two(x, t, T.c0, T.d - .35, '0', 'PIGMENTO AZUL', { s: 260, s2: 104, y: 400, c2: CY });
  if (t > T.d && t < T.hair) { two(x, t, T.d, T.dPila - .3, 'DENTRO DE', 'SUS CÉLULAS', { s: 116, c2: CY }); const a = win(t, T.dPila - .05, T.hair - .35); if (a) { big(x, (STATE.n >= 20 ? '≈' : '') + STATE.n, W / 2, 430, 250, '#fff', a); big(x, 'LÁMINAS DE CRISTAL', W / 2, 540, 78, CY, a); shadowText(x, 'guanina, una de las letras del ADN', W / 2, 610, '600 40px Inter', '#fff', 'center', a * fadeIn(t, WS(46))); } }
  foot(T.d + .2, T.e - .3, 'Esquema · sin escala');
  if (t > T.hair - .1 && t < T.e && STATE.thin) { two(x, t, T.hair, T.e - .3, 'MILES DE VECES', 'MÁS FINA', { s: 104, s2: 130, c2: CY, t2: WS(52) }); const a = win(t, T.hair + .1, T.e - .35); const p = toScreen(STATE.thin), q = toScreen(STATE.hair); p[1] = Math.min(p[1], 1420); tag(x, [clamp(p[0], 60, W - 60), p[1] + 10], [clamp(p[0], 150, W - 150), p[1] + 80], '1 lámina', a, CY, 'center'); if (q[0] < W - 60) big(x, 'PELO', q[0], q[1] + 20, 96, '#fff', a * fadeIn(t, WS(55), .2)); }
  if (t > T.e && t < T.f) { two(x, t, T.e + .1, T.f - .35, 'FUNCIONA COMO', 'UN ESPEJO', { s: 104, s2: 130, c2: CY, t2: WS(61) - .1 }); const a = win(t, T.e + .5, T.f - .35); shadowText(x, 'luz blanca', 190, 1010, '700 46px Inter', '#fff', 'center', a); shadowText(x, 'luz azul', W - 180, 1010, '700 46px Inter', CY, 'center', win(t, T.eBack, T.f - .35)); }
  foot(T.e, T.f - .3, 'Esquema simplificado');
  two(x, t, T.f + .02, T.f2 - .25, 'PERO LO RARO', 'VIENE AHORA', { s: 116 });
  two(x, t, T.f2, T.g - .25, 'UN LÁSER', 'NECESITA ESPEJOS', { s: 130, s2: 96, c2: '#ff8a7a' });
  if (t > WS(77) - .2 && t < T.g && STATE.mL) { const a = win(t, WS(77) - .1, T.g - .3, .15); for (const m of [STATE.mL, STATE.mR]) { const p = toScreen(m); tag(x, p, [p[0], p[1] - 110], '', a); shadowText(x, 'espejo', p[0], p[1] - 126, '700 44px Inter', '#fff', 'center', a); } }
  two(x, t, WS(83) - .1, T.gDye - .2, '4 PECES', 'ya muertos', { s: 150, s2: 84, c2: '#fff', t2: WS(87) });
  two(x, t, T.gDye + .1, T.h - .1, 'TINTE', 'FLUORESCENTE', { s: 150, s2: 108, c2: '#d6ff3c', t2: WS(94) - .1 });
  two(x, t, T.h + .3, T.i - .3, 'DESTELLOS', 'DE LUZ AZUL', { s: 126, c2: CY });
  two(x, t, T.i, T.up - .25, 'POCA ENERGÍA:', 'SOLO BRILLA', { s: 104, s2: 124, c2: '#d6ff3c', t2: WS(105) });
  two(x, t, T.beam + .05, T.j - .3, '¡LÁSER', 'VERDE!', { s: 210, y: 400, c1: GR, c2: GR });
  if (t > T.i && t < T.j) { const a = win(t, T.i, T.j - .3); const E = STATE.E ?? 0, X0 = 140, w = 800, y = 1470; x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(0,0,0,.6)'; x.beginPath(); x.roundRect(X0 - 40, y - 85, w + 80, 150, 24); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(X0, y, w, 26); x.fillStyle = E > .72 ? GR : CY; x.fillRect(X0, y, w * E, 26); x.fillStyle = '#fff'; x.fillRect(X0 + w * .72, y - 14, 5, 54); x.restore(); shadowText(x, 'energía', X0, y - 26, '700 40px Inter', '#fff', 'left', a); shadowText(x, 'umbral', X0 + w * .72, y - 26, '700 40px Inter', '#fff', 'center', a); }
  foot(T.g + .2, T.j - .3, 'Recreación 3D · montaje simplificado');
  two(x, t, T.j, T.k - .3, 'LOS ESPEJOS', 'SON DEL PEZ', { s: 122, t2: WS(121) - .1 });
  foot(T.j + .1, T.k - .3, 'Esquema · sin escala');
  if (t > T.k && t < T.l) { two(x, t, T.k, T.k3 - .15, 'RINDE', 'MUY POCO', { s: 130, c2: '#fff' }); const a = win(t, T.k3, T.l - .3); if (a) { big(x, '3 %', W / 2, 330, 210, GR, a * fadeIn(t, WS(131) , .15)); shadowText(x, 'de la luz llega a los cristales', W / 2, 410, '700 48px Inter', '#fff', 'center', a * fadeIn(t, WS(136))); } }
  two(x, t, T.l, WS(147) - .1, 'LA IDEA', '', { s: 140 }); two(x, t, WS(147), T.l2 - .15, 'ALGÚN DÍA…', '', { s: 140 }); two(x, t, T.l2, T.q - .3, 'LÁSERES QUE', 'EL CUERPO TOLERE', { s: 110, s2: 92 });
  foot(T.l + .1, T.q - .3, 'Recreación hipotética · aún no existe');
  const qa = win(t, T.q - .02, T.s + .45, .15); if (qa) { big(x, '¿HAS TENIDO', W / 2, 300, 122, '#fff', qa); big(x, 'UN TETRA', W / 2, 430, 130, CY, qa); big(x, 'NEÓN?', W / 2, 592, 150, CY, qa); }
  pill(x, 'Responde: sí / no 👇', W / 2, 1500, win(t, T.q + .4, T.s + .45, .2), { stroke: CY });
  pill(x, 'Sígueme: una cada día', W / 2, 1580, win(t, T.s + .9, DUR - .75, .2));
  WCAP(t, ACC2(t));
}
const develop = createPost(renderer, scene, cam, W, H); const WCAP = createCaptions(OX, WORDS, { Y: 1735, size: 88, M: { veinte: '20', cuatro: '4' } });
const ACC2 = t => t < T.d ? '#ffd166' : t < T.f ? '#7fdcff' : t < T.g ? '#ffb3a6' : t < T.l ? '#7dff9d' : t < T.q ? '#ffd0c4' : '#ffd166';
function shoot() { G.uCam.value.copy(cam.position); cam.near = .08; cam.far = 220; cam.updateProjectionMatrix(); const foc = cam.position.distanceTo(tgt) - (TANK.visible ? .15 : 0); develop({ foc, ap: STATE.ap ?? .3, bloom: .5, exp: STATE.exp ?? 1.5, t: G.uT.value }); }
function renderFrame(t) { update(t); shoot(); overlay(t); }
window.renderFrame = renderFrame; window.DUR = DUR;
for (const tw of [T.b + 1, T.cm, T.c0, T.dPila + 1, T.hair + 1, T.eBack, T.f2 + 1.5, T.gDye + .5, T.h + 1, T.beam + .3, T.j + 1, T.k3 + 1, T.l2 + 1, T.q + 1, 0]) renderFrame(tw); window.READY = true;
window.renderCover = () => { const t = .9; water(t); hook(t); HERO.g.position.set(.12, .75, 0); HERO.g.rotation.y = -.25; HC.position.set(-.7, -2.0, 1.7); HC.scale.setScalar(.31); look(.3, .3, 10.4, .0, .15, 0, 42); sign(1, t); STATE.ap = .3; shoot(); const x = OX; x.clearRect(0, 0, W, H);
  HERO.g.updateMatrixWorld(); const p = toScreen(HERO.g.localToWorld(V3(X(.985), 0, 0))), q = toScreen(HERO.g.localToWorld(V3(X(0), 0, 0))); ruler(x, [p[0], 1080], [q[0], 1080], '4 cm', 1); };
