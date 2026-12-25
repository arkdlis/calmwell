/* The picture: the valley, mills and airship drawn at twice the dither grid, averaged down and mapped through Shore's
   Mills ramps. Every pass writes three numbers: brightness, how far toward the olive ramp, how far toward the night ramp.
   day = [sunlight, dusk, glow, sky]. What must read at a glance (aim, marks, hits) is drawn sharp by overlay.js.
   Along the valley everything is drawn relative to `org`, which moves up now and then, so an endless flight keeps its precision. */

import { millShape, sailShape, towerShape, bellShape, lanternShape, flowersShape, gooseShape, wingShape, kiteShape, balloonShape, lineShape, beaconShape, flameShape, houseShape, bridgeShape, stoneShape, chimesShape, foldShape, sheepShape, shipShape, propShape, callShape, lampAt, PROPS, HUB, BELL, CHUNK } from './world.js';

const SS = 2, L = norm([-.72, .5, -.34]);   // the sun you see is ahead; the light comes more from behind, so fronts read

/* the day's colours, a pair of ramps from dark to light: open land and sky, then grass and shade. Each dawn brings the next pair.
   The night ramp is the same for all. */
const DARK = [.05, .05, .04], PALE = [.93, .90, .77], ramp = (...c) => [DARK, ...c, PALE].flat();
export const DAYS = [
  [ramp([.11, .10, .06], [.37, .29, .13], [.78, .55, .19], [.93, .78, .43]), ramp([.10, .10, .07], [.43, .44, .26], [.60, .60, .33], [.80, .78, .52])],        // ochre and olive
  [ramp([.13, .08, .09], [.40, .22, .20], [.76, .44, .36], [.93, .72, .54]), ramp([.11, .08, .10], [.36, .27, .33], [.56, .43, .45], [.82, .67, .59])],        // rose and plum
  [ramp([.08, .11, .09], [.26, .31, .21], [.62, .60, .35], [.87, .80, .52]), ramp([.07, .11, .10], [.24, .36, .32], [.44, .55, .46], [.72, .78, .61])],        // straw and sage
  [ramp([.14, .07, .045], [.46, .21, .10], [.83, .42, .17], [.95, .70, .38]), ramp([.11, .08, .06], [.42, .31, .20], [.62, .49, .29], [.84, .70, .46])]        // ember and tan
];

