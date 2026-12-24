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
  T.go(d.cx,36,0);use('passage');check(!depthAt(PL.x)&&chartTarget(S.pin).x==x,'Uscita e meta');
  T.go(x,z+dir*2.7,0);use('passage');
  const t=d.traps[0];
  T.go(t.x,t.z,0);PL.inv=0;S.time=2.5;
  updateDepth(.025);check(PL.hp==mHP(),'Preavviso');
  S.time=3.2;PL.y+=1;updateDepth(.025);check(PL.hp==mHP(),'Salto sulle grate');
  PL.y=hAt(t.x,t.z);updateDepth(.025);
  const hp=PL.hp;PL.inv=0;updateDepth(.025);check(hp<mHP()&&PL.hp==hp,'Danno singolo');
  toFire(d.id);EN=[];PL.inv=500;
  // Attraversa la sala d’ingresso e il varco nascosto, poi torna indietro.
  const walk=pts=>{
    for(const [i,j] of pts){
      const X=d.cx+(i-6)*TILE,Z=(j-6)*TILE;
      let budget=360;
      while(hyp(PL.x-X,PL.z-Z)>.36&&--budget){
        G.cy=Math.atan2(X-PL.x,Z-PL.z);IN.mz=1;update(.025);
        check(depthCell(d,PL.x,PL.z)!='#','Attraversamento di una parete')
      }
      check(budget>0,d.id+' percorso '+i+','+j+' da '+PL.x+','+PL.z)
    }
    IN.mz=0;PL.vel=0
  };
  T.go(d.cx,34,PI);
  // Ogni cella abitabile deve avere un percorso verso il falò, anche per i nemici.
  for(const c of d.cells)if(c.k!='O')check(depthWaypoint(d,c,d.cx,36),'Cella isolata '+c.i+','+c.j);
  const paths={
    vesper:{side:[[6,11],[10,11],[10,8],[10,6]],arena:[[3,11],[3,8],[6,8],[6,2]]},
    glass:{side:[[6,10],[3,10],[2,10],[2,9],[1,9]],arena:[[7,10],[7,7],[3,7],[3,2]]},
    roots:{side:[[6,11],[6,10],[5,10],[5,6],[1,6]],arena:[[6,10],[9,10],[9,6],[9,2]]},
    ossuary:{side:[[6,11],[6,10],[7,10],[7,7],[9,7],[9,6],[11,6]],arena:[[6,10],[7,10],[7,7],[6,7],[6,2]]}
  };
  const {side,arena}=paths[d.id];
  walk(side);check(S.f[d.id+'Found'],'Scoperta '+d.id);
  use('item');check(S.f[d.secret],'Reliquia '+d.id);
  walk(side.slice(0,-1).reverse());
  walk(arena);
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
