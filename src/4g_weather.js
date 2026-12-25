/* ===== ACQUA E METEO: RIFLESSI, ONDE, PIOGGIA, TEMPORALI, FULMINI, NEVE E POZZANGHERE ===== */
const WEATHER={
  mode:'clear',target:'clear',locked:false,
  rain:0,storm:0,snow:0,clouds:0,wetness:0,puddles:0,snowCover:0,flash:0,
  windX:.9,windZ:.35,rainX:0,rainY:0,rainZ:0,
  bolt:null,boltSlot:-1,
  ripples:new Float32Array(32),ripIdx:0,ripCd:0,
  refl:{fb:null,tex:null,rb:null,w:256,h:144,ready:false,active:false},
};

const _wVP=new Float32Array(16),_wR=[0,0,0],_wU=[0,0,0],_wP=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
const _wUni=[0,0,0,0];

function addWaterRipple(x,z,str=1){
  const i=(WEATHER.ripIdx++%8)*4;
  WEATHER.ripples[i]=x;WEATHER.ripples[i+1]=z;
  WEATHER.ripples[i+2]=.01;WEATHER.ripples[i+3]=clamp(str,.25,1.5)
}

function triggerLightning(seed){
  const W=WEATHER;
  W.flash=1;
  const rng=seed!==undefined?RNG(seed):()=>Math.random();
  const rr=(a,b)=>a+(b-a)*rng();
  // Fulmine 3D ramificato nel cielo davanti alla telecamera
  const ang=G.cy+rr(-.58,.58),dist=rr(55,110);
  const bx=CAM.x+sin(ang)*dist,bz=CAM.z+cos(ang)*dist;
  const y0=max(hAt(bx,bz),WATER),y1=y0+rr(68,96);
  const segs=[],steps=9;
  let px=bx,py=y1,pz=bz;
  for(let i=1;i<=steps;i++){
    const t=i/steps,nx=bx+(i==steps?0:rr(-5.5,5.5)),ny=lerp(y1,y0,t),nz=bz+(i==steps?0:rr(-5.5,5.5));
    segs.push([px,py,pz,nx,ny,nz,.44*(1-t*.45)]);
    if(i==3||i==6){
      const sx=nx+rr(-12,12),sy=ny-rr(10,18),sz=nz+rr(-12,12);
      segs.push([nx,ny,nz,sx,sy,sz,.24])
    }
    px=nx;py=ny;pz=nz
  }
  W.bolt={segs,t:0,dur:.36};
  if(G.mode=='play'&&AC)soundscape.thunder(dist,ang-G.cy)
}

// Meteo coerente tra tutti i giocatori in base all'orario condiviso worldHour() e al bioma.
// Finestre da 1.5 ore di gioco (~67 s reali). Gli slot 1 (02:00), 6 (10:00) e 10 (16:00)
// nella Piana dei Caduti restano sereni così luce iniziale e prove ombre sono deterministiche.
const _W_PLAN={
  // 0: Piana, 2: Rovine
  plain:['clear','clear','rain','clear','clear','rain','clear','clear','storm','rain','clear','clear','rain','storm','clear','clear'],
  // 1: Palude, 5: Lago, 7: Saline
  wet:  ['rain','clear','storm','rain','clear','rain','clear','storm','rain','clear','rain','storm','rain','clear','storm','rain'],
  // 3: Rocca, 6: Falesie
  ash:  ['clear','clear','storm','clear','clear','clear','clear','storm','clear','clear','clear','storm','clear','storm','clear','clear'],
  // 4: Bosco Muto
  wood: ['snow','clear','rain','snow','clear','rain','clear','snow','rain','clear','clear','snow','rain','clear','snow','clear'],
  // 8: Alture dell'Aurora
  peak: ['snow','snow','clear','snow','snow','clear','snow','snow','snow','clear','snow','snow','clear','snow','snow','clear'],
};

