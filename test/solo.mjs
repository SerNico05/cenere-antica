import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import {pathToFileURL,fileURLToPath} from 'node:url';
const exe=['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(fs.existsSync);
const html=fileURLToPath(new URL('../cenere-antica.html',import.meta.url)),tmp=fs.mkdtempSync(os.tmpdir()+'/cenere-').replaceAll('\\','/'),wait=process.argv[2]||'2',url=pathToFileURL(html).href,W=ms=>new Promise(r=>setTimeout(r,ms)),procs=[];
async function open(name,port){const p=spawn(exe,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+tmp+'/prof_'+name+Date.now(),'--window-size=1280,720','--no-first-run',url],{stdio:'ignore'});procs.push(p);let t;for(let i=0;i<50&&!t;i++){await W(400);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page'&&x.url.startsWith('file'))}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={},exc=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id](d.result||d.error);else if(d.method=='Runtime.exceptionThrown')exc.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method=='Runtime.consoleAPICalled')exc.push('console: '+d.params.args.map(a=>a.description||a.value).join(' '))};
 const c=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 const ev=async e=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${e}})()`,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(name+': '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'\n'+e.slice(0,200));return r.result?.value};
 await c('Runtime.enable');await W(1500);return{name,ev,exc,c,shot:async f=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(tmp+'/'+f+'.jpg',Buffer.from(r.data,'base64'))}}}
const log=(k,v)=>console.log(k.padEnd(26),typeof v=='string'?v:JSON.stringify(v));

try{const H=await open('solo',9345);await H.ev(fs.readFileSync(new URL('aiuti.js',import.meta.url),'utf8')+';return 1');
 await H.ev(`T.start(1);return 1`);
 log('strade',await H.ev(`const o={};S.f.gate=1;GATE.on=false;ROADS.forEach((r,i)=>{if(i==0)T.go(0,180,PI);else T.go(0,40,0);o[i]=T.walk(r.map(p=>[p[0],p[1]>190?184:p[1]]))});IN.mz=0;return o`));
 log('pausa ferma il mondo',await H.ev(`G.mode='play';setSt(PL,'move');pause();const a=G.boss,t=S.time;await new Promise(r=>setTimeout(r,600));const r=S.time==t;closeMenu();wantLock=0;return r`));
 log('parata+critico',await H.ev(`S=newS();toFire('start');T.go(0,128,PI);const e=spawnE('hollow',0,125.8);e.id=0;e.yaw=0;e.seen=1;EN=[e];G.lock=e;e.cd=99;PL.inv=0;startA(e,ET.hollow.A[0]);T.sim(2,()=>{IN.guard=e.state=='atk'&&e.ct>.15});IN.guard=0;const p=e.state;T.sim(.1);press('use');T.sim(1.3);return [p,e.state,S.souls]`));
 log('titolo',await H.ev(`save();titleMenu();return MI.items.map(i=>i.t)`));await W(300);await H.shot('titolo');await H.ev(`coopM_(titleMenu)`);await W(300);await H.shot('due');log('errori',H.exc);
}catch(e){console.log('ERR',e.message)}finally{procs.forEach(p=>p.kill());setTimeout(()=>{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}process.exit()},1500)}
