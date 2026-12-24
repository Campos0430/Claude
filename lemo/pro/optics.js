// Reflected colour of a stack of guanine platelets in cytoplasm, by the transfer-matrix method.
// Data: ~20 platelets, 27 nm thick, ~150 nm apart (Liu et al. 2026, as reported). n = 1.83 guanine, 1.33 cytoplasm.
const cx = (a, b) => [a, b], mul = (a, b) => [a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]], add = (a, b) => [a[0]+b[0], a[1]+b[1]], sub = (a, b) => [a[0]-b[0], a[1]-b[1]], ab2 = a => a[0]*a[0]+a[1]*a[1];
function rnd(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
export function reflect(lam, cos0, d, pol) { // d = list of [gap, plate] thickness in nm
  const n0 = 1.33, n1 = 1.83, s0 = Math.sqrt(1 - cos0*cos0), c1 = Math.sqrt(1 - (n0*s0/n1)**2); const q0 = pol ? n0/cos0 : n0*cos0, q1 = pol ? n1/c1 : n1*c1;
  let A = cx(1,0), B = cx(0,0), C = cx(0,0), D = cx(1,0);
  for (const [g, p] of d) for (const [n, c, q, t] of [[n1, c1, q1, p], [n0, cos0, q0, g]]) { const f = 2*Math.PI*n*c*t/lam, co = Math.cos(f), si = Math.sin(f);
    const a = cx(co,0), b = cx(0, si/q), e = cx(0, si*q); [A, B, C, D] = [add(mul(A,a), mul(B,e)), add(mul(A,b), mul(B,a)), add(mul(C,a), mul(D,e)), add(mul(C,b), mul(D,a))]; }
  const u = add(A, mul(B, cx(q0,0))), v = add(C, mul(D, cx(q0,0))); const num = sub(mul(cx(q0,0), u), v), den = add(mul(cx(q0,0), u), v); return ab2(num)/ab2(den); }
const G = (x, m, a, b) => Math.exp(-.5*((x-m)*(x < m ? a : b))**2);
const cie = l => [1.056*G(l,599.8,.0264,.0323)+.362*G(l,442,.0624,.0374)-.065*G(l,501.1,.049,.0382), .821*G(l,568.8,.0213,.0247)+.286*G(l,530.9,.0613,.0322), 1.217*G(l,437,.0845,.0278)+.681*G(l,459,.0385,.0725)];
export function lut(N = 64, cmin = .7) { const out = []; const peaks = [];
  for (let i = 0; i < N; i++) { const c = cmin + (1-cmin)*i/(N-1); const X = [0,0,0]; let Y = 0, best = [0,0];
    for (let l = 400; l <= 700; l += 10) { let r = 0; for (let k = 0; k < 8; k++) { const R = rnd(11+k*97); const d = Array.from({length: 20}, () => [150*(1+.10*(R()-.5)), 27*(1+.15*(R()-.5))]); r += (reflect(l,c,d,0)+reflect(l,c,d,1))/16; } const m = cie(l); for (let j = 0; j < 3; j++) X[j] += r*m[j]; Y += m[1]; if (r > best[1]) best = [l, r]; }
    const [x,y,z] = X.map(v => v/Y); out.push([3.2406*x-1.5372*y-.4986*z, -.9689*x+1.8758*y+.0415*z, .0557*x-.204*y+1.057*z].map(v => Math.max(0,v))); peaks.push([c, ...best]); }
  return { out, peaks }; }
