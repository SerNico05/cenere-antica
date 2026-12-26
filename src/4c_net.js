/* ===== CO-OP FINO A 4: WebRTC diretto, nessun server di gioco =====
   Chi ospita simula il mondo e i nemici, gli altri si collegano a lui e lui ripassa i messaggi.
   Ognuno calcola da se i danni che subisce, cosi schivate e parate rispondono subito. */
const NVER=19,MAXP=4;
const NET={on:0,cl:0,me:0,peers:[],pend:null,sup:0,rx:0,wf:{},ng:0,q:0,rq:-1,tS:0,tP:0,tG:0,em:new Map(),wk:null};
const RPS=[];// compagni: 0 chi ospita, 1..3 gli altri
const WF=k=>NET.cl?NET.wf[k]:S.f[k];
const NGV=()=>NET.cl?NET.ng:S.ng;
const live=()=>G.mode=='play'||NET.on&&G.mode!='title';
const activeBoss=()=>EN.some(e=>e.bid&&e.act&&e.state!='dead');
const inFight=()=>!!G.boss&&(NET.on?!!PL.inA:true);
const coopM=T=>1+(T.boss?.95:.45)*RPS.length;
const maxPoise=T=>T.poise*(1+(T.boss?.85:.5)*RPS.length);
const enemyDamage=T=>(1+.35*NGV())*(1+(T.boss?.08:.05)*RPS.length);
// Posizione ricevuta, prima della previsione del movimento per il rendering.
const inside=(a,p,pad=0)=>hyp((p.rx??p.x)-a.x,(p.rz??p.z)-a.z)<a.r+pad;
const arenaList=Object.values(ARENAS);
const arenaAt=p=>arenaList.find(a=>inside(a,p)&&(!a.night||nightArenaOpen()));
const arenaOf=e=>e.bid&&ARENAS[BOSS[e.bid].a];
function canHit(e,p=PL,origin){
  if(e.state=='dead')return false;
  if(depthAt(e.x)!==depthAt(p.x))return false;
  if(!e.T.boss)return true;
  const a=arenaOf(e);
  return !!a&&!!e.act&&p.state!='dead'&&!p.mount&&inside(a,p)&&(origin===undefined||origin===a)
}
// Se il gruppo si divide, la barriera segue lo scontro del giocatore locale.
function focusBoss(){
  if(G.boss&&G.boss.act&&G.boss.state!='dead'&&PL.inA)return;
  let next=null;
  for(const e of EN)if(e.bid&&!e.T.oathGuard&&e.act&&e.state!='dead'&&depthAt(e.x)===depthAt(PL.x)){
    next=e;if(inside(arenaOf(e),PL))break
  }
  if(G.boss!==next){
    PL.inA=0;G.boss=next;
    if(next)showBoss(next)
  }
}
const inRange=(e,p)=>hyp(e.x-p.x,e.z-p.z)<1.9+e.T.r*1.5;
function claimCrit(e,p){
  if(e.state!='stun'||e.critD||!canHit(e,p)||p.mount||!inRange(e,p))return false;
  e.critD=1;e.critBy=p;
  e.ct=min(e.ct,RPS.length?e.clip.dur-.8:.5);
  return true
}
const tgOf=e=>e.tg&&e.tg!==PL&&e.tg.ok?e.tg:PL;
const byPid=i=>i===NET.me?PL:RPS.find(r=>r.pid===i&&r.ok)||PL;
const eById=i=>EN.find(e=>e.id===i);
const fin=(...a)=>a.every(v=>typeof v=='number'&&isFinite(v));
const r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000;
const put=(c,m)=>{if(c&&c.readyState=='open'&&c.bufferedAmount<2e5)try{c.send(JSON.stringify(m))}catch(e){}};
const send=(m,not)=>{if(NET.on)for(const L of NET.peers)if(L!==not)put(L.ev,m)};
const BID=Object.keys(BOSS),WKEYS=[...BID,'gate',...DEPTHS.map(d=>d.gateKey)];
const oathTypes=new Map(oathRoles.slice(1).map(q=>[q.id,q.type]));
const typeOf=i=>i>=300?'wolf':i>=200?oathTypes.get(i)||BID[i-200]:SP[i]&&SP[i][0];
function rescale(){
  for(const e of EN){
    const c=coopM(e.T),k=c/e.cm,po=maxPoise(e.T);
    e.hp*=k;e.mhp*=k;e.cm=c;e.po*=po/e.maxPo;e.maxPo=po;e.dm=enemyDamage(e.T)
  }
}
const cleanN=(n,i)=>String(n||'').trim().slice(0,16)||(i?'Compagno '+i:'Compagno');

