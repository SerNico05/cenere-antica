/* ===== Controller e indicazioni a schermo ===== */
// Ogni azione usa lo stesso indice della Gamepad API per il comando e per il simbolo.
const padButton={
  jump:0,roll:1,heal:2,use:3,guard:4,light:5,cast:6,heavy:7,map:8,pause:9,
  chat:10,lock:11,book:12,mount:13,voice:14,swap:15,
  accept:0,back:1,dive:6,up:12,down:13,left:14,right:15,
  // Simboli per le direzioni e le levette, senza un pulsante singolo.
  filters:16,move:17,look:18
};
const padLabels={
  xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','LS','RS','↑','↓','←','→','↕','LS','RS'],
  ps:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3','↑','↓','←','→','↕','L','R']
};
const pcLabels={
  jump:'F',roll:'Spazio',heal:'R',use:'E',guard:'Click destro',light:'Click sinistro',cast:'C',
  heavy:'Shift + click',map:'M',pause:'Esc',chat:'Invio',lock:'Q',book:'H',mount:'X',voice:'V',
  swap:'G',accept:'Invio',back:'Esc',dive:'Shift',move:'WASD',look:'mouse'
};
const GP={layout:'',id:null,index:-1,b:[],roll:0,rs:0,dir:0,repeat:0};
function padLayout(){
  if(O.padStyle=='ps'||O.padStyle=='xbox')return O.padStyle;
  return /054c|playstation|dualshock|dualsense|sony|\bps[345]\b|^wireless controller\b/i.test(GP.id)?'ps':'xbox'
}
function renderHint(node){
  const [pc,pad]=node._hint,source=GP.layout?pad:pc;
  node.replaceChildren();
  let end=0;
  for(const match of source.matchAll(/\{([a-z]+)\}/g)){
    const name=match[1];
    if(!Object.hasOwn(padButton,name))continue;
    const i=padButton[name];
    node.append(source.slice(end,match.index));
    if(!GP.layout)node.append(pcLabels[name]);
    else{
      const k=document.createElement('kbd');
      k.textContent=padLabels[GP.layout][i];
      if(i==8&&GP.layout=='ps'&&/dualsense|0ce6|0df2/i.test(GP.id))k.textContent='Create';
      if(i<4)k.className='face face'+i;
      else if(i>=12&&i<=16)k.className='cross';
      else if(i>=10)k.className='stick';
      node.append(k)
    }
    end=match.index+match[0].length
  }
  node.append(source.slice(end))
}
// Conserva il testo originale per aggiornare anche un dialogo o un avviso già aperto.
function bindHint(node,text){
  if(!Array.isArray(text)&&!String(text).includes('{')){
    node.removeAttribute('data-hint');node.textContent=text;return
  }
  node._hint=Array.isArray(text)?text:[text,text];
  node.setAttribute('data-hint','');renderHint(node)
}
function setLayout(layout,force=false){
  if(layout===GP.layout&&!force)return;
  GP.layout=layout;GP.mouse=0;
  if(layout)document.body.dataset.pad=layout;else delete document.body.dataset.pad;
  document.querySelectorAll('[data-hint]').forEach(renderHint);
  if(G.mode=='map'){
    mapView.pad=!!layout;mapView.hover=null;drawMap()
  }
}
function useKeyboard(){if(GP.layout)setLayout('')}
addEventListener('keydown',useKeyboard,true);
addEventListener('mousedown',useKeyboard,true);
addEventListener('wheel',useKeyboard,{capture:true,passive:true});
addEventListener('mousemove',e=>{
  if(GP.layout&&(GP.mouse+=hyp(e.movementX,e.movementY))>4)useKeyboard()
},true);

