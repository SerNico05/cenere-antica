const check=(v,msg)=>{if(!v)throw Error(msg)};
check(WORLD_SIZE%CH==0&&WORLD_SIZE>=672&&ENV.length==ZN.length,'Dimensioni o biomi');
check(SP.length<200&&new Set(EN.map(e=>e.id)).size==EN.length,'ID di rete sovrapposti');
S=newS();toFire('start');PL.inv=99;EN=[];
const blocked=[];
for(const r of ROADS.slice(10)){
  T.go(r[0][0],r[0][1],0);
  const msg=T.walk(r.map(([x,z])=>[x,z]));
  if(msg!='ok')blocked.push('Via da '+r[0]+' '+msg)
}
check(!blocked.length,blocked.join(' / '));IN.mz=0;
for(const [x,z] of [[-221,91],[-257,57],[-289,-32],[-132,-255],[-76,-290],[74,-263],[-287,-37],[65,-266]]){
  check(!solidAt(x,hAt(x,z)+1,z,.45)&&hAt(x,z)>WATER,'Oggetto o memoria non raggiungibile '+[x,z])
}
for(const [id,fire,zone] of [['salmar','salt',7],['eidra','dawn',8]]){
  const arena=ARENAS[id],b=BOSS[id];
  S=newS();toFire(fire);PL.inv=99;
  check(!solidAt(PL.x,PL.y+1,PL.z,.4)&&!depthAt(PL.x),'Falò '+fire);
  G.near=findNear();check(G.near?.f?.id==fire,'Interazione al falò '+fire);
  const enemy=EN.find(e=>e.bid===id);EN=[enemy];
  T.go(arena.x,arena.z+9,PI);T.sim(.22);updEnv(.01,1);
  check(G.zone==zone&&G.boss===enemy&&enemy.act&&E.fog.every(Number.isFinite),'Arena '+id);
  check(MESH[id]&&enemy.mhp==ET[id].hp,'Boss '+id);
  mapT();check(mapView.markers.some(m=>m.x==arena.x&&m.z==arena.z&&m.type=='boss'),'Indicatore '+id);
  mapT();wantLock=0;unlock();
  enemy.hp=enemy.mhp*.5;PL.inv=10;T.sim(1.05);render(.01);
  if(id=='salmar')check(HZ.filter(h=>h.k=='pillar').length>=18,'Doppia bordata');
  else{
    check(HZ.filter(h=>h.k=='thread').length==4,'Stella di gelo');
    const hp=PL.hp;PL.inv=0;
    updHz(.45);check(PL.hp==hp,'Danno prima del segnale');
    updHz(.63);check(PL.hp<hp,'Nessun danno sul filo');PL.inv=5;render(.01)
  }
  check(enemy.ph2&&HZ.every(h=>inside(arena,h,.5)),'Seconda fase '+id);
  const other=ARENAS[id=='eidra'?'salmar':'eidra'];
  const remote={k:'pillar',x:other.x,z:other.z,y:hAt(other.x,other.z),R:1.6,dl:1,d:45,c:FXD.ash};
  haz(remote);
  hitEnemy(enemy,1e5,0);
  check(HZ.length==1&&HZ[0]===remote,'Effetti della seconda arena cancellati');
  check(S.f[id]&&S.f[b.tal]&&S.souls==ET[id].xp,'Premio '+id);
  save();S=newS();check(loadS()&&S.f[b.tal]&&S.fire==fire,'Salvataggio '+id)
}
S.f.talSalt=1;toFire('start');EN=[];
roll(1,0,1);check(abs(PL.st-mST()+16.8)<.001,'Nodo del Marinaio');
setSt(PL,'move');PL.fp=12;press('cast');T.sim(.52);
check(PL.fp==0&&PRJ.some(b=>b.k=='fire'),'Filo dell’Aurora');
S=newS();toFire('start');G.near=null;IN.buf=null;wantLock=0;unlock();
return 'Strade, falò, arene, attacchi, premi e salvataggi OK'