/* ---------- elenco dei compagni ---------- */
const RCOL=['#ff9c8c','#9be39f','#cfaaff','#ffd480'],RPRE=['r_','g_','v_','o_'];
function addR(pid,name){remR(pid);const r=mkE({scale:1,r:.36,w:1},0,0);Object.assign(r,{pid,name:cleanN(name,pid),ok:0,q:-1,state:'move',hp:1,wp:'sword',mesh:RPRE[pid]+'sword',elk:mkE(TELK,0,0)});r.elk.mesh='elk';
  const h=document.createElement('div');h.className='mt hid';h.innerHTML='<span></span><div class="bar"><i></i></div>';h.style.color=RCOL[pid];h.querySelector('i').style.background=RCOL[pid];$('#mate').append(h);const t=document.createElement('div');t.className='mtag hid';t.textContent=r.name;t.style.color=RCOL[pid];$('#ebs').append(t);r.hud=h;r.tag=t;RPS.push(r);RPS.sort((a,b)=>a.pid-b.pid);return r}
function remR(pid){const i=RPS.findIndex(r=>r.pid===pid);if(i<0)return null;delete VX.mute[pid];const r=RPS.splice(i,1)[0];r.ok=0;r.hud.remove();r.tag.remove();for(const e of EN)if(e.tg===r)e.tg=null;return r}

/* ---------- codici d'invito ---------- */
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const pipe=async(u,T)=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(T)).arrayBuffer());
async function pack(k,d){const s=d.sdp.split('\r\n').filter(l=>!/^a=candidate:.* tcp /i.test(l)).join('\r\n');return'CENERE-'+k+'-'+b64(await pipe(new TextEncoder().encode(s),new CompressionStream('deflate-raw')))}
async function unpack(k,c){c=c.replace(/\s+/g,'');const m=c.match(/CENERE-([HG])-([\w-]+)/);if(!m)throw new Error('Codice non valido: copialo tutto, dall\'inizio alla fine.');if(m[1]!=k)throw new Error(k=='H'?'Questa è una risposta, non un invito. Ti serve il codice di chi ospita.':'Questo è un invito, non una risposta. Ti serve il codice che ti rimanda il collega.');
  try{return new TextDecoder().decode(await pipe(unb(m[2]),new DecompressionStream('deflate-raw')))}catch(e){throw new Error('Codice incompleto: copialo di nuovo per intero.')}}
const shut=L=>{clearInterval(L.try);clearTimeout(L.wait);voxDrop(L);L.dead=1;try{L.pc.close()}catch(e){}};
function mkLink(status){netClose();const pc=new RTCPeerConnection({bundlePolicy:'max-bundle',iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]}),L=NET.pend={pc,status:t=>L.say&&L.say(t),say:status,ping:0,last:performance.now()};
  L.ev=pc.createDataChannel('e',{negotiated:true,id:0});L.st=pc.createDataChannel('s',{negotiated:true,id:1,ordered:false,maxRetransmits:0});
  let n=0;for(const c of[L.ev,L.st]){c.onopen=()=>{if(++n==2&&!L.dead){clearInterval(L.try);clearTimeout(L.wait);put(L.ev,{t:'hi',v:NVER,n:O.name||''})}};c.onmessage=m=>{if(L.dead)return;let d;try{d=JSON.parse(m.data)}catch(e){return}L.last=performance.now();try{netMsg(d,L)}catch(e){console.warn('rete',e)}}}
  L.ev.onclose=()=>{if(!L.dead)lost(L,'ha chiuso il collegamento')};
  return L}
const gathered=pc=>new Promise(r=>{if(pc.iceGatheringState=='complete')return r();const t=setTimeout(r,4000);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);r()}})});
const ufr=s=>(s.match(/a=ice-ufrag:(\S+)/)||[])[1];
/* I codici viaggiano a mano, quindi uno dei due PC puo aspettare minuti. Dopo 15 s il browser smette
   di cercare l'altro e ignora gli indirizzi gia visti: un indirizzo finto (192.0.2.1, riservato agli
   esempi, non esiste) tiene viva la ricerca e quelli veri si ripresentano ogni 3 s con un nuovo numero. */
function knock(L,sdp){clearInterval(L.try);const cs=(sdp.match(/^a=candidate:.*$/gm)||[]).map(c=>c.trim().slice(2)),add=c=>L.pc.addIceCandidate({candidate:c,sdpMid:'0',sdpMLineIndex:0}).catch(()=>{});let n=0;
  L.try=setInterval(()=>{if(L.dead)return clearInterval(L.try);n++;if(n%2)add('candidate:9'+n+' 1 udp 1 192.0.2.1 '+(20000+n%20000)+' typ host generation 0');cs.forEach((c,i)=>add(c.replace(/^candidate:\S+ (\d+) udp (\d+)/i,(m,k,p)=>'candidate:'+(100000+n*50+i)+' '+k+' udp '+max(1,p-n))))},3000)}
