'use strict';
/* ===== CENERE ANTICA - motore WebGL minimale, zero dipendenze ===== */
const $=s=>document.querySelector(s);
const PI=Math.PI,TAU=PI*2,hyp=Math.hypot,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
const sstep=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const angDiff=(a,b)=>{let d=(b-a)%TAU;if(d>PI)d-=TAU;if(d<-PI)d+=TAU;return d};
const turnTo=(a,b,m)=>a+clamp(angDiff(a,b),-m,m);
function RNG(s){return()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const rgb=h=>[(h>>16&255)/255,(h>>8&255)/255,(h&255)/255];
const mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];

const WATER=-2.3;
const cv=$('#c');
const gl=cv.getContext('webgl',{antialias:false,alpha:false,stencil:false,powerPreference:'high-performance'});
if(!gl){$('#load').innerHTML='WebGL non disponibile.<br>Apri il file con Chrome o Edge e attiva "Accelerazione hardware" nelle impostazioni del browser.';throw new Error('no webgl')}

/* ---------- matrici ---------- */
// affine 3x4 riga-per-riga; rotazione = Ry*Rx*Rz
const AI=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]);
function aff(o,oi,p,pi,tx,ty,tz,rx,ry,rz,s){
  const cx=cos(rx),sx=sin(rx),cy=cos(ry),sy=sin(ry),cz=cos(rz),sz=sin(rz);
  const a=(cy*cz+sy*sx*sz)*s,b=(-cy*sz+sy*sx*cz)*s,c=sy*cx*s,d=cx*sz*s,e=cx*cz*s,f=-sx*s,g=(-sy*cz+cy*sx*sz)*s,h=(sy*sz+cy*sx*cz)*s,i=cy*cx*s;
  for(let r=0;r<3;r++){const k=pi+r*4,x=p[k],y=p[k+1],z=p[k+2],w=p[k+3],q=oi+r*4;
    o[q]=x*a+y*d+z*g;o[q+1]=x*b+y*e+z*h;o[q+2]=x*c+y*f+z*i;o[q+3]=x*tx+y*ty+z*tz+w}
}
const affPt=(o,i,x,y,z)=>[o[i]*x+o[i+1]*y+o[i+2]*z+o[i+3],o[i+4]*x+o[i+5]*y+o[i+6]*z+o[i+7],o[i+8]*x+o[i+9]*y+o[i+10]*z+o[i+11]];
const VP=new Float32Array(16);
function setVP(ex,ey,ez,dx,dy,dz,fov,asp,n,f){ // d normalizzato
  let rx=-dz,rz=dx,l=hyp(rx,rz)||1;rx/=l;rz/=l;             // right = d x up
  const ux=-rz*dy,uy=rz*dx-rx*dz,uz=rx*dy;                   // up = r x d
  const t=1/Math.tan(fov/2),a=t/asp,A=(f+n)/(n-f),B=2*f*n/(n-f);
  const tx=-(rx*ex+rz*ez),ty=-(ux*ex+uy*ey+uz*ez),tz=dx*ex+dy*ey+dz*ez;
  VP[0]=a*rx;VP[4]=0;VP[8]=a*rz;VP[12]=a*tx;
  VP[1]=t*ux;VP[5]=t*uy;VP[9]=t*uz;VP[13]=t*ty;
  VP[2]=A*-dx;VP[6]=A*-dy;VP[10]=A*-dz;VP[14]=A*tz+B;
  VP[3]=dx;VP[7]=dy;VP[11]=dz;VP[15]=-tz;
  CAMR[0]=rx;CAMR[1]=0;CAMR[2]=rz;CAMU[0]=ux;CAMU[1]=uy;CAMU[2]=uz;
  for(let i=0;i<4;i++){PLN[i][0]=0}
  const row=(i)=>[VP[i],VP[4+i],VP[8+i],VP[12+i]],w=row(3),x=row(0),y=row(1);
  for(let k=0;k<4;k++){PLN[0][k]=w[k]+x[k];PLN[1][k]=w[k]-x[k];PLN[2][k]=w[k]+y[k];PLN[3][k]=w[k]-y[k]}
}
const CAMR=[1,0,0],CAMU=[0,1,0],PLN=[[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0]];
function boxVis(x0,y0,z0,x1,y1,z1){for(const p of PLN){if(p[0]*(p[0]>0?x1:x0)+p[1]*(p[1]>0?y1:y0)+p[2]*(p[2]>0?z1:z0)+p[3]<0)return false}return true}
const sphVis=(x,y,z,r)=>boxVis(x-r,y-r,z-r,x+r,y+r,z+r);
function project(x,y,z){const w=VP[3]*x+VP[7]*y+VP[11]*z+VP[15];if(w<.1)return null;
  return[((VP[0]*x+VP[4]*y+VP[8]*z+VP[12])/w*.5+.5)*innerWidth,(.5-(VP[1]*x+VP[5]*y+VP[9]*z+VP[13])/w*.5)*innerHeight,w]}

