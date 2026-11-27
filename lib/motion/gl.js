// Minimal raw-WebGL helpers + the four shaders used on the page.
import { lite } from './core';

const VERT = `attribute vec2 p;varying vec2 vUv;void main(){vUv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
const NOISE = `
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+17.1;a*=.5;}return v;}
`;

export function program(canvas, frag, names, { alpha = true } = {}) {
  if (lite.on || !canvas) return null;
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha, antialias: false });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return null; } return s; };
  const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 vUv;${NOISE}${frag}`);
  if (!vs || !fs) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = {}; names.forEach((n) => (u[n] = gl.getUniformLocation(pr, n)));
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let lost = false;
  const lostCbs = [];
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); lost = true; lostCbs.forEach((f) => f()); });
  return {
    gl, u,
    fit(dpr = Math.min(devicePixelRatio, 2)) {
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      return [w, h];
    },
    texture(src, unit = 0) {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    },
    draw() { if (lost) return; gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); },
    onLost: (f) => lostCbs.push(f),
    get lost() { return lost; },
  };
}

// ------------------------------------------------------------ ink image reveal
const INK = `
uniform sampler2D uTex;uniform float uProg,uColor,uNoise,uRim,uSeed,uSway,uTime,uAsp;uniform vec2 uOrigin,uPivot;
void main(){
  vec2 uv=vUv;
  if(uSway>0.){vec2 d=uv-uPivot;float r=length(d*vec2(uAsp,1.));
    float a=uSway*(sin(uTime*1.3-r*3.)*.7+sin(uTime*.7-r*1.7)*.3)*r;
    uv=uPivot+mat2(cos(a),-sin(a),sin(a),cos(a))*d;}
  vec4 img=texture2D(uTex,uv);
  vec2 q=vUv*vec2(uAsp,1.);
  float field=length((vUv-uOrigin)*vec2(uAsp,1.))/max(1.,uAsp)*.9+(fbm(q*2.6+uSeed)-.5)*uNoise+(fbm(q*14.+uSeed*3.1)-.5)*.06;
  float t=mix(-.25,1.25,uProg);float m=smoothstep(t,t-.035,field);
  float rim=smoothstep(t-.16,t-.01,field)*m;
  float tc=mix(-.35,1.25,uColor);float c=smoothstep(tc,tc-.12,field);
  float l=dot(img.rgb,vec3(.299,.587,.114));
  vec3 col=mix(vec3(l)*vec3(.98,.98,.97),img.rgb,c);
  col=mix(col,vec3(.043)*img.a,rim*uRim*(1.-c*.6));
  gl_FragColor=vec4(col,img.a)*m;
}`;
export function inkImage(canvas, src, { origin = [0, 1], seed = 1, noise = 0.42, rim = 0.78, pivot = [0.5, 1], dpr } = {}) {
  const P = program(canvas, INK, ['uTex', 'uProg', 'uColor', 'uNoise', 'uRim', 'uSeed', 'uSway', 'uTime', 'uAsp', 'uOrigin', 'uPivot']);
  if (!P) return null;
  P.texture(src, 0);
  const st = { p: 0, c: 0, sway: 0, t: 0 };
  const { gl, u } = P;
  const render = () => {
    const [w, h] = P.fit(dpr);
    gl.uniform1i(u.uTex, 0); gl.uniform1f(u.uProg, st.p); gl.uniform1f(u.uColor, st.c);
    gl.uniform1f(u.uNoise, noise); gl.uniform1f(u.uRim, rim); gl.uniform1f(u.uSeed, seed);
    gl.uniform1f(u.uSway, st.sway); gl.uniform1f(u.uTime, st.t); gl.uniform1f(u.uAsp, w / h);
    gl.uniform2f(u.uOrigin, ...origin); gl.uniform2f(u.uPivot, ...pivot);
    P.draw();
  };
  return { state: st, render, set(p, c) { st.p = p; st.c = c ?? st.c; render(); }, sway(a, t) { st.sway = a; st.t = t; render(); }, onLost: P.onLost };
}

