/* L'ora della partita è indipendente dal tempo giocato e dai timer di combattimento. */
const SECONDS_PER_HOUR=45;
const worldHour=()=>NET.on&&NET.cl?NET.hour:S.hour;
const isNight=(h=worldHour())=>h>=20||h<6;
const dayPhase=h=>isNight(h)?'Notte':h<8?'Alba':h<18?'Giorno':'Tramonto';
function hourLabel(h=worldHour()){
  const m=Math.floor(h*60);
  return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')
}
function nightArenaOpen(){
  return isNight()||EN.some(e=>e.T.night&&e.bid&&e.act&&e.state!='dead')
}
function dismissNight(e){
  if(e.gone)return;
  e.gone=1;e.state='dead';
  if(G.lock===e)G.lock=null;
  if(G.boss===e){G.boss=null;PL.inA=0}
  if(NET.cl)NET.em.delete(e.id);
  if(hyp(e.x-PL.x,e.z-PL.z)<65)burst(e.x,e.y+1,e.z,24,2.4,.9,.26,FXD.moon,0)
}
function changeHour(h){
  const before=isNight();
  if(NET.cl)NET.hour=h;else S.hour=h;
  const night=isNight(h);
  if(night===before)return;
  if(night){
    if(!NET.cl){
      populate(true);
      for(const e of EN)if(e.T.night&&hyp(e.x-PL.x,e.z-PL.z)<65)
        burst(e.x,e.y+1,e.z,24,2.4,.9,.26,FXD.moon,0)
    }
  }else{
    // Nivara resta fino a vittoria o abbandono dell'arena.
    for(const e of EN)if(e.T.night&&!(e.bid&&e.act&&e.state!='dead'))dismissNight(e);
    EN=EN.filter(e=>!e.gone);
    for(let i=PRJ.length-1;i>=0;i--)if(PRJ[i].src?.gone&&PRJ[i].src.T.night)PRJ.splice(i,1)
  }
  if(G.mode=='play'&&!depthAt(PL.x)&&PL.state!='dead'&&!inFight()){
    tip(night?(WF('nivara')?'È notte. Le ombre tornano sui sentieri.':'È notte. Cerca Nivara nel cerchio di pietre a nord-ovest di Vael.'):'Sorge il sole. Le ombre si ritirano.',5)
  }
}
function tickClock(dt){
  if(!NET.cl)changeHour((S.hour+dt/SECONDS_PER_HOUR)%24)
}
function waitAtFire(h){
  if(NET.cl||PL.state!='sit'||activeBoss())return;
  changeHour(h);
  save();closeMenu();updEnv(0,1);
  if(!depthAt(PL.x))tip(isNight()&&!WF('nivara')?'Nivara ti attende tra le pietre a nord-ovest di Vael.':dayPhase(h)+' · '+hourLabel(),4)
}
function timeMenu(back){
  menu('Attendi al falò','Ora attuale '+hourLabel()+' · Le creature notturne appaiono dalle 20 alle 6.',
    [6,12,18,21].map(h=>({t:h==12?'Mezzogiorno':dayPhase(h),r:hourLabel(h),f:()=>waitAtFire(h)}))
      .concat({t:'Indietro',f:back}),{back})
}
