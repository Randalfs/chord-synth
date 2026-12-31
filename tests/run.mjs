// runs the tests, a few at a time, each in its own hidden browser (it never touches your own Chrome).
//   node tests/run.mjs               quick: before every commit
//   node tests/run.mjs all           everything: before anything goes live
//   node tests/run.mjs hum layout    only these, in full
// full reports and pictures land in tests/out
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {spawn} from 'node:child_process'; import {serve,OUT} from './lib/server.mjs'; import {clips} from './lib/clips.mjs';
const ALL={ rules:[[]], songs:[[]], bands:[['sounds'],['songs'],['keep']],
  layout:[['clicks'],['buttons,phone,empty'],['widths,light,plain']],
  hum:[['A,B,C,D'],['E,F,G,H'],['I,J,K,L'],['M,N'],['O,P,Q']],
  guide:[['words,look'],['steps'],['offline']],
  vocals:[['pc','basics,sounds,rounds'],['pc','soft,extras,takes'],['phone','soft,takes'],['pc','exports,genres,changes'],['pc','files,file2,mic,leak'],['pc','more,rap,voicefile,empty,keys'],['phone','basics,sounds,mic']],
  singfirst:[['pc','flow,time'],['pc','change,keepit,back,wrong,talk'],['phone','flow,keepit']],
  switches:[['pc','flow,own'],['pc','lock,drop'],['pc','look,long'],['phone','flow,look']],
  voice:[[]],
  exports:[['wav,ring,song'],['video,mp4']],
  singers:[['pc','ava1,ava2,ava3,cole,max1,max2'],['pc','ruby1,ruby2,ruby3,zane1,zane3,zoe1']],
  devices:[['iphone,oldiphone,narrow'],['nothread,deadthread,nostore,noworklet']],
  leave:[['iphone'],['android,pc']],
  indie:[['songs,full'],['sing','pc'],['sing','390,320']],
  arrange:[['plans,sound'],['sung']],
  techno:[['songs,sounds'],['switches,full,clear'],['sing']],
  timing:[[]] };
const QUICK={ rules:[[]], songs:[[]], bands:[['songs'],['keep']], layout:[['clicks'],['buttons,phone']], hum:[['B,F'],['M,P']], guide:[['words']], voice:[[]], switches:[['pc','flow'],['pc','lock,long']], singfirst:[['pc','flow,keepit']], vocals:[['pc','basics,files']], devices:[['oldiphone']], leave:[['iphone']], arrange:[['plans']], techno:[['songs,clear']], indie:[['songs'],['sing','390']] };
const ask=process.argv.slice(2), what=!ask.length?QUICK:ask[0]==='all'?ALL:Object.fromEntries(ask.map(n=>{ if(!ALL[n]){ console.log('no test called '+n+'. There are: '+Object.keys(ALL).join(', ')); process.exit(1); } return [n,ALL[n]]; }));
const busy=os.loadavg()[0]/os.cpus().length, JOBS=+process.env.JOBS||(busy>4?2:3), t0=Date.now(), secs=t=>Math.round((Date.now()-t)/1000)+' s'; fs.mkdirSync(OUT,{recursive:true}); clips(); const web=await serve();
if(busy>2) console.log('this computer is busy with other things ('+busy.toFixed(0)+' times its size), so this takes longer than usual');
const one=([n,a],again)=>new Promise(ok=>{ const t=Date.now(), label=n+(a.length?' ('+a.join(' ')+')':''), log=path.join(OUT,(n+' '+a.join(' ')).trim().replace(/[^a-z0-9]+/gi,'-')+(again?'-second-try':'')+'.log'); let s=''; const c=spawn(process.execPath,[path.join(import.meta.dirname,n+'.mjs'),...a],{env:{...process.env,BASE:web.url}}); const stop=setTimeout(()=>c.kill('SIGTERM'),15*60000); for(const o of [c.stdout,c.stderr]) o.on('data',d=>s+=d);
  c.on('close',code=>{ clearTimeout(stop); fs.writeFileSync(log,s); const skip=/^skipped:.*/m.exec(s), good=(s.match(/^ +ok /gm)||[]).length, bad=s.split('\n').filter(l=>/^ +FAIL /.test(l)); ok({n,a,label,log,code,skip,good,bad,took:secs(t),tail:'crashed: '+((s.match(/^\S*Error: .*/m)||s.trim().split('\n').slice(-1))[0]||'no message')}); }); });
const say=(r,again)=>{ console.log(r.skip?`  --   ${r.label}  ${r.skip[0]}`:r.code===0?`  ok   ${r.label}  ${r.good} checks, ${r.took}${again?', on the second try':''}`:`  FAIL ${r.label}  ${r.took}\n${(r.bad.length?r.bad:[r.tail]).map(l=>'       '+l.trim().slice(0,400)).join('\n')}\n       full report: ${path.relative(process.cwd(),r.log)}`); };
const list=Object.entries(what).flatMap(([n,p])=>p.map(a=>[n,a])), side=list.filter(x=>x[0]!=='timing'), alone=list.filter(x=>x[0]==='timing'), done=[], redo=[]; const run=async q=>{ while(q.length){ const r=await one(q.shift()); say(r); (r.code===0?done:redo).push(r); } };
await Promise.all(Array.from({length:JOBS},()=>run(side))); await run(alone);   // timing is measured with nothing else running
const bad=[]; if(redo.length) console.log('trying '+redo.length+' again, one at a time, in case the computer was just too busy'); for(const r of redo){ const x=await one([r.n,r.a],true); say(x,true); (x.code===0?done:bad).push(x); }
web.close(); const n=done.reduce((s,r)=>s+r.good,0), sk=done.filter(r=>r.skip).length; console.log(bad.length?`\n${bad.length} of ${list.length} parts FAILED (${secs(t0)})`:`\nall good: ${n} checks in ${secs(t0)}${sk?', '+sk+' part(s) skipped':''}`); process.exit(bad.length?1:0);
