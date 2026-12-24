/* ===== ILLUMINAZIONE CINEMATOGRAFICA E POST-PROCESSING =====
   Bloom selettivo, raggi solari/lunari occlusi, nebbia volumetrica nelle valli,
   occlusione ambientale di contatto (Alta) e color grading per bioma.
   Modulo autonomo: si aggancia a window.SCENE_FB dopo il wrapper render di 7_story.js. */
(()=>{

// Senza alta precisione la profondità del cielo e dei rilievi lontani
// risulterebbe indistinguibile. In quel caso si usa la maschera di luminanza.
const precise=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT)?.precision>=16;
const depthExt=precise&&gl.getExtension('WEBGL_depth_texture');
const VS_QUAD=`attribute vec3 p;varying vec2 uv;void main(){uv=p.xy*.5+.5;gl_Position=vec4(p.xy,0.,1.);}`;
const FS_HI=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
precision highp sampler2D;
#else
precision mediump float;
#endif
`;

let P_BRIGHT,P_BLUR,P_SHAFT_MASK,P_SHAFT_RAY,P_COMP;
function initPrograms(){
  const cProg=fs=>prog(VS_QUAD,fs);
/* ---------- 1. Bright-pass per Bloom selettivo ---------- */
P_BRIGHT=cProg(`precision mediump float;
varying vec2 uv;
uniform sampler2D uCol;
uniform vec3 uPar; // x=threshold, y=knee, z=emissiveBoost
void main(){
  vec3 c=texture2D(uCol,uv).rgb;
  float l=dot(c,vec3(.2126,.7152,.0722));
  float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
  float sat=(mx-mn)/max(mx,.001);
  // Evita di far esplodere cielo/neve bianchi, valorizza fiamme, cristalli, magie e aurora.
  float e=l+sat*sat*mx*uPar.z;
  float soft=clamp((e-uPar.x+uPar.y)/(2.*uPar.y+.0001),0.,1.);
  soft=soft*soft*uPar.y;
  float w=max(e-uPar.x,soft)/max(e,.0001);
  gl_FragColor=vec4(c*w*smoothstep(.22,.55,mx),1.);
}`);

/* ---------- 2. Blur gaussiano separabile a 9 campioni ---------- */
P_BLUR=cProg(`precision mediump float;
varying vec2 uv;
uniform sampler2D uTex;
uniform vec2 uStep;
void main(){
  vec4 s=texture2D(uTex,uv)*.227027;
  s+=(texture2D(uTex,uv+uStep*1.3846)+texture2D(uTex,uv-uStep*1.3846))*.316216;
  s+=(texture2D(uTex,uv+uStep*3.2308)+texture2D(uTex,uv-uStep*3.2308))*.070270;
  gl_FragColor=s;
}`);

/* ---------- 3. Maschera cielo/occlusione per raggi crepuscolari ---------- */
P_SHAFT_MASK=cProg(FS_HI+`varying vec2 uv;
uniform sampler2D uCol;
uniform sampler2D uDep;
uniform vec2 uSunUV;
uniform float uAspect;
uniform float uHasDepth;
uniform vec3 uTint;
void main(){
  vec2 d=uv-uSunUV;d.x*=uAspect;
  float dist=length(d);
  float radial=exp(-dist*3.1)*.85+exp(-dist*11.)*1.6;
  if(radial<.004){gl_FragColor=vec4(0.);return;}
  vec3 c=texture2D(uCol,uv).rgb;
  float sky=1.;
  if(uHasDepth>.5){
    float z=texture2D(uDep,uv).r;
    sky=smoothstep(.99990,.99996,z);
  }else{
    float l=dot(c,vec3(.2126,.7152,.0722));
    sky=smoothstep(.58,.86,l)*smoothstep(.15,.45,uv.y);
  }
  gl_FragColor=vec4(uTint*radial*sky*(.5+.55*max(c.r,max(c.g,c.b))),sky);
}`);

/* ---------- 4. Marcia radiale dei raggi solari/lunari ---------- */
P_SHAFT_RAY=cProg(FS_HI+`varying vec2 uv;
uniform sampler2D uMask;
uniform vec2 uSunUV;
uniform vec4 uCfg; // x=steps, y=density, z=decay, w=exposure
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
void main(){
  vec2 delta=(uv-uSunUV)*uCfg.y/max(uCfg.x,1.);
  float jit=ign(gl_FragCoord.xy);
  vec2 p=uv-delta*jit;
  float w=1.;
  vec3 acc=vec3(0.);
  for(int i=0;i<32;i++){
    if(float(i)>=uCfg.x)break;
    p-=delta;
    vec2 q=clamp(p,vec2(.002),vec2(.998));
    float edge=step(.001,p.x)*step(p.x,.999)*step(.001,p.y)*step(p.y,.999);
    acc+=texture2D(uMask,q).rgb*(w*edge);
    w*=uCfg.z;
  }
  gl_FragColor=vec4(acc*uCfg.w,1.);
}`);

/* ---------- 5. Compositing finale: SSAO + Nebbia Valli + Raggi + Bloom + Grading ---------- */
P_COMP=cProg(FS_HI+`varying vec2 uv;
uniform sampler2D uCol;
uniform sampler2D uDep;
uniform sampler2D uBloom;
uniform sampler2D uShaft;
uniform vec3 uCam,uD,uR,uU,uLightDir;
uniform vec4 uFlags;   // x=hasDepth, y=fogOn, z=ssaoOn, w=time
uniform vec4 uFogPar;  // x=floorY, y=falloff, z=density, w=maxAmt
uniform vec3 uFogCol;
uniform vec3 uFogGlow;
uniform vec4 uGrade;   // x=bloomAmt, y=shaftAmt, z=sat, w=contrast
uniform vec3 uLift;    // tinta ombre
uniform vec3 uGain;    // tinta luci
uniform vec2 uTexel;
uniform vec2 uTone;    // x=vignette, y=acesMix

const float NEAR=.15,FAR=1100.;
float linDepth(float z){
  float ndc=z*2.-1.;
  return (2.*NEAR*FAR)/(FAR+NEAR-ndc*(FAR-NEAR));
}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n2(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);
}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 aces(vec3 x){
  return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);
}

