/* Arcane court: the drowned neoclassical court at dusk, as a dithered WebGL2 scene drawn at the pixel grid and enlarged.
   One fixed view from a causeway across the pools to the rotunda; the court is mirrored in the water.
   World units: x right, y up, the waterline at y = 0; screen = (cx + x*S, hy - y*S).
   Scene objects that light up as wishes are granted (wake[i], 0..1): 0-2 braziers, 3 fountain, 4 obelisk, 5 urns, 6 lanterns, 7 statues.
   lights: up to 8 screen-space glows (x, y, radius, intensity) with colours (Arcs, the candles, miracles). */
globalThis.Arcane = globalThis.Arcane || {};
Arcane.court = (() => {
const VS = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const FS = `#version 300 es
precision highp float;
uniform vec2 sres,view;uniform float D,time,shown,hy,S,cx,dusk,lift,ocul,sweep,gold;
uniform vec4 ring,glo;uniform float wake[8];uniform vec4 L[8];uniform vec3 LC[8];uniform vec3 app;
out vec4 o;
const vec3 DEEP=vec3(.055,.04,.10),VIOL=vec3(.16,.09,.22),PLUM=vec3(.27,.12,.22),ROSE=vec3(.80,.46,.40),
  STONE=vec3(.115,.065,.115),STONEL=vec3(.17,.095,.16),RECESS=vec3(.06,.03,.065),WARM=vec3(.95,.62,.34),VIO=vec3(.62,.36,.95),CREAM=vec3(1.,.93,.78);
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float bayer2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float bayer4(vec2 a){return bayer2(.5*a)*.25+bayer2(a);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float box(vec2 q,vec2 a,vec2 b){return step(a.x,q.x)*step(q.x,b.x)*step(a.y,q.y)*step(q.y,b.y);}
/* the wonders' glow centres, in world units */
const vec2 WC[8]=vec2[8](vec2(-.46,.13),vec2(0.,.13),vec2(.46,.13),vec2(-.27,.17),vec2(.34,.47),vec2(-.62,-.04),vec2(.2,-.19),vec2(.9,.14));
/* the court above the water: x rgb, w coverage. m: material 0 stone, 1 column, 2 recess, 3 statue */
vec4 court(vec2 q){
  float m=-1.;
  // the orangery's ruined wall and its tall arched windows (open to the sky)
  if(q.x<-.84&&q.x>-1.5){float top=.31+.035*sin(q.x*23.)+.02*sin(q.x*61.)-.09*step(q.x,-1.24);
    if(q.y>0.&&q.y<top){float x=q.x+1.5,lx=(fract(x/.1)-.5)*.1;bool win=abs(lx)<.03&&q.y>.06&&(q.y<.2||length(vec2(lx,q.y-.2))<.03);
      if(!win)m=0.;}}
  // terrace
  if(box(q,vec2(-.84,0.),vec2(.86,.05))>0.)m=0.;
  // portico: podium, six columns, entablature and pediment
  float px=q.x+.6;
  if(abs(px)<.2&&q.y>.05&&q.y<.08)m=0.;
  if(abs(px)<.18&&q.y>.08&&q.y<.27)m=fract((px+.18)/.072)<.42?1.:2.;
  if(abs(px)<.2&&q.y>=.27&&q.y<.3)m=0.;
  if(q.y>=.3&&q.y<.3+.085*(1.-abs(px)/.2))m=0.;
  // rotunda: podium, colonnaded drum, entablature, dome and its lantern with the oculus
  if(abs(q.x)<.25&&q.y>.05&&q.y<.08)m=0.;
  if(abs(q.x)<.2&&q.y>=.08&&q.y<.25)m=fract((q.x+.2)/.05)<.45?1.:2.;
  if(abs(q.x)<.22&&q.y>=.25&&q.y<.28)m=0.;
  if(q.y>=.28&&length((q-vec2(0.,.28))*vec2(1.,1.2))<.19)m=abs(q.x)<.02&&q.y>.42?2.:0.;
  if(abs(q.x)<.028&&q.y>=.43&&q.y<.47)m=1.;
  // obelisk
  if(box(q,vec2(.3,.05),vec2(.38,.1))>0.)m=0.;
  {float t=(q.y-.1)/.34,w=mix(.024,.015,t);if(t>0.&&t<1.&&abs(q.x-.34)<w)m=1.;
   if(q.y>=.44&&q.y<.475&&abs(q.x-.34)<.015*(1.-(q.y-.44)/.035))m=1.;}
  // fountain
  if(box(q,vec2(-.36,.05),vec2(-.18,.075))>0.)m=0.;
  if(box(q,vec2(-.285,.075),vec2(-.255,.13))>0.)m=1.;
  if(box(q,vec2(-.32,.13),vec2(-.22,.145))>0.)m=0.;
  // braziers: tripod and bowl
  for(int i=0;i<3;i++){float bx=-.46+.46*float(i),dx=q.x-bx;
    if(q.y>.05&&q.y<.095&&abs(abs(dx)-.012*(1.-(q.y-.05)/.045))<.004)m=0.;
    if(q.y>=.095&&q.y<.115&&abs(dx)<.03-.012*(.115-q.y)/.02)m=1.;}
  // the colonnade standing in the water, with a statue in each bay
  if(q.x>.56&&q.x<1.3){float k=(q.x-.56)/.11,f=fract(k);
    if(q.y>0.&&q.y<.26&&(f<.3))m=1.;
    if(q.y>=.26&&q.y<.3)m=0.;
    if(q.x<1.27){float dx=(f-.65)*.11;
      if(q.y>0.&&q.y<.04&&abs(dx)<.02)m=0.;
      if(q.y>=.04&&q.y<.17&&abs(dx)<.006+.016*(1.-(q.y-.04)/.13))m=3.;
      if(length(vec2(dx,q.y-.185))<.016)m=3.;}}
  if(m<0.)return vec4(0.);
  vec3 c=m==1.?STONEL:m==2.?RECESS:STONE;
  if(m==3.)c=mix(STONE*1.1,WARM*.55,wake[7]);
  c+=VIOL*.25*smoothstep(.0,.45,q.y);                          // the sky's last light on the upper stones
  return vec4(c,1.);
}
vec3 sky(vec2 q,vec2 dc){
  float v=max(q.y,0.);
  vec3 c=mix(PLUM,VIOL,smoothstep(.05,.55,v));
  c=mix(c,DEEP,smoothstep(.45,1.4,v)*(.7+.3*dusk));
  c*=1.-.35*dusk;
  c+=ROSE*exp(-v/.035)*.55*(1.-.6*dusk);                        // the last line of rose, on the horizon only
  float tt=time*.02,n=noise(q*3.+vec2(tt,-tt*.6))*.6+noise(q*7.+vec2(-tt*1.3,tt*.5))*.4;
  c+=PLUM*.18*smoothstep(.35,.9,n)*(1.-smoothstep(.2,.8,v));
  // stars: more as the night deepens, gathered over the rotunda, all of them when the oculus opens
  vec2 g=floor(dc/2.);float h=hash(g),vis=smoothstep(.12,.5,v)*(.15+.85*dusk+ocul);
  float over=exp(-q.x*q.x*2.5);
  if(h>.993-.012*over*dusk-.01*ocul)c+=CREAM*(.25+.5*hash(g+3.))*vis*(.6+.4*sin(time*(1.+3.*hash(g+7.))+h*40.));
  if(ocul>0.){float b=exp(-q.x*q.x/(.004+.01*ocul))*smoothstep(.45,.5,v)*ocul;c+=CREAM*.35*b*(1.-smoothstep(.5,1.6,v));}
  return c;
}
/* the wonders' own light; streak stretches it vertically (for reflections) */
vec3 wonders(vec2 q,float streak){
  vec3 c=vec3(0.);
  for(int i=0;i<8;i++){float w=wake[i];if(w<=0.)continue;vec2 d=q-WC[i];if(i==6)d.y-=lift;d.y/=streak;
    vec3 col=i<3?VIO:WARM;float r=i==7?.24:i==4?.07:i==6?.09:.1;
    c+=col*w*(.55*exp(-dot(d,d)/(r*r))+.9*exp(-dot(d,d)/(r*r*.08)));
    if(i==6){for(int k=0;k<3;k++){vec2 lp=vec2(-.05+.27*float(k),-.2-.03*float(k%2)+lift*(1.+.3*float(k)));vec2 e=q-lp;e.y/=streak;c+=WARM*w*exp(-dot(e,e)/.0003);}}
    if(i==5){for(int k=0;k<3;k++){vec2 e=q-vec2(-1.+.36*float(k),-.04);e.y/=streak;c+=WARM*w*.8*exp(-dot(e,e)/.0012);}}
  }
  // the light climbing toward the next sleeping wonder
  if(glo.w>0.){float dx=(q.x-glo.x)/.035,top=glo.y*glo.z;
    float col=exp(-dx*dx)*smoothstep(top+.03,top-.02,q.y)*step(-.02,q.y)*glo.z;
    c+=WARM*glo.w*(.35*col+.5*exp(-((q.x-glo.x)*(q.x-glo.x)+(q.y-top)*(q.y-top))/.002)*glo.z);}
  return c;
}
/* the screen-space lights (Arcs, the candles, miracles) */
vec3 lights(vec2 p,float streak,float ref){
  vec3 c=vec3(0.);
  for(int i=0;i<8;i++){vec4 l=L[i];if(l.w<=0.)continue;vec2 lp=l.xy;if(ref>0.){if(lp.y>hy)continue;lp.y=2.*hy-lp.y;}
    vec2 d=(p-lp)/l.z;d.y/=streak;c+=LC[i]*l.w*(exp(-dot(d,d)*.5)*.45+exp(-dot(d,d)*4.)*.8);}
  return c;
}
/* the front: a balustraded causeway in the water with its urns, and the floating lanterns */
vec4 front(vec2 q){
  float m=-1.;
  if(q.x>-1.45&&q.x<-.18){
    if(q.y>-.118&&q.y<-.1)m=0.;
    if(q.y>=-.1&&q.y<-.078&&fract((q.x+1.45)/.026)<.45)m=1.;
    if(q.y>=-.078&&q.y<-.07)m=0.;
    for(int k=0;k<3;k++){float ux=-1.+.36*float(k),dx=q.x-ux;
      if(q.y>=-.07&&q.y<-.062&&abs(dx)<.008)m=0.;
      if(length(vec2(dx,(q.y+.045)*1.1))<.018)m=1.;
      if(q.y>=-.03&&q.y<-.024&&abs(dx)<.016)m=0.;}}
  if(m>=0.){vec3 c=m==1.?STONEL:STONE;c=mix(c,WARM*.5,wake[5]*.5*m);return vec4(c,1.);}
  for(int k=0;k<3;k++){vec2 lp=vec2(-.05+.27*float(k),-.2-.03*float(k%2)+lift*(1.+.3*float(k)));
    if(abs(q.x-lp.x)<.009&&abs(q.y-lp.y)<.012)return vec4(mix(STONE*1.3,WARM*.9,wake[6]),1.);}
  return vec4(0.);
}
float figure(vec2 p){                                           // the apprentice, hooded, in the circle
  float h=app.z;vec2 r=(p-app.xy)/h;r.y=-r.y;
  float body=step(0.,r.y)*step(r.y,.7)*step(abs(r.x),.06+.16*(1.-r.y/.7));
  float head=step(length(r-vec2(0.,.8)),.11);
  return max(body,head);
}
void main(){
  vec2 dc=vec2(floor(gl_FragCoord.x),sres.y-1.-floor(gl_FragCoord.y));
  vec2 p=(dc+.5)*D;float bay=bayer4(dc);
  vec2 q=vec2(p.x-cx,hy-p.y)/S;
  vec3 col;
  if(q.y>=0.){
    vec4 b=court(q);col=mix(sky(q,dc),b.rgb,b.w);
    col+=wonders(q,1.)*(b.w>0.?1.3:.8)+lights(p,1.,0.)*(b.w>0.?1.2:1.);
    // the flame in a woken brazier
    for(int i=0;i<3;i++){float w=wake[i];if(w<=0.)continue;vec2 d=q-vec2(-.46+.46*float(i),.115);
      float fl=step(0.,d.y)*step(abs(d.x),.022*(1.-d.y/.06))*step(.35,noise(vec2(d.x*90.,d.y*60.-time*4.)));col=mix(col,mix(VIO,CREAM,.3),fl*w);}
    // the fountain's jet
    if(wake[3]>0.){vec2 d=q-vec2(-.27,.145);col+=CREAM*.5*wake[3]*step(0.,d.y)*exp(-d.x*d.x/.00004)*smoothstep(.09,.0,d.y)*(.6+.4*noise(vec2(d.y*80.-time*6.,0.)));}
  }else{
    // the pools: the court mirrored, rippled more toward the viewer
    float depth=-q.y,amp=.002+.03*depth;
    vec2 m=vec2(q.x+amp*sin(q.y*160./(1.+depth*3.)+time*1.1)+amp*.5*sin(q.y*57.-time*.7),depth);
    vec4 b=court(m);
    vec3 r=mix(sky(m,dc),b.rgb,b.w)*.55+wonders(m,2.6)*.6+lights(p,2.6,1.)*.5;
    col=mix(DEEP*.6,r,.85);
    col+=wonders(q,1.)*.35+lights(p,1.,0.)*.6;
    // the ring on the water, and the light sweeping round it
    vec2 e=(p-ring.xy)/ring.zw;float rd=length(e),a=atan(e.y,e.x);
    float rg=exp(-pow((rd-1.)*ring.z/5.,2.));
    float sw=exp(-pow(mod(a-sweep+3.14159,6.28318)-3.14159,2.)*6.);
    col+=WARM*rg*(.1+.35*sw)+CREAM*.25*sw*exp(-pow((rd-1.)*ring.z/12.,2.))*.6;
    col+=WARM*gold*.4*exp(-dot(e-vec2(0.,-1.),e-vec2(0.,-1.))*14.);
    col+=WARM*.06*exp(-rd*rd*1.5);
    // the apprentice and their reflection
    float f=figure(p);col=mix(col,vec3(.05,.025,.05),f);
    float fr=figure(vec2(p.x+2.*sin(p.y*.3+time),2.*app.y-p.y));col=mix(col,col*.5,fr*.6*step(app.y,p.y));
    // the causeway in front, and its reflection
    vec4 fb=front(q);
    if(fb.w==0.){vec4 rb=front(vec2(m.x,-.236-q.y));if(q.y<-.118)col=mix(col,rb.rgb*.5,rb.w*.8);}
    col=mix(col,fb.rgb+wonders(q,1.)*1.2+lights(p,1.,0.)*.8,fb.w);
  }
  col=mix(vec3(.03,.02,.035),col,step(bay+.001,shown));
  col=floor(col*28.+bay)/28.;
  col+=(hash(dc+fract(time))-.5)*.02;
  col*=1.-.35*pow(length(p/view-.5)*1.25,2.);
  o=vec4(col,1);
}`;
const COMP = `#version 300 es
precision highp float;
uniform highp sampler2D scene;uniform vec2 res;uniform ivec2 sres;uniform float px,D;
out vec4 o;
void main(){vec2 frag=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y),css=frag/px;
  ivec2 ci=ivec2(floor(css/D));ci.y=sres.y-1-ci.y;ci=clamp(ci,ivec2(0),sres-1);o=vec4(texelFetch(scene,ci,0).rgb,1);}`;

let gl, cv, PS, PC, scn = null, W = 0, H = 0, px = 1, D = 3;
const U1 = ['sres', 'view', 'D', 'time', 'shown', 'hy', 'S', 'cx', 'dusk', 'lift', 'ocul', 'sweep', 'gold', 'ring', 'glo', 'wake', 'L', 'LC', 'app'];
function program(fs, nm) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); gl.attachShader(p, sh); }
  gl.linkProgram(p); const U = {}; for (const n of nm) U[n] = gl.getUniformLocation(p, n); return { p, U };
}
function target(w, h) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); return { t, f, w, h };
}
function init(canvas) {
  cv = canvas; gl = cv.getContext('webgl2', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return false;
  PS = program(FS, U1); PC = program(COMP, ['scene', 'res', 'sres', 'px', 'D']);
  gl.useProgram(PC.p); gl.uniform1i(PC.U.scene, 0);
  return true;
}
function resize(w, h, d) {
  W = w; H = h; D = d; const r = devicePixelRatio || 1;
  cv.width = Math.round(W * r); cv.height = Math.round(H * r); px = cv.width / W; cv.style.imageRendering = 'pixelated';
  if (scn) { gl.deleteTexture(scn.t); gl.deleteFramebuffer(scn.f); }
  scn = target(Math.ceil(W / D), Math.ceil(H / D));
}
/* u: {time, shown, hy, S, cx, dusk, lift, ocul, sweep, gold, ring[4], glo[4], wake Float32Array(8), L Float32Array(32), LC Float32Array(24), app[3]} */
function draw(u) {
  const U = PS.U;
  gl.useProgram(PS.p); gl.bindFramebuffer(gl.FRAMEBUFFER, scn.f); gl.viewport(0, 0, scn.w, scn.h);
  gl.uniform2f(U.sres, scn.w, scn.h); gl.uniform2f(U.view, W, H); gl.uniform1f(U.D, D);
  for (const k of ['time', 'shown', 'hy', 'S', 'cx', 'dusk', 'lift', 'ocul', 'sweep', 'gold']) gl.uniform1f(U[k], u[k]);
  gl.uniform4fv(U.ring, u.ring); gl.uniform4fv(U.glo, u.glo); gl.uniform1fv(U.wake, u.wake);
  gl.uniform4fv(U.L, u.L); gl.uniform3fv(U.LC, u.LC); gl.uniform3fv(U.app, u.app);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.useProgram(PC.p); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, scn.t);
  gl.uniform2f(PC.U.res, cv.width, cv.height); gl.uniform2i(PC.U.sres, scn.w, scn.h); gl.uniform1f(PC.U.px, px); gl.uniform1f(PC.U.D, D);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
/* where a wonder's light stands, in world units (for sigils and Arcs) */
const WC = [[-.46, .13], [0, .13], [.46, .13], [-.27, .17], [.34, .47], [-.62, -.04], [.2, -.19], [.9, .14]];
return { init, resize, draw, WC };
})();
