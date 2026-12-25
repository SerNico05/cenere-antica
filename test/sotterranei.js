// Eseguito da solo.mjs. Verifica gli spostamenti con la fisica di gioco.
const check=(v,msg)=>{if(!v)throw Error(msg)};
S=newS();S.f.elk=1;toFire('start');
for(const d of DEPTHS){
  const {x,z,dir}=d.entry,a=d.arena;
  const use=k=>{G.near=findNear();check(G.near?.k==k,d.id+' interazione '+k);press('use');updP(.025)};
  T.go(x,z+dir*2.7,dir>0?PI:0);mountT();check(PL.mount,'Cervo in superficie');
  use('passage');check(depthAt(PL.x)===d&&!PL.mount,'Ingresso '+d.name);
  mountT();check(!PL.mount,'Cervo al coperto');
  T.go(d.hearth.x+1,d.hearth.z,PI);use('fire');check(S.fire==d.id&&S.fires[d.id],'Falò');
  toFire(d.id);check(depthAt(PL.x)===d&&!solidAt(PL.x,PL.y+1,PL.z),'Rientro al falò');
  mapT();check(mapView.markers.filter(m=>m.type=='trap').length==d.traps.length,'Trappole sulla mappa');
  check(mapView.markers.some(m=>m.type=='boss'&&m.x==a.x),'Miniboss sulla mappa');
  mapPin(...onMap(a.x,a.z));check(S.pin.x==a.x&&S.pin.z==a.z,'Meta interna');
  const loot=d.cells.find(c=>c.k=='S');
  mapPin(...onMap(loot.x,loot.z));check(S.pin.x==a.x,'Segreto sulla mappa');
  mapT();wantLock=0;unlock();
  T.go(d.exit.x,d.exit.z-1,0);use('passage');check(!depthAt(PL.x)&&chartTarget(S.pin).x==x,'Uscita e meta');
  T.go(x,z+dir*2.7,0);use('passage');
  const start=d.cells.find(c=>c.k=='O'),boss=d.cells.find(c=>c.k=='B');
  check(d.rows.length==21&&d.rows.every(r=>r.length==21)&&d.cells.length>140,'Estensione '+d.id);
  check(ITEMS.filter(i=>i.k=='stone'&&depthAt(i.x)===d).length==2,'Pietre '+d.id);
  check(d.gateCol.on&&solidAt(d.gate.x,1,d.gate.z),'Grata chiusa');
  check(!depthWaypoint(d,start,d.gate.x,d.gate.z),'IA contro la grata');
  const old=restoreWorld({world:2,pin:{x:d.cx,z:-24,n:'Boss'},drop:{x:d.cx+30,z:36,n:400}});
  check(old.pin.x==a.x&&old.pin.z==a.z&&old.drop.n==400&&depthCell(d,old.drop.x,old.drop.z)!='#','Migrazione '+d.id);
  for(const c of [d.gate,d.ambush,...d.traps]){
    const {drop}=restoreWorld({world:2,drop:{x:c.x,z:c.z,n:753}});
    check(drop.n===753&&depthCell(d,drop.x,drop.z)=='.'&&!inside(a,drop),'Recupero ceneri '+d.id)
  }
  // Ogni camera dev'essere raggiungibile anche prima di aprire la grata.
  for(const c of d.cells)if(c!==start&&c!==d.gate)
    check(depthWaypoint(d,c,start.x,start.z),'Cella isolata '+d.id+' '+[c.i,c.j]);
  const path=(from,to)=>{
    const seq=[];
    while(from!==to&&seq.length<d.cells.length){
      from=depthWaypoint(d,from,to.x,to.z);
      check(from,'Nessuna via '+d.id);seq.push(from)
    }
    check(from===to,'Percorso ciclico');return seq
  };
  const full=path(start,boss);
  check(!full.includes(d.gate),'Scorciatoia prematura');
  const reset=()=>{PL.hp=mHP();PL.inv=0;PL.guard=0;PL.kx=PL.kz=0;setSt(PL,'move')};
  for(const kind of '^APG'){
    const t=d.traps.find(c=>c.k==kind);check(t,'Trappola mancante '+kind);
    T.go(t.x,t.z,0);reset();
    S.time=(kind=='P'?1.9*4:62.55)-t.offset;
    if(kind=='A'){
      const edge={...PL,x:t.x+(t.across?0:2),z:t.z+(t.across?2:0)};
      depthTriggers(edge);check(t.world!==S,'Bordo sicuro della pedana '+d.id);
      PL.y+=.8;depthTriggers(PL);check(t.world!==S,'Salto sopra la pedana');PL.y-=.8;
      depthTriggers(PL);check(t.world===S,'Attivazione pedana')
    }
    updateTrap(d,t);check(PL.hp==mHP(),'Preavviso '+kind);
    if(kind=='A')S.time=t.start+.875;
    else if(kind=='P')S.time=1.9*6+.95-t.offset;
    else S.time=63.2-t.offset;
    updEnv(.01,1);render(.01);
    if(kind=='^'||kind=='A'){
      PL.y+=1.3;updateTrap(d,t);check(PL.hp==mHP(),'Salto '+kind);PL.y=hAt(t.x,t.z)
    }
    updateTrap(d,t);const hp=PL.hp;PL.inv=0;updateTrap(d,t);
    check(hp<mHP()&&PL.hp==hp,'Danno singolo '+d.id+' '+kind);
    if(kind=='A'){
      reset();S.time+=4;depthTriggers(PL);S.time+=.875;PL.guard=1;PL.gT=.01;PL.yaw=t.across?PI:-PI/2;
      updateTrap(d,t);check(PL.hp==mHP()&&t.hit,'Parata dardi')
    }
  }
  reset();T.go(d.ambush.x,d.ambush.z,0);
  const count=EN.length;depthTriggers(PL);depthTriggers(PL);
  check(EN.length==count+2&&d.reinforcements.every(id=>eById(id)?.type===typeOf(id)),'Imboscata '+d.id);
  respawnAll();check(!d.sprung&&!d.reinforcements.some(eById),'Ripristino imboscata');
  d.sprung=true;EN=[];PL.inv=500;
  const walk=pts=>{
    for(const c of pts){
      let budget=360;
      while(hyp(PL.x-c.x,PL.z-c.z)>.36&&--budget){
        G.cy=Math.atan2(c.x-PL.x,c.z-PL.z);IN.mz=1;update(.025);
        check(depthCell(d,PL.x,PL.z)!='#','Attraversamento di una parete')
      }
      check(budget>0,d.id+' percorso '+c.i+','+c.j+' da '+PL.x+','+PL.z)
    }
    IN.mz=0;PL.vel=0
  };
  T.go(start.x,start.z,PI);walk(path(start,loot));check(S.f[d.id+'Found'],'Scoperta '+d.id);
  use('item');check(S.f[d.secret],'Reliquia '+d.id);
  walk(path(loot,d.lever));use('lever');
  check(!d.gateCol.on&&WF(d.gateKey)&&loadS()&&WF(d.gateKey),'Salvataggio scorciatoia '+d.id);
  check(mapPoints().some(m=>m.type=='shortcut'&&m.col=='open'),'Mappa scorciatoia');
  walk(path(d.lever,start));
  const short=path(start,boss);
  check(short.includes(d.gate)&&short.length<full.length,'Scorciatoia inefficace '+d.id);
  walk(short);
  check(inside(a,PL),'Arena raggiungibile');
  respawnAll();T.sim(.18);
  const b=G.boss;check(b?.bid==d.boss,'Attivazione '+d.boss);
  b.hp=b.mhp*.5;PL.inv=5;T.sim(1.3);
  check(b.ph2&&HZ.length>0,'Seconda fase '+d.boss);
  updEnv(0,1);render(.025);check(!gl.getError(),'WebGL '+d.id);
  hitEnemy(b,1e5,0);check(S.f[d.reward]&&S.f[d.boss],'Ricompensa '+d.id);
  T.go(a.x,a.z,0);setSt(PL,'move');use('passage');
  check(!depthAt(PL.x)&&loadS()&&S.f[d.secret]&&S.f[d.reward],'Ritorno e salvataggio');
  toFire('start');check(!EN.some(e=>e.bid==d.boss),'Miniboss sconfitto')
}
// Effetti persistenti delle otto reliquie sotterranee.
check(abs(pSp()-93.5)<.01,'Potenza magica');
const enemy=spawnE('knight',0,126);EN=[enemy];T.go(0,128,PI);
PL.inv=0;PL.hp=200;PL.guard=1;PL.gT=.01;
hurtP(50,enemy,{prj:1});check(abs(PL.hp-219.8)<.01,'Cura della parata');
PL.guard=0;PL.fp=0;enemy.seen=1;enemy.x=0;enemy.z=126;enemy.y=PL.y;
pAtk('slash1',1);pSwing(CL.slash1.hit);check(PL.fp==3,'Mana in mischia');
const h0=enemy.hp;hitEnemy(enemy,100,10,{heavy:1});
check(h0-enemy.hp==115,'Midollo di Brace');
PL.inv=0;PL.hp=100;hurtP(50,enemy,{prj:1});
check(abs(PL.hp-60)<.01,'Corona di Brina');
stunE(enemy);enemy.critBy=PL;PL.tgt=enemy;PL.done=0;setSt(PL,'crit',CL.crit);
const before=enemy.hp;PL.ct=.43;updP(.025);
check(before-enemy.hp==Math.round(42*3.6*1.2),'Danno critico');
PL.hp=150;PL.st=40;PL.fp=10;hitEnemy(enemy,1e5,0);
check(abs(PL.hp-(150+mHP()*.08))<.01&&PL.st==58&&PL.fp==20,'Radice Ardente e Sudario');
S=newS();G.slow=1;G.hs=0;toFire('start');save();
return 'ok'
