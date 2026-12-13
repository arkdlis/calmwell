globalThis.Loom=globalThis.Loom||{};
/* Loom theory: pure music logic (scales, chords, voicing, generators, Keep folding, undo history). No DOM, no audio; runs in Node too.
   Readings of the contract:
   - Pads follow scale degrees (pad i = degree i+1), so a mood change keeps the harmonic function; the diminished degree's pad holds the
     sus on V instead (Ember pad 3, Day pad 6, Dusk pad 5, Night pad 1). Pad 7 voices higher (G4 up to G5, mostly root position on G4) so it is heard as the tonic up an octave.
   - Bass and arp ladders: chord tones upward from the root, with a 9th always placed above the octave (no seconds rubbing in the low end, and
     ladder 0,1,2 is a triad for every 3rd-based chord). Bass roots sit in C2..B2 (G2 = 43): G1 roots are mud on small speakers; the ladder climbs
     from there. Arp roots sit at G4..F#5 as written.
   - Lead ladder: 16 scale notes from D4 (D4..E6; D4..D6 is only 15).
   - Key moves every pitch but the drums; names are spelt in the new key with \u266f/\u266d (spelling()).
   - padLabels(track, mood, pad=0): the optional pad names the chord for bass/arp note labels.
   - grow/padLabels accept a track id or index. Patterns from grow always start with bar-1 material at step 0 (a chord pattern always has a
     chord on step 0, so a fresh start never begins on the wrong chord).
   - kindle picks each track's sound by mood (SW weights); prefs.bpm and prefs.key (Rekindle) keep the old song's tempo, when it fits
     the pace, and its key.
   - kindle slot B keeps slot A's seed (same template/progression) at a higher density; densities per track follow the mood (MD: Night
     sparse, Day full) and the track's density field takes slot A's.
   - Chords hold at most one chord per beat (4 steps, in 6/4 too): oneChord(notes, pref) keeps the preferred note of each beat, else the
     last. The generator never writes two in a beat.
   - Arp rungs above G6 fold down an octave.
   - remetre keeps the seeds (they mark where the Grow dial stands); a pattern longer than 4 bars in the new metre keeps its first 4 bars.
   - keep(): a phrase starting in the last beat of a bar and running past the bar line is a pickup: the pattern starts at the next bar and the
     pickup folds to the end of the loop. Duplicates keep the louder accent. */
