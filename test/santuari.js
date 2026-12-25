// Verifica l'intero disco, compresi i piccoli ostacoli che non fermano la telecamera.
const check=(v,m)=>{if(!v)throw Error(m)};
const fires={beast:'mire',serin:'lunar',triad:'oath',fenra:'frost',gorm:'titan',morwen:'witch'};
const obstacles=[],colliders=new Set(COL.flat());
for(const [id,name] of Object.entries(sanctuaryNames)){
  const a=ARENAS[id];
  for(const c of colliders){
    if(c.on&&c.ceiling===undefined&&inCol2D(a.x,a.z,a.r,c))obstacles.push([id,c.x,c.z])
  }
  check(mapTowers.some(p=>hyp(p.x-a.x,p.z-a.z)<a.r+15),'Architettura assente '+name);
  check(sanctuaryAt(a.x,a.z)==id,'Luogo '+name);
  G.sanctuary=null;bigT=0;T.go(a.x,a.z,0);
  check(zoneEl.textContent.startsWith(name)&&zoneEl.querySelector('#st-epi')?.textContent,'Epitaffio '+name);
}
check(!obstacles.length,'Collider nel disco '+JSON.stringify(obstacles));
for(const [id,fire] of Object.entries(fires)){
  S=newS();toFire(fire);PL.inv=99;EN=[];
  const a=ARENAS[id],msg=T.walk([[a.x,a.z]]);
  check(msg=='ok','Accesso da '+fire+' '+msg);
  IN.mz=0;updEnv(.01,1);
  check(G.sanctuary===id,'Ingresso '+id);
  render(.01);
  check(gl.getError()===gl.NO_ERROR,'Rendering '+id)
}
S=newS();toFire('start');updEnv(.01,1);
check(!G.sanctuary,'Uscita dai santuari');
return {arene:Object.keys(sanctuaryNames).length,accessi:Object.keys(fires).length}
