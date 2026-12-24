/* Borghi e tracce del passaggio dei viandanti. Geometria statica nei chunk del mondo. */
function buildHamlets(){
  const rand=RNG(73511),wood=0x563829,bark=0x352622,oak=0x90613a,iron=0x393638,stone=0x82766a;
  const villages=[
    {n:'Borgo del Mulino',x:75,z:139,homes:[]},
    {n:'Riva delle Reti',x:-84,z:143,homes:[]}
  ];
  // Origine e rotazione locali comuni alla mesh, alle collisioni e alla pianta sulla carta.
  function site(x,z,yaw=0){
    const m=M(x,z,yaw),y=hAt(x,z);
    function pos(u,v){return [x+u*cos(yaw)+v*sin(yaw),z-u*sin(yaw)+v*cos(yaw)]}
    function block(u,v,w,d,h,angle=0){
      const [a,b]=pos(u,v);
      return cBox(a,b,w/2,d/2,-yaw-angle,h+y-hAt(a,b))
    }
    function wall(u,v,w,h,angle=0){
      block(u,v,w,.38,h,angle);
      const a=w/2*cos(angle),b=w/2*sin(angle);
      const [x0,z0]=pos(u-a,v+b),[x1,z1]=pos(u+a,v-b);
      mapWalls.push({x0,z0,x1,z1,th:.4})
    }
    function lamp(u,h,v){
      m.box(u,h+.45,v,.036,.65,.036,iron);
      m.box(u,h+.22,v,.41,.13,.41,iron,.45);
      m.box(u,h-.2,v,.37,.09,.37,iron);
      m.em=1;m.box(u,h,v,.26,.34,.26,0xffbb58);m.em=0;
      for(const a of [-.14,.14])for(const b of [-.14,.14])m.box(u+a,h,v+b,.034,.38,.034,iron);
      const [X,Z]=pos(u,v);
      LIGHTS.push({x:X,y:y+h,z:Z,r:6,c:[1.15,.56,.19],sub:1})
    }
    // L'inquadratura si ferma sotto la copertura anche guardando verso il basso.
    function roof(w,d,h){
      const c=block(0,0,w,d,h+1.6);
      c.ceiling=y+h
    }
    return {m,pos,block,wall,lamp,roof}
  }
  function beam(m,a,b,r=.1,c=wood){m.limb(a,b,r,r,5,c)}
  function barrel(m,u,h,v){
    for(const i of [0,1])m.cyl(u,h+i*.48,v,i?.44:.35,i?.35:.44,.48,10,oak);
    for(const a of [.12,.45,.79]){const r=.46-abs(a-.45)*.18;m.cyl(u,h+a,v,r,r,.06,10,iron,false)}
    m.cyl(u,h+.96,v,.29,.29,.018,8,wood)
  }
  function crate(m,x,y,z,s=1){
    m.push(x,y,z,0,0,0,s);
    m.box(0,.41,0,.96,.8,.86,wood);
    for(const v of [-.44,.44]){
      for(const h of [.09,.73])m.box(0,h,v,1.04,.12,.08,oak);
      for(const u of [-.45,.45])m.box(u,.4,v,.13,.82,.08,oak);
      beam(m,[-.42,.09,v],[.42,.73,v],.085,oak)
    }
    m.pop()
  }
  function crock(m,x,y,z,c){
    m.cyl(x,y,z,.12,.205,.28,7,c);m.cyl(x,y+.28,z,.205,.104,.11,7,c);
    m.cyl(x,y+.39,z,.1,.132,.075,7,c);m.cyl(x,y+.465,z,.095,.095,.004,7,bark)
  }
  // Lesene e davanzali circondano vere aperture. La falda sfondata lascia a vista le capriate.
  function cottage(village,x,z,yaw,lake,ruin){
    const {m,wall,lamp,block,roof}=site(x,z,yaw),w=3.45,d=3.1,H=3.65,peak=lake?5.25:5.95;
    const paint=lake?0x597878:0x9b4931,plaster=lake?0x9a9580:0xc2a576;
    village.homes.push({x,z,yaw,d});
    for(const side of [-1,1]){
      const v=side*d;
      // Due case hanno anche l'uscita sul retro.
      if(side>0||ruin){
        for(const a of [-1,1]){
          const u=a*(w+1.32)/2,l=w-1.32;
          wall(u,v,l,H);
          m.box(u,.01,v,l,2.38,.42,stone);
          m.box(u,2.37,v,l,2.35,.31,plaster);
          m.box(a*1.35,1.52,v,.23,3.98,.49,bark);
          beam(m,[a*1.39,2.35,v+side*.19],[a*2.08,3.08,v+side*.19],.13);
          for(let j=0;j<3;j++)m.box(u,.18+j*.36,v+side*.2,l*(.76+rand()*.21),.31,.11,j==1?0x93806a:0x756659)
        }
        m.box(0,3.31,v,2.85,.56,.42,bark);
        m.box(0,3.36,v+side*.22,2.36,.28,.05,paint)
      }else{
        wall(0,v,2*w,H);m.box(0,1.21,v,2*w,4.7,.35,plaster);
        for(const u of [-1.6,1.6])m.box(u,1.66,v,.2,3.9,.45,bark)
      }
      m.box(0,H,v,2*w+.42,.25,.49,wood);
      m.box(0,H+(peak-H)/2,v,.18,peak-H,.18,wood);
      for(const a of [-1,1]){
        const u=a*w;
        m.box(u,1.21,v,.37,4.92,.47,bark);
        beam(m,[u,H,v],[0,peak,v],.16,bark);
        beam(m,[u*.62,H,v],[0,peak-.4,v],.1);
        m.box(u,1.19,side*1.98,.34,4.8,2.31,plaster)
      }
      const u=side*w;
      wall(u,0,2*d,H,PI/2);
      m.box(u,.21,0,.43,2.3,d*2,stone);
      m.box(u,3.19,0,.38,.82,d*2,plaster);
      for(const h of [1.32,2.78,3.63])m.box(u,h,0,.55,.18,2*d+.38,wood);
      for(const b of [-1,1]){
        m.box(u,2.1,b*.91,.52,1.55,.18,bark);
        m.push(u+.24*side,2.03,b*1.34,.08*b,0,0);
        m.box(0,0,0,.11,1.33,.72,paint);
        for(const h of [-.47,.47])m.box(0,h,0,.14,.08,.72,iron);
        m.pop()
      }
      const len=hyp(w,peak-H),angle=Math.atan2(peak-H,w);
      for(let j=0;j<=5;j++){
        const b=(j/5-.5)*d*2;
        if(!ruin||j!=2)beam(m,[u*1.13,H-.25,b],[0,peak,b],.115,bark);
        if(side==(ruin?-1:1)&&j>=1&&j<=3)continue;
        m.push(0,peak,b,0,0,-side*angle);
        const steps=ruin?2+Math.floor(rand()*5):5+(rand()>.45?1:0);
        for(let i=0;i<steps;i++){
          const a=len*1.15/6;
          m.box(side*(i+.54)*a,.07,.02,a+.04,.14,1.24,rand()<.25?(lake?0x436065:0x783c30):paint)
        }
        m.pop()
      }
    }
    roof(2*w,2*d,H-.31);
    m.box(0,peak,0,.32,.28,d*2+1.1,bark);
    if(!lake){
      m.box(-w+.62,2.84,-1.9,.95,6.51,.94,stone,.83);
      m.box(-w+.62,6.11,-1.9,1.02,.27,1.02,0x594a41);
      block(-w+.62,-1.9,.95,.94,6.25)
    }
    // Intonaco saltato, rampicanti e assi inchiodate sulle finestre esposte.
    for(const a of [-1,1]){
      const u=a*w;
      for(let j=0;j<6;j++){
        const s=(j%3-1)*.43;
        m.box(u+a*.18,1.45+.19*(j/3|0),2.1+s+rand()*.16,.07,.155,.39,j%3?stone:0x715743)
      }
      if(ruin&&a<0){
        for(const slope of [-.35,.49]){
          m.push(u-.34,1.96,0,slope);
          m.box(0,0,0,.085,.19,2.48,wood);
          m.pop()
        }
      }
    }
    const corner=ruin?-1:1;
    for(let i=0;i<5;i++){
      const u=corner*(w-.29*i),len=1+rand()*2.2;
      for(let j=0;j<len;j+=.31){
        m.blob(u+.12*sin(j*6),H-j,d+.23,.16+.15*rand(),j>1.3?0x67703b:0x475332,1.24);
        if(i<2)m.blob(corner*(w+.19),H-j,d-.42*i,.245,0x505b36,1.2)
      }
    }
    if(ruin){
      // Insegna scolorita, appesa per un'estremità.
      m.push(-.26,3.19,d+.31,0,0,-.17);
      m.box(0,0,0,1.95,.36,.1,wood);
      for(let j=-1;j<=1;j++)m.box(j*.44,0,.06,.22,.21,.03,0xc3a475,.25,1);
      m.pop()
    }
    m.box(1.9,3.38,d+.4,.12,.14,1,wood);lamp(1.9,2.65,d+.78);
    // Tavolo da lavoro e scorte lungo le pareti, fuori dall'asse della porta.
    const u=2.57;
    m.box(u,.92,-.9,1.05,.14,2.58,oak);
    for(const a of [-.37,.37])for(const b of [-1,1])m.box(u+a,.23,b-.9,.14,1.33,.14,wood);
    block(u,-.9,1.05,2.58,1);
    crock(m,u,1,-1.6,paint);crock(m,u+.14,1,-.38,0xad6d46);
    m.cyl(u-.16,1,-1,.19,.25,.07,8,0xccb187);
    barrel(m,-2.62,0,1.69);crate(m,-2.58,0,.58);
    if(!ruin){
      for(const h of [1.32,2.12]){
        m.box(0,h,-d+.44,3.15,.12,.52,wood);
        for(const a of [-1,1])beam(m,[a*1.16,h-.45,-d+.18],[a*1.16,h,-d+.65],.055,bark);
        for(let i=0;i<3;i++)crock(m,-1+i*.54+rand()*.52,h+.06,-d+.46,i%2?paint:0x935835)
      }
    }
    block(-2.61,1.12,1,2.1,.94);occ(x,z,5.3,.77)
  }
  function mill(village,x,z){
    const {m,wall,lamp,block,roof}=site(x,z),d=3.25,w=2*d*Math.tan(PI/8);
    village.homes.push({x,z,yaw:0,d});
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      m.push(0,0,0,0,a);
      if(i%4){
        wall(d*sin(a),d*cos(a),w,4.1,a);
        m.box(0,1.72,d,w+.14,4.76,.49,0x948574);
        for(let k=0;k<5;k++)m.box((rand()-.5)*1.13,.37+k*.68,d+.24,1.26,.46,.12,stone)
      }else m.box(0,3.64,d,w+.1,.93,.55,wood);
      m.box(0,4.13,d,w+.3,.34,.75,bark);
      m.box(0,6.68,d-.17,w+.09,5,.43,0xc0a37c,.94,1);
      m.box(w*.49,6.66,d-.11,.24,5.2,.53,wood);
      m.box(0,9.17,d-.12,w+.3,.39,.73,wood);
      m.box(0,6.56,d+.07,.66,1.53,.1,bark);
      m.box(0,5.77,d+.14,1,.15,.46,stone);
      m.box(0,6.55,d+.14,.064,1.56,.08,oak);
      m.pop()
    }
    roof(4.95,6.6,3.16);
    m.cyl(0,9.33,0,4,.46,3.34,8,0x75392e);
    m.cyl(0,12.6,0,.52,.06,1.32,8,iron);
    for(let i=0;i<8;i++)beam(m,[0,12.98,0],[4*cos(i*PI/4),9.32,4*sin(i*PI/4)],.09);
    beam(m,[0,8.76,2.7],[0,8.76,4.85],.42,bark);
    // Pale spezzate. La tela rimasta è fissata solo lungo le stecche.
    for(let j=0;j<4;j++){
      const n=[6,4,6,2][j];
      m.push(0,8.76,4.26,0,0,.57+j*PI/2);
      m.box(0,(n+1)*.46,0,.21,(n+1)*.92,.23,wood);
      for(let k=0;k<=n;k++){
        const h=1+k*.89;
        m.box(.64,h,0,1.76,.093,.13,oak);
        if(k==n)break;
        m.box(1.39,h+.45,0,.07,.92,.11,wood);
        if(k==n-1&&j!=0)continue;
        m.wd=.09;m.box(.74,h+.45,.025,1.26,.86,.05,0xd7bd8a);m.wd=0
      }
      m.pop()
    }
    m.cyl(-1.91,.02,0,.91,.91,.55,12,stone);m.cyl(-1.91,.57,0,.22,.21,.03,8,bark);
    block(-1.91,0,1.7,1.7,.57);
    for(let i=0;i<3;i++){m.blob(2.23,.52,i-.9,.46,0xb99865,1.36);m.cyl(2.23,1.04,i-.9,.1,.19,.21,6,0xc5ac78)}
    block(2.23,.1,.85,2.82,1.1);lamp(0,2.76,d+.05);occ(x,z,5.3,.85)
  }
  function dryingRack(x,z,yaw){
    const {m,block}=site(x,z,yaw);
    for(const a of [-2,2])m.cyl(a,-.75,0,.14,.085,3.54,6,wood);
    beam(m,[-2.25,2.52,0],[2.25,2.52,0]);
    for(let i=0;i<11;i++){
      const u=i*.36-1.8,b=.53+u*u*.14;
      beam(m,[u,2.54,0],[u,b,0],.021,0xb59869);
      if(i<10)for(let k=0;k<4;k++){
        const v=u+.36;
        beam(m,[u,lerp(2.42,b,k/3),0],[v,lerp(2.42,.53+v*v*.14,k/3),0],.017,0x927c59)
      }
      if(i%3==1){
        m.cyl(u,1.56,.09,.04,.16,.51,6,0x90a49c);
        m.cyl(u,2.07,.09,.16,.026,.26,6,0x637b77);
        m.box(u,2.37,.09,.045,.16,.06,0x789188,6,1)
      }
    }
    block(0,0,4,.2,2.55);occ(x,z,2.5,.4)
  }
  function boat(x,z,yaw){
    const {m,block}=site(x,z,yaw);
    // Scafo capovolto sulla riva.
    m.push(0,.14,0,0,0,-.17);
    for(let i=-5;i<=5;i++){
      const r=1-i*i*.032;
      m.box(i*.46,.02,0,.46,1.26,1.93*r,i%3?0x476665:0x365353,1,.43);
      m.box(i*.46,.64,0,.46,.21,.85*r,oak,1,.3)
    }
    m.box(0,.75,0,5.34,.14,.15,bark);m.pop();block(0,0,4.52,1.51,.85);occ(x,z,3,.65)
  }
  function well(x,z){
    const {m}=site(x,z);
    m.cyl(0,-.34,0,.96,.96,.83,10,0x262023);
    for(let j=0;j<3;j++)for(let i=0;i<10;i++){
      m.push(0,.16+j*.32,0,0,(i+j*.5)*TAU/10);
      m.box(0,0,1,.606,.31,.36,rand()>.5?stone:0x6a6158);m.pop()
    }
    for(const a of [-1,1])m.box(a,1.32,0,.16,2.87,.2,wood);
    beam(m,[-1.28,2.35,0],[1.28,2.35,0],.13,oak);
    beam(m,[.3,2.36,0],[.3,.65,0],.029,0xb5a176);
    cCirc(x,z,1.1,2.7);occ(x,z,2.35,.76)
  }
  function wheel(m,x,y,z,broken){
    m.push(x,y,z,0,PI/2);
    for(let i=0;i<(broken?7:10);i++){
      m.push(0,0,0,0,0,i*TAU/10);
      m.box(0,.78,0,.52,.11,.14,wood);
      m.box(0,.844,0,.54,.04,.15,iron);
      m.box(0,.39,0,.06,.74,.075,oak);
      m.pop()
    }
    beam(m,[0,0,-.17],[0,0,.17],.16,bark);m.pop()
  }
  function cart(x,z,yaw){
    const {m,block}=site(x,z,yaw);
    m.push(0,.69,0,-.19,0,-.2);
    beam(m,[-1.36,0,0],[1.32,0,0],.13,bark);
    for(const a of [-1,1]){
      wheel(m,a*1.14,0,0,a>0);
      m.box(a*.56,-.01,-1.34,.14,.16,a>0?4.8:3.64,wood);
      for(const b of [-1,1])m.box(a*.86,.63,b*1.13,.14,1.26,.14,bark);
      for(let j=0;j<3;j++){
        m.box(a*.87,.4+j*.27,0,.1,.23,a>0&&j?1.12:2.5,oak);
        m.box(0,.4+j*.27,1.21,1.77,.23,.09,wood)
      }
    }
    for(let i=-2;i<=2;i++)m.box(i*.35,.15,0,.33,.15,2.55,wood);
    crate(m,-.25,.25,.49,.9);m.pop();
    m.push(1.95,.09,-.34,.47,.45,-1.09);barrel(m,0,0,0);m.pop();
    block(0,0,2.47,2.46,1.62);occ(x,z,3,.57)
  }
  function bones(x,z,yaw){
    const {m,pos}=site(x,z,yaw),bone=0xd2c29f;
    const ground=(u,v)=>hAt(...pos(u,v))-hAt(x,z);
    m.push(0,.13,0,Math.atan((ground(0,-1)-ground(0,1))/2),0,Math.atan(ground(.5,0)-ground(-.5,0)));
    m.blob(0,.11,-.87,.18,bone,1.06,.07);m.box(0,.09,-.709,.22,.21,.16,bone);
    m.box(0,0,-.29,.087,.089,.96,bone);
    for(const a of [-1,1]){
      m.box(a*.073,.254,-.817,.077,.034,.084,bark);
      m.blob(a*.114,0,.109,.123,bone,.63);
      for(let i=0;i<5;i++){
        const v=-.56+i*.095,u=a*(.186-i*.011);
        beam(m,[0,0,v],[u,.097,v],.026,bone);beam(m,[u,.097,v],[a*.044,.21,v+.038],.024,bone)
      }
      beam(m,[a*.14,0,.12],[a*.21,0,.56],.06,bone);
      for(const b of [0,.063])beam(m,[a*(.2+b),0,.56],[a*(.43+b),0,1.07],.034,bone);
      beam(m,[a*.09,.02,-.58],[a*.45,0,-.28],.046,bone);
      beam(m,[a*.45,0,-.28],[a*.64,0,a>0?-.63:.037],.035,bone)
    }
    m.push(.69,.045,.48,0,.26,.12);
    m.cyl(0,0,0,.367,.39,.085,9,iron);m.cyl(0,.085,0,.339,.339,.021,9,0x7d4230);
    m.blob(0,.13,0,.122,iron,.55);m.pop();m.pop();occ(x,z,1.62,.65)
  }
  function camp(){
    // Il braciere e le tende dell'accampamento sono già collocati in 2_world.
    const m=M(-46,122);
    for(let i=0;i<3;i++)beam(m,[cos(i*TAU/3),0,sin(i*TAU/3)],[0,2.21,0],.058,bark);
    beam(m,[0,2.2,0],[0,1.48,0],.025,iron);
    m.cyl(0,1.09,0,.25,.41,.37,9,iron);m.cyl(0,1.46,0,.343,.343,.02,9,bark);
    const supplies=site(-55.8,130,.42);
    crate(supplies.m,0,0,0);crate(supplies.m,.08,.82,0,.8);barrel(supplies.m,1.1,0,0);
    supplies.block(.5,0,2.02,.92,1.4);
    const rack=site(-47,113,-.23);
    for(const a of [-1,1])rack.m.box(a, .55,0,.15,2.2,.15,bark);
    rack.m.box(0,1.4,0,2.62,.14,.13,oak);
    for(let i=-2;i<=2;i++){
      const u=i*.38,h=2.2+rand()*.65;
      beam(rack.m,[u,-.26,.4],[u,h,-.1],.047,wood);
      rack.m.cyl(u,h,-.1,.105,0,.45,4,0x989088)
    }
    rack.block(0,.08,2.18,.32,1.6);
    cart(-39,113,-.84);bones(-46,133,-1.2);
    // Un riparo improvvisato sul cammino per la Rocca.
    const lean=site(-8,-43,PI/2);
    for(const a of [-1,1]){
      beam(lean.m,[2*a,-1.4,1.1],[2*a,2.43,1.1]);
      beam(lean.m,[2*a,2.37,1.1],[2*a,-.42,-1.68]);
      lean.block(a*2,1.1,.18,.18,2.4)
    }
    beam(lean.m,[-2.32,2.33,1.1],[2.32,2.33,1.1]);
    lean.m.push(0,1,-.28,-.79);
    for(let i=-2;i<=2;i++)lean.m.box(i*.8,0,0,.81,.065,4,i%2?0x814231:0x914b38);
    lean.m.pop();lean.lamp(1.65,1.64,1.1);
    lean.block(0,-1.16,4,1.14,1.6);
    crate(lean.m,-1.28,-.12,.19);
    lean.block(-1.28,.19,.98,.85,.7);
    occ(-8,-43,3.62,.68);bones(-5.3,-43,.32)
  }
  const [plain,lake]=villages;
  cottage(plain,65,138,PI/2,false,false);cottage(plain,85,138,-PI/2,false,true);
  mill(plain,74,130);well(71,142);cart(61,142,-1.21);bones(63,143,1.36);
  cottage(lake,-91,141,PI/2,true,true);cottage(lake,-74,140,-PI/2,true,false);
  cottage(lake,-83,132,0,true,true);
  dryingRack(-90,148,.24);dryingRack(-78,135,-.64);
  boat(-97,136,.41);boat(-99,140,-.36);bones(-87,137,.7);
  camp();cart(18,143,1.3);bones(19,144.8,1.64);
  // Terra battuta sotto i tetti e sulle soglie, senza modificare la quota del suolo.
  for(const village of villages)for(const {x,z,yaw,d} of village.homes){
    const ci=Math.round((x-WORLD_MIN)/CELL),cj=Math.round((z-WORLD_MIN)/CELL);
    for(let i=ci-3;i<=ci+3;i++)for(let j=cj-3;j<=cj+3;j++){
      const dx=i*CELL+WORLD_MIN-x,dz=j*CELL+WORLD_MIN-z;
      const u=abs(dx*cos(yaw)-dz*sin(yaw)),v=dx*sin(yaw)+dz*cos(yaw);
      const k=j*GN+i;
      if(u<=3.5&&abs(v)<=d||u<1.6&&v>d&&v<d+2.5)RDG[k]=max(RDG[k],.82)
    }
  }
  return villages
}