function scheduledWeather(){
  const h=((worldHour()%24)+24)%24;
  const slot=Math.floor(h/1.5)&15;
  const w=E.w;
  if(w[8]>.45)return _W_PLAN.peak[slot];
  if(w[3]>.45||w[6]>.45)return _W_PLAN.ash[slot];
  if(w[4]>.45)return _W_PLAN.wood[slot];
  if(w[1]>.45||w[5]>.45||w[7]>.45)return _W_PLAN.wet[slot];
  return _W_PLAN.plain[slot]
}

WEATHER.set=function(kind,instant=false){
  if(!['clear','rain','storm','snow'].includes(kind))return;
  this.mode=this.target=kind;this.locked=true;
  if(instant){
    this.rain=kind=='rain'?.88:kind=='storm'?1:0;
    this.storm=kind=='storm'?1:0;
    this.snow=kind=='snow'?1:0;
    this.clouds=kind=='clear'?0:kind=='storm'?1:.76;
    this.wetness=kind=='rain'||kind=='storm'?1:0;
    this.puddles=kind=='rain'?.88:kind=='storm'?1:0;
    this.snowCover=kind=='snow'?.9:0;
    if(kind=='storm')triggerLightning();
    else{this.flash=0;this.bolt=null}
  }
};
WEATHER.auto=function(){this.locked=false};
WEATHER.strike=()=>triggerLightning();
WEATHER.addRipple=addWaterRipple;

