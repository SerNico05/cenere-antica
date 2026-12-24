/* ===== AUDIO PROCEDURALE ===== */
let AC=null,MG,SG,MU,NB;
function initAudio(){if(AC){if(AC.state=='suspended')AC.resume();return}try{AC=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return}
  MG=AC.createGain();const cp=AC.createDynamicsCompressor();MG.connect(cp);cp.connect(AC.destination);SG=AC.createGain();SG.connect(MG);MU=AC.createGain();MU.connect(MG);
  NB=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=NB.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const w=AC.createBufferSource();w.buffer=NB;w.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=320;f.Q.value=.6;const g=AC.createGain();g.gain.value=.05;const l=AC.createOscillator(),lg=AC.createGain();l.frequency.value=.09;lg.gain.value=170;l.connect(lg);lg.connect(f.frequency);l.start();w.connect(f);f.connect(g);g.connect(SG);w.start();setVol()}
const setVol=()=>{if(AC){MG.gain.value=O.vol;MU.gain.value=O.mus*.5}};
function nz(t,dur,v,f0,f1,q=1,type='bandpass'){const s=AC.createBufferSource();s.buffer=NB;const f=AC.createBiquadFilter();f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(max(20,f1),t+dur);const g=AC.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+min(.02,dur*.2));g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f);f.connect(g);g.connect(SG);s.start(t,rnd(1));s.stop(t+dur+.02)}
function tn(t,dur,v,f0,f1,type='sine',out=SG,at=.005){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(15,f1),t+dur);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(out);o.start(t);o.stop(t+dur+.02)}
const SFX={
 swing(t,v){nz(t,.2,.35*v,700,2600,1.4)},swingH(t,v){nz(t,.36,.5*v,260,1300,1.2)},
 hit(t,v){nz(t,.14,.6*v,1800,300,.8);tn(t,.16,.5*v,150,50)},crit(t,v){nz(t,.35,.8*v,2600,200,.7);tn(t,.5,.8*v,120,32);tn(t,.5,.12*v,1500,700,'triangle')},
 block(t,v){for(const f of[620,1130,1790])tn(t,.16,.12*v,f,f*.9,'square');nz(t,.09,.4*v,2600,900)},parry(t,v){for(const f of[1240,1870,2790,3520])tn(t,.75,.13*v,f,f*.985,'triangle');nz(t,.12,.5*v,5200,2200)},
 break(t,v){tn(t,.6,.5*v,210,48,'sawtooth');for(const f of[880,1320])tn(t,.6,.12*v,f,f*.7,'triangle')},
 hurt(t,v){nz(t,.2,.6*v,900,180,.7);tn(t,.22,.45*v,190,65,'triangle')},roll(t,v){nz(t,.3,.28*v,380,170,.8)},step(t,v){nz(t,.07,.1*v,rnd(260,420),140,1)},land(t,v){nz(t,.12,.25*v,300,90,.8);tn(t,.12,.25*v,90,40)},splash(t,v){nz(t,.2,.16*v,1500,500,.8)},
 heal(t,v){for(const[i,f]of[523,659,784,1046].entries())tn(t+i*.07,.8,.09*v,f,f,'sine',SG,.04)},cast(t,v){tn(t,.5,.13*v,420,940,'triangle');nz(t,.4,.16*v,1800,4200,3)},fire(t,v){nz(t,.55,.5*v,300,1300,.7);tn(t,.3,.2*v,95,170,'sawtooth')},
 boom(t,v){nz(t,.55,.7*v,900,70,.5,'lowpass');tn(t,.45,.6*v,95,28)},slam(t,v){nz(t,.6,.9*v,600,50,.5,'lowpass');tn(t,.55,.9*v,80,24)},bow(t,v){tn(t,.12,.3*v,340,120,'triangle');nz(t,.16,.2*v,2400,900,2)},
 die(t,v){nz(t,.9,.25*v,900,140,1);tn(t,.7,.14*v,170,48,'sawtooth')},alert(t,v){tn(t,.28,.1*v,130,175,'sawtooth')},growl(t,v){tn(t,.5,.22*v,82,58,'sawtooth');nz(t,.5,.16*v,300,160,2)},
 roar(t,v){for(const k of[1,1.06,1.51])tn(t,1.7,.28*v,92*k,40*k,'sawtooth',SG,.2);nz(t,1.7,.6*v,520,130,.6)},charge(t,v){tn(t,.3,.14*v,700,1400,'triangle')},mount(t,v){for(const[i,f]of[392,587,880].entries())tn(t+i*.06,.9,.08*v,f,f*1.005,'sine',SG,.05)},
 item(t,v){for(const[i,f]of[659,988].entries())tn(t+i*.09,.7,.11*v,f,f,'sine',SG,.01)},ui(t,v){tn(t,.07,.06*v,520,440,'triangle')},ok(t,v){tn(t,.25,.09*v,440,660,'triangle')},
 fireon(t,v){nz(t,1.6,.5*v,180,1500,.6);for(const f of[146.8,220,293.7,440])tn(t+.1,3,.1*v,f,f,'triangle',SG,.4)},win(t,v){for(const[i,f]of[146.8,220,293.7,349.2,440].entries())tn(t+i*.11,4.5,.13*v,f,f,'triangle',SG,.3)},death(t,v){for(const f of[73.4,110,116.5,146.8])tn(t,4,.2*v,f,f*.94,'sawtooth',SG,.5);nz(t,2.6,.3*v,300,60,.5,'lowpass')}};
