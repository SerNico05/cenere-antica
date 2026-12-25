/* ===== MONDO ===== */
const WORLD_MIN=-512,WORLD_MAX=512,WORLD_SIZE=WORLD_MAX-WORLD_MIN;
const LIMIT_MIN=WORLD_MIN+18,LIMIT_MAX=WORLD_MAX-18;
const CELL=2,GN=WORLD_SIZE/CELL+1,CH=32,CNN=WORLD_SIZE/CH,NCOL=WORLD_SIZE/8;
const ARENAS={triad:{x:-166,z:360,r:21},nivara:{x:54,z:-38,r:19,night:true},beast:{x:-370,z:-155,r:22},serin:{x:366,z:-15,r:19},king:{x:0,z:-182,r:25},veglia:{x:62,z:66,r:24,open:1},fenra:{x:-255,z:-320,r:20},gorm:{x:311,z:-292,r:22},morwen:{x:298,z:309,r:20},
 neride:{x:-185,z:155,r:20},vark:{x:212,z:84,r:21},
 salmar:{x:-284,z:10,r:23},eidra:{x:0,z:-283,r:24}};
for(const d of DEPTHS)ARENAS[d.boss]=d.arena;
const HG=new Float32Array(GN*GN),OCC=new Float32Array(GN*GN),RDG=new Float32Array(GN*GN);
const hs=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hs(i,j),hs(i+1,j),u),lerp(hs(i,j+1),hs(i+1,j+1),u),v)}
function fbm(x,y,o=4){let a=.5,s=0;while(o--){s+=a*vn(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s}

// I due rami meridionali si innestano sulla strada della cappella.
const ROADS=[
 [[0,196,4],[5,150,5],[-8,110,5],[4,75,4.6],[0,40,4]],
 [[0,40,4],[-40,48,3],[-95,45,.5],[-130,28,-1.6],[-185,5,-1.7],[-219,-28,-1.4],[-255,-48,-.4],[-271,-85,4],[-322,-121,-1],[-370,-155,-1]],
 [[0,40,4],[50,34,5],[98,25,6],[112,14,6],[150,12,6],[172,8,6],[190,-15,6],[236,-32,7],[282,-19,10],[312,-15,12],[366,-15,12]],
 [[0,40,4],[2,0,6],[0,-40,9],[0,-84,14],[0,-182,14]],
 [[0,40,4],[-45,0,8],[-95,-70,10],[-125,-120,9]],
 [[-125,-120,9],[-158,-146,10],[-185,-165,10],[-192,-214,17],[-185,-254,22],[-215,-288,25],[-255,-320,25]],
 [[98,25,6],[89,-16,7],[96,-64,9],[118,-112,11],[148,-138,12],[185,-165,12],[221,-184,14],[248,-219,17],[264,-263,21],[311,-292,21]],
 [[5,150,5],[45,147,5.5],[112,152,6],[127,182,7],[146,208,6],[185,208,6],[221,241,8],[212,277,10],[246,301,11],[272,309,11],[298,309,11]],
 [[5,150,5],[-34,164,5],[-74,162,4],[-105,155,.6]],
 [[112,152,6],[120,120,7],[139,94,10],[170,94,11],[212,84,12]],
 // Le diramazioni iniziano su un sentiero esistente alla stessa quota.
 [[-95,45,.5],[-135,87,2],[-184,94,1],[-223,85,.2],[-252,62,-.3],[-269,37,-.7],[-284,10,-.7]],
 [[-125,-120,9],[-125,-180,13],[-154,-225,18],[-125,-261,24],[-81,-285,28],[-37,-283,29],[0,-283,29]],
 [[118,-112,11],[125,-185,15],[116,-235,22],[70,-268,26],[37,-283,29],[0,-283,29]],
 [[-284,10,-.7],[-287,-33,-.4],[-271,-85,4],[-239,-123,10],[-232,-190,15],[-192,-214,17],[-154,-225,18]],
 [[120,120,7],[156,139,8],[195,148,8],[233,144,6]],
 // Via dei Pellegrini, anello del sud e valico orientale.
 [[-34,164,5],[-51,211,6],[-30,253,8],[-47,301,10],[-81,340,14],[-110,360,15],[-166,360,15]],
 [[-47,301,10],[25,350,13],[104,370,9],[163,329,10],[212,277,10]],
 [[-252,62,-.3],[-286,157,5],[-332,214,11],[-263,280,8],[-165,296,10],[-81,340,14]],
 [[236,-32,7],[274,-79,10],[276,-116,14],[221,-184,14]]];
const FLATS=[
 [-370,-155,35,18,-1],[-319,-126,10,12,-1],[366,-15,34,18,12],[310,-9,10,10,12],
 [-166,360,34,18,15],[-108,366,10,12,15],[-255,-320,31,16,25],[-219,-286,10,12,25],
 [311,-292,33,18,21],[265,-258,10,10,21],[298,309,31,18,11],[246,307,10,12,11],
 [-332,214,14,12,11],[104,370,14,12,9],[276,-116,13,12,14],
 [54,-38,20,11,5.8],[0,188,17,16,4],[-46,122,13,12,5],[62,66,27,10,6],[0,40,10,12,4],[-185,5,24,10,-1.7],[-95,45,8,10,.5],[150,12,34,24,6],[190,-15,22,10,6],[98,25,9,10,6],[-125,-120,11,12,9],[75,140,12,14,6],[130,-120,14,16,11],[-185,-165,22,12,10],[185,-165,24,12,12],[185,208,22,12,6],
 [-148,155,31,24,-10],[-185,155,24,13,-1.1],[-105,155,8,14,.6],
 [-149,42,7,10,-7],[212,84,24,16,12],[165,94,16,14,11],
 [-313,5,12,8,-1.7],[-276,-21,10,5,-2],[-231,47,10,7,-1.2],[-284,10,26,10,-.7],[-250,61,13,7,-.3],[-221,88,9,7,.2],[-288,-32,7,10,-.4],
 [0,-283,29,14,29],[-80,-284,12,10,28],[-130,-259,10,9,24],[72,-266,9,10,26],
 [233,137,10,11,6],[112,-245,12,12,22]];
const BZ=[-212,-92]; // castello in z
// Calcola una volta i vettori dei tratti. La griglia interroga tutta la rete per ogni vertice.
const segments=ROADS.flatMap(r=>r.slice(1).map(([x,z,h],i)=>{
  const [ax,az,ah]=r[i],dx=x-ax,dz=z-az;
  return {ax,az,ah,dx,dz,h,inv:1/(dx*dx+dz*dz)}
}));
function roadAt(x,z){
  let bd=Infinity,bh=0;
  for(const s of segments){
    const u=x-s.ax,v=z-s.az,t=clamp((u*s.dx+v*s.dz)*s.inv,0,1);
    const dx=u-t*s.dx,dz=v-t*s.dz,d=dx*dx+dz*dz;
    if(d<bd){bd=d;bh=lerp(s.ah,s.h,t*t*(3-2*t))}
  }
  return [Math.sqrt(bd),bh]
}
// La palude segue il guado fra le saline e il passo del nord.
function mireWeight(x,z){
  const u=x+185,v=z-5,t=clamp(-(u*185+v*160)/(185*185+160*160),0,1);
  return max(1-sstep(52,84,hyp(x+150,z-20)),1-sstep(32,64,hyp(u+185*t,v+160*t)))
}
const saltWeight=(x,z,sw=mireWeight(x,z))=>sstep(-201,-250,x)*sstep(-155,-64,z)*sstep(174,96,z)*(1-sw);
function dawnWeight(x,z){
  if(z>-173)return 0;
  // La linea della neve segue il crinale e lascia scoperto il retro della Rocca.
  const ridge=z+38*(vn(x*.018,11)-.5)*sstep(84,165,abs(x));
  return sstep(-193,-247,ridge)*sstep(440,340,abs(x))*(1-sstep(56,35,abs(x))*sstep(-246,-222,z))
}
function genH(x,z){
  let h=(fbm(x*.011+50,z*.011+50)-.47)*36+(fbm(x*.05+9,z*.05,2)-.37)*3+6;
  const sw=mireWeight(x,z);h=lerp(h,-2.5+(fbm(x*.07,z*.07,3)-.44)*3.4,sw);
  const salt=saltWeight(x,z,sw),dawn=dawnWeight(x,z);
  if(salt>0){
    const shoals=fbm(.021*x,.021*z,3)-.44;
    h=lerp(h,-2.62+1.35*sin(.079*x+.028*z+4*shoals)*cos(.063*z)+6*shoals+.92*(fbm(.13*x,.13*z)-.5),salt)
  }
  if(dawn>0)h=lerp(h,23+(fbm(.019*x,.018*z)-.41)*28+sin(.07*x+.11*z)*2.6,dawn);
  const edge=min(x-WORLD_MIN,WORLD_MAX-x,z-WORLD_MIN,WORLD_MAX-z);h+=sstep(48-9*salt,6,edge)*(46-14*dawn)*(.5+fbm(x*.035,z*.035));
  for(const f of FLATS){const r=f[2]+f[3];if(abs(x-f[0])>=r||abs(z-f[1])>=r)continue;const w=1-sstep(f[2],r,hyp(x-f[0],z-f[1]));if(w>0)h=lerp(h,f[4],w)}
  const cx=max(abs(x)-58,0),cz=max(BZ[0]-4-z,z-BZ[1]-3,0),cw=1-sstep(1,13,hyp(cx,cz));h=lerp(h,14,cw);
  const r=roadAt(x,z),w=1-sstep(3.5,13,r[0]);return[lerp(h,r[1],w),1-sstep(1.6,4.4,r[0]+(vn(x*.4,z*.4)-.5)*2)]}
for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const r=genH(i*CELL+WORLD_MIN,j*CELL+WORLD_MIN);HG[j*GN+i]=r[0];RDG[j*GN+i]=r[1]}
function hAt(x,z){if(depthAt(x))return depthFloor(z);const fx=clamp((x-WORLD_MIN)/CELL,0,GN-1.001),fz=clamp((z-WORLD_MIN)/CELL,0,GN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*GN+i,b=HG[k+1],c=HG[k+GN];
  if(u+v<1){const a=HG[k];return a+(b-a)*u+(c-a)*v}const d=HG[k+GN+1];return d+(c-d)*(1-u)+(b-d)*(1-v)}
const grid=(G,x,z)=>G[clamp(Math.round((z-WORLD_MIN)/CELL),0,GN-1)*GN+clamp(Math.round((x-WORLD_MIN)/CELL),0,GN-1)];
const slopeAt=(x,z)=>hyp(hAt(x+1,z)-hAt(x-1,z),hAt(x,z+1)-hAt(x,z-1))/2;
function zoneW(x,z){
  const sw=mireWeight(x,z),ru=1-sstep(48,84,hyp(x-clamp(x,158,366),z+15));
  const ca=sstep(-52,-92,z)*(1-sstep(62,96,abs(x)));
  const fo=max(1-sstep(48,88,hyp(x+125,z+120)),1-sstep(60,106,hyp(x+160,z-345)))*(1-ca)*(1-sw);
  const lake=1-sstep(50,74,hyp(x+150,z-155)),crag=1-sstep(36,59,hyp(x-202,z-86));
  const dawn=dawnWeight(x,z),salt=saltWeight(x,z,sw),base=1-salt-dawn,k=(1-lake-crag)*base;
  return[max(0,1-sw-ru-ca-fo)*k,sw*k,ru*k,ca*k,fo*k,lake*base,crag*base,salt,dawn]}
const ZN=['Piana dei Caduti','Palude di Morgh','Rovine di Vael','Rocca Cinerea','Bosco Muto','Lago delle Voci','Falesie di Scoria','Saline di Mirra','Alture dell’Aurora'];
// nebbia, cielo, sole, ambiente alto, ambiente basso, densita
const ENV=[
 {fog:[.80,.64,.45],top:[.30,.40,.55],sun:[1.12,.84,.52],sky:[0.62,0.65,0.74],gnd:[0.41,0.32,0.24],glow:[1.05,.78,.42],den:1/185},
 {fog:[.40,.46,.31],top:[.20,.27,.22],sun:[.50,.56,.33],sky:[0.60,0.70,0.55],gnd:[0.29,0.32,0.22],glow:[.62,.68,.38],den:1/88},
 {fog:[.36,.44,.62],top:[.09,.12,.27],sun:[.55,.66,1.0],sky:[0.55,0.64,0.91],gnd:[0.26,0.29,0.41],glow:[.62,.74,1.0],den:1/135},
 {fog:[.56,.27,.17],top:[.15,.08,.11],sun:[1.1,.56,.32],sky:[0.67,0.53,0.55],gnd:[0.43,0.25,0.20],glow:[1.1,.50,.20],den:1/140},
 {fog:[.43,.49,.50],top:[.20,.26,.31],sun:[.58,.60,.50],sky:[0.58,0.66,0.68],gnd:[0.29,0.31,0.28],glow:[.74,.74,.60],den:1/98},
 {fog:[.42,.70,.73],top:[.045,.16,.29],sun:[1,.88,.67],sky:[.53,.73,.81],gnd:[.2,.36,.38],glow:[1,.85,.58],den:1/130},
 {fog:[.72,.4,.32],top:[.20,.12,.25],sun:[1.2,.64,.34],sky:[.58,.53,.66],gnd:[.4,.24,.25],glow:[1.1,.64,.30],den:1/116},
 {fog:[.96,.68,.60],top:[.22,.43,.54],sun:[1.18,.92,.79],sky:[.70,.69,.78],gnd:[.62,.39,.39],glow:[1.1,.76,.53],den:1/150},
 {fog:[.58,.74,.87],top:[.075,.20,.4],sun:[.88,.89,1],sky:[.59,.77,.94],gnd:[.36,.41,.62],glow:[.76,.95,1.08],den:1/128}];
const SUN=(()=>{const v=[-.62,.50,-.60],l=hyp(...v);return v.map(a=>a/l)})();

/* ---------- collisioni ---------- */
const COL=Array.from({length:NCOL*NCOL},()=>[]);
function addCol(c){const d=depthAt(c.x);if(d){c.on=true;d.walls.push(c);return c}const r=(c.k?hyp(c.hx,c.hz):c.r)+1.8;c.on=true;
  for(let j=Math.floor((c.z-r-WORLD_MIN)/8);j<=Math.floor((c.z+r-WORLD_MIN)/8);j++)for(let i=Math.floor((c.x-r-WORLD_MIN)/8);i<=Math.floor((c.x+r-WORLD_MIN)/8);i++)if(i>=0&&j>=0&&i<NCOL&&j<NCOL)COL[j*NCOL+i].push(c);return c}
const colsAt=(x,z)=>depthAt(x)?.walls||COL[clamp(Math.floor((z-WORLD_MIN)/8),0,NCOL-1)*NCOL+clamp(Math.floor((x-WORLD_MIN)/8),0,NCOL-1)];
const cCirc=(x,z,r,h=20)=>addCol({k:0,x,z,r,top:hAt(x,z)+h});
const cBox=(x,z,hx,hz,a,h=20)=>addCol({k:1,x,z,hx,hz,c:cos(a),s:sin(a),top:hAt(x,z)+h});
function inCol2D(x,z,r,c){const dx=x-c.x,dz=z-c.z;if(!c.k)return hyp(dx,dz)<c.r+r;const lx=dx*c.c+dz*c.s,lz=-dx*c.s+dz*c.c;return hyp(lx-clamp(lx,-c.hx,c.hx),lz-clamp(lz,-c.hz,c.hz))<r}
function collide(e,r){const bh=e===PL?(e.swim?1.15:e.mount?2.5:1.7):1.6*(e.T?.scale||1);for(const c of colsAt(e.x,e.z)){if(!c.on||c.ceiling!==undefined||e.y>=c.top-.02||(c.bot!==undefined&&e.y+bh<=c.bot+.02))continue;const dx=e.x-c.x,dz=e.z-c.z;
  if(!c.k){const d=hyp(dx,dz),R=r+c.r;if(d<R){if(d<.001)e.x+=R;else{e.x=c.x+dx/d*R;e.z=c.z+dz/d*R}}}
  else{let lx=dx*c.c+dz*c.s,lz=-dx*c.s+dz*c.c;const qx=clamp(lx,-c.hx,c.hx),qz=clamp(lz,-c.hz,c.hz),ex=lx-qx,ez=lz-qz,d=hyp(ex,ez);
    if(d>=r)continue;if(d<1e-5){const px=c.hx-abs(lx),pz=c.hz-abs(lz);if(px<pz)lx=(lx<0?-1:1)*(c.hx+r);else lz=(lz<0?-1:1)*(c.hz+r)}else{lx=qx+ex/d*r;lz=qz+ez/d*r}
    e.x=c.x+lx*c.c-lz*c.s;e.z=c.z+lx*c.s+lz*c.c}}}
function solidAt(x,y,z,pad=.15){for(const c of colsAt(x,z)){if(!c.on||y>c.top||(c.bot!==undefined&&y<c.bot)||(c.ceiling!==undefined&&y<c.ceiling)||(!c.k&&c.r<1))continue;const dx=x-c.x,dz=z-c.z;if(!c.k){if(hyp(dx,dz)<c.r+pad)return true}else if(abs(dx*c.c+dz*c.s)<c.hx+pad&&abs(-dx*c.s+dz*c.c)<c.hz+pad)return true}return false}
function losClear(ax,ay,az,bx,by,bz){const d=hyp(bx-ax,by-ay,bz-az),n=Math.ceil(d/.8);for(let i=1;i<n;i++){const t=i/n,x=lerp(ax,bx,t),y=lerp(ay,by,t),z=lerp(az,bz,t);if(y<hAt(x,z)||solidAt(x,y,z,0))return false}return true}

/* ---------- oggetti di scena ---------- */
const CHK=Array.from({length:CNN*CNN},()=>({mb:new MB(2600),y0:1e9,y1:-1e9}));
const chI=(x,z)=>clamp(Math.floor((z-WORLD_MIN)/CH),0,CNN-1)*CNN+clamp(Math.floor((x-WORLD_MIN)/CH),0,CNN-1);
function M(x,z,ry=0,s=1,dy=0){const c=CHK[chI(x,z)];c.mb.wd=c.mb.em=0;c.mb.jit=.09;return c.mb.at(x,hAt(x,z)+dy,z,ry,s)}
function occ(x,z,r,a){const n=Math.ceil(r/CELL)+1,ci=Math.round((x-WORLD_MIN)/CELL),cj=Math.round((z-WORLD_MIN)/CELL);for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++){if(i<0||j<0||i>=GN||j>=GN)continue;const d=hyp(i*CELL+WORLD_MIN-x,j*CELL+WORLD_MIN-z);if(d<r){const k=j*GN+i;OCC[k]=max(OCC[k],a*(1-d/r*.6))}}}
const LIGHTS=[];const R=RNG(4242),rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
const ST0=0x8d8474,ST1=0x7b7a80,STC=0x6b5f5b;

// Riferimenti cartografici presi direttamente dalla geometria del mondo.
const mapTrees=[],mapWalls=[],mapTowers=[];
function tree(x,z,kind,s=1){mapTrees.push({x,z,kind,s});const m=M(x,z,R()*TAU,s,-.25);
  if(kind==0){const b=rr(-.5,.5),h=rr(3.2,4.4);m.limb([0,0,0],[b,h,0],.42,.22,6,0x57402c,false);m.limb([b*.6,h*.6,0],[b+1.4,h+.8,.4],.14,.06,4,0x57402c,false);m.wd=.22;
    const g=pick([0xc09a3c,0xb58434,0xa99a48,0xc8873a]);m.blob(b,h+1.1,0,1.9,g,.8);m.blob(b+1.4,h+.7,.6,1.35,g,.8);m.blob(b-1.2,h+.5,-.5,1.45,g,.8);m.blob(b+.1,h+2.2,.3,1.2,g,.85);occ(x,z,3.8*s,.54)}
  else if(kind==1){m.cyl(0,0,0,.32,.16,3,5,0x40342a,false);m.wd=.12;const g=pick([0x33473a,0x3b4d38,0x2d4140]);for(let i=0;i<4;i++)m.cyl(0,1.7+i*1.55,0,2.1-i*.45,0,2.4,7,g);occ(x,z,3.5*s,.57)}
  else{const g=kind==2?0x3f3a2e:0x211c1c,h=rr(3.5,5.5),b=rr(-.8,.8);m.limb([0,0,0],[b*.5,h*.5,.2],.4,.26,6,g,false);m.limb([b*.5,h*.5,.2],[b*1.6,h,-.2],.26,.06,5,g,false);
    for(let i=0;i<4;i++){const t=rr(.45,.9),a=rr(0,TAU),l=rr(1,2.2),o=[b*t*1.2,h*t,.1],p=[o[0]+cos(a)*l,o[1]+rr(.4,1.3),o[2]+sin(a)*l];m.limb(o,p,.11,.04,4,g,false);m.limb(p,[p[0]+rr(-.6,.6),p[1]+.8,p[2]+rr(-.6,.6)],.04,0,3,g,false);if(kind==2&&R()<.5){m.wd=.5;m.box(p[0],p[1]-.5,p[2],.25,1.1,.05,0x56603a,.3);m.wd=0}}
    if(kind==3){m.em=.9;for(let i=0;i<3;i++)m.box(rr(-.2,.2)+b*.3,rr(.4,h*.5),.3,.05,rr(.3,.8),.05,0xff6a20);m.em=0}occ(x,z,2.4*s,.35)}
  cCirc(x,z,.42*s,9)}
function rock(x,z,s,col){M(x,z,R()*TAU,1).blob(0,s*.2,0,s,col||0x79736a,rr(.6,.95),.2);occ(x,z,s*1.7,.45);if(s>.6)cCirc(x,z,s*.9,s*.95)}
function wall(x0,z0,x1,z1,h,th,col,o={}){mapWalls.push({x0,z0,x1,z1,th});const L=hyp(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),n=max(1,Math.round(L/(o.seg||2.2))),br=o.br||0;let cur=h;
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),m=M(x,z,-a),w=L/n;cur=br?clamp(cur+rr(-1,1)*h*br,h*.22,h):h;const rows=Math.ceil(cur/2.4);
    for(let r=0;r<rows;r++){const y0=r?r*cur/rows:-2.2,y1=(r+1)*cur/rows;m.box(0,(y0+y1)/2,0,w*1.03,y1-y0,th*(1+rr(-1,1)*(o.cren?.01:.06)),col)}
    if(o.cren){m.box(-w*.25,h+.45,0,w*.5,.9,th*1.15,col);m.box(0,h*.82,0,w*1.01,.3,th*1.25,col)}
    occ(x,z,th+2,.5)}
  cBox((x0+x1)/2,(z0+z1)/2,L/2,th/2,a,o.low?h:30)}