Loom.theory=(()=>{
const MOODS=['ember','day','dusk','night'],TRACKS=['drums','bass','chords','arp','lead'],spb=m=>m*4;
const rng=s=>{s=s>>>0||1;return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const mix=(a,b)=>(Math.imul(a^0x9E3779B9,2654435761)^Math.imul(b+1,40503))>>>0;
const SC={ember:[0,2,4,6,7,9,11],day:[0,2,4,5,7,9,11],dusk:[0,2,3,5,7,9,10],night:[0,2,3,5,7,8,10]};
const scale=mood=>SC[mood]||SC.ember;
/* pitch classes are semitones above G. Each chord has one colour, all inside the mode; root first. */
const CH={
  ember:[['Gmaj7',[0,4,7,11]],['Aadd9',[2,6,9,4]],['Bm7',[4,7,11,2]],['Dsus2',[7,9,2]],['Dmaj7',[7,11,2,6]],['Em7',[9,0,4,7]],['F#m7',[11,2,6,9]],['Gadd9',[0,4,7,2]]],
  day:[['Gadd9',[0,4,7,2]],['Am7',[2,5,9,0]],['Bm7',[4,7,11,2]],['Cmaj7',[5,9,0,4]],['Dadd9',[7,11,2,9]],['Em7',[9,0,4,7]],['Dsus4',[7,0,2]],['Gmaj7',[0,4,7,11]]],
  dusk:[['Gm7',[0,3,7,10]],['Am7',[2,5,9,0]],['Bbmaj7',[3,7,10,2]],['Cadd9',[5,9,0,7]],['Dm7',[7,10,2,5]],['D7sus4',[7,0,2,5]],['Fmaj7',[10,2,5,9]],['Gm(add9)',[0,3,7,2]]],
  night:[['Gm(add9)',[0,3,7,2]],['Dsus4',[7,0,2]],['Bbmaj7',[3,7,10,2]],['Cm7',[5,8,0,3]],['Dm7',[7,10,2,5]],['Ebmaj7',[8,0,3,7]],['Fadd9',[10,2,5,0]],['Gm7',[0,3,7,10]]]};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,pcOf=m=>((m-7)%12+12)%12;
const chord=(mood,pad)=>{const c=(CH[mood]||CH.ember)[clamp(pad|0,0,7)];return{name:c[0],root:c[1][0],tones:c[1].slice()};};
/* intervals above the root for an 8-rung ladder; a 9th goes above the octave */
const lad=tones=>{const r=tones[0],iv=[...new Set(tones.map(p=>{const i=(p-r+12)%12;return i&&i<3?i+12:i;}))],o=[];
  for(let k=0;k<3;k++)iv.forEach(i=>o.push(i+12*k));return o.sort((a,b)=>a-b).slice(0,8);};
/* key: semitones the whole song is moved by (-6..+5); 0 is G. Bass roots stay in C2..B2 whatever the key. */
const bassNote=(mood,pad,n,key=0)=>{const c=chord(mood,pad);return 36+((c.root+7+key)%12+12)%12+lad(c.tones)[clamp(n|0,0,7)];};
const arpNote=(mood,pad,n,key=0)=>{const c=chord(mood,pad),m=67+c.root+key+lad(c.tones)[clamp(n|0,0,7)];let x=m;while(x>91)x-=12;return x;}; // the top rungs fold down: past G6 the arp turns shrill
const leadNote=(mood,n,key=0)=>{const d=clamp(n|0,0,15)+4;return 55+key+scale(mood)[d%7]+12*Math.floor(d/7);};
/* close-position voicing nearest the previous chord, pulled gently to the middle of the range so a long chain doesn't drift to an edge */
function voice(mood,pad,prev){
  const t=chord(mood,pad).tones,hi7=pad==7,lo=hi7?67:55,hi=hi7?79:72,mid=hi7?71:63,w=hi7?1.2:.35;let best=null,bc=1e9;
  for(let b=lo;b<=hi;b++){if(!t.includes(pcOf(b)))continue;
    const v=t.map(p=>b+((p-pcOf(b))%12+12)%12).sort((x,y)=>x-y);if(v[v.length-1]>hi)continue;
    const mean=v.reduce((a,x)=>a+x,0)/v.length;let c=w*Math.abs(mean-mid);
    if(prev&&prev.length)c+=v.reduce((a,x)=>a+Math.min(...prev.map(p=>Math.abs(p-x))),0)+prev.reduce((a,p)=>a+Math.min(...v.map(x=>Math.abs(p-x))),0);
    if(c<bc){bc=c;best=v;}}
  return best;
}
/* ---- spelling. Every Loom note is in the song's scale, so each is named by its scale degree: the tonic takes the spelling (of two
   enharmonic ones) whose scale has fewer accidentals. inst: a transposing instrument's offset (Bb +2, Eb +9, F +7), names only. */
const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],PARENT={ember:7,day:0,dusk:10,night:3};   // the parent major's tonic above the mode's
const m12=x=>((x%12)+12)%12,acc6=x=>m12(x+6)-6;
const accStr=a=>a>0?'\u266f'.repeat(a):a<0?'\u266d'.repeat(-a):'';
const spCache=new Map();
function spelling(mood,key=0,inst=0){
  const t=m12(7+key+inst),id=mood+t;if(spCache.has(id))return spCache.get(id);
  const sc=scale(mood);let best=null,bc=1e9;
  for(let li=0;li<7;li++){if(Math.abs(acc6(t-NAT[li]))>1)continue;
    const notes=sc.map((iv,d)=>{const l=(li+d)%7,pc=m12(t+iv);return{pc,l,a:acc6(pc-NAT[l])};});
    const c=notes.reduce((s,x)=>s+Math.abs(x.a)*(Math.abs(x.a)>1?9:1),0);if(c<bc){bc=c;best=notes;}}
  const map=new Map(best.map(x=>[x.pc,x])),n=best.filter(x=>x.a).length,sharp=best.some(x=>x.a>0);
  const o={map,n,sign:n?(sharp?'\u266f':'\u266d'):'',tonic:LET[best[0].l]+accStr(best[0].a),sharp};spCache.set(id,o);return o;
}
const NS=['C','C\u266f','D','D\u266f','E','F','F\u266f','G','G\u266f','A','A\u266f','B'],NF=['C','D\u266d','D','E\u266d','E','F','G\u266d','G','A\u266d','A','B\u266d','B'];
function pcName(sp,pc){pc=m12(pc);const x=sp.map.get(pc);return x?LET[x.l]+accStr(x.a):(sp.sharp?NS:NF)[pc];}
/* a sounding midi note's name: in the key, for the instrument; with or without the octave */
function noteName(mood,m,key=0,inst=0,oct=true){const sp=spelling(mood,key,inst),w=m+inst,x=sp.map.get(m12(w)),a=x?x.a:0;
  return pcName(sp,w)+(oct?Math.floor((w-a)/12)-1:'');}
const nn=(mood,m,key=0)=>noteName(mood,m,key);
/* a chord's name in the key: its root re-spelt, the rest as written */
function chordName(mood,pad,key=0,inst=0){const c=(CH[mood]||CH.ember)[clamp(pad|0,0,7)],suf=c[0].replace(/^[A-G][#b]?/,'');
  return pcName(spelling(mood,key,inst),7+c[1][0]+key+inst)+suf;}
/* the key as words: tonic, mode, and how many sharps or flats it has for the instrument */
function keyInfo(mood,key=0,inst=0){const sp=spelling(mood,key,inst);return{tonic:sp.tonic,n:sp.n,sign:sp.sign};}
/* the key with no sharps or flats for the instrument, in -6..+5 */
function easyKey(mood,inst=0){const k=m12(-(7+inst+(PARENT[mood]??0)));return k>5?k-12:k;}
/* a chord's sounding pitch classes (0 = C), its root and the note to land on: the third, else the root */
function chordPcs(mood,pad,key=0){const c=chord(mood,pad),r=c.root,third=c.tones.find(p=>[3,4].includes(m12(p-r)));
  return{pcs:c.tones.map(p=>m12(p+7+key)),root:m12(r+7+key),land:m12((third??r)+7+key)};}
const DRUM=['Low','Tone','Slap','Low tom','High tom','Shaker','Rim','Bell'];
const tid=t=>typeof t=='number'?TRACKS[t]:t;
function padLabels(track,mood,pad=0,key=0){track=tid(track);
  if(track=='drums')return DRUM.slice();
  if(track=='chords')return CH[mood].map((c,i)=>chordName(mood,i,key));
  if(track=='lead')return[...Array(16)].map((_,n)=>nn(mood,leadNote(mood,n,key),key));
  const f=track=='bass'?bassNote:arpNote;return[...Array(8)].map((_,n)=>nn(mood,f(mood,pad,n,key),key));
}
/* the chord pad sounding at a step of a looping chord pattern (wraps to the last chord) */
function chordAt(ch,s,S){if(!ch||!ch.notes.length)return 0;const L=ch.bars*S;s=((s%L)+L)%L;let p=ch.notes[ch.notes.length-1][1];
  for(const x of ch.notes){if(x[0]<=s)p=x[1];else break;}return p;}
const put=(N,s,n,a)=>{const o=N.find(x=>x[0]==s&&x[1]==n);if(o)o[2]|=a?1:0;else N.push([s,n,a?1:0]);};
const fin=(bars,N,S)=>({bars,notes:N.filter(x=>x[0]>=0&&x[0]<bars*S).sort((a,b)=>a[0]-b[0]||a[1]-b[1])});
const pick=(r,a)=>a[r()*a.length|0];
const shuf=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]];}return a;};
const euclid=(k,n,rot)=>[...Array(n).keys()].filter(i=>(((i-rot+n)%n)*k)%n<k);
/* Every generator draws all of its random choices before looking at density, so the same seed at a higher density is a denser sibling
   of the same pattern (Kindle's slot B, and the density slider never reshuffles the idea). */

