// Verifica le pose senza intervenire nelle regole di movimento o nelle collisioni.
const check=(v,msg)=>{if(!v)throw Error(msg)};
const model=(e,n)=>{for(let i=0;i<n;i++){e.time+=1/60;animate(e,1/60)}};
const actor=mkE({scale:1,r:.36,w:1},0,180);actor.mesh='p_sword';
T.go(0,180,PI);model(actor,60);
const rest=actor.cloth.pitch[2];
actor.spd=8;model(actor,40);
const run=actor.cloth.pitch[2];check(run>rest+.26,'Il mantello non si solleva');
actor.spd=0;model(actor,1);check(actor.cloth.pitch[2]>rest+.2,'Inerzia del mantello');
// Confronta due svolte opposte con lo stesso vento.
const other={...actor,B:actor.B.slice(),pose:actor.pose.slice(),cloth:structuredClone(actor.cloth)};
for(let i=0;i<8;i++){
  actor.yaw+=.1;other.yaw-=.1;model(actor,1);model(other,1)
}
check(other.cloth.side-actor.cloth.side>.1,'Svolta');
model(actor,110);check(abs(actor.cloth.pitch[2]-rest)<.07,'Il mantello non torna a riposo');
let slope=false;
for(let z=160;z<190&&!slope;z++)for(let x=-20;x<=20;x++){
  const h=hAt(x+.4,z+.4);
  if(h<WATER||slopeAt(x+.4,z+.4)<.22||slopeAt(x+.4,z+.4)>.42)continue;
  actor.x=x+.4;actor.z=z+.4;actor.y=h;actor.yaw=0;model(actor,80);
  const fk=actor.pose.slice();bones(actor,1/60);
  check(fk.every((v,i)=>v===actor.pose[i])&&actor.y===h,'La posa di rete o il corpo sono cambiati');
  for(const a of [180,192]){
    const b=actor.B,sole=affPt(b,a,0,-.085,0);
    check(abs(sole[1]-hAt(sole[0],sole[2]))<.04,'Piede fuori dal terreno');
    check(b[a+5]<.999,'Stivale orizzontale in pendenza')
  }
  slope=true;break
}
check(slope,'Nessuna pendenza trovata');
for(const [name,c] of Object.entries(CL)){
  const pose=new Float32Array(NP);
  for(const [t,key] of c.keys){
    sample(c,t,pose);
    check(pose.every((v,i)=>abs(v-key[i])<.001),'Posa cambiata '+name+' '+t)
  }
}
setQ(2);T.go(0,180,PI);T.sim(.1);
for(const id of BID){
  const e=spawnE(id,0,175);e.bid=id;e.yaw=0;
  e.ph2=1;model(e,18);
  check(e.growth>0&&e.growth<1,'Trasformazione '+id);
  model(e,44);check(e.growth===1&&e.formBones.every(Number.isFinite),'Scheletro '+id);
  EN=[e];render(0);
  check(phaseForms[id]?.n>0&&gl.getError()==gl.NO_ERROR,'Disegno '+id);
  resetBoss(e);check(!e.ph2&&!e.growth,'Ripristino '+id)
}
T.start(1);
return {boss:BID.length,clip:Object.keys(CL).length,pendenza:slope};
