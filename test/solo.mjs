import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import {pathToFileURL,fileURLToPath} from 'node:url';
const exe=[process.env.CENERE_BROWSER,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&fs.existsSync(p));
const html=fileURLToPath(new URL('../cenere-antica.html',import.meta.url)),tmp=fs.mkdtempSync(os.tmpdir()+'/cenere-').replaceAll('\\','/'),wait=process.argv[2]||'2',url=pathToFileURL(html).href,W=ms=>new Promise(r=>setTimeout(r,ms)),procs=[];
async function open(name,port){const p=spawn(exe,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+tmp+'/prof_'+name+Date.now(),'--window-size=1280,720','--no-first-run',url],{stdio:'ignore'});procs.push(p);let t;for(let i=0;i<50&&!t;i++){await W(400);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page'&&x.url.startsWith('file'))}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={},exc=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id](d.result||d.error);else if(d.method=='Runtime.exceptionThrown')exc.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method=='Runtime.consoleAPICalled')exc.push('console: '+d.params.args.map(a=>a.description||a.value).join(' '))};
 const c=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 const ev=async e=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${e}})()`,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(name+': '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'\n'+e.slice(0,200));return r.result?.value};
 await c('Runtime.enable');await W(1500);return{name,ev,exc,c,shot:async f=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(tmp+'/'+f+'.jpg',Buffer.from(r.data,'base64'))}}}
const log=(k,v)=>console.log(k.padEnd(26),typeof v=='string'?v:JSON.stringify(v));

try{const H=await open('solo',9345);await H.ev(fs.readFileSync(new URL('aiuti.js',import.meta.url),'utf8')+';return 1');
 await H.ev(`T.start(1);return 1`);
 if(process.argv.includes('--frontiere')){
   // Fotografie della partita e fondale della carta interattiva della wiki.
   for(const [id,h,x,z,yaw,pitch] of [
     ['salmar',17.2,-282,9,-2.52,-.082],['eidra',21.6,-3,-282,Math.PI+.03,-.12],
     ['mappa-gioco',10,-240,62,Math.PI,.1]
   ]){
     await H.ev(`S=newS();S.hour=${h};toFire('start');setQ(3);T.go(${x},${z},${yaw},${pitch});T.shot();CAM.ty=PL.y+1.55;PL.inv=99;$('#hud').style.visibility='hidden';T.sim(.15);updEnv(.1,1);render(.01)`);
     if(id=='mappa-gioco'){
       const jpg=await H.ev(`for(const f of FIRES)S.fires[f.id]=1;mapT();return MAPC.toDataURL('image/jpeg',.91)`);
       fs.writeFileSync(new URL('../wiki/mappa.txt',import.meta.url),jpg)
     }
     await W(600);
     const shot=await H.c('Page.captureScreenshot',{format:'jpeg',quality:90});
     fs.writeFileSync(new URL('../wiki/img/'+id+'.jpg',import.meta.url),Buffer.from(shot.data,'base64'));
     await H.ev(`if(G.mode=='map')mapT();wantLock=0;unlock();$('#hud').style.visibility='';G.slow=1;setQ(1)`)
   }
   await H.ev(`T.start(1)`)
 }
 if(process.argv.includes('--cielo')){
   for(const [id,h,x,z,yaw,pitch] of [
     ['tramonto',18.4,-106,153,-1.69,-.08],['notte',3.65,-106,153,-1.83,-.065],
     ['nivara',22.65,51,-39,2.88,-.04]
   ]){
     await H.ev(`S=newS();S.hour=${h};toFire('start');setQ(3);T.go(${x},${z},${yaw},${pitch});T.shot();CAM.ty=PL.y+1.55;PL.inv=99;$('#hud').style.visibility='hidden';T.sim(.2);updEnv(.1,1);render(.01)`);
     await W(450);
     const shot=await H.c('Page.captureScreenshot',{format:'jpeg',quality:90});
     fs.writeFileSync(new URL('../wiki/img/'+id+'.jpg',import.meta.url),Buffer.from(shot.data,'base64'));
     await H.ev(`$('#hud').style.visibility='';G.slow=1;setQ(1)`)
   }
 }
 // Con --foto salva le due vedute di gioco per la wiki.
 if(process.argv.includes('--foto')){
   for(const [id,x,z,yaw,pitch] of [['vesper',526,12,-Math.PI/2,.12],['glass',778,6,-Math.PI/2,.12]]){
     await H.ev(`S=newS();toFire('start');setQ(3);T.go(${x},${z},${yaw},${pitch});T.shot();CAM.ty=PL.y+1.55;PL.inv=99;$('#hud').style.visibility='hidden';update(.01);updEnv(.1,1);render(.01)`);
     await W(450);
     const shot=await H.c('Page.captureScreenshot',{format:'jpeg',quality:90});
     fs.writeFileSync(new URL('../wiki/img/'+id+'.jpg',import.meta.url),Buffer.from(shot.data,'base64'));
     await H.ev(`$('#hud').style.visibility='';G.slow=1;setQ(1)`)
   }
 }
 log('controller',await H.ev(fs.readFileSync(new URL('controller.js',import.meta.url),'utf8')));
 log('frontiere',await H.ev(fs.readFileSync(new URL('frontiere.js',import.meta.url),'utf8')));
 log('giorno e notte',await H.ev(fs.readFileSync(new URL('ciclo.js',import.meta.url),'utf8')));
 log('sotterranei',await H.ev(fs.readFileSync(new URL('sotterranei.js',import.meta.url),'utf8')));
 log('arene, coop e nuoto',await H.ev(fs.readFileSync(new URL('avventura.js',import.meta.url),'utf8')));
 // Input reale sulla carta, compresi zoom sul cursore, trascinamento e segnaposto.
 const key=async code=>{for(const type of ['keyDown','keyUp'])await H.c('Input.dispatchKeyEvent',{type,code})};
 const mouse=(type,x,y,extra={})=>H.c('Input.dispatchMouseEvent',{type,x,y,...extra});
 await key('KeyM');
 const [x,y]=await H.ev(`
   if(G.mode!='map')throw Error('Mappa non aperta');
   const rect=chart.getBoundingClientRect(),[u,v]=onMap(ARENAS.vark.x,ARENAS.vark.z);
   return [rect.left+u,rect.top+v]`);
 await mouse('mouseWheel',x,y,{deltaX:0,deltaY:-150});await W(150);
 await mouse('mousePressed',x,y,{button:'left'});await mouse('mouseReleased',x,y,{button:'left'});
 const first=await H.ev(`
   if(mapView.zoom<=1||S.pin?.x!==ARENAS.vark.x||S.pin?.z!==ARENAS.vark.z)throw Error('Zoom o meta errati');
   return mapView.cx`);
 await mouse('mousePressed',x,y,{button:'left'});await mouse('mouseMoved',x-80,y,{buttons:1});
 await mouse('mouseReleased',x-80,y,{button:'left'});
 await H.ev(`
   if(mapView.cx===${first}||S.pin?.x!==ARENAS.vark.x)throw Error('Trascinamento carta');
   $('#map [data-act="fit"]').click();
   if(mapView.zoom!==1)throw Error('Panoramica');
   const b=$('#legend button:nth-child(2)');
   b.click();if(mapView.markers.some(m=>m.type=='boss'))throw Error('Filtro boss');
   b.click();if(!mapView.markers.some(m=>m.type=='boss'))throw Error('Ripristino filtro');
   delete S.pin;loadS();if(S.pin?.z!==ARENAS.vark.z)throw Error('Salvataggio meta');
   $('#unpin').click();if(S.pin)throw Error('Rimozione meta')`);
 await key('KeyM');await H.ev(`if(G.mode!='play')throw Error('Chiusura mappa');wantLock=0;unlock()`);
 log('mappa interattiva','ok');
 const roads=await H.ev(`const o={};S.f.gate=1;GATE.on=false;ROADS.forEach((r,i)=>{if(i==0)T.go(0,180,PI);else if(i<10)T.go(0,40,0);else T.go(...r[0].slice(0,2),0);o[i]=T.walk(r.map(p=>[p[0],i==0&&p[1]>190?184:p[1]]))});IN.mz=0;return o`);
 log('strade',roads);if(Object.values(roads).some(x=>x!='ok'))throw Error('Strada bloccata');
 log('pausa ferma il mondo',await H.ev(`G.mode='play';setSt(PL,'move');pause();const a=G.boss,t=S.time;await new Promise(r=>setTimeout(r,600));const r=S.time==t;closeMenu();wantLock=0;return r`));
 log('parata+critico',await H.ev(`S=newS();toFire('start');T.go(0,128,PI);const e=spawnE('hollow',0,125.8);e.id=0;e.yaw=0;e.seen=1;EN=[e];G.lock=e;e.cd=99;PL.inv=0;startA(e,ET.hollow.A[0]);T.sim(2,()=>{IN.guard=e.state=='atk'&&e.ct>.15});IN.guard=0;const p=e.state;T.sim(.1);press('use');T.sim(1.3);return [p,e.state,S.souls]`));
 log('titolo',await H.ev(`save();titleMenu();return MI.items.map(i=>i.t)`));await W(300);await H.shot('titolo');await H.ev(`coopM_(titleMenu)`);await W(300);await H.shot('due');
 await H.c('Page.navigate',{url:new URL('wiki-cenere-antica.html',url).href});
 await W(600);
 const wiki=await H.ev(`
   await Promise.all([...document.images].map(img=>img.decode()));
   for(const id of ['neride','vark','pearl','vesper','glass','nivara','salmar','eidra','roots','ossuary']){
     document.querySelector('[data-go="'+id+'"]').click();
     if(!document.querySelector('.pin.on'))throw Error('Mappa '+id);
   }
   return [document.querySelectorAll('article.boss').length,document.querySelectorAll('.pin.f').length,document.querySelectorAll('#tab tr').length,document.querySelectorAll('.pin.d').length]`);
 log('wiki scontri, falò, nemici, accessi',wiki);log('errori',H.exc);
 if(wiki.join()!= '16,13,15,4'||H.exc.length)throw Error('Controlla wiki e console');
}catch(e){console.error('ERR',e.message);process.exitCode=1}finally{procs.forEach(p=>p.kill());setTimeout(()=>{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}process.exit()},1500)}