function tower(x,z,r,h,col,roof){mapTowers.push({x,z,r});const m=M(x,z);const n=Math.ceil(h/4);for(let i=0;i<n;i++)m.cyl(0,i?h*i/n:-3,0,r*(1-.05*i),r*(1-.05*(i+1)),h/n+(i?0:3),9,col,false);const q=r*(1-.05*n);m.cyl(0,h,0,q*1.18,q*1.22,1.1,9,col);
  for(let i=0;i<9;i+=1){const a=i/9*TAU;m.box(cos(a)*q*1.08,h+1.5,sin(a)*q*1.08,.8,.9,.8,col)}
  if(roof)m.cyl(0,h+1.1,0,q*1.05,0,r*2.4,9,0x3a2a2c);m.em=.8;for(let i=0;i<4;i++){const a=i/4*TAU+.4;m.box(cos(a)*r*.93,h*.62,sin(a)*r*.93,.34,1.2,.34,0xd9702a)}m.em=0;occ(x,z,r+4,.6);cCirc(x,z,r,40)}
function pillar(x,z,h,col=ST0,br){const m=M(x,z,R());m.box(0,.1,0,1.3,.7,1.3,col);m.cyl(0,.4,0,.46,.4,br?h*rr(.3,.8):h,8,col);if(!br)m.box(0,h+.55,0,1.25,.4,1.25,col);else m.limb([1,.3,.6],[2.6,.35,1.2],.42,.4,7,col);cCirc(x,z,.6);occ(x,z,2,.4)}
function arch(x,z,yaw,w=4,h=5,col=ST0){const m=M(x,z,yaw),h0=hAt(x,z),ca=cos(-yaw),sa=sin(-yaw);for(const s of[-1,1]){m.box(s*w/2,h/2-.5,0,1,h+1,1,col);m.box(s*w*.34,h+.1,0,w*.4,.75,.95,col);const q=[x+cos(yaw)*s*w/2,z-sin(yaw)*s*w/2];addCol({k:1,x:q[0],z:q[1],hx:.52,hz:.52,c:ca,s:sa,top:h0+h+.95})}m.box(0,h+.55,0,w+1.7,.8,1.1,col);addCol({k:1,x,z,hx:(w+1.7)/2,hz:.55,c:ca,s:sa,bot:h0+h+.12,top:h0+h+.95})}
function brazier(x,z,c=[1.5,.75,.3],h=1.3){const m=M(x,z);m.limb([.3,0,0],[-.15,h,0],.05,.05,4,0x2c2826);m.limb([-.2,0,.25],[.1,h,-.1],.05,.05,4,0x2c2826);m.limb([-.2,0,-.25],[.1,h,.1],.05,.05,4,0x2c2826);m.cyl(0,h-.1,0,.22,.42,.35,7,0x3a3230);m.em=1;m.blob(0,h+.25,0,.3,[min(1,c[0]),c[1]*.8,c[2]*.6],.6);m.em=0;cCirc(x,z,.35,1.2);LIGHTS.push({x,y:hAt(x,z)+h+.8,z,r:11,c,fl:1})}
function grave(x,z,yaw){const m=M(x,z,yaw,1,-.1);m.push(0,0,0,rr(-.15,.15),0,rr(-.12,.12));if(R()<.5)m.box(0,.55,0,.7,1.2,.2,0x77736c,.85,1);else{m.box(0,.6,0,.18,1.4,.16,0x77736c);m.box(0,.9,0,.75,.18,.16,0x77736c)}m.pop()}
function stuckSword(x,z){const m=M(x,z,R()*TAU);m.push(0,0,0,rr(-.3,.3),0,rr(-.3,.3));m.box(0,.45,0,.07,.95,.02,0x8f8c88);m.box(0,.95,0,.3,.06,.06,0x55452f);m.box(0,1.1,0,.05,.26,.05,0x4a3522);m.pop()}
function tent(x,z,yaw){const m=M(x,z,yaw),c=rgb(pick([0x7a3f30,0x6b5a43,0x57493b])),w=1.9,h=2.3,l=2;m.quad([-w,0,-l],[0,h,-l],[0,h,l],[-w,0,l],c);m.quad([-w,0,l],[0,h,l],[0,h,-l],[-w,0,-l],c);m.quad([w,0,l],[0,h,l],[0,h,-l],[w,0,-l],c);m.quad([w,0,-l],[0,h,-l],[0,h,l],[w,0,l],c);m.tri([-w,0,-l],[w,0,-l],[0,h,-l],c);m.tri([w,0,-l],[-w,0,-l],[0,h,-l],c);m.limb([0,h,-l-.3],[0,h,l+.3],.05,.05,4,0x3d2c1d);cCirc(x,z,1.7,2.4);occ(x,z,3.4,.5)}
function spikes(x0,z0,x1,z1){const n=hyp(x1-x0,z1-z0)/.75|0;for(let i=0;i<=n;i++){const t=i/n,m=M(lerp(x0,x1,t),lerp(z0,z1,t),R());m.limb([0,-.3,0],[rr(-.15,.15),rr(1.7,2.4),rr(-.15,.15)],.15,.02,5,0x54402c)}cBox((x0+x1)/2,(z0+z1)/2,hyp(x1-x0,z1-z0)/2,.2,Math.atan2(z1-z0,x1-x0),2)}
function banner(x,z,yaw,h=5,c=0x7a2420){const m=M(x,z,yaw);m.cyl(0,0,0,.07,.05,h,5,0x33291f);m.box(.55,h-.1,0,1.2,.07,.07,0x33291f);m.wd=.35;m.box(.55,h-1.4,0,1,2.5,.04,c,.85,1);m.wd=0;cCirc(x,z,.2)}
function house(x,z,w,d,yaw,h,col,br){const c=cos(yaw),s=sin(yaw),p=(a,b)=>[x+a*c+b*s,z-a*s+b*c];const A=p(-w,-d),B=p(w,-d),C=p(w,d),D=p(-w,d),E=p(-1.4,d),F=p(1.4,d);wall(...A,...B,h,.6,col,{br});wall(...B,...C,h,.6,col,{br});wall(...D,...A,h,.6,col,{br});wall(...D,...E,h,.6,col,{br});wall(...F,...C,h,.6,col,{br})}
function statue(x,z,yaw,s=1){const m=M(x,z,yaw,s);m.box(0,.4,0,1.8,1.3,1.8,ST1);m.cyl(0,1,0,.75,.35,2,7,ST1);m.box(0,3.3,0,.9,.9,.5,ST1,1.2,1);m.blob(0,4.1,.05,.3,ST1,1.2);m.limb([-.4,3.5,0],[-.1,2.6,.6],.14,.12,5,ST1);m.limb([.4,3.5,0],[.1,2.6,.6],.14,.12,5,ST1);m.box(0,1.95,.65,.12,2,.05,ST1);cCirc(x,z,1.2*s);occ(x,z,3,.5)}

