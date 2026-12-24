// ---------------- overlay (documentary lower thirds) ----------------
const SUBS = await (await fetch('subs.json')).json();
await Promise.all(['800 40px Mont', '900 40px Mont', '600 40px Inter', '800 40px Bri'].map(f => document.fonts.load(f, 'Aaéñ¿ÚÍ0')));
const toScreen = v => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
function fadeIn(t, t0, d = 0.35) { return t0 < 0 ? 1 : ss(seg(t, t0, t0 + d)); }
function fadeOut(t, t1, d = 0.3) { return 1 - ss(seg(t, t1, t1 + d)); }
function typeOn(s, t, t0, cps = 28) { if (t0 < 0) return s; return s.slice(0, Math.floor(clamp((t - t0) * cps, 0, s.length))); }
function shadowText(x, s, px, py, font, col = '#fff', align = 'left', a = 1) { x.save(); x.globalAlpha = a; x.font = font; x.textAlign = align; x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 18; x.fillStyle = col; x.fillText(s, px, py); x.restore(); }
const ACCC = '#ffb15c';
// title block: small kicker + big two-line title, left aligned with an accent rule
function title(x, t, t0, t1, kicker, l1, l2, o = {}) { if (t < t0 - 0.01 || t > t1 + 0.35) return; const a = fadeIn(t, t0) * fadeOut(t, t1); const y = o.y ?? 250, X = 80;
  x.save(); x.globalAlpha = a; x.fillStyle = ACCC; x.fillRect(X, y - 46, 70 * eo(t0 < 0 ? 1 : seg(t, t0, t0 + .5)), 5); x.restore();
  shadowText(x, typeOn(kicker, t, t0 < 0 ? -1 : t0, 40), X, y, '600 34px Inter', ACCC, 'left', a);
  let fs = o.size ?? 96; x.font = `900 ${fs}px Mont`; while (Math.max(x.measureText(l1).width, x.measureText(l2 || '').width) > W - 160 && fs > 50) { fs -= 4; x.font = `900 ${fs}px Mont`; }
  shadowText(x, l1, X, y + fs + 10, `900 ${fs}px Mont`, '#ffffff', 'left', a * fadeIn(t, t0 + 0.1));
  if (l2) shadowText(x, l2, X, y + 2 * fs + 16, `900 ${fs}px Mont`, '#ffffff', 'left', a * fadeIn(t, t0 + 0.25));
}
function label(x, t, t0, t1, s, px, py, o = {}) { if (t < t0 || t > t1 + 0.3) return; const a = fadeIn(t, t0, .25) * fadeOut(t, t1); const fs = o.size ?? 40;
  x.save(); x.font = `600 ${fs}px Inter`; const w = x.measureText(s).width; const X = o.align === 'center' ? px - w / 2 : px; x.globalAlpha = a * 0.55; x.fillStyle = '#000'; x.fillRect(X - 18, py - fs - 12, w + 36, fs + 30); x.globalAlpha = a; x.fillStyle = o.acc ? ACCC : '#fff'; x.fillRect(X - 18, py - fs - 12, 5, fs + 30); x.restore();
  shadowText(x, typeOn(s, t, t0, 40), X, py, `600 ${fs}px Inter`, o.acc ? ACCC : '#fff', 'left', a); }
function marker(x, p, s, a, side = 1, pulse = 0) { if (a <= 0) return; x.save(); x.globalAlpha = a; x.strokeStyle = '#fff'; x.lineWidth = 2.4; x.beginPath(); x.arc(p[0], p[1], 16 + 10 * pulse, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.beginPath(); x.arc(p[0], p[1], 4, 0, TAU); x.fill();
  x.beginPath(); x.moveTo(p[0] + side * 22, p[1]); x.lineTo(p[0] + side * 70, p[1] - 40); x.stroke(); x.restore(); shadowText(x, s, p[0] + side * 78, p[1] - 44, '600 34px Inter', '#fff', side > 0 ? 'left' : 'right', a); }
function subs(x, t) { const c = SUBS.find(s => t >= s.t0 - 0.05 && t < s.t1); if (!c) return; const a = c.t0 < .05 ? 1 : Math.min(seg(t, c.t0 - .05, c.t0 + .08), 1 - seg(t, c.t1 - .08, c.t1));
  let fs = 54; x.font = `800 ${fs}px Mont`; while (x.measureText(c.text).width > 960 && fs > 36) { fs -= 2; x.font = `800 ${fs}px Mont`; }
  x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.lineJoin = 'round'; x.lineWidth = 10; x.strokeStyle = 'rgba(0,0,0,.85)'; x.strokeText(c.text, W / 2, 1720); x.fillStyle = '#fff'; x.fillText(c.text, W / 2, 1720); x.restore(); }