const SL={};
function snd(k,e){if(!AC||AC.state!='running')return;const t=AC.currentTime;if(SL[k]&&t-SL[k]<.035)return;SL[k]=t;let v=1;if(e){const d=hyp(e.x-PL.x,e.z-PL.z);v=1/(1+d*d*.006);if(v<.04)return}SFX[k](t,v)}
// musica generativa: pad lenti in esplorazione, ostinato nei boss
const MUS={t:0,b:0};
function padN(f,t,d,v,cut){const g=AC.createGain(),fl=AC.createBiquadFilter();fl.type='lowpass';fl.frequency.value=cut;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+d*.35);g.gain.linearRampToValueAtTime(.0001,t+d);fl.connect(g);g.connect(MU);for(const x of[.996,1.004]){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f*x;o.connect(fl);o.start(t);o.stop(t+d+.05)}}
function music(){if(!AC||AC.state!='running'||O.mus<=0)return;const t=AC.currentTime,N=s=>73.42*Math.pow(2,s/12);
  if(G.boss&&G.mode!='title'){if(MUS.m!='b'){MUS.m='b';MUS.t=t+.1;MUS.b=0}const st=G.boss.ph2?.19:.225;while(MUS.t<t+.35){const b=MUS.b,T=MUS.t,ch=[0,0,-4,-2,0,0,3,1][(b/16|0)%8];
      if(b%2==0||G.boss.ph2)tn(T,.2,.2,N(ch+[0,0,12,0,7,0,12,3][b%8]),N(ch),'sawtooth',MU);if(b%8==0||b%8==5){tn(T,.28,.9,120,34,'sine',MU)}if(b%16==12){tn(T,.3,.5,90,40,'triangle',MU)}
      if(b%16==0)for(const s of[12,15,19,24])padN(N(ch+s),T,st*17,.1,900);if(b%32==20)padN(N(ch+31),T,st*12,.09,1500);MUS.b++;MUS.t+=st}}
  else{if(MUS.m!='e'){MUS.m='e';MUS.t=t+1;MUS.b=0}if(MUS.t<t+.3){const r=[0,-2,3,-4][G.zone>0?G.zone-1:0]||0,c=[[0,7,15],[-4,8,15],[3,10,19],[-2,10,17],[0,7,14],[5,12,20]][MUS.b++%6];for(const s of c)padN(N(r+s+12),MUS.t,9,.085,G.combat?700:480);if(rnd()<.6)for(let i=0;i<3;i++)tn(MUS.t+2+i*rnd(.5,1.1),2.6,.07,N(r+24+[0,3,7,10,12][rnd(5)|0]),N(r+24),'sine',MU,.02);MUS.t+=6.6}}}