/* ---------- shader: luce e nebbia per-vertice, frammento quasi gratis ---------- */
const GC=`precision highp float;
const float water=${WATER};
uniform mat4 uVP;uniform vec3 uCam,uSun,uSunC,uSky,uGnd,uFog,uGlow;uniform vec4 uFP;uniform vec4 uLP[4];uniform vec3 uLC[4];
vec3 lit(vec3 w,vec3 n,vec3 c,float em,out vec3 direct){
 direct=uSunC*max(dot(n,uSun),0.);
 vec3 L=mix(uGnd,uSky,n.y*.5+.5);
 for(int i=0;i<4;i++){vec3 v=uLP[i].xyz-w;float q=dot(v,v);float a=max(0.,1.-q*uLP[i].w);L+=uLC[i]*a*a*(.4+.6*max(0.,dot(n,v)*inversesqrt(q+.01)));}
 if(w.y<water){
   float t=uFP.z;
   float f=sin(w.x*2.7+w.z*1.2+t)+sin(w.z*2.4-w.x-t*.78)+sin(w.x*1.5+w.z*2.1+t*.54);
   vec3 dye=vec3(.62,.95,1.08)+vec3(.26,.65,.64)*smoothstep(1.6,2.9,f)*max(n.y,0.);
   L*=dye;direct*=dye;
 }
 direct*=c*(1.-em);
 return mix(c*L,c*1.5,em)+direct;}
vec4 fogc(vec3 w){vec3 v=w-uCam;float d=length(v);vec3 r=v/max(d,.001);
 float f=max(1.-exp(-pow(d*uFP.x,1.7)*uFP.w),smoothstep(uFP.y*.7,uFP.y,d));
 return vec4(mix(uFog,uGlow,pow(max(dot(r,uSun),0.),5.)*.65),f);}
`;
function prog(vs,fs){const p=gl.createProgram();
  for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
    if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(h)+s);gl.attachShader(p,h)}
  ['p','n','c'].forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));
  const u={};for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS)-1;i>=0;i--){const n=gl.getActiveUniform(p,i).name.replace('[0]','');u[n]=gl.getUniformLocation(p,n)}
  return{p,u}}
// Le deformazioni devono coincidere nella vista normale e nella vista dalla luce.
const WORLD_POS=`attribute vec3 p;attribute vec4 n;uniform vec3 uGr;
vec3 worldPos(){
 vec3 w=p;float k=max(n.w,0.);
 if(k>0.){float t=uFP.z;vec2 o=vec2(sin(t*1.7+w.x*.35+w.z*.2),cos(t*1.3+w.z*.4))*.35+vec2(sin(t*4.1+w.x*1.3),0.)*.08;
  if(uGr.x>0.){float d=distance(w.xz,uCam.xz);w.y-=k*1.2*smoothstep(uGr.x*.6,uGr.x,d);vec2 q=w.xz-uGr.yz;float m=max(0.,1.-dot(q,q)*.8);w.xz+=q*m*.6*k;w.y-=m*.35*k;}
  w.xz+=o*k;}
 return w;}`;
