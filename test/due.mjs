import {spawn} from 'node:child_process';import fs from 'node:fs';import os from 'node:os';import {pathToFileURL,fileURLToPath} from 'node:url';
const exe=[process.env.CENERE_BROWSER,'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&fs.existsSync(p));
const html=fileURLToPath(new URL('../cenere-antica.html',import.meta.url)),tmp=fs.mkdtempSync(os.tmpdir()+'/cenere-').replaceAll('\\','/'),wait=process.argv[2]||'2',url=pathToFileURL(html).href,W=ms=>new Promise(r=>setTimeout(r,ms)),procs=[];
async function open(name,port){const p=spawn(exe,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+tmp+'/prof_'+name+Date.now(),'--window-size=1280,720','--no-first-run',url],{stdio:'ignore'});procs.push(p);let t;for(let i=0;i<50&&!t;i++){await W(400);try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(x=>x.type=='page'&&x.url.startsWith('file'))}catch{}}
 const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);let id=0;const pend={},exc=[];ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id)pend[d.id](d.result||d.error);else if(d.method=='Runtime.exceptionThrown')exc.push(d.params.exceptionDetails.exception?.description||d.params.exceptionDetails.text);else if(d.method=='Runtime.consoleAPICalled')exc.push('console: '+d.params.args.map(a=>a.description||a.value).join(' '))};
 const c=(method,params={})=>new Promise(r=>{pend[++id]=r;ws.send(JSON.stringify({id,method,params}))});
 const ev=async e=>{const r=await c('Runtime.evaluate',{expression:`(async()=>{${e}})()`,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw new Error(name+': '+(r.exceptionDetails.exception?.description||r.exceptionDetails.text)+'\n'+e.slice(0,200));return r.result?.value};
 await c('Runtime.enable');await W(1500);return{name,ev,exc,c,shot:async f=>{const r=await c('Page.captureScreenshot',{format:'jpeg',quality:80});fs.writeFileSync(tmp+'/'+f+'.jpg',Buffer.from(r.data,'base64'))}}}
const log=(k,v)=>console.log(k.padEnd(26),typeof v=='string'?v:JSON.stringify(v));
try{
 const H=await open('host',9341),C=await open('ospite',9342);
 await H.ev(`O.name='Olmo';O.fps=1;S=newS();S.hour=22;S.souls=0;S.f.elk=1;save();hostM(titleMenu)`);await C.ev(`O.name='Collega';O.fps=1;joinM(titleMenu)`);
 const ta=n=>`document.querySelectorAll('.ext textarea')[${n}]`;
 let inv;for(let i=0;i<30;i++){await W(300);inv=await H.ev(`return ${ta(0)}.value`);if(inv.startsWith('CENERE'))break}log('invito, caratteri',inv.length);await H.shot('ospita');
 log('codice sbagliato',await C.ev(`const a=${ta(0)};a.value='CENERE-G-'+'x'.repeat(80);await a.oninput();return document.querySelector('.say').textContent`));
 await C.ev(`const a=${ta(0)};a.value=${JSON.stringify(inv)};await a.oninput()`);const ans=await C.ev(`return ${ta(1)}.value`);log('risposta, caratteri',ans.length);await C.shot('unisciti');
 await W(+wait*1000);log('stato ospite dopo attesa',await C.ev(`return NET.pend.pc.iceConnectionState+' '+NET.pend.pc.connectionState`));
 const t0=Date.now();await H.ev(`const b=${ta(1)};b.value=${JSON.stringify(ans)};b.oninput()`);for(let i=0;i<60;i++){await W(250);if(await C.ev(`return G.mode=='play'&&RPS[0]?.ok`)&&await H.ev(`return G.mode=='play'&&RPS[0]?.ok`))break}
 log('collegati in ms',Date.now()-t0);const st=`return {mode:G.mode,on:NET.on,cl:NET.cl,nome:NET.peers[0].name,ping:NET.peers[0].ping,nemici:EN.length,x:r2(PL.x),z:r2(PL.z),compagno:[r2(RPS[0].x),r2(RPS[0].z),RPS[0].state],worker:!!NET.wk}`;await W(2500);log('host',await H.ev(st));log('ospite',await C.ev(st));
 const {beast,triad,vesper,roots,ossuary,lever,ambush,plate}=await H.ev(`
   const d=DEPTHS[0],pos=c=>[c.x,c.z];
   return {beast:ARENAS.beast,triad:ARENAS.triad,...Object.fromEntries(DEPTHS.map(d=>[d.id,d.arena])),
     lever:pos(d.lever),ambush:pos(d.ambush),plate:pos(d.traps.find(t=>t.k=='A'))}`);
 const go=(P,x,z,y)=>P.ev(`PL.x=${x};PL.z=${z};PL.y=hAt(${x},${z});PL.vy=0;G.cy=PL.yaw=${y};G.cp=.2;updEnv(0,1);PL.hp=mHP();PL.inv=0;setSt(PL,'move');return 1`);
 // Il mondo segue chi ospita fin dall'ingresso. Un ospite conserva la sua ora.
 if(!await C.ev(`return isNight()&&worldHour()>=22&&S.hour==10&&EN.some(e=>e.T.night)`))throw Error('Ora iniziale del gruppo');
 await C.ev(`restAt(FIRES[0]);const it=MI.items.find(q=>q.t=='Attendi al falò');if(!it.off)throw Error('Attesa ospite');closeMenu()`);
 await W(250);
 await H.ev(`restAt(FIRES[0]);waitAtFire(6)`);await W(550);
 if(!await C.ev(`return !isNight()&&worldHour()<6.1&&!EN.some(e=>e.T.night)&&!mapPoints().some(m=>m.night)`))throw Error('Alba in gruppo');
 await H.ev(`changeHour(19.999)`);await W(650);
 if(!await C.ev(`return isNight()&&EN.some(e=>e.T.night)&&mapPoints().some(m=>m.night)`))throw Error('Tramonto in gruppo');
 await H.ev(`changeHour(10)`);await W(350);
 log('ciclo condiviso','ok');
 await C.ev(`restAt(FIRES[0]);
   const b=currentBuild();b.gear.armor=['moon','iron','thorn'];b.gear.runes=['ember','well'];
   for(const id of [...b.gear.armor,...b.gear.runes])S.f[gearFlag(id)]=1;
   wearBuild(b);closeMenu()`);
 await W(450);
 if(!await H.ev(`const r=RPS[0],code=armorCode(['moon','iron','thorn']);
   return r.kit==code&&MESH[r.mesh]?.code==code&&armorCode(S.gear.armor)==0&&!ownsGear('well')&&mFP()==60`))throw Error('Armatura remota o inventario condiviso');
 await C.ev(`restAt(FIRES[0]);wearBuild({...currentBuild(),gear:freshGear()});closeMenu()`);
 await W(450);
 if(!await H.ev("return RPS[0].kit===0&&RPS[0].mesh===RPRE[RPS[0].pid]+'sword'"))throw Error('Ripristino armatura ospite');
 log('Armatura mista remota, rune personali','ok');
 // stesso nemico visto da entrambi
 await go(H,-1.2,152,Math.PI);await go(C,1.2,152,Math.PI);await H.ev(`const e=eById(0);e.seen=1`);await W(1200);
 const en=`const e=eById(0);return e?[r2(e.x),r2(e.z),e.state,Math.round(e.hp),e.clip&&e.clip.name]:0`;log('nemico 0 host',await H.ev(en));log('nemico 0 ospite',await C.ev(en));await H.shot('coop_host');await C.shot('coop_ospite');
 // l'ospite colpisce e uccide: ceneri a entrambi
 const s0=[await H.ev('return S.souls'),await C.ev('return S.souls')];await C.ev(`hitEnemy(eById(0),40,5,{source:'spear'})`);await W(400);log('hp dopo colpo ospite',[await H.ev(`return eById(0).hp`),await C.ev(`return eById(0).hp`)]);
 const poison="return eById(0)?.ail?.poison?.value";
 if(await H.ev(poison)!==29||await C.ev(poison)!==29)throw Error('Accumulo da ospite');
 await H.ev("inflict(eById(0),'poison',75)");await W(450);
 if(!await C.ev("return afflicted(eById(0),'poison')"))throw Error('Veleno condiviso');
 log('alterazioni condivise','ok');
 await C.ev(`hitEnemy(eById(0),500,5)`);await W(500);
 log('ucciso, ceneri',{stato:[await H.ev(`return eById(0).state`),await C.ev(`return eById(0).state`)],prima:s0,dopo:[await H.ev('return S.souls'),await C.ev('return S.souls')]});
 // un nemico puntato sull'ospite lo colpisce davvero
 await go(H,0,176,0);await go(C,6,134,Math.PI);await H.ev(`const e=eById(1);e.x=6;e.z=132;e.seen=1;e.tg=RPS[0];e.tgT=99`);await W(5000);log('danni subiti da ospite',await C.ev(`return [Math.round(PL.hp),mHP()]`));log('host illeso',await H.ev(`return [Math.round(PL.hp),mHP()]`));
 // parata dell'ospite
 await C.ev(`PL.hp=mHP();setSt(PL,'move')`);await H.ev(`const e=eById(1);e.po=26;setSt(e,'chase');e.cd=0`);
 log('parata ospite',await C.ev(`let r=0;for(let i=0;i<500;i++){await new Promise(q=>setTimeout(q,12));PL.hp=mHP();const e=eById(1);if(!e)break;PL.yaw=Math.atan2(e.x-PL.x,e.z-PL.z);IN.guardM=e.state=='atk'&&e.clip&&e.clip.hit&&e.ct>e.clip.hit[0]-.1&&e.ct<e.clip.hit[1];if(e.state=='stun'){r='stordito';break}}IN.guardM=0;return r`));
 log('critico ospite',await C.ev(`const e=eById(1);PL.x=e.x;PL.z=e.z+1.5;PL.y=hAt(PL.x,PL.z);const h=e.hp;press('use');await new Promise(q=>setTimeout(q,1500));return [h,Math.round(e.hp),e.state]`));
 // magia e freccia replicate
 await C.ev(`PL.fp=60;setSt(PL,'move');press('cast')`);log('magia vista da host',await H.ev(`for(let i=0;i<60;i++){await new Promise(q=>setTimeout(q,20));if(PRJ.some(b=>b.own==2))return true}return false`));
 // cavalcatura
 await H.ev(`mountT()`);await W(700);log('cervo visto da ospite',await C.ev('return [RPS[0].mount,RPS[0].ok]'));await H.ev(`dismount()`);
 // Il controllo deve funzionare anche su chi ospita, oltre a quello locale.
 await go(H,beast.x+15,beast.z+5,-1.7);await go(C,beast.x+25,beast.z,-1.7);await W(850);
 await C.ev(`const i=G.boss.id;send({t:'hit',i,d:600,po:400});send({t:'parry',i});send({t:'crit',i})`);
 await W(450);
 if(!await H.ev(`const e=G.boss;return e.hp==e.mhp&&e.po==e.maxPo&&!e.critD&&e.tg===PL`))throw Error('Colpo o bersaglio fuori arena');
 await C.ev('mountT();if(!PL.mount)throw Error("Cervo fuori arena")');
 await go(C,beast.x+15,beast.z+5,-1.7);await W(500);
 if(await C.ev('mountT();return !!PL.mount'))throw Error('Cervo in arena attiva');
 log('controlli arena','ok');
 // boss con entrambi i giocatori
 await go(C,beast.x+15,beast.z+5,-1.7);await go(H,beast.x+17,beast.z+7,-1.7);await W(1500);const bs=`return G.boss?[G.boss.type,Math.round(G.boss.hp),Math.round(G.boss.mhp),G.boss.state,PL.inA]:0`;log('boss host',await H.ev(bs));log('boss ospite',await C.ev(bs));await C.ev(`G.lock=G.boss`);await H.ev('G.lock=G.boss');
 for(let i=0;i<14;i++){await W(500);await H.ev('PL.hp=mHP()');await C.ev('PL.hp=mHP()');if(i==8){await C.shot('boss_ospite');await H.shot('boss_host')}}
 log('boss dopo 7s',[await H.ev(bs),await C.ev(bs),await H.ev('return G.boss&&[r2(G.boss.x),r2(G.boss.z)]'),await C.ev('return G.boss&&[r2(G.boss.x),r2(G.boss.z)]')]);
 // morte dell'ospite durante il boss: il boss continua con host
 await C.ev(`PL.inv=0;setSt(PL,'move');hurtP(99999,G.boss,{})`);await W(1200);log('host vede caduta',await H.ev('return RPS[0].state'));await H.ev('PL.hp=mHP()');await W(5000);log('ospite rinato',await C.ev('return [PL.state,r2(PL.x),r2(PL.z),S.fire,!!G.boss]'));log('boss ancora attivo',await H.ev('PL.hp=mHP();return !!G.boss'));
 // muore anche host: il boss si resetta
 await H.ev(`PL.inv=0;setSt(PL,'move');hurtP(99999,G.boss,{})`);await W(8800);log('boss resettato',[await H.ev('const b=eById(201);return [!!G.boss,b.hp==b.mhp,b.state]'),await C.ev('return !!G.boss')]);
 // uccisione boss
 await go(C,beast.x+13,beast.z+4,-1.7);await go(H,beast.x+15,beast.z+6,-1.7);await W(900);await H.ev('hitEnemy(G.boss,1e6,0)');await W(900);log('boss ucciso, flag',[await H.ev('return S.f.beast'),await C.ev('return [S.f.beast,NET.wf.beast,S.stone,G.boss]')]);
 // Il terzo sigillo si ottiene con un'unica vittoria, anche colpendo i gregari dall'ospite.
 await H.ev('S.f.serin=1');await W(300);await go(C,0,-88,Math.PI);await W(300);
 await C.ev("send({t:'gate'})");await W(350);
 if(!await H.ev('return GATE.on&&!S.f.gate'))throw Error('Cancello aperto con due sigilli');
 await go(H,triad.x+9,triad.z+1,-1.57);await go(C,triad.x+9,triad.z-1,-1.57);await W(850);
 for(const p of [H,C])await p.ev('PL.inv=45;window.beforeOath=S.stone');
 for(const [phase,type] of [[1,'triadStaff'],[2,'triadBlade'],[3,'triad']]){
   for(const p of [H,C]){
     const status=await p.ev('const b=G.boss;return [b?.type,b?.ph3?3:b?.ph2?2:1,oathMembers().length,oathMembers().every(q=>q.hp==b.hp)]');
     if(status.join()!=['triad',phase,4-phase,true].join())throw Error('Giurati '+p.name+' fase '+phase+' '+status)
   }
   await C.ev(`hitEnemy(EN.find(q=>q.type=='${type}'),5500,0)`);await W(1350)
 }
 for(const p of [H,C])if(!await p.ev("return WF('triad')&&S.f.triad&&S.stone==beforeOath+3&&!oathMembers().length"))throw Error('Premio dei Giurati '+p.name);
 log('Tre Giurati in gruppo','ok');
 await go(C,0,-88,Math.PI);await W(400);await C.ev('interact()');await W(600);
 for(const p of [H,C])if(!await p.ev("return S.f.gate&&!GATE.on"))throw Error('Cancello chiuso '+p.name);
 log('cancello','aperto con tre sigilli');
 // menu non ferma il mondo; host nascosto
 await H.ev('pause()');const a=await H.ev('return G.t');await W(800);log('mondo avanza in pausa',(await H.ev('return G.t'))-a>.4);await H.shot('pausa');await H.ev('closeMenu()');
 await go(C,0,184,0);await H.ev(`nearTo(0,180)`);await W(800);log('raggiungi',await C.ev('return [r2(RPS[0].x),r2(RPS[0].z)]'));log('traffico',await H.ev(`const s=[...(await NET.peers[0].pc.getStats()).values()].find(x=>x.type=='transport');return s&&Math.round(s.bytesSent/1024)+' KB inviati'`));log('fps',[await H.ev('return Math.round(RS.fps)'),await C.ev('return [Math.round(RS.fps),NET.peers[0].ping]')]);
 // L'ospite entra da solo, attiva Oswin e lo sconfigge. Chi ospita resta fuori.
 await go(C,-24,162.6,Math.PI);
 await C.ev(`G.near=findNear();interact();if(!depthAt(PL.x))throw Error('Ingresso sotterraneo')`);
 await W(600);
 if(!await H.ev(`return !depthAt(PL.x)&&depthAt(RPS[0].x)?.id=='vesper'&&chartTarget(RPS[0]).x==-24`))throw Error('Compagno sotterraneo');
 await go(C,...plate,0);await C.ev('PL.inv=20');await W(450);
 for(const p of [H,C])if(!await p.ev("return DEPTHS[0].traps.some(t=>t.k=='A'&&t.world===S)"))throw Error('Dardi non sincronizzati');
 await go(C,...ambush,0);await C.ev('PL.inv=20');await W(650);
 for(const p of [H,C])if(!await p.ev("return DEPTHS[0].reinforcements.every(i=>eById(i))"))throw Error('Imboscata non sincronizzata');
 // L'host simula il colpo anche se vede solo la superficie.
 await H.ev(`const d=DEPTHS[0],e=eById(d.reinforcements[0]);
   if(e?.type!='knell')throw Error('Portatore assente');
   startA(e,e.T.A[0])`);
 await W(400);
 if(!await C.ev(`const e=eById(DEPTHS[0].reinforcements[0]);
     return e?.type=='knell'&&e.clip===CL.toll&&e.atk===e.T.A[0]`))throw Error('Animazione del Portatore');
 await W(610);
 if(!await C.ev("return HZ.some(h=>h.k=='ring'&&h.bounded&&h.R==8.6)"))throw Error('Onda del Portatore');
 log('Portatore del Vespro, animazione e onda','ok');
 await go(C,...lever,0);await C.ev('PL.inv=20');await W(420);
 await C.ev("G.near=findNear();if(G.near?.k!='lever')throw Error('Leva assente');interact()");
 await W(450);
 for(const p of [H,C])if(!await p.ev("return WF(DEPTHS[0].gateKey)&&!DEPTHS[0].gateCol.on"))throw Error('Scorciatoia non sincronizzata');
 log('Dardi, imboscata e leva da ospite','ok');
 await go(C,vesper.x,vesper.z+5,Math.PI);await W(850);
 if(!await C.ev(`return G.boss?.bid=='oswin'&&PL.inA`))throw Error('Oswin assente');
 if(!await H.ev(`return !G.boss&&activeBoss()`))throw Error('Arena di un altro piano');
 // Calcola il numero di colpi sulla vita in cooperativa, rispettando il limite per colpo dell'ospite.
 const defeatBoss=`const e=G.boss;for(let hp=e.mhp;hp>0;hp-=5000)hitEnemy(e,5000,0)`;
 await C.ev(defeatBoss);await W(650);
 for(const p of [H,C])if(!await p.ev(`return S.f.talBell&&WF('oswin')`))throw Error('Premio di Oswin');
 await go(C,vesper.x,vesper.z,0);
 if(!await C.ev(`G.near=findNear();interact();return !depthAt(PL.x)`))throw Error('Ritorno in superficie');
 log('sotterranei in gruppo','ok');
 // L'alba deve lasciare entrambi nell'arena fino alla fine del tentativo.
 await H.ev('changeHour(21);PL.inv=10');
 await go(H,52,-31,Math.PI);await go(C,56,-31,Math.PI);
 for(const p of [H,C])await p.ev('PL.inv=10');
 await W(900);await H.ev('changeHour(5.996)');await W(850);
 for(const p of [H,C])if(!await p.ev(`return !isNight()&&G.boss?.bid=='nivara'&&PL.inA&&arenaAt(PL)===ARENAS.nivara`))throw Error('Eclissi interrotta all’alba');
 await C.ev(defeatBoss);await W(700);
 for(const p of [H,C])if(!await p.ev(`return !G.boss&&S.f.talMoon&&WF('nivara')&&!arenaAt(PL)`))throw Error('Vittoria su Nivara');
 log('alba in arena','ok');
 // Il bersaglio, le zone pericolose e il bottino devono coincidere anche ai nuovi confini.
 for(const [id,x,z,kind,reward] of [['salmar',-284,19,'pillar','talSalt'],['eidra',0,-275,'thread','talDawn']]){
   await go(H,x-1,z,Math.PI);await go(C,x+1,z,Math.PI);
   for(const p of [H,C])await p.ev('PL.inv=12');
   await W(900);
   for(const p of [H,C])if(!await p.ev(`return PL.inA&&G.boss?.bid=='${id}'`))throw Error('Arena di '+id);
   await H.ev(`G.boss.hp=G.boss.mhp*.5;G.boss.cd=3;G.boss.state='chase'`);
   await W(980);
   for(const p of [H,C])if(!await p.ev(`return G.boss?.ph2&&HZ.some(h=>h.k=='${kind}')`))throw Error('Attacco di '+id);
   await C.ev(defeatBoss);await W(750);
   for(const p of [H,C])if(!await p.ev(`return !G.boss&&S.f.${reward}&&WF('${id}')`))throw Error('Ricompensa di '+id)
 }
 log('Saline e Alture in gruppo','ok');
 // Due combattimenti indipendenti, uno per ciascun nuovo sotterraneo.
 await go(H,roots.x,roots.z+6,Math.PI);await go(C,ossuary.x,ossuary.z+6,Math.PI);
 for(const p of [H,C])await p.ev('PL.inv=12');
 await W(1200);
 if(!await H.ev("return PL.inA&&G.boss?.bid=='malcor'")||!await C.ev("return PL.inA&&G.boss?.bid=='soren'"))throw Error('Arene separate');
 await C.ev(defeatBoss);await W(700);
 if(!await H.ev("return G.boss?.bid=='malcor'&&PL.inA&&S.f.talRime"))throw Error('Combattimento di Malcor interrotto');
 await H.ev(defeatBoss);await W(750);
 for(const p of [H,C])if(!await p.ev("return !G.boss&&S.f.talRoot&&S.f.talRime&&WF('malcor')&&WF('soren')"))throw Error('Bottino dei due regni');
 log('Radici e Ossario in parallelo','ok');
 // La scelta del singolo giocatore non deve fermare il compagno.
 for(const [p,i,id] of [[H,0,'usurp'],[C,1,'winter']]){
   const ok=await p.ev(`ending();
     const buttons=()=>document.querySelectorAll('#st-cin .bar button');
     buttons()[${i}].click();
     if(film||!live()||!S.f.film_${id})return false;
     buttons()[0].click();
     if(!buttons()[1].disabled)return false;
     buttons()[0].click();return G.mode=='play'&&NET.on`);
   if(!ok)throw Error('Epilogo in gruppo '+id)
 }
 await W(450);
 if(!await H.ev("return S.f.st_ending=='usurp'&&!film")||!await C.ev("return S.f.st_ending=='winter'&&!film"))throw Error('Scelte condivise al trono');
 log('Finali indipendenti in gruppo','ok');
 // uscita
 await H.ev(`netEnd('x')`);await W(1200);log('ospite dopo uscita',await C.ev('return [NET.on,NET.cl,G.mode,EN.length,GATE.on,document.querySelector("#tip").textContent]'));log('host dopo uscita',await H.ev('return [NET.on,G.mode,EN.length]'));
 log('errori host',H.exc);log('errori ospite',C.exc);
}catch(e){console.error('ERR',e.message);process.exitCode=1}finally{procs.forEach(p=>p.kill());setTimeout(()=>{try{fs.rmSync(tmp,{recursive:true,force:true})}catch{}process.exit()},1500)}