/* ---------- luoghi ---------- */
const FIRES=[{id:'start',n:'Cappella del Risveglio',x:0,z:176},{id:'cross',n:'Crocevia delle Braci',x:-7,z:38},{id:'swamp',n:'Riva Marcia',x:-96,z:49},{id:'ruins',n:'Porta di Vael',x:98,z:31},{id:'forest',n:'Radura Muta',x:-125,z:-116},{id:'bridge',n:'Soglia della Rocca',x:8,z:-70},{id:'court',n:'Cortile del Re',x:-14,z:-143},{id:'titan',n:'Passo del Titano',x:265,z:-258},{id:'witch',n:'Soglia del Cerchio',x:246,z:307},
 {id:'shore',n:'Riva dei Sussurri',x:-105,z:159},{id:'kiln',n:'Fornace Spenta',x:163,z:100},
 {id:'salt',n:'Molo Bianco',x:-247,z:60},{id:'dawn',n:'Scala del Cielo',x:-80,z:-279},
 {id:'mire',n:'Ultimo Guado',x:-319,z:-126},{id:'lunar',n:'Viale della Luna',x:310,z:-9},
 {id:'oath',n:'Veglia dei Pellegrini',x:-108,z:366},{id:'frost',n:'Pietre del Gelo',x:-219,z:-286}];