/* ===== HUD ===== */
let toastQ=0,tipT=0,bigT=0,zoneTm=0;
const tipEl=$('#tip'),bigEl=$('#big'),zoneEl=$('#zone');
function tip(t,s=4){bindHint(tipEl,t);tipEl.style.opacity=1;tipT=s}
const toast=(t,s=2)=>tip(t,s);
function big(t,sub='',s=3,c='#e8cf8a'){bigEl.style.color=c;bigEl.textContent=t;if(sub){const e=document.createElement('small');e.textContent=sub;bigEl.append(e)}bigEl.style.opacity=1;bigT=s}
function zoneT(t){zoneEl.textContent=t;zoneEl.style.opacity=1;zoneTm=3}
const fade=v=>{$('#fade').style.opacity=v};
const bossEl=$('#boss');function showBoss(e){bossEl.classList.remove('hid');bossEl.children[0].textContent=e.T.n}
const EBS=[];for(let i=0;i<8;i++){const d=document.createElement('div');d.className='eb hid';d.innerHTML='<i></i><s></s>';$('#ebs').append(d);EBS.push(d)}
const HB={h:$('#bh i'),hb:$('#bh b'),f:$('#bf i'),s:$('#bs i'),d:1,bd:1};const lockEl=$('#lock'),prEl=$('#prompt'),cc=$('#comp').getContext('2d');let barW=0,eqS='',soS='',prS='',soV=0;
const sx=(e,v)=>{v=clamp(v,0,1).toFixed(3);if(e._v!==v){e._v=v;e.style.transform=`scaleX(${v})`}};
const skyClock=$('#skyClock');
function hud(dt){const p=PL;
  const hNow=worldHour(),clock=dayPhase(hNow)+'  ·  '+hourLabel(hNow);
  if(skyClock.textContent!=clock){
    skyClock.textContent=clock;skyClock.classList.toggle('moon',isNight(hNow))
  }
  if(tipT>0&&(tipT-=dt)<=0)tipEl.style.opacity=0;if(bigT>0&&(bigT-=dt)<=0)bigEl.style.opacity=0;if(p.state=='dead'&&p.deadAt&&bigEl.lastElementChild){const n=max(1,Math.ceil((5000-performance.now()+p.deadAt)/1000)),t='Torni al falò tra '+n;if(bigEl._c!=t)bigEl.lastElementChild.textContent=bigEl._c=t}if(zoneTm>0&&(zoneTm-=dt)<=0)zoneEl.style.opacity=0;
  const r=p.hp/mHP();HB.d=HB.d<r?r:max(r,HB.d-dt*.35);sx(HB.h,r);sx(HB.hb,HB.d);sx(HB.f,p.fp/mFP());sx(HB.s,p.st/mST());
  if(frameN%30==1||barW!=mHP()){barW=mHP();$('#bh').style.width=min(innerWidth*.42,90+mHP()*.62)+'px';$('#bf').style.width=min(innerWidth*.3,80+mFP()*1.3)+'px';$('#bs').style.width=min(innerWidth*.36,90+mST()*1.5)+'px'}
  const h=p.hurtT>0?p.hurtT*1.3:r<.25&&p.state!='dead'?.28+.12*sin(G.t*4):0;sx.h!==h&&($('#hurt').style.opacity=sx.h=h);
  const air=$('#air');air.classList.toggle('hid',!p.swim);if(p.swim)sx(air.firstElementChild,p.air);
  const eq=p.swim?`<div><span class="k" data-action="dive"></span>Immergiti</div><div><span class="k" data-action="jump"></span>Risali</div><div>Fiato · ${Math.ceil(p.air*100)}%</div>`:`<div><span class="k" data-action="heal"></span>Fiaschetta × ${p.fl}</div><div><span class="k" data-action="cast"></span>Palla di brace</div><div><span class="k" data-action="swap"></span>${WPN[S.wp].n}${S.up?' +'+S.up:''}${S.wp2?`<span style="opacity:.6"> / ${WPN[S.wp2].n}</span>`:''}</div>`;if(eq!=eqS){
    $('#equip').innerHTML=eqS=eq;
    for(const k of $('#equip').querySelectorAll('.k'))bindHint(k,'{'+k.dataset.action+'}')
  }
  soV+=(S.souls-soV)*min(1,dt*7);if(abs(soV-S.souls)<1)soV=S.souls;const so=Math.round(soV).toLocaleString('it');if(so!=soS)$('#souls span').textContent=soS=so;
  const pr=G.near&&!G.lockPrompt?G.near.t:'';if(pr!=prS){prS=pr;prEl.classList.toggle('hid',!pr);prEl.innerHTML='<b></b>';bindHint(prEl.firstChild,'{use}');prEl.append(pr)}
  const b=G.boss;if(b){
    if(b.type=='triad'){
      const phase=b.ph3?2:b.ph2?1:0;
      const title=b.T.n+' · '+['I','II','III'][phase]+' · '+oathPhases[phase];
      if(bossEl.children[0].textContent!==title)bossEl.children[0].textContent=title
    }
    const q=b.hp/b.mhp;HB.bd=HB.bd<q?q:max(q,HB.bd-dt*.25);sx(bossEl.querySelector('i'),q);sx(bossEl.querySelector('.bar b'),HB.bd);const n=b.barT2>0?b.dmgN:'';if(bossEl._n!==n)bossEl.children[1].textContent=bossEl._n=n}else if(!bossEl.classList.contains('hid')){bossEl.classList.add('hid');HB.bd=1}
  let k=0;for(const e of EN){if(k>=8)break;if(e===b||e.state=='dead'&&!(e.barT2>0)||!(e.barT>0||e===G.lock)||!e.vis)continue;const s=project(e.x,e.y+(e.lift||0)+(e.T.q?1.35:1.95)*e.T.scale,e.z);if(!s)continue;const d=EBS[k++];d.classList.remove('hid');d.style.transform=`translate(${s[0]|0}px,${s[1]|0}px)`;sx(d.children[0],e.hp/e.mhp);const n=e.barT2>0?e.dmgN:'';if(d._n!==n)d.children[1].textContent=d._n=n}for(;k<8;k++)EBS[k].classList.add('hid');
  mateHud();
  const L=G.lock,s=L&&project(L.x,L.y+(L.lift||0)+(L.T.q?.8:1.15)*L.T.scale,L.z);lockEl.classList.toggle('hid',!s);if(s)lockEl.style.transform=`translate(${s[0]|0}px,${s[1]|0}px)`;
  if(frameN%3==0){cc.clearRect(0,0,420,34);cc.textAlign='center';const put=(a,f)=>{const o=-angDiff(G.cy,a);if(abs(o)<1.25){cc.globalAlpha=1-abs(o)/1.35;f(210+o*160)}};cc.fillStyle='#0009';cc.globalAlpha=1;cc.fillRect(20,23,380,1);cc.fillStyle='#e9dfc9';cc.font='17px Georgia';for(const[n,a]of[['N',PI],['E',PI/2],['S',0],['O',-PI/2]])put(a,x=>cc.fillText(n,x,18));
    const mk=(x,z,c,r)=>put(Math.atan2(x-p.x,z-p.z),X=>{cc.fillStyle=c;cc.beginPath();cc.moveTo(X,23-r);cc.lineTo(X+r,23);cc.lineTo(X,23+r);cc.lineTo(X-r,23);cc.fill()});for(const f of FIRES)if(S.fires[f.id]&&hyp(f.x-p.x,f.z-p.z)<120)mk(f.x,f.z,'#e8a53c',4);for(const g of goals())mk(g[0],g[1],'#d0453a',6);const mark=(a,c,r)=>{const m=chartTarget(a);if(m)mk(m.x,m.z,c,r)};
    mark(S.pin,mapMint,7);mark(S.drop,'#9fe070',5);for(const r of RPS)if(r.ok)mark(r,RCOL[r.pid],6);cc.globalAlpha=1}
  if(O.fps&&frameN%20==0)$('#fps').textContent=`${Math.round(RS.fps)} fps  ${cv.width}×${cv.height}`}
const goals=()=>{
  const room=depthAt(PL.x);
  if(room){
    if(WF(room.boss))return [[room.arena.x,room.arena.z,'Ritorno in superficie']];
    return S.fires[room.id]?[]:[[room.hearth.x,room.hearth.z,'Accendi il falò']]
  }
  const g=[];if(!WF('beast'))g.push([ARENAS.beast.x,ARENAS.beast.z,'Bestia del Muschio']);if(!WF('serin'))g.push([ARENAS.serin.x,ARENAS.serin.z,'Lama della Luna']);if(!WF('triad')&&!WF('gate'))g.push([ARENAS.triad.x,ARENAS.triad.z,ET.triad.n]);if(!g.length&&!WF('king'))g.push(WF('gate')?[0,-182,'Re di Cenere']:[0,-90,'Cancello della Rocca']);return g};

