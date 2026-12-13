/* Loom engine: songs, transport, live capture, undo, autosave. No DOM besides page-lifecycle events.
   Transport: a look-ahead scheduler (25 ms timer, 120 ms ahead) on Loom.sound.ac. Steps are counted from play(); bars run from (bS, bN)
   so a metre change can start a fresh bar mid-way. All loops share one four-bar cycle (bar number mod 4), so 2-bar patterns always begin
   on its bars 1 and 3 and 4-bar ones on bar 1. Each track loops the pattern it took at the last bar line, so a new pattern object (Grow,
   undo) is heard from the next bar, while a Steps edit (same object, mutated) or a Keep is heard at once.
   Songs: 8 positions. calmwell:loom holds {current}; each song lives in calmwell:loom:1 … calmwell:loom:8. Opening a song stops
   playback and clears Undo. A prototype 1 save (a song under calmwell:loom) is ignored.
   Readings of the contract:
   - Clearing the playing slot keeps it `on` (silent, armed): Keep then refills it.
   - A slot picked while playing waits for the bar its length starts on; stopping a track waits only for the next bar.
   - Grow / a Steps edit on a silent track also launch the slot (next bar while playing, in step with the cycle; at once when stopped).
   - Keep works only while playing (nothing is captured while stopped) and is heard at once. Notes stay on the bars of the cycle they
     were played on, so a phrase started on bar 3 sits in the second half of a 4-bar pattern.
   - Chords hold at most one chord per beat (Steps, Keep, loading).
   - A scene (scene(k)) queues slot k on every track as one group: it changes on the first bar where every pattern, playing or coming
     in, starts over; an empty slot k stops its track. Picking a track's slot on its own takes it out of the group.
   - Undo restores everything but `on`/`sel` (launching is performance), except undoing a Kindle, which restores the whole song.
   - A slot may have a bar count (len: 1, 2, 4; 0 = auto). Keep then writes exactly that many bars, Grow and Steps fit to it.
   - Kindle while playing starts the new song at the top of a cycle, on the next bar.
   - Kindle into the current position swaps the song in while playing (undoable, unless the old song was empty); into another position
     it moves there (Undo cleared) and keeps playing too. Kindle again (again=true, same position) replaces the last kindle.
   - Extras: setSound(t,i), heard(perfMs) (the audio time being heard at a performance.now() time),
     on('transport', {playing}) after play() and stop().
   - Mix and Jam: key (-6..+5, every pitch but the drums), echo and tilt (master, like room), a metronome (a preference, not
     the song), play({count:true}) for a one-bar count-in, stepTime(k) and chart(i,a0,a1) for what is coming. */