/* ---- drums: [step,pad,accent] per bar; v = two small variations (bar 1 / bar 2). Pads: 0 Low 1 Tone 2 Slap 3 Low tom 4 High tom 5 Shaker 6 Rim 7 Bell */
const DR={4:{
  back:{c:[[0,0,1],[4,2,1],[8,0,0],[12,2,1]],v:[[[10,0,0]],[[7,0,0],[14,1,0]]]},       // a soft backbeat
  tres:{c:[[0,0,1],[6,0,0],[12,2,1]],v:[[[14,1,0]],[[3,1,0],[9,1,0]]]},              // 3-3-2: boom, boom, slap
  half:{c:[[0,0,1],[8,2,1]],v:[[[11,0,0]],[[14,0,0],[6,1,0]]]},                      // half-time: room to breathe
  djembe:{c:[[0,0,1],[4,1,0],[6,1,0],[8,0,0],[12,1,1]],v:[[],[[14,2,0]]]}},          // Duets' home figure: boom, tak-taka, boom, tak
 6:{
  pulse:{c:[[0,0,1],[8,1,0],[12,2,1],[20,1,0]],v:[[[18,0,0]],[[22,0,0],[4,1,0]]]},   // two groups of three: boom on 1, slap on 4
  bells:{c:[[0,0,1],[0,7,1],[6,7,0],[8,1,0],[12,0,0],[12,7,1],[18,7,0],[20,2,0]],v:[[],[[16,1,0]]]}, // bell in twos against the three beats
  sway:{c:[[0,0,1],[6,1,0],[8,1,0],[12,0,0],[18,1,0],[20,1,0]],v:[[[22,2,0]],[[10,0,0]]]}}}; // a slow lopsided waltz
