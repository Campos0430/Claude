// Lemo-Opuscar «pro»: shared GLSL (noise, caustics, multilayer colour, water environment) and the spline camera.
import * as THREE from 'three'; import { lut } from './optics.js';
export { THREE };
export const W = 1080, H = 1920, TAU = Math.PI*2, clamp = (x,a=0,b=1) => Math.max(a,Math.min(b,x)), mix = (a,b,k) => a+(b-a)*k, ss = (a,b,x) => { x = clamp((x-a)/(b-a)); return x*x*(3-2*x); }, out3 = x => 1-(1-clamp(x))**3, V = (x,y,z) => new THREE.Vector3(x,y,z);
export const rng = a => () => { a = a+0x6D2B79F5|0; let t = Math.imul(a^a>>>15,1|a); t = t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const L = lut(64,.7); const lutTex = new THREE.DataTexture(new Float32Array(L.out.flatMap(c => [...c,1])),64,1,THREE.RGBAFormat,THREE.FloatType); lutTex.needsUpdate = true;
export const G = { uT:{value:0}, uLut:{value:lutTex}, uCam:{value:new THREE.Vector3()}, uE0:{value:new THREE.Vector3(.075,.018,.004)}, uE1:{value:new THREE.Vector3(.46,.155,.022)}, uE2:{value:new THREE.Vector3(2.6,1.5,.52)}, uKeyC:{value:new THREE.Vector3(3,2.25,1.35)} };
// setEnv: water colour seen by every reflection (low, horizon, top, key light)
export const setEnv = (a,b,c,k) => { G.uE0.value.set(...a); G.uE1.value.set(...b); G.uE2.value.set(...c); G.uKeyC.value.set(...k); };   // shared uniforms
export const COMMON = `precision highp float; uniform float uT; uniform sampler2D uLut; uniform vec3 uCam,uE0,uE1,uE2,uKeyC;
float h1(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); } vec2 h2(vec2 p){ float n = h1(p); return vec2(n,h1(p+n+7.1)); }
float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); vec2 o=vec2(37.,17.); vec2 a=i.xy+o*i.z, b=a+o; vec4 A=vec4(h1(a),h1(a+vec2(1,0)),h1(a+vec2(0,1)),h1(a+1.)), B=vec4(h1(b),h1(b+vec2(1,0)),h1(b+vec2(0,1)),h1(b+1.)); vec4 m=mix(A,B,f.z); vec2 q=mix(m.xy,m.zw,f.y); return mix(q.x,q.y,f.x); }
float fbm(vec3 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+3.1; a*=.5; } return s; }
vec3 film(float c){ return texture2D(uLut, vec2((clamp(c,.735,.995)-.7)/.3,.5)).rgb; }   // multilayer colour by angle
float caus(vec2 p){ float t=uT*.55; vec2 q=p; float c=0.; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.7+t),cos(q.x*1.6-t*1.1))*.55; c+=abs(sin(q.x+q.y*.6)); } return pow(clamp(1.25-c/3.,0.,1.),4.)*2.2; }
const vec3 KEY = normalize(vec3(.25,.86,.45));
vec3 amber(vec3 d){ float y=d.y; vec3 c=mix(uE0,uE1,smoothstep(-.75,.30,y)); c=mix(c,uE2,smoothstep(.25,.95,y)); return c; }
`;
const VP = `varying vec3 vW; varying vec3 vN; varying vec2 vUv;`;
export const mat = (vs, fs, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: 'uniform float uT;\n'+VP+vs, fragmentShader: COMMON+VP+fs, uniforms: { ...G, ...u }, ...o });
export const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
export const VS = `void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`;
// ---- camera: one hermite spline per world, on (target, yaw, pitch, log distance, fov)
export function spline(keys, t) { const n = keys.length; let i = 0; while (i < n-2 && t > keys[i+1][0]) i++; const a = keys[i], b = keys[i+1], h = b[0]-a[0], u = clamp((t-a[0])/h), u2 = u*u, u3 = u2*u; const f = (k,j) => j === 6 ? Math.log(k[6]) : k[j];
  const m = (q,j) => { if (q <= 0 || q >= n-1) return 0; const p = keys[q-1], c = keys[q], x = keys[q+1]; const s0 = (f(c,j)-f(p,j))/(c[0]-p[0]), s1 = (f(x,j)-f(c,j))/(x[0]-c[0]); return s0*s1 <= 0 ? 0 : 2*s0*s1/(s0+s1); };
  const o = []; for (let j = 1; j < 8; j++) o.push((2*u3-3*u2+1)*f(a,j)+(u3-2*u2+u)*h*m(i,j)+(-2*u3+3*u2)*f(b,j)+(u3-u2)*h*m(i+1,j)); o[5] = Math.exp(o[5]); return o; }