/* ===== MENU ===== */
const mEl=$('#menu'),mList=mEl.querySelector('.list');let MI=null;
function menu(title,sub,items,o={}){mEl.querySelectorAll('.ext').forEach(e=>e.remove());if(o.ext)mList.before(o.ext);const keep=MI&&MI.title==title?MI.i:0;MI={title,items,i:0,back:o.back,cls:o.cls||''};mEl.className=o.cls||'';mEl.querySelector('h1').innerHTML=title;bindHint(mEl.querySelector('.sub'),sub||'');mList.innerHTML='';
  const single=items.length==1;
  const nav=(single?'':'{filters} Scegli   ·   ')+'{accept} Conferma';
  bindHint($('#menuPad'),['',nav+(o.back&&!(single&&o.back===items[0].f)?'   ·   {back} Indietro':'')]);
  items.forEach((it,i)=>{const b=document.createElement('button');const name=document.createElement('span');bindHint(name,it.t);b.append(name);
    if(it.r){const s=document.createElement('span');s.className='value';bindHint(s,it.r);b.append(s)}if(it.off)b.classList.add('off');b.onmouseenter=()=>{if(!GP.layout)sel(i)};b.onclick=()=>{sel(i);act()};mList.append(b)});sel(min(keep,items.length-1));$('#hud').style.opacity=0;if(G.mode=='play'){G.mode='menu';unlock()}}
function sel(i){if(!MI)return;const n=MI.items.length;MI.i=(i+n)%n;[...mList.children].forEach((b,k)=>b.classList.toggle('on',k==MI.i));const b=mList.children[MI.i];b&&b.scrollIntoView({block:'nearest'})}
function act(){const it=MI&&MI.items[MI.i];if(!it)return;if(it.off){snd('block');return}snd('ok');it.f()}
function closeMenu(){$('#hud').style.opacity=1;mEl.className='hid';MI=null;if(G.mode!='play'){G.mode='play';lockP()}IN.buf=null;IN.guard=IN.sprint=IN.heavyHeld=0;IN.k={};if(PL.state=='sit')setSt(PL,'move')}
const CTRL=[`{move} muoviti · Mouse o frecce per la visuale
{roll} schiva, tieni premuto per correre · {jump} salta
In acqua · {dive} scendi · {jump} risali · {use} raccogli
{light} (J) attacca · {heavy} (K) carica il colpo
{guard} (L) para · {lock} aggancia · Rotella cambia bersaglio
{heal} Fiaschetta · {cast} Palla di brace · {mount} Cervo · {swap} cambia arma
{use} interagisci o colpo critico · {map} mappa · {book} Cronaca · {pause} pausa
Mappa · rotella per lo zoom, trascina, clic per segnare una meta
In gruppo · {chat} chat scritta · {voice} microfono`,
`{move} muoviti · {look} visuale o cambio bersaglio
{roll} schiva, tieni premuto per correre · {jump} salta
In acqua · {dive} scendi · {jump} risali · {use} raccogli
{light} attacca · {heavy} colpo pesante, tieni premuto per caricarlo
{guard} para · Premi {lock} per agganciare il bersaglio
{use} interagisci o colpo critico · {heal} Fiaschetta · {cast} Palla di brace
{mount} Cervo · {swap} cambia arma · {book} Cronaca
{map} mappa · {pause} pausa · {filters} scorri i menu
In gruppo · Premi {chat} per la chat scritta · {voice} microfono`];
function titleMenu(){G.mode='title';$('#hud').classList.add('hid');const it=[];if(hasSave())it.push({t:'Continua',f:()=>{loadS();begin()}});it.push({t:'Nuova partita',f:()=>{if(hasSave())menu('Ricominciare?','La partita salvata verrà cancellata.',[{t:'No, torna indietro',f:titleMenu},{t:'Sì, nuova partita',f:()=>{S=newS();begin()}}],{cls:'title'});else{S=newS();begin()}}},{t:'Gioca con altri',f:()=>coopM_(titleMenu)},{t:'Opzioni',f:()=>options(titleMenu)},{t:'Comandi',f:()=>menu('Comandi',CTRL,[{t:'Indietro',f:titleMenu}],{back:titleMenu})});menu('CENERE<br>ANTICA','Tre Sigilli. Un cancello. Un re che non vuole spegnersi.',it,{cls:'title'})}
function begin(){LIFE++;G.gateFilm=0;initAudio();G.zone=-1;G.mode='play';G.boss=null;PL.dis=0;for(const k in BOSS)if(S.f[k]&&BOSS[k].wp)addWp(BOSS[k].wp);toFire(S.fire,!NET.cl);updEnv(0,1);$('#hud').classList.remove('hid');HB.d=1;soV=S.souls;GATE.on=!WF('gate');if(NET.cl){EN=[];NET.em.clear();PRJ.length=HZ.length=0;G.boss=G.lock=null}closeMenu();lockP();save()}
function pause(){if(G.mode!='play')return;menu('Pausa',NET.on?`Siete in ${RPS.length+1}: il mondo non si ferma.`+(NET.cl?' Solo chi ospita può invitare altri.':''):'',[{t:'Riprendi',f:closeMenu},...(NET.on?[...RPS.map(r=>({t:'Raggiungi '+r.name,off:inFight()||!r.ok||r.state=='dead'||PL.state=='dead',f:()=>{dismount();closeMenu();nearTo(r.x,r.z)}})),...(NET.cl?[]:[{t:'Invita un altro',r:`${RPS.length+1} di ${MAXP}`,off:RPS.length>=MAXP-1,f:()=>hostM(pauseM)}]),{t:'Chat vocale',r:['non attiva','spento','acceso'][micS()],f:()=>voiceM(pauseM)},{t:NET.cl?'Lascia il gruppo':'Sciogli il gruppo',f:()=>{closeMenu();netEnd('Collegamento chiuso.')}}]:[{t:'Invita un collega',off:!!G.boss,f:()=>hostM(pauseM)}]),{t:'Opzioni',f:()=>options(pauseM)},{t:'Comandi',f:()=>menu('Comandi',CTRL,[{t:'Indietro',f:pauseM}],{back:pauseM})},{t:document.fullscreenElement?'Esci da schermo intero':'Schermo intero',f:()=>{fullS();closeMenu()}},{t:'Salva e torna al titolo',off:inFight(),f:()=>{save();netEnd();titleMenu()}}],{back:closeMenu})}
const pauseM=()=>{G.mode='play';pause()};
const fullS=()=>{try{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}};
function options(back){const r=()=>options(back),pc=v=>Math.round(v*100)+'%',cyc=(v,s,m)=>{v=Math.round((v+s)*100)/100;return v>m+.001?0:v};
  menu('Opzioni',QL[O.q].desc,[{t:'Grafica',r:QL[O.q].n,f:()=>{setQ((O.q+1)%QL.length);r()}},{t:'Adatta da sola per restare fluida',r:O.auto?'Sì':'No',f:()=>{O.auto=O.auto?0:1;setQ(O.q);r()}},{t:'Volume effetti',r:pc(O.vol),f:()=>{O.vol=cyc(O.vol,.1,1);setVol();saveO();r()}},{t:'Volume musica',r:pc(O.mus),f:()=>{O.mus=cyc(O.mus,.1,1);setVol();saveO();r()}},{t:'Sensibilità visuale',r:pc(O.sens),f:()=>{O.sens=O.sens>=2?.4:Math.round((O.sens+.2)*10)/10;saveO();r()}},{t:'Inverti asse verticale',r:O.inv?'Sì':'No',f:()=>{O.inv=O.inv?0:1;saveO();r()}},{t:'Simboli controller',r:O.padStyle=='ps'?'PlayStation':O.padStyle=='xbox'?'Xbox':'Automatici',f:()=>{
    O.padStyle=O.padStyle=='xbox'?'ps':O.padStyle=='ps'?'auto':'xbox';saveO();
    if(GP.layout)setLayout(padLayout());r()
  }},{t:'Scene automatiche',r:O.films===0?'No':'Sì',f:()=>{O.films=O.films===0?1:0;saveO();r()}},{t:'Mostra FPS',r:O.fps?'Sì':'No',f:()=>{O.fps=O.fps?0:1;$('#fps').textContent='';saveO();r()}},{t:'Schermo intero',r:document.fullscreenElement?'Sì':'No',f:()=>{fullS();setTimeout(r,250)}},{t:'Indietro',f:back}],{back})}