function buildFire(f,m){m.blob(0,0,0,.75,0x3a3230,.35);for(let i=0;i<7;i++){const a=i/7*TAU;m.blob(cos(a)*.85,.05,sin(a)*.85,.2,0x6d665e,.7)}m.push(0,0,0,-.12,.4,.1);m.box(0,.85,0,.09,1.5,.03,0x9a8f7c);m.box(0,1.45,0,.42,.07,.07,0x6b5530);m.box(0,1.65,0,.06,.35,.06,0x4a3522);m.pop();m.em=1;m.blob(0,.2,0,.34,0xff7a22,.5);m.em=0;cCirc(f.x,f.z,.6,1);LIGHTS.push({x:f.x,y:hAt(f.x,f.z)+1.2,z:f.z,r:13,c:[1.7,.85,.32],fl:1,fire:f})}
for(const f of FIRES)buildFire(f,M(f.x,f.z));
// cappella
wall(-7,203,7,203,6.5,.9,ST0,{br:.16});wall(-7,203,-7,188,5.5,.9,ST0,{br:.22});wall(7,203,7,190,5,.9,ST0,{br:.25});arch(0,187,0,4.4,5.2);
for(const z of[199,194]){pillar(-4.4,z,4.2,ST0,R()<.5);pillar(4.4,z,4.2,ST0,R()<.3)}brazier(-2.2,201);brazier(2.2,201);statue(0,200.5,PI,.8);
for(let i=0;i<26;i++){const a=rr(-2.6,-.6)+(i&1?PI:0),d=rr(11,21),x=cos(a)*d,z=180+sin(a)*d*.8;if(abs(x)>5&&!(abs(x)<9&&z>186))grave(x,z,rr(-.3,.3))}
// accampamento
tent(-52,127,.6);tent(-40,129,-.5);tent(-53,116,1.6);spikes(-60,112,-58,134);spikes(-58,134,-38,136);banner(-41,117,.5);banner(-50,110,-.4);brazier(-46,122,[1.6,.8,.3],.5);
// Cerchio dell'Eclissi. Le pietre sono fuori dall'area di combattimento.
const moonStones=[];
for(let i=0;i<12;i++){
  if(i%3==0)continue;
  const a=i*TAU/12,A=ARENAS.nivara,x=A.x+sin(a)*(A.r+1.6),z=A.z+cos(a)*(A.r+1.6);
  const h=i%2?4.7:3.1,m=M(x,z,a),stone=0x57556a;
  m.box(0,h/2-.55,0,1.8,h+1.1,1.3,stone,.68,.75);
  m.box(0,h-.3,0,1.5,.14,1.25,0xa5987e);
  m.box(0,.3,0,2.1,.6,1.68,0x44404d);
  m.push(0,h-.95,-.61,0,0,PI/4).box(0,0,0,.4,.4,.12,0xa2b4cf);m.pop();
  moonStones.push({x,y:hAt(x,z)+h,z});cCirc(x,z,.94,h);occ(x,z,2,.48)
}
// arena della Veglia
for(let i=0;i<12;i++){const a=i/12*TAU;if(i%3)pillar(62+cos(a)*26,66+sin(a)*26,4,ST0,i%2)}
for(let i=0;i<22;i++){
  const a=(i+.5)*TAU/22+rr(-.04,.04),d=rr(19,21);
  stuckSword(62+d*sin(a),66+d*cos(a))
}
// palude
for(let i=0;i<6;i++){const a=i/6*TAU+.4;const x=-185+cos(a)*24,z=5+sin(a)*24;if(roadAt(x,z)[0]>5)tree(x,z,2,1.7)}arch(-160.5,15.2,1.175,4.5,5.5,0x5d6350);brazier(-155.3,12.6,[.6,1.3,.4]);brazier(-158.7,20.8,[.6,1.3,.4]);
// rovine
for(const h of[[128,32,5,4,3.3],[146,34,4.5,4,3.04],[166,32,5,4,3.25],[126,-6,4.5,4,.1],[146,-11,5,4.5,-.1],[164,-14,3.6,3.6,.12]])house(...h,rr(4,6.5),ST1,.28);
tower(176,42,3.6,17,ST1);tower(112,44,3,8,ST1);tower(150,-34,3.4,14,ST1);
for(let x=112;x<172;x+=9){pillar(x,18.5,4.6,ST1,R()<.45);pillar(x,6,4.6,ST1,R()<.45)}arch(105,19.5,-.905,5.5,6.5,ST1);
for(const p of[[108,23.3],[102,15.7],[140,16.5],[160,7],[178,9]])brazier(...p,[.4,.75,1.7]);statue(156,21,PI,1.1);statue(134,3,0,1.1);
// bosco
for(let i=0;i<8;i++){const a=i/8*TAU;if(i==6)continue;const m=M(-125+cos(a)*13,-120+sin(a)*13,R());m.box(0,1.2,0,1.1,rr(2.6,4.2),.7,0x66706c,.7);cCirc(-125+cos(a)*13,-120+sin(a)*13,.7)}
// tana di Fenra: pietre ritte e ossa
for(let i=0;i<13;i++){const a=i/13*TAU;if(abs(angDiff(a,.6))<.3)continue;const x=ARENAS.fenra.x+cos(a)*21.5,z=ARENAS.fenra.z+sin(a)*21.5;M(x,z,R()).box(0,1.5,0,1.5,rr(3,5.5),1,0x7d8890,.6);cCirc(x,z,.9);occ(x,z,2.4,.45)}
for(let i=0;i<16;i++){const a=rr(0,TAU),d=rr(6,18),m=M(ARENAS.fenra.x+cos(a)*d,ARENAS.fenra.z+sin(a)*d,R()*TAU);m.limb([0,.08,0],[rr(.5,1.1),.12,0],.05,.05,4,0xd9d2bd);m.blob(0,.1,0,.1,0xd9d2bd);if(R()<.4)for(let k=0;k<4;k++)m.limb([k*.22,.05,.3],[k*.22+.05,.75,.55],.04,.015,4,0xd9d2bd)}
brazier(-234,-312,[.45,.95,1.5]);brazier(-242,-302,[.45,.95,1.5]);
// cava di Gorm: massi enormi
for(let i=0;i<15;i++){const a=i/15*TAU;if(abs(angDiff(a,2.5))<.28)continue;rock(ARENAS.gorm.x+cos(a)*26.5,ARENAS.gorm.z+sin(a)*26.5,rr(2.2,3.6),0x7d766c)}
for(let i=0;i<12;i++){const a=rr(0,TAU),d=rr(8,19);M(ARENAS.gorm.x+cos(a)*d,ARENAS.gorm.z+sin(a)*d,R()).blob(0,.05,0,rr(.2,.45),0x7d766c,.7)}
brazier(287,-285);brazier(295,-274);
// cerchio di Morwen: colonne, candele e statue
for(let i=0;i<14;i++){const a=i/14*TAU;if(abs(angDiff(a,PI))<.3)continue;pillar(ARENAS.morwen.x+cos(a)*21.5,ARENAS.morwen.z+sin(a)*21.5,5.5,0x6d6478,i%3==1)}
for(let i=0;i<26;i++){const a=i/26*TAU,m=M(ARENAS.morwen.x+cos(a)*12,ARENAS.morwen.z+sin(a)*12);m.cyl(0,0,0,.07,.06,rr(.2,.55),5,0xd8cfb8);m.em=1;m.blob(0,.62,0,.06,0xc27aff,1.4);m.em=0}
for(const side of[-1,1]){
  const {x,z}=ARENAS.morwen;
  statue(x+13,z+18*side,side>0?PI-.7:.4-PI,1.1);
  brazier(x-22.5,z+6*side,[1,.45,1.6])
}
// castello
{const o={cren:1,seg:3.4},h=10,z0=-211,z1=-92;wall(-55,z1,-9,z1,h,2.2,STC,o);wall(9,z1,55,z1,h,2.2,STC,o);wall(-55,z0,-55,z1,h,2.2,STC,o);wall(55,z0,55,z1,h,2.2,STC,o);wall(-55,z0,55,z0,h+3,2.4,STC,o);
 wall(-55,-151,-5.5,-151,8,1.8,STC,o);wall(5.5,-151,55,-151,8,1.8,STC,o);
 for(const p of[[-55,z1],[55,z1],[-55,-151],[55,-151]])tower(...p,4.2,15,STC,1);tower(-10,z1,4.3,17,STC,1);tower(10,z1,4.3,17,STC,1);
 const g=M(0,z1);g.box(0,11.5,0,13,4,2.6,STC);for(let i=-2;i<3;i++)g.box(i*2.4+1.2,14,0,1.2,1.1,2.8,STC);
 for(const[x,r,hh]of[[-40,5,24],[-20,6,32],[0,8,44],[20,6,30],[40,5,26]])tower(x,-219,r,hh,0x574c4b,1);
 for(const x of[-30,-14,14,30])pillar(x,-120,6,STC,abs(x)>20);house(-38,-112,7,6,0,7,STC,.1);house(38,-112,7,6,0,7,STC,.1);house(36,-138,6,5,PI,6,STC,.15);
 for(const p of[[-6.5,-88],[6.5,-88],[-8,-107],[8,-107],[-8,-133],[8,-133],[-7,-154],[7,-154],[-17,-198],[17,-198],[-22,-172],[22,-172]])brazier(...p,[1.8,.65,.22],1.5);
 for(const p of[[-13,-89.5,0],[13,-89.5,0],[-9,-148.5,0],[9,-148.5,0],[-12,-206,0],[12,-206,0]])banner(...p,7,0x7a1f1a);
 const t=M(0,-203);t.box(0,.1,0,9,1.2,5,0x4a4040);t.box(0,.6,-.3,6,1.2,3.4,0x4a4040);t.box(0,2,-1,2.2,1.4,1.6,0x2b2324);t.box(0,3.8,-1.6,2.4,4.6,.5,0x2b2324,.6,1);t.em=.8;t.box(0,4,-1.3,.2,2.6,.05,0xff6a20);t.em=0;cBox(0,-203,4.5,2.5,0,2)}
