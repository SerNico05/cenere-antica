/* ===== MONDO ===== */
const HW=256,CELL=2,GN=257,CH=32,CNN=16,WATER=-2.3;
const HG=new Float32Array(GN*GN),OCC=new Float32Array(GN*GN),RDG=new Float32Array(GN*GN);
const hs=(i,j)=>{let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
function vn(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(hs(i,j),hs(i+1,j),u),lerp(hs(i,j+1),hs(i+1,j+1),u),v)}
function fbm(x,y,o=4){let a=.5,s=0;while(o--){s+=a*vn(x,y);x=x*2.03+17.1;y=y*2.03+9.7;a*=.5}return s}

const ROADS=[
 [[0,196,4],[5,150,5],[-8,110,5],[4,75,4.6],[0,40,4]],
 [[0,40,4],[-40,48,3],[-95,45,.5],[-130,28,-1.6],[-185,5,-1.7]],
 [[0,40,4],[50,34,5],[98,25,6],[112,14,6],[150,12,6],[172,8,6],[190,-15,6]],
 [[0,40,4],[2,0,6],[0,-40,9],[0,-84,14],[0,-182,14]],
 [[0,40,4],[-45,0,8],[-95,-70,10],[-125,-120,9]],
 [[-125,-120,9],[-158,-146,10],[-185,-165,10]],
 [[118,-112,11],[148,-138,12],[185,-165,12]],
 [[5,150,5],[45,147,5.5],[112,152,6],[165,150,6]]];
const FLATS=[[0,188,17,16,4],[-46,122,13,12,5],[62,66,15,12,6],[0,40,10,12,4],[-185,5,24,10,-1.7],[-95,45,8,10,.5],[150,12,34,24,6],[190,-15,22,10,6],[98,25,9,10,6],[-125,-120,11,12,9],[75,140,12,14,6],[130,-120,14,16,11],[-185,-165,22,12,10],[185,-165,24,12,12],[165,150,22,12,6]];
const BZ=[-212,-92]; // castello in z
function roadAt(x,z){let bd=1e9,bh=0;for(const r of ROADS)for(let i=0;i<r.length-1;i++){const a=r[i],b=r[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),d=hyp(a[0]+dx*t-x,a[1]+dz*t-z);if(d<bd){bd=d;bh=lerp(a[2],b[2],t*t*(3-2*t))}}return[bd,bh]}
function genH(x,z){
  let h=(fbm(x*.011+50,z*.011+50)-.47)*36+(fbm(x*.05+9,z*.05,2)-.37)*3+6;
  const sw=1-sstep(52,84,hyp(x+150,z-20));h=lerp(h,-2.5+(fbm(x*.07,z*.07,3)-.44)*3.4,sw);
  const e=max(abs(x),abs(z));h+=sstep(208,250,e)*46*(.5+fbm(x*.035,z*.035));
  for(const f of FLATS){const w=1-sstep(f[2],f[2]+f[3],hyp(x-f[0],z-f[1]));if(w>0)h=lerp(h,f[4],w)}
  const cx=max(abs(x)-58,0),cz=max(BZ[0]-4-z,z-BZ[1]-3,0),cw=1-sstep(1,13,hyp(cx,cz));h=lerp(h,14,cw);
  const r=roadAt(x,z),w=1-sstep(3.5,13,r[0]);return[lerp(h,r[1],w),1-sstep(1.6,4.4,r[0]+(vn(x*.4,z*.4)-.5)*2)]}
