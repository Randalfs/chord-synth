// A pretend hummer: builds a voice from a glottal source + mouth shape, then adds everything real people do wrong.
const mulberry=a=>()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
const TUNES={ // [semitones from the home note, beats]
  twinkle:[[0,1],[0,1],[7,1],[7,1],[9,1],[9,1],[7,2],[5,1],[5,1],[4,1],[4,1],[2,1],[2,1],[0,2]],
  ode:[[4,1],[4,1],[5,1],[7,1],[7,1],[5,1],[4,1],[2,1],[0,1],[0,1],[2,1],[4,1],[4,1.5],[2,.5],[2,2]],
  mary:[[4,1],[2,1],[0,1],[2,1],[4,1],[4,1],[4,2],[2,1],[2,1],[2,2],[4,1],[7,1],[7,2]],
  birthday:[[-5,.75],[-5,.25],[-3,1],[-5,1],[0,1],[-1,2],[-5,.75],[-5,.25],[-3,1],[-5,1],[2,1],[0,2]],
  jingle:[[4,1],[4,1],[4,2],[4,1],[4,1],[4,2],[4,1],[7,1],[0,1.5],[2,.5],[4,4]],
  jacques:[[0,1],[2,1],[4,1],[0,1],[0,1],[2,1],[4,1],[0,1],[4,1],[5,1],[7,2],[4,1],[5,1],[7,2]],
  amazing:[[-5,1],[0,2],[4,.5],[0,.5],[4,2],[2,1],[0,2],[-3,1],[-5,2]],
  green:[[0,1],[3,2],[5,1],[7,1.5],[9,.5],[7,1],[5,2],[2,1],[-2,1.5],[0,.5],[2,1],[3,2],[0,1],[0,1.5],[-1,.5],[0,1],[2,2]],
  elise:[[7,.5],[6,.5],[7,.5],[6,.5],[7,.5],[2,.5],[5,.5],[3,.5],[0,1.5],[-9,.5],[-5,.5],[0,.5],[2,1.5]],
  row:[[0,1.5],[0,1.5],[0,1],[2,.5],[4,1.5],[4,1],[2,.5],[4,1],[5,.5],[7,3]],
  saints:[[0,1],[4,1],[5,1],[7,4],[0,1],[4,1],[5,1],[7,4],[0,1],[4,1],[5,1],[7,2],[4,2],[0,2],[4,2],[2,3]],
  susanna:[[0,.5],[2,.5],[4,1],[7,1],[7,1.5],[9,.5],[7,1],[4,1],[0,1.5],[2,.5],[4,1],[4,1],[2,1],[0,1],[2,3]],
  minor_riff:[[0,.5],[0,.5],[3,.5],[5,.5],[7,1],[5,.5],[3,.5],[2,1],[0,1],[-2,1],[0,2]],
  pop_hook:[[7,.5],[7,.5],[7,.5],[5,.5],[4,1],[0,1],[9,.5],[9,.5],[9,.5],[7,.5],[7,2],[5,.5],[5,.5],[4,.5],[4,.5],[2,1],[0,1]],
  synco:[[0,.75],[3,.75],[7,.5],[5,.75],[3,.75],[0,.5],[-2,.75],[0,.75],[3,.5],[0,2]],
  silent:[[7,1.5],[9,.5],[7,1],[4,3],[7,1.5],[9,.5],[7,1],[4,3],[14,2],[14,1],[11,3],[12,2],[12,1],[7,3]],
  scale:[[0,1],[2,1],[4,1],[5,1],[7,1],[9,1],[11,1],[12,1],[11,1],[9,1],[7,1],[5,1],[4,1],[2,1],[0,2]],
  same:[[0,1],[0,1],[0,1],[0,1],[0,.5],[0,.5],[0,1],[0,2]],
  wide:[[-5,1],[7,1],[12,2],[9,1],[4,1],[0,2],[-5,1],[12,1],[7,2]],
};
const VOW={oo:[[310,60],[850,90],[2300,140],[3300,220]],ah:[[720,90],[1150,110],[2550,160],[3500,250]],mm:[[260,60],[1050,320],[2250,420],[3300,500]],ee:[[300,60],[2250,120],[2950,160],[3600,250]]};
function gain(f,V,tilt){ let g=1; V.forEach(([F,B])=>{ g*=F*F/Math.sqrt((F*F-f*f)**2+(B*f)**2); }); return g*Math.pow(f/100+1,-tilt); }
function hum(o){ const R=mulberry(o.seed|0), G=()=>{ let u=0; while(!u) u=R(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R()); }, U=(a,b)=>a+(b-a)*R();
  const sr=o.sr||24000, tune=TUNES[o.tune]||o.notes, spb=60/o.tempo, art=o.art||'doo', home=o.home, N=[]; let beat=0, t=o.lead==null?.6:o.lead; const tdr=o.tdrift||0, tot=tune.reduce((s,x)=>s+x[1],0);
  tune.forEach(([s,b],i)=>{ const loc=spb*(1+tdr*Math.sin(beat/tot*Math.PI*1.3)), jit=G()*(o.jit==null?.018:o.jit), on=t+jit, frac=U(o.leg==null?.8:o.leg,.97), br=b>=2&&i<tune.length-1&&R()<.6?U(.15,.4):0;
    N.push({on,off:on+Math.max(.09,(b*loc-br)*frac),s:home+s,beat,b,err:G()*(o.err==null?.18:o.err),lv:Math.pow(10,G()*2/20)}); beat+=b; t+=b*loc; });
  N.forEach((n,i)=>{ if(i<N.length-1) n.off=Math.min(n.off,N[i+1].on-.005); }); const len=Math.ceil((N[N.length-1].off+.9)*sr), x=new Float32Array(len), det=o.det||0, dr=o.drift||0, tEnd=N[N.length-1].off;
  // control curves every 2.5 ms
  const st=Math.round(sr*.0025), C=Math.ceil(len/st)+2, f0=new Float64Array(C), amp=new Float64Array(C), clo=new Float64Array(C), brn=new Float64Array(C); let wan=0;
  const cons={doo:[.06,.09,1],da:[.055,.1,1],na:[.075,.42,.85],la:[.06,.6,.5],mm:[.09,.3,.2],oo:[.08,.33,.25],hm:[.06,.02,.6]}[art]||[.06,.1,1];
  N.forEach((n,i)=>{ n.tgt=n.s+det+dr*(n.on/tEnd)+n.err; n.sc=R()<(o.scoop==null?.35:o.scoop)?-U(.6,2.6):G()*.25; n.st=U(.025,.06); n.vd=(o.vib||0)*U(.6,1.2); n.vr=U(4.9,6.1); n.vp=U(0,6.28); n.sag=G()*.12; });
  for(let c=0;c<C;c++){ const tt=c*st/sr; let i=0; while(i<N.length-1&&N[i+1].on<=tt) i++; const n=N[i], d=tt-n.on, pr=N[i-1]; wan=wan*.985+G()*.17*.025*(o.wob==null?1:o.wob)*4; let f=n.tgt; if(tt<n.on&&i===0) f=n.tgt+n.sc;
    if(d>=0){ const gl=pr&&n.on-pr.off<.05; f+=gl?(pr.tgt-n.tgt)*Math.exp(-d/(n.st*.7)):n.sc*Math.exp(-d/n.st); if(d>.22) f+=n.vd*Math.min(1,(d-.22)/.25)*Math.sin(6.283*n.vr*(d-.22)); f+=n.sag*Math.min(1,d); }
    f0[c]=440*Math.pow(2,(f+wan-69)/12);
    const e=n.off-tt, at=art==='hm'?.05:.03; let a=0; if(d>=0&&e>0){ a=n.lv*Math.min(1,(d+.004)/at)*Math.min(1,(e+.004)/.05)*(.75+.25*Math.exp(-d/.4)); }
    // consonant or re-start in front of the note
    let k=0; if(pr&&N[i].on-pr.off<.06){ const w=cons[0]*n.lv, same=Math.abs(pr.s-n.s)<.5, need=art==='oo'||art==='mm'?same:true; if(need){ const u=(tt-(n.on-cons[0]*.2))/cons[0]; if(u>-.6&&u<.8){ const z=Math.max(0,1-Math.abs(u-.1)/.7); k=z; } } }
    if(i<N.length-1&&N[i+1].on-n.off<.06){ const m=N[i+1], same=Math.abs(m.s-n.s)<.5, need=art==='oo'||art==='mm'?same:true; if(e<.05) a=Math.max(a,n.lv*.75); if(need){ const u=(tt-(m.on-cons[0]*.2))/cons[0]; if(u>-.6) k=Math.max(k,Math.max(0,1-Math.abs(u-.1)/.7)); } }
    if(pr&&d<.03&&n.on-pr.off<.06) a=Math.max(a,n.lv*.75); clo[c]=k; amp[c]=a*(1-k*(1-cons[1])); brn[c]=a*(o.breath==null?.02:o.breath)+(art==='hm'&&d>-.06&&d<.02?.12:0); }
  if(art==='whistle'){ let ph=0; for(let i=0;i<len;i++){ const c=i/st|0, z=i/st-c, f=f0[c]+(f0[c+1]-f0[c])*z, a=amp[c]+(amp[c+1]-amp[c])*z; ph+=6.28318530718*f/sr; x[i]=a*(Math.sin(ph)+.03*Math.sin(2*ph))+a*.03*G(); } }
  else { const V=VOW[{doo:'oo',da:'ah',na:'ah',la:'ah',mm:'mm',oo:'oo',hm:'mm'}[art]], M=VOW.mm, tilt=o.tilt||1.5, HN=48, ph=new Float64Array(HN), A0=new Float64Array(HN), A1=new Float64Array(HN); let base=0; for(let h=0;h<HN;h++) ph[h]=U(0,6.28);
    const ga=(c,A)=>{ let e=0; for(let h=0;h<HN;h++){ const f=(h+1)*f0[c]; if(f>Math.min(sr*.45,5200)){ A[h]=0; continue; } const gv=gain(f,V,tilt), gm=gain(f,M,tilt+.6); A[h]=gv*(1-clo[c]*cons[2])+gm*clo[c]*cons[2]; } for(let h=0;h<HN;h++) e+=A[h]*A[h]/2; if(!base) base=1/Math.sqrt(e||1); for(let h=0;h<HN;h++) A[h]*=base*amp[c]*.5; };
    ga(0,A0); let sh=1; for(let c=0;c<C-1;c++){ ga(c+1,A1); sh=.9*sh+.1*(1+G()*.12); for(let k=0;k<st;k++){ const i=c*st+k; if(i>=len) break; const z=k/st, f=(f0[c]+(f0[c+1]-f0[c])*z)*(1+(o.jitter||.004)*G()*.6); let s=0; for(let h=0;h<HN;h++){ if(!A0[h]&&!A1[h]) continue; ph[h]+=6.28318530718*f*(h+1)/sr; if(ph[h]>6.28318530718) ph[h]-=6.28318530718*Math.floor(ph[h]/6.28318530718); s+=(A0[h]+(A1[h]-A0[h])*z)*Math.sin(ph[h]); } x[i]=s*sh; } A0.set(A1); }
    let l=0,l2=0; for(let i=0;i<len;i++){ const c=i/st|0; const w=G(); l=l*.55+w*.45; l2=l2*.9+l*.1; x[i]+=(l-l2)*brn[c]; } }
  // breaths between phrases
  for(let i=0;i<N.length-1;i++){ const g=N[i+1].on-N[i].off; if(g>.18){ const a=Math.round((N[i].off+.04)*sr), b=Math.round((N[i+1].on-.04)*sr); let l=0; for(let j=a;j<b;j++){ l=l*.4+G()*.6; x[j]+=l*.02*Math.sin(Math.PI*(j-a)/(b-a)); } } }
  let y=x; if(o.room){ const L=Math.round(.35*sr), ir=new Float32Array(L), wet=o.room; for(let i=0;i<L;i++) ir[i]=G()*Math.exp(-i/(.09*sr))*wet/Math.sqrt(.045*sr); y=Float32Array.from(x); const tap=[]; for(let i=0;i<220;i++) tap.push([Math.floor(R()*L),0]); tap.forEach(q=>{ q[1]=ir[q[0]]*Math.sqrt(L/220); }); tap.forEach(([d,g])=>{ for(let i=d;i<len;i++) y[i]+=x[i-d]*g; }); }
  // room noise + mains hum, then the microphone's own gain
  const vr=Math.sqrt(x.reduce((s,v)=>s+v*v,0)/len), nl=vr*Math.pow(10,-(o.snr==null?30:o.snr)/20); let pk=0, b0=0,b1=0,b2=0; for(let i=0;i<len;i++){ const w=G(); b0=.997*b0+.0555*w; b1=.985*b1+.075*w; b2=.95*b2+.154*w; y[i]+=(b0+b1+b2+w*.18)*.33*nl+(o.mains||0)*vr*(Math.sin(6.283*50*i/sr)+.5*Math.sin(6.283*150*i/sr)); pk=Math.max(pk,Math.abs(y[i])); }
  const gn=(o.level||.2)/pk; for(let i=0;i<len;i++) y[i]*=gn; if(o.clip) for(let i=0;i<len;i++) y[i]=Math.max(-o.clip*o.level,Math.min(o.clip*o.level,y[i]));
  return {x:y,sr,notes:N,tempo:o.tempo,beats:tot}; }