// cancello sigillato
const GATE=cBox(0,-92,7,.7,0);
// torre solitaria nordest
tower(134,-124,4,15,ST0);for(let i=0;i<5;i++)pillar(124+rr(-8,8),-112+rr(-5,5),4,ST0,1);brazier(129,-119);

// Santuario sull'isola. Archi sommersi e anemoni guidano verso la Perla.
for(let i=1;i<16;i++){
  const a=i*TAU/16,x=-185+cos(a)*22,z=155+sin(a)*22;
  pillar(x,z,4+2*cos(a*4),0x6f9490,i%3==0);
  if(i%4==0)statue(x+cos(a)*3,z+sin(a)*3,-PI/2-a,1.45)
}
for(const z of[150,160])brazier(-164,z,[.32,1.4,1.4]);
for(const[x,h]of[[-128,5],[-138,5],[-151,4]])arch(x,155,PI/2,6,h,0x537878);
for(let i=0;i<200;i++){
  const x=rr(-162,-116),z=rr(123,187),y=hAt(x,z);if(y>WATER-1.6)continue;
  const m=M(x,z,rr(0,TAU),rr(.45,1.3));
  m.wd=.5;
  for(let j=-1;j<2;j++)m.limb([0,0,0],[j*.38,rr(.55,1.6),.2],.14,.015,4,0x277973);
  m.wd=0;m.em=.85;m.blob(0,.83,0,.12,i%3?0x58ece1:0xffae80)
}
for(const x of[-141,-147])LIGHTS.push({x,y:-8.5,z:155,r:10,c:[.18,.39,.45],sub:1});
// Prismi di basalto intorno alla forgia
for(let i=0;i<33;i++){
  const a=i*TAU/33;if(abs(angDiff(a,2.9))<.32)continue;
  const x=ARENAS.vark.x+cos(a)*rr(24,27),z=ARENAS.vark.z+sin(a)*rr(24,27),h=rr(3,10),m=M(x,z);
  m.cyl(0,-2,0,1.65,1.35,h+2,6,0x443746);m.em=.9;
  m.cyl(0,h,0,1.36,1.3,.16,6,0xff6821);m.em=0;m.cyl(0,h+.16,0,1.32,1.18,.7,6,0x352f3c);
  cCirc(x,z,1.52,h+1);occ(x,z,3,.6)
}
for(const z of[83,95]){arch(183,z,PI/2,5,5,0x513a3c);brazier(187,z,[1.8,.53,.16])}
for(const z of[85,93])brazier(191,z,[1.8,.53,.16],2);
// Il varco decorato resta visibile anche con il falò sotterraneo spento.
for(const d of DEPTHS){
  const {x,z,dir}=d.entry,m=M(x,z,dir==1?0:PI),c=d.theme=='roots'?0xff672d:d.theme=='ossuary'?0xc2eeff:d.cave?0x63eee5:0xffc661;
  m.box(0,1.6,-.9,5.7,5.3,3,0x413b40);
  m.box(0,1.35,.67,3.8,4.7,.3,0x0d111a);
  for(const s of [-1,1]){
    for(let i=0;i<5;i++)m.box(s*2.15,.42+i*.82,.72,1.02,.8,1.2,0x867b6e);
    m.box(s*2.16,4.1,.71,1.35,.35,1.45,0xa69a81);
    m.box(s*1.63,1.6,.89,.1,3.5,.1,c);
    for(let i=0;i<4;i++)m.blob(s*(3+i*.55),.32,-1,1.75-i*.17,0x554f50,1.75-i*.27);
    cBox(x+s*3.2,z-1*dir,2,1.6,0,4)
  }
  m.box(0,4.25,.25,6.1,.58,2.4,0x696361);
  m.box(0,4.7,.25,6.6,.38,2.7,0x968669);
  if(d.theme=='roots'){
    for(const s of [-1,1]){
      const root=[[.26*s,5.3,0],[2.83*s,4.7,1.3],[2.7*s,2.1,1.55],[4*s,0,1.65],[6*s,-.6,3]];
      for(let i=0;i<4;i++){
        m.limb(root[i],root[i+1],.74-i*.16,.58-i*.16,6,0x52242a);
        const point=([x,y,z])=>[x,y,z+.7-i*.14];
        m.em=.91;m.limb(point(root[i]),point(root[i+1]),.064,.041,4,c);m.em=0
      }
      m.limb([s,5,0],[1.7*s,7,-.3],.47,.05,5,0x431d22)
    }
  }else if(d.theme=='ossuary'){
    m.box(0,4.94,.28,6.9,.26,2.95,0xe3f6ff);
    for(let i=-6;i<=6;i++){
      const len=.51+abs(i)*.12+(i%2?.54:0);
      m.limb([i*.51,4.95,1.63],[i*.51,4.95-len,1.67],.24,0,5,0x95cdef)
    }
    for(const s of [-1,1])statue(x+s*4.9,z+1.9,s*-.58,1.16)
  }
  m.em=.86;
  for(let i=0;i<3;i++)for(const s of [-1,1])
    m.limb([s*.72,3.1-i*.6,.9],[0,2.7-i*.6,.9],.055,.055,5,c);
  m.push(0,4.42,1.55,0,0,PI/4).box(0,0,0,.52,.52,.23,c);m.pop();m.em=0;
  cBox(x,z-.5*dir,2.6,1.4,0,5);occ(x,z,5,.65);
  for(const s of [-1,1])brazier(x+s*2.2,z+dir*1.9,d.cave?[.21,1.12,1.18]:[1.33,.68,.23])
}
buildFrontier();
/* ---------- vegetazione sparsa ---------- */
// Gallerie e portali proseguono oltre il bordo dei dischi.
const CLR=[[-125,360,20],[334,-15,21],[-339,-133,19],[281,-273,16],[-226,-297,13],[262,309,14],
  ...Object.values(ARENAS).filter(a=>!depthAt(a.x)).map(a=>[a.x,a.z,a.r+11]),
  [0,186,24],[-46,122,17],[-185,5,25],[150,14,30],[190,-15,24],[-125,-120,11],[132,-120,14],[75,140,11],[-146,155,37],...frontierClear].concat(FIRES.map(f=>[f.x,f.z,7]),DEPTHS.map(d=>[d.entry.x,d.entry.z,8]));