for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){const r=genH(i*CELL-HW,j*CELL-HW);HG[j*GN+i]=r[0];RDG[j*GN+i]=r[1]}
function hAt(x,z){const fx=clamp((x+HW)/CELL,0,GN-1.001),fz=clamp((z+HW)/CELL,0,GN-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*GN+i,b=HG[k+1],c=HG[k+GN];
  if(u+v<1){const a=HG[k];return a+(b-a)*u+(c-a)*v}const d=HG[k+GN+1];return d+(c-d)*(1-u)+(b-d)*(1-v)}
const grid=(G,x,z)=>G[clamp(Math.round((z+HW)/CELL),0,GN-1)*GN+clamp(Math.round((x+HW)/CELL),0,GN-1)];
const slopeAt=(x,z)=>hyp(hAt(x+1,z)-hAt(x-1,z),hAt(x,z+1)-hAt(x,z-1))/2;
function zoneW(x,z){const sw=1-sstep(58,98,hyp(x+150,z-20)),ru=1-sstep(48,84,hyp(x-158,z-5)),ca=sstep(-52,-92,z)*(1-sstep(62,96,abs(x))),fo=(1-sstep(48,88,hyp(x+125,z+120)))*(1-ca);return[max(0,1-sw-ru-ca-fo),sw,ru,ca,fo]}
const ZN=['Piana dei Caduti','Palude di Morgh','Rovine di Vael','Rocca Cinerea','Bosco Muto'];
// nebbia, cielo, sole, ambiente alto, ambiente basso, densita
const ENV=[
 {fog:[.80,.64,.45],top:[.30,.40,.55],sun:[1.12,.84,.52],sky:[0.62,0.65,0.74],gnd:[0.41,0.32,0.24],glow:[1.05,.78,.42],den:1/185},
 {fog:[.40,.46,.31],top:[.20,.27,.22],sun:[.50,.56,.33],sky:[0.60,0.70,0.55],gnd:[0.29,0.32,0.22],glow:[.62,.68,.38],den:1/88},
 {fog:[.36,.44,.62],top:[.09,.12,.27],sun:[.55,.66,1.0],sky:[0.55,0.64,0.91],gnd:[0.26,0.29,0.41],glow:[.62,.74,1.0],den:1/135},
 {fog:[.56,.27,.17],top:[.15,.08,.11],sun:[1.1,.56,.32],sky:[0.67,0.53,0.55],gnd:[0.43,0.25,0.20],glow:[1.1,.50,.20],den:1/140},
 {fog:[.43,.49,.50],top:[.20,.26,.31],sun:[.58,.60,.50],sky:[0.58,0.66,0.68],gnd:[0.29,0.31,0.28],glow:[.74,.74,.60],den:1/98}];
const SUN=(()=>{const v=[-.62,.50,-.60],l=hyp(...v);return v.map(a=>a/l)})();

/* ---------- collisioni ---------- */
const COL=Array.from({length:4096},()=>[]);
function addCol(c){const r=(c.k?hyp(c.hx,c.hz):c.r)+1.8;c.on=true;
  for(let j=Math.floor((c.z-r+HW)/8);j<=Math.floor((c.z+r+HW)/8);j++)for(let i=Math.floor((c.x-r+HW)/8);i<=Math.floor((c.x+r+HW)/8);i++)if(i>=0&&j>=0&&i<64&&j<64)COL[j*64+i].push(c);return c}
const colsAt=(x,z)=>COL[clamp(Math.floor((z+HW)/8),0,63)*64+clamp(Math.floor((x+HW)/8),0,63)];
const cCirc=(x,z,r,h=20)=>addCol({k:0,x,z,r,top:hAt(x,z)+h});
const cBox=(x,z,hx,hz,a,h=20)=>addCol({k:1,x,z,hx,hz,c:cos(a),s:sin(a),top:hAt(x,z)+h});
function collide(e,r){for(const c of colsAt(e.x,e.z)){if(!c.on||e.y>c.top)continue;const dx=e.x-c.x,dz=e.z-c.z;
  if(!c.k){const d=hyp(dx,dz),R=r+c.r;if(d<R){if(d<.001)e.x+=R;else{e.x=c.x+dx/d*R;e.z=c.z+dz/d*R}}}
  else{let lx=dx*c.c+dz*c.s,lz=-dx*c.s+dz*c.c;const qx=clamp(lx,-c.hx,c.hx),qz=clamp(lz,-c.hz,c.hz),ex=lx-qx,ez=lz-qz,d=hyp(ex,ez);
    if(d>=r)continue;if(d<1e-5){const px=c.hx-abs(lx),pz=c.hz-abs(lz);if(px<pz)lx=(lx<0?-1:1)*(c.hx+r);else lz=(lz<0?-1:1)*(c.hz+r)}else{lx=qx+ex/d*r;lz=qz+ez/d*r}
    e.x=c.x+lx*c.c-lz*c.s;e.z=c.z+lx*c.s+lz*c.c}}}
function solidAt(x,y,z,pad=.15){for(const c of colsAt(x,z)){if(!c.on||y>c.top||(!c.k&&c.r<1))continue;const dx=x-c.x,dz=z-c.z;if(!c.k){if(hyp(dx,dz)<c.r+pad)return true}else if(abs(dx*c.c+dz*c.s)<c.hx+pad&&abs(-dx*c.s+dz*c.c)<c.hz+pad)return true}return false}
function losClear(ax,ay,az,bx,by,bz){const d=hyp(bx-ax,by-ay,bz-az),n=Math.ceil(d/.8);for(let i=1;i<n;i++){const t=i/n,x=lerp(ax,bx,t),y=lerp(ay,by,t),z=lerp(az,bz,t);if(y<hAt(x,z)||solidAt(x,y,z,0))return false}return true}

/* ---------- oggetti di scena ---------- */
const CHK=Array.from({length:CNN*CNN},()=>({mb:new MB(2600),y0:1e9,y1:-1e9}));
const chI=(x,z)=>clamp(Math.floor((z+HW)/CH),0,CNN-1)*CNN+clamp(Math.floor((x+HW)/CH),0,CNN-1);
function M(x,z,ry=0,s=1,dy=0){const c=CHK[chI(x,z)];c.ext=1;c.mb.wd=c.mb.em=0;c.mb.jit=.09;return c.mb.at(x,hAt(x,z)+dy,z,ry,s)}
function occ(x,z,r,a){const n=Math.ceil(r/CELL)+1,ci=Math.round((x+HW)/CELL),cj=Math.round((z+HW)/CELL);for(let j=cj-n;j<=cj+n;j++)for(let i=ci-n;i<=ci+n;i++){if(i<0||j<0||i>=GN||j>=GN)continue;const d=hyp(i*CELL-HW-x,j*CELL-HW-z);if(d<r){const k=j*GN+i;OCC[k]=max(OCC[k],a*(1-d/r*.6))}}}
const LIGHTS=[];const R=RNG(4242),rr=(a,b)=>a+R()*(b-a),pick=a=>a[R()*a.length|0];
const ST0=0x8d8474,ST1=0x7b7a80,STC=0x6b5f5b;

function tree(x,z,kind,s=1){const m=M(x,z,R()*TAU,s,-.25);const sx=-SUN[0]*2.2,sz=-SUN[2]*2.2;
  if(kind==0){const b=rr(-.5,.5),h=rr(3.2,4.4);m.limb([0,0,0],[b,h,0],.42,.22,6,0x57402c,false);m.limb([b*.6,h*.6,0],[b+1.4,h+.8,.4],.14,.06,4,0x57402c,false);m.wd=.22;
    const g=pick([0xc09a3c,0xb58434,0xa99a48,0xc8873a]);m.blob(b,h+1.1,0,1.9,g,.8);m.blob(b+1.4,h+.7,.6,1.35,g,.8);m.blob(b-1.2,h+.5,-.5,1.45,g,.8);m.blob(b+.1,h+2.2,.3,1.2,g,.85);occ(x+sx,z+sz,4.5*s,.5)}
  else if(kind==1){m.cyl(0,0,0,.32,.16,3,5,0x40342a,false);m.wd=.12;const g=pick([0x33473a,0x3b4d38,0x2d4140]);for(let i=0;i<4;i++)m.cyl(0,1.7+i*1.55,0,2.1-i*.45,0,2.4,7,g);occ(x+sx*.7,z+sz*.7,4*s,.55)}
  else{const g=kind==2?0x3f3a2e:0x211c1c,h=rr(3.5,5.5),b=rr(-.8,.8);m.limb([0,0,0],[b*.5,h*.5,.2],.4,.26,6,g,false);m.limb([b*.5,h*.5,.2],[b*1.6,h,-.2],.26,.06,5,g,false);
    for(let i=0;i<4;i++){const t=rr(.45,.9),a=rr(0,TAU),l=rr(1,2.2),o=[b*t*1.2,h*t,.1],p=[o[0]+cos(a)*l,o[1]+rr(.4,1.3),o[2]+sin(a)*l];m.limb(o,p,.11,.04,4,g,false);m.limb(p,[p[0]+rr(-.6,.6),p[1]+.8,p[2]+rr(-.6,.6)],.04,0,3,g,false);if(kind==2&&R()<.5){m.wd=.5;m.box(p[0],p[1]-.5,p[2],.25,1.1,.05,0x56603a,.3);m.wd=0}}
    if(kind==3){m.em=.9;for(let i=0;i<3;i++)m.box(rr(-.2,.2)+b*.3,rr(.4,h*.5),.3,.05,rr(.3,.8),.05,0xff6a20);m.em=0}occ(x,z,2.4*s,.35)}
  cCirc(x,z,.42*s,9)}
function rock(x,z,s,col){M(x,z,R()*TAU,1).blob(0,s*.2,0,s,col||0x79736a,rr(.6,.95),.2);occ(x,z,s*1.7,.45);if(s>.6)cCirc(x,z,s*.9,s*.95)}
function wall(x0,z0,x1,z1,h,th,col,o={}){const L=hyp(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),n=max(1,Math.round(L/(o.seg||2.2))),br=o.br||0;let cur=h;
  for(let i=0;i<n;i++){const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t),m=M(x,z,-a),w=L/n;cur=br?clamp(cur+rr(-1,1)*h*br,h*.22,h):h;const rows=Math.ceil(cur/2.4);
    for(let r=0;r<rows;r++){const y0=r?r*cur/rows:-2.2,y1=(r+1)*cur/rows;m.box(0,(y0+y1)/2,0,w*1.03,y1-y0,th*(1+rr(-1,1)*(o.cren?.01:.06)),col)}
    if(o.cren){m.box(-w*.25,h+.45,0,w*.5,.9,th*1.15,col);m.box(0,h*.82,0,w*1.01,.3,th*1.25,col)}
    occ(x,z,th+2,.5)}
  cBox((x0+x1)/2,(z0+z1)/2,L/2,th/2,a,o.low?h:30)}
