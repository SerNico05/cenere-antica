// Verifica sia la geometria dei passaggi, sia il movimento del personaggio.
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
function clear(x,z,r,msg){
  const e={x,z,y:hAt(x,z)};
  collide(e,r);check(hyp(e.x-x,e.z-z)<.001,msg+' a '+x+', '+z)
}
T.start(1);
let visited=0;
for(const village of hamlets){
  const {x,z,n,homes}=village;
  clear(x,z,.6,n);
  for(const home of homes){
    const {x,z,yaw,d}=home;
    const loc=t=>[x+t*sin(yaw),z+t*cos(yaw)];
    for(let i=0;i<=(d+2)*10;i++)clear(...loc(i/10),.63,'Ingresso di '+n);
    check(!solidAt(x,hAt(x,z)+1.55,z)&&solidAt(x,hAt(x,z)+3.6,z),'Copertura di '+n);
    T.go(...loc(d+2),yaw+PI);
    check(T.walk([loc(-1)])=='ok','Entrata bloccata in '+n);
    check(T.walk([loc(d+3)])=='ok','Uscita bloccata in '+n);
    IN.mz=0;visited++
  }
  for(const [kind,u,v] of SP)if(hyp(u-x,v-z)<13)clear(u,v,kind=='giant'?1.25:.6,kind);
  for(const q of [0,3]){
    T.go(x,z,PI);CAM.ty=PL.y+1.55;setQ(q);updEnv(.01,1);render(.01);
    check(gl.getError()==gl.NO_ERROR,'Errore WebGL in '+n)
  }
}
for(const {x,z,id} of ITEMS)if(['st1','st3','seed1'].includes(id))clear(x,z,.48,id);
const zoom=mapView.zoom,marks=()=>mapPoints().filter(m=>m.type=='village');
mapView.zoom=1;check(!marks().length,'Villaggi visibili senza zoom');
mapView.zoom=2;check(marks().length==2,'Villaggi mancanti dalla carta');
mapView.hidden.add('zone');check(!marks().length,'Filtro villaggi ignorato');
mapView.hidden.delete('zone');mapView.zoom=zoom;
check(visited==6,'Edifici mancanti');
T.start(1);
return {villages:hamlets.length,doors:visited};