const HEAD = `#version 300 es
precision highp float;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bayer4(vec2 a){return bayer2(.5*a)*.25+bayer2(a);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const SKY = `
uniform float time,aur;uniform vec3 sun;uniform vec4 day;
vec3 skyBase(vec3 d){                                    // a warm band along the horizon, brightest under the sun; dusk comes down from above
  float ah=.5+.5*dot(normalize(d.xz+1e-5),normalize(sun.xz)),e=abs(d.y),g=day.z;
  float v=(.34+.12*ah)*day.w+g*(.34*exp(-e*5.)*(.3+.7*ah*ah)+.14*exp(-e*1.5)*ah*ah);
  float m=(.8*(1.-ah)*exp(-e*1.5)+.45*smoothstep(.15,.8,e))*(1.-.6*day.y);
  float c=day.y*clamp(.7+.6*e-.9*g*exp(-e*4.)*ah*ah,0.,1.);
  return vec3(v,m,c);
}
vec3 sky(vec3 d){
  vec3 b=skyBase(d);float s=dot(d,sun);
  b.x+=(.16*smoothstep(.95,.9993,s)+.2*pow(max(s,0.),300.))*day.z;
  float cl=0.;
  if(d.y>.012){                                          // long bands of cloud at 45 degrees to the sun
    vec2 k=normalize(sun.xz),q=normalize(vec2(k.x-k.y,k.x+k.y));
    vec2 uv=vec2(dot(d.xz,q),dot(d.xz,vec2(-q.y,q.x)))/(d.y+.08)*1.1+vec2(time*.006,0.);
    float n=n2(uv*vec2(1.,8.))*.55+n2(uv*vec2(2.3,17.)+3.1)*.3+n2(uv*vec2(5.,23.)+7.)*.15;
    cl=smoothstep(.5,.72,n)*smoothstep(.012,.05,d.y)*(1.-smoothstep(.25,.55,d.y));
    float ss=max(dot(normalize(d.xz),k),0.),lit=(.2+.55*pow(ss,4.)+.2*smoothstep(.62,.8,n)*ss)*(.25+.75*day.x);
    b=mix(b,vec3(.3*day.w+.6*lit,.75*(1.-lit)*(1.-.5*day.y),day.y*(1.-lit)),cl*.85);
  }
  if(day.y>.5&&d.y>.02){
    vec2 a=vec2(atan(d.z,d.x),asin(d.y))*30.,ce=floor(a),f=fract(a)-.5-(vec2(hash(ce+3.1),hash(ce+7.7))-.5)*.5;
    float st=step(.965,hash(ce))*smoothstep(.17,.08,length(f))*(1.-cl)*smoothstep(.5,.9,day.y)*smoothstep(.03,.14,d.y);
    b.x+=st*(.35+.4*hash(ce+1.3));b.z=mix(b.z,.9,st);b.y*=1.-st;
  }
  if(aur>0.&&d.y>.01){                                   // the green aurora: slow tall curtains over the way ahead
    float az=atan(d.z,d.x),y0=.05+.05*sin(az*3.+time*.05)+.06*n2(vec2(az*6.,time*.06)),h=d.y-y0;
    float A=aur*smoothstep(-.015,.01,h)*exp(-max(h,0.)/.27)*(.5+.5*n2(vec2(az*34.,time*.14)))*smoothstep(.12,.55,n2(vec2(az*2.2+time*.025,1.7)));
    b.x+=A*.85;b.z=mix(b.z,1.,min(A*2.,1.));b.y*=1.-min(A,1.);
  }
  b.x=max(b.x,smoothstep(.9991,.9995,s)*(1.-.5*cl)*day.z);
  return b;
}
`;
const VS_FULL = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FS_SKY = HEAD + SKY + `
uniform vec2 sres,tn;uniform vec3 cr,cu,cf;out vec4 o;
void main(){vec2 n=gl_FragCoord.xy/sres*2.-1.;o=vec4(sky(normalize(cf+n.x*tn.x*cr+n.y*tn.y*cu)),1);}`;
const VS_MESH = `#version 300 es
layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in float aM;
uniform mat4 vp,M;out vec3 vP,vN;flat out float vM;
void main(){vec4 p=M*vec4(aP,1);vP=p.xyz;vN=mat3(M)*aN;vM=aM;gl_Position=vp*p;}`;
const FS_MESH = HEAD + SKY + `
uniform vec3 eye,Ld;uniform float lamp,wake,water,fade;uniform vec2 mist;uniform vec4 MC[12],PL[4];
in vec3 vP,vN;flat in float vM;out vec4 o;
void main(){
  if(fade<1.&&bayer4(gl_FragCoord.xy*.5)+.03>fade)discard;
  vec3 dv=vP-eye;float dist=length(dv);vec3 dir=dv/dist,n=normalize(vN);vec3 c;
  if(water>.5){
    vec2 w=vec2(sin(vP.x*.5+time*1.1)+sin(vP.z*.7-time*.8),sin(vP.z*.55+time*.9)+sin(vP.x*.8+vP.z*.4-time*1.3));
    vec3 r=reflect(dir,normalize(vec3(w.x*.05,1.,w.y*.05)));c=sky(vec3(r.x,abs(r.y),r.z));c.x=c.x*.85+.04;
  }else{
    if(vM>.5&&dot(n,dir)>0.)n=-n;
    float dif=max(dot(n,Ld),0.)*day.x,v=.07+.66*dif+(.16+.2*day.y)*(.5+.5*n.y),mx=0.;
    if(vM<.5){                                           // grass on the slopes, chalk where it is steep, furrows on the flat
      float steep=1.-smoothstep(.6,.9,n.y),tuft=n2(vP.xz*.5)*.6+n2(vP.xz*1.7)*.4,plot=n2(vP.xz*.035);
      v+=.06*steep+.05*(tuft-.5)*(1.-steep)+.09*(plot-.5);
      v+=.022*sin(dot(vP.xz,vec2(cos(floor(plot*5.)),sin(floor(plot*5.))))*1.6)*(1.-steep)*smoothstep(.45,.6,plot)*smoothstep(260.,90.,dist);
      mx=.5*(1.-steep)*smoothstep(.3,.7,n2(vP.xz*.02+4.));
    }else if(vM<1.2)v=v*.9+.17+wake*.1;                    // whitewash
    else if(vM<1.8)v=v*.8+.08;                             // field stone
    else if(vM<2.5)v=v*.5+.02;                             // wood
    else if(vM<3.5){v=v*.55+.02;mx=.9;}                    // leaves
    else if(vM<4.5)v=v*.85+.16+.12*max(dot(n,-dir),0.)+wake*.08;   // canvas
    else if(vM<5.5){vec3 h=normalize(Ld-dir);v=v*.55+.08+.45*pow(max(dot(n,h),0.),14.)*(.3+.7*day.x);}   // brass
    else if(vM<6.5){v=.45+.5*lamp;dif=1.;}                 // the lamp
    else if(vM<7.5)v=v*.7+.07+.1*max(dot(n,-dir),0.);      // the darker gores
    else if(vM<8.5)v=v*.4+.12+.5*wake;                     // petals
    else{v=.16+.82*smoothstep(.15,.8,abs(dot(n,dir)));dif=1.;} // a call: its own light, with a dark rim to read on bright sky
    c=vec3(v,max(.8*(1.-smoothstep(.04,.4,dif)),mx)*(1.-.7*day.y),day.y*(1.-.9*smoothstep(0.,.3,dif)));
    if((vM>5.5&&vM<6.5)||vM>8.5)c.yz=vec2(0.);
  }
  float near=0.;                                          // light from the ship and from bright calls, warm on the land around
  if(vM<8.5)for(int i=0;i<4;i++)if(PL[i].w>0.){vec3 l=PL[i].xyz-vP;float d=dot(l,l);near+=PL[i].w*exp(-d/1500.)*(.4+.6*max(dot(n,l/sqrt(d+1.)),0.));}
  near=min(near,1.);c.x+=near*mix(.4,.62,day.y)*max(0.,.95-c.x);c.y*=1.-.85*near;c.z*=1.-min(1.,near*2.4);
  float haze=vM>8.5?.35:1.;                               // calls stay clear of haze and mist
  float lift=1.;for(int i=0;i<12;i++){vec2 e=vP.xz-MC[i].xy;lift*=1.-MC[i].z*exp(-dot(e,e)/2600.);}
  vec3 far=skyBase(normalize(vec3(dir.x,.02,dir.z)));
  c=mix(c,far,smoothstep(90.,560.,dist)*.93*haze);
  float top=mist.y+7.*(n2(vP.xz*.018+vec2(time*.03,0.))-.5)+3.*(n2(vP.xz*.06-vec2(0.,time*.05))-.5);   // valley mist, under its ceiling
  float a=mist.x*smoothstep(top,top-17.,vP.y)*smoothstep(25.,170.,dist)*lift;
  c=mix(c,vec3(.52*day.w+.16*day.z+.06,.7*(1.-.7*day.y),day.y*.8),min(a,.86)*haze);
  c.x+=.18*near*day.y;c.z*=1.-min(1.,near*1.5);
  o=vec4(c,1);
}`;
const VS_PT = `#version 300 es
layout(location=0) in vec4 aP;uniform mat4 vp;uniform vec3 eye,mid;uniform float time,psz,wind;out float vA;
void main(){vec3 B=vec3(90.,50.,120.);vec3 q=aP.xyz*B+vec3(time*1.6+sin(time*.3+aP.w*40.)*2.,sin(time*.5+aP.w*20.)*1.5,-wind);
  vec3 p=mid+mod(q-mid,B)-B*.5;float d=length(p-eye);vA=smoothstep(8.,25.,d)*(1.-smoothstep(60.,110.,d))*(.25+.6*aP.w);
  gl_Position=vp*vec4(p,1);gl_PointSize=clamp(psz*60./d,1.,3.*psz);}`;
const FS_PT = HEAD + `in float vA;out vec4 o;void main(){if(vA<=bayer4(gl_FragCoord.xy)+.02)discard;o=vec4(.8,0.,0.,1);}`;
const FS_COMP = HEAD + `
uniform vec2 res,sres;uniform float px,D,shown,veil,time;uniform sampler2D scene;out vec4 o;
uniform vec3 A[6],B[6];
const vec3 C[6]=vec3[6](vec3(.03,.04,.055),vec3(.06,.085,.12),vec3(.14,.19,.22),vec3(.27,.35,.36),vec3(.36,.8,.48),vec3(.84,.96,.86));
void main(){
  vec2 frag=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),dc=floor(frag/px/D);
  vec3 s=texture(scene,(vec2(dc.x,sres.y-1.-dc.y)+.5)/sres).rgb;float bay=bayer4(dc);
  vec2 q=(frag-res*.5)/vec2(min(res.x,res.y*1.5)*.5,res.y*.4);s.x*=1.-veil*.66*exp(-dot(q,q)*1.1);   // a dark oval behind the intro text
  float v=clamp(floor(s.x*9.+bay)/9.,0.,1.)*5.;int i=int(min(floor(v),4.));float f=v-float(i);
  vec3 col=mix(mix(mix(A[i],A[i+1],f),mix(B[i],B[i+1],f),s.y),mix(C[i],C[i+1],f),s.z);
  float rr=length(frag-res*.5)/length(res*.5);col*=1.-.28*rr*rr;
  col=mix(vec3(.09,.071,.055),col,step(bay+.001,clamp(shown*2.2-rr*1.1,0.,1.)));
  o=vec4(col+(hash(dc+fract(time))-.5)*.02,1);
}`;

/* ---------- small matrix helpers (column-major) ---------- */
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function norm(a) { const l = Math.hypot(...a); return a.map(v => v / l); }
function mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
const move = (x, y, z, s = 1) => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, x, y, z, 1]);
const rotY = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const rotZ = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };

export class Renderer {
  constructor(cv) {
    const gl = this.gl = cv.getContext('webgl2', { antialias: false, alpha: false }); this.cv = cv;
    if (!gl) return;
    const S = ['time', 'aur', 'sun', 'day'];
    this.sky = this.program(VS_FULL, FS_SKY, [...S, 'sres', 'tn', 'cr', 'cu', 'cf']);
    this.mesh = this.program(VS_MESH, FS_MESH, [...S, 'vp', 'M', 'eye', 'Ld', 'lamp', 'wake', 'water', 'fade', 'mist', 'MC', 'PL']);
    this.pt = this.program(VS_PT, FS_PT, ['vp', 'eye', 'mid', 'time', 'psz', 'wind']);
    this.comp = this.program(VS_FULL, FS_COMP, ['res', 'sres', 'px', 'D', 'shown', 'veil', 'time', 'scene', 'A', 'B']);
    this.tex = gl.createTexture(); this.fbo = gl.createFramebuffer(); this.rb = gl.createRenderbuffer();
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    for (const [k, v] of [['MIN_FILTER', 'LINEAR'], ['MAG_FILTER', 'LINEAR'], ['WRAP_S', 'CLAMP_TO_EDGE'], ['WRAP_T', 'CLAMP_TO_EDGE']]) gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + k], gl[v]);
    for (const [k, f] of Object.entries({ mill: millShape, sail: sailShape, tower: towerShape, bell: bellShape, lantern: lanternShape, flowers: flowersShape, goose: gooseShape, wing: wingShape, kite: kiteShape, balloon: balloonShape, tether: lineShape, beacon: beaconShape, flame: flameShape, house: houseShape, bridge: bridgeShape, stone: stoneShape, chimes: chimesShape, fold: foldShape, sheep: sheepShape })) this[k] = this.vao(f());
    this.ship = this.vao(shipShape()); this.prop = this.vao(propShape()); this.call = this.vao(callShape(.045)); this.bright = this.vao(callShape());
    this.motes = this.vao(new Float32Array(Array.from({ length: 150 * 4 }, Math.random)), [4]);
    this.chunks = new Map(); this.job = null; this.org = 0; this.MC = new Float32Array(48);
  }

  program(vs, fs, names) {
    const gl = this.gl, p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
      gl.attachShader(p, s);
    }
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; for (const n of names) u[n] = gl.getUniformLocation(p, n);
    return { p, u };
  }

  vao(data, layout = [3, 3, 1], idx) {
    const gl = this.gl, v = gl.createVertexArray(), b = gl.createBuffer(), per = layout.reduce((a, n) => a + n, 0); let off = 0, ib = null;
    gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, per * 4, off); off += n * 4; });
    if (idx) { ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW); }
    gl.bindVertexArray(null);
    return { v, b, ib, n: idx ? idx.length : data.length / per };
  }

  /* keeps the land around z: drops what is behind and makes what is missing ahead, a little each frame (all of it at once with `now`) */
  stream(world, z, now = false) {
    const gl = this.gl, from = Math.floor((z - 90) / CHUNK), to = Math.floor((z + 640) / CHUNK), t0 = performance.now(); this.world = world;
    for (const [k, c] of this.chunks) if (k < from) { for (const m of [c.land, c.river]) { gl.deleteVertexArray(m.v); gl.deleteBuffer(m.b); if (m.ib) gl.deleteBuffer(m.ib); } this.chunks.delete(k); }
    for (;;) {
      if (!this.job) { let k = from; while (k <= to && this.chunks.has(k)) k++; if (k > to) return; this.job = { k, it: world.make(k) }; }
      const { value: c, done } = this.job.it.next();
      if (done) { this.chunks.set(this.job.k, { land: this.vao(c.v, [3, 3, 1], c.i), river: this.vao(c.w) }); this.job = null; }
      if (!now && performance.now() - t0 > 1.5) return;
    }
  }

  resize() {                                  // re-lay out only
    const gl = this.gl, cv = this.cv, d = devicePixelRatio || 1;
    this.W = innerWidth; this.H = innerHeight; cv.width = Math.round(this.W * d); cv.height = Math.round(this.H * d); this.px = cv.width / this.W;
    this.D = Calmwell.grid('medium').D; cv.style.imageRendering = 'pixelated';
    const sw = this.sw = Math.ceil(this.W / this.D), sh = this.sh = Math.ceil(this.H / this.D);
    gl.bindTexture(gl.TEXTURE_2D, this.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, sw * SS, sh * SS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, sw * SS, sh * SS);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tex, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rb);
  }

  /* where a point in the world is on the page, or null behind the camera */
  project(x, y, z) {
    z -= this.org;
    const m = this.VP, w = m[3] * x + m[7] * y + m[11] * z + m[15];
    if (w < 1) return null;
    return { x: (.5 + .5 * (m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * this.W, y: (.5 - .5 * (m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * this.H, k: this.H * this.fl / 2 / w };
  }

  friend(mesh, kind, M, flap) {
    mesh(this[kind], M);
    if (kind === 'goose') { mesh(this.wing, mul(M, mul(move(.3, .25, 0), rotZ(flap)))); mesh(this.wing, mul(M, mul(new Float32Array([-1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, -.3, .25, 0, 1]), rotZ(flap)))); }
  }

  /* v: {t, eye, at, fov, day, sun (its height), days: [from, to, 0..1] in DAYS, aur, friends: [{kind, x, y, z, yaw, roll, flap}], rings: [{x, y, z, r, yaw, age, a, strong}], lights: [{x, y, z, s}], glows: up to four [x, y, z, strength], flare: the ship's own light, mist: [amount, ceiling], lamp, wind, shown, veil,
         ship: {x, y, z, yaw, pitch, roll, props: [a, b]}} */
  draw(v) {
    if (v.ship.z - this.org > 12000) this.org = Math.floor(v.ship.z / CHUNK) * CHUNK;
    const org = this.org; v.eye[2] -= org; v.at[2] -= org;
    const gl = this.gl, w = this.world, sw = this.sw * SS, sh = this.sh * SS, asp = sw / sh, ty = Math.tan(v.fov / 2);
    const f = norm(v.at.map((a, i) => a - v.eye[i])), r = norm(cross(f, [0, 1, 0])), u = cross(r, f), e = v.eye, n = 1, fr = 1100;
    const P = new Float32Array(16); this.fl = 1 / ty; P[0] = 1 / ty / asp; P[5] = 1 / ty; P[10] = (fr + n) / (n - fr); P[11] = -1; P[14] = 2 * fr * n / (n - fr);
    const VP = this.VP = mul(P, new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]));
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo); gl.viewport(0, 0, sw, sh);
    gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null);
    const sun = norm([-.42, v.sun, .9]);
    const common = p => { gl.useProgram(p.p); gl.uniform1f(p.u.time, v.t); gl.uniform1f(p.u.aur, v.aur); gl.uniform3fv(p.u.sun, sun); gl.uniform4fv(p.u.day, v.day); };
    const K = this.sky.u; common(this.sky);
    gl.uniform2f(K.sres, sw, sh); gl.uniform2f(K.tn, ty * asp, ty); gl.uniform3fv(K.cr, r); gl.uniform3fv(K.cu, u); gl.uniform3fv(K.cf, f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const U = this.mesh.u; gl.enable(gl.DEPTH_TEST); common(this.mesh);
    gl.uniformMatrix4fv(U.vp, false, VP); gl.uniform3fv(U.eye, e); gl.uniform3fv(U.Ld, L); gl.uniform1f(U.lamp, v.lamp); gl.uniform2fv(U.mist, v.mist);
    const things = w.things(e[2] + org - 30, e[2] + org + 600);
    this.MC.fill(0); things.filter(m => m.glow > .02).slice(0, 12).forEach((m, i) => { this.MC[i * 4] = m.x; this.MC[i * 4 + 1] = m.at - org; this.MC[i * 4 + 2] = m.glow; });
    gl.uniform4fv(U.MC, this.MC); const PL = new Float32Array(16); v.glows.forEach((g, i) => PL.set([g[0], g[1], g[2] - org, g[3]], i * 4)); gl.uniform4fv(U.PL, PL); gl.uniform1f(U.wake, 0); gl.uniform1f(U.fade, 1);
    const mesh = (m, M) => { gl.uniformMatrix4fv(U.M, false, M); gl.bindVertexArray(m.v); if (m.ib) gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); else gl.drawArrays(gl.TRIANGLES, 0, m.n); };
    for (const water of [0, 1]) {
      gl.uniform1f(U.water, water);
      for (const [k, c] of this.chunks) { const z = k * CHUNK - org; if (z + CHUNK > e[2] - 10 && z < e[2] + 640) mesh(water ? c.river : c.land, move(0, 0, z)); }
    }
    gl.uniform1f(U.water, 0);
    for (const m of things) {
      const M = mul(move(m.x, m.foot, m.at - org, m.size), rotY(-m.side * .35)), g = m.glow;
      gl.uniform1f(U.wake, g);
      if (m.kind === 'mill') { mesh(this.mill, M); mesh(this.sail, mul(M, mul(move(0, HUB, -3.4), rotZ(m.angle)))); }
      else if (m.kind === 'bell') { mesh(this.tower, M); mesh(this.bell, mul(M, mul(move(0, BELL + 1.8, 0), rotZ(m.spin * .7 * Math.sin(m.angle))))); }
      else if (m.kind === 'flowers') { const k = .22 + .9 * g; mesh(this.flowers, mul(M, new Float32Array([1, 0, 0, 0, 0, k, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))); }
      else if (m.kind === 'geese') { if (!m.awake) for (let i = 0; i < 3; i++) this.friend(mesh, 'goose', move(m.x + (i - 1) * 4.5, m.foot + .5, m.at - org + (i % 2) * 4), 0); }
      else if (m.kind === 'kite' || m.kind === 'balloon') {
        const sway = Math.sin(v.t * .9 + m.i), x = m.x + sway * 1.2, h = m.y - m.foot - (m.kind === 'kite' ? 3 : 5);
        if (!m.awake) { mesh(this.tether, mul(move(m.x, m.foot, m.at - org), new Float32Array([1, 0, 0, 0, sway * 1.2, h, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]))); this.friend(mesh, m.kind, mul(move(x, m.y, m.at - org), rotZ(sway * .12)), 0); }
      }
      else if (m.kind === 'beacon') { mesh(this.beacon, M); if (g > .02) { gl.uniform1f(U.lamp, 1); const f = g * (1 + .12 * Math.sin(v.t * 9 + m.i)); mesh(this.flame, mul(move(m.x, m.foot + 7, m.at - org, f), rotY(v.t * 2 + m.i))); gl.uniform1f(U.lamp, v.lamp); } }
      else if (m.kind === 'house' || m.kind === 'bridge') { gl.uniform1f(U.lamp, -.6 + 1.6 * g); mesh(this[m.kind], m.kind === 'house' ? M : move(m.x, m.foot, m.at - org)); gl.uniform1f(U.lamp, v.lamp); }
      else if (m.kind === 'chimes') mesh(this.chimes, mul(move(m.x, m.foot, m.at - org), mul(rotY(m.side > 0 ? 0 : Math.PI), rotZ(g * .05 * Math.sin(v.t * 2.4 + m.i)))));
      else if (m.kind === 'stone') mesh(this.stone, mul(move(m.x, m.foot, m.at - org), rotY(m.side * .6)));
      else if (m.kind === 'fold') mesh(this.fold, M);
      else if (m.kind === 'sheep') { const go = Math.min(1, m.v / 12); for (const [i, s] of m.flock.entries()) mesh(this.sheep, mul(move(m.x + s.dx, s.y + go * 1.1 * Math.abs(Math.sin(v.t * 9 + i)), m.at + s.dz - org), rotY(s.turn * (1 - go)))); }
      else {                                             // five lanterns, which light up and rise one after another
        gl.uniform1f(U.lamp, -.45 + 1.45 * g);
        for (let i = 0; i < 5; i++) if (!m.taken?.[i]) { const [x, y, z] = lampAt(m, i, v.t); mesh(this.lantern, move(x, y, z - org)); }
        gl.uniform1f(U.lamp, v.lamp);
      }
    }
    gl.uniform1f(U.wake, 1); gl.uniform1f(U.lamp, 1);
    for (const c of v.friends) for (const [x, z] of c.kind === 'geese' ? [[0, 3], [4.6, -1.5], [-4.6, -1.5]] : [[0, 0]])
      this.friend(mesh, c.kind === 'geese' ? 'goose' : c.kind, mul(move(c.x, c.y, c.z - org), mul(rotY(c.yaw), mul(move(x, 0, z), rotZ(c.roll)))), .15 + .55 * Math.sin(c.flap + x));
    for (const l of v.lights) mesh(this.lantern, move(l.x, l.y, l.z - org, l.s));
    gl.uniform1f(U.lamp, v.lamp); gl.uniform1f(U.wake, 0);
    const s = v.ship, M = mul(move(s.x, s.y, s.z - org), mul(rotY(s.yaw), mul(rotX(-s.pitch), rotZ(s.roll))));
    gl.uniform1f(U.wake, 5 * v.flare); mesh(this.ship, M); gl.uniform1f(U.wake, 0);
    PROPS.forEach((p, i) => mesh(this.prop, mul(M, mul(move(...p), rotZ(s.props[i])))));
    for (const c of v.rings) for (let k = 0; k < (c.strong ? 3 : 2); k++) {      // a call is two thin rings, or three bright ones with a lantern's light, one behind another, turning against each other
      const turn = c.age * (k % 2 ? -2.2 : 2.2) + k * .6, tip = .22 * Math.sin(c.age * 7 + k * 2);
      gl.uniform1f(U.fade, c.a * (1 - k * .25));
      mesh(c.strong ? this.bright : this.call, mul(move(c.x, c.y, c.z - k * 5 - org, c.r * (1 - k * .16)), mul(rotY(c.yaw + tip), mul(rotX(tip * .6), rotZ(turn)))));
    }
    gl.uniform1f(U.fade, 1);

    gl.useProgram(this.pt.p); const Q = this.pt.u;
    gl.uniformMatrix4fv(Q.vp, false, VP); gl.uniform3fv(Q.eye, e); gl.uniform3f(Q.mid, s.x, s.y, s.z - org); gl.uniform1f(Q.time, v.t); gl.uniform1f(Q.psz, sh / 480); gl.uniform1f(Q.wind, v.wind);
    gl.bindVertexArray(this.motes.v); gl.drawArrays(gl.POINTS, 0, this.motes.n);

    gl.bindVertexArray(null); gl.disable(gl.DEPTH_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height);
    const c = this.comp.u; gl.useProgram(this.comp.p); gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform2f(c.res, this.cv.width, this.cv.height); gl.uniform2f(c.sres, this.sw, this.sh); gl.uniform1f(c.px, this.px); gl.uniform1f(c.D, this.D);
    gl.uniform1f(c.shown, v.shown); gl.uniform1f(c.veil, v.veil); gl.uniform1f(c.time, v.t % 100); gl.uniform1i(c.scene, 0);
    const [from, to, k] = v.days; for (const [i, n] of ['A', 'B'].entries()) gl.uniform3fv(c[n], DAYS[from][i].map((a, j) => a + (DAYS[to][i][j] - a) * k));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