function tower(x,z,r,h,col,roof){const m=M(x,z);const n=Math.ceil(h/4);for(let i=0;i<n;i++)m.cyl(0,i?h*i/n:-3,0,r*(1-.05*i),r*(1-.05*(i+1)),h/n+(i?0:3),9,col,false);const q=r*(1-.05*n);m.cyl(0,h,0,q*1.18,q*1.22,1.1,9,col);
  for(let i=0;i<9;i+=1){const a=i/9*TAU;m.box(cos(a)*q*1.08,h+1.5,sin(a)*q*1.08,.8,.9,.8,col)}
  if(roof)m.cyl(0,h+1.1,0,q*1.05,0,r*2.4,9,0x3a2a2c);m.em=.8;for(let i=0;i<4;i++){const a=i/4*TAU+.4;m.box(cos(a)*r*.93,h*.62,sin(a)*r*.93,.34,1.2,.34,0xd9702a)}m.em=0;occ(x,z,r+4,.6);cCirc(x,z,r,40)}
function pillar(x,z,h,col=ST0,br){const m=M(x,z,R());m.box(0,.1,0,1.3,.7,1.3,col);m.cyl(0,.4,0,.46,.4,br?h*rr(.3,.8):h,8,col);if(!br)m.box(0,h+.55,0,1.25,.4,1.25,col);else m.limb([1,.3,.6],[2.6,.35,1.2],.42,.4,7,col);cCirc(x,z,.6);occ(x,z,2,.4)}
function arch(x,z,yaw,w=4,h=5,col=ST0){const m=M(x,z,yaw);for(const s of[-1,1]){m.box(s*w/2,h/2-.5,0,1,h+1,1,col);m.box(s*w*.34,h+.1,0,w*.4,.75,.95,col);const q=[x+cos(yaw)*s*w/2,z-sin(yaw)*s*w/2];cBox(q[0],q[1],.5,.5,-yaw)}m.box(0,h+.55,0,w+1.7,.8,1.1,col)}
function brazier(x,z,c=[1.5,.75,.3],h=1.3){const m=M(x,z);m.limb([.3,0,0],[-.15,h,0],.05,.05,4,0x2c2826);m.limb([-.2,0,.25],[.1,h,-.1],.05,.05,4,0x2c2826);m.limb([-.2,0,-.25],[.1,h,.1],.05,.05,4,0x2c2826);m.cyl(0,h-.1,0,.22,.42,.35,7,0x3a3230);m.em=1;m.blob(0,h+.25,0,.3,[min(1,c[0]),c[1]*.8,c[2]*.6],.6);m.em=0;cCirc(x,z,.35,1.2);LIGHTS.push({x,y:hAt(x,z)+h+.8,z,r:11,c,fl:1})}
function grave(x,z,yaw){const m=M(x,z,yaw,1,-.1);m.push(0,0,0,rr(-.15,.15),0,rr(-.12,.12));if(R()<.5)m.box(0,.55,0,.7,1.2,.2,0x77736c,.85,1);else{m.box(0,.6,0,.18,1.4,.16,0x77736c);m.box(0,.9,0,.75,.18,.16,0x77736c)}m.pop()}
function stuckSword(x,z){const m=M(x,z,R()*TAU);m.push(0,0,0,rr(-.3,.3),0,rr(-.3,.3));m.box(0,.45,0,.07,.95,.02,0x8f8c88);m.box(0,.95,0,.3,.06,.06,0x55452f);m.box(0,1.1,0,.05,.26,.05,0x4a3522);m.pop()}
function tent(x,z,yaw){const m=M(x,z,yaw),c=rgb(pick([0x7a3f30,0x6b5a43,0x57493b])),w=1.9,h=2.3,l=2;m.quad([-w,0,-l],[0,h,-l],[0,h,l],[-w,0,l],c);m.quad([-w,0,l],[0,h,l],[0,h,-l],[-w,0,-l],c);m.quad([w,0,l],[0,h,l],[0,h,-l],[w,0,-l],c);m.quad([w,0,-l],[0,h,-l],[0,h,l],[w,0,l],c);m.tri([-w,0,-l],[w,0,-l],[0,h,-l],c);m.tri([w,0,-l],[-w,0,-l],[0,h,-l],c);m.limb([0,h,-l-.3],[0,h,l+.3],.05,.05,4,0x3d2c1d);cCirc(x,z,1.7,2.4);occ(x,z,3.4,.5)}
function spikes(x0,z0,x1,z1){const n=hyp(x1-x0,z1-z0)/.75|0;for(let i=0;i<=n;i++){const t=i/n,m=M(lerp(x0,x1,t),lerp(z0,z1,t),R());m.limb([0,-.3,0],[rr(-.15,.15),rr(1.7,2.4),rr(-.15,.15)],.15,.02,5,0x54402c)}cBox((x0+x1)/2,(z0+z1)/2,hyp(x1-x0,z1-z0)/2,.2,Math.atan2(z1-z0,x1-x0),2)}
function banner(x,z,yaw,h=5,c=0x7a2420){const m=M(x,z,yaw);m.cyl(0,0,0,.07,.05,h,5,0x33291f);m.box(.55,h-.1,0,1.2,.07,.07,0x33291f);m.wd=.35;m.box(.55,h-1.4,0,1,2.5,.04,c,.85,1);m.wd=0;cCirc(x,z,.2)}
function house(x,z,w,d,yaw,h,col,br){const c=cos(yaw),s=sin(yaw),p=(a,b)=>[x+a*c+b*s,z-a*s+b*c];const A=p(-w,-d),B=p(w,-d),C=p(w,d),D=p(-w,d),E=p(-1.4,d),F=p(1.4,d);wall(...A,...B,h,.6,col,{br});wall(...B,...C,h,.6,col,{br});wall(...D,...A,h,.6,col,{br});wall(...D,...E,h,.6,col,{br});wall(...F,...C,h,.6,col,{br})}
function statue(x,z,yaw,s=1){const m=M(x,z,yaw,s);m.box(0,.4,0,1.8,1.3,1.8,ST1);m.cyl(0,1,0,.75,.35,2,7,ST1);m.box(0,3.3,0,.9,.9,.5,ST1,1.2,1);m.blob(0,4.1,.05,.3,ST1,1.2);m.limb([-.4,3.5,0],[-.1,2.6,.6],.14,.12,5,ST1);m.limb([.4,3.5,0],[.1,2.6,.6],.14,.12,5,ST1);m.box(0,1.95,.65,.12,2,.05,ST1);cCirc(x,z,1.2*s);occ(x,z,3,.5)}