const SHK={4:[[[4,2],[8,0]],[[8,0],[6,0]],[[10,0],[12,1]]],6:[[[6,2],[12,0]],[[12,0],[9,0]],[[12,0],[16,1]]]}; // euclid [hits,rotation] low/mid/high
function gDrums(r,m,d){
  const S=spb(m),T=DR[m],key=pick(r,Object.keys(T)),tp=T[key],vi=r()*2|0,two=r()<.25+.5*d,us=r(),gp=r(),
    odd=shuf(r,[...Array(S).keys()].filter(s=>s%2||s%4==2)),N=[];
  for(let b=0;b<(two?2:1);b++){const o=b*S,core=new Set(tp.c.map(x=>x[0]));
    tp.c.forEach(x=>put(N,o+x[0],x[1],x[2]));
    if(d>=.35)tp.v[(vi+b)%2].forEach(x=>{put(N,o+x[0],x[1],x[2]);core.add(x[0]);});
    if(d>=.3){const[k,rot]=SHK[m][d<.5?0:d<.75?1:2][us<.5?0:1];euclid(k,S,rot).forEach(s=>put(N,o+s,5,0));}
    if(d>=.5){let g=Math.round((d-.4)*6);for(const s of odd){if(!g)break;if(core.has(s)||core.has(s+1)&&s%2)continue;put(N,o+s,(gp+s/S)%1<.6?1:2,0);g--;}}
    if(d>=.7){if(m==4)(b?[4,8]:two?[0,3,6]:[0,3,6,10,12]).forEach(s=>put(N,o+s,6,0)); // son clave on the rim
      else (key=='bells'?[4,16]:[0,6,12,18]).forEach(s=>put(N,o+s,key=='bells'?6:7,0));}
    if(d>=.6&&b)[[S-4,4],[S-3,4],[S-2,3]].forEach(x=>put(N,o+x[0],x[1],0)); // a small tom fill into the loop
  }
  return fin(two?2:1,N,S);
}
/* ---- chords: progressions by pad (pad = degree), most 4 bars; 2-chord vamps */
const PROG={
  ember:[[0,1],[0,1,5,3],[0,6,5,1],[0,2,5,1],[0,4,5,1],[0,5,1,7]],
  day:[[0,4,5,3],[0,5,3,6],[0,2,3,1],[3,7,4,5],[0,3],[0,1,3,6]],
  dusk:[[0,3],[0,6,2,3],[0,2,3,5],[0,1,2,1],[0,4,6,3],[7,3,0,6]],
  night:[[0,5],[0,5,2,6],[0,6,5,6],[0,3,5,4],[0,5,6,7],[0,3,0,1]]};
