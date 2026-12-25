// Eseguito da solo.mjs. Le transizioni non devono ripopolare gli altri incontri.
const check=(v,msg)=>{if(!v)throw Error(msg)};
const a=ARENAS.nivara,nightEnemies=()=>EN.filter(e=>e.T.night);
const nightly=SP.filter(([type])=>ET[type].night).length+1;
const boss=()=>EN.find(e=>e.bid=='nivara');
const marker=()=>mapPoints().find(m=>m.night);
S=newS();delete S.hour;save();
check(loadS()&&worldHour()==10,'Salvataggio precedente senza orario');
toFire('start');S.f.elk=1;
check(!nightEnemies().length&&!marker()&&!arenaAt(a),'Incontri assenti di giorno');
T.go(a.x,a.z,0);mountT();check(PL.mount,'Attraversamento diurno del cerchio');
toFire('start');
const old=EN[0];old.hp-=7;const hp=old.hp;
const played=S.time;
changeHour(19.9999);update(.025);
check(isNight()&&nightEnemies().length==nightly&&boss()&&marker(),'Tramonto naturale');
check(old===EN[0]&&old.hp===hp,'Nemici diurni preservati');
check(new Set(EN.map(e=>e.id)).size==EN.length,'ID duplicati al tramonto');
for(const e of nightEnemies()){
  check(!solidAt(e.x,e.y+1,e.z,0)&&e.y>WATER,'Posizione notturna '+e.type);
  check(typeOf(e.id)==e.type,'Tipo notturno in gruppo')
}
const nightBoss=boss();
changeHour(23.9999);update(.025);
check(hourLabel()=='00:00'&&isNight()&&boss()===nightBoss,'Passaggio di mezzanotte');
G.lock=nightEnemies()[0];changeHour(5.9999);update(.025);
check(!nightEnemies().length&&!marker()&&!G.lock&&!arenaAt(a)&&old.hp===hp,'Alba senza ricompense o bersagli residui');
check(S.souls===0&&abs(S.time-played-.075)<1e-6,'Tempo di gioco separato');
const select=name=>{const i=MI.items.findIndex(b=>b.t==name);check(i>=0,'Menu '+name);sel(i);act()};
const f=FIRES[0];S.fires[f.id]=1;
restAt(f);select('Attendi al falò');select('Notte');wantLock=0;unlock();
check(G.mode=='play'&&PL.state=='move'&&worldHour()==21&&loadS()&&worldHour()==21,'Attesa e salvataggio');
for(const h of [6.5,12,18.3,22]){
  changeHour(h);updEnv(.025,1);render(.025);hud(.025);
  check(!gl.getError()&&skyClock.textContent.includes(hourLabel(h)),'Luce e orologio '+h)
}
const room=DEPTHS[0];T.go(room.cx,34,PI);const sky=E.sky.slice();
changeHour(11);updEnv(.025,1);
check(E.night===0&&sky.every((v,i)=>v===E.sky[i]),'Illuminazione sotterranea');
changeHour(21);T.go(a.x,a.z,PI);PL.inv=12;T.sim(.15);
const b=boss();
check(b.act&&G.boss===b,'Incontro con Nivara');
changeHour(6.1);
check(boss()===b&&nightEnemies().length==1&&arenaAt(PL)===a&&marker(),'Scontro mantenuto dopo l’alba');
b.hp=b.mhp*.5;T.sim(1.3);
check(b.ph2&&HZ.some(h=>h.k=='pillar')&&HZ.some(h=>h.k=='ring'),'Eclissi in seconda fase');
hitEnemy(b,1e5,0);
check(S.f.nivara&&S.f.talMoon&&!marker(),'Lacrima di Luna');
PL.fp=0;drinkFlask(PL);check(!PL.fp,'Fiaschetta di giorno');
changeHour(21);drinkFlask(PL);check(PL.fp==20,'Fiaschetta di notte');
toFire('start');check(!boss(),'Vittoria permanente');
S=newS();S.hour=22;G.slow=1;toFire('start');T.go(a.x,a.z,PI);T.sim(.1);
changeHour(6);toFire('start',false);T.sim(3.3);
check(!boss()&&!G.boss&&!arenaAt(a),'Abbandono dopo l’alba');
changeHour(20);check(boss()?.hp==boss()?.mhp&&nightEnemies().length==nightly,'Nuova notte');
S=newS();G.hs=0;G.slow=1;toFire('start');save();
return 'ok'
