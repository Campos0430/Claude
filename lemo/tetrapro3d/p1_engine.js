import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { G, setEnv } from './pro/gl.js'; import { createPost } from './pro/post.js'; import { createCaptions } from './pro/captions.js'; import { makeFish as proFish, flank, X } from './pro/tetra.js';

const WORDS = await (await fetch('words.json')).json(); const W = 1080, H = 1920, TAU = Math.PI * 2; const DUR = +(WORDS[WORDS.length - 1].e + 1.0).toFixed(2);
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const ss = x => { x = clamp(x); return x * x * (3 - 2 * x); };
const eio = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eo = x => 1 - Math.pow(1 - clamp(x), 3);
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H); renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);
const OX = document.getElementById('ov').getContext('2d');
const scene = new THREE.Scene(); scene.background = new THREE.Color('#000000');
const cam = new THREE.PerspectiveCamera(38, W / H, 0.05, 5000);
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, cam));
const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), 0.5, 0.4, 1.1); composer.addPass(bloom);
// ---------------- GLSL noise ----------------
const NOISE = /* glsl */`
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;} vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);} vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){ const vec2 C=vec2(1./6.,1./3.); const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx); vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy; i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857; vec3 ns=n_*D.wyz-D.xzx; vec4 j=p-49.*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.-abs(x)-abs(y); vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.; vec4 s1=floor(b1)*2.+1.; vec4 sh=-step(h,vec4(0.)); vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3))); p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.); m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3))); }
float fbm(vec3 p){ float a=.5, s=0.; for(int i=0;i<5;i++){ s+=a*snoise(p); p*=2.03; a*=.5; } return s; }
`;