function gChords(r,m,d,mood){
  const S=spb(m),pr=pick(r,PROG[mood]||PROG.ember),u1=r(),u2=r(),u3=r(),
    per=pr.length==4?(u1<.3?S/2:S):(u1<.5?2*S:S),bars=pr.length*per/S,N=[];
  const push=m==4&&u2<d-.2&&per>=S,re=u3<d*1.2-.3;
  pr.forEach((p,i)=>{const s=i*per;put(N,i&&push?s-2:s,p,s%S==0);
    if(per==2*S&&d>=.35)put(N,s+S,p,0);                                     // long chords strike again each bar
    if(re&&per>=S)put(N,s+S/2-(push&&m==4?2:0),p,0);                        // in 6/4 that is beat 4
    if(m==4&&d>=.85&&per>=S)put(N,s+6,p,0);});                              // 3-3-2 stabs at the top
  return fin(bars,N,S);
}
/* ---- bass: the kick's rhythm, roots and fifths, a chord-tone approach into each change */
const ivIdx=(mood,pad,iv)=>{const l=lad(chord(mood,pad).tones),i=l.indexOf(iv);return i<0?0:i;};
function gBass(r,m,d,mood,dr,ch){
  const S=spb(m),bars=ch?ch.bars:dr?dr.bars:2,L=bars*S,P=s=>chordAt(ch,s,S);
  let K=dr?dr.notes.filter(x=>x[1]==0).map(x=>x[0]):[],dl=dr?dr.bars*S:S;if(!K.length){K=[0,S/2];dl=S;}
  const H=new Set();for(let o=0;o<L;o+=dl)K.forEach(k=>o+k<L&&H.add(o+k));
  const chg=[];for(let s=0;s<L;s++)if(s==0||P(s)!=P(s-1))chg.push(s);
  const U=[...Array(L)].map(r),A=[...Array(L)].map(r);
  [...H].forEach(s=>{if(d<.35&&s%(S/2)&&U[s]>d*2)H.delete(s);});              // sparse: keep the strong kicks
  for(let b=0;b<bars;b++){if(d>=.6)H.add(b*S+S/2);if(d>=.8)H.add(b*S+S/2+6);}
  chg.forEach(s=>H.add(s));
  const N=[],hs=[...H].sort((a,b)=>a-b);
  hs.forEach(s=>{const p=P(s),first=chg.includes(s)||s%S==0;   // changes and downbeats take the root
    const n=first?0:U[s]<.55?0:U[s]<.85||d<.5?ivIdx(mood,p,7):ivIdx(mood,p,12);put(N,s,n,s%S==0);});
  if(d>=.3)chg.forEach(c=>{const e=c||L;if(e<4||(ch&&P(e%L)==P(e-1)))return;const a=e-2;
    if(H.has(a)||H.has(a+1)||A[a]>.4+.6*d)return;
    const p=P(a),t=bassNote(mood,P(e%L),0);let bi=-1,bd=99;
    for(let i=1;i<6;i++){const dd=Math.abs(bassNote(mood,p,i)-t);if(dd&&dd<bd){bd=dd;bi=i;}}
    if(bi>0&&bd<=5)put(N,a,bi,0);});
  return fin(bars,N,S);
}
/* ---- arp: a cell of ladder rungs at a fixed rate; in 6/4 cells come in threes */
const CELL={4:[[[0,1,2,3],[0,1,2,3,4,5]],[[0,1,2,1],[0,1,2,3,4,3,2,1]],[[0,3,1,2],[0,5,1,4,2,3]]],
            6:[[[0,1,2],[0,1,2,3,4,5]],[[0,1,2,3,2,1],[0,2,4,5,4,2]],[[0,2,1],[0,5,1,4,2,3]]]};