const clear=(x,z,p=0)=>{for(const c of CLR)if(hyp(x-c[0],z-c[1])<c[2]+p)return false;return!(abs(x)<66&&z<-84&&z>-222)&&grid(RDG,x,z)<.05};
for(let i=0,k=0;i<20000&&k<2400;i++){const x=rr(LIMIT_MIN+6,LIMIT_MAX-6),z=rr(LIMIT_MIN+6,LIMIT_MAX-6);if(!clear(x,z)||slopeAt(x,z)>.75||hAt(x,z)<WATER-1)continue;const w=zoneW(x,z),q=vn(x*.03+5,z*.03);
  if(w[7]>.36)continue;
  if(w[8]>.5)snowPine(x,z,rr(.72,1.46));else if(w[6]>.5)tree(x,z,3,rr(.8,1.5));else if(w[5]>.5)tree(x,z,2,rr(.8,1.5));else if(w[4]>.5){if(R()<.95)tree(x,z,1,rr(.9,1.7));else continue}else if(w[1]>.5){if(R()<.4)tree(x,z,2,rr(.8,1.5));else continue}else if(w[3]>.4){if(R()<.35)tree(x,z,3,rr(.8,1.4));else continue}else if(w[2]>.5){if(R()<.15)tree(x,z,3,rr(.7,1));else continue}
  else{if(q<.52&&R()<.86)continue;tree(x,z,z<-70||x>120?1:0,rr(.8,1.4))}k++}
