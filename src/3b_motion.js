/* ===== Dettagli dei modelli e movimento secondario ===== */
function bootModel(m,leather,metal,w){
  m.box(0,-.071,.041,.117*w,.027,.249,0x211c1a);
  m.box(0,-.028,.04,.113*w,.069,.244,leather,.87,.91);
  m.box(0,-.019,.12,.112*w,.048,.083,metal,.82,.86);
  m.cyl(0,-.04,0,.067*w,.071*w,.107,7,leather)
}

function outfit(m,o,w){
  const trim=o.sigil||o.metal,strap=0x563925;
  m.b=0;
  m.box(0,.044,0,.38*w,.085,.293,strap);
  m.box(0,.042,.154,.092,.068,.025,trim);
  m.box(0,.042,.17,.046,.032,.009,0x32221b);
  m.box(.184*w,-.036,.068,.112,.14,.103,strap,.93);
  m.box(.184*w,-.006,.126,.118,.064,.029,0x825538,.87);
  m.box(.184*w,-.021,.146,.02,.02,.01,trim);
  m.b=1;
  m.limb([-.165*w,.51,.144],[.148*w,.06,.134],.034,.029,5,strap);
  m.cyl(0,.47,0,.197*w,.163*w,.097,8,o.hood||o.cloth);
  for(const s of [-1,1]){
    m.b=1;
    m.blob(s*.139*w,.48,.136,.035,trim,1,.04);
    if(o.pad){
      m.b=s<0?3:5;
      for(let j=0;j<2;j++){
        const r=o.pad*w*(1.06-j*.12),y=-.022-j*.054;
        m.cyl(s*.033,y,0,r,r*.91,.06,7,o.armor);
        m.cyl(s*.033,y,0,r*1.02,r,.012,7,trim)
      }
    }
    m.b=s<0?4:6;
    for(const y of [-.244,-.10])m.cyl(0,y,0,.058*w,.06*w,.028,6,trim);
    m.b=s<0?8:10;
    m.cyl(0,-.172,0,.067*w,.073*w,.043,7,strap);
    m.cyl(0,-.335,0,.057*w,.062*w,.026,7,trim);
    if((o.legStyle||o).plate)m.blob(0,0,.053,.071,(o.legStyle||o).metal,1.22,.06);
    m.b=2;
    if(o.helm=='hood'){
      m.limb([s*.092,.214,.093],[s*.128,.03,.096],.026,.035,5,o.hood);
      m.limb([s*.128,.03,.096],[s*.134,.062,-.115],.033,.048,5,o.hood);
      m.limb([s*.106,.217,.089],[0,.248,.126],.026,.022,5,o.hood)
    }else if(o.helm=='full'){
      m.limb([s*.117,.17,.085],[s*.086,.02,.127],.024,.012,5,trim);
      m.box(s*.047,.07,.131,.013,.043,.012,0x201c22)
    }else if(!o.eye)m.box(s*.043,.154,.11,.027,.013,.012,0x382a23)
  }
  if(o.helm=='hood'){
    const masked=o.sigil||o.eye;
    m.box(0,.131,.109,.173,.155,.016,masked?0x231e21:o.skin,.91);
    m.em=o.eye?1:0;
    for(const s of [-1,1])m.box(s*.043,.152,.122,.025,.012,.01,o.eye||(masked?trim:0x33262b));
    m.em=0;
    if(masked)m.box(0,.059,.127,.164,.081,.04,o.hood,1.13);
    else m.box(0,.074,.119,.052,.009,.009,0x733f39)
  }
}

// Ogni pannello ha un bordo leggermente sovrapposto alla piega seguente.
// Le due facce hanno tinte diverse così la fodera rimane visibile in corsa.
function capeModel(m,o,w){
  const base=rgb(o.cape),trim=o.sigil?rgb(o.sigil):base.map(x=>x*1.55);
  const dark=base.map(x=>x*.58);
  for(const [bone,len,top,bottom] of [[13,.46,.196,.231],[14,.25,.231,.254],[17,.27,.254,.286]]){
    m.b=bone;
    const point=(i,t)=>{
      const x=(i-4)*.25,fold=abs(x)*.016+(i%2?.014:-.004);
      const cut=bone==17?t*t*(.065*abs(x)+(i%2?.014:0)):0;
      return [x*w*lerp(top,bottom,t),.022-(len+.039)*t+cut,fold]
    };
    for(let i=0;i<8;i++){
      const c=base.map(v=>v*(i%2?.91:1.13));
      const strip=(a,b,color)=>{
        const A=point(i,a),B=point(i+1,a),C=point(i+1,b),D=point(i,b);
        m.quad(A,B,C,D,color);m.quad(D,C,B,A,dark)
      };
      if(bone==17){strip(0,.76,c);strip(.76,.83,trim);strip(.83,1,c)}
      else strip(0,1,c);
      if(i==0||i==7){
        const edge=i==0?0:8;
        m.limb(point(edge,0),point(edge,1),.006,.006,4,trim)
      }
    }
  }
  m.b=13;
  for(const s of [-1,1]){
    m.limb([s*.22,.009,.02],[s*.19,-.107,-.01],.053,.019,5,base);
    m.blob(s*.167,-.036,-.02,.024,trim,.84,.04)
  }
}