// ------------------------------------------------------------ page veil (cover / reveal)
const VEIL = `
uniform float uP,uMode,uT,uAsp,uSoft,uLine,uLineW,uWash,uWashW;uniform vec2 uFrom;
void main(){
  vec2 q=vec2(vUv.x*uAsp,vUv.y),o=vec2(uFrom.x*uAsp,uFrom.y);
  float maxD=max(max(length(o),length(o-vec2(uAsp,0.))),max(length(o-vec2(0.,1.)),length(o-vec2(uAsp,1.))));
  float d=length(q-o)/maxD;
  float n=fbm(q*2.2+vec2(uT*.025,-uT*.015));
  float f=d+(n-.5)*.26*smoothstep(0.,.25,d);
  float front=mix(-.3,1.3,uP);
  float e=uMode<.5?front-f:f-front;
  float a=smoothstep(0.,uSoft,e);a=a*a*(3.-2.*a);
  float line=uLine*exp(-pow((e-uSoft*.3)/uLineW,2.))*(.55+.45*n);
  float wash=uWash*(1.-a)*exp(min(e,0.)/uWashW)*(.6+.4*n);
  vec3 paper=vec3(228.,228.,226.)/255.;
  vec4 c=vec4(paper,1.)*a;
  c=c+vec4(vec3(150.,150.,156.)/255.,1.)*wash*(1.-c.a);
  c=vec4(mix(c.rgb,vec3(62.,62.,68.)/255.*max(c.a,line),line),max(c.a,line));
  gl_FragColor=c;
}`;
export function veil() {
  const el = document.createElement('canvas'); el.className = 'veil';
  document.body.append(el);
  const P = program(el, VEIL, ['uP', 'uMode', 'uT', 'uAsp', 'uSoft', 'uLine', 'uLineW', 'uWash', 'uWashW', 'uFrom']);
  const st = { p: 0, mode: 0, from: [0.5, 0.5], look: [0.14, 0.2, 0.03, 0.16, 0.16] };
  if (!P) el.classList.add('veil--flat');
  const t0 = performance.now();
  const render = () => {
    if (!P) { el.style.opacity = st.mode === 0 ? st.p : 1 - st.p; return; }
    const [w, h] = P.fit(1); const { gl, u } = P;
    gl.uniform1f(u.uP, st.p); gl.uniform1f(u.uMode, st.mode); gl.uniform1f(u.uT, (performance.now() - t0) / 1000);
    gl.uniform1f(u.uAsp, w / h); gl.uniform2f(u.uFrom, ...st.from);
    const [s, l, lw, wa, ww] = st.look;
    gl.uniform1f(u.uSoft, s); gl.uniform1f(u.uLine, l); gl.uniform1f(u.uLineW, lw); gl.uniform1f(u.uWash, wa); gl.uniform1f(u.uWashW, ww);
    P.draw();
  };
  return {
    el, st, render, shader: !!P,
    cover(from) { st.mode = 0; st.p = 0; st.from = from; st.look = [0.14, 0.2, 0.03, 0.16, 0.16]; render(); },
    reveal(from) { st.mode = 1; st.p = 0; st.from = from; st.look = [0.26, 0.06, 0.04, 0.1, 0.22]; render(); },
    kill() { el.remove(); },
  };
}

