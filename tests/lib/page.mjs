// drives the real page in a hidden browser with a pretend microphone
import {spawn} from 'node:child_process'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import {base} from './server.mjs';
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function openPage(url,{w=1440,h=900,mobile=false,scale=1,pre='',ua='',view='pc'}={}){
  url=new URL(url,await base()).href; const dir=fs.mkdtempSync(path.join(os.tmpdir(),'chordsynth-test-'));   // its own empty browser, on its own port
  const ch=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--mute-audio','--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required','about:blank'],{stdio:'ignore'});
  let tab; for(let i=0;i<320&&!tab;i++){ try{ const port=fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]; tab=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page'); }catch(e){} await sleep(250); } if(!tab) throw new Error('Chrome did not start');
  process.on('exit',()=>{ try{ ch.kill('SIGKILL'); fs.rmSync(dir,{recursive:true,force:true}); }catch(e){} }); for(const s of ['SIGTERM','SIGINT','SIGHUP']) process.on(s,()=>process.exit(1)); const ws=new WebSocket(tab.webSocketDebuggerUrl); await new Promise(r=>ws.onopen=r); let id=0; const P={}, errs=[];
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(P[d.id]){ P[d.id](d); delete P[d.id]; } if(d.method==='Debugger.paused') P.stack=d.params.callFrames.map(f=>f.functionName+':'+f.location.lineNumber+':'+f.location.columnNumber); if(/Crashed|detached/.test(d.method||'')) console.log('!! '+d.method+' '+JSON.stringify(d.params||{})); if(d.method==='Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text); if(d.method==='Runtime.consoleAPICalled'&&d.params.type==='error') errs.push('console: '+d.params.args.map(a=>a.description||a.value).join(' ')); };
  const call=(method,params={})=>new Promise(r=>{ const i=++id; P[i]=r; ws.send(JSON.stringify({id:i,method,params})); });
  await call('Inspector.enable'); await call('Runtime.enable'); await call('Page.enable'); await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:scale,mobile});
  if(ua) await call('Emulation.setUserAgentOverride',{userAgent:ua,platform:'iPhone'}); if(mobile) await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:MIC.replace("'chordsynth.view','pc'",`'chordsynth.view','${view}'`)+pre}); await call('Page.navigate',{url}); await sleep(2500);
  const ev=async e=>{ const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,userGesture:true}); if(!r.result) throw new Error('the page is gone: '+JSON.stringify(r.error)); if(r.result.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description||'eval'); return r.result.result.value; };
  const until=async(e,ms=30000)=>{ const t=Date.now(); while(Date.now()-t<ms){ if(await ev(e)) return true; await sleep(100); } return false; };
  const shot=async f=>{ const r=await call('Page.captureScreenshot',{format:'png'}); fs.writeFileSync(f,Buffer.from(r.result.data,'base64')); };
  for(let i=0;i<80;i++){ try{ if(await ev(`document.readyState==='complete'&&(typeof stopAll==='function'&&typeof HUM==='object'||!document.getElementById('bAuto'))||location.hostname!=='127.0.0.1'`)) break; }catch(e){} await sleep(250); }
  return {ws,ev,until,shot,call,errs,P,close:async()=>{ ch.kill('SIGKILL'); await sleep(700); try{ fs.rmSync(dir,{recursive:true,force:true}); }catch(e){} }}; }
const MIC=`
window.__mic={deny:false,silent:false,leak:0,delay:.12,label:'Test mic'};
Object.defineProperty(navigator,'mediaDevices',{value:{enumerateDevices:async()=>[{kind:'audioinput',deviceId:'a',label:'Test mic'}],getUserMedia:async c=>{ const M=window.__mic; M.asked=(M.asked||0)+1; M.want=c; if(M.deny) throw Object.assign(new Error('no'),{name:'NotAllowedError'}); await new Promise(r=>setTimeout(r,60));
  const d=ctx.createMediaStreamDestination(); M.d=d; if(!M.silent){ const n=ctx.createBufferSource(), b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate), x=b.getChannelData(0); for(let i=0;i<x.length;i++) x[i]=(Math.random()*2-1)*(M.noise||.0004); n.buffer=b; n.loop=true; n.connect(d); n.start(); }
  if(M.leak&&window._outNode){ const dl=ctx.createDelay(1), g=ctx.createGain(), hp=ctx.createBiquadFilter(), lp=ctx.createBiquadFilter(), e=ctx.createDelay(1), eg=ctx.createGain(); hp.type='highpass'; hp.frequency.value=160; lp.type='lowpass'; lp.frequency.value=6500; dl.delayTime.value=M.delay; g.gain.value=M.leak; e.delayTime.value=.011; eg.gain.value=.35; _outNode.connect(dl); dl.connect(hp); hp.connect(lp); lp.connect(g); g.connect(d); lp.connect(e); e.connect(eg); eg.connect(g); }
  return d.stream; }},configurable:true});
window.__sing=async(name,gain,when)=>{ const a=await (await fetch('/tests/clips/'+name+'.wav')).arrayBuffer(), b=await ctx.decodeAudioData(a), s=ctx.createBufferSource(), g=ctx.createGain(); s.buffer=b; g.gain.value=gain; s.connect(g); g.connect(__mic.d); const t=when||ctx.currentTime+.05; s.start(t); __mic.src=s; return b.duration; };
try{ localStorage.setItem('chordsynth.view','pc'); }catch(e){}
`;