/* ---------- luoghi ---------- */
const FIRES=[{id:'start',n:'Cappella del Risveglio',x:0,z:176},{id:'cross',n:'Crocevia delle Braci',x:-7,z:38},{id:'swamp',n:'Riva Marcia',x:-96,z:49},{id:'ruins',n:'Porta di Vael',x:98,z:31},{id:'forest',n:'Radura Muta',x:-125,z:-116},{id:'bridge',n:'Soglia della Rocca',x:8,z:-70},{id:'court',n:'Cortile del Re',x:-14,z:-143},{id:'titan',n:'Passo del Titano',x:150,z:-133},{id:'witch',n:'Soglia del Cerchio',x:128,z:146}];
const ARENAS={beast:{x:-185,z:5,r:22},serin:{x:190,z:-15,r:19},king:{x:0,z:-182,r:25},veglia:{x:62,z:66,r:24,open:1},fenra:{x:-185,z:-165,r:20},gorm:{x:185,z:-165,r:22},morwen:{x:165,z:150,r:20}};
for(const f of FIRES){const m=M(f.x,f.z);m.blob(0,0,0,.75,0x3a3230,.35);for(let i=0;i<7;i++){const a=i/7*TAU;m.blob(cos(a)*.85,.05,sin(a)*.85,.2,0x6d665e,.7)}m.push(0,0,0,-.12,.4,.1);m.box(0,.85,0,.09,1.5,.03,0x9a8f7c);m.box(0,1.45,0,.42,.07,.07,0x6b5530);m.box(0,1.65,0,.06,.35,.06,0x4a3522);m.pop();m.em=1;m.blob(0,.2,0,.34,0xff7a22,.5);m.em=0;cCirc(f.x,f.z,.6,1);LIGHTS.push({x:f.x,y:hAt(f.x,f.z)+1.2,z:f.z,r:13,c:[1.7,.85,.32],fl:1,fire:f})}
// cappella
wall(-7,203,7,203,6.5,.9,ST0,{br:.16});wall(-7,203,-7,188,5.5,.9,ST0,{br:.22});wall(7,203,7,190,5,.9,ST0,{br:.25});arch(0,187,0,4.4,5.2);
for(const z of[199,194]){pillar(-4.4,z,4.2,ST0,R()<.5);pillar(4.4,z,4.2,ST0,R()<.3)}brazier(-2.2,201);brazier(2.2,201);statue(0,200.5,PI,.8);
for(let i=0;i<26;i++){const a=rr(-2.6,-.6)+(i&1?PI:0),d=rr(11,21),x=cos(a)*d,z=180+sin(a)*d*.8;if(abs(x)>5&&!(abs(x)<9&&z>186))grave(x,z,rr(-.3,.3))}
// accampamento
tent(-52,127,.6);tent(-40,129,-.5);tent(-53,116,1.6);spikes(-60,112,-58,134);spikes(-58,134,-38,136);banner(-41,117,.5);banner(-50,110,-.4);brazier(-46,122,[1.6,.8,.3],.5);
// arena della Veglia
for(let i=0;i<12;i++){const a=i/12*TAU;if(i%3)pillar(62+cos(a)*21,66+sin(a)*21,4,ST0,i%2)}for(let i=0;i<22;i++)stuckSword(62+rr(-15,15),66+rr(-15,15));
// palude
for(let i=0;i<6;i++){const a=i/6*TAU+.4;if(abs(angDiff(a,.4))>.5)tree(-185+cos(a)*24,5+sin(a)*24,2,1.7)}arch(-160.5,15.2,1.175,4.5,5.5,0x5d6350);brazier(-155.3,12.6,[.6,1.3,.4]);brazier(-158.7,20.8,[.6,1.3,.4]);
// rovine
for(const h of[[128,32,5,4,3.3],[146,34,4.5,4,3.04],[166,32,5,4,3.25],[126,-6,4.5,4,.1],[146,-11,5,4.5,-.1],[164,-14,3.6,3.6,.12]])house(...h,rr(4,6.5),ST1,.28);
tower(176,42,3.6,17,ST1);tower(112,44,3,8,ST1);tower(150,-34,3.4,14,ST1);
for(let x=112;x<172;x+=9){pillar(x,18.5,4.6,ST1,R()<.45);pillar(x,6,4.6,ST1,R()<.45)}arch(105,19.5,-.905,5.5,6.5,ST1);
for(let i=0;i<14;i++){const a=i/14*TAU;if(abs(angDiff(a,2.23))>.32)pillar(190+cos(a)*20.5,-15+sin(a)*20.5,6.5,ST1,i%4==1)}
for(const p of[[108,23.3],[102,15.7],[140,16.5],[160,7],[178,9]])brazier(...p,[.4,.75,1.7]);statue(156,21,PI,1.1);statue(134,3,0,1.1);
// bosco
for(let i=0;i<8;i++){const a=i/8*TAU;const m=M(-125+cos(a)*13,-120+sin(a)*13,R());m.box(0,1.2,0,1.1,rr(2.6,4.2),.7,0x66706c,.7);cCirc(-125+cos(a)*13,-120+sin(a)*13,.7)}
// tana di Fenra: pietre ritte e ossa
for(let i=0;i<13;i++){const a=i/13*TAU;if(abs(angDiff(a,.6))<.3)continue;const x=-185+cos(a)*21.5,z=-165+sin(a)*21.5;M(x,z,R()).box(0,1.5,0,1.5,rr(3,5.5),1,0x7d8890,.6);cCirc(x,z,.9);occ(x,z,2.4,.45)}
for(let i=0;i<16;i++){const a=rr(0,TAU),d=rr(6,18),m=M(-185+cos(a)*d,-165+sin(a)*d,R()*TAU);m.limb([0,.08,0],[rr(.5,1.1),.12,0],.05,.05,4,0xd9d2bd);m.blob(0,.1,0,.1,0xd9d2bd);if(R()<.4)for(let k=0;k<4;k++)m.limb([k*.22,.05,.3],[k*.22+.05,.75,.55],.04,.015,4,0xd9d2bd)}
brazier(-167,-157,[.45,.95,1.5]);brazier(-171,-148,[.45,.95,1.5]);
// cava di Gorm: massi enormi
for(let i=0;i<15;i++){const a=i/15*TAU;if(abs(angDiff(a,2.5))<.28)continue;rock(185+cos(a)*24.5,-165+sin(a)*24.5,rr(2.2,3.6),0x7d766c)}
for(let i=0;i<12;i++){const a=rr(0,TAU),d=rr(8,19);M(185+cos(a)*d,-165+sin(a)*d,R()).blob(0,.05,0,rr(.2,.45),0x7d766c,.7)}
brazier(164,-155);brazier(169,-147);
// cerchio di Morwen: colonne, candele e statue
for(let i=0;i<14;i++){const a=i/14*TAU;if(abs(angDiff(a,PI))<.3)continue;pillar(165+cos(a)*21.5,150+sin(a)*21.5,5.5,0x6d6478,i%3==1)}
for(let i=0;i<26;i++){const a=i/26*TAU,m=M(165+cos(a)*12,150+sin(a)*12);m.cyl(0,0,0,.07,.06,rr(.2,.55),5,0xd8cfb8);m.em=1;m.blob(0,.62,0,.06,0xc27aff,1.4);m.em=0}
statue(176,164,PI-.7,1.1);statue(176,136,.4-PI,1.1);brazier(145.5,155,[1,.45,1.6]);brazier(145.5,145,[1,.45,1.6]);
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

