/* Arcane water: the mirror. A still sheet of water at dusk that shows only the sky's picture, drawn per dither cell in WebGL2.
   1. scene:  per cell, the ripples (a slow swell, wind, rings from what happens on the water) bend the reflected sky (an afterglow far
              off, slow clouds, the night deepening song by song), and every light leaves its broken picture on the water: the candles,
              the light going round the circle, the card playing, lanterns, Arcs. It writes brightness and how far toward the plum,
              night-blue and ember ramps (as Shoal does), and, in a second target, the light alone for the bloom.
   2. bloom:  that light, blurred smooth at half and quarter size.
   3. screen: the ramps through an ordered dither, the smooth bloom over the grain, shade under the bars, vignette, grain.
   Screen space is CSS px, y down. The sky and the swell come from a camera tilted down at the water (eye 1 above it), so the far water
   at the top mirrors the low sky and the near water the sky overhead; rings and lights are laid out on screen, squashed to the
   circle's ellipse (k = ry / rx).
   u (see draw): time, shown, pitch, tanV, dusk, wind, warm, bands [top, bottom], ring [x, y, rx, ry],
   RP: ripples (x, y, start, size), LP / LC: lights (x, y where it meets the water, height above it, radius / intensity, warmth,
   coolness, seen directly), AR: Arcs, four vec4 each (p0, control | p1, tail, head | alpha, width, moon, trail | box),
   SL / SS: the cards on the circle (x, y, w, h | there, lit); CD: the candles (x, y of the base, height, flame: 0 out, 1 lit, more brighter). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.water = (() => {
const NR = 16, NL = 24, NA = 3;
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;
float sm(float a,float b,float x){float t=clamp((x-a)/(b-a),0.,1.);return t*t*(3.-2.*t);}
float hash(vec2 p){uvec2 q=floatBitsToUint(p);uint h=(q.x*1597334677u)^(q.y*3812015801u);   // no sin(): phone GPUs lose it on big arguments
  h^=h>>16u;h*=2246822519u;h^=h>>13u;h*=3266489917u;h^=h>>16u;return float(h)*(1./4294967296.);}
float bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bayer4(vec2 a){return bayer2(.5*a)*.25+bayer2(a);}
float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
`;
const FS = HEAD + `
uniform vec2 sres,view;uniform float D,time,pitch,tanV,dusk,wind,warm;uniform vec4 ring;
uniform vec4 RP[${NR}],LP[${NL}],LC[${NL}],AR[${NA * 4}],SL[4],SS[4],CD[5];
layout(location=0) out vec4 o;layout(location=1) out vec4 oe;
float fbm(vec2 p){float a=0.,w=.5;mat2 R=mat2(.8,-.6,.6,.8);for(int i=0;i<5;i++){a+=w*n2(p);p=R*p*2.07+vec2(1.7,9.2);w*=.5;}return a/.97;}
/* the sky, seen only in the water: rose and peach low ahead where the sun went down, plum to the sides, night blue overhead;
   slow banks of cloud, their edges lit on the sunset side. No stars. dusk 0..1 takes it from dusk to night */
