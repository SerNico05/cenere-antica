// Prova dinamica delle pattuglie, compresi i rinforzi riservati alle imboscate.
const check=(v,m)=>{if(!v)throw Error(m)};
T.start(1);S.hour=12;toFire('start');
const ids=Object.keys(BESTIARY),seen=new Set(),counts={};
check(ids.length==11,'Pattuglie mancanti');
for(const [i,[id,x,z,kind]] of SP.entries()){
  if(!ids.includes(id))continue;
  const t=ET[id],d=depthAt(x);
  check(typeOf(i)==id&&i<200,'ID '+id);
  check(!solidAt(x,hAt(x,z)+1,z,t.r)&&(d||hAt(x,z)>WATER),'Ostacolo '+[id,x,z]);
  check(!FIRES.some(f=>hyp(f.x-x,f.z-z)<t.sight),'Falò esposto '+[id,x,z]);
  check(!Object.values(ARENAS).some(a=>inside(a,{x,z})),'Pattuglia in arena '+id);
  if(kind=='ambush'){check(!eById(i)&&d.reinforcements.includes(i),'Rinforzi '+id);continue}
  check(eById(i)?.type==id,'Spawn '+id);
  counts[id]=(counts[id]||0)+1
}
const trial=(id,distance)=>{
  EN=[];PRJ.length=HZ.length=0;T.go(62,72,PI);PL.inv=30;PL.hp=mHP();setSt(PL,'move');
  const e=spawnE(id,62,72-distance);EN=[e];e.yaw=0;e.ai=0;e.cd=0;
  for(let i=0;i<5&&e.state!='atk';i++)updE(e,.02,{n:0});
  check(e.seen&&e.state=='atk','Aggancio '+id);
  return e
};
for(const id of ids){
  const t=ET[id],a=t.A[0],distance=({bogtusk:10,moonbow:12,rimefang:7,hewer:9,orrery:8,tinder:8,knell:7})[id]||2;
  check(counts[id]&&MESH[id]?.n>0&&!seen.has(MESH[id]),'Modello '+id);seen.add(MESH[id]);
  for(const action of t.A){
    const c=CL[action.c];check(c?.name==action.c,'Nome clip '+id);
    check((action.ev||[]).every(([time,ev])=>time<c.dur&&EV[ev]),'Evento '+id);
    const o=new Float32Array(NP);
    for(let i=0;i<20;i++){sample(c,i*c.dur/20,o);check(o.every(Number.isFinite),'Posa '+id)}
  }
  const e=trial(id,distance);
  startA(e,a);const c=e.clip;
  for(let i=0;i<Math.floor((c.dur-.03)/(a.s*.02));i++){
    updE(e,.02,{n:0});
    if(i===14){updEnv(0,1);render(.01);check(e.vis&&!gl.getError(),'WebGL '+id)}
    if(e.clip!==c)break;
    check(e.B.every(Number.isFinite),'Ossa '+id)
  }
  if(id=='moonbow')check(PRJ.filter(b=>b.k=='arrow').length===2,'Doppio tiro');
  if(id=='bogtusk')check(e.z>71,'Carica '+[e.x,e.z,e.state,e.ct]);
  if(id=='penitent'||id=='pall'||id=='rimefang')check(e.atk===t.A[1],'Secondo attacco '+id);
  if(id=='hewer'||id=='orrery'||id=='pall')check(HZ.length===({hewer:5,orrery:3,pall:1})[id]&&HZ.every(h=>h.k=='pillar'&&h.dl>.4),'Fratture '+id);
  if(id=='tinder'||id=='knell'){
    const h=HZ[0];check(h?.k==(id=='knell'?'ring':'pool'),'Zona '+id);
    PL.inv=0;updHz(.1);check(PL.hp===mHP(),'Preavviso '+id);
    if(id=='knell'){
      h.t=h.dl+hyp(h.x-PL.x,h.z-PL.z)/h.sp;PL.y+=1;updHz(.01);
      check(PL.hp===mHP(),'Salto onda');PL.y-=1
    }else h.t=.85;
    updHz(.02);check(PL.hp<mHP(),'Danno '+id)
  }
}
const v=trial('votive',2);
setSt(v,'wait');hitEnemy(v,50,5);
check(v.mhp-v.hp==11&&v.counterUntil>v.time,'Scudo');
updE(v,.02,{n:0});check(v.clip===CL.wardThrust,'Risposta');
setSt(v,'wait');hitEnemy(v,50,80,{heavy:1});check(v.state=='stun','Rottura guardia');
const d=DEPTHS[0],g=d.gate;
T.go(g.x,g.z+2,PI);PL.inv=0;PL.hp=mHP();HZ.length=0;
const e=spawnE('knell',g.x,g.z-2);
check(!markGround(e,PL.x,PL.z),'Lancio oltre la grata');
EV.knell(e,e.T.A[0]);updHz(.48+4/6.7);check(PL.hp==mHP(),'Onda oltre la grata');
T.start(1);return counts