function weatherTick(dt,snap){
  const W=WEATHER,room=depthAt(PL.x);
  if(!W.locked&&!room){
    W.target=scheduledWeather();
    W.mode=W.target
  }
  const k=snap?1:1-Math.exp(-dt*.48);
  const tRain=W.target=='rain'?.88:W.target=='storm'?1:0;
  const tStorm=W.target=='storm'?1:0;
  const tSnow=W.target=='snow'?1:(E.w[8]>.5&&W.target!='rain'&&W.target!='storm'?.42:0);
  const tCloud=W.target=='clear'?(E.w[8]>.5?.22:0):W.target=='storm'?1:.76;

  W.rain=lerp(W.rain,tRain,k);
  W.storm=lerp(W.storm,tStorm,k);
  W.snow=lerp(W.snow,tSnow,k);
  W.clouds=lerp(W.clouds,tCloud,snap?1:k*.75);

  // Vento in m/s esposto a mantelli, pioggia e neve
  const gust=.85+.28*sin(G.t*.55)+.14*sin(G.t*1.37+1.2);
  const baseSpd=(.9+W.rain*3.1+W.storm*4.8+W.snow*1.9)*gust;
  const wAng=.38+.22*sin(G.t*.18)+W.storm*.16*sin(G.t*.9);
  W.windX=room?0:cos(wAng)*baseSpd;
  W.windZ=room?0:sin(wAng)*baseSpd;
  // Integra il vento per evitare salti nella pioggia quando cambia velocità.
  W.rainX=(W.rainX+dt*W.windX*.65)%24;
  W.rainZ=(W.rainZ+dt*W.windZ*.65)%24;
  W.rainY=(W.rainY+dt*(19+W.storm*7))%16;

  // Accumulo fisico graduale di bagnato, pozzanghere e neve sul terreno
  const rainRate=max(W.rain,W.storm);
  const coldBase=(E.w[8]||0)*.58;
  if(snap&&!W.locked){
    W.wetness=rainRate>.1?rainRate:0;
    W.puddles=rainRate>.1?max(0,rainRate-.12):0;
    W.snowCover=W.snow>.5?.86:coldBase;
    if(W.storm<.4){W.flash=0;W.bolt=null}
  }else{
    if(rainRate>.1){
      W.wetness=min(1,W.wetness+dt*rainRate*.095);
      W.puddles=min(1,W.puddles+dt*max(0,rainRate-.2)*.06);
      W.snowCover=max(0,W.snowCover-dt*rainRate*.065)
    }else{
      W.wetness=max(0,W.wetness-dt*.03);
      W.puddles=max(0,W.puddles-dt*.022)
    }
    if(W.snow>.15){
      W.snowCover=min(1,W.snowCover+dt*W.snow*.052)
    }else{
      W.snowCover=lerp(W.snowCover,coldBase,1-Math.exp(-dt*.028))
    }
  }

  // Lampi sincronizzati sull'orario condiviso durante i temporali
  if(W.flash>0)W.flash=max(0,W.flash-dt*2.8);
  if(W.bolt){W.bolt.t+=dt;if(W.bolt.t>=W.bolt.dur)W.bolt=null}
  if(!room&&W.storm>.45&&G.mode=='play'){
    const bSlot=Math.floor(worldHour()*5.5);
    if(bSlot!=W.boltSlot){
      W.boltSlot=bSlot;
      if(!snap)triggerLightning(bSlot*2654435761|0)
    }
  }

  // Attenuazione della luce solare e tinte cupe durante pioggia/temporale
  if(!room&&CAM.y>=WATER){
    const dim=W.clouds*.36+W.storm*.18;
    if(dim>.005){
      const dMul=1-dim;
      for(let a=0;a<3;a++){
        E.sun[a]*=dMul;
        E.sky[a]=lerp(E.sky[a],E.sky[a]*.72+.06,dim);
        E.fog[a]=lerp(E.fog[a],(E.fog[0]+E.fog[1]+E.fog[2])*.28+.05,dim*.65)
      }
      E.den*=1+W.rain*.22+W.storm*.18+W.snow*.14
    }
    if(W.flash>.01){
      for(let a=0;a<3;a++){
        E.sky[a]+=[.11,.14,.19][a]*W.flash;
        E.fog[a]+=[.06,.08,.12][a]*W.flash
      }
    }
  }

  // Onde concentriche generate dal passaggio dei personaggi in acqua
  for(let i=0;i<8;i++){
    const age=W.ripples[i*4+2];
    if(age>0){
      const na=age+dt;
      W.ripples[i*4+2]=na>=2.6?0:na
    }
  }
  W.ripCd=max(0,W.ripCd-dt);
  if(!room&&W.ripCd<=0){
    // Un impulso per ciascun compagno, anche quando il giocatore nuota.
    let count=0;
    function wake(a,str){
      if(a.state=='dead'||a.y>WATER+.42||a.y<floatY-.42||hAt(a.x,a.z)>WATER+.14)return;
      const swim=a.swim||a.mesh?.endsWith('swimmer');
      if(!swim&&!(a.spd>.3))return;
      addWaterRipple(a.x,a.z,swim?str*1.12:str*clamp(.58+(a.spd||0)*.12,.5,1.25));
      count++
    }
    wake(PL,PL.mount?1.25:1);
    for(const r of RPS)if(r.ok&&hyp(r.x-PL.x,r.z-PL.z)<40)wake(r,r.mount?1.25:.9);
    for(const e of EN){
      if(count>=4)break;
      if(!e.far&&e.vis)wake(e,clamp(e.T.scale*.8,.6,1.35))
    }
    W.ripCd=count?max(PL.swim?.34:.24,count*.13):.08
  }
}

function weatherUniforms(room){
  if(room||CAM.y<WATER){_wUni[0]=_wUni[1]=_wUni[2]=_wUni[3]=0;return _wUni}
  const q=O.q|0;
  _wUni[0]=WEATHER.wetness;
  _wUni[1]=WEATHER.snowCover;
  _wUni[2]=WEATHER.flash;
  _wUni[3]=q>=1?WEATHER.puddles:0;
  return _wUni
}

/* ---------- FBO di riflessione planare sull'acqua (TEXTURE5, Media e Alta) ---------- */
function weatherFreeRefl(){
  const R=WEATHER.refl;
  if(R.tex)gl.deleteTexture(R.tex);
  if(R.rb)gl.deleteRenderbuffer(R.rb);
  if(R.fb)gl.deleteFramebuffer(R.fb);
  R.fb=R.tex=R.rb=null;R.ready=R.active=false
}

