// Lemo-Opuscar «pro»: real depth of field, soft bloom and a film grade. Replaces EffectComposer.
// const develop = createPost(renderer, scene, cam, W, H); develop({ foc, ap, bloom, exp, wash, wc, t }) once per frame.
import { THREE } from './gl.js';
export function createPost(R, scene, cam, W, H) {
const rt = (w,h,o={}) => new THREE.WebGLRenderTarget(w,h,{ type: THREE.HalfFloatType, ...o }); const S = rt(W,H,{ samples: 4, depthTexture: new THREE.DepthTexture(W,H,THREE.UnsignedIntType) });
const D0 = rt(W/2,H/2), D1 = rt(W/2,H/2), B = [4,8,16].map(k => [rt(W/k|0,H/k|0), rt(W/k|0,H/k|0)]); const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1,1,1,-1,0,1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2,2)); quad.frustumCulled = false; qs.add(quad);
const P = (fs,u) => new THREE.ShaderMaterial({ depthTest:false, depthWrite:false, vertexShader:'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader:'precision highp float; varying vec2 u;'+fs, uniforms:u });
const v2 = () => ({ value: new THREE.Vector2() }), nl = () => ({ value: null });
const LIN = `uniform sampler2D tD; uniform float near,far,foc,ap; float lin(vec2 p){ float z=texture2D(tD,p).x*2.-1.; return 2.*near*far/(far+near-z*(far-near)); } float coc(vec2 p){ float z=lin(p); return clamp(ap*abs(z-foc)/z,0.,1.); }`;
const du = { tC:nl(), tD:nl(), near:{value:0}, far:{value:0}, foc:{value:0}, ap:{value:0} };
const mPre = P(LIN+`uniform sampler2D tC; void main(){ gl_FragColor=vec4(min(texture2D(tC,u).rgb,vec3(7.)),coc(u)); }`, du);
const mDof = P(`uniform sampler2D t; uniform vec2 px; void main(){ vec4 c=texture2D(t,u); vec3 s=c.rgb; float w=1.; for(int i=1;i<30;i++){ float r=sqrt(float(i)/30.),a=float(i)*2.39996; vec2 o=vec2(cos(a),sin(a))*r; vec4 q=texture2D(t,u+o*px*24.*max(c.a,.25)); float k=smoothstep(r*.8-.05,r*.8+.05,max(q.a,.02)/max(c.a,.25))*(1.+min(dot(q.rgb,vec3(.25)),4.)*q.a); s+=q.rgb*k; w+=k; } gl_FragColor=vec4(s/w,c.a); }`, { t:nl(), px:v2() });
const mBr = P(`uniform sampler2D t; void main(){ vec3 c=texture2D(t,u).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.75,2.2,l),1.); }`, { t:nl() });
const mBl = P(`uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-7;i<=7;i++){ float k=exp(-float(i*i)/18.); s+=texture2D(t,u+d*float(i)).rgb*k; w+=k; } gl_FragColor=vec4(s/w,1.); }`, { t:nl(), d:v2() });
const mFin = P(LIN+`uniform sampler2D tC,tB,b0,b1,b2; uniform float uBl,uSeed,uExp,uWash; uniform vec3 uWc; float h(vec2 p){ p=fract(p*vec2(123.34,456.21)+uSeed); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  vec3 tone(vec3 x){ x*=uExp; float l=max(x.r,max(x.g,x.b)); vec3 f=x*(1.+x*.06)/(1.+x*.72); float m=l*(1.+l*.06)/(1.+l*.72); vec3 k=l>0.?x/l*m:x; return clamp(mix(f,k,.55),0.,1.); }
  void main(){ vec3 c=texture2D(tC,u).rgb; vec4 b=texture2D(tB,u); float k=smoothstep(.05,.22,max(coc(u),b.a*.9)); c=mix(c,b.rgb,k); c+=(texture2D(b0,u).rgb*.5+texture2D(b1,u).rgb*.45+texture2D(b2,u).rgb*.5)*uBl; c=mix(c,uWc,uWash); c*=1.-.28*pow(length((u-.5)*vec2(.95,1.1))*1.35,3.);
    c=tone(c); c=pow(c,vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.55); c+=(h(gl_FragCoord.xy)-.5)*.022; gl_FragColor=vec4(c,1.); }`, { ...du, tB:nl(), b0:nl(), b1:nl(), b2:nl(), uBl:{value:.6}, uSeed:{value:0}, uExp:{value:1}, uWash:{value:0}, uWc:{value:new THREE.Color()} });
const pass = (m,tgt) => { quad.material = m; R.setRenderTarget(tgt); R.render(qs,qc); };
const develop = function(o) { R.setRenderTarget(S); R.setClearColor(0x000000,1); R.clear(); R.render(scene,cam); du.tC.value = S.texture; du.tD.value = S.depthTexture; du.near.value = cam.near; du.far.value = cam.far; du.foc.value = o.foc; du.ap.value = o.ap;
  pass(mPre,D0); mDof.uniforms.t.value = D0.texture; mDof.uniforms.px.value.set(2/W,2/H); pass(mDof,D1); mBr.uniforms.t.value = D1.texture; let src = null;
  B.forEach(([a,b],i) => { if (!i) pass(mBr,a); else { mBl.uniforms.t.value = src; mBl.uniforms.d.value.set(0,0); pass(mBl,a); } mBl.uniforms.t.value = a.texture; mBl.uniforms.d.value.set(1/a.width,0); pass(mBl,b); mBl.uniforms.t.value = b.texture; mBl.uniforms.d.value.set(0,1/a.height); pass(mBl,a); src = a.texture; });
  const u = mFin.uniforms; u.tB.value = D1.texture; u.b0.value = B[0][0].texture; u.b1.value = B[1][0].texture; u.b2.value = B[2][0].texture; u.uBl.value = o.bloom ?? .6; u.uExp.value = o.exp ?? 1; u.uSeed.value = ((o.t ?? 0)*7.3)%1; u.uWash.value = o.wash ?? 0; u.uWc.value.setRGB(...(o.wc ?? [0,0,0])); pass(mFin,null); };
return develop; }