function gArp(r,m,d){
  const S=spb(m),sh=r()*4|0,wide=r()<.4,fu=r(),tu=r(),g=m==6?3:4,rc=shuf(r,[...Array(wide?6:g).keys()]),U=[...Array(96)].map(r);
  const cell=sh<3?CELL[m][sh][wide?1:0]:rc;                                // random: each rung once, in a seeded order
  const rate=m==4?(fu<d*.7?1:2):(fu<.3+d*.6?2:4),two=tu<.3+.4*d,N=[];
  for(let p=0;p<(two?2:1)*S/rate;p++){const s=p*rate,b=s>=S?1:0,i=(s%S/rate)%cell.length;   // the cell restarts each bar
    if(i%g&&U[p]>.3+.8*d)continue;
    put(N,s,clamp(cell[i]+(b&&m==4?1:0),0,6),s%(S/2)==0);}
  return fin(two?2:1,N,S);
}
/* ---- lead: A A' B A over 4 bars. Strong beats sit on chord tones; answers stop at the half bar on a long chord tone (the root at the end). */
const LR={4:[[0,4,6,10],[0,6,8,12],[2,4,8,12],[0,2,4,8,11],[0,8,10,12],[0,3,6,12]],
          6:[[0,4,8,12,20],[0,6,12,16,20],[0,8,12,18],[0,4,6,12,16],[0,12,16,20],[0,2,4,12,20]]};
