/* Loom engine: song state, transport, live capture, undo, autosave. No DOM besides page-lifecycle events.
   Transport: a look-ahead scheduler (25 ms timer, 120 ms ahead) on Loom.sound.ac. Steps are counted from play(); bars run from (bS, bN)
   so a metre change can start a fresh bar mid-way. Each track loops the pattern it took at the last bar line from its own origin step,
   so a new pattern object (Grow, Keep, undo) is heard from the next bar, while a Steps edit (same object, mutated) is heard at once.
   Readings of the contract:
   - Clearing the playing slot keeps it `on` (silent, armed): Keep then refills it and it plays on in phase with what was played.
   - Keep / Grow / a Steps edit on a silent track also launch the slot (next bar while playing, at once when stopped); Keep always does.
   - Undo restores everything but `on`/`sel` (launching is performance), except undoing a Kindle, which restores the whole song.
   - Hits while stopped are captured on a virtual clock; Keep then aligns the take to its first note at the current tempo.
   - A slot may have a bar count (len: 1, 2, 4; 0 = auto). Keep then writes exactly that many bars, Grow and Steps fit to it.
   - Extras: setWander(t,v), setSound(t,i), heard(perfMs) (the audio time being heard at a performance.now() time),
     on('transport', {playing}) after play() and stop(). */