function resetPadActions(){
  GP.roll=GP.rs=0;
  if(GP.heavy){GP.heavy=false;IN.heavyHeld=0}
  if(GP.talking){GP.talking=false;voxKey(0)}
}
function pad(dt){
  IN.gx=IN.gz=IN.gGuard=IN.gSpr=IN.dive=IN.rise=0;
  const g=navigator.getGamepads&&Array.from(navigator.getGamepads()).find(p=>p&&p.connected&&p.mapping=='standard');
  if(!g){
    if(GP.id!==null){
      resetPadActions();GP.id=null;GP.b=[];GP.dir=0;setLayout('')
    }
    return
  }
  if(GP.index!==g.index||GP.id!==g.id){
    resetPadActions();GP.index=g.index;GP.id=g.id;GP.b=[];GP.dir=0;
    setLayout(padLayout(),true)
  }
  const prev=GP.b,b=GP.b=g.buttons.map(x=>x.pressed),down=k=>b[padButton[k]]&&!prev[padButton[k]];
  const dz=v=>!v||abs(v)<.18?0:(v-.18*Math.sign(v))/.82;
  const x=dz(g.axes[0]),y=dz(g.axes[1]),rx=dz(g.axes[2]),ry=dz(g.axes[3]);
  if(!GP.layout&&(x||y||rx||ry||b.some((v,i)=>v&&!prev[i])))setLayout(padLayout());
  const dir=b[padButton.up]?-1:b[padButton.down]?1:abs(y)>.4?Math.sign(y):0;
  const step=dir&&(dir!=GP.dir||(GP.repeat-=dt)<=0)?dir:0;
  if(step)GP.repeat=dir==GP.dir?.16:.36;
  GP.dir=dir;
  if(G.mode!='play'||CHT.open)resetPadActions();
  if(G.mode=='film'){
    if(down('accept')||down('back')||down('pause'))skipFilm();
    return
  }
  // La storia può coprire anche il menu del titolo.
  if(window.STORY?.pad?.(down,step,ry,dt))return;
  if(MI){
    if(step)mKey(step<0?'ArrowUp':'ArrowDown');
    if(ry)mEl.querySelector('.in').scrollTop+=ry*dt*450;
    if(down('accept'))act();
    else if(MI.back&&(down('back')||MI.title=='Pausa'&&down('pause')))MI.back()
  }else if(G.mode=='map')mapPad(down,step,x,y,dt);
  else if(CHT.open){
    if(down('back')||down('chat'))chatClose();
    else if(down('accept'))chatSend()
  }else if(G.mode=='play'){
    if(down('pause'))pause();
    else if(down('map'))mapT();
    else if(down('book')&&window.STORY)window.STORY.openChronicle();
    else if(down('chat')&&NET.on)chatOpen();
    else{
      if(down('voice')&&NET.on){voxKey(1);GP.talking=!!(O.ptt&&VX.mic)}
      if(!b[padButton.voice]&&GP.talking){voxKey(0);GP.talking=false}
      if(G.mode=='play')padPlay(b,down,x,y,rx,ry,dt)
    }
  }
}
function padPlay(b,down,x,y,rx,ry,dt){
  IN.gx=x;IN.gz=-y;
  if(!G.lock){
    G.cy-=rx*abs(rx)*3.6*O.sens*dt;G.cp+=ry*abs(ry)*2.4*O.sens*dt*(O.inv?-1:1)
  }else{
    if(abs(rx)>.7&&!GP.rs){cycleLock(rx>0?-1:1);GP.rs=1}
    if(abs(rx)<.3)GP.rs=0
  }
  if(down('light'))press('light');
  if(down('heavy')){press('heavy');GP.heavy=true;IN.heavyHeld=1}
  if(!b[padButton.heavy]&&GP.heavy){GP.heavy=false;IN.heavyHeld=0}
  IN.gGuard=b[padButton.guard];IN.dive=b[padButton.dive];IN.rise=b[padButton.jump];
  if(down('cast')&&!PL.swim)press('cast');
  if(down('heal'))press('heal');
  if(down('use'))press('use');
  if(down('jump')&&!PL.swim)press(G.near?'use':'jump');
  if(down('lock'))togLock();
  if(down('mount'))press('mount');
  if(down('swap'))press('swap');
  // Ignora il rilascio del tasto Indietro dopo la chiusura di un menu.
  if(b[padButton.roll]){
    if(GP.roll||down('roll'))GP.roll+=dt
  }else{
    if(GP.roll&&GP.roll<.23)press('roll');
    GP.roll=0
  }
  IN.gSpr=GP.roll>.23
}