function ensureRefl(){
  const R=WEATHER.refl;
  if(R.ready)return true;
  gl.activeTexture(gl.TEXTURE5);
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,R.w,R.h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  const fb=gl.createFramebuffer(),rb=gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
  gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,R.w,R.h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
  const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;
  gl.bindRenderbuffer(gl.RENDERBUFFER,null);
  gl.bindTexture(gl.TEXTURE_2D,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,window.SCENE_FB||null);
  gl.activeTexture(gl.TEXTURE0);
  if(!ok){gl.deleteTexture(tex);gl.deleteRenderbuffer(rb);gl.deleteFramebuffer(fb);return false}
  R.fb=fb;R.tex=tex;R.rb=rb;R.ready=true;
  return true
}

function weatherRenderRefl(room,far){
  const R=WEATHER.refl;
  R.active=false;
  if(O.q<2){if(R.ready)weatherFreeRefl();return}
  if(room||CAM.y<WATER+.05)return;
  let hasWater=false;
  for(let i=0;i<VIS.length;i++)if(VIS[i].y0<WATER+.35&&VIS[i].d<135){hasWater=true;break}
  if(!hasWater||!ensureRefl())return;

  // Salva matrici della camera principale
  _wVP.set(VP);
  for(let i=0;i<3;i++){_wR[i]=CAMR[i];_wU[i]=CAMU[i]}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)_wP[i][j]=PLN[i][j];

  const asp=cv.width/cv.height,fov=viewFov(asp),t=Math.tan(fov*.5);
  const rY=2*WATER-CAM.y,rDy=-CAM.dy;
  setVP(CAM.x,rY,CAM.z,CAM.dx,rDy,CAM.dz,fov,asp,.15,1100);

  gl.bindFramebuffer(gl.FRAMEBUFFER,R.fb);
  gl.viewport(0,0,R.w,R.h);
  gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);

  // 1. Terreno e strutture sopra l'acqua (senza ombre per preservare TEXTURE4)
  gl.useProgram(PS.p);
  const u=PS.u,wf=weatherUniforms(false);
  gl.uniformMatrix4fv(u.uVP,false,VP);
  gl.uniform3f(u.uCam,CAM.x,rY,CAM.z);
  gl.uniform3fv(u.uSun,E.dir);gl.uniform3fv(u.uSunC,E.sun);
  gl.uniform3fv(u.uSky,E.sky);gl.uniform3fv(u.uGnd,E.gnd);
  gl.uniform3fv(u.uFog,E.fog);gl.uniform3fv(u.uGlow,E.glow);
  gl.uniform4f(u.uFP,E.den,min(far,160),G.t,1);
  gl.uniform4fv(u.uLP,LP);gl.uniform3fv(u.uLC,LC);
  gl.uniform3f(u.uGr,0,0,0);
  if(u.uWeath)gl.uniform4f(u.uWeath,wf[0],wf[1],wf[2],0);
  if(u.uClipY)gl.uniform1f(u.uClipY,WATER-.12);
  for(let i=0;i<VIS.length;i++){
    const c=VIS[i];
    if(c.d<min(far,150)&&c.y1>WATER+.15)drawMesh(c.m)
  }
  if(E.w[1]<.9&&TREEM){
    gl.disable(gl.CULL_FACE);
    gl.uniform4f(u.uFP,E.den,1e6,G.t,.11);
    drawMesh(TREEM);
    gl.enable(gl.CULL_FACE)
  }
  if(u.uClipY)gl.uniform1f(u.uClipY,-999);

  // 2. Personaggi vicini all'acqua riflessi tramite drawEnt(ku, e)
  gl.useProgram(PK.p);
  const ku=PK.u;
  gl.uniformMatrix4fv(ku.uVP,false,VP);
  gl.uniform3f(ku.uCam,CAM.x,rY,CAM.z);
  gl.uniform3fv(ku.uSun,E.dir);gl.uniform3fv(ku.uSunC,E.sun);
  gl.uniform3fv(ku.uSky,E.sky);gl.uniform3fv(ku.uGnd,E.gnd);
  gl.uniform3fv(ku.uFog,E.fog);gl.uniform3fv(ku.uGlow,E.glow);
  gl.uniform4f(ku.uFP,E.den,min(far,100),G.t,1);
  gl.uniform4fv(ku.uLP,LP);gl.uniform3fv(ku.uLC,LC);
  const reflEnt=e=>{
    if(e&&e.state!='dead'&&e.y>WATER-1.1&&hyp(e.x-CAM.x,e.z-CAM.z)<65)drawEnt(ku,e)
  };
  if(CAM.l>1)reflEnt(PL);
  if(PL.mount)reflEnt(ELK);
  if(G.mode!='film'&&!neraGone()&&hyp(NPC.x-PL.x,NPC.z-PL.z)<50)reflEnt(NPC);
  if(G.mode!='film'&&window.STORY)for(const e of Object.values(STORY.SNPC))if(e.active)reflEnt(e);
  for(const r of RPS)if(r.ok){reflEnt(r);if(r.mount)reflEnt(r.elk)}
  for(const e of EN)if(!e.far&&hyp(e.x-CAM.x,e.z-CAM.z)<55)reflEnt(e);

  // 3. Cielo, sole, luna, aurora e nuvole da temporale riflessi
  gl.disable(gl.CULL_FACE);
  gl.useProgram(PY.p);const yu=PY.u;
  gl.uniform3f(yu.uR,CAMR[0]*t*asp,0,CAMR[2]*t*asp);
  gl.uniform3f(yu.uU,CAMU[0]*t,CAMU[1]*t,CAMU[2]*t);
  gl.uniform3f(yu.uD,CAM.dx,rDy,CAM.dz);
  gl.uniform3fv(yu.uSun,E.solar);gl.uniform3fv(yu.uMoon,E.moon);
  gl.uniform1f(yu.uNight,E.night);gl.uniform1f(yu.uAurora,E.night*E.w[8]);
  gl.uniform3fv(yu.uSunC,E.sun);gl.uniform3fv(yu.uFog,E.fog);
  gl.uniform3fv(yu.uGlow,E.glow);gl.uniform3fv(yu.uTop,E.top);
  gl.uniform2f(yu.uT,G.t,QL[O.q].cl);
  if(yu.uSkyW)gl.uniform3f(yu.uSkyW,WEATHER.clouds,WEATHER.flash,WEATHER.storm);
  gl.bindBuffer(gl.ARRAY_BUFFER,QUADB);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
  gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);
  gl.drawArrays(gl.TRIANGLES,0,3);
  gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);

  // Ripristina camera principale e framebuffer della scena
  VP.set(_wVP);
  for(let i=0;i<3;i++){CAMR[i]=_wR[i];CAMU[i]=_wU[i]}
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)PLN[i][j]=_wP[i][j];
  gl.bindFramebuffer(gl.FRAMEBUFFER,window.SCENE_FB||null);
  gl.viewport(0,0,cv.width,cv.height);
  gl.enable(gl.CULL_FACE);
  R.active=true
}