window.Loom=window.Loom||{};
(()=>{
const TH=Loom.theory,TR=TH.TRACKS,MO=TH.MOODS,SN=()=>Loom.sound,ORD=[2,0,1,3,4],LA=.12;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,up=n=>n<=1?1:n<=2?2:4,num=(v,d)=>v!=null&&Number.isFinite(+v)?clamp(+v,0,1):d;
const snapBpm=b=>Number.isFinite(+b)&&b!=null?clamp(Math.round(b/4)*4,60,120):84;
const subs={},emit=(t,d)=>{for(const f of subs[t]||[])try{f(d);}catch(e){console.warn(e);}};
const pnow=()=>performance.now();

/* ---------- song shape: anything missing or broken falls back to the defaults ---------- */
function fixPat(p,S,i){
  if(!p||typeof p!=='object'||!Array.isArray(p.notes))return null;
  const bars=[1,2,4].includes(p.bars)?p.bars:up(Math.ceil(+p.bars||1)),L=bars*S,top=i===4?16:8,seen=new Set();
  const notes=p.notes.filter(x=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<L&&Number.isInteger(x[1])&&x[1]>=0&&x[1]<top)
    .map(x=>[x[0],x[1],x[2]?1:0]).filter(x=>{const k=x[0]*16+x[1];if(seen.has(k))return false;seen.add(k);return true;})
    .sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  return{bars,notes};
}
function fix(s){
  const d=TH.newSong();if(!s||typeof s!=='object')return d;
  const o={v:1,mood:MO.includes(s.mood)?s.mood:d.mood,metre:s.metre==6?6:4,bpm:snapBpm(s.bpm??d.bpm),room:num(s.room,d.room)},S=o.metre*4;
  const int=(v,a,b,df)=>Number.isInteger(v)&&v>=a&&v<=b?v:df;
  o.tracks=d.tracks.map((t,i)=>{const x=Array.isArray(s.tracks)&&s.tracks[i]&&typeof s.tracks[i]==='object'?s.tracks[i]:{};
    const sl=Array.isArray(x.slots)?x.slots:[],sd=Array.isArray(x.seeds)?x.seeds:[];
    return{id:TR[i],sound:int(x.sound,0,2,0),knob:num(x.knob,t.knob),level:num(x.level,t.level),wander:num(x.wander,t.wander),
      density:num(x.density,t.density),sel:int(x.sel,0,3,0),on:int(x.on,-1,3,-1),
      slots:[0,1,2,3].map(k=>fixPat(sl[k],S,i)),len:[0,1,2,3].map(k=>Array.isArray(x.len)&&[1,2,4].includes(x.len[k])?x.len[k]:0),seeds:[0,1,2,3].map(k=>Number.isFinite(sd[k])&&sd[k]!=null?sd[k]|0:null)};});
  return o;
}

/* ---------- state ---------- */
let song=TH.newSong(),focus=0,hist=new TH.History(100),gest=null,kin=false,dirty=0;
const T=i=>song.tracks[i],S_=()=>song.metre*4,stepDur=()=>60/song.bpm/4,snap=()=>JSON.stringify(song);
const flush=()=>{if(!dirty)return;clearTimeout(dirty);dirty=0;try{Calmwell.save('loom',song);}catch(e){console.warn(e);}};
const save=()=>{if(!dirty)dirty=setTimeout(flush,300);};
if(typeof addEventListener==='function'){addEventListener('pagehide',flush);
  addEventListener('visibilitychange',()=>{if(typeof document==='undefined'||document.visibilityState==='hidden')flush();});}

/* ---------- transport ---------- */
let playing=false,next=0,aS=0,aT=0,sd=.25,bS=0,bN=0,frozen={t:0,bar:0,step:0,a:0},cur=0,prevV=null;
const R=TR.map(()=>({o:0,q:null,no:null,pat:null}));   // loop origin, queued slot (-1 stop), origin for the next bar, pattern of this bar
const stepT=k=>aT+(k-aS)*sd,absAt=t=>aS+(t-aT)/sd;
const nextBar=()=>bS+Math.ceil((next-bS)/S_())*S_();
function heard(ms=pnow()){
  const ac=SN()&&SN().ac;if(!ac)return ms/1000;
  if(ac.getOutputTimestamp){const ts=ac.getOutputTimestamp();if(ts.contextTime>0&&ts.performanceTime>0)return ts.contextTime+(ms-ts.performanceTime)/1000;}
  return ac.currentTime-(ac.outputLatency||ac.baseLatency||0)+(ms-pnow())/1000;
}
const rootMidi=()=>TH.bassNote(song.mood,cur,0);
function setChord(pad,when){const ch=pad!==cur;cur=pad;prevV=TH.voice(song.mood,pad,prevV);emit('chord',{pad,when});
  if(ch)SN().setRoot(rootMidi());}
const pitch=(i,n)=>i===0?n:i===1?TH.bassNote(song.mood,cur,n):i===2?prevV:i===3?TH.arpNote(song.mood,cur,n):TH.leadNote(song.mood,n);
/* steps from pos to the next note of the pattern, wrapping */
function gap(p,pos,L){for(const x of p.notes)if(x[0]>pos)return x[0]-pos;return p.notes.length?L-pos+p.notes[0][0]:L;}
function step(k,t,mute){
  const S=S_();
  if((k-bS)%S===0){emit('bar',{bar:bN+(k-bS)/S,when:t});
    R.forEach((r,i)=>{const tr=T(i);
      if(r.q!==null){tr.on=r.q;r.o=r.no??k;r.q=r.no=null;emit('launch',{track:i,slot:tr.on,when:t});save();}
      else if(r.no!=null){r.o=r.no;r.no=null;}
      r.pat=tr.on>=0?tr.slots[tr.on]:null;});}
  if(mute)return;
  for(const i of ORD){const r=R[i],tr=T(i),p=r.pat;if(!p||tr.on<0||!tr.slots[tr.on])continue;
    const L=p.bars*S,pos=((k-r.o)%L+L)%L;
    for(const x of p.notes){if(x[0]>pos)break;if(x[0]<pos)continue;
      const n=x[1],o={accent:!!x[2]};
      if(i===2){setChord(n,t);o.dur=Math.min(gap(p,pos,L),2*S)*sd;}
      if(i===1)o.dur=gap(p,pos,L)*sd;
      const v=pitch(i,n);SN().play(i,v,t,o);emit('note',{track:i,n,when:t,live:false,midi:i?v:undefined});}}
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
// a metre change (or a new song in another metre) starts a fresh bar at the next unscheduled step
function rebar(S0){if(!playing)return;bN+=Math.ceil((next-bS)/S0);bS=next;R.forEach(r=>{r.o=next;r.no=null;});}

/* ---------- live capture ----------
   Keep's memory, per track: what was played since the focus last moved, at most the last four bars; a whole bar of silence
   starts a fresh take. While stopped, hits run on a virtual clock that starts at the first one (c.v). */
let ep=0,vBase=null;
const cap=TR.map(()=>({ep:-1,v:false,ev:[]}));
const drop=()=>{ep++;vBase=null;cap.forEach(c=>c.ev=[]);};
/* how a track's take lies on bars: origin step O and N bars. fixed: Keep writes exactly N bars on that grid (the slot has a
   bar count or a pattern); else Keep snaps the take to 1, 2 or 4 bars from its first bar. */
function grid(i){
  const tr=T(i),k=tr.sel,p=tr.slots[k],c=cap[i],n=tr.len[k]||(p?p.bars:0);
  if(c.v&&c.ev.length)return{O:Math.round(c.ev[0].s),N:n||4,fixed:!!n};
  if(p&&tr.on===k)return{O:R[i].o,N:p.bars,fixed:true};
  return{O:bS,N:n||4,fixed:!!n};
}

/* ---------- undo ---------- */
function change(label,track,fn){const b=gest?null:snap();fn();
  if(b!==null&&snap()!==b){hist.push(b,label,track);kin=false;}save();emit('change',{label,track});}
function applySound(){const s=SN();if(!s)return;s.setTempo(song.bpm,song.metre);s.setRoom(song.room);
  song.tracks.forEach((t,i)=>{s.setKnob(i,t.knob);s.setLevel(i,t.level);s.setSound&&s.setSound(i,t.sound);});s.setRoot(rootMidi());}
// after the whole song was swapped (kindle, undo): sound, tempo, and where the loops restart
function swapped(was,S0,fresh){applySound();retime();
  if(was.metre!==song.metre){drop();rebar(S0);}
  else if(fresh&&playing){const nb=nextBar();R.forEach(r=>{r.no=nb;r.q=null;});}
  R.forEach((r,i)=>{if(r.q>=0&&!T(i).slots[r.q])r.q=null;});}

/* ---------- generators and edits ---------- */
const pp=j=>{const t=T(j);return(t.on>=0&&t.slots[t.on])||t.slots[t.sel]||null;};
// a pattern cut or repeated to b bars
function fit(p,b){const S=S_(),L=p.bars*S,N=[];for(let r=0;r*L<b*S;r++)for(const x of p.notes)if(x[0]+r*L<b*S)N.push([x[0]+r*L,x[1],x[2]]);
  return{bars:b,notes:N.sort((a,c)=>a[0]-c[0]||a[1]-c[1])};}
const gen=(i,seed)=>{const p=TH.grow(i,seed,{mood:song.mood,metre:song.metre,density:T(i).density,drums:pp(0),chords:pp(2)}),b=T(i).len[T(i).sel];
  return b&&p.bars!==b?fit(p,b):p;};
// a silent track (or always, for Keep) starts the sel slot: at the next bar while playing, at once when stopped
function arm(i,always,origin){const tr=T(i),r=R[i];if(tr.on===tr.sel)return;
  if(!always&&tr.on>=0&&tr.slots[tr.on])return;
  if(playing){r.q=tr.sel;r.no=origin??nextBar();}else{tr.on=tr.sel;save();}}
function edit(i,s,n,acc){
  const tr=T(i),k=tr.sel,S=S_(),b=tr.len[k];s|=0;n|=0;if(s<0||s>=(b||4)*S||n<0||n>=(i===4?16:8))return;
  const was=!tr.slots[k];
  change('steps',i,()=>{let p=tr.slots[k]||(tr.slots[k]={bars:b||1,notes:[]});
    if(s>=p.bars*S)p=tr.slots[k]={bars:up(Math.floor(s/S)+1),notes:p.notes.map(x=>x.slice())};   // a new object: the longer loop starts at a bar line
    const j=p.notes.findIndex(x=>x[0]===s&&x[1]===n);
    if(acc){if(j>=0)p.notes[j][2]=p.notes[j][2]?0:1;else p.notes.push([s,n,1]);}
    else if(j>=0)p.notes.splice(j,1);else p.notes.push([s,n,0]);
    p.notes.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);tr.seeds[k]=null;});
  if(was)arm(i,false);
}
function setT(label,i,key,v,fn){v=clamp(+v||0,0,1);const tr=T(i);if(tr[key]===v)return;change(label,i,()=>{tr[key]=v;fn&&fn(tr);});}

/* ---------- the API ---------- */
const E={
  init(){song=fix(Calmwell.load('loom',TH.newSong()));hist.clear();kin=false;gest=null;sd=stepDur();cur=0;prevV=null;
    R.forEach(r=>{r.o=0;r.q=r.no=r.pat=null;});drop();},
  begin(){applySound();return Promise.resolve(SN().init()).then(applySound);},
  get song(){return song;},
  get playing(){return playing;},
  play(){const ac=SN()&&SN().ac;if(playing||!ac)return;if(ac.state==='suspended')ac.resume();
    playing=true;sd=stepDur();aS=next=bS=bN=0;aT=ac.currentTime+.06;drop();R.forEach(r=>{r.o=0;r.q=r.no=r.pat=null;});tick();emit('transport',{playing});},
  stop(){if(!playing)return;frozen=E.clock();playing=false;vBase=null;R.forEach(r=>{r.q=r.no=null;});emit('transport',{playing});},
  clock(){const S=S_();if(!playing)return{t:frozen.t,bar:frozen.bar,step:frozen.step,spb:S,beat:Math.floor(frozen.step/4)};
    const t=heard(),a=Math.max(0,absAt(t)),rel=a-bS,b=Math.floor(rel/S),st=rel-b*S;
    frozen={t,bar:bN+b,step:st,a};return{t,bar:bN+b,step:st,spb:S,beat:Math.floor(st/4)};},
  heard,
  get focus(){return focus;},
  setFocus(i){i=clamp(i|0,0,4);if(i!==focus)drop();focus=i;},   // Keep remembers only what was played since the focus moved
  hit(i,n,ms=pnow(),accent=false){
    const s=SN(),ac=s.ac,when=ac?ac.currentTime+.002:heard(ms),o={accent:!!accent};
    if(i===2){setChord(n,when);
      let d=S_();const p=R[2].pat,tr=T(2);   // a live chord lasts until the playing pattern's next chord, else a bar
      if(playing&&p&&tr.on>=0&&tr.slots[tr.on]){const L=p.bars*S_(),pos=((absAt(when)-R[2].o)%L+L)%L;d=Math.min(gap(p,pos,L),2*S_());}
      o.dur=d*stepDur();}
    const v=pitch(i,n);
    if(ac){if(ac.state==='suspended')ac.resume();s.play(i,v,when,o);}
    const h=heard(ms);let st;
    if(playing)st=absAt(h);else{if(vBase==null){vBase=h;ep++;}st=(h-vBase)/stepDur();}
    const c=cap[i];if(c.ep!==ep){c.ep=ep;c.v=!playing;c.ev=[];}
    const S=S_(),O=c.v?0:bS,bar=x=>Math.floor((Math.round(x)-O)/S),b=bar(st);
    if(c.ev.length&&b-bar(c.ev[c.ev.length-1].s)>=2)c.ev=[];   // a whole bar of silence: a fresh take
    c.ev.push({s:st,n,a:accent?1:0});c.ev=c.ev.filter(e=>bar(e.s)>b-4);
    emit('note',{track:i,n,when,live:true,midi:i?v:undefined});
  },
  keep(i){
    const c=cap[i];if(!c.ev.length)return null;
    const tr=T(i),k=tr.sel,old=tr.slots[k],S=S_(),g=grid(i);let pat,po;
    if(g.fixed){   // the last N bars of the take, folded onto the slot's grid
      const bar=x=>Math.floor((Math.round(x)-g.O)/S),lb=bar(c.ev[c.ev.length-1].s);
      pat=TH.keep(old||{bars:g.N,notes:[]},c.ev.filter(e=>bar(e.s)>lb-g.N),S,g.O);po=g.O;}
    else{const ev=c.ev.map(e=>({...e,s:e.s-g.O}));pat=TH.keep(null,ev,S);po=g.O+TH.keepStart(ev,S);}
    if(c.v)po=playing?nextBar():0;     // played while stopped: the take starts on its first note
    if(!pat||!pat.notes.length)return null;
    change('keep',i,()=>{tr.slots[k]=pat;tr.seeds[k]=null;});c.ev=[];
    if(tr.on===k){if(!old&&playing)R[i].no=po;}else arm(i,true,po);
    const r={bars:pat.bars,count:pat.notes.length-(old?old.notes.length:0)};emit('kept',{track:i,...r});return r;
  },
  clear(i){const tr=T(i),k=tr.sel;if(!tr.slots[k]&&!tr.len[k])return;change('clear',i,()=>{tr.slots[k]=null;tr.seeds[k]=null;tr.len[k]=0;});},
  clearAll(){if(!song.tracks.some(t=>t.slots.some(p=>p)||t.len.some(n=>n)))return;
    change('clearAll',-1,()=>song.tracks.forEach(t=>{t.slots=[null,null,null,null];t.seeds=[null,null,null,null];t.len=[0,0,0,0];}));
    R.forEach(r=>{r.q=r.no=null;});drop();},
  forget(i){cap[i].ev=[];},
  /* what Keep holds for track i, on the slot's bars: N bars, the bar the hand is in (-1 stopped), the notes by bar and step */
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
    if(playing){if(k===tr.on){r.q=r.q===null?-1:null;r.no=null;}else if(tr.slots[k]){r.q=r.q===k?null:k;r.no=null;}}
    else{const on=k===tr.on?-1:tr.slots[k]?k:tr.on;if(on!==tr.on){tr.on=on;emit('launch',{track:i,slot:on,when:heard()});}}
    save();},
  state(i){const tr=T(i),r=R[i],p=tr.on>=0&&tr.slots[tr.on]?(playing&&r.pat)||tr.slots[tr.on]:null,L=p?p.bars*S_():0;let pos=-1;
    if(p){const a=playing?absAt(heard()):frozen.a;pos=(((a-r.o)%L)+L)%L;}
    return{sel:tr.sel,on:tr.on,queued:r.q,pos,len:L};},
  pattern(i,k){return T(i).slots[k]||null;},
  toggleStep(i,s,n){edit(i,s,n,false);},
  accentStep(i,s,n){edit(i,s,n,true);},
  grow(i,d=1){const tr=T(i),k=tr.sel,seed=(tr.seeds[k]??(1+Math.random()*99999|0))+(d|0);
    change('grow',i,()=>{tr.slots[k]=gen(i,seed);tr.seeds[k]=seed;});arm(i,false);},
  seed(i){const t=T(i);return t.seeds[t.sel];},
  setDensity(i,v){setT('density',i,'density',v,tr=>{if(tr.seeds[tr.sel]!=null)tr.slots[tr.sel]=gen(i,tr.seeds[tr.sel]);});},
  setKnob(i,v){setT('knob',i,'knob',v,tr=>SN().setKnob(i,tr.knob));},
  setLevel(i,v){setT('level',i,'level',v,tr=>SN().setLevel(i,tr.level));},
  setWander(i,v){setT('wander',i,'wander',v);},
  setSound(i,s){s=clamp(s|0,0,2);const tr=T(i);if(tr.sound===s)return;change('sound',i,()=>{tr.sound=s;SN().setSound&&SN().setSound(i,s);});},
  setRoom(v){v=clamp(+v||0,0,1);if(song.room===v)return;change('room',-1,()=>{song.room=v;SN().setRoom(v);});},
  setTempo(bpm){const v=snapBpm(bpm);if(v===song.bpm)return;change('tempo',-1,()=>song.bpm=v);retime();SN().setTempo(song.bpm,song.metre);emit('clock',{});},
  setMood(m){if(!MO.includes(m)||m===song.mood)return;change('mood',-1,()=>song.mood=m);SN().setRoot(rootMidi());emit('clock',{});},
  setMetre(m){m=m==6?6:4;if(m===song.metre)return;const S0=S_();change('metre',-1,()=>song=fix(TH.remetre(song,m)));
    drop();rebar(S0);SN().setTempo(song.bpm,song.metre);emit('clock',{});},
  gesture(label,track){if(gest)return()=>{};const g=gest={label,track,b:snap()};let done=false;
    return()=>{if(done||gest!==g)return;done=true;gest=null;   // an undo mid-drag drops the gesture
      if(snap()!==g.b){hist.push(g.b,label,track);kin=false;save();emit('change',{label,track});}};},
  kindle(prefs={},again=false){const was=song,S0=S_(),b=snap();
    const s=fix(TH.kindle(prefs,1+Math.random()*1e9|0));
    if(!(again&&kin))hist.push(b,'kindle',-1);kin=true;   // kindling again replaces the last kindle inside its undo step
    song=s;swapped(was,S0,true);save();emit('change',{label:'kindle',track:-1});emit('clock',{});},
  undo(){const h=hist.undo();if(!h)return null;kin=false;gest=null;const was=song,S0=S_();song=fix(JSON.parse(h.snapshot));
    if(h.label!=='kindle')song.tracks.forEach((t,i)=>{t.on=was.tracks[i].on;t.sel=was.tracks[i].sel;});
    swapped(was,S0,h.label==='kindle');save();
    const r={label:h.label,track:h.track};emit('undo',r);emit('clock',{});return r;},
  canUndo(){return hist.size>0;},
  chord(){return cur;},
  chordName(){return TH.chord(song.mood,cur).name;},
  labels(i,pad=cur){return TH.padLabels(i,song.mood,pad);},
  on(type,fn){(subs[type]||(subs[type]=[])).push(fn);return()=>{subs[type]=subs[type].filter(f=>f!==fn);};},
  _tick:tick
};
window.Loom.engine=E;
})();