// c.a identifica l'osso. La dissolvenza usa le coordinate locali del modello.
const SKIN_POS=`attribute vec3 p;attribute vec4 c;uniform vec4 uB[54];varying mediump vec3 q;
vec3 bone(vec4 v){int i=int(c.a*255.+.5)*3;return vec3(dot(uB[i],v),dot(uB[i+1],v),dot(uB[i+2],v));}
vec3 worldPos(){q=p*9.;return bone(vec4(p,1.));}`;
const DISSOLVE=`varying mediump vec3 q;uniform mediump float uDis;
bool dissolve(){
 if(uDis<=0.)return false;
 mediump vec3 f=floor(q*1.5);mediump float h=fract(sin(dot(f,vec3(12.98,78.23,37.71)))*437.5);
 if(h<uDis)discard;
 return h<uDis+.12;
}`;
// Si compila la variante con ombre soltanto sui preset che la usano.
// La mappa attenua la luce diretta, lasciando intatte luci locali, emissione e nebbia.
function surfaceProgram(actor,shadow){
  const vs=actor?SKIN_POS+`attribute vec4 n;uniform vec4 uTint;
void main(){
 vec3 w=worldPos(),m=normalize(bone(vec4(n.xyz,0.))),direct;
 vec3 e=normalize(uCam-w);float rim=pow(1.-max(dot(m,e),0.),3.);
 vec3 col=lit(w,m,c.rgb,max(-n.w,0.),direct)+rim*uSky*.34;
 vec3 spec=uSunC*(.23*pow(max(dot(m,normalize(uSun+e)),0.),19.)+rim*.22*max(dot(-e,uSun),0.));
 col=mix(col+spec,uTint.rgb,uTint.a);
 direct=(direct+spec)*(1.-uTint.a);`:
  WORLD_POS+`attribute vec4 c;uniform float uCold;varying vec3 wP;varying mediump vec3 wN;varying mediump float wF;
void main(){
 vec3 w=worldPos(),m=n.xyz,direct;
 float em=max(-n.w,0.);
 vec3 col=lit(w,m,c.rgb*(1.-uCold*em*.91),em*(1.-uCold),direct);
 float grazing=1.-clamp(dot(m,normalize(uCam-w)),0.,1.);
 vec3 spec=uSunC*max(dot(m,uSun),0.)*grazing*grazing*.105;
 col+=spec;direct+=spec;wP=w;wN=m;`;
  const fsPre=`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying mediump vec3 v;`;
  const fsWeath=actor?'':`const float water=${WATER};
varying vec3 wP;varying mediump vec3 wN;varying mediump float wF;
uniform vec4 uWeath;uniform float uClipY;
uniform vec3 uCam,uSun,uSunC,uSky,uFog;uniform vec4 uFP;
float wn(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 float a=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453);
 float b=fract(sin(dot(i+vec2(1.,0.),vec2(127.1,311.7)))*43758.5453);
 float c=fract(sin(dot(i+vec2(0.,1.),vec2(127.1,311.7)))*43758.5453);
 float d=fract(sin(dot(i+vec2(1.,1.),vec2(127.1,311.7)))*43758.5453);
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
vec3 applyWeather(vec3 col,float shade){
 if(uWeath.x+uWeath.y+uWeath.z+uWeath.w<=.005)return col;
 float dry=1.-wF,above=smoothstep(water+.08,water+.55,wP.y);
 if(uWeath.y>.005){
  float n1=wn(wP.xz*.15)*.65+wn(wP.xz*.42)*.35;
  float sn=uWeath.y*smoothstep(.48,.82,wN.y)*above*smoothstep(.18,.68,n1+uWeath.y*.38);
  vec3 sCol=(uSky*.84+uSunC*(.21+.53*max(dot(wN,uSun),0.)*(1.-shade)))*vec3(.92,.96,1.03);
  col=mix(col,mix(sCol,uFog,wF),sn*.86);
 }
 if(uWeath.x>.005&&above>.01){
  float wet=uWeath.x*above*dry;
  vec3 V=normalize(uCam-wP);
  float fr=pow(1.-max(dot(wN,V),0.),3.);
  col*=1.-.18*wet*(1.-.45*uWeath.y);
  float sp=pow(max(dot(wN,normalize(uSun+V)),0.),32.);
  col+=(uSunC*sp*.38*(1.-shade)+uSky*fr*.18)*wet;
  if(uWeath.w>.01&&wN.y>.88){
   float pn=wn(wP.xz*.14)*.68+wn(wP.xz*.36)*.32;
   float pm=smoothstep(.60-.22*uWeath.w,.70-.20*uWeath.w,pn)*smoothstep(.88,.96,wN.y)*above*(1.-uWeath.y*.85);
   if(pm>.01){
    float t=uFP.z;
    vec2 cell=floor(wP.xz*1.35);
    float hc=fract(sin(dot(cell,vec2(41.1,289.7)))*43758.5);
    float hc2=fract(sin(dot(cell,vec2(127.3,91.7)))*43758.5);
    vec2 loc=fract(wP.xz*1.35)-.5-(vec2(hc,hc2)-.5)*.38;
    float ph=fract(t*1.6+hc);
    float r=length(loc);
    float rip=sin((r-ph*.55)*34.)*exp(-r*7.5)*(1.-ph)*uWeath.x;
    vec3 Np=normalize(vec3(loc.x*rip*2.2,1.,loc.y*rip*2.2));
    float pfr=.18+.72*pow(1.-max(dot(Np,V),0.),3.);
    vec3 refl=mix(uFog*.75,uSky*1.12+uSunC*.22,.55)+vec3(.45,.62,.95)*uWeath.z*.26;
    float pgl=pow(max(dot(reflect(-V,Np),uSun),0.),54.);
    vec3 pCol=mix(col*.52,refl,pfr)+uSunC*pgl*.75*(1.-shade);
    col=mix(col,mix(pCol,uFog,wF),pm*.9);
   }
  }
 }
 if(uWeath.z>.005){
  col+=vec3(.45,.58,.82)*(.04+.09*max(wN.y,0.))*uWeath.z*dry;
 }
 return col;
}`;
  return prog(GC+'varying mediump vec3 v;'+(shadow?shadow.vertex:'')+vs+`
 vec4 f=fogc(w);${actor?'':'wF=f.a;'}v=mix(col,f.rgb,f.a);gl_Position=uVP*vec4(w,1.);
 ${shadow?'projectShadow(w,m,direct*(1.-f.a));':''}
}`,`${fsPre}
${actor?DISSOLVE:fsWeath}
${shadow?shadow.fragment:''}
void main(){
 ${actor?'if(dissolve()){gl_FragColor=vec4(1.,.5,.15,1.);return;}':'if(uClipY>-900.&&wP.y<uClipY)discard;'}
 float shade=${shadow?'shadowFactor()':'0.'};
 vec3 res=${shadow?'v-vDirect*shade':'v'};
 ${actor?'':'res=applyWeather(res,shade);'}
 gl_FragColor=vec4(res,1.);
}`)
}
const PS=surfaceProgram(false),PK=surfaceProgram(true);
// Superficie a due facce: riflessi planari/cielo, onde da passaggio dei personaggi, gocce e schiuma.
const PW=prog(GC+`attribute vec3 p;attribute vec4 c;
uniform vec4 uRip[8];
varying vec3 pos;varying vec3 bed;varying vec4 haze;varying vec4 clipP;
void main(){
 vec3 w=p;
 w.y+=.045*sin(p.x*1.45+p.z*.8+uFP.z*1.6)+.025*sin(p.z*2.2-uFP.z);
 for(int i=0;i<8;i++){
  if(uRip[i].z>0.&&uRip[i].z<2.6){
   float d=length(p.xz-uRip[i].xy),rad=uRip[i].z*3.4;
   w.y+=sin((d-rad)*7.5)*exp(-abs(d-rad)*2.2)*exp(-d*.24)*(1.-uRip[i].z/2.6)*uRip[i].w*.065;
  }
 }
 pos=w-uCam;bed=vec3(c.r*12.-2.,c.gb);
 haze=fogc(w);clipP=uVP*vec4(w,1.);gl_Position=clipP;}`,
 `#ifdef GL_FRAGMENT_PRECISION_HIGH
 precision highp float;
 #else
 precision mediump float;
 #endif
 varying vec3 pos;varying vec3 bed;varying vec4 haze;varying vec4 clipP;
 uniform vec3 uSun,uSunC,uSky,uCam,uFog,uGlow,uTop,uMoon;
 uniform vec4 uFP;uniform vec4 uWeath;uniform vec4 uRip[8];
 uniform sampler2D uRefl;uniform float uReflOn;uniform vec2 uSkyM;
 void main(){
   vec2 wp=pos.xz+uCam.xz;
   float t=uFP.z;
   vec2 p=wp+vec2(sin(wp.y*.54+t*.34),cos(wp.x*.72+t*.45))*.73;
   float a=sin(dot(p,vec2(1.4,.9))+t*1.7),b=sin(dot(p,vec2(-.8,2.7))-t*1.45+a*.75);
   float rip=sin(dot(p,vec2(3.1,5.6))+a*2.+t*2.);
   vec3 N=vec3(a*.09+b*.035,1.,b*.07+rip*.045);
   float wakeFoam=0.;
   // Onde concentriche generate dal passaggio e dal nuoto dei personaggi
   for(int i=0;i<8;i++){
     float age=uRip[i].z;
     if(age>0.&&age<2.6){
       vec2 dv=wp-uRip[i].xy;float d=length(dv);
       float rad=age*3.4;
       float env=exp(-abs(d-rad)*2.3)*exp(-d*.20)*(1.-age/2.6)*uRip[i].w;
       float wv=(d-rad)*7.5;
       N.xz+=(dv/max(d,.02))*cos(wv)*env*.42;
       wakeFoam+=max(0.,sin(wv))*env*.68;
     }
   }
   // Increspature da pioggia sulla superficie dell'acqua
   if(uWeath.x>.04){
     vec2 cell=floor(wp*1.25),loc=fract(wp*1.25)-.5;
     float ph=fract(t*1.85+fract(sin(dot(cell,vec2(127.1,311.7)))*43758.5));
     float d=length(loc);
     float rr=sin((d-ph*.5)*36.)*exp(-d*7.5)*(1.-ph)*uWeath.x;
     N.xz+=loc*rr*1.35;
     wakeFoam+=max(0.,rr)*.22;
   }
   N=normalize(N);
   vec3 V=normalize(-pos);
   vec3 R=reflect(-V,N);
   float edge=pow(1.-min(1.,abs(dot(V,N))),3.);
   float glint=pow(max(0.,dot(R,uSun)),62.);
   float deep=smoothstep(.15,5.5,bed.x);
   float foam=(1.-smoothstep(.0,.32,bed.x+.1*a+.09*rip))*(.48+.25*b)+wakeFoam;
   vec3 base=mix(vec3(.12,.22,.15),mix(vec3(.11,.58,.56),vec3(.025,.19,.28),deep),bed.y);
   base=mix(base,mix(vec3(.99,.48,.41),vec3(.57,.11,.25),deep),bed.z);
   float brightness=clamp(uSky.g*1.65,.43,1.);
   // Riflesso analitico del cielo, sole/luna e lampi (usato anche come fallback su Patata/Bassa)
   float ry=max(R.y,0.);
   vec3 skyRefl=mix(uFog,uTop,1.-exp(-ry*3.2));
   skyRefl+=uGlow*pow(max(dot(R,uSun),0.),6.)*.55;
   if(uSkyM.x>.05)skyRefl+=vec3(.48,.68,1.)*pow(max(dot(R,uMoon),0.),24.)*.55*uSkyM.x;
   skyRefl+=vec3(.48,.64,.95)*uWeath.z*.22;
   vec3 reflCol=skyRefl;
   if(uReflOn>.5&&V.y>=0.){
     vec2 suv=clipP.xy/max(clipP.w,.001)*.5+.5;
     vec2 ruv=clamp(vec2(suv.x,1.-suv.y)+N.xz*vec2(.055,.085),vec2(.004),vec2(.996));
     reflCol=mix(skyRefl,texture2D(uRefl,ruv).rgb,.82);
   }
   float reflW=clamp(.16+edge*.76,0.,.92);
   vec3 col=mix(base*brightness,reflCol,reflW)+uSunC*glint*.93+foam*vec3(.62,.74,.74)*brightness;
   float alpha=clamp(.46+.30*deep+.18*edge+.025*b+wakeFoam*.2,0.,.97);
   if(V.y<0.){col=mix(vec3(.13,.46,.54),uSky,.42+.14*a);alpha=.72;}
   gl_FragColor=vec4(mix(col,haze.rgb,haze.a)*alpha,alpha);
 }`);
