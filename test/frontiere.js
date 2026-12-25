const check=(v,msg)=>{if(!v)throw Error(msg)};
check(WORLD_SIZE%CH==0&&WORLD_SIZE===1024&&ENV.length==ZN.length,'Dimensioni o biomi');
check(SP.length<200&&new Set(EN.map(e=>e.id)).size==EN.length,'ID di rete sovrapposti');
check(FIRES.length==21&&new Set(FIRES.map(f=>f.id)).size==21,'Falò mancanti o duplicati');
for(const [id,fire,road,zone] of [['beast','mire',1,1],['serin','lunar',2,2],['triad','oath',15,4],
  ['fenra','frost',5,8],['gorm','titan',6,8],['morwen','witch',7,0]]){
  const a=ARENAS[id],b=BOSS[id],r=ROADS[road],f=FIRES.find(q=>q.id==fire);
  const [x,z,h]=r.at(-1),d=hyp(x-f.x,z-f.z);
  check(x==a.x&&z==a.z&&zoneW(x,z)[zone]>.8&&d>a.r+20&&d<65,'Approccio '+id);
  check(inside(a,b)&&!solidAt(b.x,h+1,b.z,.5),'Posizione boss '+id);
  for(const path of ROADS)if(path!==r)for(const [u,v] of path)
    check(hyp(u-x,v-z)>a.r+30,'Bivio in arena '+id);
  for(let i=0;i<32;i++){
    const u=x+cos(i*TAU/32)*a.r,v=z+sin(i*TAU/32)*a.r;
    check(abs(hAt(u,v)-h)<.1,'Dislivello arena '+id)
  }
  S=newS();toFire(fire);
  check(!solidAt(PL.x,PL.y+1,PL.z,.5)&&PL.y>WATER&&findNear()?.f?.id==fire,'Viaggio al falò '+fire);
  check(!SP.some(([t,u,v])=>hyp(f.x-u,f.z-v)<ET[t].sight),'Agguato al falò '+fire)
}
for(const {cx} of DEPTHS){
  const old=cx-256;
  const s=restoreWorld({pin:{x:old+2,z:5},drop:{x:old-3,z:-2,n:37}});
  check(depthAt(s.pin.x)?.cx===cx&&depthAt(s.drop.x)?.cx===cx&&s.drop.n===37&&s.world==3,'Migrazione profondità '+cx);
  check(restoreWorld(s).pin.x===s.pin.x&&depthCell(depthAt(s.drop.x),s.drop.x,s.drop.z)!='#','Destinazione migrazione '+cx)
}
const previous=restoreWorld({pin:{x:-38,z:-46,n:'I Tre Giurati'},fire:'witch',f:{beast:1}});
check(previous.pin.x==cloister.x&&previous.pin.z==cloister.z&&previous.f.beast&&previous.fire=='witch','Migrazione superficie');
for(const [x,z] of [[246,-238],[223,296],[-205,-264]])
  check(LIGHTS.some(l=>l.x==x&&l.z==z&&l.sub),'Cippo mancante '+[x,z]);
const occupied=[];
for(const [t,x,z] of SP)if(!depthAt(x)&&hyp(x,z)>235&&(solidAt(x,hAt(x,z)+1,z,ET[t].r)||hAt(x,z)<WATER))occupied.push([t,x,z]);
check(!occupied.length,'Pattuglia bloccata '+occupied.join(' / '));
S=newS();toFire('start');PL.inv=99;EN=[];
const blocked=[];
for(const r of ROADS.slice(10)){
  T.go(r[0][0],r[0][1],0);
  const msg=T.walk(r.map(([x,z])=>[x,z]));
  if(msg!='ok')blocked.push('Via da '+r[0]+' '+msg)
}
check(!blocked.length,blocked.join(' / '));IN.mz=0;
for(const [x,z] of [[-221,91],[-257,57],[-289,-32],[-132,-255],[-76,-290],[74,-263],[-287,-37],[65,-266],[-342,-130],[331,-22],[-141,360],[-166,386],[-224,-290],[270,-262],[253,305],[-336,218],[104,362],[272,-116]]){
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
