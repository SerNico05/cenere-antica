/* ===== CHAT SCRITTA ===== */
const CHT={open:0,log:$('#clog'),inp:$('#cin'),box:$('#chat'),sent:''};
function chatLine(name,col,text){const d=document.createElement('div'),b=document.createElement('b');b.textContent=name+' ';b.style.color=col;d.append(b,text);CHT.log.append(d);while(CHT.log.children.length>40)CHT.log.firstChild.remove();setTimeout(()=>d.classList.add('old'),11000);CHT.log.scrollTop=1e6}
function chatOpen(){if(!NET.on)return toast('La chat funziona quando giochi in gruppo',2);CHT.open=1;IN.k={};IN.guardM=IN.heavyHeld=0;IN.buf=null;CHT.box.classList.add('open');CHT.inp.focus();CHT.log.scrollTop=1e6}
function chatClose(){if(!CHT.open)return;CHT.open=0;CHT.box.classList.remove('open');CHT.inp.blur();CHT.log.scrollTop=1e6}
function chatSend(){const x=CHT.inp.value.trim().slice(0,200);CHT.inp.value='';if(x&&NET.on){send({t:'chat',i:NET.me,x});chatLine(O.name||'Tu','#9fc0ff',x)}chatClose()}
CHT.inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.isComposing)return;if(e.code=='Enter'||e.code=='NumpadEnter'){e.preventDefault();chatSend()}else if(e.code=='Escape'){e.preventDefault();chatClose()}});
CHT.inp.addEventListener('blur',chatClose);
// al massimo 6 messaggi ogni 3 secondi per persona
function gotChat(m,L){const r=NET.cl?RPS.find(q=>q.pid===m.i):L.r;if(!r||typeof m.x!='string')return;const now=performance.now();r.cq=(r.cq||[]).filter(t=>now-t<3000);if(r.cq.length>=6)return;r.cq.push(now);const x=m.x.trim().slice(0,200);if(!x)return;chatLine(r.name,RCOL[r.pid],x);snd('ui');if(!NET.cl)send({t:'chat',i:L.pid,x},L)}

/* ===== CHAT VOCALE =====
   Le tracce audio si negoziano una volta sola all'ingresso, sul canale dati gia aperto.
   Ogni ospite manda la sua voce a chi ospita, che la ripassa agli altri. */
const VX={mic:null,on:0,out:[],mute:{},busy:0};
const voxTrack=()=>VX.mic&&VX.mic.getAudioTracks()[0]||null;
const voxVol=()=>{for(const v of VX.out){v.el.volume=clamp(O.voc===undefined?1:O.voc,0,1);v.el.muted=!!VX.mute[v.pid]}};
function voxSlot(rx,pid,L){const a=new Audio();a.autoplay=true;a.srcObject=new MediaStream([rx.track]);a.play().catch(()=>{});const v={rx,el:a,pid,L};VX.out.push(v);voxVol();return v}
function voxDrop(L){VX.out=VX.out.filter(v=>{if(v.L!==L)return true;v.el.srcObject=null;return false})}
function voxSend(){const t=voxTrack();for(const L of NET.peers)if(L.vr&&L.tx[0].sender.track!==t)L.tx[0].sender.replaceTrack(t).catch(e=>console.warn('voce',e))}
async function voxOffer(L){try{L.tx=[0,1,2].map(i=>L.pc.addTransceiver('audio',{direction:i?'sendonly':'sendrecv'}));await L.pc.setLocalDescription(await L.pc.createOffer());put(L.ev,{t:'sdp',d:L.pc.localDescription.sdp})}catch(e){console.warn('voce',e)}}
async function voxSdp(m,L){try{const pc=L.pc;if(NET.cl){await pc.setRemoteDescription({type:'offer',sdp:String(m.d)});L.tx=pc.getTransceivers();L.tx[0].direction='sendrecv';await pc.setLocalDescription(await pc.createAnswer());put(L.ev,{t:'sdp',d:pc.localDescription.sdp});L.sl=L.tx.map((t,i)=>voxSlot(t.receiver,i?-1:0,L));L.vr=1;voxMap(L)}
    else{if(pc.signalingState!='have-local-offer')return;await pc.setRemoteDescription({type:'answer',sdp:String(m.d)});voxSlot(L.tx[0].receiver,L.pid,L);L.vr=1;voxRoute()}voxSend()}catch(e){console.warn('voce',e)}}
