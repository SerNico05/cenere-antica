// Filmati nel browser reale. Controlla la continuità del salvataggio, del combattimento e della regia.
const check=(v,msg)=>{if(!v)throw Error(msg)};
const key=code=>dispatchEvent(new KeyboardEvent('keydown',{code,cancelable:true}));
const opt=O.films;
O.films=1;
titleMenu();
MI.items.find(i=>i.t=='Nuova partita').f();
if(MI?.title=='Ricominciare?')MI.items.at(-1).f();
$('#st-cin .bar button:last-child').click();
check(G.mode=='film'&&film?.id=='wake','Dopo il prologo');
key('Enter');
check(!film&&G.mode=='play'&&S.f.film_wake,'Salto al risveglio');
T.go(cloister.x+11,cloister.z,-PI/2);PL.inv=20;
for(let i=0;i<5&&!film;i++)loop(last+25,true);
check(film?.id=='triad','Ingresso nel Chiostro');
const b=G.boss,old=[PL.x,PL.z,PL.hp,S.time,b.x,b.hp,b.t],actors=EN;
loop(last+60,true);loop(last+60,true);
check(old.join()==[PL.x,PL.z,PL.hp,S.time,b.x,b.hp,b.t].join()&&EN===actors,'Il combattimento avanza durante la scena');
key('Space');loop(last+25,true);
check(!film&&G.boss===b&&b.t>old[6]&&!IN.buf,'Ritorno allo scontro');
check(!visitFilm('triad'),'Seconda visione automatica');
T.start(1);S.f.triad=S.f.beast=S.f.serin=1;openGate();loop(last+25,true);
check(film?.id=='gate'&&S.f.gate&&!GATE.on,'Apertura della Rocca');
filmSkip.click();check(!film&&G.mode=='play','Salta col pulsante');
pause();MI.items.find(i=>i.t=='Scene').f();
check(MI.title=='Scene'&&MI.items[5].off,'Spoiler di Aldren');
MI.items[4].f();check(film?.id=='gate','Riproduzione dalla galleria');
film.index=film.shots.length-1;film.t=film.shots.at(-1).duration-.01;
loop(last+40,true);check(!film&&MI?.title=='Scene','Fine e ritorno in galleria');
closeMenu();T.start(1);
O.films=0;
check(!visitFilm('king')&&S.f.film_king,'Opzione di avvio automatico');
O.films=1;
NET.on=1;
try{check(!visitFilm('serin')&&G.mode=='play'&&S.f.film_serin,'Interruzione in cooperativa')}
finally{NET.on=0}
const count=filmList.length;
let shots=0;
for(const q of [0,3]){
  setQ(q);
  for(const id of filmList){
    const old=JSON.stringify(S),camera={...CAM},cast=EN;
    check(playFilm(id),'Riproduzione '+id);
    for(let i=0;i<film.shots.length;i++){
      const s=film.shots[i];
      check(s.duration>0&&(!s.pose||CL[s.pose]),id+' posa '+i);
      film.index=i;film.t=s.duration/2;frameFilm(.025);drawFilm(.016);
      check(VP.every(Number.isFinite)&&film.actors.every(a=>a.B.every(Number.isFinite))&&gl.getError()==gl.NO_ERROR,'Inquadratura '+id+' '+i);
      shots++
    }
    skipFilm();
    check(JSON.stringify(S)===old&&EN===cast&&CAM.x===camera.x&&CAM.z===camera.z&&reel.hidden,'Stato alterato da '+id)
  }
}
O.films=opt;T.start(1);
return {scene:count,inquadrature:shots/2,profili:2};