function score(truth,res,tune,rh,tol=.1){   // how much of the tune came back?
  const T=truth.notes, D=res.notes, used=new Set(), pair=[]; T.forEach((t,i)=>{ let b=-1,bd=tol; D.forEach((d,j)=>{ if(used.has(j)) return; const e=Math.abs(d.a-t.on); if(e<bd){ bd=e; b=j; } }); if(b>=0){ used.add(b); pair.push([i,b]); } });
  const df={}; pair.forEach(([i,j])=>{ const d=tune.s[j]-T[i].s; df[d]=(df[d]||0)+1; }); const sh=+Object.keys(df).sort((a,b)=>df[b]-df[a])[0]||0; const okp=pair.filter(([i,j])=>tune.s[j]-T[i].s===sh);
  let bestR=0, bestK=1; for(const k of [.5,1,2,1.5,.75,2/3,4/3,3]){ const m={}; okp.forEach(([i,j])=>{ const d=Math.round((rh.g[j]*k-T[i].beat*4)*2)/2; m[d]=(m[d]||0)+1; }); const v=Math.max(0,...Object.values(m)); if(v>bestR+(k===1?0:.5)){ bestR=v; bestK=k; } }
  return {n:T.length,d:D.length,found:pair.length,pitch:okp.length,rhythm:bestR,k:bestK,shift:sh,extra:D.length-pair.length}; }
module.exports={hum,score,TUNES,mulberry};