function restAt(f){S.fire=f.id;toFire(f.id);if(NET.cl)send({t:'rest'});else if(NET.on&&!activeBoss()){respawnAll();send({t:'note',x:cleanN(O.name)+' riposa al falò: i nemici sono tornati.'})}PL.yaw=Math.atan2(f.x-PL.x,f.z-PL.z);setSt(PL,'sit',CL.sit);save();snd('fire');fireMenu(f)}
function fireMenu(f){const b=()=>fireMenu(f),c=xpCost();menu(f.n,`Livello ${lvl()}   Ceneri ${S.souls.toLocaleString('it')}`,[{t:'Sali di livello',r:`costo ${c}`,f:()=>levelM(b)},{t:'Potenzia l\'arma',r:`pietre ${S.stone}`,f:()=>forgeM(b)},{t:'Cambia arma',r:WPN[S.wp].n,f:()=>weapM(b)},{t:'Viaggia',f:()=>travelM(b)},
  {t:'Attendi al falò',r:NET.cl?'Solo chi ospita':activeBoss()?'Scontro in corso':hourLabel(),off:NET.cl||activeBoss(),f:()=>timeMenu(b)},
  {t:'Alzati',f:closeMenu}],{back:closeMenu})}
function levelM(b){const c=xpCost(),no=S.souls<c,up=k=>()=>{S.souls-=c;S.lv[k]++;PL.hp=mHP();PL.st=mST();PL.fp=mFP();save();levelM(b)};menu('Sali di livello',`Livello ${lvl()}   Ceneri ${S.souls.toLocaleString('it')}   Prossimo livello: ${c}`,[{t:`Vigore  ${S.lv.vig}`,r:`Vita ${mHP()}`,off:no,f:up('vig')},{t:`Tempra  ${S.lv.tem}`,r:`Vigore fisico ${mST()}`,off:no,f:up('tem')},{t:`Forza  ${S.lv.frz}`,r:`Danno ${Math.round(pDmg())}`,off:no,f:up('frz')},{t:`Arcano  ${S.lv.arc}`,r:`Mana ${mFP()}, brace ${Math.round(pSp())}`,off:no,f:up('arc')},{t:'Indietro',f:b}],{back:b})}
function forgeM(b){const n=S.up+1,mx=S.up>=8;menu('Forgia',mx?'L\'arma ha raggiunto il suo apice.':`Da +${S.up} a +${n}: danno da ${Math.round(pDmg())} a ${Math.round(pDmg()/(1+.13*S.up)*(1+.13*n))}. Vale per tutte le armi.\nPietre possedute: ${S.stone}`,[{t:'Potenzia',r:mx?'':`${n} ${n>1?'pietre':'pietra'}`,off:mx||S.stone<n,f:()=>{S.stone-=n;S.up++;snd('parry');save();forgeM(b)}},{t:'Indietro',f:b}],{back:b})}
function weapM(b){menu('Armi','Con {swap} passi al volo fra le ultime due. Il danno tiene conto di Forza e forgia.',S.wps.map(k=>({t:WPN[k].n+(k==S.wp?'  (in uso)':k==S.wp2?'  ({swap})':''),r:`Danno ${wDmg(k)}. ${WPN[k].d}`,f:()=>{if(k!=S.wp){S.wp2=S.wp;S.wp=k}PL.mesh=WPN[k].mesh;save();weapM(b)}})).concat({t:'Indietro',f:b}),{back:b})}
function travelM(b){menu('Viaggia','Scegli un falò già acceso.',FIRES.filter(f=>S.fires[f.id]).map(f=>({t:f.n,r:f.id==S.fire?'sei qui':'',off:f.id==S.fire,f:()=>{fade(1);mEl.className='hid';MI=null;setTimeout(()=>{toFire(f.id);updEnv(0,1);G.zone=-1;save();closeMenu();fade(0)},600)}})).concat({t:'Indietro',f:b}),{back:b})}
function talk(){const L=WF('king')?['Il re è cenere, finalmente. Il fuoco ora può scegliere da sé dove ardere.']:hasSeals()?['Hai tutti e tre i Sigilli. Il cancello della Rocca Cinerea ti aspetta, a nord.','Aldren brucia da secoli. Quando la sua lama prende fuoco, non restargli vicino.']:S.f.elk?['La Bestia del Muschio dorme nella palude, a ovest. Serin danza fra le rovine, a est. Il bagliore rosso sulla bussola ti guida.','Se un nemico è troppo forte, cerca i Semi di Brace e le Pietre da Forgia. Splendono nell\'erba.']:['Ti sei alzato, dunque. Pochi lo fanno ancora.','L\'Albero brucia da quando re Aldren ha rifiutato di morire. Il suo cancello è chiuso da tre Sigilli.','Cercali nella palude a ovest, fra le rovine a est e nel Chiostro del Giuramento, a ovest del ponte. Prendili, e metti fine al suo rogo.','Porta con te il Cervo Pallido. Chiamalo con {mount}, corre più veloce del rimorso.'];let i=0;const nx=()=>{if(i<L.length)menu('Nera, custode delle braci',L[i++],[{t:'Continua',f:nx}],{back:nx});else{const n=!S.f.elk;S.f.elk=1;save();send({t:'elk'});closeMenu();if(n){snd('mount');tip('Ottenuto: Cervo Pallido. Premi {mount} per cavalcare.',5)}}};nx()}
function ending(){if(G.mode!='play')return;const m=Math.floor(S.time/60);menu('La cenere si posa','Aldren è caduto e l\'Albero, per la prima volta da secoli, tace.\nTu resti in piedi davanti al trono vuoto.\n\nTempo '+Math.floor(m/60)+' h '+m%60+' min   Morti '+S.deaths+'   Livello '+lvl(),[{t:'Continua a esplorare',f:closeMenu},{t:'Nuovo ciclo, nemici più forti',r:NET.on?'solo da soli':'',off:!!NET.on,f:()=>{S.ng++;for(const k in BOSS)delete S.f[k];delete S.f.gate;S.fire='start';S.drop=null;begin()}}],{back:closeMenu})}