function beastDetails(m,o,k){
  m.b=0;
  if(o.elk){
    m.box(0,.188,-.04,.39,.066,.46,0x283450,.86);
    m.box(0,.229,-.06,.31,.053,.35,0x63442e,.86);
    for(const s of [-1,1]){
      m.box(s*.193,.057,-.112,.053,.31,.36,0x374766);
      m.box(s*.219,-.076,-.112,.014,.025,.36,0xd4a45a);
      m.box(s*.215,.10,-.203,.107,.18,.231,0x62412d);
      m.box(s*.271,.128,-.203,.017,.09,.23,0x835a3b);
      m.box(s*.283,.104,-.203,.015,.037,.04,0xd4a45a);
      m.b=2;
      m.limb([s*.061,.031,.083],[s*.043,-.021,.248],.014,.011,4,0x614530);
      m.blob(s*.069,.026,.097,.022,0xd4a45a,1,.04);m.b=0
    }
  }else if(o.mane){
    for(const s of [-1,1])for(let i=0;i<5;i++){
      const a=i*.59;
      m.limb([s*.15*sin(a)*k,.145*cos(a),.44],[s*.276*sin(a)*k,.29*cos(a)-.04,.19],.106,.008,5,i%2?o.c:o.d)
    }
  }
}

// Tre cerniere con inerzia, smorzamento e resistenza dell'aria. La simulazione
// vive sul modello locale, anche per le pose ricevute dalla rete.
function capeBones(e,dt){
  if(!MESH[e.mesh]?.cape)return;
  const b=e.B,yaw=e.yaw,swim=e.swim||e.mesh.endsWith('swimmer');
  const weather=window.WEATHER,indoors=depthAt(e.x)||swim;
  const wx=indoors?0:(weather?.windX??(.65+3.4*(weather?.storm||0)));
  const wz=indoors?0:(weather?.windZ??(.25+1.4*(weather?.storm||0)));
  const speed=min(14,e.spd||0),drag=clamp((speed-wx*sin(yaw)-wz*cos(yaw))*.088,0,1);
  const a=e.cloth??={pitch:[.18,.21,.23],v:[0,0,0],side:0,turn:0,yaw};
  const turn=dt>.001?clamp(angDiff(a.yaw,yaw)/dt,-6,6):0;
  a.yaw=yaw;
  const side=clamp(.035*(wx*cos(yaw)-wz*sin(yaw))-.057*turn,-.34,.34);
  const torso=e.pose[HI.trx],fall=clamp(-(e.vy||0)*.043,-.2,.6);
  const rest=swim?.34:e.mount?.72:e.clip===CL.sit?.63:.16;
  const flow=clamp(rest+.78*drag+fall,.12,1.32);
  // Sottopassi anche per i compagni aggiornati a bassa frequenza.
  const steps=max(1,Math.ceil(min(dt,.12)*90)),h=min(dt,.12)/steps;
  for(let n=0;n<steps;n++){
    a.turn+=((side-a.side)*95-a.turn*14)*h;
    a.side+=a.turn*h;
    for(let i=0;i<3;i++){
      const flutter=(.022+drag*.088)*sin(e.time*(swim?3:7)-i*.95+e.x*.12);
      const target=(i?lerp(a.pitch[i-1],flow,.27):flow)+flutter;
      const k=195-i*43;
      a.v[i]+=((target-a.pitch[i])*k-a.v[i]*(21-3*i))*h;
      a.pitch[i]=clamp(a.pitch[i]+a.v[i]*h,.06,1.48)
    }
  }
  aff(b,156,b,12,0,.5,-.172,a.pitch[0]-clamp(torso,-.65,.85)*.85,0,a.side*.55,1);
  aff(b,168,b,156,0,-.46,0,a.pitch[1]-a.pitch[0],0,a.side*.34,1);
  aff(b,204,b,168,0,-.25,0,a.pitch[2]-a.pitch[1],0,a.side*.24,1)
}

