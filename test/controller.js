// Esegue la stessa lettura dei comandi del ciclo di gioco, senza un pad fisico.
const original=Object.getOwnPropertyDescriptor(navigator,'getGamepads'),oldStyle=O.padStyle;
const pad1={id:'Xbox Wireless Controller',connected:true,index:0,mapping:'standard',
  buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0,0,0]};
let pads=[pad1];
const check=(v,s)=>{if(!v)throw Error(s)};
const tick=()=>{readIn(.025);hud(.025)};
const tap=i=>{pad1.buttons[i].pressed=true;tick();pad1.buttons[i].pressed=false;tick()};
const text=q=>$(q).textContent,icons=q=>Array.from(document.querySelectorAll(q+' kbd'),k=>k.textContent).join(' ');
const keyboard=()=>{for(const t of ['keydown','keyup'])dispatchEvent(new KeyboardEvent(t,{code:'KeyW'}));tick()};
try{
  O.padStyle='auto';Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>pads});
  G.near={t:'Riposa al falò'};tip(TIPS[0][2],5);tick();
  check(icons('#equip')=='X LT →'&&icons('#prompt')=='Y'&&icons('#tip')=='LS RS Y','HUD Xbox');
  check(icons('#keys')=='← LS','Tasti chat');
  tap(3);check(take('use'),'Interazione Y');
  keyboard();
  check(text('#prompt')=='ERiposa al falò'&&text('#tip').includes('WASD')&&!icons('#equip'),'Tastiera a suggerimento aperto');
  pad1.axes[0]=.08;tick();check(!GP.layout&&!IN.mx,'Deriva della levetta');
  pad1.axes[0]=.7;tick();check(GP.layout=='xbox'&&IN.mx>.4,'Ritorno al pad con la levetta');
  pad1.axes[0]=0;
  dispatchEvent(new MouseEvent('mousemove',{movementX:8}));tick();check(!GP.layout,'Ritorno al mouse');
  tap(2);check(take('heal')&&icons('#prompt')=='Y','Ritorno al pad con pulsante');
  pad1.id='DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)';tick();
  check(icons('#equip')=='□ L2 →'&&icons('#prompt')=='△','HUD PlayStation');
  PL.swim=1;tick();check(icons('#equip')=='L2 ✕','Nuoto');
  pad1.buttons[6].pressed=true;tick();check(IN.dive&&!IN.buf,'Immersione senza magia');
  pad1.buttons[6].pressed=false;PL.swim=0;tick();
  tap(9);check(MI.title=='Pausa'&&icons('#menuPad')=='↕ ✕ ○','Pausa');
  for(let i=0;i<MI.items.length&&MI.items[MI.i].t!='Equipaggiamento';i++)tap(13);
  tap(0);tap(0);tap(13);
  check(MI.title=='Completi'&&MI.i==1&&icons('#menuPad')=='↕ ✕ ○','Anteprima armatura');
  tap(0);check(S.pin?.gear=='reed'&&!ownsGear('reed'),'Segna armatura col controller');
  tap(0);check(!S.pin,'Rimuovi meta armatura');
  tap(1);
  for(let i=0;i<MI.items.length&&MI.items[MI.i].t!='Alterazioni';i++)tap(13);
  tap(0);check(MI.title=='Alterazioni'&&icons('#menuPad')=='↕ ✕ ○','Alterazioni col controller');
  tap(13);tap(0);check(MI.title=='Gelo'&&text('#menu .sub').includes('Lama Lunare'),'Fonti e resistenze');
  tap(1);tap(1);tap(1);check(MI.title=='Pausa','Indietro dall’equipaggiamento');
  for(let i=0;i<MI.items.length&&MI.items[MI.i].t!='Comandi';i++)tap(13);
  tap(0);check(MI.title=='Comandi'&&text('#menu .sub').includes('Create')&&!text('#menu .sub').includes('WASD'),'Comandi PlayStation');
  keyboard();check(text('#menu .sub').includes('WASD'),'Aiuto passa a PC');
  tap(1);tap(1);check(G.mode=='play'&&!IN.buf,'Indietro senza schivata');
  tap(8);check(G.mode=='map'&&mapView.pad&&icons('#mapHelp').includes('L1 R1')&&!text('#mapHelp').includes('Rotella'),'Mappa');
  pad1.axes[0]=1;tick();tick();pad1.axes[0]=0;tick();
  check(mapView.cursor[0]>.5,'Mirino in panoramica');
  tap(0);check(S.pin&&S.pin.x>mapView.cx,'Segna meta');tap(2);check(!S.pin,'Rimuovi meta');
  tap(5);check(mapView.zoom>1,'Zoom');tap(11);check(mapView.zoom==1,'Panoramica');
  const first=$('#legend .selected');tap(13);tap(3);
  check(first!=$('#legend .selected')&&mapView.hidden.size==1,'Filtro');tap(3);tap(1);
  check(G.mode=='play'&&!IN.buf,'Chiusura mappa');
  tap(12);check(!$('#st-book').classList.contains('hid')&&icons('#st-book footer').includes('L1 R1'),'Cronaca');
  tap(5);check($('#st-book .tabs .on').textContent.includes('Memorie'),'Cambia sezione');
  tap(2);check(icons('#st-cin .hint')=='✕ ○','Prologo');
  tap(0);check(text('#st-cin .hint').startsWith('2 /'),'Avanti');tap(1);tap(1);
  check(G.mode=='play'&&!IN.buf,'Esci dalla Cronaca');
  const near=G.near,m=STORY.MEMS[0],found=S.f[m.id];
  G.near={k:'storyMem',m};interact();
  check(icons('#st-card .btn')=='↑ ✕','Memoria');tap(0);G.near=near;
  if(found)S.f[m.id]=found;else delete S.f[m.id];
  let choice=0;
  STORY.openCinema([{actions:[{t:'Prima',pri:1,f:()=>choice=1},{t:'Seconda',f:()=>choice=2}]}]);
  tap(13);tap(0);check(choice==2,'Selezione finale');
  STORY.openCinema(STORY.PROLOGUE);tap(1);
  NET.on=1;
  try{
    voxTick(.2);tap(10);check(CHT.open&&icons('#chatActions')=='✕ ○','Apri chat');
    tap(1);check(!CHT.open&&!IN.buf,'Chiudi chat');
    tap(14);check(MI.title=='Chat vocale'&&icons('#menu .list')=='←','Menu voce');tap(1)
  }finally{NET.on=0;voxTick(.2)}
  playFilm('wake');tick();
  check(G.mode=='film'&&icons('#reel').length,'Comando per saltare la scena');
  tap(0);check(G.mode=='play'&&!film&&!IN.buf,'Salta scena senza saltare col personaggio');
  const flags={...S.f},auto=O.films;
  try{
    O.films=1;ending();tap(13);tap(0);
    check(film?.id=='winter','Scelta del finale con il controller');
    tap(0);check(!film&&text('#st-cin .hint').startsWith('1 /'),'Salto del finale');
    tap(0);tap(0);check(G.mode=='play'&&!IN.buf,'Ritorno in gioco dopo il finale')
  }finally{S.f=flags;O.films=auto;save()}
  tap(1);check(take('roll'),'Schivata in gioco');
  pad1.buttons[7].pressed=true;tick();check(IN.heavyHeld&&take('heavy'),'Carica il colpo');
  pads=[];tick();check(!GP.layout&&!IN.heavyHeld&&!icons('#equip')&&text('#prompt b')=='E','Scollegamento');
  pad1.buttons[7].pressed=false;pad1.id='Generic';pads=[pad1];tick();
  options(closeMenu);sel(MI.items.findIndex(i=>i.t=='Simboli controller'));
  tap(0);tap(0);check(O.padStyle=='ps'&&icons('#menuPad')=='↕ ✕ ○','Scelta manuale dei simboli');
  tap(1);
  return 'Xbox, PlayStation, PC, HUD, menu, nuoto, mappa, storia e chat OK'
}finally{
  O.padStyle=oldStyle;saveO();pads=[];tick();
  if(original)Object.defineProperty(navigator,'getGamepads',original);else delete navigator.getGamepads;
  PL.swim=0;G.near=null;toFire('start');closeMenu();wantLock=0;unlock()
}
