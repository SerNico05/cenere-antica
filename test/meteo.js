// Eseguito da solo.mjs (e standalone su 9367). Verifica riflessi sull'acqua, onde dei personaggi,
// pioggia, temporali, fulmini, neve depositata, pozzanghere, vento e assenza di errori WebGL.
const check=(v,msg)=>{if(!v)throw Error(msg)};
function frame(dt=.016){
  updEnv(dt,0);render(dt);
  check(gl.getParameter(gl.FRAMEBUFFER_BINDING)===null,'Framebuffer non ripristinato');
  check(gl.getParameter(gl.ACTIVE_TEXTURE)==gl.TEXTURE0,'Unità texture non ripristinata');
  check(gl.getError()==gl.NO_ERROR,'Errore WebGL ('+WEATHER.mode+' / '+QL[O.q].n+')')
}
function sampleAvg(cx,cy,sz=28){
  const px=new Uint8Array(sz*sz*4);
  gl.readPixels(clamp(Math.round(cx-sz/2),0,cv.width-sz),clamp(Math.round(cy-sz/2),0,cv.height-sz),sz,sz,gl.RGBA,gl.UNSIGNED_BYTE,px);
  let r=0,g=0,b=0;const n=sz*sz;
  for(let i=0;i<px.length;i+=4){r+=px[i];g+=px[i+1];b+=px[i+2]}
  return[r/n,g/n,b/n]
}

// 1. Riflessi planari e onde al Lago delle Voci
S=newS();toFire('start');
WEATHER.set('clear',true);
T.go(-110,152,-PI/2,.18);CAM.ty=PL.y+1.6;T.sim(.05);
for(const q of [0,1,2,3]){
  setQ(q);frame();
  check(WEATHER.refl.active===(q>=2),'Riflesso acqua errato in '+QL[q].n);
  if(q<2)check(!WEATHER.refl.ready,'Buffer riflesso non liberato in '+QL[q].n)
}

// Onde generate dal nuoto/passaggio del giocatore in acqua
T.go(-132,148,0,.22);PL.y=floatY;CAM.ty=PL.y+1.3;
WEATHER.ripples.fill(0);WEATHER.ripCd=0;
IN.mz=1;
for(let i=0;i<18;i++){T.sim(.025);updEnv(.025)}
IN.mz=0;check(PL.swim,'Il personaggio deve essere in superficie');
let ripCount=0;
for(let i=0;i<8;i++)if(WEATHER.ripples[i*4+2]>0)ripCount++;
check(ripCount>=1,'Nessuna onda generata dal passaggio in acqua');
frame();

// Due scie devono coesistere. Un compagno immerso non solleva onde in superficie.
const mate={ok:1,mesh:'r_swimmer',x:PL.x+1,z:PL.z,y:floatY,state:'move',spd:2};
RPS.push(mate);
try{
  WEATHER.ripples.fill(0);WEATHER.ripCd=0;
  updEnv(.025);
  const ownWave=x=>WEATHER.ripples.some((v,i)=>i%4==0&&abs(v-x)<.01&&WEATHER.ripples[i+2]>0);
  check(ownWave(PL.x)&&ownWave(mate.x),'Manca la scia di un nuotatore');
  mate.y=floatY-1;WEATHER.ripples.fill(0);WEATHER.ripCd=0;updEnv(.025);
  check(!ownWave(mate.x),'Scia rimasta dopo immersione')
}finally{RPS.pop()}

// Sott'acqua il riflesso planare si disattiva
T.go(-136,148,0,.1);PL.y=floatY-1;CAM.ty=PL.y+1.3;frame();
check(CAM.y<WATER,'Telecamera non immersa');
check(!WEATHER.refl.active,'Riflesso attivo sott\'acqua');

// 2. Pioggia, pozzanghere, temporali, fulmini e vento sulla Piana dei Caduti
toFire('start');T.go(0,180,PI,.38);CAM.ty=PL.y+1.55;setQ(3);
WEATHER.set('clear',true);updEnv(0,1);frame();
const clearGnd=sampleAvg(cv.width*.5,cv.height*.26);
const clearWind=hyp(WEATHER.windX,WEATHER.windZ);

// Pioggia + superfici bagnate e pozzanghere
WEATHER.set('rain',true);frame();
check(WEATHER.rain>.8&&WEATHER.wetness>.9&&WEATHER.puddles>.7,'Stato pioggia/pozzanghere errato');
const rainWind=hyp(WEATHER.windX,WEATHER.windZ);
check(rainWind>clearWind*1.8,'Vento pioggia non aumentato');

// Temporale + fulmine 3D ramificato + flash luminoso
WEATHER.set('storm',true);frame(.01);
check(WEATHER.storm>.9&&WEATHER.bolt&&WEATHER.bolt.segs.length>=9&&WEATHER.flash>.5,'Temporale/fulmine non attivo');
const stormWind=hyp(WEATHER.windX,WEATHER.windZ);
check(stormWind>rainWind,'Vento temporale non superiore alla pioggia');
for(const q of [0,1,2,3]){setQ(q);frame(.01)}
setQ(3);

// 3. Neve che si deposita sul terreno (schiarisce visibilmente la strada/terra scura)
WEATHER.set('snow',true);frame(.01);
check(WEATHER.snow>.9&&WEATHER.snowCover>.8,'Accumulo neve non attivo');
const snowGnd=sampleAvg(cv.width*.5,cv.height*.26);
const lum=c=>c[0]*.2126+c[1]*.7152+c[2]*.0722;
check(lum(snowGnd)>lum(clearGnd)+14,'Neve non visibile sul terreno ('+Math.round(lum(clearGnd))+' -> '+Math.round(lum(snowGnd))+')');

// 4. Sotterraneo: meteo visivo spento, vento 0, nessun riflesso acqua
T.go(DEPTHS[0].cx,48,-PI/2);frame();
check(!WEATHER.refl.active&&WEATHER.windX===0&&WEATHER.windZ===0,'Meteo attivo nei sotterranei');
const uRoom=weatherUniforms(depthAt(PL.x));
check(uRoom[0]===0&&uRoom[1]===0&&uRoom[2]===0&&uRoom[3]===0,'Uniform meteo non azzerate nei sotterranei');

// 5. Coerenza deterministica con worldHour() + ripristino stato pulito
WEATHER.auto();
S=newS();toFire('start');
S.hour=10;updEnv(0,1);check(WEATHER.mode=='clear','Ore 10 in Piana deve essere sereno');
S.hour=16;updEnv(0,1);check(WEATHER.mode=='clear','Ore 16 in Piana deve essere sereno');
S.hour=12.5;updEnv(0,1);check(WEATHER.mode=='storm','Ore 12:30 in Piana deve essere temporale');
S=newS();toFire('start');setQ(2);updEnv(0,1);frame();
return {ripCount,lumClear:Math.round(lum(clearGnd)),lumSnow:Math.round(lum(snowGnd)),stormWind:+stormWind.toFixed(1)};