function voxMap(L){if(L.sl&&L.vm)for(const k of[0,1])L.sl[k+1].pid=L.vm[k];voxVol()}
// chi ospita smista le voci degli altri
function voxRoute(){if(NET.cl)return;for(const L of NET.peers){if(!L.vr)continue;const o=NET.peers.filter(q=>q!==L&&q.vr);L.map=(L.map||[null,null]).map(q=>o.includes(q)?q:null);for(const q of o)if(!L.map.includes(q)){const k=L.map.indexOf(null);if(k>=0)L.map[k]=q}
    L.map.forEach((q,k)=>{const t=q&&q.r.mic==2?q.tx[0].receiver.track:null,s=L.tx[k+1].sender;if(s.track!==t)s.replaceTrack(t).catch(e=>console.warn('voce',e))});put(L.ev,{t:'vmap',m:L.map.map(q=>q?q.pid:-1)})}}
function gotMic(m,L){const r=NET.cl?RPS.find(q=>q.pid===m.i):L.r;if(!r)return;r.mic=[0,1,2].includes(m.s)?m.s:0;if(!NET.cl){send({t:'mic',i:L.pid,s:r.mic},L);voxRoute()}}
const micS=()=>VX.mic?VX.on?2:1:0;
function micSet(on){if(!VX.mic)return;VX.on=on?1:0;voxTrack().enabled=!!on;send({t:'mic',i:NET.me,s:micS()})}
function micStop(){if(VX.mic)for(const t of VX.mic.getTracks())t.stop();VX.mic=null;VX.on=0;voxSend();send({t:'mic',i:NET.me,s:0})}
async function micAsk(){if(VX.mic)return'';if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return'Questo browser non permette di usare il microfono da qui. Prova con Edge o Chrome aggiornati.';
  try{const s=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(!NET.on){s.getTracks().forEach(t=>t.stop());return'Non sei più collegato.'}VX.mic=s;s.getAudioTracks()[0].onended=()=>{micStop();toast('Il microfono si è scollegato',3)};voxSend();micSet(!O.ptt);return''}
  catch(e){return e.name=='NotAllowedError'?'Il browser ha bloccato il microfono. Consentilo dall\'icona accanto all\'indirizzo, poi riprova. Controlla anche le impostazioni sulla privacy di Windows.':e.name=='NotFoundError'?'Non trovo nessun microfono collegato.':e.name=='NotReadableError'?'Un altro programma sta usando il microfono. Chiudilo e riprova.':'Microfono non disponibile: '+e.message}}
function voxKey(down){if(!NET.on){if(down)toast('La voce funziona quando giochi in gruppo',2);return}if(!VX.mic){if(down)voiceM(closeMenu);return}if(O.ptt)micSet(down);else if(down){micSet(!VX.on);snd('ui')}}
let voxT=0;
function voxTick(dt){const on=NET.on&&G.mode!='title';if(CHT.box._on!==on){CHT.box._on=on;CHT.box.classList.toggle('hid',!on);if(!on){chatClose();CHT.log.replaceChildren();CHT.inp.value=''}}if(!on)return;voxT-=dt;if(voxT>0)return;voxT=.12;const now=performance.now();
  // il browser blocca l'audio finche non si clicca la pagina: si riprova finche parte
  if(now-(VX.pt||0)>900){VX.pt=now;for(const v of VX.out)if(v.el.paused)v.el.play().catch(()=>{})}
  for(const r of RPS){const v=VX.out.find(q=>q.pid===r.pid);let l=0;if(v&&r.mic==2)for(const s of v.rx.getSynchronizationSources())if(now+performance.timeOrigin-s.timestamp<500||now-s.timestamp<500)l=max(l,s.audioLevel||0);v&&(v.lv=l);if(l>.012)r.tk=now;const t=now-(r.tk||-1e4)<450&&!VX.mute[r.pid];r.hud.classList.toggle('talk',t);r.tag.classList.toggle('talk',t);r.hud.classList.toggle('mic',r.mic==2);}
  const s=micS(),x=s==2?'Microfono acceso':s==1?(O.ptt?'Tieni premuto per parlare':'Microfono spento'):'Attiva la voce',e=$('#vox');if(e._t!=x){e._t=x;e.children[1].textContent=x;e.className=s==2?'live':''}}