window.Loom=window.Loom||{};
(()=>{
const TH=Loom.theory,TR=TH.TRACKS,MO=TH.MOODS,SN=()=>Loom.sound,ORD=[2,0,1,3,4],LA=.12,NSONG=8;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,up=n=>n<=1?1:n<=2?2:4,num=(v,d)=>v!=null&&Number.isFinite(+v)?clamp(+v,0,1):d;
const snapBpm=b=>Number.isFinite(+b)&&b!=null?clamp(Math.round(b/4)*4,60,120):84;
const subs={},emit=(t,d)=>{for(const f of subs[t]||[])try{f(d);}catch(e){console.warn(e);}};
const pnow=()=>performance.now();

/* ---------- song shape: anything missing or broken falls back to the defaults ---------- */
function fixPat(p,S,i){
  if(!p||typeof p!=='object'||!Array.isArray(p.notes))return null;
  const bars=[1,2,4].includes(p.bars)?p.bars:up(Math.ceil(+p.bars||1)),L=bars*S,top=i===4?16:8,seen=new Set();
  let notes=p.notes.filter(x=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<L&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<top)
    .map(x=>[x[0],x[1],x[2]?1:0]).filter(x=>{const k=x[0]*16+x[1];if(seen.has(k))return false;seen.add(k);return true;})
    .sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  if(i===2)notes=TH.oneChord(notes);
  return{bars,notes};
}
function fix(s){
  const d=TH.newSong();if(!s||typeof s!=='object')return d;
  const int=(v,a,b,df)=>Number.isInteger(v)&&v>=a&&v<=b?v:df;
  const o={v:2,mood:MO.includes(s.mood)?s.mood:d.mood,metre:s.metre==6?6:4,bpm:snapBpm(s.bpm??d.bpm),room:num(s.room,d.room),
    echo:num(s.echo,.5),tilt:num(s.tilt,.5),key:int(s.key,-6,5,0)},S=o.metre*4;
  o.tracks=d.tracks.map((t,i)=>{const x=Array.isArray(s.tracks)&&s.tracks[i]&&typeof s.tracks[i]==='object'?s.tracks[i]:{};
    const sl=Array.isArray(x.slots)?x.slots:[],sd=Array.isArray(x.seeds)?x.seeds:[];
    return{id:TR[i],sound:int(x.sound,0,2,0),knob:num(x.knob,t.knob),level:num(x.level,t.level),
      density:num(x.density,t.density),sel:int(x.sel,0,3,0),on:int(x.on,-1,3,-1),
      slots:[0,1,2,3].map(k=>fixPat(sl[k],S,i)),len:[0,1,2,3].map(k=>Array.isArray(x.len)&&[1,2,4].includes(x.len[k])?x.len[k]:0),seeds:[0,1,2,3].map(k=>Number.isFinite(sd[k])&&sd[k]!=null?sd[k]|0:null)};});
  return o;
}
const isEmpty=s=>s.tracks.every(t=>t.slots.every(p=>!p));

/* ---------- state and storage ---------- */
let song=TH.newSong(),current=0,focus=0,hist=new TH.History(100),gest=null,kin=false,dirty=0;
const T=i=>song.tracks[i],S_=()=>song.metre*4,stepDur=()=>60/song.bpm/4,snap=()=>JSON.stringify(song);
const key=n=>'loom:'+(n+1),posOk=n=>Number.isInteger(n)&&n>=0&&n<NSONG;
const readSong=n=>{const o=Calmwell.load(key(n),{});return o&&Array.isArray(o.tracks)?fix(o):null;};
const savePtr=()=>{try{Calmwell.save('loom',{current});}catch(e){console.warn(e);}};
const flush=()=>{if(!dirty)return;clearTimeout(dirty);dirty=0;try{Calmwell.save(key(current),song);}catch(e){console.warn(e);}};
const save=()=>{if(!dirty)dirty=setTimeout(flush,300);};
if(typeof addEventListener==='function'){addEventListener('pagehide',flush);
  addEventListener('visibilitychange',()=>{if(typeof document==='undefined'||document.visibilityState==='hidden')flush();});}

/* ---------- transport ---------- */
let playing=false,next=0,aS=0,aT=0,sd=.25,bS=0,bN=0,frozen={t:0,bar:0,step:0,a:0},cur=0,prevV=null,metro=false,silent=-1;   // silent: a part the player plays themselves (Jam), not scheduled
const R=TR.map(()=>({q:null,now:false,pat:null,g:false}));   // queued slot (-1 stop), whether it starts at the very next bar, pattern of this bar, part of a scene
let top=false;   // the next bar line starts a new cycle (Kindle)
const stepT=k=>aT+(k-aS)*sd,absAt=t=>aS+(t-aT)/sd;
const nextBar=()=>bS+Math.ceil((next-bS)/S_())*S_();
/* the four-bar cycle every loop runs on: the step its current round counts from, and the number of the bar at step s */
const origin=()=>bS-(bN%4)*S_(),barNo=s=>bN+(s-bS)/S_();
/* may slot q of track i start on this bar? Stopping (-1) never waits */
const due=(i,q,bar)=>q<0||!T(i).slots[q]||bar%T(i).slots[q].bars===0;
/* a scene changes every track in it on one bar: where the longest pattern, playing or coming in, starts over */
const span=()=>{let G=1;R.forEach((r,i)=>{const t=T(i),p=t.on>=0&&t.slots[t.on],q=r.g&&r.q>=0&&t.slots[r.q];if(p)G=Math.max(G,p.bars);if(q)G=Math.max(G,q.bars);});return G;};
const gdue=bar=>bar%span()===0;
/* bars the queued slot waits beyond the next one */
const waits=i=>{const r=R[i];let n=0;if(r.q!==null&&!r.now&&!top){const b=barNo(nextBar()),ok=r.g?gdue:x=>due(i,r.q,x);while(!ok(b+n))n++;}return n;};
const unqueue=()=>R.forEach(r=>{r.q=null;r.now=false;r.g=false;});
function heard(ms=pnow()){
  const ac=SN()&&SN().ac;if(!ac)return ms/1000;
  if(ac.getOutputTimestamp){const ts=ac.getOutputTimestamp();if(ts.contextTime>0&&ts.performanceTime>0)return ts.contextTime+(ms-ts.performanceTime)/1000;}
  return ac.currentTime-(ac.outputLatency||ac.baseLatency||0)+(ms-pnow())/1000;
}
const rootMidi=()=>TH.bassNote(song.mood,cur,0,song.key);
/* the metronome's click on a step that starts a beat: the one strong, beat four of 6/4 medium */
const clickAt=(k,t)=>{const b=(((k-bS)%S_())+S_())%S_();if(b%4)return;SN().click&&SN().click(t,b===0?1:S_()===24&&b===12?.6:.35);};
function setChord(pad,when){const ch=pad!==cur;cur=pad;prevV=TH.voice(song.mood,pad,prevV);emit('chord',{pad,when});
  if(ch)SN().setRoot(rootMidi());}
const pitch=(i,n)=>{const m=song.mood,k=song.key;return i===0?n:i===1?TH.bassNote(m,cur,n,k):i===2?prevV.map(x=>x+k):i===3?TH.arpNote(m,cur,n,k):TH.leadNote(m,n,k);};
/* steps from pos to the next note of the pattern, wrapping */
function gap(p,pos,L){for(const x of p.notes)if(x[0]>pos)return x[0]-pos;return p.notes.length?L-pos+p.notes[0][0]:L;}
function step(k,t,mute){
  const S=S_();
  if((k-bS)%S===0){
    if(top){top=false;bN+=(4-barNo(k)%4)%4;}
    const bar=barNo(k),gd=gdue(bar);emit('bar',{bar,when:t});
    R.forEach((r,i)=>{const tr=T(i);
      if(r.q!==null&&(r.now||(r.g?gd:due(i,r.q,bar)))){tr.on=r.q;r.q=null;r.now=false;r.g=false;emit('launch',{track:i,slot:tr.on,when:t});save();}
      r.pat=tr.on>=0?tr.slots[tr.on]:null;});}
  if(mute)return;
  if(metro)clickAt(k,t);
  for(const i of ORD){const r=R[i],tr=T(i),p=r.pat;if(!p||tr.on<0||!tr.slots[tr.on])continue;
    const L=p.bars*S,pos=((k-origin())%L+L)%L;
    for(const x of p.notes){if(x[0]>pos)break;if(x[0]<pos)continue;
      const n=x[1],o={accent:!!x[2]};
      if(i===2){setChord(n,t);o.dur=Math.min(gap(p,pos,L),2*S)*sd;}
      if(i===1)o.dur=gap(p,pos,L)*sd;if(i===4)o.dur=Math.min(gap(p,pos,L),8)*sd;
      const v=pitch(i,n);if(i!==silent)SN().play(i,v,t,o);emit('note',{track:i,n,when:t,live:false,midi:i?v:undefined});}}
}
function tick(){
  const ac=SN()&&SN().ac;if(!playing||!ac)return;
  // after a stall (background tab) skip the backlog silently, keeping bar lines and launches
  while(stepT(next)<ac.currentTime-.2)step(next++,ac.currentTime,true);
  while(stepT(next)<ac.currentTime+LA){step(next,Math.max(stepT(next),ac.currentTime));next++;}
}
setInterval(tick,25);
// a tempo change re-anchors at the next unscheduled step, so nothing already scheduled moves
function retime(){if(playing&&stepDur()!==sd){aT=stepT(next);aS=next;}sd=stepDur();}
// a metre change (or a new song in another metre) starts a fresh cycle at the next unscheduled step
function rebar(S0){if(!playing)return;bN=Math.ceil((bN+Math.ceil((next-bS)/S0))/4)*4;bS=next;top=false;}

/* ---------- live capture ----------
   Keep's memory, per track, only while playing: what was played since the focus last moved, at most the last four bars; a whole bar
   of silence starts a fresh take. Steps are absolute (the transport's), bars counted from bS. */
const cap=TR.map(()=>({ev:[]}));
const drop=()=>cap.forEach(c=>c.ev=[]);
const barOf=x=>Math.floor((Math.round(x)-bS)/S_());
/* how a track's take lies on bars, for drawing: origin step O and N bars. fixed: the slot plays a pattern or has a bar count */
function grid(i){
  const tr=T(i),k=tr.sel,p=tr.slots[k],n=tr.len[k]||(p?p.bars:0),O=origin();
  if(p&&tr.on===k)return{O,N:p.bars,fixed:true};
  return{O,N:n||4,fixed:!!n};
}
// chords: the last chord played in each beat
function record(i,n,ms,accent){if(!playing)return;const st=absAt(heard(ms)),c=cap[i],b=barOf(st);
  if(c.ev.length&&b-barOf(c.ev[c.ev.length-1].s)>=2)c.ev=[];   // a whole bar of silence: a fresh take
  c.ev.push({s:st,n,a:accent?1:0});c.ev=c.ev.filter(e=>barOf(e.s)>b-4);}
const lastPerBeat=ev=>{const bt=e=>Math.floor((Math.round(e.s)-bS)/4),w=new Map();for(const e of ev)w.set(bt(e),e);return ev.filter(e=>w.get(bt(e))===e);};

/* ---------- undo ---------- */
function change(label,track,fn){const b=gest?null:snap();fn();
  if(b!==null&&snap()!==b){hist.push(b,label,track);kin=false;}save();emit('change',{label,track});}
function applySound(){const s=SN();if(!s)return;s.setTempo(song.bpm,song.metre);s.setRoom(song.room);s.setEcho&&s.setEcho(song.echo);s.setTilt&&s.setTilt(song.tilt);
  song.tracks.forEach((t,i)=>{s.setKnob(i,t.knob);s.setLevel(i,t.level);s.setSound&&s.setSound(i,t.sound);});s.setRoot(rootMidi());}
// after the whole song was swapped (kindle, undo): sound, tempo, and where the loops restart
function swapped(was,S0,fresh){applySound();retime();
  if(was.metre!==song.metre){drop();rebar(S0);}
  else if(fresh&&playing){top=true;unqueue();}
  R.forEach((r,i)=>{if(r.q>=0&&!T(i).slots[r.q]){r.q=null;r.g=false;}});}
/* open position n with song s (or what is saved there, or an empty song): playback stops, Undo is cleared */
function load(n,s){
  flush();if(playing)E.stop();
  current=n;song=s?fix(s):readSong(n)||TH.newSong();hist.clear();kin=false;gest=null;cur=0;prevV=null;sd=stepDur();
  unqueue();R.forEach(r=>{r.pat=null;});drop();bS=bN=0;top=false;frozen={t:0,bar:0,step:0,a:0};
  savePtr();if(s)save();applySound();
  emit('songs',{});emit('change',{label:'open',track:-1});emit('clock',{});
}

/* ---------- generators and edits ---------- */
const pp=j=>{const t=T(j);return(t.on>=0&&t.slots[t.on])||t.slots[t.sel]||null;};
// a pattern cut or repeated to b bars
function fit(p,b){const S=S_(),L=p.bars*S,N=[];for(let r=0;r*L<b*S;r++)for(const x of p.notes)if(x[0]+r*L<b*S)N.push([x[0]+r*L,x[1],x[2]]);
  return{bars:b,notes:N.sort((a,c)=>a[0]-c[0]||a[1]-c[1])};}
const gen=(i,seed)=>{const p=TH.grow(i,seed,{mood:song.mood,metre:song.metre,density:T(i).density,drums:pp(0),chords:pp(2)}),b=T(i).len[T(i).sel];
  return b&&p.bars!==b?fit(p,b):p;};
// a silent track starts the sel slot: at the next bar while playing, at once when stopped
function arm(i){const tr=T(i),r=R[i];if(tr.on===tr.sel)return;
  if(tr.on>=0&&tr.slots[tr.on])return;
  if(playing){r.q=tr.sel;r.now=true;r.g=false;}else{tr.on=tr.sel;save();}}
function edit(i,s,n,acc){
  const tr=T(i),k=tr.sel,S=S_(),b=tr.len[k];s|=0;n|=0;if(s<0||s>=(b||4)*S||n<0||n>=(i===4?16:8))return;
  const was=!tr.slots[k];
  change('steps',i,()=>{let p=tr.slots[k]||(tr.slots[k]={bars:b||1,notes:[]});
    if(s>=p.bars*S)p=tr.slots[k]={bars:up(Math.floor(s/S)+1),notes:p.notes.map(x=>x.slice())};   // a new object: the longer loop starts at a bar line
    const j=p.notes.findIndex(x=>x[0]===s&&x[1]===n);
    if(acc){if(j>=0)p.notes[j][2]=p.notes[j][2]?0:1;else p.notes.push([s,n,1]);}
    else if(j>=0)p.notes.splice(j,1);else p.notes.push([s,n,0]);
    if(i===2&&j<0){const keepN=p.notes.filter(x=>x[0]>>2!==s>>2||(x[0]===s&&x[1]===n));p.notes.length=0;p.notes.push(...keepN);}   // one chord a beat
    p.notes.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);tr.seeds[k]=null;});
  if(was)arm(i);
}
function setT(label,i,key,v,fn){v=clamp(+v||0,0,1);const tr=T(i);if(tr[key]===v)return;change(label,i,()=>{tr[key]=v;fn&&fn(tr);});}

/* ---------- what is coming, for Jam's chart ----------
   Mirrors step(): before the next bar line a track loops the pattern it took at the last one; from it, the queued slot (or the
   slot on, as a Grow may have replaced it) from its origin. Notes are [s, e) in transport steps; e as step() sets the length. */
const CAPS=[1,1e9,null,4,8];
function segs(j,a0,a1){
  const tr=T(j),r=R[j],out=[],add=(f,t,p,o)=>{f=Math.max(f,a0,0);t=Math.min(t,a1);if(p&&p.notes.length&&t>f)out.push({f,t,p,o});};
  if(!playing){add(0,a1,tr.on>=0?tr.slots[tr.on]:null,0);return out;}
  const nb=nextBar(),o=top?nb:origin(),sw=nb+waits(j)*S_();
  add(a0,nb,tr.on>=0&&tr.slots[tr.on]?r.pat:null,origin());
  if(r.q!==null){add(nb,sw,tr.slots[tr.on],o);add(sw,a1,tr.slots[r.q],o);}
  else add(nb,a1,tr.slots[tr.on],o);
  return out;
}
function evs(j,a0,a1){const S=S_(),cap=j===2?2*S:CAPS[j],out=[];
  for(const g of segs(j,a0,a1)){const L=g.p.bars*S;
    for(let c=Math.floor((g.f-g.o)/L);g.o+c*L<g.t;c++)for(const x of g.p.notes){const s=g.o+c*L+x[0];if(s<g.f||s>=g.t)continue;
      out.push({s,e:s+Math.min(gap(g.p,x[0],L),cap),n:x[1]});}}
  return out.sort((a,b)=>a.s-b.s||a.n-b.n);
}

/* ---------- the API ---------- */
const E={
  init(){const c=Calmwell.load('loom',{});current=posOk(c.current)?c.current:0;savePtr();
    song=readSong(current)||TH.newSong();hist.clear();kin=false;gest=null;sd=stepDur();cur=0;prevV=null;
    R.forEach(r=>{r.q=r.pat=null;r.now=false;});drop();},
  begin(){applySound();return Promise.resolve(SN().init()).then(applySound);},
  get song(){return song;},
  get current(){return current;},
  get playing(){return playing;},
  /* ---- songs: 8 positions ---- */
  songs(){const a=[];for(let n=0;n<NSONG;n++){const s=n===current?song:readSong(n);
      a.push(s?{n,empty:isEmpty(s),mood:s.mood,metre:s.metre,bpm:s.bpm}:{n,empty:true,mood:null,metre:null,bpm:null});}return a;},
  open(n){n=n|0;if(!posOk(n))return;load(n);},
  newSong(n){n=n|0;if(!posOk(n))return;load(n,TH.newSong());},
  duplicate(from,to){from=from|0;to=to|0;if(!posOk(from)||!posOk(to)||from===to)return false;
    const s=from===current?song:readSong(from);if(!s)return false;const c=JSON.parse(JSON.stringify(s));
    if(to===current)load(to,c);else{try{Calmwell.save(key(to),fix(c));}catch(e){console.warn(e);}emit('songs',{});}
    return true;},
  remove(n){n=n|0;if(!posOk(n))return;
    if(n===current){clearTimeout(dirty);dirty=0;}
    try{localStorage.removeItem('calmwell:'+key(n));}catch(e){}
    if(n===current)load(n);else emit('songs',{});},
  freeSlot(){if(isEmpty(song))return current;
    for(let n=0;n<NSONG;n++){if(n===current)continue;const s=readSong(n);if(!s||isEmpty(s))return n;}return -1;},
  /* count: one bar of clicks first (Jam); the clock then runs from minus one bar */
  play(o={}){const ac=SN()&&SN().ac;if(playing||!ac)return;if(ac.state==='suspended')ac.resume();
    playing=true;sd=stepDur();aS=next=bS=bN=0;top=false;aT=ac.currentTime+.06;drop();unqueue();R.forEach(r=>{r.pat=null;});
    if(o.count){const S=S_();aT+=S*sd;for(let k=-S;k<0;k+=4)clickAt(k,stepT(k));}
    tick();emit('transport',{playing});},
  stop(){if(!playing)return;frozen=E.clock();playing=false;drop();unqueue();
    const s=SN();if(s&&s.stop)try{s.stop();}catch(e){console.warn(e);}
    emit('transport',{playing});},
  clock(){const S=S_();if(!playing)return{t:frozen.t,bar:frozen.bar,step:frozen.step,spb:S,beat:Math.floor(frozen.step/4)};
    const t=heard(),abs=absAt(t),a=Math.max(0,abs),rel=a-bS,b=Math.floor(rel/S),st=rel-b*S;
    frozen={t,bar:bN+b,step:st,a};return{t,bar:bN+b,step:st,spb:S,beat:Math.floor(st/4),abs};},
  heard,
  get focus(){return focus;},
  setFocus(i){i=clamp(i|0,0,4);if(i!==focus)drop();focus=i;},   // Keep remembers only what was played since the focus moved
  /* a live note: sounds at once; captured for Keep only while playing */
  hit(i,n,ms=pnow(),accent=false){
    const s=SN(),ac=s.ac,when=ac?ac.currentTime+.002:heard(ms),o={accent:!!accent};
    if(i===2){setChord(n,when);
      let d=S_();const p=R[2].pat,tr=T(2);   // a live chord lasts until the playing pattern's next chord, else a bar
      if(playing&&p&&tr.on>=0&&tr.slots[tr.on]){const L=p.bars*S_(),pos=((absAt(when)-origin())%L+L)%L;d=Math.min(gap(p,pos,L),2*S_());}
      o.dur=d*stepDur();}
    const v=pitch(i,n);
    if(ac){if(ac.state==='suspended')ac.resume();s.play(i,v,when,o);}
    record(i,n,ms,accent);
    emit('note',{track:i,n,when,live:true,midi:i?v:undefined});
  },
  /* Jam's keys: a note the page already sounded, by pitch, captured for Keep as the nearest pad (chords: the chord on that root) */
  capture(i,m,ms=pnow()){if(!playing||i<1)return;let n=-1;
    if(i===2){const pc=x=>((x%12)+12)%12,k=song.key,ch=n=>TH.chord(song.mood,n);
      for(let j=0;j<8&&n<0;j++)if(pc(ch(j).root+7+k)===pc(m))n=j;
      for(let j=0;j<8&&n<0;j++)if(ch(j).tones.some(t=>pc(t+7+k)===pc(m)))n=j;
      if(n<0)return;}
    else{let bd=1e9;for(let j=0;j<(i===4?16:8);j++){const d=Math.abs(pitch(i,j)-m);if(d<bd){bd=d;n=j;}}}
    record(i,n,ms,false);},
  /* Keep: the take into the sel slot, heard at once. Returns {bars, count} or null (stopped, nothing played).
     replace (Jam, "I'll play it"): the take overwrites the slot instead of joining it, on the same bars */
  keep(i,o={}){
    const c=cap[i];if(!playing||!c.ev.length)return null;
    const tr=T(i),k=tr.sel,S=S_(),r=R[i],live=!!tr.slots[k]&&tr.on===k,n=tr.len[k]||(tr.slots[k]?tr.slots[k].bars:0);
    const old=o.replace&&tr.slots[k]?{bars:tr.slots[k].bars,notes:[]}:tr.slots[k];
    const ev=i===2?lastPerBeat(c.ev):c.ev,lb=barOf(ev[ev.length-1].s),O=origin();
    let base=old,use=ev;
    if(live){   // the last bars of the take, folded onto the playing loop
      const rb=x=>Math.floor((Math.round(x)-O)/S),l=rb(ev[ev.length-1].s);use=ev.filter(e=>rb(e.s)>l-old.bars);}
    else if(n){const W=Math.max(barOf(ev[0].s),lb-n+1);   // from the take's first bar, or its last n bars
      base=old||{bars:n,notes:[]};use=ev.filter(e=>barOf(e.s)>=W);}
    else{   // Auto: 1, 2 or 4 bars, as long as the phrase
      const rel=ev.map(e=>({...e,s:e.s-bS})),from=TH.keepStart(rel,S),end=Math.round(rel[rel.length-1].s);
      base={bars:up(Math.floor((end-from)/S)+1),notes:[]};use=ev.filter(e=>Math.round(e.s-bS)>=from-S/4);}
    const pat=TH.keep(base,use,S,O);
    if(!pat||!pat.notes.length)return null;
    if(i===2){const had=new Set((old?old.notes:[]).map(x=>x[0]*16+x[1]));pat.notes=TH.oneChord(pat.notes,x=>!had.has(x[0]*16+x[1]));}
    change('keep',i,()=>{tr.slots[k]=pat;tr.seeds[k]=null;});c.ev=[];
    if(live)r.pat=pat;
    else{tr.on=k;r.pat=pat;r.q=null;r.now=false;
      emit('launch',{track:i,slot:k,when:stepT(next)});save();}
    const res={bars:pat.bars,count:pat.notes.length-(old?old.notes.length:0)};emit('kept',{track:i,...res});return res;
  },
  clear(i){const tr=T(i),k=tr.sel;if(!tr.slots[k]&&!tr.len[k])return;change('clear',i,()=>{tr.slots[k]=null;tr.seeds[k]=null;tr.len[k]=0;});},
  clearAll(){if(!song.tracks.some(t=>t.slots.some(p=>p)||t.len.some(n=>n)))return;
    change('clearAll',-1,()=>song.tracks.forEach(t=>{t.slots=[null,null,null,null];t.seeds=[null,null,null,null];t.len=[0,0,0,0];}));
    unqueue();drop();emit('songs',{});},
  forget(i){cap[i].ev=[];},
  /* what Keep holds for track i, on the slot's bars: N bars, the bar the hand is in (-1 stopped), the notes by bar and step */
  /* where track i's loop lies on the transport, for bar numbers: origin step O, N bars (from step 0 while stopped) */
  loop(i){const g=grid(i);return{O:playing?g.O:0,N:g.N};},
  take(i){const g=grid(i),S=S_(),L=g.N*S,m=x=>((Math.round(x)-g.O)%L+L)%L;let cur=-1;
    if(playing)cur=Math.floor(m(absAt(heard()))/S);
    return{N:g.N,fixed:g.fixed,cur,notes:cap[i].ev.map(e=>{const p=m(e.s);return{bar:Math.floor(p/S),k:p%S,n:e.n,a:e.a};})};},
  bars(i){const t=T(i);return t.len[t.sel];},
  setBars(i,b){b=[1,2,4].includes(b)?b:0;const tr=T(i),k=tr.sel;if(tr.len[k]===b)return;
    change('bars',i,()=>{tr.len[k]=b;const p=tr.slots[k];if(b&&p&&p.bars!==b)tr.slots[k]=fit(p,b);});},
  /* the playing chord loop: its notes, length and where the hand is in it; null when Chords is quiet */
  chordLoop(){const tr=T(2),p=tr.on>=0&&tr.slots[tr.on]?(playing&&R[2].pat)||tr.slots[tr.on]:null;if(!p||!p.notes.length)return null;
    const st=E.state(2);return{notes:p.notes,L:p.bars*S_(),pos:st.pos,spb:S_()};},
  select(i,k){const tr=T(i),r=R[i];k=clamp(k|0,0,3);tr.sel=k;
    if(r.g){r.g=false;r.q=null;r.now=false;}   // picked on its own: out of the scene, then as any pick
    if(playing){if(k===tr.on){r.q=r.q===null?-1:null;r.now=false;}else if(tr.slots[k]){r.q=r.q===k?null:k;r.now=false;}}
    else{const on=k===tr.on?-1:tr.slots[k]?k:tr.on;if(on!==tr.on){tr.on=on;emit('launch',{track:i,slot:on,when:heard()});}}
    save();},
  /* Scenes: slot k on every track at once. While playing it waits for the bar every pattern, playing or coming in, starts on
     together; a track with slot k empty goes quiet. Picking the queued scene again calls it off. Returns sceneState(). */
  scene(k){k=clamp(k|0,0,3);
    if(!playing){song.tracks.forEach((tr,i)=>{tr.sel=k;const on=tr.slots[k]?k:-1;if(on!==tr.on){tr.on=on;emit('launch',{track:i,slot:on,when:heard()});}});save();return E.sceneState();}
    const st=E.sceneState();
    if(st.queued===k){R.forEach(r=>{if(r.g){r.q=null;r.g=false;}});return E.sceneState();}
    song.tracks.forEach((tr,i)=>{const r=R[i],to=tr.slots[k]?k:-1;tr.sel=k;
      if(to===tr.on){if(r.g||r.q!==null){r.q=null;r.g=false;r.now=false;}return;}
      r.q=to;r.now=false;r.g=true;});
    save();return E.sceneState();},
  /* on: the scene every track is on (or quiet with that slot empty), -1 if none; queued: the scene waiting, -1 if none; at: the bar of
     the cycle it starts on, 0 for the next bar (or at once) */
  sceneState(){let on=-1;
    for(let k=0;k<4&&on<0;k++)if(song.tracks.some(t=>t.on===k)&&song.tracks.every(t=>t.on===k||(t.on<0&&!t.slots[k])))on=k;
    let queued=-1,at=0;const g=R.findIndex(r=>r.g&&r.q!==null);
    if(g>=0){const tr=T(g);queued=R[g].q>=0?R[g].q:tr.sel;const w=waits(g);at=w?(barNo(nextBar())+w)%4+1:0;}
    return{on,queued,at};},
  state(i){const tr=T(i),r=R[i],p=tr.on>=0&&tr.slots[tr.on]?(playing&&r.pat)||tr.slots[tr.on]:null,L=p?p.bars*S_():0;let pos=-1;
    if(p){const a=playing?absAt(heard()):frozen.a;pos=(((a-origin())%L)+L)%L;}
    const w=playing?waits(i):0,at=w?(barNo(nextBar())+w)%4+1:0;   // at: the bar of the cycle a waiting slot starts on
    return{sel:tr.sel,on:tr.on,queued:r.q,at,pos,len:L};},
  pattern(i,k){return T(i).slots[k]||null;},
  toggleStep(i,s,n){edit(i,s,n,false);},
  accentStep(i,s,n){edit(i,s,n,true);},
  grow(i,d=1){const tr=T(i),k=tr.sel,seed=(tr.seeds[k]??(1+Math.random()*99999|0))+(d|0);
    change('grow',i,()=>{tr.slots[k]=gen(i,seed);tr.seeds[k]=seed;});arm(i);},
  seed(i){const t=T(i);return t.seeds[t.sel];},
  /* Copy from: another slot's pattern (and its seed, so Grow's dial goes on from it) into the empty sel slot; a Bars set on it wins */
  copy(i,from){const tr=T(i),k=tr.sel,p=tr.slots[from];if(from===k||!p||tr.slots[k])return false;
    change('copy',i,()=>{const b=tr.len[k];tr.slots[k]=b&&p.bars!==b?fit(p,b):{bars:p.bars,notes:p.notes.map(x=>x.slice())};
      tr.seeds[k]=b&&p.bars!==b?null:tr.seeds[from];if(!b)tr.len[k]=tr.len[from];});
    arm(i);return true;},
  setDensity(i,v){setT('density',i,'density',v,tr=>{if(tr.seeds[tr.sel]!=null)tr.slots[tr.sel]=gen(i,tr.seeds[tr.sel]);});},
  setKnob(i,v){setT('knob',i,'knob',v,tr=>SN().setKnob(i,tr.knob));},
  setLevel(i,v){setT('level',i,'level',v,tr=>SN().setLevel(i,tr.level));},
  setSound(i,s){s=clamp(s|0,0,2);const tr=T(i);if(tr.sound===s)return;change('sound',i,()=>{tr.sound=s;SN().setSound&&SN().setSound(i,s);});},
  setRoom(v){v=clamp(+v||0,0,1);if(song.room===v)return;change('room',-1,()=>{song.room=v;SN().setRoom(v);});},
  setEcho(v){v=clamp(+v||0,0,1);if(song.echo===v)return;change('echo',-1,()=>{song.echo=v;SN().setEcho(v);});},
  setTilt(v){v=clamp(+v||0,0,1);if(song.tilt===v)return;change('tilt',-1,()=>{song.tilt=v;SN().setTilt(v);});},
  setKey(k){k=clamp(Math.round(+k||0),-6,5);if(song.key===k)return;change('key',-1,()=>song.key=k);SN().setRoot(rootMidi());emit('clock',{});emit('songs',{});},
  get metro(){return metro;},
  set metro(v){metro=!!v;},
  get silent(){return silent;},
  set silent(v){silent=v;},
  /* the audio time a transport step starts at (only while playing), and where the transport's bars lie */
  stepTime(k){return stepT(k);},
  grid(){return playing?{bS,bN,S:S_(),next,now:absAt(SN().ac.currentTime)}:{bS:0,bN:0,S:S_(),next:0,now:0};},
  /* what track i plays from step a0 to a1 (transport steps; from 0 while stopped, as Play starts there), queued patterns
     from their bar: notes [{s,e,m:[midi…],n}] (e: where the engine ends it), and the chords [{s,e,pad}] */
  chart(i,a0,a1){const S=S_(),ev=j=>evs(j,a0-4*S,a1),ch=ev(2),cs=[];
    for(const x of ch)if(!cs.length||cs[cs.length-1].pad!==x.n)cs.push({s:x.s,e:a1,pad:x.n});
    cs.forEach((c,k)=>{if(k)cs[k-1].e=c.s;});
    if(!cs.length||cs[0].s>a0)cs.unshift({s:a0<0?0:-1e9,e:cs.length?cs[0].s:a1,pad:cur});   // nothing sounds before step 0 (a count-in)
    const padAt=s=>{let p=cs[0].pad;for(const c of cs){if(c.s<=s)p=c.pad;else break;}return p;};
    const m=song.mood,k=song.key;let notes;
    if(i===2){let pv=null;notes=ch.map(x=>{pv=TH.voice(m,x.n,pv);return{s:x.s,e:x.e,n:x.n,m:pv.map(v=>v+k)};});}
    else notes=ev(i).map(x=>({s:x.s,e:x.e,n:x.n,m:[i===1?TH.bassNote(m,padAt(x.s),x.n,k):i===3?TH.arpNote(m,padAt(x.s),x.n,k):TH.leadNote(m,x.n,k)]}));
    return{notes:notes.filter(x=>x.e>a0&&x.s<a1),chords:cs.filter(c=>c.e>c.s&&c.e>a0&&c.s<a1)};},
  setTempo(bpm){const v=snapBpm(bpm);if(v===song.bpm)return;change('tempo',-1,()=>song.bpm=v);retime();SN().setTempo(song.bpm,song.metre);emit('clock',{});emit('songs',{});},
  setMood(m){if(!MO.includes(m)||m===song.mood)return;change('mood',-1,()=>song.mood=m);SN().setRoot(rootMidi());emit('clock',{});emit('songs',{});},
  setMetre(m){m=m==6?6:4;if(m===song.metre)return;const S0=S_();change('metre',-1,()=>song=fix(TH.remetre(song,m)));
    drop();rebar(S0);SN().setTempo(song.bpm,song.metre);emit('clock',{});emit('songs',{});},
  gesture(label,track){if(gest)return()=>{};const g=gest={label,track,b:snap()};let done=false;
    return()=>{if(done||gest!==g)return;done=true;gest=null;   // an undo mid-drag drops the gesture
      if(snap()!==g.b){hist.push(g.b,label,track);kin=false;save();emit('change',{label,track});}};},
  /* Kindle a new song into position n (default: the current one) and make it current; playback goes on. */
  kindle(prefs={},again=false,n=current){n=posOk(n|0)?n|0:current;const was=song,S0=S_(),b=snap();
    const s=fix(TH.kindle(prefs,1+Math.random()*1e9|0));
    if(n!==current){flush();current=n;savePtr();hist.clear();}
    else if(!(again&&kin)&&!isEmpty(was))hist.push(b,'kindle',-1);   // kindling again replaces the last kindle inside its undo step
    kin=true;song=s;drop();swapped(was,S0,true);save();
    emit('songs',{});emit('change',{label:'kindle',track:-1});emit('clock',{});},
  undo(){const h=hist.undo();if(!h)return null;kin=false;gest=null;const was=song,S0=S_();song=fix(JSON.parse(h.snapshot));
    if(h.label!=='kindle')song.tracks.forEach((t,i)=>{t.on=was.tracks[i].on;t.sel=was.tracks[i].sel;});
    swapped(was,S0,h.label==='kindle');save();
    const r={label:h.label,track:h.track};emit('undo',r);emit('clock',{});emit('songs',{});return r;},
  canUndo(){return hist.size>0;},
  chord(){return cur;},
  chordName(pad=cur){return TH.chordName(song.mood,pad,song.key);},
  labels(i,pad=cur){return TH.padLabels(i,song.mood,pad,song.key);},
  on(type,fn){(subs[type]||(subs[type]=[])).push(fn);return()=>{subs[type]=subs[type].filter(f=>f!==fn);};},
  _tick:tick
};
window.Loom.engine=E;
})();