function weatherBindWater(u){
  const wf=weatherUniforms(false);
  if(u.uRip)gl.uniform4fv(u.uRip,WEATHER.ripples);
  if(u.uWeath)gl.uniform4f(u.uWeath,wf[0],wf[1],wf[2],wf[3]);
  if(u.uMoon)gl.uniform3fv(u.uMoon,E.moon);
  if(u.uTop)gl.uniform3fv(u.uTop,E.top);
  if(u.uSkyM)gl.uniform2f(u.uSkyM,E.night,E.night*E.w[8]);
  if(u.uReflOn)gl.uniform1f(u.uReflOn,WEATHER.refl.active?1:0);
  if(u.uRefl&&WEATHER.refl.active){
    gl.activeTexture(gl.TEXTURE5);
    gl.bindTexture(gl.TEXTURE_2D,WEATHER.refl.tex);
    gl.uniform1i(u.uRefl,5);
    gl.activeTexture(gl.TEXTURE0)
  }
}

/* ---------- 3D Pioggia inclinata e Fulmini ramificati (disegnati via PC/dv) ---------- */
function weatherDrawFx(room){
  if(room||CAM.y<WATER)return;
  const W=WEATHER,q=O.q|0;
  // Strie di pioggia 3D inclinate dal vento
  if(W.rain>.05){
    const n=q>=3?125:q==2?84:q==1?48:24;
    const wx=W.windX*.65,wz=W.windZ*.65;
    const len=.92+W.storm*.48,wd=.017;
    const rx=CAMR[0]*wd,rz=CAMR[2]*wd;
    const al=(.18+.26*W.rain)*(1+W.flash*.9);
    const cr=(.70+W.flash*.3)*al,cg=(.80+W.flash*.2)*al,cb=(.94+W.flash*.06)*al;
    const cx=CAM.x+CAM.dx*7,cy=CAM.y+3,cz=CAM.z+CAM.dz*7;
    for(let i=0;i<n;i++){
      const sx=(i*73.13)%24,sy=(i*19.37)%16,sz=(i*41.89)%24;
      const x=cx+(((sx-cx+W.rainX)%24+24)%24-12);
      const y=cy+(((sy-cy-W.rainY)%16+16)%16-8);
      const z=cz+(((sz-cz+W.rainZ)%24+24)%24-12);
      if(y<WATER)continue;
      const tx=x-wx*.048*len,ty=y+len,tz=z-wz*.048*len;
      dv(x-rx,y,z-rz,cr,cg,cb,al);dv(x+rx,y,z+rz,cr,cg,cb,al);dv(tx+rx,ty,tz+rz,0,0,0,0);
      dv(x-rx,y,z-rz,cr,cg,cb,al);dv(tx+rx,ty,tz+rz,0,0,0,0);dv(tx-rx,ty,tz-rz,0,0,0,0)
    }
  }
  // Fulmine 3D ramificato nel cielo
  if(W.bolt){
    const f=1-W.bolt.t/W.bolt.dur;
    const flick=f*(.92+.08*cos(W.bolt.t*38));
    for(const[ax,ay,az,bx,by,bz,w0]of W.bolt.segs){
      for(const pass of[[w0*2.6,.38],[w0,1]]){
        const hw=pass[0],al=pass[1]*flick;
        const rx=CAMR[0]*hw,rz=CAMR[2]*hw;
        const cr=pass[1]>.5?1.15*al:.52*al,cg=pass[1]>.5?1.12*al:.72*al,cb=pass[1]>.5?1.25*al:1*al;
        dv(ax-rx,ay,az-rz,cr,cg,cb,al*.3);dv(ax+rx,ay,az+rz,cr,cg,cb,al*.3);dv(bx+rx,by,bz+rz,cr,cg,cb,al*.3);
        dv(ax-rx,ay,az-rz,cr,cg,cb,al*.3);dv(bx+rx,by,bz+rz,cr,cg,cb,al*.3);dv(bx-rx,by,bz-rz,cr,cg,cb,al*.3)
      }
    }
  }
}

/* ---------- Particelle meteo (schizzi a terra e fiocchi di neve) ---------- */
function weatherAmbient(dt){
  if(depthAt(PL.x)||CAM.y<WATER)return;
  const W=WEATHER;
  if(W.rain>.1){
    const n=O.q>=2?3:1;
    for(let i=0;i<n;i++)if(rnd()<dt*24*W.rain){
      const x=PL.x+rnd(-12,12),z=PL.z+rnd(-12,12),y=max(hAt(x,z),WATER);
      emit(x,y+.08,z,rnd(-.5,.5),rnd(.7,1.4),rnd(-.5,.5),.26,.12,.72,.82,.95,.55,7)
    }
  }
  if(W.snow>.12){
    const n=O.q>=2?4:2;
    for(let i=0;i<n;i++)if(rnd()<dt*26*W.snow){
      const x=PL.x+rnd(-15,15),z=PL.z+rnd(-15,15);
      emit(x,PL.y+rnd(3,12),z,W.windX*.42+rnd(-.4,.4),-1.55,W.windZ*.42+rnd(-.4,.4),5.2,.11,.88,.95,1,.78,0)
    }
  }
}

window.WEATHER=WEATHER;