function gLead(r,m,d,mood,ch){
  const S=spb(m),T=LR[m],ia=r()*T.length|0,ib=(ia+1+(r()*(T.length-1)|0))%T.length,n0=3+(r()*4|0),
    D=[...Array(8)].map(()=>pick(r,[-2,-1,-1,1,1,2,-3,3])),Db=[...Array(8)].map(()=>pick(r,[-2,-1,1,1,2,-1])),
    lift=2+(r()*2|0),drop=r()*3|0,end=pick(r,[-1,-2,1]),bars=d<.3?2:4,N=[];
  const tones=s=>chord(mood,chordAt(ch,s,S)).tones,ct=(n,s,root)=>{const t=tones(s);
    n=clamp(n,1,14);for(const k of[0,-1,1,-2,2,-3,3,-4,4,-5,5,-6,6]){const x=n+k;if(x<0||x>15)continue;const pc=pcOf(leadNote(mood,x));if(root?pc==t[0]:t.includes(pc))return x;}return n;};
  const thin=t=>{t=t.slice();if(d<.35&&t.length>3)t.splice(1+drop%(t.length-1),1);
    if(d>.65)for(let i=t.length-1;i>0&&t.length<7;i--)if(t[i]-t[i-1]>=4)t.splice(i,0,t[i-1]+2);return t;};
  const line=(t,ds,start)=>{let n=start;return t.map((s,i)=>{if(i)n=clamp(n+ds[(i-1)%ds.length],1,13);return n;});};
  const bar=(b,t,ns,acc)=>t.forEach((s,i)=>{const at=b*S+s;put(N,at,s%(S/2)==0?ct(ns[i],at,0):ns[i],acc&&!i);});
  const ta=thin(T[ia]),tb=thin(T[ib]),pa=line(ta,D,n0);
  const answer=(b,root)=>{const t=ta.filter(s=>s<S/2);bar(b,t,pa,0);const at=b*S+S/2;put(N,at,ct(pa[t.length-1]+end,at,root),0);};
  bar(0,ta,pa,1);
  if(bars==2)answer(1,1);
  else{answer(1,0);bar(2,tb,line(tb,Db,clamp(pa[0]+lift,1,13)),1);answer(3,1);}
  return fin(bars,N,S);
}
function grow(track,seed,ctx={}){
  const t=tid(track),m=ctx.metre==6?6:4,mood=SC[ctx.mood]?ctx.mood:'ember',d=clamp(ctx.density??.5,0,1),
    r=rng(mix(seed|0,TRACKS.indexOf(t)*16+m+(t=='chords'?MOODS.indexOf(mood)*100:0)));
  if(t=='drums')return gDrums(r,m,d);
  if(t=='chords')return gChords(r,m,d,mood);
  if(t=='bass')return gBass(r,m,d,mood,ctx.drums||null,ctx.chords||null);
  if(t=='arp')return gArp(r,m,d);
  return gLead(r,m,d,mood,ctx.chords||null);
}
/* ---- songs */
const KNOB=[.5,.5,.5,.5,.5],LEVEL=[.8,.75,.8,.8,.8];   // .8 = unity: sound.js pre-mixes each track to sit right there
const track=(id,i)=>({id,sound:0,knob:KNOB[i],level:LEVEL[i],density:.5,sel:0,on:-1,slots:[null,null,null,null],seeds:[null,null,null,null],len:[0,0,0,0]});
const newSong=()=>({v:1,mood:'ember',metre:4,bpm:84,room:.35,echo:.5,tilt:.5,key:0,tracks:TRACKS.map(track)});
const PACE={slow:[60,76],walking:[80,96],flowing:[100,120]};
/* kindle densities per mood, per track (drums, bass, chords, arp, lead): [slot A, slot B]. Night leaves room; Day fills it. */
const MD={night:[[.3,.55],[.35,.55],[.35,.55],[.2,.4],[.2,.4]],
  dusk:[[.4,.65],[.45,.65],[.45,.65],[.35,.6],[.3,.55]],
  ember:[[.5,.75],[.5,.75],[.5,.75],[.45,.7],[.45,.7]],
  day:[[.6,.85],[.55,.8],[.55,.8],[.6,.85],[.55,.8]]};
/* kindle sounds per mood, per track: weights of the three sounds (sound.js SOUNDS order), the mood's two favourites heavy */
const SW={ember:[[6,1,3],[6,1,3],[5,4,1],[6,3,1],[6,1,3]],day:[[3,6,1],[3,6,1],[3,6,1],[3,6,1],[3,6,1]],
  dusk:[[3,1,6],[1,6,3],[1,6,3],[1,6,3],[3,1,6]],night:[[6,1,3],[3,1,6],[3,1,6],[3,1,6],[6,1,3]]};