/* ---------- vegetazione sparsa ---------- */
const CLR=[[0,186,24],[-46,122,17],[62,66,25],[-185,5,25],[150,14,30],[190,-15,24],[-125,-120,11],[132,-120,14],[75,140,11],[-185,-165,25],[185,-165,28],[165,150,25]].concat(FIRES.map(f=>[f.x,f.z,7]));
const clear=(x,z,p=0)=>{for(const c of CLR)if(hyp(x-c[0],z-c[1])<c[2]+p)return false;return!(abs(x)<66&&z<-84&&z>-222)&&grid(RDG,x,z)<.05};
for(let i=0,k=0;i<9000&&k<760;i++){const x=rr(-232,232),z=rr(-232,232);if(!clear(x,z)||slopeAt(x,z)>.75)continue;const w=zoneW(x,z),q=vn(x*.03+5,z*.03);
  if(w[4]>.5){if(R()<.95)tree(x,z,1,rr(.9,1.7));else continue}else if(w[1]>.5){if(R()<.4)tree(x,z,2,rr(.8,1.5));else continue}else if(w[3]>.4){if(R()<.35)tree(x,z,3,rr(.8,1.4));else continue}else if(w[2]>.5){if(R()<.15)tree(x,z,3,rr(.7,1));else continue}
  else{if(q<.52&&R()<.86)continue;tree(x,z,z<-70||x>120?1:0,rr(.8,1.4))}k++}