// Sistema ortonormale con l'asse Y lungo l'osso e Z verso il muso.
function jointBasis(b,i,x,y,z,ux,uy,uz,yaw,s){
  const inv=1/(hyp(ux,uy,uz)||1);
  ux*=inv;uy*=inv;uz*=inv;
  const dx=sin(yaw),dz=cos(yaw);
  let rx=uy*dz,ry=uz*dx-ux*dz,rz=-uy*dx;
  const norm=hyp(rx,ry,rz);
  if(norm<.0001)return;
  rx/=norm;ry/=norm;rz/=norm;
  b[i]=rx*s;b[i+1]=ux*s;b[i+2]=(ry*uz-rz*uy)*s;b[i+3]=x;
  b[i+4]=ry*s;b[i+5]=uy*s;b[i+6]=(rz*ux-rx*uz)*s;b[i+7]=y;
  b[i+8]=rz*s;b[i+9]=uz*s;b[i+10]=(rx*uy-ry*ux)*s;b[i+11]=z
}

// Cinematica inversa a due segmenti. Conserva la falcata in aria e risolve
// l'appoggio nel piano della gamba senza alterare la posizione di gioco.
function fitFeet(e,dt){
  const b=e.B,s=e.T.scale,quad=e.T.q;
  if(!quad){
    aff(b,180,b,96,0,-.4,0,0,0,0,1);
    aff(b,192,b,120,0,-.4,0,0,0,0,1)
  }
  if(e.mount||e.swim||e.mesh?.endsWith('swimmer')||e.T.hov||e.sitting||
     e.lift>0||e.state=='roll'||e.state=='sit'||e.state=='dead'||e.state=='down'||
     abs(e.y-hAt(e.x,e.z))>.105*s||hyp(e.x-PL.x,e.z-PL.z)>36)return;
  const legs=quad?4:2,A=(quad?.36:.43)*s,B=(quad?.345:.40)*s;
  const feet=e.support??=new Float32Array(legs*4);
  const yaw=e.yaw+e.pose[HI.hry]+(e.sp||0);
  let drop=quad?0:-.054*s*(1-sstep(0,2,e.spd||0));
  for(let n=0;n<legs;n++){
    const i=(quad?36:84)+n*24,j=i+12,k=n*4;
    const x=b[j+3]-b[j+1]*B/s,y=b[j+7]-b[j+5]*B/s,z=b[j+11]-b[j+9]*B/s;
    const f=1-sstep(.075,.29,(y-e.y)/s);
    const ground=hAt(x,z)+(quad?.033:.085)*s;
    const ty=lerp(y,clamp(ground,y-.22*s,y+.26*s),f);
    feet[k]=x;feet[k+1]=ty;feet[k+2]=z;feet[k+3]=f;
    const reach=hyp(x-b[i+3],z-b[i+11]);
    const dy=Math.sqrt(max(0,(A+B)**2-reach**2));
    drop=max(drop,min(.12*s,b[i+7]-ty-dy+.007*s)*f)
  }
  e.hipDrop=lerp(e.hipDrop||0,drop,1-Math.exp(-22*dt));
  for(let i=7;i<b.length;i+=12)b[i]-=e.hipDrop;
  for(let n=0;n<legs;n++){
    const i=(quad?36:84)+n*24,j=i+12,k=n*4,f=feet[k+3];
    if(f<.01)continue;
    const x=b[i+3],y=b[i+7],z=b[i+11],tx=feet[k],ty=feet[k+1],tz=feet[k+2];
    const len=hyp(tx-x,ty-y,tz-z)||.001,reach=clamp(len,abs(A-B)+.001,A+B-.0001);
    const dx=(tx-x)/len,dy=(ty-y)/len,dz=(tz-z)/len;
    const along=(A*A-B*B+reach*reach)/(2*reach);
    const bend=Math.sqrt(max(0,A*A-along*along))*(quad&&n<2?-1:1);
    const dot=dx*sin(yaw)+dz*cos(yaw),u=bend/Math.sqrt(max(.001,1-dot*dot));
    const kx=x+dx*along+(sin(yaw)-dx*dot)*u,ky=y+dy*along-dy*dot*u,kz=z+dz*along+(cos(yaw)-dz*dot)*u;
    jointBasis(b,i,x,y,z,x-kx,y-ky,z-kz,yaw,s);
    jointBasis(b,j,kx,ky,kz,kx-tx,ky-ty,kz-tz,yaw,s);
    if(!quad){
      const r=.084*s,ax=x+dx*reach,az=z+dz*reach;
      const nx=clamp((hAt(ax-r,az)-hAt(ax+r,az))/(2*r),-.78,.78);
      const nz=clamp((hAt(ax,az-r)-hAt(ax,az+r))/(2*r),-.78,.78);
      const a=180+n*12;
      jointBasis(b,a,ax,y+dy*reach,az,lerp(b[a+1]/s,nx,f),lerp(b[a+5]/s,1,f),lerp(b[a+9]/s,nz,f),yaw,s)
    }
  }
}