const pubIP=s=>[...new Set((s.match(/^a=candidate:.* typ srflx.*$/gm)||[]).map(l=>l.split(' ')[4]))];
function whyNot(me,him){const a=pubIP(me),b=pubIP(him);if(!a.length)return'La tua rete sembra bloccare questo tipo di collegamento. Prova con l\'hotspot del telefono, poi crea un nuovo invito.';if(!b.length)return'La rete del collega sembra bloccare questo tipo di collegamento. Digli di provare con l\'hotspot del telefono, poi fate un nuovo invito.';
  if(a.some(x=>b.includes(x)))return'Siete sulla stessa rete, ma i due PC non si vedono: succede sulle reti aziendali e sui Wi-Fi per ospiti. Spostate uno dei due PC sull\'hotspot del telefono, poi fate un nuovo invito.';
  return'I due PC non si raggiungono ancora. Controllate che il collega abbia la finestra aperta su "Unisciti" e che nessuno usi una VPN. Se non basta, uno dei due provi con l\'hotspot del telefono e fate un nuovo invito.'}
async function netHost(status){const L=mkLink(status),pc=L.pc;await pc.setLocalDescription(await pc.createOffer());await gathered(pc);return L.code=await pack('H',pc.localDescription)}
async function netAccept(code){let sdp=await unpack('G',code);const L=NET.pend;if(!L||L.guest)return;const of=(sdp.match(/^x-inv:(\S+)/)||[])[1];sdp=sdp.replace(/^x-inv:.*\r?\n/,'');
  if(L.pc.signalingState!='have-local-offer')throw new Error('Questa risposta è già stata usata: sto ancora provando a collegarvi.');
  if(of&&of!=ufr(L.pc.localDescription.sdp))throw new Error('Questa risposta è per un invito vecchio. Manda al collega l\'invito che vedi qui sopra e fatti dare una risposta nuova.');
  await L.pc.setRemoteDescription({type:'answer',sdp});knock(L,sdp);L.status('Mi collego… può volerci fino a mezzo minuto.');L.wait=setTimeout(()=>{if(!L.dead&&NET.pend===L)L.status(whyNot(L.pc.localDescription.sdp,sdp)+' Intanto continuo a provare.')},32000)}
async function netJoin(code,status){const sdp=await unpack('H',code),L=mkLink(status),pc=L.pc;L.guest=1;NET.cl=1;await pc.setRemoteDescription({type:'offer',sdp});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);knock(L,sdp);
  return pack('G',{sdp:'x-inv:'+ufr(sdp)+'\r\n'+pc.localDescription.sdp})}