// colore premoltiplicato (ombre, scie, nebbie)
const PC=prog(GC+`attribute vec3 p;attribute vec4 c;varying vec4 v;void main(){vec4 f=fogc(p);v=vec4(mix(c.rgb,f.rgb*c.a,f.a),c.a);gl_Position=uVP*vec4(p,1.);}`,
 'precision mediump float;varying vec4 v;void main(){gl_FragColor=v;}');
const PP=prog(GC+`attribute vec3 p;attribute vec4 n;attribute vec4 c;uniform float uPx;varying vec4 v;void main(){vec4 f=fogc(p);v=c*(1.-f.a);gl_Position=uVP*vec4(p,1.);gl_PointSize=clamp(n.x*uPx/gl_Position.w,1.,uPx*.4);}`,
 'precision mediump float;varying vec4 v;void main(){vec2 q=gl_PointCoord*2.-1.;float a=1.-dot(q,q);if(a<0.)discard;gl_FragColor=v*a*a;}');
const PY=prog(`attribute vec3 p;uniform vec3 uR,uU,uD;varying vec3 r;void main(){r=uD+uR*p.x+uU*p.y;gl_Position=vec4(p.xy,.99999,1.);}`,
`#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 r;
uniform vec3 uSun,uSunC,uFog,uGlow,uTop,uMoon,uSkyW;
uniform vec2 uT;
uniform float uNight,uAurora;
float h(vec2 p){return fract(sin(dot(p,vec2(12.7,31.1)))*437.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
 vec3 d=normalize(r);float y=max(d.y,0.);
 float s=max(dot(d,uSun),0.),m=max(dot(d,uMoon),0.);
 float light=smoothstep(-.12,.06,uSun.y),moon=smoothstep(-.03,.095,uMoon.y)*uNight;
 vec3 c=mix(uFog,uTop,1.-exp(-y*3.4));
 c=mix(c,uGlow,pow(s,5.)*.65*light*(1.-uSkyW.x*.55));
 c+=uGlow*(exp(-y*12.)*pow(s,3.)*.25+pow(s,16.)*.14)*light*(1.-uSkyW.x*.6);
 c+=uSunC*(smoothstep(.9988,.9992,s)*1.5+pow(s,90.)*.28)*light*(1.-uSkyW.x*.75);
 if(uAurora>.01&&y>.01){
   // La cortina scorre lungo l'orizzonte con pieghe e filamenti verticali.
   vec2 dir=d.xz/max(length(d.xz),.001);
   float arc=.45+.11*sin(dir.x*4.+dir.y*3.+uT.x*.18)+.035*sin(dir.x*11.+uT.x*.38);
   float ray=.45+.55*n(dir*72.+uT.x*.16);
   float ribbon=exp(-abs(y-arc)*mix(49.,8.,step(arc,y)));
   c+=mix(vec3(.04,.91,.69),vec3(.51,.29,.88),smoothstep(arc,arc+.19,y))*uAurora*ray*ribbon*.84*(1.-uSkyW.x*.5);
 }
 if(uNight>.01&&y>0.){
   // La proiezione della volta non dipende dalla posizione della telecamera.
   vec2 p=d.xz/(1.+y)*182.;
   vec2 cell=floor(p);
   float star=h(cell);
   if(star>.957){
     vec2 offset=vec2(h(cell+3.),h(cell-7.))*.66+.17;
     float point=1.-smoothstep(.015,.09+star*.052,length(fract(p)-offset));
     c+=mix(vec3(.69,.81,1.),vec3(1.,.88,.75),h(cell+19.))*point*uNight*(1.-uSkyW.x*.85)*smoothstep(.02,.24,y)*(.77+.21*sin(uT.x*1.6+star*780.));
   }
   vec3 tint=vec3(.49,.67,1.);
   c+=tint*moon*(pow(m,18.)*.13+pow(m,128.)*.37)*(1.-uSkyW.x*.6);
   float radius=length(d-uMoon)*17.;
   if(radius<1.02){
     vec2 uv=vec2(dot(d,cross(uMoon,vec3(0.,1.,0.))),d.y-uMoon.y)*17.;
     float marks=n(uv*5.)*.17+n(uv*11.)*.08;
     vec3 face=mix(vec3(.54,.65,.87),vec3(1.,.98,.83),smoothstep(-.8,.18,uv.x+.48))*(1.15-marks);
     c=mix(c,face,moon*(1.-uSkyW.x*.65)*(1.-smoothstep(.965,1.015,radius)));
   }
 }
 if((uT.y>0.||uSkyW.x>.05)&&y>.02){
   vec2 q=d.xz/(y+.22)*1.6+uT.x*(.006+uSkyW.x*.018);
   float k=n(q)*.6+n(q*2.3)*.3+n(q*5.1)*.1;
   k=smoothstep(.46-uSkyW.x*.30,.82-uSkyW.x*.18,k)*smoothstep(.02,.26,y);
   vec3 clCol=mix(uFog*1.12,uGlow,s*s*.7*light+pow(m,5.)*.56*moon);
   vec3 stormCl=mix(uFog*.58,vec3(.24,.28,.36),.55);
   clCol=mix(clCol,stormCl,uSkyW.z);
   c=mix(c,clCol,clamp(k*(.62+uSkyW.x*.34),0.,.94));
 }
 if(uSkyW.y>.005){
   c+=vec3(.36,.48,.72)*uSkyW.y*(.08+.18*smoothstep(.15,.75,y));
 }
 gl_FragColor=vec4(c,1.);
}`);