/* ===== MENU CO-OP ===== */
function mateHud(){for(const r of RPS){r.hud.classList.toggle('hid',!r.ok);let s=null;if(r.ok){if(frameN%10==0){const L=NET.cl?NET.peers[0]:NET.peers.find(l=>l.r===r),t=`${r.name}  ${r.state=='dead'?'a terra':Math.round(hyp(r.x-PL.x,r.z-PL.z))+' m'}${O.fps&&L?'  '+L.ping+' ms':''}`;if(r.hud._t!=t)r.hud.children[0].textContent=r.hud._t=t}sx(r.hud.querySelector('i'),r.hp);s=project(r.x,r.y+(r.mount?3.1:2.1),r.z);if(s&&s[2]>90)s=null}r.tag.classList.toggle('hid',!s);if(s)r.tag.style.transform=`translate(${s[0]|0}px,${s[1]|0}px) translate(-50%,-100%)`}}
function voiceM(back){const r=()=>voiceM(back),x=el('div',{className:'ext'}),s=el('p',{className:'say'}),n=micS();x.append(s);s.textContent=n?'':'Il microfono parte sempre spento finché non lo attivi tu. Il browser ti chiederà il permesso.';const L=[];
  if(!n)L.push({t:'Attiva il microfono',f:async()=>{if(VX.busy)return;VX.busy=1;s.textContent='Rispondi alla richiesta del browser…';const e=await micAsk();VX.busy=0;if(!MI||MI.title!='Chat vocale')return;if(e)s.textContent=e;else{closeMenu();toast(O.ptt?'Voce attiva, tieni premuto {voice} per parlare':'Microfono acceso, premi {voice} per spegnerlo',4)}}});
  else L.push(...(O.ptt?[]:[{t:'Microfono',r:n==2?'Acceso':'Spento',f:()=>{micSet(!VX.on);r()}}]),{t:'Scollega il microfono',f:()=>{micStop();r()}});
  L.push({t:'Tasto {voice}',r:O.ptt?'Tieni premuto per parlare':'Accende e spegne',f:()=>{O.ptt=O.ptt?0:1;saveO();if(VX.mic)micSet(!O.ptt);r()}},{t:'Volume delle voci',r:Math.round((O.voc===undefined?1:O.voc)*100)+'%',f:()=>{const v=O.voc===undefined?1:O.voc;O.voc=v>=1?0:Math.round((v+.2)*10)/10;saveO();voxVol();r()}},...RPS.map(q=>({t:'Voce di '+q.name,r:VX.mute[q.pid]?'Silenziata':'Attiva',f:()=>{VX.mute[q.pid]=!VX.mute[q.pid];voxVol();r()}})),{t:'Indietro',f:back});menu('Chat vocale','',L,{back,ext:x})}