// ------------------------------------------------------------ menu "ink tide"
const TIDE = `
uniform float uProg,uTime,uAsp;uniform vec3 uT[6];
void main(){
  vec2 uv=vUv;float y=uv.y;
  float lead=.42;
  float edge=1.-uProg*(1.+lead)+lead*pow(y,.85)+(fbm(vec2(y*3.,uTime*.2))-.5)*.08;
  float inside=smoothstep(edge-.004,edge+.004,uv.x);
  float band=exp(-pow((uv.x-edge)/.012,2.));
  float wash=smoothstep(edge-.25,edge,uv.x)*(1.-inside)*.35;
  vec2 q=vec2(uv.x*uAsp,uv.y);
  for(int i=0;i<6;i++){vec3 t=uT[i];if(t.z<=0.)continue;vec2 d=q-vec2(t.x*uAsp,t.y);float r=length(d);
    float a=t.z*2.5*exp(-r*r/.017);q=vec2(t.x*uAsp,t.y)+mat2(cos(a),-sin(a),sin(a),cos(a))*d;}
  float m=0.;
  vec2 s1=vec2(.3*uAsp,.3),s2=vec2(.75*uAsp,.65),s3=vec2(.5*uAsp,.9);
  float w=fbm(q*1.6+uTime*.03)*.6;
  m+=sin(length(q-s1)*28.+w*12.-uTime*.3);m+=sin(length(q-s2)*22.+w*10.+uTime*.25);m+=sin(length(q-s3)*18.+w*8.);
  m=smoothstep(.6,1.,abs(m/3.)*1.6);
  vec3 night=vec3(33.)/255.,ink=vec3(104.,104.,108.)/255.;
  vec3 col=mix(night,ink,m*.35);
  col=mix(col,vec3(11.,11.,12.)/255.,band*.9);
  vec4 c=vec4(col,1.)*max(inside,band);
  c+=vec4(vec3(150.,150.,152.)/255.,1.)*wash*(1.-c.a);
  gl_FragColor=c;
}`;
export function tide(canvas) {
  const P = program(canvas, TIDE, ['uProg', 'uTime', 'uAsp', 'uT']);
  if (!P) return null;
  return {
    draw(prog, time, touches) {
      const [w, h] = P.fit(Math.min(devicePixelRatio, 1.5)); const { gl, u } = P;
      gl.uniform1f(u.uProg, prog); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uAsp, w / h);
      const arr = new Float32Array(18); touches.slice(0, 6).forEach((t, i) => arr.set([t.x, t.y, t.s], i * 3));
      gl.uniform3fv(u.uT, arr);
      P.draw();
    },
  };
}

// ------------------------------------------------------------ lake water reflection
const WATER = `
uniform sampler2D uTex;uniform float uTime,uTop,uFade;
void main(){
  float y=(vUv.y-uTop)/(1.-uTop);
  if(y<0.){gl_FragColor=vec4(0.);return;}
  float z=1./(y+.06);float t=uTime;float x=vUv.x;
  float w=.6*sin(z*2.2-t*1.1+.6*sin(x*6.+t*.3))+.4*sin(z*5.3-t*1.7+x*14.);
  float amp=mix(.0015,.011,y);
  float my=uTop-y*(1.-uTop)*1.15-.004*y*cos(z*3.1-t*1.3);
  vec2 uv=vec2(x+w*amp,clamp(my+w*amp*.6,0.,uTop));
  vec4 c=texture2D(uTex,uv);
  vec3 col=c.rgb*mix(.62,.38,y);
  float glint=exp(-pow((x-.745)/.035,2.))*smoothstep(.0,.6,abs(w))*(1.-y)*.35;
  col+=vec3(.95,.85,.88)*glint;
  gl_FragColor=vec4(col,1.)*uFade;
}`;
export function water(canvas, plate, top) {
  const P = program(canvas, WATER, ['uTex', 'uTime', 'uTop', 'uFade']);
  if (!P) return null;
  P.texture(plate, 0);
  const st = { fade: 0 };
  const fn = (time) => {
    P.fit(Math.min(devicePixelRatio, 1.5)); const { gl, u } = P;
    gl.uniform1i(u.uTex, 0); gl.uniform1f(u.uTime, time); gl.uniform1f(u.uTop, top); gl.uniform1f(u.uFade, st.fade);
    P.draw();
  };
  fn.state = st;
  return fn;
}