void main(){
  vec3 col=texture2D(uCol,uv).rgb;
  float hasD=uFlags.x;
  float zRaw=hasD>.5?texture2D(uDep,uv).r:1.;
  float isSky=hasD>.5?step(.99990,zRaw):0.;
  float zEye=hasD>.5?linDepth(zRaw):FAR;

  // 1. Occlusione ambientale a schermo sui contatti (solo Alta, raggio <= 0.8 m).
  // 4 coppie di campioni opposti (= 8 fetch totali): sui piani inclinati la media si annulla,
  // eliminando la retinatura sul terreno e tenendo solo gli angoli concavi reali.
  if(uFlags.z>.5&&hasD>.5&&isSky<.5&&zEye<75.){
    float distFade=1.-smoothstep(24.,72.,zEye);
    float radPx=clamp(.8/max(zEye,.8)/.95,uTexel.y*2.2,.026);
    float ang0=ign(gl_FragCoord.xy)*3.14159265;
    float aspect=uTexel.x/max(uTexel.y,1e-5);
    float occ=0.;
    for(int i=0;i<4;i++){
      float fi=float(i);
      float a=ang0+fi*.78539816;
      float rr=(.35+.65*(fi+.5)/4.)*radPx;
      vec2 off=vec2(cos(a)*aspect,sin(a))*rr;
      float za=linDepth(texture2D(uDep,clamp(uv+off,vec2(.002),vec2(.998))).r);
      float zb=linDepth(texture2D(uDep,clamp(uv-off,vec2(.002),vec2(.998))).r);
      float da=zEye-za,db=zEye-zb;
      // Deviazione concava dal piano locale: 0 su qualsiasi terreno/muro piano inclinato.
      float conc=.5*(da+db);
      float maxJump=max(abs(da),abs(db));
      float valid=1.-smoothstep(.45,.95,maxJump);
      occ+=smoothstep(.022,.11,conc)*valid;
    }
    float ao=1.-clamp(occ/4.,0.,1.)*.38*distFade;
    col*=ao;
  }

  // 2. Nebbia volumetrica nelle valli (integrale analitico d'altezza + sbuffi lenti).
  if(uFlags.y>.5&&hasD>.5){
    vec2 ndc=uv*2.-1.;
    vec3 ray=uD+uR*ndc.x+uU*ndc.y;
    vec3 rayDir=normalize(ray);
    float dist=isSky>.5?230.:min(zEye*length(ray),260.);
    vec3 wp=uCam+rayDir*dist;
    float floorY=uFogPar.x,fall=uFogPar.y,dens=uFogPar.z,maxA=uFogPar.w;
    float h0=uCam.y-floorY;
    float dy=wp.y-uCam.y;
    float bdy=fall*dy;
    float integ=abs(bdy)>.001
      ?(exp(-clamp(fall*h0,-3.5,14.))*(1.-exp(-clamp(bdy,-12.,12.)))/bdy)
      :exp(-clamp(fall*h0,-3.5,14.));
    float t=uFlags.w;
    float wisp=.72+.28*n2(wp.xz*.038+vec2(t*.07,-t*.045));
    float nearFade=smoothstep(5.,22.,dist);
    float skyFade=isSky>.5?(1.-smoothstep(-.02,.12,rayDir.y)):1.;
    float fAmt=clamp((1.-exp(-dist*dens*max(integ,0.)*wisp))*nearFade*skyFade,0.,maxA);
    float sc=pow(max(dot(rayDir,uLightDir),0.),4.)*.48;
    vec3 fCol=mix(uFogCol,uFogGlow,sc);
    col=mix(col,fCol,fAmt);
  }

  // 3. Raggi solari/lunari occlusi e Bloom selettivo.
  if(uGrade.y>.001){
    col+=texture2D(uShaft,uv).rgb*uGrade.y;
  }
  if(uGrade.x>.001){
    col+=texture2D(uBloom,uv).rgb*uGrade.x;
  }

  // 4. Color grading per bioma + curva filmica ACES morbida.
  col=max(col,vec3(0.));
  vec3 graded=mix(col,aces(col*1.08),uTone.y);
  float luma=dot(graded,vec3(.2126,.7152,.0722));
  graded=mix(vec3(luma),graded,uGrade.z);
  // Split-toning ombre/luci + contrasto leggero
  graded=graded*mix(uLift,uGain,smoothstep(.12,.82,luma));
  graded=clamp((graded-.5)*uGrade.w+.5,0.,1.);

  // 5. Vignettatura cinematografica sottile ai bordi.
  if(uTone.x>.001){
    vec2 vc=uv*2.-1.;
    float v=1.-dot(vc*vec2(.78,.92),vc*vec2(.78,.92))*uTone.x;
    graded*=clamp(v,.72,1.);
  }
  gl_FragColor=vec4(graded,1.);
}`);

}

/* ---------- profili per bioma (nebbia nelle valli e color grading) ---------- */
// Indici allineati a ZN[0..8]: Piana, Palude, Rovine, Rocca, Bosco, Lago, Falesie, Saline, Aurora
const BIOME_FOG=[
  {y:2.8, f:.24, d:.013, m:.38, c:[.76,.62,.46]}, // Piana dei Caduti
  {y:1.6, f:.28, d:.040, m:.54, c:[.38,.46,.30]}, // Palude di Morgh
  {y:5.4, f:.26, d:.018, m:.42, c:[.36,.44,.62]}, // Rovine di Vael
  {y:12.6,f:.22, d:.015, m:.34, c:[.52,.25,.16]}, // Rocca Cinerea
  {y:9.2, f:.25, d:.025, m:.46, c:[.42,.49,.51]}, // Bosco Muto
  {y:.8,  f:.30, d:.030, m:.48, c:[.42,.69,.73]}, // Lago delle Voci
  {y:9.6, f:.22, d:.018, m:.38, c:[.64,.35,.25]}, // Falesie di Scoria
  {y:2.0, f:.28, d:.028, m:.46, c:[.86,.68,.66]}, // Saline di Mirra
  {y:12.8,f:.22, d:.021, m:.42, c:[.60,.72,.84]}  // Alture dell'Aurora
];
const BIOME_GRADE=[
  {s:.97, c:1.05, l:[.95,.96,1.02], g:[1.05,1.01,.93]}, // Piana: ambra malinconica
  {s:.86, c:1.06, l:[.92,.98,.94],  g:[1.01,1.04,.88]}, // Palude: oliva desaturato
  {s:.92, c:1.07, l:[.92,.95,1.07], g:[.97,1.00,1.06]}, // Rovine: indaco argento
  {s:1.04,c:1.10, l:[.97,.91,.93],  g:[1.09,.97,.89]},  // Rocca: brace e cenere
  {s:.88, c:1.06, l:[.91,.96,1.02], g:[.98,1.02,.98]},  // Bosco Muto: ardesia fredda
  {s:1.03,c:1.05, l:[.90,.98,1.05], g:[.96,1.05,1.04]}, // Lago: turchese spettrale
  {s:1.05,c:1.09, l:[.96,.90,.95],  g:[1.09,.98,.88]},  // Falesie: ossidiana e scoria
  {s:.95, c:1.05, l:[.98,.94,.99],  g:[1.06,.98,.96]},  // Saline: sale rosato
  {s:1.02,c:1.07, l:[.91,.96,1.08], g:[.98,1.03,1.09]}  // Alture: gelo e aurora
];
const ROOM_PROFILE={
  vesper: {fog:{y:1.2,f:.55,d:.018,m:.28,c:[.14,.09,.10]},grade:{s:.94,c:1.08,l:[.95,.92,.98],g:[1.07,1.00,.90]}},
  glass:  {fog:{y:1.0,f:.55,d:.020,m:.30,c:[.07,.16,.24]},grade:{s:1.03,c:1.07,l:[.90,.96,1.06],g:[.95,1.06,1.08]}},
  roots:  {fog:{y:1.4,f:.48,d:.024,m:.34,c:[.24,.09,.05]},grade:{s:1.06,c:1.10,l:[.96,.90,.90],g:[1.11,.96,.86]}},
  ossuary:{fog:{y:1.2,f:.52,d:.022,m:.32,c:[.10,.17,.25]},grade:{s:.96,c:1.08,l:[.90,.96,1.08],g:[.96,1.04,1.09]}}
};

/* ---------- gestione FBO e risorse GPU ---------- */
const CIN={
  w:0,h:0,bw:0,bh:0,sw:0,sh:0,ready:false,hasDepth:false,
  sceneFB:null,sceneCol:null,sceneDep:null,sceneRB:null,
  bloomA:null,bloomB:null,shaftA:null,shaftB:null,
  active:false,lastQ:-1,sunVis:0
};

function mkTex(w,h,linear=true){
  const t=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,t);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,linear?gl.LINEAR:gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,linear?gl.LINEAR:gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  return t
}
function mkRT(w,h){
  const tex=mkTex(w,h,true),fb=gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE){
    destroyRT({tex,fb});throw Error('Buffer degli effetti non disponibile')
  }
  return{fb,tex,w,h}
}
function destroyRT(rt){
  if(!rt)return;
  if(rt.tex)gl.deleteTexture(rt.tex);
  if(rt.fb)gl.deleteFramebuffer(rt.fb)
}
function destroyAll(){
  if(CIN.sceneCol)gl.deleteTexture(CIN.sceneCol);
  if(CIN.sceneDep)gl.deleteTexture(CIN.sceneDep);
  if(CIN.sceneRB)gl.deleteRenderbuffer(CIN.sceneRB);
  if(CIN.sceneFB)gl.deleteFramebuffer(CIN.sceneFB);
  destroyRT(CIN.bloomA);destroyRT(CIN.bloomB);
  destroyRT(CIN.shaftA);destroyRT(CIN.shaftB);
  CIN.sceneFB=CIN.sceneCol=CIN.sceneDep=CIN.sceneRB=CIN.bloomA=CIN.bloomB=CIN.shaftA=CIN.shaftB=null;
  CIN.w=CIN.h=0;CIN.ready=CIN.active=CIN.hasDepth=false;
  window.SCENE_FB=null
}

function ensureTargets(w,h,full){
  if(CIN.ready&&CIN.w==w&&CIN.h==h&&!!CIN.shaftA==full)return true;
  destroyAll();
  gl.activeTexture(gl.TEXTURE0);
  const fb=gl.createFramebuffer(),col=mkTex(w,h,true);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,col,0);

  let dep=null,rb=null,hasDepth=false;
  if(full&&depthExt){
    for(const type of[gl.UNSIGNED_INT,gl.UNSIGNED_SHORT]){
      dep=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,dep);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT,w,h,0,gl.DEPTH_COMPONENT,type,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,dep,0);
      if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE){hasDepth=true;break}
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,null,0);
      gl.deleteTexture(dep);dep=null
    }
  }
  if(!hasDepth){
    rb=gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,rb);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb);
    gl.bindRenderbuffer(gl.RENDERBUFFER,null)
  }
  if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!=gl.FRAMEBUFFER_COMPLETE){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.deleteTexture(col);if(dep)gl.deleteTexture(dep);if(rb)gl.deleteRenderbuffer(rb);gl.deleteFramebuffer(fb);
    return false
  }
  const bw=max(64,w>>2),bh=max(64,h>>2);
  const sw=max(96,w>>1),sh=max(64,h>>1);
  CIN.sceneFB=fb;CIN.sceneCol=col;CIN.sceneDep=dep;CIN.sceneRB=rb;CIN.hasDepth=hasDepth;
  CIN.bloomA=mkRT(bw,bh);CIN.bloomB=mkRT(bw,bh);
  if(full){CIN.shaftA=mkRT(sw,sh);CIN.shaftB=mkRT(sw,sh)}
  CIN.w=w;CIN.h=h;CIN.bw=bw;CIN.bh=bh;CIN.sw=sw;CIN.sh=sh;CIN.ready=true;
  gl.bindTexture(gl.TEXTURE_2D,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  return true
}

function drawQuad(){
  gl.bindBuffer(gl.ARRAY_BUFFER,QUADB);
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);
  gl.drawArrays(gl.TRIANGLES,0,3)
}

function sampleProfile(room){
  if(room){
    const k=room.theme||(room.cave?'glass':'vesper');
    const p=ROOM_PROFILE[k]||ROOM_PROFILE.vesper;
    return{
      fog:{...p.fog,c:p.fog.c.slice()},
      grade:{s:p.grade.s,c:p.grade.c,l:p.grade.l.slice(),g:p.grade.g.slice()}
    }
  }
  const n=min(E.w.length,BIOME_FOG.length);
  let ws=0,fy=0,ff=0,fd=0,fm=0,gs=0,gc=0;
  const fc=[0,0,0],glf=[0,0,0],ggn=[0,0,0];
  for(let i=0;i<n;i++){
    const w=E.w[i]||0;if(w<=0)continue;ws+=w;
    const f=BIOME_FOG[i],g=BIOME_GRADE[i];
    fy+=f.y*w;ff+=f.f*w;fd+=f.d*w;fm+=f.m*w;
    gs+=g.s*w;gc+=g.c*w;
    for(let a=0;a<3;a++){fc[a]+=f.c[a]*w;glf[a]+=g.l[a]*w;ggn[a]+=g.g[a]*w}
  }
  if(ws<.001)ws=1;
  for(let a=0;a<3;a++){fc[a]/=ws;glf[a]/=ws;ggn[a]/=ws}
  const night=E.night||0;
  // Di notte la nebbia di valle si raffredda e si fa leggermente più densa; le luci vira verso argento-blu.
  if(night>.01){
    for(let a=0;a<3;a++)fc[a]=lerp(fc[a],E.fog[a]*1.25+.02,night*.85);
    glf[0]=lerp(glf[0],.91,night*.65);glf[1]=lerp(glf[1],.95,night*.5);glf[2]=lerp(glf[2],1.09,night*.75);
    ggn[0]=lerp(ggn[0],.94,night*.65);ggn[1]=lerp(ggn[1],.99,night*.5);ggn[2]=lerp(ggn[2],1.08,night*.75);
    fd*=1+.22*night
  }
  // Subacqueo: grading ciano profondo, nessuna nebbia di valle
  if(CAM.y<WATER){
    return{
      fog:{y:0,f:1,d:0,m:0,c:E.fog.slice()},
      grade:{s:1.05,c:1.06,l:[.86,.99,1.08],g:[.90,1.04,1.09]}
    }
  }
  const W=window.WEATHER;
  let fogD=fd/ws,fogM=fm/ws,gSat=gs/ws,gCon=gc/ws;
  if(W){
    const wet=W.rain*.65+W.storm*.5;
    if(wet>.01){
      fogD*=1+wet*.42;fogM=min(.68,fogM+wet*.1);
      gSat*=1-wet*.14;
      for(let a=0;a<3;a++)fc[a]=lerp(fc[a],E.fog[a]*1.05,min(1,wet*.55));
      glf[0]=lerp(glf[0],.91,min(1,wet*.45));glf[2]=lerp(glf[2],1.06,min(1,wet*.5));
      ggn[0]=lerp(ggn[0],.95,min(1,wet*.4));ggn[2]=lerp(ggn[2],1.06,min(1,wet*.45))
    }
    if(W.snow>.05){
      fogD*=1+W.snow*.18;
      glf[2]=lerp(glf[2],1.05,W.snow*.35);ggn[2]=lerp(ggn[2],1.06,W.snow*.35)
    }
    if(W.flash>.01){
      for(let a=0;a<3;a++)ggn[a]+=W.flash*[.02,.035,.06][a]
    }
  }
  // Atmosfera drammatica durante le fasi di fusione dei Tre Giurati
  const tb=inFight()&&G.boss.type=='triad'&&G.boss.act&&G.boss.state!='dead'?G.boss:null;
  if(tb&&(tb.ph2||tb.ph3)){
    const k=tb.ph3?1:.45;
    fogD*=1+.18*k;
    fc[0]=lerp(fc[0],.58,.24*k);fc[1]=lerp(fc[1],.34,.24*k);fc[2]=lerp(fc[2],.20,.24*k);
    gCon+=.05*k;gSat+=.04*k;
    glf[0]=lerp(glf[0],.91,.35*k);glf[1]=lerp(glf[1],.88,.35*k);glf[2]=lerp(glf[2],.98,.25*k);
    ggn[0]+=0.07*k;ggn[1]+=0.03*k;ggn[2]-=0.04*k
  }
  return{
    fog:{y:fy/ws,f:ff/ws,d:fogD,m:fogM,c:fc},
    grade:{s:gSat,c:gCon,l:glf,g:ggn}
  }
}

/* ---------- wrapper setQ e render ---------- */
const origSetQ=setQ;
setQ=function(i){
  origSetQ(i);
  if(O.q==0)destroyAll()
};

const origRenderCin=render;
render=function(dt){
  const q=O.q|0;
  CIN.lastQ=q;
  if(q<=0){
    window.SCENE_FB=null;CIN.active=false;CIN.sunVis=0;
    return origRenderCin(dt)
  }
  try{
    if(!P_COMP)initPrograms();
    if(!ensureTargets(cv.width,cv.height,q>=2))throw Error('Buffer della scena non disponibile')
  }catch(error){
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null);
    destroyAll();render=origRenderCin;
    console.warn('Effetti cinematografici disattivati',error);
    return origRenderCin(dt)
  }
  CIN.active=true;
  window.SCENE_FB=CIN.sceneFB;
  // 1. Disegna l'intera scena (incluse ombre di 5a_shadows e NPC di 7_story) nel Scene FBO.
  origRenderCin(dt);

  // 2. Post-processing WebGL1
  const w=CIN.w,h=CIN.h,bw=CIN.bw,bh=CIN.bh,sw=CIN.sw,sh=CIN.sh;
  const room=depthAt(PL.x),under=CAM.y<WATER,night=E.night||0;
  const asp=w/h,fov=asp<1?1.25:.98,tanH=Math.tan(fov*.5);
  const prof=sampleProfile(room);

  gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  gl.enableVertexAttribArray(0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);

  // 2a. Bright-pass -> bloomA
  gl.bindFramebuffer(gl.FRAMEBUFFER,CIN.bloomA.fb);
  gl.viewport(0,0,bw,bh);
  gl.useProgram(P_BRIGHT.p);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,CIN.sceneCol);
  gl.uniform1i(P_BRIGHT.u.uCol,0);
  const wFlash=!room&&!under&&window.WEATHER?WEATHER.flash:0;
  gl.uniform3f(P_BRIGHT.u.uPar,room||night>.4?.58:.70,.24,room?.45:.36);
  drawQuad();

  // 2b. Blur separabile (1 pass su Bassa/Media, 2 pass su Alta)
  gl.useProgram(P_BLUR.p);
  gl.uniform1i(P_BLUR.u.uTex,0);
  const blurPasses=q>=3?2:1;
  for(let k=0;k<blurPasses;k++){
    const sp=k?1.75:1.05;
    gl.bindFramebuffer(gl.FRAMEBUFFER,CIN.bloomB.fb);
    gl.bindTexture(gl.TEXTURE_2D,CIN.bloomA.tex);
    gl.uniform2f(P_BLUR.u.uStep,sp/bw,0);
    drawQuad();
    gl.bindFramebuffer(gl.FRAMEBUFFER,CIN.bloomA.fb);
    gl.bindTexture(gl.TEXTURE_2D,CIN.bloomB.tex);
    gl.uniform2f(P_BLUR.u.uStep,0,sp/bh);
    drawQuad()
  }

  // 2c. Raggi solari/lunari occlusi (Media e Alta, solo in superficie fuori dall'acqua)
  const useMoon=night>.58&&E.moon&&E.moon[1]>.03;
  const lDir=useMoon?E.moon:(E.solar||E.dir||SUN);
  const facing=lDir[0]*CAM.dx+lDir[1]*CAM.dy+lDir[2]*CAM.dz;
  const elev=sstep(-.06,.16,lDir[1]);
  const cloudDim=!room&&!under&&window.WEATHER?1-WEATHER.clouds*.78:1;
  const sunVis=(q>=2&&!room&&!under)?sstep(.12,.55,facing)*elev*cloudDim:0;
  CIN.sunVis=sunVis;

  let shaftAmt=0;
  if(sunVis>.005){
    const sx=CAM.x+lDir[0]*500,sy=CAM.y+lDir[1]*500,sz=CAM.z+lDir[2]*500;
    const cw=VP[3]*sx+VP[7]*sy+VP[11]*sz+VP[15];
    if(cw>.1){
      const su=(VP[0]*sx+VP[4]*sy+VP[8]*sz+VP[12])/cw*.5+.5;
      const sv=(VP[1]*sx+VP[5]*sy+VP[9]*sz+VP[13])/cw*.5+.5;
      const offScreen=max(abs(su-.5),abs(sv-.5));
      const screenFade=1-sstep(.65,1.25,offScreen);
      if(screenFade>.01){
        const rCol=useMoon?[.42,.60,1.0]:[min(1.25,E.glow[0]*1.1),min(1.1,E.glow[1]*1.02),min(1,E.glow[2]*.92)];
        // Maschera occlusione
        gl.bindFramebuffer(gl.FRAMEBUFFER,CIN.shaftA.fb);
        gl.viewport(0,0,sw,sh);
        gl.useProgram(P_SHAFT_MASK.p);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,CIN.sceneCol);
        gl.uniform1i(P_SHAFT_MASK.u.uCol,0);
        if(CIN.hasDepth){
          gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,CIN.sceneDep);
          gl.uniform1i(P_SHAFT_MASK.u.uDep,1)
        }else gl.uniform1i(P_SHAFT_MASK.u.uDep,0);
        gl.uniform2f(P_SHAFT_MASK.u.uSunUV,su,sv);
        gl.uniform1f(P_SHAFT_MASK.u.uAspect,asp);
        gl.uniform1f(P_SHAFT_MASK.u.uHasDepth,CIN.hasDepth?1:0);
        gl.uniform3f(P_SHAFT_MASK.u.uTint,rCol[0],rCol[1],rCol[2]);
        drawQuad();

        // Marcia radiale
        gl.bindFramebuffer(gl.FRAMEBUFFER,CIN.shaftB.fb);
        gl.useProgram(P_SHAFT_RAY.p);
        gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,CIN.shaftA.tex);
        gl.uniform1i(P_SHAFT_RAY.u.uMask,0);
        gl.uniform2f(P_SHAFT_RAY.u.uSunUV,su,sv);
        const steps=q>=3?30:18;
        gl.uniform4f(P_SHAFT_RAY.u.uCfg,steps,.93,q>=3?.948:.92,q>=3?.058:.076);
        drawQuad();
        shaftAmt=sunVis*screenFade*(useMoon?.45:(q>=3?.76:.58))
      }
    }
  }

  // 2d. Compositing finale sul backbuffer
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  gl.viewport(0,0,w,h);
  gl.useProgram(P_COMP.p);
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,CIN.sceneCol);
  gl.uniform1i(P_COMP.u.uCol,0);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,CIN.hasDepth?CIN.sceneDep:CIN.bloomA.tex);
  gl.uniform1i(P_COMP.u.uDep,1);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,CIN.bloomA.tex);
  gl.uniform1i(P_COMP.u.uBloom,2);
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,CIN.shaftB?.tex||CIN.bloomA.tex);
  gl.uniform1i(P_COMP.u.uShaft,3);

  gl.uniform3f(P_COMP.u.uCam,CAM.x,CAM.y,CAM.z);
  gl.uniform3f(P_COMP.u.uD,CAM.dx,CAM.dy,CAM.dz);
  gl.uniform3f(P_COMP.u.uR,CAMR[0]*tanH*asp,0,CAMR[2]*tanH*asp);
  gl.uniform3f(P_COMP.u.uU,CAMU[0]*tanH,CAMU[1]*tanH,CAMU[2]*tanH);
  gl.uniform3f(P_COMP.u.uLightDir,lDir[0],lDir[1],lDir[2]);

  const fogOn=q>=2&&!under&&CIN.hasDepth?1:0;
  const ssaoOn=q>=3&&CIN.hasDepth?1:0;
  gl.uniform4f(P_COMP.u.uFlags,CIN.hasDepth?1:0,fogOn,ssaoOn,G.t);
  gl.uniform4f(P_COMP.u.uFogPar,prof.fog.y,prof.fog.f,prof.fog.d*(q>=3?1.08:.9),prof.fog.m);
  gl.uniform3f(P_COMP.u.uFogCol,prof.fog.c[0],prof.fog.c[1],prof.fog.c[2]);
  gl.uniform3f(P_COMP.u.uFogGlow,E.glow[0],E.glow[1],E.glow[2]);

  const triadPh3=inFight()&&G.boss.type=='triad'&&G.boss.act&&G.boss.ph3&&G.boss.state!='dead'?1:0;
  const bloomAmt=(q>=3?.48:q==2?.38:.28)+wFlash*.10+triadPh3*.09;
  const contrast=lerp(prof.grade.c,1.02,night*.65);
  gl.uniform4f(P_COMP.u.uGrade,bloomAmt,shaftAmt,prof.grade.s,contrast);
  gl.uniform3f(P_COMP.u.uLift,prof.grade.l[0],prof.grade.l[1],prof.grade.l[2]);
  gl.uniform3f(P_COMP.u.uGain,prof.grade.g[0],prof.grade.g[1],prof.grade.g[2]);
  gl.uniform2f(P_COMP.u.uTexel,1/w,1/h);
  gl.uniform2f(P_COMP.u.uTone,(q>=3?.16:.11)+triadPh3*.05,lerp(.62,.42,night));
  drawQuad();

  // 3. Ripristino stato WebGL pulito per il frame successivo (e per shadow map / 7_story)
  for(let u=3;u>=0;u--){gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,null)}
  gl.activeTexture(gl.TEXTURE0);
  gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
  gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);
  window.SCENE_FB=null
};

window.CINEMA={state:CIN,destroy:destroyAll};
})();