const el=(t,p={})=>Object.assign(document.createElement(t),p);
async function copyT(a,say){let ok=0;try{await navigator.clipboard.writeText(a.value);ok=1}catch(e){a.focus();a.select();try{ok=document.execCommand('copy')}catch(_){}}say(ok?'Copiato. Incollalo nella chat con il collega: ha tutto il tempo che vuole per rispondere.':'Seleziona il codice e copialo con Ctrl+C.')}
const ttl=b=>({back:b,cls:G.mode=='title'?'title wide':''});
function coopM_(back){const x=el('div',{className:'ext'}),n=el('input',{maxLength:16,placeholder:'Il tuo nome',value:O.name||''});n.oninput=()=>{O.name=n.value.trim();saveO()};x.append(n);
  menu('Gioca con altri','Da 2 a 4 giocatori. Aprite tutti lo stesso file: uno ospita, gli altri si uniscono a lui.\nOgnuno usa il proprio personaggio.',[{t:'Ospita la partita',f:()=>hostM(()=>coopM_(back))},{t:'Unisciti al collega',f:()=>joinM(()=>coopM_(back))},{t:'Indietro',f:back}],{...ttl(back),ext:x})}
function hostM(back){const x=el('div',{className:'ext'}),a=el('textarea',{readOnly:true,rows:3,value:'Preparo l\'invito…'}),b=el('textarea',{rows:3,placeholder:'Incolla qui la risposta del collega'}),s=el('p',{className:'say'}),say=t=>{if(s.isConnected)s.textContent=t;else tip(t,7)};x.append(el('label',{textContent:'1. Manda questo invito a un solo collega (uno diverso per ognuno)'}),a,el('label',{textContent:'2. Incolla la risposta che ti rimanda'}),b,s);
  const go=async()=>{if(!b.value.trim())return say('Incolla prima la risposta del collega.');try{await netAccept(b.value)}catch(e){say(e.message)}},fresh=()=>{a.value='Preparo l\'invito…';b.value='';netHost(say).then(c=>{a.value=c},e=>say('Non riesco a creare l\'invito: '+e.message))};b.oninput=()=>{if(b.value.trim().length>60)go()};
  menu('Ospita','',[{t:'Copia l\'invito',f:()=>copyT(a,say)},{t:'Collega',f:go},{t:'Nuovo invito',r:'annulla questo',f:fresh},{t:'Indietro',f:back}],{...ttl(back),ext:x});
  // l'invito resta valido anche uscendo da qui: si puo giocare mentre il collega risponde
  const L=NET.pend;if(L&&!L.guest&&L.code&&!L.dead){L.say=say;a.value=L.code;say(L.pc.signalingState=='stable'?'Sto ancora provando a collegare l\'ultimo collega. Per un\'altra persona scegli Nuovo invito.':'Questo invito è ancora valido.')}else fresh()}
function joinM(back){const x=el('div',{className:'ext'}),a=el('textarea',{rows:3,placeholder:'Incolla qui l\'invito del collega'}),b=el('textarea',{readOnly:true,rows:3}),s=el('p',{className:'say'}),say=t=>{s.textContent=t};x.append(el('label',{textContent:'1. Incolla l\'invito che ti ha mandato'}),a,el('label',{textContent:'2. Rimandagli questa risposta'}),b,s);let busy=0;
  a.oninput=async()=>{if(busy||a.value.trim().length<60)return;busy=1;say('Preparo la risposta…');try{b.value=await netJoin(a.value,say);say('Copia la risposta e mandala al collega. La partita parte da sola appena la incolla: lascia aperta questa finestra.')}catch(e){b.value='';say(e.message)}busy=0};
  const ex=()=>{netClose();back()};menu('Unisciti','',[{t:'Copia la risposta',f:()=>b.value?copyT(b,say):say('Incolla prima l\'invito del collega.')},{t:'Annulla',f:ex}],{...ttl(ex),ext:x})}

/* ===== INPUT ===== */
bindHint($('#mapHelp'),[
  'Rotella per lo zoom\nTrascina per spostarti\nClic per segnare una meta',
  '{move} Mirino   ·   {guard} {light} Zoom\n{accept} Segna meta   ·   {heal} Rimuovi\n{filters} Filtro   ·   {use} Mostra/nascondi'
]);
bindHint($('#map [data-act="close"]'),['{map}  ·  Chiudi','{back} Chiudi']);
bindHint($('#map [data-act="fit"]'),['Panoramica','{lock} Panoramica']);
bindHint($('#chatActions'),'{accept} Invia  ·  {back} Chiudi');
bindHint($('#vox u'),'{voice}');
bindHint($('#keys > div:last-child u'),'{chat}');
let wantLock=0,lockErr=0;
function lockP(){wantLock=1;if(document.pointerLockElement!==cv)try{const r=cv.requestPointerLock();r&&r.catch&&r.catch(()=>{lockErr=1})}catch(e){lockErr=1}}
function unlock(){wantLock=0;if(document.pointerLockElement)document.exitPointerLock()}
document.addEventListener('pointerlockchange',()=>{if(locked())lockErr=0;if(!document.pointerLockElement&&CHT.open)return chatClose();if(!document.pointerLockElement&&wantLock&&G.mode=='play')pause()});
const locked=()=>document.pointerLockElement===cv;
addEventListener('mousemove',e=>{if(G.mode!='play'||!(locked()||lockErr))return;const k=.0023*O.sens;if(abs(e.movementX)>400||abs(e.movementY)>400)return;if(!G.lock){G.cy-=e.movementX*k;G.cp+=e.movementY*k*(O.inv?-1:1)}});
addEventListener('mousedown',e=>{initAudio();if(G.mode!='play')return;if(!locked()){const ok=lockErr;lockP();if(!ok)return}if(e.button==0){if(e.shiftKey){press('heavy');IN.heavyHeld=1}else press('light')}else if(e.button==2)IN.guardM=1;else if(e.button==1){e.preventDefault();togLock()}});
addEventListener('mouseup',e=>{if(e.button==0)IN.heavyHeld=0;if(e.button==2)IN.guardM=0});addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('wheel',e=>{if(G.mode=='play'&&G.lock)cycleLock(e.deltaY>0?-1:1)},{passive:true});
function togLock(){if(PL.swim)return;if(G.lock)G.lock=null;else{G.lock=findLock();if(!G.lock){G.cy=PL.yaw;G.cp=.22}}}
function mKey(c){if(!MI)return;if(c=='ArrowUp'||c=='KeyW'){sel(MI.i-1);snd('ui')}else if(c=='ArrowDown'||c=='KeyS'){sel(MI.i+1);snd('ui')}else if(c=='Enter'||c=='KeyE'||c=='Space')act();else if((c=='Escape'||c=='Backspace')&&MI.back)MI.back()}
addEventListener('keydown',e=>{
  if(G.mode=='map'&&(e.code=='Tab'||e.target.tagName=='BUTTON'&&['Enter','Space'].includes(e.code)))return;
  if(/INPUT|TEXTAREA/.test(e.target.tagName||'')){if(e.code=='Escape')e.target.blur();return}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();if(e.repeat&&!MI&&!(G.mode=='map'&&e.code.startsWith('Arrow')))return;initAudio();const c=e.code;
  if(MI){if(e.repeat&&!c.startsWith('Arrow'))return;e.preventDefault();return mKey(c)}if(G.mode=='map'){e.preventDefault();return mapKey(c,e.key)}if(G.mode!='play')return;IN.k[c]=performance.now();
  switch(c){case'KeyJ':press('light');break;case'KeyK':press('heavy');IN.heavyHeld=1;break;case'KeyQ':togLock();break;case'KeyE':press('use');break;case'KeyR':press('heal');break;case'KeyC':press('cast');break;case'KeyF':press('jump');break;case'KeyX':press('mount');break;case'KeyM':mapT();break;case'KeyV':voxKey(1);break;case'KeyG':press('swap');break;case'Enter':case'NumpadEnter':e.preventDefault();chatOpen();break;case'Escape':pause()}});