// ---------------- the star: boiling surface, limb darkening, a wedge that can be cut away ----------------
function starMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { uPh: { value: new THREE.Vector2(1, 0) }, uHot: { value: new THREE.Color(3.2, 1.9, 0.9) }, uCool: { value: new THREE.Color(0.7, 0.12, 0.03) }, uPulse: { value: 0 }, uScale: { value: 2.2 }, uCut: { value: 0 }, uInner: { value: new THREE.Color(1.0, 0.38, 0.08) } },
    side: THREE.DoubleSide,
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = position; vec4 w = modelMatrix*vec4(position,1.); vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: NOISE + `uniform vec2 uPh; uniform vec3 uHot, uCool, uInner; uniform float uPulse, uScale, uCut; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 d = normalize(vP);
        if (uCut > 0.5 && d.x > 0.0 && d.z > 0.0) discard;                        // the cutaway wedge faces the camera
        vec3 q = d*uScale + vec3(uPh*0.6, 0.0);
        float g = fbm(q*1.0);  float c = 1.0 - abs(snoise(q*4.0 + g));          // large convection cells + fine granulation
        float n = 0.45 + 0.5*g + 0.35*c*c;
        float spots = smoothstep(0.55, 0.8, snoise(q*0.7 + 9.0)); n *= 1.0 - 0.45*spots;
        if (!gl_FrontFacing) { gl_FragColor = vec4(uInner*(0.6 + 0.4*n), 1.0); return; }   // inside the cut: hot interior
        float mu = clamp(dot(normalize(vN), vV), 0.0, 1.0);
        float limb = 0.22 + 0.78*pow(mu, 0.7);
        vec3 col = mix(uCool, uHot, clamp(n, 0.0, 1.2)) * limb * (1.0 + 0.6*uPulse);
        col += uHot*0.15*pow(1.0-mu, 3.0)*(1.0+uPulse);
        gl_FragColor = vec4(col, 1.0); }`,
  });
}
// halo / corona: camera-facing additive quad
function glowMaterial(col) {
  return new THREE.ShaderMaterial({ uniforms: { uCol: { value: new THREE.Color(col) }, uI: { value: 1 }, uR: { value: 0.33 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv*2.-1.; vec4 mv = modelViewMatrix*vec4(0.,0.,0.,1.); vec3 s = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), 1.); mv.xy += position.xy*s.xy; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uI, uR; varying vec2 vUv; void main(){ float r = length(vUv); float a = smoothstep(1.0, uR, r)*exp(-max(r-uR,0.)*3.0); gl_FragColor = vec4(uCol*a*uI, 1.0); }` });
}
function makeStar(R, hot, cool, scale = 2.2) {
  const g = new THREE.Group();
  const m = starMaterial(); m.uniforms.uHot.value.set(...hot); m.uniforms.uCool.value.set(...cool); m.uniforms.uScale.value = scale;
  const body = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), m); g.add(body);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), glowMaterial(new THREE.Color(hot[0] * .12, hot[1] * .09, hot[2] * .08))); halo.scale.set(R * 2.6, R * 2.6, 1); halo.renderOrder = 2; g.add(halo);
  return { g, body, halo, m };
}
// inner layers for the cutaway: hydrogen shell, helium shell (the one that flashes), carbon–oxygen core
function layer(R, col, emissive) { const m = starMaterial(); m.uniforms.uHot.value.set(...col); m.uniforms.uCool.value.set(col[0] * .45, col[1] * .4, col[2] * .4); m.uniforms.uInner.value.set(...emissive); m.uniforms.uCut.value = 1; m.uniforms.uScale.value = 3.0; return new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), m); }

// ---------------- particles: soft round sprites ----------------
function pointsMat(size, opacity = 1) {
  return new THREE.ShaderMaterial({ uniforms: { uSize: { value: size }, uOp: { value: opacity }, uPx: { value: H / (2 * Math.tan(THREE.MathUtils.degToRad(38) / 2)) }, uScale: { value: 1 }, uGrow: { value: 1 }, uTw: { value: 0 }, uMax: { value: 64 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexColors: true,
    vertexShader: `attribute float aS; uniform float uSize, uPx, uScale, uGrow, uTw, uMax; varying vec3 vC; varying float vA;
      void main(){ vC = color; vec3 p = position*uScale; p.y *= uGrow; vec4 mv = modelViewMatrix*vec4(p,1.); gl_PointSize = clamp(uSize*aS*uPx/-mv.z, 1.5, uMax); vA = 1.0 - uTw*0.5*(0.5+0.5*sin(aS*91.0 + p.x*30.0)); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uOp; varying vec3 vC; varying float vA; void main(){ vec2 d = gl_PointCoord*2.-1.; float r = dot(d,d); if (r>1.) discard; float a = exp(-r*3.0); gl_FragColor = vec4(vC*a*uOp*vA, 1.0); }` });
}
function pointCloud(n, fn, size, op = 1) {
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), s = new Float32Array(n);
  for (let i = 0; i < n; i++) { const r = fn(i); pos.set(r.p, i * 3); col.set(r.c, i * 3); s[i] = r.s ?? 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
  const o = new THREE.Points(g, pointsMat(size, op)); o.frustumCulled = false; return o;
}
const gauss = R => { let u = 0; for (let i = 0; i < 4; i++) u += R(); return (u - 2) / 1.15; };
const randDir = R => { const z = R() * 2 - 1, a = R() * TAU, r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, z, Math.sin(a) * r]; };

// ---------------- WORLD: deep sky ----------------
const SKY = (() => { const R = mulberry(3); return pointCloud(9000, () => { const d = randDir(R), r = 1500, k = R(); const c = k < .2 ? [0.7, 0.8, 1.3] : k < .5 ? [1.2, 1.1, 1.0] : k < .8 ? [1.3, 1.0, 0.7] : [1.3, 0.75, 0.55]; const b = Math.pow(R(), 6) * 1.6 + .1; return { p: [d[0] * r, d[1] * r, d[2] * r], c: c.map(v => v * b), s: 0.5 + R() * 1.2 }; }, 4.5); })();
scene.add(SKY);
// a faint background band (dusty milky way) for the star shots
const BAND = (() => { const R = mulberry(5); return pointCloud(14000, () => { const a = R() * TAU, h = gauss(R) * 0.09, r = 1400; const d = [Math.cos(a), h + 0.25 * Math.sin(a), Math.sin(a)]; const L = Math.hypot(...d); const k = R(); return { p: d.map(v => v / L * r), c: (k < .5 ? [0.55, 0.45, 0.6] : [0.7, 0.55, 0.45]).map(v => v * (0.05 + R() * .12)), s: 1 + R() * 2.5 }; }, 7, 0.5); })();
BAND.rotation.set(0.9, 0.3, 0.4); scene.add(BAND);
