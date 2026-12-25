// Eseguito da solo.mjs. Verifica sia lo stato GL sia i pixel della scena.
const check=(v,msg)=>{if(!v)throw Error(msg)};
function frame(){
  render(0);
  check(gl.getParameter(gl.FRAMEBUFFER_BINDING)===null,'Framebuffer scena ancora attivo');
  check(gl.getParameter(gl.ACTIVE_TEXTURE)==gl.TEXTURE0,'Unità texture non ripristinata');
  check(gl.getError()==gl.NO_ERROR,'Errore WebGL in '+QL[O.q].n)
}
T.go(0,180,PI,.36);CAM.ty=PL.y+1.55;T.sim(.1);
for(const q of [0,1,2,3]){
  setQ(q);frame();
  check(shadows.active===(q>=2)&&shadows.size===(QL[q].shadow||0),'Ombre '+QL[q].n);
  check(CINEMA.state.active===(q>0),'Effetti '+QL[q].n);
  if(q)check(CINEMA.state.w==cv.width&&CINEMA.state.h==cv.height,'Dimensioni scena');
  else check(!CINEMA.state.sceneFB,'Buffer non liberati')
}
// Il punto a terra sotto l'ombra del torso deve schiarirsi quando il
// personaggio scompare, su lati opposti della strada fra mattina e pomeriggio.
const samples=[];
for(const hour of [10,16]){
  S.hour=hour;updEnv(0,1);frame();
  const x=PL.x-E.dir[0]/E.dir[1],z=PL.z-E.dir[2]/E.dir[1];
  const [u,v]=project(x,hAt(x,z),z);
  function patch(){
    const pixels=new Uint8Array(32*32*4);
    gl.readPixels(Math.round(u*cv.width/innerWidth)-16,Math.round((1-v/innerHeight)*cv.height)-16,
      32,32,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
    let sum=0;
    for(let i=0;i<pixels.length;i+=4)sum+=pixels[i]+pixels[i+1]+pixels[i+2];
    return sum/(32*32*3)
  }
  const shade=patch();PL.dis=1;frame();const lit=patch();PL.dis=0;
  check(shade>0&&lit-shade>5,'Ombra assente alle '+hour+' ('+shade+' / '+lit+')');
  samples.push(Math.round(lit-shade))
}
RS.s=.6;resize();frame();check(shadows.size==1024,'Riduzione adattiva della mappa');
RS.dm=.7;frame();check(shadows.size==512,'Ombre a distanza ridotta');
setQ(2);S.hour=2;updEnv(0,1);frame();check(shadows.active&&E.night>.9,'Ombra lunare');
S.f.elk=1;mountT();T.sim(.1);frame();check(PL.mount,'Ombre in sella');
dismount();T.go(DEPTHS[0].cx,48,-PI/2);frame();check(!shadows.active&&CINEMA.state.active,'Sotterraneo');
setSt(PL,'cast',CL.cast);PL.ct=.37;frame();
const hasFire=()=>[0,1,2,3].some(i=>LC[3*i]>1&&
  abs(LP[4*i]-(PL.x+sin(PL.yaw)*.8))<.01&&abs(LP[4*i+1]-PL.y-1.45)<.01&&
  abs(LP[4*i+2]-(PL.z+cos(PL.yaw)*.8))<.01);
check(hasFire(),'Luce del lancio');
setSt(PL,'move');frame();check(!hasFire(),'Luce rimasta dopo il lancio');
setQ(0);frame();check(!shadows.size&&!CINEMA.state.ready,'Rilascio risorse');
T.start(1);
return {preset:QL.length,contrastoOmbra:samples};