addEventListener('keyup',e=>{const c=e.code,t=IN.k[c];if(c=='Space'&&t&&performance.now()-t<230&&G.mode=='play')press('roll');if(c=='KeyK')IN.heavyHeld=0;if(c=='KeyV'&&O.ptt&&VX.mic)micSet(0);delete IN.k[c]});
addEventListener('blur',()=>{if(O.ptt&&VX.on)micSet(0);IN.k={};IN.guardM=0;if(G.mode=='play'&&G.started&&!NET.on)pause()});addEventListener('beforeunload',()=>{send({t:'bye'});if(G.mode!='title')save()});
function readIn(dt){pad(dt);const k=IN.k;let x=(k.KeyD?1:0)-(k.KeyA?1:0),z=(k.KeyW?1:0)-(k.KeyS?1:0);const l=hyp(x,z);if(l>1){x/=l;z/=l}IN.mx=x||IN.gx;IN.mz=z||IN.gz;IN.guard=IN.guardM||k.KeyL||IN.gGuard;IN.sprint=(k.Space&&performance.now()-k.Space>220)||IN.gSpr;if(G.mode!='play'){IN.mx=IN.mz=IN.guard=IN.sprint=IN.dive=IN.rise=0;return}
  IN.dive=!!(k.ShiftLeft||k.ShiftRight||IN.dive);IN.rise=!!(k.KeyF||IN.rise);
  if(!G.lock){G.cy+=((k.ArrowLeft?1:0)-(k.ArrowRight?1:0))*2.4*O.sens*dt;G.cp+=((k.ArrowDown?1:0)-(k.ArrowUp?1:0))*1.5*O.sens*dt}}

/* ===== CICLO PRINCIPALE ===== */
let last=0,svT=0;
function step(dt){G.started=1;readIn(dt);if(NET.on)G.hs=min(G.hs,.05);let d=dt;if(G.hs>0){G.hs-=dt;d*=.06}d*=G.slow;const n=d>.026?Math.ceil(d/.026):1;for(let i=0;i<n&&live();i++)update(d/n)}
function frame(t){requestAnimationFrame(frame);loop(t,1)}
function loop(t,draw){const ms=t-last;last=t;const dt=clamp(ms/1000,.001,.1);if(draw)governor(ms);
  if(film){
    pad(dt);
    if(film&&draw&&!document.hidden){frameFilm(dt);if(film)drawFilm(dt)}
    return
  }
  if(live()){step(dt);
    if(G.mode=='play'&&PL.state!='dead'){
      if(G.gateFilm){G.gateFilm=0;if(WF('gate')&&visitFilm('gate'))return}
      if(G.boss&&PL.inA&&visitFilm(G.boss.bid))return
    }
    svT+=dt;if(svT>25){svT=0;if(PL.state!='dead')save()}}
  else{pad(dt);G.t+=dt;if(G.mode=='title'){PL.x=-1.6;PL.z=166;PL.y=hAt(PL.x,PL.z);PL.yaw=PI;G.cy=PI-.12+sin(G.t*.07)*.12;G.cp=.1;PL.time+=dt;animate(PL,dt)}else if(PL.state=='sit'){PL.ct+=dt;PL.time+=dt;PL.spd=0;animate(PL,dt)}NPC.time+=dt;animate(NPC,dt)}
  netTick(dt);voxTick(dt);updEnv(dt);if(draw){ambientFx(dt);render(dt);if(G.mode!='title')hud(dt);if(G.mode=='map'&&NET.on&&performance.now()-mapView.last>100)drawMap()}music()}
PL.mesh='p_sword';PL.x=1.2;PL.z=181.5;PL.y=hAt(PL.x,PL.z);PL.yaw=PI;respawnAll();updEnv(0,1);resize();
$('#load').remove();titleMenu();requestAnimationFrame(t=>{last=t;frame(t)});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();save();location.reload()});
