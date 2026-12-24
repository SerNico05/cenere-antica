// Eseguito da solo.mjs (e standalone su 9367). Verifica fortezza, rovine di Vael,
// cappella, archi di confine, accessibilità degli oggetti e percorribilità delle strade.
const check=(v,msg)=>{if(!v)throw Error(msg)};
check(typeof buildFortress=='function','buildFortress mancante');

// 1. Verifica che il campanile e le luci architettoniche siano registrati
check(mapTowers.some(t=>hyp(t.x+7.5,t.z-203.2)<1),'Campanile della Cappella non registrato');
check(LIGHTS.some(l=>hyp(l.x,l.z-201.8)<3),'Luce vetrata Cappella mancante');
check(LIGHTS.some(l=>hyp(l.x+108,l.z-176)<3),'Luce Santuario del Lago mancante');

// 2. Verifica che tutti gli oggetti dentro le case di Vael, Rocca e Cappella restino raggiungibili
const pickups=[
  ['st0',5.5,199],['seed2',146,34],['gs',146,-12],['st7',128,33],['st8',164,-14],
  ['seed4',38,-112],['talSt',-38,-113],['st11',36,-138],['st12',-46,-200],['st13',46,-160],
  ['talHp',134,-129.5]
];
for(const[id,x,z]of pickups){
  const e={x,z,y:hAt(x,z)};
  collide(e,.36);collide(e,.36);
  const drift=hyp(e.x-x,e.z-z);
  check(drift<.85,'Oggetto '+id+' ostruito da nuova architettura (spostamento '+drift.toFixed(2)+'m)')
}

// 3. Verifica che il cancello GATE resti intatto e le strade principali con archi siano percorribili
S=newS();toFire('start');
S.f.gate=1;GATE.on=false;
for(const idx of [1,2,3,4]){
  const r=ROADS[idx];
  T.go(...r[0].slice(0,2),0);
  const res=T.walk(r.map(p=>[p[0],p[1]]));
  check(res=='ok','Strada '+idx+' bloccata: '+res)
}
IN.mz=0;

// 4. Verifica rendering senza errori WebGL nei punti chiave (Rocca, Vael, Cappella, Lago)
const views=[
  ['rocca',0,-66,PI,.14],
  ['vael',114,13,PI*.5,.12],
  ['cappella',0,174,0,.16],
  ['lago',-122,162,1.1,.12]
];
for(const[name,x,z,yaw,pit]of views){
  T.go(x,z,yaw,pit);CAM.ty=PL.y+1.6;
  for(const q of [0,3]){
    setQ(q);updEnv(.016,1);render(.016);
    check(gl.getError()==gl.NO_ERROR,'Errore WebGL in '+name+' ('+QL[q].n+')')
  }
}

S=newS();toFire('start');GATE.on=true;setQ(2);updEnv(0,1);render(.016);
return {pickupsOk:pickups.length,roadsOk:4,viewsOk:views.length};