vec4 sky(vec3 r){
  float e=clamp(r.y,0.,1.),low=1.-sm(.03,.75,e),ah=.5+.5*r.z/max(length(r.xz),1e-4);
  float glow=(1.-.75*dusk)*exp(-e/.13)*(.15+.85*pow(ah,8.));   // gathered ahead, so the corners under the bars stay calm
  float v=mix(.2,.12,dusk)+.1*low+.75*glow;
  float m=clamp(.3+.45*low*(1.-ah)+.15*dusk-.3*glow,0.,1.);
  float c=clamp(mix(.5,.85,dusk)*(1.-1.3*glow)*(.55+.45*(1.-low)),0.,1.);
  vec2 uv=r.xz/max(r.y,.05);
  vec2 cu=mat2(.94,.34,-.34,.94)*uv*vec2(.8,1.7)+vec2(time*.01,time*.004);
  cu+=.5*vec2(fbm(cu*.6+4.1),fbm(cu*.6+8.3));
  float fb=fbm(cu),fs=fbm(cu+vec2(0.,.09));
  float cl=sm(.44,.7,fb)*(.6+.35*low);
  float lit=clamp((fb-fs)*6.+.25,0.,1.)*(.3+.7*ah)*(1.-.7*dusk);
  vec4 col=vec4(v,m,c,0.);
  vec4 cc=vec4(mix(.07,.5,lit)+.35*glow,mix(.9,.25,lit),mix(.3,.6,dusk)*(1.-lit),.22*lit*ah);
  return mix(col,cc,cl);
}
vec2 bez(vec4 a,vec4 b,float u){float v=1.-u;return v*v*a.xy+2.*v*u*a.zw+u*u*b.xy;}
float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-4),0.,1.);return length(pa-ba*h);}
void main(){
  vec2 dc=vec2(floor(gl_FragCoord.x),sres.y-1.-floor(gl_FragCoord.y)),p=(dc+.5)*D;
  float t=time,k=ring.w/max(ring.z,1.);
  // the camera, tilted down at the water
  vec2 nd=vec2(p.x-view.x*.5,view.y*.5-p.y)/(view.y*.5);
  float cp=cos(pitch),sp=sin(pitch);
  vec3 d=normalize(vec3(0.,-sp,cp)+nd.x*tanV*vec3(1.,0.,0.)+nd.y*tanV*vec3(0.,cp,sp));
  vec2 P=d.xz/max(-d.y,.02);
  // a slow swell, and the wind's finer ruffle in patches; perspective makes both finer far off on its own
  vec2 g=.009*vec2(sin(P.x*4.1+t*.7)+sin(P.x*1.7+P.y*2.9-t*.5),sin(P.y*3.6+t*.6)+sin(P.y*1.4-P.x*2.3+t*.45));
  float paw=sm(.35,.8,n2(P*1.3+vec2(t*.12,-t*.05)));
  g+=(.03+.05*wind)*(vec2(n2(P*5.+vec2(t*.2,0.)),n2(P*5.+vec2(5.3,1.1-t*.17)))-.5);
  g+=(.008+(.02+.07*wind)*paw)*(vec2(n2(P*17.+vec2(t*.6,t*.2)),n2(P*17.+vec2(3.1-t*.5,7.7)))-.5);
  // rings: a little packet of crests running out from where something touched the water
  float crest=0.;
  for(int i=0;i<${NR};i++){vec4 R=RP[i];if(R.w<=0.)continue;
    float age=t-R.z;if(age<0.)continue;
    vec2 q=p-R.xy;q.y/=k;float r=length(q);
    float Rr=(38.+46.*R.w)*age,wd=4.+3.*R.w+age*5.,x=(r-Rr)/wd;if(abs(x)>3.)continue;
    float a=R.w*exp(-age*.7)/(1.+Rr/160.),w=sin(x*3.6)*exp(-x*x)*a;
    vec2 dir=q/max(r,1e-3);g+=vec2(dir.x,-dir.y)*w*.11;crest+=w;
  }
  float gm=length(g);if(gm>.4)g*=.4/gm;
  vec3 n=normalize(vec3(-g.x,1.,-g.y)),rv=reflect(d,n);rv.y=abs(rv.y);
  float cv=-d.y,fr=.6+.36*pow(1.-cv,2.5);
  vec4 col=mix(vec4(.06,.5,.8,0.),sky(rv),fr);
  col.x+=crest*.22+g.y*1.6;                   // wave faces turned toward you catch the low sky; rings show as crests and troughs
  vec2 pp=p+vec2(g.x*70.,g.y*240.);           // where a picture on the water is read from, bent by the ripples
  vec3 em=vec3(0.);
  // the circle: a faint band of light on the water, and a warm pool inside it when the home chords play
  vec2 rq=(p-ring.xy)/ring.zw;float rr=length(rq);
  float band=exp(-pow((rr-1.)*ring.z/5.,2.)),pool=exp(-rr*rr*1.6);
  col.x+=band*.035+pool*(.03+.07*warm);col.w=max(col.w,pool*.5*warm);em+=vec3(1.,.6,.3)*pool*warm*.12;
  // the cards on the circle stand in the water: their pictures hang below them, dark, edged, warm when playing
  for(int i=0;i<4;i++){vec4 s=SL[i],ss=SS[i];if(ss.x<=0.)continue;
    float yb=s.y+s.w*.5,dy=pp.y-yb;if(dy<-2.||dy>s.w)continue;
    vec2 e=vec2(abs(pp.x-s.x)-s.z*.5,abs(yb-dy-s.y)-s.w*.5);float ed=max(e.x,e.y);
    float inside=step(ed,0.),edge=inside*step(-1.6*D,ed),fade=exp(-max(dy,0.)/(s.w*.5))*ss.x;
    col.x=mix(col.x,col.x*.4,inside*fade*.85);col.y=mix(col.y,.7,inside*fade*.5);
    col.x+=edge*fade*(.1+.3*ss.y);col.w=max(col.w,edge*fade*ss.y);
    col.x+=inside*fade*ss.y*.12;col.w=max(col.w,inside*fade*ss.y*.6);em+=vec3(1.,.7,.4)*inside*fade*ss.y*.12;
  }
  // lights: each one's picture below where it meets the water, stretched and broken by the ripples; a little of its light lying
  // on the water round it; and the light itself, above the water, for the bloom
  for(int i=0;i<${NL};i++){vec4 L=LP[i],C=LC[i];if(C.x<=0.)continue;
    vec2 q=(pp-vec2(L.x,L.y+L.z))/vec2(L.w*.75,L.w*(1.7+L.z*.05));
    float core=exp(-dot(q,q))*sm(L.y-L.w,L.y,p.y);
    vec2 hq=(p-L.xy)/vec2(L.w*3.2,L.w*3.2*k);float halo=exp(-dot(hq,hq));
    float a=C.x*(core*.9+halo*.2);
    vec2 dq=(p-vec2(L.x,L.y-L.z))/(L.w*1.2);float dir=C.w*C.x*exp(-dot(dq,dq));
    float b=min(1.,a);col.y*=1.-b*.8;col.z=mix(col.z,C.z,b);col.w=mix(col.w,C.y,b);col.x+=a*.6;
    vec3 lc=mix(mix(vec3(1.,.92,.76),vec3(1.,.58,.26),C.y),vec3(.6,.72,1.),C.z);
    em+=lc*(a*.45+dir*.7);
  }
  // Arcs: bows of light across the sky in the water, drawn out from the candles; a moon Arc is silver
  vec2 pa=p+vec2(g.x*30.,g.y*110.);
  for(int j=0;j<${NA};j++){vec4 A0=AR[j*4],A1=AR[j*4+1],A2=AR[j*4+2],B=AR[j*4+3];if(A2.x<=0.)continue;
    if(pa.x<B.x||pa.y<B.y||pa.x>B.z||pa.y>B.w)continue;
    float best=0.;vec2 a0=bez(A0,A1,A1.z);
    for(int s=1;s<=24;s++){float f=float(s)/24.,u=mix(A1.z,A1.w,f);vec2 a1=bez(A0,A1,u);
      float w=A2.y*(.55+.45*f),dd=seg(pa,a0,a1);best=max(best,exp(-dd*dd/(w*w))*mix(1.,f*f,A2.w));a0=a1;}
    vec2 hd=pa-bez(A0,A1,A1.w);float head=exp(-dot(hd,hd)/(A2.y*A2.y*5.))*A2.w;
    float a=(best*.95+head*.8)*A2.x,b=min(1.,a);
    col.x+=a*.65;col.y*=1.-b*.8;col.z=mix(col.z,.9*A2.z,b);col.w=mix(col.w,.35*(1.-A2.z),b);
    em+=mix(vec3(1.,.86,.62),vec3(.7,.8,1.),A2.z)*a*.8;
  }
  // the candles, as Hearth's: wax lit from within, a flame whose heat steps through the dither, light lying on the water round each,
  // and each one's picture broken in the water below it
  for(int i=0;i<5;i++){vec4 c=CD[i];if(c.z<=0.)continue;
    float h=c.z,lit=c.w,hw=h*.15,top=c.y-h,fi=float(i);
    float fh=h*(.5+.1*min(lit,1.6))*(1.+.07*sin(t*11.+fi*1.7)*sin(t*7.3+fi)),bend=(.6*sin(t*1.9+fi*2.3)+n2(vec2(t*2.6,fi*9.))-.5)*h*.07;
    if(lit>0.){vec2 wq=(p-vec2(c.x,c.y+2.))/vec2(h*1.2,h*1.2*k);float wl=exp(-dot(wq,wq))*min(lit,1.5);   // its light on the water
      col.x+=wl*.16;col.w=max(col.w,wl*.85);em+=vec3(1.,.6,.3)*wl*.1;
      vec2 hq=(p-vec2(c.x,top-fh*.45))/(h*.75);em+=vec3(1.,.62,.3)*exp(-dot(hq,hq))*min(lit,1.5)*.16;}   // and its halo in the air
    for(int m=1;m>=0;m--){   // 1: its picture in the water, 0: the candle itself
      if(m==1&&p.y<c.y+hw*.4||m==0&&p.y>c.y+hw*.4)continue;
      vec2 q=m==0?p:vec2(pp.x,2.*c.y-pp.y);float f=m==0?1.:.6*exp(-(p.y-c.y)/(h*.9));
      float dx=(q.x-c.x)/hw;
      if(abs(dx)<1.&&q.y>top&&q.y<c.y){float u=(q.y-top)/h,sh=1.-.4*dx*dx;   // the wax
        float v=lit>0.?(.24+.66*exp(-u*3.4))*sh:(.2+.1*exp(-u*6.))*sh+.06;   // an unlit one catches a little of the dusk on its top
        col.x=mix(col.x,v,f);col.y=mix(col.y,lit>0.?.1:.7,f);col.z=mix(col.z,0.,f);col.w=mix(col.w,lit>0.?.5+.45*exp(-u*3.):.08,f);
        if(lit>0.)em+=vec3(1.,.66,.36)*exp(-u*4.)*.12*f;}
      if(abs(q.x-c.x)<max(D*.5,h*.025)&&q.y>top-h*.09&&q.y<=top)col.x=mix(col.x,.06,f);   // the wick
      if(lit>0.){float fy=(top-h*.03-q.y)/fh;
        if(fy>0.&&fy<1.){float dxf=q.x-c.x-bend*fy*fy,wd=h*.16*sqrt(clamp(fy*3.,0.,1.))*(1.-fy)*1.35,kk=1.-abs(dxf)/max(wd,1e-3);
          if(kk>0.){float heat=clamp(kk*1.1+.35-.25*fy,0.,1.)*min(lit,1.25);
            col.x=mix(col.x,.4+.66*heat,f);col.y=mix(col.y,0.,f);col.z=mix(col.z,0.,f);col.w=mix(col.w,1.,f);
            em+=vec3(1.,.5+.4*heat,.2+.45*heat)*heat*.85*f;}}}
      if(m==1){vec2 rq=(p-vec2(c.x,c.y+1.))/vec2(hw*1.7,hw*.55);if(dot(rq,rq)<1.){col.x*=.4;col.y=.65;col.w*=.4;}}   // the little raft it floats on
    }
  }
  o=vec4(col.x,clamp(col.yzw,0.,1.));oe=vec4(min(em,vec3(1.)),1.);
}`;
const DOWN = HEAD + `uniform sampler2D T;uniform vec2 res;out vec4 o;void main(){vec2 uv=gl_FragCoord.xy/res,e=.75/res;
  o=(texture(T,uv+e*vec2(-.5))+texture(T,uv+e*vec2(.5,-.5))+texture(T,uv+e*vec2(-.5,.5))+texture(T,uv+e*.5))*.25;}`;
const GAUSS = HEAD + `uniform sampler2D T;uniform vec2 res,dir;out vec4 o;void main(){vec2 uv=gl_FragCoord.xy/res,e=dir/res;vec4 c=texture(T,uv)*.196;
  c+=(texture(T,uv+e*1.41)+texture(T,uv-e*1.41))*.297;c+=(texture(T,uv+e*3.29)+texture(T,uv-e*3.29))*.0945;c+=(texture(T,uv+e*5.2)+texture(T,uv-e*5.2))*.0105;o=c;}`;
const COMP = HEAD + `
uniform vec2 res,sres,bands;uniform float px,D,shown,time;uniform sampler2D scene,bl1,bl2;out vec4 o;
vec3 ramp(float v,float m,float c,float w){
  vec3 A[6]=vec3[6](vec3(.05,.04,.05),vec3(.12,.06,.10),vec3(.40,.18,.26),vec3(.78,.40,.37),vec3(.92,.70,.58),vec3(.92,.87,.80));   // rose light
  vec3 B[6]=vec3[6](vec3(.05,.04,.06),vec3(.11,.06,.12),vec3(.47,.28,.44),vec3(.66,.42,.52),vec3(.82,.66,.68),vec3(.92,.87,.80));   // plum shade
  vec3 C[6]=vec3[6](vec3(.03,.03,.07),vec3(.06,.07,.17),vec3(.14,.17,.38),vec3(.27,.36,.66),vec3(.56,.66,.89),vec3(.88,.92,.97));   // night blue rising to silver
  vec3 E[6]=vec3[6](vec3(.055,.04,.045),vec3(.106,.059,.094),vec3(.33,.15,.17),vec3(.80,.31,.13),vec3(.93,.66,.36),vec3(1.,.93,.78)); // ember
  float s=clamp(v,0.,1.)*5.;int i=int(min(floor(s),4.));float f=s-float(i);
  vec3 a=mix(mix(A[i],A[i+1],f),mix(B[i],B[i+1],f),m);
  return mix(mix(a,mix(C[i],C[i+1],f),c),mix(E[i],E[i+1],f),w);
}
void main(){
  vec2 frag=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),css=frag/px,dc=floor(css/D);
  vec4 s=texelFetch(scene,ivec2(min(dc.x,sres.x-1.),sres.y-1.-min(dc.y,sres.y-1.)),0);
  float bay=bayer4(dc);
  // shade under the top bar and behind the hand, so what is read there stays readable; part of the dither, not a panel
  s.x*=1.-.3*sm(bands.x,0.,css.y)-.5*sm(bands.y-30.,bands.y+90.,css.y);
  vec3 col=ramp(floor(s.x*9.+bay)/9.,s.y,s.z,s.w);
  vec2 b=vec2(frag.x/res.x,1.-frag.y/res.y);
  vec3 gb=texture(bl1,b).rgb*.4+texture(bl2,b).rgb*.7;            // smooth light over the hard grain
  col+=gb*(1.-col*.6);
  float rr=length(frag-res*.5)/length(res*.5);
  col*=1.-.32*pow(rr,2.2);
  col=mix(vec3(.035,.027,.035),col,step(bay+.001,clamp(shown*2.2-rr*1.1,0.,1.)));   // a dithered reveal from the middle
  col+=(hash(dc+fract(time))-.5)*.02;
  o=vec4(col,1);
}`;

let gl, cv, PS, PD, PG, PC, scn = null, h1 = null, h2 = null, W = 0, H = 0, px = 1, D = 3;
const US = ['sres', 'view', 'D', 'time', 'pitch', 'tanV', 'dusk', 'wind', 'warm', 'ring', 'RP', 'LP', 'LC', 'AR', 'SL', 'SS', 'CD'];
function program(fs, nm) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const U = {}; for (const n of nm) U[n] = gl.getUniformLocation(p, n); return { p, U };
}
function tex(w, h, lin) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = lin ? gl.LINEAR : gl.NEAREST;
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); return t;
}
function target(w, h, n, lin) {
  const ts = [...Array(n)].map((_, i) => tex(w, h, lin || i > 0)), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
  ts.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0));
  gl.drawBuffers(ts.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { ts, f, w, h };
}
const drop = T => { if (!T) return; T.ts.forEach(t => gl.deleteTexture(t)); gl.deleteFramebuffer(T.f); };
const level = (w, h) => ({ a: target(w, h, 1, true), b: target(w, h, 1, true), w, h });
function init(canvas) {
  cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return false;
  try {
    PS = program(FS, US); PD = program(DOWN, ['T', 'res']); PG = program(GAUSS, ['T', 'res', 'dir']);
    PC = program(COMP, ['res', 'sres', 'bands', 'px', 'D', 'shown', 'time', 'scene', 'bl1', 'bl2']);
  } catch (e) { console.error(e); return false; }
  gl.useProgram(PC.p); gl.uniform1i(PC.U.scene, 0); gl.uniform1i(PC.U.bl1, 1); gl.uniform1i(PC.U.bl2, 2);
  return true;
}
function resize(w, h, d) {
  W = w; H = h; D = d; const r = devicePixelRatio || 1;
  cv.width = Math.round(W * r); cv.height = Math.round(H * r); px = cv.width / W; cv.style.imageRendering = 'pixelated';
  drop(scn); for (const l of [h1, h2]) if (l) { drop(l.a); drop(l.b); }
  const sw = Math.ceil(W / D), sh = Math.ceil(H / D);
  scn = target(sw, sh, 2); h1 = level(Math.ceil(sw / 2), Math.ceil(sh / 2)); h2 = level(Math.ceil(sw / 4), Math.ceil(sh / 4));
}
/* one blur level: the light shrunk into a, blurred across into b and back down into a */
function blur(src, l) {
  const pass = (P, from, to) => { gl.useProgram(P.p); gl.bindFramebuffer(gl.FRAMEBUFFER, to.f); gl.viewport(0, 0, l.w, l.h);
    gl.uniform1i(P.U.T, 0); gl.uniform2f(P.U.res, l.w, l.h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from); };
  pass(PD, src, l.a); gl.drawArrays(gl.TRIANGLES, 0, 3);
  pass(PG, l.a.ts[0], l.b); gl.uniform2f(PG.U.dir, 1, 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  pass(PG, l.b.ts[0], l.a); gl.uniform2f(PG.U.dir, 0, 1); gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function draw(u) {
  const U = PS.U;
  gl.useProgram(PS.p); gl.bindFramebuffer(gl.FRAMEBUFFER, scn.f); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, scn.w, scn.h);
  gl.uniform2f(U.sres, scn.w, scn.h); gl.uniform2f(U.view, W, H); gl.uniform1f(U.D, D);
  for (const k of ['time', 'pitch', 'tanV', 'dusk', 'wind', 'warm']) gl.uniform1f(U[k], u[k]);
  gl.uniform4fv(U.ring, u.ring);
  for (const k of ['RP', 'LP', 'LC', 'AR', 'SL', 'SS', 'CD']) gl.uniform4fv(U[k], u[k]);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  blur(scn.ts[1], h1); blur(h1.a.ts[0], h2);
  gl.useProgram(PC.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
  [scn.ts[0], h1.a.ts[0], h2.a.ts[0]].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
  gl.uniform2f(PC.U.res, cv.width, cv.height); gl.uniform2f(PC.U.sres, scn.w, scn.h); gl.uniform2fv(PC.U.bands, u.bands);
  gl.uniform1f(PC.U.px, px); gl.uniform1f(PC.U.D, D); gl.uniform1f(PC.U.shown, u.shown); gl.uniform1f(PC.U.time, u.time);
  gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
}
return { init, resize, draw, NR, NL, NA };
})();