/* ---------- costruttore di mesh low-poly (20 byte per vertice) ---------- */
class MB{
  constructor(cap=1500,skin=false){this.n=0;this.buf=new ArrayBuffer(cap*20);this._v();this.m=new Float32Array(AI);this.st=[];this.b=0;this.skin=skin;this.em=0;this.wd=0;this.jit=.09;this.R=RNG(99);this.C=null}
  _v(){this.f=new Float32Array(this.buf);this.u=new Uint8Array(this.buf);this.s=new Int8Array(this.buf)}
  at(x,y,z,ry=0,s=1,rx=0,rz=0){aff(this.m,0,AI,0,x,y,z,rx,ry,rz,s);this.st.length=0;return this}
  push(x,y,z,rx=0,ry=0,rz=0,s=1){this.st.push(this.m);const o=new Float32Array(12);aff(o,0,this.m,0,x,y,z,rx,ry,rz,s);this.m=o;return this}
  pop(){this.m=this.st.pop();return this}
  vert(x,y,z,nx,ny,nz,nw,r,g,b){if((this.n+1)*20>this.buf.byteLength){const o=this.u;this.buf=new ArrayBuffer(this.buf.byteLength*2);this._v();this.u.set(o)}
    const i=this.n++*5,k=i*4;this.f[i]=x;this.f[i+1]=y;this.f[i+2]=z;this.s[k+12]=nx*127;this.s[k+13]=ny*127;this.s[k+14]=nz*127;this.s[k+15]=nw*127;
    this.u[k+16]=clamp(r,0,1)*255;this.u[k+17]=clamp(g,0,1)*255;this.u[k+18]=clamp(b,0,1)*255;this.u[k+19]=this.skin?this.b:255}
  tri(a,b,c,col,jj){
    const m=this.m;a=affPt(m,0,a[0],a[1],a[2]);b=affPt(m,0,b[0],b[1],b[2]);c=affPt(m,0,c[0],c[1],c[2]);
    let x=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),y=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),z=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    const l=hyp(x,y,z);if(l<1e-9)return;x/=l;y/=l;z/=l;
    if(this.C){const q=affPt(m,0,this.C[0],this.C[1],this.C[2]);if((a[0]-q[0])*x+(a[1]-q[1])*y+(a[2]-q[2])*z<0){x=-x;y=-y;z=-z;const t=b;b=c;c=t}}
    const j=1+(jj===undefined?(this.R()-.5)*2*this.jit:jj),w=this.em?-this.em:this.wd,r=col[0]*j,g=col[1]*j,e=col[2]*j;
    this.vert(a[0],a[1],a[2],x,y,z,w,r,g,e);this.vert(b[0],b[1],b[2],x,y,z,w,r,g,e);this.vert(c[0],c[1],c[2],x,y,z,w,r,g,e)}
  quad(a,b,c,d,col){const j=(this.R()-.5)*2*this.jit;this.tri(a,b,c,col,j);this.tri(a,c,d,col,j)}
  box(cx,cy,cz,sx,sy,sz,h,tx=1,tz=tx){const col=typeof h=='number'?rgb(h):h;this.C=[cx,cy,cz];const x=sx/2,y=sy/2,z=sz/2,X=x*tx,Z=z*tz;
    const A=[cx-x,cy-y,cz-z],B=[cx+x,cy-y,cz-z],C=[cx+x,cy-y,cz+z],D=[cx-x,cy-y,cz+z],E=[cx-X,cy+y,cz-Z],F=[cx+X,cy+y,cz-Z],G=[cx+X,cy+y,cz+Z],H=[cx-X,cy+y,cz+Z];
    this.quad(A,B,F,E,col);this.quad(B,C,G,F,col);this.quad(C,D,H,G,col);this.quad(D,A,E,H,col);this.quad(E,F,G,H,col);this.quad(A,B,C,D,col);this.C=null;return this}
  // tronco di cono fra due punti
  limb(a,b,r0,r1,seg,h,caps=true){const col=typeof h=='number'?rgb(h):h;let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];const l=hyp(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;
    let ux=abs(dy)>.9?1:0,uy=abs(dy)>.9?0:1;let px=uy*dz,py=-ux*dz,pz=ux*dy-uy*dx;const k=hyp(px,py,pz);px/=k;py/=k;pz/=k;
    const qx=dy*pz-dz*py,qy=dz*px-dx*pz,qz=dx*py-dy*px;this.C=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2];
    const pt=(o,r,i)=>{const t=i/seg*TAU+.3,c=cos(t)*r,s=sin(t)*r;return[o[0]+px*c+qx*s,o[1]+py*c+qy*s,o[2]+pz*c+qz*s]};
    for(let i=0;i<seg;i++){const A=pt(a,r0,i),B=pt(a,r0,i+1),C=pt(b,r1,i+1),D=pt(b,r1,i);
      if(r1<.001)this.tri(A,B,b,col);else this.quad(A,B,C,D,col);
      if(caps){if(r1>.001)this.tri(D,C,b,col);if(r0>.001)this.tri(A,B,a,col)}}
    this.C=null;return this}
  cyl(x,y,z,r0,r1,h,seg,col,caps=true){return this.limb([x,y,z],[x,y+h,z],r0,r1,seg,col,caps)}
  blob(cx,cy,cz,r,h,sy=1,jt=.18){const col=typeof h=='number'?rgb(h):h,v=ICO_V.map(p=>{const k=r*(1+(this.R()-.5)*2*jt);return[cx+p[0]*k,cy+p[1]*k*sy,cz+p[2]*k]});this.C=[cx,cy,cz];
    for(const f of ICO_F)this.tri(v[f[0]],v[f[1]],v[f[2]],col);this.C=null;return this}
  done(){const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(this.buf,0,this.n*20),gl.STATIC_DRAW);const n=this.n;this.buf=this.f=this.u=this.s=null;return{b,n}}
}
const ICO_V=(()=>{const t=(1+Math.sqrt(5))/2,l=hyp(1,t);return[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(v=>v.map(c=>c/l))})();
const ICO_F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
function bindMesh(m){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,4,gl.BYTE,true,20,12);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,16)}
function drawMesh(m){if(m.n){bindMesh(m);gl.drawArrays(gl.TRIANGLES,0,m.n)}}