// annulla solo l'invito in corso, chi e gia dentro resta
function netClose(){if(NET.pend){shut(NET.pend);NET.pend=null}if(!NET.on)NET.cl=0}
function netStart(){NET.on=1;NET.q=0;NET.rq=-1;if(!NET.wk)try{NET.wk=new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'])));NET.wk.onmessage=()=>{if(document.hidden&&NET.on)loop(performance.now(),0)}}catch(e){}}
function lost(L,why){if(NET.pend===L){NET.pend=null;shut(L);if(!NET.on)NET.cl=0;L.status('Il collegamento si è chiuso. Servono un nuovo invito e una nuova risposta.');return}const i=NET.peers.indexOf(L);if(i<0)return;
  if(NET.cl)return netEnd(L.name+' '+why+'.');NET.peers.splice(i,1);shut(L);remR(L.pid);voxRoute();if(!NET.peers.length){micStop();NET.on=0}rescale();send({t:'left',i:L.pid});tip(L.name+' '+why+'.'+(NET.on?'':' Continui da solo.'),5)}
function netEnd(msg){if(!NET.on)return;const cl=NET.cl,P=NET.peers;send({t:'bye'});micStop();NET.on=NET.cl=NET.me=0;NET.peers=[];for(const L of P){L.dead=1;setTimeout(()=>shut(L),300)}NET.em.clear();for(const r of RPS.slice())remR(r.pid);
  if(G.mode=='title')return;if(cl){G.boss=null;GATE.on=!S.f.gate;if(PL.state!='dead')toFire(S.fire,1);else respawnAll()}else rescale();save();if(msg)tip(msg+(cl?' Sei tornato nel tuo mondo.':' Continui da solo.'),6)}

/* ---------- messaggi ---------- */
function gotHi(m,L){L.name=cleanN(m.n);if(m.v!==NVER){const t='Avete versioni diverse del gioco: usate tutti lo stesso file, quello più recente.';L.status(t);if(NET.pend===L)NET.pend=null;if(!NET.on)NET.cl=0;setTimeout(()=>shut(L),400);return}
  if(NET.cl||NET.pend!==L)return;// l'ospite aspetta "world"
  let pid=1;while(RPS.some(r=>r.pid===pid))pid++;if(pid>=MAXP){put(L.ev,{t:'full'});NET.pend=null;setTimeout(()=>shut(L),400);return}
  NET.pend=null;L.pid=pid;L.r=addR(pid,L.name);L.name=L.r.name;if(!NET.on)netStart();NET.peers.push(L);
  if(G.mode=='title'){if(!loadS())S=newS();begin()}else{rescale();closeMenu()}
  put(L.ev,{t:'world',me:pid,hour:S.hour,pl:[[0,O.name||''],...RPS.filter(r=>r.pid!==pid).map(r=>[r.pid,r.name])],ng:S.ng,f:S.fire,x:PL.x,z:PL.z,w:WKEYS.filter(k=>S.f[k])});if(S.f.elk)put(L.ev,{t:'elk'});send({t:'join',i:pid,n:L.name},L);put(L.ev,{t:'mic',i:0,s:micS()});for(const r of RPS)if(r!==L.r)put(L.ev,{t:'mic',i:r.pid,s:r.mic||0});voxOffer(L);
  tip(L.name+' è in partita.'+(RPS.length<MAXP-1?' Premi {pause} e scegli Invita un altro.':''),6)}
function gotWorld(m,L){if(!NET.cl||NET.on||!(m.me>0&&m.me<MAXP))return;NET.pend=null;NET.peers=[L];NET.me=m.me;netStart();for(const[i,n]of m.pl)if(i!==m.me&&RPRE[i])addR(i,n);L.name=(RPS.find(r=>r.pid===0)||L).name;
  NET.ng=m.ng|0;NET.hour=m.hour;NET.wf={};for(const k of m.w)if(WKEYS.includes(k))NET.wf[k]=1;if(!loadS())S=newS();const f=FIRES.find(a=>a.id==m.f)||FIRES[0];S.fires[f.id]=1;S.fire=f.id;begin();if(fin(m.x,m.z))nearTo(m.x,m.z);tip('Sei entrato nel mondo di '+L.name+'.',5);if(S.f.elk)send({t:'elk'})}
function netMsg(m,L){
  if(m.t=='hi')return gotHi(m,L);if(m.t=='world')return gotWorld(m,L);
  if(m.t=='full'){L.status('La partita è al completo: il massimo è '+MAXP+' giocatori.');NET.pend=null;NET.cl=0;shut(L);return}
  if(!NET.on||!NET.peers.includes(L))return;const from=L.r;
  switch(m.t){
   case'p':if(NET.cl)gotP(m,RPS.find(r=>r.pid===m.i));else if(gotP(m,from)){const z={...m,i:L.pid};for(const q of NET.peers)if(q!==L)put(q.st,z)}return;
   case's':if(NET.cl)gotS(m);return;
   case'chat':return gotChat(m,L);
   case'sdp':voxSdp(m,L);return;
   case'vmap':if(NET.cl&&Array.isArray(m.m)){L.vm=m.m;voxMap(L)}return;
   case'mic':return gotMic(m,L);
   case'join':if(NET.cl&&m.i!==NET.me&&RPRE[m.i]){const r=addR(m.i,m.n);rescale();tip(r.name+' è in partita.',4)}return;
   case'left':if(NET.cl){const r=remR(m.i);rescale();if(r)tip(r.name+' ha lasciato la partita.',4)}return;
   case'bye':return lost(L,'ha lasciato la partita');
   case'ping':return put(L.ev,{t:'pong',a:m.a});
   case'pong':L.ping=Math.round(performance.now()-m.a);return;
   case'shot':{const a=m.a;if(!Array.isArray(a)||!(a[0]in PCL)||!fin(...a.slice(1)))return;if(!NET.cl){a[8]=2;send(m,L)}NET.rx=1;const o=m.o;shot(...a,{life:+o.life||3,hom:+o.hom||0,g:+o.g||0,dl:+o.dl||0,src:eById(o.src),tg:m.g|0});NET.rx=0;if(a[0]=='fire')snd('fire',{x:a[1],z:a[3]});return}
   case'fx':if(!fin(m.x,m.z,m.dl)||!['quake','er'].includes(m.k))return;pfx(m.k,m.x,m.z,0,0,clamp(m.dl,0,2),0);if(!NET.cl)send(m,L);return;
   case'elk':if(!S.f.elk){S.f.elk=1;save();snd('mount');tip('Cervo Pallido condiviso dal gruppo. Premi {mount} per cavalcare.',6);if(!NET.cl)send(m,L)}return}
  if(NET.cl)switch(m.t){// ordini di chi ospita
   case'haz':{const h=m.h;if(!fin(h.x,h.z,h.R,h.d)||!['ring','pillar','pool','thread'].includes(h.k))return;
     if(h.k=='thread'&&(!fin(h.angle,h.dl,h.width)||h.R>25||h.R<=0||h.width<=0||h.width>2))return;
     NET.rx=1;haz(h);NET.rx=0;return}
   case'ev':if(Object.hasOwn(EV,m.n)){const e=eById(m.i);if(e){NET.sup=1;try{EV[m.n](e,e.atk||{d:0})}finally{NET.sup=0}}}return;
   case'kill':{const e=eById(m.i),ty=typeOf(m.i);if(!ty)return;if(e){e.hp=0;setSt(e,'dead',CL[e.T.q?'qdie':'die']);e.lift=0}if(ty in BOSS)NET.wf[ty]=1;reward(e||{T:ET[ty],type:ty,bid:ty in BOSS?ty:0,x:9e3,z:9e3,y:0});return}
   case'shortcut':{
     const d=DEPTHS.find(d=>d.id===m.id);if(d)openedShortcut(d);return}
   case'darts':{
     const t=DEPTHS.find(d=>d.id===m.id)?.traps[m.index];
     if(t?.k=='A'&&fin(m.time))armDarts(t,m.time);
     return}
   case'gateok':NET.wf.gate=1;S.f.gate=1;gateFx();return;
   case'note':tip(String(m.x).slice(0,120),3);return;
   default:return}
  const e=eById(m.i);// richieste a chi ospita
  switch(m.t){
   case'hit':if(e&&from.ok&&fin(m.d,m.po)&&canHit(e,from)){
     if(m.crit&&e.critBy!==from)return;
     if(rnd()<.6)e.tg=from;
     hitEnemy(e,clamp(m.d,0,6000),clamp(m.po,0,400),{by:from,heavy:m.h,mag:m.m,crit:m.crit,charged:!!m.charged,source:typeof m.source=='string'?m.source:undefined})
   }return;
   case'parry':if(e&&from.ok)parryE(e,from);return;
   case'crit':if(e&&from.ok)claimCrit(e,from);return;
   case'rest':if(!activeBoss()){respawnAll();const x=L.name+' riposa al falò: i nemici sono tornati.';tip(x,3);send({t:'note',x},L)}return;
   case'lever':{
     const d=DEPTHS.find(d=>d.id===m.id);
     if(d&&from.ok&&from.state!='dead')pullLever(d,from);
     return}
   case'gate':openGate();return}}
function nearTo(x,z){for(let i=0;i<10;i++){const a=i*2.4+NET.me,e={x:x+cos(a)*1.8,z:z+sin(a)*1.8,y:hAt(x,z)};collide(e,.5);if(abs(hAt(e.x,e.z)-hAt(x,z))<1.2&&hyp(e.x-x,e.z-z)<3){x=e.x;z=e.z;break}}PL.x=x;PL.z=z;PL.y=hAt(x,z);PL.vy=0;PL.kx=PL.kz=0;CAM.ty=PL.y+1.5;updEnv(0,1);G.zone=-1}
function parryE(e,p=PL){
  if(!canHit(e,p)||e.state!='atk'||!e.clip?.hit||e.atk?.nb||e.parried===e.an)return 0;
  if(hyp(e.x-p.x,e.z-p.z)>e.clip.hit[2]*e.T.scale*(e.T.reach||1)+1.5)return 0;
  e.parried=e.an;
  return breakPoise(e,e.T.boss?55:999)
}

/* ---------- posizione e posa dei compagni ---------- */
function sendP(){const p=PL,m={t:'p',i:NET.me,q:++NET.q,a:[p.x,p.y,p.z,p.yaw,p.spd||0,p.hp/mHP(),p.rp||0,p.sp||0,p.gA||0,p.lvx||0,p.lvz||0,p.ct||0,p.as||1].map(r3),s:p.state,sw:p.swim,m:p.mount?1:0,w:S.wp,kit:armorCode(S.gear.armor),c:p.clip?p.clip.name:0,o:Array.from(p.pose,r2)};for(const L of NET.peers)put(L.st,m)}
function gotP(m,r){if(!r||!Number.isInteger(m.kit)||m.kit<0||m.kit>=armorIds.length**3||!(m.q>r.q)||!Array.isArray(m.a)||m.a.length!=13||!fin(...m.a)||!Array.isArray(m.o)||m.o.length!=NP||!fin(...m.o)||!Object.hasOwn(WPN,m.w))return 0;r.q=m.q;const a=m.a,d0=r.state;r.rx=a[0];r.rz=a[2];if(m.m&&(depthAt(r.rx)||arenaAt(r)))m.m=0;r.net={x:a[0],y:a[1],z:a[2],yaw:a[3],rp:a[6],sp:a[7],gA:a[8],vx:a[9],vz:a[10],o:m.o,t:0};r.spd=a[4];r.hp=clamp(a[5],0,1);r.lvx=a[9];r.lvz=a[10];if(r.wp!=m.w){r.wp=m.w;setT(r.T,m.w)}r.mesh=wornMesh(r.pid,m.w,m.kit,!!m.sw);r.kit=m.kit;r.as=a[12];
  const c=Object.hasOwn(CL,m.c)?CL[m.c]:null;if(c!==r.clip||a[11]<r.ct-.2){r.clip=c;r.ct=a[11];r.sn=0;r.tr=[]}else r.ct=lerp(r.ct,a[11],.4);
  if(m.m&&!r.mount){r.elk.pose.set(QST);burst(a[0],a[1]+1,a[2],26,3,.8,.3,FXD.moon,0)}r.mount=m.m;r.ride=m.m?.5:0;r.state=String(m.s);if(r.state=='dead'&&d0!='dead'&&r.ok)tip(r.name+' è a terra. Tornerà dall\'ultimo falò.',4);
  if(!r.ok||hyp(r.x-a[0],r.z-a[2])>6){r.x=a[0];r.y=a[1];r.z=a[2];r.yaw=a[3];r.pose.set(m.o);r.ok=1}return 1}
function updRP(r,dt){const n=r.net;if(!r.ok||!n)return;n.t+=dt;r.time+=dt;if(n.t<.25){n.x+=n.vx*dt;n.z+=n.vz*dt}const k=1-Math.exp(-15*dt),j=1-Math.exp(-24*dt);r.x=lerp(r.x,n.x,k);r.y=lerp(r.y,n.y,k);r.z=lerp(r.z,n.z,k);r.yaw+=angDiff(r.yaw,n.yaw)*k;r.rp=(r.rp||0)+angDiff(r.rp||0,n.rp)*j;r.sp=(r.sp||0)+angDiff(r.sp||0,n.sp)*j;r.gA=lerp(r.gA||0,n.gA,j);
  for(let i=0;i<NP;i++)r.pose[i]+=(n.o[i]-r.pose[i])*j;if(r.clip){if(r.state=='atk')r.ct+=dt*r.as;if(r.clip.hit&&!r.sn&&r.state=='atk'&&r.ct>r.clip.hit[0]){r.sn=1;snd(r.wp=='gs'?'swingH':'swing',r)}}bones(r,dt);
  if(r.mount){const e=r.elk;e.x=r.x-sin(r.yaw)*.1;e.z=r.z-cos(r.yaw)*.1;e.y=r.y;e.yaw=r.yaw;e.spd=r.spd;e.time+=dt;animate(e,dt)}}

/* ---------- nemici: chi ospita manda, l'altro segue ---------- */
const SNM=['idle','home','chase','wait','atk','stag','stun','dead'];
function sendS(to){const RP=to.r,L=[];for(const e of EN){if(e.far&&!e.act)continue;const d=hyp(e.x-RP.x,e.z-RP.z);if(d>105&&!e.act)continue;L.push([e.act?-1:d,e])}L.sort((a,b)=>a[0]-b[0]);
  put(to.st,{t:'s',q:++NET.q,clock:r3(S.time),hour:S.hour,w:WKEYS.filter(k=>S.f[k]),e:L.slice(0,36).map(([,e])=>[e.id,r2(e.x),r2(e.y),r2(e.z),r2(e.yaw),Math.round(e.hp),Math.round(e.mhp),SNM.indexOf(e.state),e.clip?e.clip.name:0,r3(e.ct),r2(e.as||1),r2(e.spd||0),r2(e.mf===undefined?1:e.mf),r2(e.ms||0),e.atk?e.T.A.indexOf(e.atk):-1,e.an||0,(e.seen?1:0)|(e.act?2:0)|(e.ph2?4:0)|(e.critD?8:0)|(e.ph3?16:0)|(e.lit?32:0),...packAilments(e)])})}
function gotS(m){if(m.q<=NET.rq||!Array.isArray(m.e))return;NET.rq=m.q;if(fin(m.hour)&&m.hour>=0&&m.hour<24)changeHour(m.hour);if(fin(m.clock))NET.clockOffset=m.clock-S.time;const now=performance.now();for(const k of m.w)if(WKEYS.includes(k))NET.wf[k]=1;GATE.on=!NET.wf.gate;
  for(const a of m.e){const id=a[0],ty=typeOf(id),st=SNM[a[7]];if(!ty||!st||!fin(...a.slice(1,8),...a.slice(9)))continue;let e=NET.em.get(id);
    if(e&&e.state=='dead'&&st!='dead'){EN.splice(EN.indexOf(e),1);NET.em.delete(id);e=null}
    if(st=='dead'){if(e)e.sT=now;continue}
    if(!e){e=spawnE(ty,a[1],a[3]);e.id=id;if(ty in BOSS)e.bid=ty;else if(ET[ty].oathGuard)e.bid='triad';e.x=a[1];e.y=a[2];e.z=a[3];e.yaw=a[4];e.hp=a[5];EN.push(e);NET.em.set(id,e)}
    readAilments(e,a);e.sT=now;e.n=[a[1],a[2],a[3],a[4]];if(a[5]<e.hp-1&&!(now-(e.mine||0)<450)){e.flash=.16;e.barT=5;burst(e.x,e.y+1.1*min(e.T.scale,2),e.z,8,3.4,.5,.16,FXD.blood,9,.8);snd('hit',e)}e.hp=a[5];e.mhp=a[6];
    const c=Object.hasOwn(CL,a[8])?CL[a[8]]:null,f=a[16],was=e.state;if(st!=was||c!==e.clip||a[15]!==e.an){e.state=st;e.clip=c;e.ct=a[9];if(a[15]!==e.an){e.an=a[15];e.hit=0;e.sn=0}if(st=='stun'&&was!='stun'){snd('break',e);burst(e.x,e.y+1.2*e.T.scale,e.z,24,5,.6,.18,FXD.spark);if(hyp(e.x-PL.x,e.z-PL.z)<5+e.T.r)toast('Postura spezzata! Premi {use} per il colpo critico',2.2)}}
    else if(abs(a[9]-e.ct)>.14)e.ct=a[9];else e.ct=lerp(e.ct,a[9],.15);
    e.as=a[10];e.spd=a[11];e.mf=a[12];e.ms=a[13];e.atk=e.T.A[a[14]]||null;if(f&1&&!e.seen&&!e.T.boss)snd(e.T.q?'growl':'alert',e);e.seen=f&1;e.critD=f&8;
    if(e.bid=='triad'){
      if(ty=='triad')bindOath(e,f&16?3:f&4?2:1);
      e.lit=f&32
    }else if(f&4&&!e.ph2){snd('roar',e);if(depthAt(e.x)===depthAt(PL.x))shake(.7);burst(e.x,e.y+1.3*e.T.scale,e.z,70,9,1.1,.5,e.T.col||(e.type=='king'?FXD.ash:e.type=='serin'?FXD.moon:FXD.moss),0);const A=Math.atan2(PL.x-e.x,PL.z-e.z);if(hyp(PL.x-e.x,PL.z-e.z)<5){PL.kx+=sin(A)*14;PL.kz+=cos(A)*14}}e.ph2=f&4;
    if(e.bid&&e.T.night&&!(f&2)&&!isNight()){dismissNight(e);continue}
    if(e.bid&&!e.T.oathGuard&&f&2&&!e.act){snd('roar',e);if(inside(arenaOf(e),PL))dismount()}e.act=f&2}
  focusBoss();
  for(const[id,e]of NET.em)if(now-e.sT>1800&&e.state!='dead'){NET.em.delete(id);const i=EN.indexOf(e);if(i>=0)EN.splice(i,1);if(G.boss===e)G.boss=null;if(G.lock===e)G.lock=null}}
function cliE(e,dt){const T=e.T;if(e.state=='dead')return deadE(e,dt);e.far=0;e.time+=dt;e.t+=dt;e.flash=max(0,e.flash-dt);if(e.barT>0)e.barT-=dt;if(e.barT2>0)e.barT2-=dt;const n=e.n;if(n){const k=1-Math.exp(-13*dt);if(hyp(n[0]-e.x,n[2]-e.z)>7){e.x=n[0];e.z=n[2]}e.x=lerp(e.x,n[0],k);e.y=lerp(e.y,n[1],k);e.z=lerp(e.z,n[2],k);e.yaw+=angDiff(e.yaw,n[3])*k}
  if(e.clip){e.ct=min(e.ct+dt*(e.state=='atk'?e.as:1),e.clip.dur);const L=e.clip.leap;if(L&&e.ct>L[0]&&e.ct<L[1]){const u=(e.ct-L[0])/(L[1]-L[0]);e.lift=4*L[2]*u*(1-u)*Math.sqrt(T.scale)}else e.lift=0}else e.lift=0;
  if(e.state=='atk'&&e.clip&&e.clip.hit&&e.atk&&e.atk.d&&!e.sn&&e.ct>=e.clip.hit[0]){e.sn=1;snd(T.scale>1.2?'swingH':'swing',e)}eHit(e);phFx(e);pushP(e,PL);bodyFx(e,hyp(e.x-PL.x,e.z-PL.z));if(e.vis||T.boss||hyp(e.x-PL.x,e.z-PL.z)<30)animate(e,dt)}

/* ---------- logica comune ---------- */
function pickTg(e,dt){if(!RPS.length)return PL;e.tgT=(e.tgT||0)-dt;const a=arenaOf(e),eligible=q=>!a||inside(a,q,e.act?0:-(a.open?8:2.5));
  if(!e.tg||!eligible(e.tg)||e.tg.state=='dead'||e.state!='atk'&&e.tgT<=0){const s=q=>hyp(q.x-e.x,q.z-e.z)*(q===e.tg?.75:1)+(q.state=='dead'?1e4:!eligible(q)?5000:q.state=='sit'?60:0);let b=PL,v=s(PL);for(const r of RPS)if(r.ok){const w=s(r);if(w<v){v=w;b=r}}
  // i boss ogni tanto cambiano bersaglio, cosi nessuno resta al sicuro
  if(e.T.boss&&rnd()<.3){const L=[PL,...RPS].filter(q=>(q===PL||q.ok)&&q.state!='dead'&&eligible(q)&&hyp(q.x-e.x,q.z-e.z)<26);if(L.length)b=L[rnd(L.length)|0]}e.tg=b;e.tgT=e.T.boss?rnd(2,5):1.3}return e.tg}
function anyIn(a,pad){const q=p=>p.state!='dead'&&inside(a,p,pad);return q(PL)||RPS.some(r=>r.ok&&q(r))}
function resetBoss(e){const b=BOSS[e.bid];e.act=e.seen=e.ph2=e.growth=0;e.hp=e.mhp;e.po=e.maxPo;e.ail=null;e.poLock=e.critD=e.poT=0;e.critBy=null;e.x=b.x;e.z=b.z;e.y=hAt(b.x,b.z);e.lift=0;e.tg=null;for(const q of EN)if(q.add&&e.bid=='fenra'){q.gone=1;q.state='dead'}setSt(e,'idle');if(G.boss===e)G.boss=null;if(e.type=='triad')restoreOath(e);clearEncounter(e.bid);if(e.T.night&&!isNight())dismissNight(e)}
function eHit(e){const a=e.atk,c=e.clip,p=PL,T=e.T;if(e.state!='atk'||!a||!a.d||!c||!c.hit||e.hit||e.ct<c.hit[0]||e.ct>c.hit[1])return;const dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz);
  if(d<c.hit[2]*T.scale*(T.reach||1)+p.T.r&&(!depthAt(p.x)||losClear(p.x,p.y+1,p.z,e.x,e.y+1,e.z))&&abs(p.y-e.y-(e.lift||0)*.6)<1.5*T.scale+.5&&(d<T.r+.5||abs(angDiff(e.yaw,Math.atan2(dx,dz)))<c.hit[3])&&hurtP(a.d*e.dm*rnd(.94,1.06),e,{kb:a.kb,nb:a.nb}))e.hit=1}
function pushP(e,p){if(p.state=='roll'||p.state=='dead'||e.lift>.4||e.bid&&!inside(arenaOf(e),p))return;const T=e.T,big=T.boss||T.scale>2,dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz),m=T.r*.9+p.T.r;if(d>=m||d<.01||p.y>=e.y+1.5*T.scale)return;const q=m-d;let k=NET.cl||big?1:.3;if(p!==PL){if(big)return;k=0}e.x-=dx/d*q*(1-k);e.z-=dz/d*q*(1-k);if(p===PL){p.x+=dx/d*q*k;p.z+=dz/d*q*k}}
function phFx(e){if(!e.ph2||rnd()>.5)return;const T=e.T,g=T.col||(e.type=='serin'?PCL.moon:e.type=='king'?PCL.fire:FXD.moss);emit(e.x+rnd(-.5,.5)*T.scale,e.y+rnd(.3,1.6)*T.scale,e.z+rnd(-.5,.5)*T.scale,0,rnd(.5,1.5),0,.7,.35,...g)}
function bodyFx(e,d){const T=e.T;if(T.q){const k=.6*T.scale,s=sin(e.yaw)*k,c=cos(e.yaw)*k;e.tilt=lerp(e.tilt||0,clamp((hAt(e.x-s,e.z-c)-hAt(e.x+s,e.z+c))/(2*k),-.5,.5),.12)}if(T.shield){e.gA=lerp(e.gA||0,(e.state=='wait'||e.state=='chase')&&d<7?1:0,.12);e.poseFx=poseG}}
function deadE(e,dt){const T=e.T;e.t+=dt;e.ct+=dt;if(e.t>1.5){e.dis=min(1,(e.t-1.5)/1.4);if(rnd()<.6)emit(e.x+rnd(-.6,.6)*T.scale,e.y+rnd(.1,.5)*T.scale,e.z+rnd(-.6,.6)*T.scale,0,rnd(.5,1.8),0,1,.2,1,.45,.12)}if(e.dis>=1){e.gone=1;NET.em.delete(e.id)}else animate(e,dt);e.flash=0}
const runEV=(n,e,a)=>{send({t:'ev',n,i:e.id});EV[n](e,a)};
function gateFx(){GATE.on=false;snd('break');snd('win');shake(.6);for(let i=0;i<90;i++)emit(rnd(-6,6),14+rnd(9),-92,rnd(-1,1),rnd(0,3),rnd(1,5),rnd(.8,2),.5,1,.6,.2);big('IL CANCELLO CEDE','Rocca Cinerea',3,'#e8b45a');save()}
function openGate(){if(NET.cl||S.f.gate||!hasSeals())return;S.f.gate=1;send({t:'gateok'});gateFx()}

function netTick(dt){if(!NET.on)return;const now=performance.now();for(const L of NET.peers.slice())if(now-L.last>12000)lost(L,'ha perso la connessione');if(!NET.on)return;for(const r of RPS)updRP(r,dt);if(G.mode=='title')return;
  NET.tP+=dt;if(NET.tP>.033){NET.tP=0;sendP()}if(!NET.cl){NET.tS+=dt;if(NET.tS>.05){NET.tS=0;for(const L of NET.peers)if(L.r.ok)sendS(L)}}NET.tG+=dt;if(NET.tG>2){NET.tG=0;send({t:'ping',a:now})}}
