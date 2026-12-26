import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import {pathToFileURL,fileURLToPath} from 'node:url';
const exe=[process.env.CENERE_BROWSER,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&fs.existsSync(p));
const html=fileURLToPath(new URL('../cenere-antica.html',import.meta.url)),tmp=fs.mkdtempSync(os.tmpdir()+'/cenere-').replaceAll('\\','/'),wait=process.argv[2]||'2',URL0=pathToFileURL(html).href,W=ms=>new Promise(r=>setTimeout(r,ms)),procs=[];
async function open(name,port,url=URL0){const p=spawn(exe,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+tmp+'/prof_'+name+Date.now(),'--window-size=1280,720','--no-first-run',url],{stdio:'ignore'});procs.push(p);let t;for(let i=0;i<50&&!t;i++){await W(400);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page'&&x.url.startsWith('file'))}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={},exc=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id](d.result||d.error);else if(d.method=='Runtime.exceptionThrown')exc.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method=='Runtime.consoleAPICalled')exc.push('console: '+d.params.args.map(a=>a.description||a.value).join(' '))};
 const c=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 const ev=async e=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${e}})()`,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(name+': '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'\n'+e.slice(0,200));return r.result?.value};
 await c('Runtime.enable');await W(1500);return{name,ev,exc,c,shot:async f=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(tmp+'/'+f+'.jpg',Buffer.from(r.data,'base64'))}}}
const log=(k,v)=>console.log(k.padEnd(26),typeof v=='string'?v:JSON.stringify(v));

const ta=n=>`document.querySelectorAll('.ext textarea')[${n}]`,say=`return document.querySelector('.say')?.textContent`;
async function unisci(H,C,nome,titolo){await H.ev(titolo?`hostM(titleMenu)`:`if(G.mode=='play')pause();hostM(pauseM)`);await C.ev(`O.name='${nome}';S=newS();save();joinM(titleMenu)`);let inv;for(let i=0;i<30;i++){await W(250);inv=await H.ev(`return ${ta(0)}.value`);if(inv.startsWith('CENERE'))break}
 await C.ev(`const a=${ta(0)};a.value=${JSON.stringify(inv)};await a.oninput()`);const ans=await C.ev(`return ${ta(1)}.value`);await H.ev(`const b=${ta(1)};b.value=${JSON.stringify(ans)};b.oninput()`);for(let i=0;i<24;i++){await W(250);if(await C.ev(`return G.mode=='play'`))break}await W(700)}
try{
 const H=await open('host',9361);await H.ev(`O.name='Olmo';O.fps=1;S=newS();S.f.elk=1;save()`);
 const N=['Anna','Beppe','Carla'],C=[];for(let i=0;i<3;i++){C.push(await open(N[i],9362+i));await unisci(H,C[i],N[i],i==0)}
 const X=await open('quinto',9367);log('posti',await H.ev(`pause();const r=MI.items.map(i=>i.t+(i.r?' ('+i.r+')':'')+(i.off?' [no]':''));return r`));await unisci(H,X,'Quinto');log('quinto rifiutato',[await X.ev(say),await H.ev('return RPS.length')]);X.c('Browser.close');await H.ev('if(MI)closeMenu()');
 const A=[H,...C],all=async q=>{const r=[];for(const p of A)r.push(await p.ev(q));return r};await W(1500);
 log('chi vede chi',await all(`return RPS.map(r=>r.pid+r.name+(r.ok?'':'!')).join(' ')+' | io '+NET.me`));log('cervo condiviso',await all('return S.f.elk'));
 log('boss vita x4',await H.ev(`return [eById(203).mhp/ET.king.hp,eById(0).mhp/95]`));
 await H.ev('mapT()');
 const pos=[[0,160],[2,158],[-2,158],[1,155]];for(let i=0;i<4;i++)await A[i].ev(`PL.x=${pos[i][0]};PL.z=${pos[i][1]};PL.y=hAt(PL.x,PL.z);G.cy=PL.yaw=Math.PI;G.cp=.22;updEnv(0,1)`);await C[0].ev(`S.wps.push('gs');S.wp='gs'`);await C[2].ev(`mountT()`);await W(1500);
 const mapOk=await H.ev(`
   const group=mapView.markers.filter(m=>m.type=='mate'||m.type=='player');
   const ok=group.length==4&&group.every(q=>q.z<165&&group.every(m=>q===m||hyp(q.u-m.u,q.v-m.v)>22));
   mapT();return ok`);
 if(!mapOk)throw Error('Posizioni o icone dei compagni sulla carta');
 log('mappa in quattro','ok');
 log('posizioni coerenti',await all(`return [PL,...RPS].sort((a,b)=>(a.pid??NET.me)-(b.pid??NET.me)).map(p=>[Math.round(p.x),Math.round(p.z),p.mount?1:0].join()).join(' ')`));await H.shot('quattro_host');
 await C[1].ev(`PL.fp=60;press('cast')`);const seen=q=>q.ev(`for(let i=0;i<80;i++){await new Promise(r=>setTimeout(r,15));if(PRJ.some(b=>b.own==2))return true}return false`);log('magia di Beppe vista da',await Promise.all([seen(H),seen(C[0]),seen(C[2])]));
 await C[1].ev(`hitEnemy(eById(0),9999,5)`);await W(600);log('uccisione, ceneri',await all('return S.souls'));
 // boss in 4, ognuno bersaglio
 await C[2].ev('dismount()');for(let i=0;i<4;i++)await A[i].ev(`PL.x=ARENAS.beast.x+${13+i};PL.z=ARENAS.beast.z+${i*2.2};PL.y=hAt(PL.x,PL.z);setSt(PL,'move');G.cy=-1.6;updEnv(0,1)`);const tg=new Set;for(let i=0;i<70;i++){await W(350);for(const p of A)await p.ev('PL.hp=mHP();if(G.boss)G.lock=G.boss');const t=await H.ev(`const e=G.boss;return e?(e.tg&&e.tg!==PL?e.tg.name:'Olmo'):0`);if(t)tg.add(t);if(i==20)await C[0].shot('quattro_boss')}
 log('bersagli del boss',[...tg]);log('boss su tutti',await all(`return G.boss&&[G.boss.type,Math.round(G.boss.hp),Math.round(G.boss.x),Math.round(G.boss.z)].join()`));
 await H.ev(`hitEnemy(G.boss,1e6,0)`);await W(800);log('premio a tutti',await all('return [S.f.beast,S.stone].join()'));
 log('fps / ping',await all('return Math.round(RS.fps)+" / "+NET.peers.map(l=>l.ping)'));const b0=await H.ev(`let n=0;for(const L of NET.peers)for(const s of(await L.pc.getStats()).values())if(s.type=='transport')n+=s.bytesSent;return n`);await W(4000);log('invio host KB/s',Math.round((await H.ev(`let n=0;for(const L of NET.peers)for(const s of(await L.pc.getStats()).values())if(s.type=='transport')n+=s.bytesSent;return n`)-b0)/4096));
 // uno esce, gli altri restano
 await C[1].ev(`netEnd('x')`);await W(1200);log('esce Beppe',await all(`return NET.on+' '+RPS.map(r=>r.name).join(',')`));await W(500);await unisci(H,C[1],'Beppe');await W(800);log('Beppe rientra',await all(`return RPS.filter(r=>r.ok).map(r=>r.name).join(',')`));
 await H.ev(`closeMenu();netEnd('x')`);await W(1200);log('host scioglie',await all(`return [NET.on,NET.cl,G.mode,RPS.length,EN.length].join()`));log('errori',A.map(p=>p.exc));
}catch(e){console.error('ERR',e.message);process.exitCode=1}finally{procs.forEach(p=>p.kill());setTimeout(()=>{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}process.exit()},1500)}
