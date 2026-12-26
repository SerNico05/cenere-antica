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
 await H.c('Runtime.evaluate',{expression:'initAudio()',userGesture:true});
 log('audio',await H.ev(fs.readFileSync(new URL('audio.js',import.meta.url),'utf8')));
 if(process.argv.includes('--scene')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-scene-');log('foto scene',dir);
   for(const id of await H.ev('return filmList')){
     const count=await H.ev(`T.start(3);S.hour=16.5;WEATHER.set('clear',true);playFilm('${id}');return film.shots.length`);
     for(let i=0;i<count;i++){
       await H.ev(`film.index=${i};film.t=film.shots[film.index].duration*.52;film.elapsed=film.shots.slice(0,film.index).reduce((t,s)=>t+s.duration,film.t);
         frameFilm(.15);drawFilm(.016)`);
       const shot=await H.c('Page.captureScreenshot',{format:'jpeg',quality:92});
       fs.writeFileSync(dir+'/'+id+i+'.jpg',Buffer.from(shot.data,'base64'))
     }
     await H.ev('skipFilm();WEATHER.auto();T.start(1)')
   }
 }
 if(process.argv.includes('--luci')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-luci-');log('foto',dir);
   for(const [id,h,x,z,yaw,pitch] of [
     ['falò',10,0,180,Math.PI,.28],['sole',17,-6,39,-1.98,-.085],
     ['tramonto',18.4,-106,153,-1.69,-.08],['notte',2,0,180,Math.PI,.18],
     ['boss',17.2,-282,9,-2.52,-.082],['cripta',10,768,48,-Math.PI/2,.12]
   ]){
     const foto=await H.ev(`
       S=newS();S.hour=${h};S.fires.start=1;toFire('start');setQ(3);T.go(${x},${z},${yaw},${pitch});
       T.shot();CAM.ty=PL.y+1.55;PL.inv=99;T.sim(.15);updEnv(.1,1);
       for(let i=0;i<5;i++)render(.01);
       return cv.toDataURL('image/jpeg',.94).split(',')[1]`);
     fs.writeFileSync(dir+'/'+id+'.jpg',Buffer.from(foto,'base64'));
   }
   await H.ev('T.run();T.start(1)')
 }
 if(process.argv.includes('--pose')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-pose-');log('foto pose',dir);
   for(const id of ['king','salmar','beast','eidra','nivara','elk','run']){
     const foto=await H.ev(`
       T.start(3);T.go(0,180,Math.PI,.17);CAM.ty=PL.y+1.55;T.sim(.15);T.shot();
       const id='${id}';EN=[];
       if(id=='elk'){S.f.elk=1;mountT();T.sim(.4);G.cy+=1.3}
       else if(id=='run'){PL.spd=7;G.cy+=1.1;for(let i=0;i<60;i++){PL.time+=.016;animate(PL,.016)}}
       else{
         const e=spawnE(id,-1.7,id=='beast'?170:175);e.bid=id;e.yaw=.27;e.ph2=1;EN=[e];
         for(let i=0;i<60;i++){e.time+=.016;animate(e,.016)}
       }
       updEnv(.1,1);for(let i=0;i<5;i++)render(.02);
       return cv.toDataURL('image/jpeg',.94).split(',')[1]`);
     fs.writeFileSync(dir+'/'+id+'.jpg',Buffer.from(foto,'base64'));
     await H.ev('T.run();T.start(1)')
   }
 }
 if(process.argv.includes('--meteo')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-meteo-');log('foto meteo',dir);
   for(const [kind,x,z,yaw,pitch,h] of [
     ['clear',-107,153,-1.85,.17,16],['swim',-136,155,-1.6,.38,16],
     ['rain',0,180,Math.PI,.28,10],['snow',0,180,Math.PI,.19,10],['storm',-106,155,-1.65,-.16,16]
   ]){
     const foto=await H.ev(`
       T.start(3);T.shot();S.hour=${h};T.go(${x},${z},${yaw},${pitch});CAM.ty=PL.y+1.55;
       T.sim(.2);if('${kind}'=='swim'){PL.y=floatY;PL.vy=0;CAM.ty=PL.y+1.3}
       updCam(.1);WEATHER.set('${kind=='swim'?'clear':kind}',true);
       if(PL.swim)PL.spd=2;
       for(let i=0;i<36;i++){if(PL.swim)PL.x-=.05;G.t+=.025;updEnv(.025);ambientFx(.025);animate(PL,.025)}
       if('${kind}'=='storm')WEATHER.strike();
       for(let i=0;i<5;i++){updEnv(.012);render(.012)}
       return cv.toDataURL('image/jpeg',.94).split(',')[1]`);
     fs.writeFileSync(dir+'/'+kind+'.jpg',Buffer.from(foto,'base64'));
     await H.ev('WEATHER.set("clear",true);WEATHER.auto();T.run();T.start(1)')
   }
 }
 if(process.argv.includes('--borghi')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-borghi-');log('foto borghi',dir);
   for(const [id,x,z,yaw,pitch,h] of [
     ['mulino',75,153,Math.PI,-.17,16],['reti',-84,152,Math.PI,.17,16],
     ['casa',73,138,-Math.PI/2,.08,19],['interno',66,138,-Math.PI/2,.27,16],['campo',-43,124,-2.61,.19,11],
     ['carro',16,146,2.88,.27,14],['rocca',0,-65,Math.PI,-.18,19],['vael',114,13,Math.PI/2,.02,16]
   ]){
     const foto=await H.ev(`
       T.start(3);T.shot();EN=[];S.hour=${h};T.go(${x},${z},${yaw},${pitch});CAM.ty=PL.y+1.55;
       T.sim(.15);WEATHER.set('clear',true);updEnv(0,1);
       for(let i=0;i<5;i++)render(.01);
       return cv.toDataURL('image/jpeg',.94).split(',')[1]`);
     fs.writeFileSync(dir+'/'+id+'.jpg',Buffer.from(foto,'base64'));
     await H.ev('WEATHER.auto();T.run();T.start(1)')
   }
 }
 if(process.argv.includes('--frontiere')||process.argv.includes('--carta')){
   // Fotografie della partita e fondale della carta interattiva della wiki.
   for(const [id,h,x,z,yaw,pitch] of [
     ['salmar',17.2,-282,9,-2.52,-.082],['eidra',21.6,-3,-282,Math.PI+.03,-.12],
     ['mappa-gioco',10,-240,62,Math.PI,.1]
   ]){
     if(id!='mappa-gioco'&&!process.argv.includes('--frontiere'))continue;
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
 log('grafica',await H.ev(fs.readFileSync(new URL('grafica.js',import.meta.url),'utf8')));
 log('animazioni',await H.ev(fs.readFileSync(new URL('animazioni.js',import.meta.url),'utf8')));
 log('meteo',await H.ev(fs.readFileSync(new URL('meteo.js',import.meta.url),'utf8')));
 log('giurati',await H.ev(fs.readFileSync(new URL('giurati.js',import.meta.url),'utf8')));
 if(process.argv.includes('--giurati')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-giurati-');log('foto giurati',dir);
   for(const phase of [1,2,3]){
     const foto=await H.ev(`
       T.start(3);T.shot();S.hour=15.4;S.f.film_triad=S.ng+1;WEATHER.set('clear',true);
       PT.d.fill(0);PT.i=0;
       T.go(cloister.x+11,cloister.z+1,-PI/2-.022,.04);CAM.ty=PL.y+1.55;PL.inv=30;T.sim(.55);
       for(let i=1;i<${phase};i++){hitEnemy(G.boss,9999,0);T.sim(1.46)}
       for(let i=0;i<5;i++){updEnv(.016,1);render(.016)}
       return cv.toDataURL('image/jpeg',.94).split(',')[1]`);
     const bytes=Buffer.from(foto,'base64');
     fs.writeFileSync(dir+'/'+phase+'.jpg',bytes);
     if(phase==1&&process.argv.includes('--wiki'))fs.writeFileSync(new URL('../wiki/img/triad.jpg',import.meta.url),bytes);
     await H.ev('WEATHER.auto();T.run();T.start(1)')
   }
 }
 log('scene',await H.ev(fs.readFileSync(new URL('scene.js',import.meta.url),'utf8')));
 log('borghi',await H.ev(fs.readFileSync(new URL('borghi.js',import.meta.url),'utf8')));
 log('fortezza',await H.ev(fs.readFileSync(new URL('fortezza.js',import.meta.url),'utf8')));
 log('controller',await H.ev(fs.readFileSync(new URL('controller.js',import.meta.url),'utf8')));
 log('santuari',await H.ev(fs.readFileSync(new URL('santuari.js',import.meta.url),'utf8')));
 if(process.argv.includes('--armature')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-armature-');log('foto armature',dir);
   for(const id of ['reed','ember']){
     const foto=await H.ev(`T.start(3);T.shot();S.hour=13;EN=[];WEATHER.set('clear',true);
       const {x,z}=gearDrops.find(i=>i.gear=='${id}');
       T.go(x-.7,z+3.1,PI-.15,.19);PL.inv=99;CAM.ty=PL.y+1.55;T.sim(.15);updEnv(.01,1);
       CAM.l=.65;render(0);return cv.toDataURL('image/jpeg',.91).split(',')[1]`);
     fs.writeFileSync(dir+'/item-'+id+'.jpg',Buffer.from(foto,'base64'));
   }
   await H.ev(`T.run();WEATHER.auto();T.start(3);for(const id in GEAR)S.f[gearFlag(id)]=1;
     S.lv={vig:4,tem:2,frz:4,arc:5};S.gear={armor:['thorn','moon','iron'],runes:['owl','bloom']};
     restAt(FIRES[0]);gearMenu(closeMenu)`);
   for(const [id,cmd] of [['mix','sel(2)'],...['reed','iron','moon','thorn','coal','frost'].map((k,i)=>[k,'chooseGear(-1,closeMenu,true);sel('+(i+1)+')']),['rune','chooseGear(3,closeMenu,true);sel(1)']]){
     await H.ev(cmd);await W(130);
     const shot=await H.c('Page.captureScreenshot',{format:'jpeg',quality:90});
     const bytes=Buffer.from(shot.data,'base64');
     fs.writeFileSync(dir+'/'+id+'.jpg',bytes);
     if(id=='iron'&&process.argv.includes('--wiki'))fs.writeFileSync(new URL('../wiki/img/armature.jpg',import.meta.url),bytes)
   }
   await H.ev('closeMenu();T.start(1)')
 }
 log('equipaggiamento',await H.ev(fs.readFileSync(new URL('equipaggiamento.js',import.meta.url),'utf8')));
 log('difficoltà',await H.ev(fs.readFileSync(new URL('difficolta.js',import.meta.url),'utf8')));
 log('alterazioni',await H.ev(fs.readFileSync(new URL('alterazioni.js',import.meta.url),'utf8')));
 if(process.argv.includes('--alterazioni')){
   await H.ev(`T.start(2);T.go(0,128,PI);const e=spawnE('knight',0,123);EN=[e];e.seen=1;G.lock=e;
     inflict(PL,'rot',67);inflict(PL,'poison',100);inflict(e,'frost',44);inflict(e,'burn',72);
     T.shot();T.sim(.12);render(.01);hud(.01)`);
   const file=fs.mkdtempSync(os.tmpdir()+'/cenere-stati-')+'/effetti.jpg';
   await W(250);await H.shot('effetti');fs.copyFileSync(tmp+'/effetti.jpg',file);log('alterazioni foto',file);
   await H.ev('T.run();T.start(1)')
 }
 log('frontiere',await H.ev(fs.readFileSync(new URL('frontiere.js',import.meta.url),'utf8')));
 log('bestiario',await H.ev(fs.readFileSync(new URL('bestiario.js',import.meta.url),'utf8')));
 if(process.argv.includes('--bestiario')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-bestiario-');log('foto bestiario',dir);
   const ids=await H.ev("return [...new Set(SP.map(s=>s[0]))].sort()");
   for(const id of ids){
     const foto=await H.ev(`
       T.start(3);T.shot();WEATHER.set('clear',true);S.hour=10;
       const id='${id}',t=ET[id],sc=t.scale;
       const scene={knell:'oswin',facet:'iriel',tinder:'malcor',pall:'soren',rootborn:'malcor',frostkin:'soren',
         bogtusk:'beast',moonbow:'serin',rimefang:'fenra',hewer:'gorm',orrery:'morwen',penitent:'triad',
         seer:'eidra',salter:'salmar',drowned:'neride',cinder:'vark',shade:'nivara',duskHound:'nivara'};
       const {x,z}=ARENAS[scene[id]||'veglia'];
       const e=spawnE(id,x,z);e.yaw=t.q?-.92:t.bow?.54:-.21;e.time=1.3;e.ph=0;e.seen=1;
       EN=[e];e.state='wait';for(let j=0;j<20;j++){bodyFx(e,2);animate(e,.025)}
       const tall=['knell','hewer','penitent','pall'].includes(id);
       T.go(x-.32,z+(t.q?5.4:tall?6.55:5.82)*sc-.6,PI,0);
       CAM.ty=e.y+(t.q?.83:tall?1.31:1.16)*sc;CAM.l=.6;
       PT.d.fill(0);PT.i=0;updEnv(0,1);
       const fov=viewFov;
       try{viewFov=()=>.435;render(0);render(0)}finally{viewFov=fov}
       if(!e.vis||gl.getError())throw Error('Ritratto '+id);
       const tile=document.createElement('canvas'),s=cv.height;tile.width=tile.height=288;
       tile.getContext('2d').drawImage(cv,(cv.width-s)/2,0,s,s,0,0,288,288);
       return tile.toDataURL('image/jpeg',.91).split(',')[1]`);
     const bytes=Buffer.from(foto,'base64');
     fs.writeFileSync(dir+'/'+id+'.jpg',bytes);
     if(process.argv.includes('--wiki'))fs.writeFileSync(new URL('../wiki/img/mob-'+id+'.jpg',import.meta.url),bytes);
   }
   await H.ev('WEATHER.auto();T.run();T.start(1)')
 }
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
 await mouse('mousePressed',x,y,{button:'left',buttons:1});
 for(let d=20;d<=80;d+=20){
   await mouse('mouseMoved',x-d,y,{button:'left',buttons:1});
   await H.ev('await new Promise(requestAnimationFrame)')
 }
 await mouse('mouseReleased',x-80,y,{button:'left',buttons:0});
 await H.ev(`
   if(mapView.cx===${first}||S.pin?.x!==ARENAS.vark.x)throw Error('Trascinamento carta '+JSON.stringify([mapView.cx,S.pin]));
   $('#map [data-act="fit"]').click();
   if(mapView.zoom!==1)throw Error('Panoramica');
   const b=$('#legend button:nth-child(2)');
   b.click();if(mapView.markers.some(m=>m.type=='boss'))throw Error('Filtro boss');
   b.click();if(!mapView.markers.some(m=>m.type=='boss'))throw Error('Ripristino filtro');
   delete S.pin;loadS();if(S.pin?.z!==ARENAS.vark.z)throw Error('Salvataggio meta');
   $('#unpin').click();if(S.pin)throw Error('Rimozione meta')`);
 await key('KeyM');await H.ev(`if(G.mode!='play')throw Error('Chiusura mappa');wantLock=0;unlock()`);
 log('mappa interattiva','ok');
 const roads=await H.ev(`const o={};S.f.gate=1;GATE.on=false;ROADS.forEach((r,i)=>{if(i==0)T.go(0,180,PI);else T.go(...r[0].slice(0,2),0);o[i]=T.walk(r.map(p=>[p[0],i==0&&p[1]>190?184:p[1]]))});IN.mz=0;return o`);
 log('strade',roads);if(Object.values(roads).some(x=>x!='ok'))throw Error('Strada bloccata');
 log('pausa ferma il mondo',await H.ev(`G.mode='play';setSt(PL,'move');pause();const a=G.boss,t=S.time;await new Promise(r=>setTimeout(r,600));const r=S.time==t;closeMenu();wantLock=0;return r`));
 log('parata+critico',await H.ev(`S=newS();toFire('start');T.go(0,128,PI);const e=spawnE('hollow',0,125.8);e.id=0;e.yaw=0;e.seen=1;EN=[e];G.lock=e;e.cd=99;PL.inv=0;startA(e,ET.hollow.A[0]);T.sim(2,()=>{IN.guard=e.state=='atk'&&e.ct>.15});IN.guard=0;const p=e.state;T.sim(.1);press('use');T.sim(1.3);return [p,e.state,S.souls]`));
 log('titolo',await H.ev(`save();titleMenu();return MI.items.map(i=>i.t)`));await W(300);await H.shot('titolo');await H.ev(`coopM_(titleMenu)`);await W(300);await H.shot('due');
 // Le foto vengono scattate nella stessa griglia usata dal gioco.
 if(process.argv.includes('--foto')||process.argv.includes('--sotterranei')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-labirinti-');log('foto sotterranei',dir);
   for(const [id,kind,phase] of [['vesper','D',0],['glass','P',.55],['roots','G',3.3],['ossuary','A',.28]]){
     const jpg=await H.ev(`
       T.start(3);T.shot();EN=[];S.fires['${id}']=1;
       const d=DEPTHS.find(d=>d.id=='${id}'),t=d.cells.find(c=>c.k=='${kind}');
       const east=t.across&&t.k!='D';
       T.go(t.x+(east?5:-.85),t.z+(east?.85:5),(east?-PI/2:PI)-.12,.08);
       CAM.ty=PL.y+1.55;PL.inv=99;PL.yaw=G.cy;T.sim(.15);PT.d.fill(0);PT.i=0;
       S.time=60+${phase}-(t.offset||0);
       if(t.k=='A')armDarts(t,60-t.offset);
       if(t.k=='P')S.time=1.9*30+.72-t.offset;
       updEnv(.1,1);for(let i=0;i<5;i++)render(.01);
       return cv.toDataURL('image/jpeg',.92).split(',')[1]`);
     const bytes=Buffer.from(jpg,'base64');
     fs.writeFileSync(dir+'/'+id+'.jpg',bytes);
     if(process.argv.includes('--foto'))fs.writeFileSync(new URL('../wiki/img/'+id+'.jpg',import.meta.url),bytes);
     if(process.argv.includes('--sotterranei')){
       await H.ev('mapT()');await W(250);
       const pic=await H.c('Page.captureScreenshot',{format:'jpeg',quality:90});
       fs.writeFileSync(dir+'/'+id+'-map.jpg',Buffer.from(pic.data,'base64'));
       await H.ev('mapT();wantLock=0;unlock()')
     }
     await H.ev('T.run();T.start(1)')
   }
 }
 if(process.argv.includes('--santuari')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-santuari-');log('foto santuari',dir);
   for(const [id,x,z,h] of [
     ['beast',48,34,16],['serin',-54,0,17],['triad',56,0,15],['veglia',-34,-4,17],
     ['fenra',40,32,14],['gorm',-47,29,15],['morwen',-52,0,18]
   ])for(const dist of [41,7]){
     const foto=await H.ev(`
       T.start(3);T.shot();S.hour=${h};WEATHER.set('clear',true);S.f['film_${id}']=S.ng+1;
       const a=ARENAS['${id}'],angle=Math.atan2(${x},${z})+(${dist}==7?.28:0);
       T.go(a.x+sin(angle)*${dist},a.z+cos(angle)*${dist},angle+PI,${dist==41?-.09:-.07});
       PL.inv=30;CAM.ty=PL.y+1.55;T.sim(.22);updEnv(.01,1);
       if(${dist}==7&&'${id}'!='triad'){
         const b=BOSS['${id}'];G.cy=Math.atan2(b.x-PL.x,b.z-PL.z)+.32
       }
       PT.d.fill(0);PT.i=0;
       for(let i=0;i<5;i++)render(.01);
       return cv.toDataURL('image/jpeg',.92).split(',')[1]`);
     const bytes=Buffer.from(foto,'base64');
     fs.writeFileSync(dir+'/'+id+dist+'.jpg',bytes);
     if(dist==7&&process.argv.includes('--wiki'))fs.writeFileSync(new URL('../wiki/img/'+id+'.jpg',import.meta.url),bytes);
     await H.ev('WEATHER.auto();T.run();T.start(1)')
   }
 }
 if(process.argv.includes('--duelli')){
   for(const [id,lv,up,weapon] of [
     ['veglia',[2,1,1,0],1,'sword'],['beast',[3,1,3,0],2,'sword'],
     ['serin',[4,2,5,0],3,'gs'],['gorm',[6,3,6,0],4,'kat']
   ])log('duelli '+id,await H.ev(`
     const random=Math.random,sound=snd,results=[];
     try{
       // Gli effetti sonori consumano numeri casuali in base al tempo reale.
       snd=()=>{};
       for(let i=0;i<8;i++){
         Math.random=RNG(101+i);IN.buf=null;
         IN.mx=IN.mz=G.hs=G.t=PL.stD=PL.time=PL.spd=PL.lvx=PL.lvz=0;
         const r=T.fight('${id}',T.L(${lv}),${up},'${weapon}',.65);
         if(!Number.isFinite(r.hits))throw Error('Duello non valido');
         results.push(r);LIFE++
       }
     }finally{Math.random=random;snd=sound}
     T.start(1);
     return {vittorie:results.filter(r=>r.w).length,colpi:results.map(r=>r.hits),secondi:results.map(r=>r.t)}`))
 }
 if(process.argv.includes('--luci')){
   // Riparti in contesti WebGL privi di texture di profondità o di alta precisione.
   await H.c('Page.enable');
   for(const lowPrecision of [false,true]){
     const {identifier}=await H.c('Page.addScriptToEvaluateOnNewDocument',{source:`(()=>{
       const p=WebGLRenderingContext.prototype,ext=p.getExtension,prec=p.getShaderPrecisionFormat;
       p.getExtension=function(n){return n=='WEBGL_depth_texture'?null:ext.call(this,n)};
       if(${lowPrecision})p.getShaderPrecisionFormat=function(t,f){
         return t==this.FRAGMENT_SHADER&&f==this.HIGH_FLOAT?{precision:0}:prec.call(this,t,f)
       };
       window.testFallback=true
     })()`});
     await H.c('Page.reload');await W(800);
     await H.c('Page.removeScriptToEvaluateOnNewDocument',{identifier});
     log(lowPrecision?'senza highp':'senza texture profondità',await H.ev(`
       if(!window.testFallback)throw Error('Profilo WebGL di prova non attivo');
       O.auto=0;setQ(3);G.cy=1.57;G.cp=-.2;updEnv(0,1);render(.01);
       if(CINEMA.state.hasDepth||!CINEMA.state.active||shadows.active===${lowPrecision}||
          gl.getError()!=gl.NO_ERROR)throw Error('Ripiego WebGL');
       return 'ok'`));
   }
 }
 const mobs=await H.ev("return [...new Set(SP.map(s=>s[0]))].map(id=>[ET[id].n,ET[id].hp,ET[id].xp])");
 const pins=await H.ev(`return [
   ...FIRES.filter(f=>!depthAt(f.x)&&f.id!='start').map(f=>['f',f.x,f.z]),
   ...Object.values(ARENAS).filter(a=>!depthAt(a.x)).map(a=>['b',a.x,a.z]),
   ...gearDrops.filter(i=>!depthAt(i.x)).map(i=>['g',i.x,i.z]),
   ...ITEMS.filter(i=>i.k=='stone'&&!depthAt(i.x)).map(i=>['p',i.x,i.z])
 ].map(([kind,x,z])=>[kind,(x-WORLD_MIN)*100/WORLD_SIZE,(z-WORLD_MIN)*100/WORLD_SIZE])`);
 await H.c('Page.navigate',{url:new URL('wiki-cenere-antica.html',url).href});
 await W(600);
 const wiki=await H.ev(`
   await Promise.all([...document.images].filter(img=>img.hasAttribute('src')).map(img=>img.decode()));
   for(const [kind,x,z] of ${JSON.stringify(pins)}){
     const marks=[...document.querySelectorAll('.pin.'+kind)];
     if(!marks.some(m=>Math.hypot(parseFloat(m.style.left)-x,parseFloat(m.style.top)-z)<.001))
       throw Error('Posizione wiki '+[kind,x,z])
   }
   for(const id of ['triad','neride','vark','pearl','vesper','glass','nivara','salmar','eidra','roots','ossuary']){
     document.querySelector('[data-go="'+id+'"]').click();
     if(!document.querySelector('.pin.on'))throw Error('Mappa '+id);
   }
   const gearButtons=document.querySelectorAll('#build tbody button');
   if(gearButtons.length!==14)throw Error('Equipaggiamento wiki');
   for(const button of gearButtons){
     button.click();if(!document.querySelector('.pin.on:not([hidden])'))throw Error('Mappa '+button.textContent)
   }
   const rows=[...document.querySelectorAll('#tab tr')];
   for(const [name,hp,xp] of ${JSON.stringify(mobs)}){
     const row=rows.find(r=>r.querySelector('b').textContent==name);
     if(!row||+row.cells[1].textContent!=hp||+row.cells[2].textContent!=xp||row.querySelector('img')?.naturalWidth!==288)throw Error('Bestiario wiki '+name)
   }
   const search=document.getElementById('cercaNemico'),dialog=document.getElementById('ritratto');
   for(const [term,n] of [['grotte di vetro',1],['ZANNA',1],['?',0],['',26]]){
     search.value=term;search.dispatchEvent(new Event('input'));
     if(rows.filter(r=>r.offsetHeight>0).length!==n)throw Error('Ricerca '+term)
   }
   rows[0].querySelector('button').click();await dialog.querySelector('img').decode();
   if(!dialog.open||dialog.querySelector('h3').textContent!==rows[0].querySelector('b').textContent)throw Error('Ritratto');
   dialog.close();
   return [document.querySelectorAll('article.boss').length,document.querySelectorAll('.pin.f').length,document.querySelectorAll('#tab tr').length,document.querySelectorAll('.pin.d').length]`);
 if(process.argv.includes('--bestiario')){
   const dir=fs.mkdtempSync(os.tmpdir()+'/cenere-schede-');log('wiki bestiario',dir);
   for(const width of [1152,390]){
     await H.c('Emulation.setDeviceMetricsOverride',{width,height:808,deviceScaleFactor:1,mobile:false});
     await H.ev(`document.documentElement.style.scrollBehavior='auto';
       const section=document.querySelector('#nemici');section.scrollIntoView();
       if(section.scrollWidth>innerWidth)throw Error('Bestiario fuori schermo');
       const q=document.querySelector('#cercaNemico');q.value='ossario';q.dispatchEvent(new Event('input'));
       if(document.querySelectorAll('#tab tr:not([hidden])').length!=2)throw Error('Ricerca Ossario');
       q.value='';q.dispatchEvent(new Event('input'))`);
     await W(150);
     const shot=await H.c('Page.captureScreenshot',{format:'jpeg',quality:90});
     fs.writeFileSync(dir+'/bestiario-'+width+'.jpg',Buffer.from(shot.data,'base64'))
   }
 }
 log('wiki scontri, falò, nemici, accessi',wiki);log('errori',H.exc);
 if(wiki.join()!= '17,17,26,4'||H.exc.length)throw Error('Controlla wiki e console');
}catch(e){console.error('ERR',e.message);process.exitCode=1}finally{procs.forEach(p=>p.kill());setTimeout(()=>{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}process.exit()},1500)}