const wpick=(r,w)=>{let x=r()*w.reduce((a,b)=>a+b,0);for(let k=0;k<w.length;k++){x-=w[k];if(x<0)return k;}return 0;};
const paceOf=bpm=>bpm<=76?'slow':bpm<=96?'walking':'flowing';
/* prefs: mood, metre, pace (each may be 'any'); bpm keeps an exact tempo if it fits the pace, key a transposition (Rekindle) */
function kindle(prefs={},seed=1){
  const r=rng(mix(seed|0,777)),any=v=>v==null||v=='any';
  const mood=any(prefs.mood)?pick(r,MOODS):prefs.mood,metre=any(prefs.metre)?pick(r,[4,6]):String(prefs.metre)[0]=='6'?6:4,
    pace=any(prefs.pace)?pick(r,Object.keys(PACE)):prefs.pace,[a,b]=PACE[pace]||PACE.walking,bpm=prefs.bpm>=a&&prefs.bpm<=b?prefs.bpm:a+4*(r()*((b-a)/4+1)|0);
  const sd=TRACKS.map(()=>1+(r()*99999|0)),song=newSong();Object.assign(song,{mood,metre,bpm});
  const md=MD[mood],make=k=>{const c=i=>({mood,metre,density:md[i][k]}),drums=grow('drums',sd[0],c(0)),chords=grow('chords',sd[2],c(2));
    return[drums,grow('bass',sd[1],{...c(1),drums,chords}),chords,grow('arp',sd[3],{...c(3),chords}),grow('lead',sd[4],{...c(4),chords})];};
  const A=make(0),B=make(1);
  const rs=rng(mix(seed|0,778));song.tracks.forEach((t,i)=>t.sound=wpick(rs,SW[mood][i]));
  if(Number.isInteger(prefs.key))song.key=Math.max(-6,Math.min(5,prefs.key));
  song.tracks.forEach((t,i)=>{t.slots[0]=A[i];t.slots[1]=B[i];t.seeds[0]=t.seeds[1]=sd[i];t.density=md[i][0];t.on=0;t.sel=0;});
  return song;
}
const up=n=>n<=1?1:n<=2?2:4;
function remetre(song,metre){
  const s=JSON.parse(JSON.stringify(song)),S0=spb(s.metre),S=spb(metre);s.metre=metre;
  s.tracks.forEach(t=>t.len=[0,0,0,0]);
  s.tracks.forEach(t=>t.slots=t.slots.map(p=>{if(!p)return p;const bars=up(Math.ceil(p.bars*S0/S));
    return{bars,notes:p.notes.filter(x=>x[0]<bars*S)};}));
  return s;
}
/* Keep: what was played (the engine already trimmed it to one take), snapped to 16ths, into a new pattern (length snapped to 1, 2
   or 4 bars) or folded into the given one from origin. keepStart: the bar line a new pattern starts at. */
function keepStart(ev,S){const s=ev.map(e=>Math.round(e.s)).sort((a,b)=>a-b),f=s[0],l=s[s.length-1];let o=Math.floor(f/S)*S;
  if(f-o>=S*3/4&&l>=o+S)o+=S;                                              // a pickup: start at the bar line, the pickup closes the loop
  if(l-o>=4*S)o=Math.floor(l/S)*S-3*S;                                     // longer than 4 bars: keep the last 4
  return o;}
function keep(pat,ev,S,origin=0){
  if(!ev||!ev.length)return pat||null;
  const ph=ev.slice().sort((a,b)=>a.s-b.s).map(e=>({s:Math.round(e.s),n:e.n,a:e.a?1:0}));
  let L,o,N=pat?pat.notes.map(x=>x.slice()):[];
  if(pat){L=pat.bars*S;o=origin;}
  else{o=keepStart(ph,S);L=up(Math.floor((ph[ph.length-1].s-o)/S)+1)*S;}
  ph.forEach(e=>{if(!pat&&e.s<o-S/4)return;put(N,(((e.s-o)%L)+L)%L,e.n,e.a);});
  return fin(L/S,N,S);
}
/* chords: one per beat. pref(x) marks notes that win their beat (just played or placed); otherwise the later one wins. */
function oneChord(notes,pref){const w=new Map();
  for(const x of notes){const b=x[0]>>2,o=w.get(b),px=pref?!!pref(x):false,po=o&&pref?!!pref(o):false;if(!o||px||!po)w.set(b,x);}
  return notes.filter(x=>w.get(x[0]>>2)===x);}
class History{constructor(limit=100){this.limit=limit;this.a=[];}
  push(snapshot,label,track){this.a.push({snapshot,label,track});if(this.a.length>this.limit)this.a.shift();}
  undo(){return this.a.pop()||null;} clear(){this.a=[];} get size(){return this.a.length;}}
return{MOODS,TRACKS,spb,rng,scale,chord,voice,bassNote,arpNote,leadNote,padLabels,grow,kindle,newSong,remetre,keep,keepStart,History,chordAt,oneChord,MD,paceOf,
  noteName,chordName,keyInfo,easyKey,chordPcs,PARENT};
})();