/* ---------- geometria dinamica colorata ---------- */
const DY={cap:9000,n:0,b:gl.createBuffer(),buf:null};DY.buf=new ArrayBuffer(DY.cap*16);DY.f=new Float32Array(DY.buf);DY.u=new Uint8Array(DY.buf);
gl.bindBuffer(gl.ARRAY_BUFFER,DY.b);gl.bufferData(gl.ARRAY_BUFFER,DY.buf.byteLength,gl.DYNAMIC_DRAW);
function dv(x,y,z,r,g,b,a){if(DY.n>=DY.cap)return;const i=DY.n++*4,k=i*4;DY.f[i]=x;DY.f[i+1]=y;DY.f[i+2]=z;DY.u[k+12]=min(r,1)*255;DY.u[k+13]=min(g,1)*255;DY.u[k+14]=min(b,1)*255;DY.u[k+15]=min(a,1)*255}
function dyFlush(){if(!DY.n)return;gl.bindBuffer(gl.ARRAY_BUFFER,DY.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Uint8Array(DY.buf,0,DY.n*16));
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,16,12);gl.disableVertexAttribArray(1);gl.drawArrays(gl.TRIANGLES,0,DY.n);gl.enableVertexAttribArray(1);DY.n=0}

/* ---------- particelle ---------- */
const PN_=700,PT={i:0,d:new Float32Array(PN_*14),buf:new ArrayBuffer(PN_*20),b:gl.createBuffer()};PT.f=new Float32Array(PT.buf);PT.u=new Uint8Array(PT.buf);
gl.bindBuffer(gl.ARRAY_BUFFER,PT.b);gl.bufferData(gl.ARRAY_BUFFER,PT.buf.byteLength,gl.DYNAMIC_DRAW);
// a=0 additivo, a>0 fumo
function emit(x,y,z,vx,vy,vz,life,size,r,g,b,a=0,grav=0){const i=PT.i;PT.i=(i+1)%PN_;const d=PT.d,k=i*14;d[k]=x;d[k+1]=y;d[k+2]=z;d[k+3]=vx;d[k+4]=vy;d[k+5]=vz;d[k+6]=life;d[k+7]=life;d[k+8]=size;d[k+9]=r;d[k+10]=g;d[k+11]=b;d[k+12]=a;d[k+13]=grav}
function burst(x,y,z,n,sp,life,size,c,grav=6,a=0){for(let i=0;i<n;i++){const t=rnd(TAU),u=rnd(-1,1),s=sp*rnd(.3,1),q=Math.sqrt(1-u*u);emit(x,y,z,cos(t)*q*s,u*s+sp*.25,sin(t)*q*s,life*rnd(.5,1),size*rnd(.6,1.3),c[0],c[1],c[2],a,grav)}}
function drawParticles(dt){const d=PT.d;let n=0;
  for(let k=0;k<d.length;k+=14){if(d[k+6]<=0)continue;d[k+6]-=dt;d[k+4]-=d[k+13]*dt;d[k]+=d[k+3]*dt;d[k+1]+=d[k+4]*dt;d[k+2]+=d[k+5]*dt;if(d[k+6]<=0)continue;
    const t=d[k+6]/d[k+7],i=n*5,q=i*4,f=min(1,t*2)*min(1,(1-t)*8+.2);PT.f[i]=d[k];PT.f[i+1]=d[k+1];PT.f[i+2]=d[k+2];PT.f[i+3]=d[k+8]*(d[k+12]?1.7-t*.7:.4+.6*t);
    const a=d[k+12]?d[k+12]:1;PT.u[q+16]=min(1,d[k+9]*f*a)*255;PT.u[q+17]=min(1,d[k+10]*f*a)*255;PT.u[q+18]=min(1,d[k+11]*f*a)*255;PT.u[q+19]=d[k+12]*f*255;n++}
  if(!n)return;gl.bindBuffer(gl.ARRAY_BUFFER,PT.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Uint8Array(PT.buf,0,n*20));
  gl.vertexAttribPointer(0,3,gl.FLOAT,false,20,0);gl.vertexAttribPointer(1,1,gl.FLOAT,false,20,12);gl.vertexAttribPointer(2,4,gl.UNSIGNED_BYTE,true,20,16);gl.drawArrays(gl.POINTS,0,n)}