for(let i=0;i<520;i++){const x=rr(-238,238),z=rr(-238,238);if(!clear(x,z,-3))continue;rock(x,z,R()<.14?rr(1.4,3):rr(.25,.95),zoneW(x,z)[1]>.5?0x555a49:0)}
for(let i=0;i<70;i++){const x=rr(-110,110),z=rr(50,170);if(clear(x,z))stuckSword(x,z)}

/* ---------- terreno ---------- */
const TC=[0x8f8a47,0x4c5537,0x5d6a6c,0x574d49,0x46573c].map(rgb),ROCKC=rgb(0x6f675e),DIRT=rgb(0x8a6f4f),DIRTC=rgb(0x5f5450);
function groundCol(x,z){const w=zoneW(x,z);const c=[0,0,0];for(let k=0;k<5;k++)for(let a=0;a<3;a++)c[a]+=TC[k][a]*w[k];const n=.82+fbm(x*.06,z*.06,3)*.42;return[[c[0]*n,c[1]*n,c[2]*n],w]}
for(let cj=0;cj<CNN;cj++)for(let ci=0;ci<CNN;ci++){const c=CHK[cj*CNN+ci],m=c.mb;m.at(0,0,0);m.wd=m.em=0;m.C=null;const S=CH/CELL;
  for(let j=0;j<S;j++)for(let i=0;i<S;i++){const gi=ci*S+i,gj=cj*S+j,k=gj*GN+gi,x=gi*CELL-HW,z=gj*CELL-HW,a=HG[k],b=HG[k+1],d=HG[k+GN],e=HG[k+GN+1];
    c.y0=min(c.y0,a,b,d,e);c.y1=max(c.y1,a,b,d,e);const[g,w]=groundCol(x+1,z+1),rd=(RDG[k]+RDG[k+1]+RDG[k+GN]+RDG[k+GN+1])/4,sl=hyp(b-a+e-d,d-a+e-b)/(2*CELL);
    let col=mix3(g,ROCKC,sstep(.6,1.05,sl));col=mix3(col,w[3]>.4?DIRTC:DIRT,rd*.9);if(min(a,b,d,e)<WATER+.35)col=mix3(col,[.2,.2,.13],.6);
    const o1=1-(OCC[k]+OCC[k+1]+OCC[k+GN])/3,o2=1-(OCC[k+1]+OCC[k+GN]+OCC[k+GN+1])/3,t=(hs(gi,gj)-.5)*.055;
    m.tri([x,a,z],[x,d,z+CELL],[x+CELL,b,z],col,o1-1+t);m.tri([x+CELL,b,z],[x,d,z+CELL],[x+CELL,e,z+CELL],col,o2-1-t)}
  c.x=ci*CH-HW;c.z=cj*CH-HW;if(c.ext){c.y1+=27;c.y0-=2}if(c.z<-160&&abs(c.x+16)<80)c.y1+=50;c.m=m.done();c.mb=null;c.gr=null}