for(let i=0;i<1850;i++){
  const x=rr(LIMIT_MIN,LIMIT_MAX),z=rr(LIMIT_MIN,LIMIT_MAX);
  if(!clear(x,z,-3))continue;
  const w=zoneW(x,z);
  if(w[7]>.5)saltCrystals(x,z,rr(.35,1.4));
  else rock(x,z,R()<.14?rr(1.4,3):rr(.25,.95),w[8]>.5?0xb7c9da:w[1]>.5?0x555a49:0)
}
for(let i=0;i<70;i++){const x=rr(-110,110),z=rr(50,170);if(clear(x,z))stuckSword(x,z)}

// Le aggiunte usano generatori indipendenti dalla sequenza della vegetazione.
const hamlets=buildHamlets();
buildOathFloor();
buildFortress();
buildSanctuaries();

/* ---------- terreno ---------- */
// Al caricamento stima la parte di cielo nascosta dal rilievo in otto direzioni.
// Su un piano inclinato gli angoli opposti si annullano. Le conche restano più scure.
function bakeTerrainAO(){
  const directions=[1,GN,GN+1,GN-1];
  function horizon(k,step,scale){
    const y=HG[k];
    const slope=max(HG[k+step]-y,(HG[k+step*2]-y)*.5,(HG[k+step*4]-y)*.25)*scale;
    return slope/Math.sqrt(1+slope*slope)
  }
  for(let j=4;j<GN-4;j++)for(let i=4;i<GN-4;i++){
    const k=j*GN+i;
    let sum=0;
    for(const step of directions){
      const scale=(step==1||step==GN?1:Math.SQRT1_2)/CELL;
      sum+=max(0,horizon(k,step,scale)+horizon(k,-step,scale))
    }
    const a=OCC[k];
    OCC[k]=a*.8+(1-a)*min(.28,sum*.068)
  }
}
bakeTerrainAO();
const TC=[0x8f8a47,0x4c5537,0x5d6a6c,0x574d49,0x46573c,0x638d79,0x63494b,0xe6c6ab,0xc1d4e5].map(rgb),ROCKC=rgb(0x6f675e),DIRT=rgb(0x8a6f4f),DIRTC=rgb(0x5f5450);
function groundCol(x,z){const w=zoneW(x,z);const c=[0,0,0];for(let k=0;k<TC.length;k++)for(let a=0;a<3;a++)c[a]+=TC[k][a]*w[k];const n=.82+fbm(x*.06,z*.06,3)*.42;return[[c[0]*n,c[1]*n,c[2]*n],w]}
// Le chiome e le facciate possono sporgere dal blocco su cui poggiano.
function boundScenery(c,m){
  let pad=1;
  for(let i=0;i<m.n*5;i+=5){
    const x=m.f[i]-c.x,y=m.f[i+1],z=m.f[i+2]-c.z;
    pad=max(pad,-x,x-CH,-z,z-CH);c.y0=min(c.y0,y);c.y1=max(c.y1,y)
  }
  c.pad=pad+1
}
for(let cj=0;cj<CNN;cj++)for(let ci=0;ci<CNN;ci++){
  const c=CHK[cj*CNN+ci],m=c.mb;
  c.x=ci*CH+WORLD_MIN;c.z=cj*CH+WORLD_MIN;boundScenery(c,m);
  m.at(0,0,0);m.wd=m.em=0;m.C=null;const S=CH/CELL;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const gi=ci*S+i,gj=cj*S+j,k=gj*GN+gi,x=gi*CELL+WORLD_MIN,z=gj*CELL+WORLD_MIN,a=HG[k],b=HG[k+1],d=HG[k+GN],e=HG[k+GN+1];
    c.y0=min(c.y0,a,b,d,e);c.y1=max(c.y1,a,b,d,e);const[g,w]=groundCol(x+1,z+1),rd=(RDG[k]+RDG[k+1]+RDG[k+GN]+RDG[k+GN+1])/4,sl=hyp(b-a+e-d,d-a+e-b)/(2*CELL);
    let col=mix3(g,ROCKC,sstep(.6,1.05,sl));col=mix3(col,w[8]>.5?[.47,.54,.67]:w[7]>.5?[.77,.57,.45]:w[3]>.4?DIRTC:DIRT,rd*.9);if(min(a,b,d,e)<WATER+.35)col=mix3(col,w[7]>.5?[.96,.55,.48]:w[5]>.5?[.2,.52,.52]:[.2,.2,.13],.6);
    const o1=1-(OCC[k]+OCC[k+1]+OCC[k+GN])/3,o2=1-(OCC[k+1]+OCC[k+GN]+OCC[k+GN+1])/3,t=(hs(gi,gj)-.5)*.055;
    m.tri([x,a,z],[x,d,z+CELL],[x+CELL,b,z],col,o1-1+t);m.tri([x+CELL,b,z],[x,d,z+CELL],[x+CELL,e,z+CELL],col,o2-1-t)}
  c.y0-=1;c.y1+=2;c.m=m.done();c.mb=null;c.gr=null}