/* ---------- erba (generata solo vicino al giocatore) ---------- */
function makeGrass(c,ci){const r=RNG(ci*7919+3),m=new MB(6000);m.jit=.1;const gc=[0xb3a34f,0x66723c,0x71837f,0x6b5a50,0x5a6f45].map(rgb);
  for(let i=0;i<980;i++){const x=c.x+r()*CH,z=c.z+r()*CH,w=zoneW(x,z);if(abs(x)<57&&z<-90&&z>-214||w[3]>.5&&r()<.82)continue;if(w[2]>.5&&r()<.5)continue;if(vn(x*.11,z*.11)<.3)continue;if(grid(RDG,x,z)>.35||grid(OCC,x,z)>.42&&w[4]<.5)continue;const y=hAt(x,z);if(y<WATER-.1||slopeAt(x,z)>.8)continue;
    let k=0;for(let q=1;q<5;q++)if(w[q]>w[k])k=q;const o=1-grid(OCC,x,z)*.6,f=.85+r()*.35,g=gc[k],h=(k==1?.95:.5)*(.6+r()*.9);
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
  br([0,-30,0],[0,1,0],150,22,0);for(let i=0;i<m.n;i++){m.f[i*5]+=-40;m.f[i*5+2]-=430}return m.done()})();
// acqua
const WTR=(()=>{const a=[];const s=8;for(let z=-240;z<240;z+=s)for(let x=-240;x<240;x+=s){let lo=1e9;for(const q of[0,4,8])for(const e of[0,4,8])lo=min(lo,hAt(x+q,z+e));if(lo<WATER)a.push([x,z,s])}return a})();

/* ---------- mappa 2D ---------- */
const MAPC=document.createElement('canvas');MAPC.width=MAPC.height=256;{const g=MAPC.getContext('2d'),im=g.createImageData(256,256);
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){const x=i*2-HW,z=j*2-HW,k=j*GN+i,w=zoneW(x,z);let c=mix3([.72,.62,.44],[.35,.29,.2],clamp((HG[k]+4)/46,0,1));c=mix3(c,[.42,.47,.3],w[1]*.6);c=mix3(c,[.46,.5,.6],w[2]*.5);c=mix3(c,[.56,.32,.25],w[3]*.5);c=mix3(c,[.36,.43,.32],w[4]*.6);
    const s=1+clamp((HG[k+1]-HG[k])*.22,-.35,.35);c=mix3(c,[.9,.82,.62],RDG[k]*.65);c=mix3(c,[.2,.15,.1],OCC[k]*.75);if(HG[k]<WATER)c=mix3(c,[.22,.3,.3],.6);const q=(j*256+i)*4;im.data[q]=c[0]*s*255;im.data[q+1]=c[1]*s*255;im.data[q+2]=c[2]*s*255;im.data[q+3]=255}g.putImageData(im,0,0)}