/* ---------- erba (generata solo vicino al giocatore) ---------- */
function makeGrass(c,ci){const r=RNG(ci*7919+3),m=new MB(6000);m.jit=.1;const gc=[0xb3a34f,0x66723c,0x71837f,0x6b5a50,0x5a6f45,0x74bb99,0xbd6244,0xe38a61,0xa3bdd9].map(rgb);
  const paved=[ARENAS.beast,ARENAS.morwen,ARENAS.veglia,ARENAS.serin,ARENAS.triad]
    .filter(a=>abs(a.x-c.x-CH/2)<CH/2+a.r&&abs(a.z-c.z-CH/2)<CH/2+a.r);
  for(let i=0;i<980;i++){
    const x=c.x+r()*CH,z=c.z+r()*CH;
    if(paved.some(a=>hyp(x-a.x,z-a.z)<a.r-1))continue;
    const w=zoneW(x,z);if(abs(x)<57&&z<-90&&z>-214||w[3]>.5&&r()<.82)continue;if(w[2]>.5&&r()<.5||(w[7]>.4||w[8]>.4)&&r()<.94)continue;if(vn(x*.11,z*.11)<.3)continue;if(grid(RDG,x,z)>.35||grid(OCC,x,z)>.42&&w[4]<.5)continue;const y=hAt(x,z);if(y<WATER-.1||slopeAt(x,z)>.8)continue;
    let k=0;for(let q=1;q<w.length;q++)if(w[q]>w[k])k=q;const o=1-grid(OCC,x,z)*.6,f=.85+r()*.35,g=gc[k],h=(k==1?.95:.5)*(.6+r()*.9);
    if(k!=3&&hs(i,ci)<.13&&vn(x*.18,z*.18)>.48){
      // Fiori di campo a gruppi, con lo stesso vento e distanza dell'erba.
      const petal=k==8?0x69f3fa:k==7?0xff5d73:k==5?0x84f5ed:k==2?0xa2b4ff:k==6?0xffab49:hs(ci,i)<.6?0xfff0a3:0xdc5d36;
      m.wd=min(1,h*.85);m.at(x,y+h,z,i);
      m.limb([0,-.13,0],[0,.055,0],.025,.008,3,petal,false);
      m.blob(0,.045,0,.082,petal,.61);m.wd=0
    }
    for(let b=0;b<3;b++){const a=r()*TAU,q=.22*r(),bx=x+cos(a)*q,bz=z+sin(a)*q,A=r()*PI,s=.055+.03*r(),ux=cos(A)*s,uz=sin(A)*s,l=(r()-.5)*.35;
      m.vert(bx-ux,y-.05,bz-uz,0,1,0,0,g[0]*o*.62,g[1]*o*.62,g[2]*o*.62);m.vert(bx+ux,y-.05,bz+uz,0,1,0,0,g[0]*o*.62,g[1]*o*.62,g[2]*o*.62);m.vert(bx+l,y+h,bz+l*.6,0,1,0,min(1,h*.85),g[0]*o*f*1.1,g[1]*o*f*1.1,g[2]*o*f)}}
  return m.done()}

/* ---------- l'Albero di Cenere all'orizzonte ---------- */
const BIGTREE=(()=>{const m=new MB(16000),r=RNG(31);m.jit=.12;const bark=0x2c2223;
  const br=(p,d,l,w,k)=>{let q=p;const n=k?3:6;for(let i=0;i<n;i++){const e=[q[0]+d[0]*l/n,q[1]+d[1]*l/n,q[2]+d[2]*l/n],w0=w*(1-.5*i/n),w1=w*(1-.5*(i+1)/n);m.limb(q,e,w0,w1,k?5:9,bark,false);
      if(k<2){m.em=1;const a=r()*TAU;m.limb([q[0]+cos(a)*w0*.93,q[1],q[2]+abs(sin(a))*w0*.93],[e[0]+cos(a+.3)*w1*.96,e[1],e[2]+abs(sin(a+.3))*w1*.96],w0*.07,w1*.05,4,0xff7a28,false);m.em=0}
      q=e;d=[d[0]+(r()-.5)*.35,d[1]+(r()-.4)*.2,d[2]+(r()-.5)*.25]}
    if(k<4){const c=k?3:8;for(let i=0;i<c;i++){const a=i/c*TAU+r(),s=k?.75:1;br(q,[d[0]*.5+cos(a)*s,.35+r()*.6,d[2]*.5+sin(a)*s*.7],l*(k?.62:.5)*(.8+r()*.4),w*(k?.52:.36),k+1)}}
    else{m.em=.75;m.blob(q[0],q[1],q[2],3+r()*4,r()<.5?0xb8501e:0x8a3a1e,.6);m.em=0}};
  for(let i=0;i<7;i++){const a=i/7*TAU;m.limb([cos(a)*46,-20,sin(a)*40],[cos(a)*14,34,sin(a)*14],6,9,6,bark,false)}
  br([0,-30,0],[0,1,0],150,22,0);for(let i=0;i<m.n;i++){const j=i*5;m.f[j]=m.f[j]*1.36-54;m.f[j+1]*=1.36;m.f[j+2]=m.f[j+2]*1.36-620}return m.done()})();
// Il colore dei vertici conserva profondità, peso del lago e peso delle saline.
const WTR=(()=>{
  const m=new MB(12000);
  function point(i,j){
    const x=i*CELL+WORLD_MIN,z=j*CELL+WORLD_MIN,h=HG[j*GN+i];
    const w=zoneW(x,z);m.vert(x,WATER,z,0,1,0,0,clamp((WATER-h+2)/12,0,1),w[5],w[7])
  }
  for(let j=0;j<GN-1;j++)for(let i=0;i<GN-1;i++){
    const k=j*GN+i;
    if(min(HG[k],HG[k+1],HG[k+GN],HG[k+GN+1])>WATER+.09)continue;
    point(i,j);point(i,j+1);point(i+1,j);point(i+1,j);point(i,j+1);point(i+1,j+1)
  }
  return m.done()
})();
