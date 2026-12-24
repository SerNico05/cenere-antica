/* I tre destini della brace. Gli oggetti di scena appartengono solo alla ripresa. */
function endingFilm(id){
  if(id=='winter')return winterFilm();
  if(id=='usurp')return {title:'L’Eredità della Cenere',sub:'Finale I',shots:[
    {duration:3.1,from:[-.56,.24,1.96,0,.19,.84,36],to:[.37,.78,2.52,0,.69,.65,40],
     pose:'sit',start:1,end:.55,caption:'È ancora calda.'},
    {duration:3.5,from:[1.32,1.12,2.43,0,1.26,.42,38],to:[-.45,1.76,1.68,0,1.76,0,35],
     pose:'sit',start:.55,end:0,caption:'Per un istante ricordi il tuo nome.'},
    {duration:3.7,set:'seat',from:[-.83,3.54,2.64,0,3.9,0,39],to:[1.1,2.4,8.4,0,3.4,0,42],
     pose:'sit',start:.64,end:1,caption:'Poi l’Albero lo reclama.'},
    {duration:4.4,set:'grave',hour:18.9,from:[-1.6,.37,2.3,0,.24,0,43],to:[-6,2.2,5.7,1,1,-1.7,51],
     caption:'A sud, la terra si muove di nuovo.'}
  ]};
  const bowed={pose:'sit',start:1,end:1};
  return {title:'Il Giuramento Spezzato',sub:'Finale III',shots:[
    {duration:3.2,from:[-2.75,1.62,4.4,-.54,1.3,.5,42],to:[-2.31,.88,3.66,-.52,1.28,.5,44],
     roles:{hero:{pose:'sit',start:0,end:1,yaw:2.33},king:bowed},caption:'«Aldren. Ricordi come si chiamava?»'},
    {duration:2.9,from:[-.65,1.36,2.97,0,1.88,.22,39],to:[.27,1.91,3.1,0,1.86,.31,39],
     roles:{hero:{...bowed,yaw:2.33},king:{pose:'sit',start:1,end:.54}},caption:'«Lira.»'},
    {duration:3.5,from:[2.1,1.15,3.6,-.18,1.21,.37,44],to:[3.5,2.28,5.8,-.53,1.27,.42,43],
     roles:{hero:{...bowed,yaw:2.33},king:{...bowed,dissolve:[.06,.87]}},caption:'«Ti avevo promesso di tornare.»'},
    {duration:3.2,set:'chapel',hour:6.7,from:[-.55,.42,1.05,0,.18,0,33],to:[1.3,.88,2.3,-.17,.23,0,39],
     caption:'Nera ha lasciato il mantello.'},
    {duration:4.5,set:'road',hour:7.3,from:[.7,1.64,2.3,0,1.33,-1,50],to:[4.9,4.8,9.3,0,1,-4,52],
     yaw:PI,move:[0,0,0,-4.7]}
  ]}
}

function endingStage(id,set){
  // Le armi del salvataggio rimangono in inventario durante la regia.
  MESH.unarmed??=human({...PLR,wp:'none',shield:0});
  const hero=['hero',0,0,'unarmed'];
  if(set=='chapel')return {x:NPC.x,z:NPC.z,yaw:0,roles:id=='winter'?[['keeper',0,0]]:[['mantle',0,0]]};
  if(set=='road')return {x:1.75,z:179,yaw:0,roles:[hero]};
  if(set=='grave')return {x:-8,z:173,yaw:0,roles:[]};
  const stage={x:BOSS.king.x,z:BOSS.king.z,yaw:0};
  if(id=='winter')return {...stage,roles:[hero,['fallenSword',-.46,.36]]};
  if(id=='oath')return {...stage,roles:[['hero',-1.28,1.28,'unarmed'],['king',0,0]]};
  if(set=='seat')stage.z=-203.34;
  return {...stage,roles:[['hero',0,0,'p_king'],['diadem',0,0]]}
}

function endingMesh(type){
  const m=new MB(1200,true);
  if(type=='diadem'){
    for(let i=0;i<12;i++){
      const a=i*TAU/12,b=a+TAU/12;
      const p=(t,h,r=.198)=>[r*sin(t),h,r*cos(t)];
      m.em=.36;
      m.limb(p(a,0),p(b,0),.035,.035,6,0xe39c42);
      m.limb(p(a,.04),p(a,i%2?.16:.26,.24),.036,.003,5,0xffcb62);
      m.em=1;m.blob(...p(a,.04,.22),.021,0xff4b10,1.6)
    }
  }else if(type=='mantle'){
    m.box(0,.07,0,.71,.094,.5,0x645648,.95,.94);
    for(let i=0;i<=12;i++){
      const x=(i-6)*.05,y=.154+.018*cos(i*1.5),z=.235+.024*sin(i*.88);
      m.limb([x,y,-.21],[x,y-.024,z],.05,.05,7,0x8a7a62);
      m.limb([x,y-.024,z],[x,.063,z+.076],.05,.036,7,0x776453);
      m.limb([x,.082,z+.105],[x+.046,.082,z+.105],.009,.009,4,0xc99b3f)
    }
    for(let i=0;i<32;i++)m.blob(.088*cos(i)*sin(i*.28),.21,.06*sin(i),.022,i%2?0x4e4644:0x80716b);
    m.cyl(.17,.182,.12,.064,.06,.032,8,0xc99b3f);
    m.blob(.17,.222,.12,.03,0x842e20,.64)
  }else weapon(m,'sword',{});
  return m.done()
}

function endingProp(f,e,u){
  const seat=f.shot.set=='seat';
  if(e.type=='hero'&&seat)e.lift=2.58;
  if(!['diadem','mantle','fallenSword'].includes(e.type))return false;
  MESH[e.mesh]??=endingMesh(e.type);
  let pitch=0,roll=0;
  if(e.type=='diadem'){
    const [x,y,z]=affPt(f.actors[0].B,24,0,.215,-.015);
    const k=seat?1:f.index===0?.34*sstep(.24,1,u):.34+.66*sstep(0,.9,u);
    e.x=x;e.y=lerp(hAt(x,z)+.058,y,k)+.48*sin(k*PI);
    e.z=z+.82*(1-sstep(.42,.91,k));e.yaw=(1-k)*PI;
    roll=(1-k)*sin(k*7)*.23
  }else if(e.type=='fallenSword'){
    const k=f.index?1:clamp((u-.25)/.24,0,1);
    const hand=affPt(f.actors[0].B,132,0,0,0);
    e.x=lerp(hand[0],e.x,k);e.z=lerp(hand[2],e.z,k);
    e.y=lerp(hand[1],e.y+.05,k*k);
    pitch=.48*(1-k);roll=PI/2;e.yaw=-.87
  }
  aff(e.B,0,AI,0,e.x,e.y,e.z,pitch,e.yaw,roll,1);
  return true
}

function endingEffects(f,u,dt){
  const {id,index,actors,shot}=f;
  f.cold=id=='usurp'?0:id=='winter'?index?1:sstep(.35,1,u):index<2?0:index===2?sstep(0,.8,u):1;
  f.light=null;
  if(id=='usurp'){
    const crown=actors[1],x=crown?.x??f.stage.x,z=crown?.z??f.stage.z;
    const y=crown?.y??hAt(x,z),fire=shot.set=='seat',heat=fire?1:.42;
    f.light=[-16,x,y+.23,z+.45,fire?7:3,[1,.38,.07],heat*(2+.3*sin(f.elapsed*9))];
    for(let j=rnd();j<dt*(fire?210:42);j++){
      const r=fire?.74:.24;
      emit(x+rnd(-r,r),y+(fire?rnd(-1.26,.18):.06),z+rnd(-r,r),rnd(-.28,.28),rnd(.5,2.3),0,rnd(.5,1.6),rnd(.04,.14),1,.4,.06)
    }
  }
  for(const e of actors)if(e.dis>0&&e.dis<1){
    const s=e.T.scale;
    for(let j=rnd();j<dt*240;j++)emit(e.x+rnd(-.3,.3)*s,e.y+rnd(.22,1.47)*s,e.z+rnd(-.25,.25)*s,
      rnd(.16,.76),rnd(.21,1.3),rnd(-.38,.38),rnd(.52,1.73),rnd(.043,.13),.79,.81,.94,.33)
  }
  if(id=='oath'&&index===1&&f.t>=1.32&&f.t-dt<1.32)burst(...filmPoint(0,1.54,.48),135,4,.86,.12,[1,.82,.49],3)
}

function endingLight(f){
  if(f.id!='winter')return;
  const k=f.cold;
  for(const key of ['sun','fog','top','glow','gnd','sky']){
    const c=E[key],v=(c[0]+c[1]+c[2])/3;
    for(let i=0;i<3;i++)c[i]=lerp(c[i],v*(.69+.31*i)+(key=='fog'?.12:0),k)
  }
  E.den=lerp(E.den,.04,k)
}

function drawEndingFx(f){
  const t=f.elapsed;
  if(f.id=='winter'){
    if(f.index===0)return;
    // Fiocchi distribuiti a profondità diverse attorno alla camera.
    for(let i=0;i<485;i++){
      const d=1.3+hs(i,1)*18,w=.008+hs(i,2)*.012;
      const a=hs(i,3)*18-9+.51*sin(t*1.6+i)+.21*sin(t*4+i);
      const x=CAM.x+CAM.dx*d+CAMR[0]*a,z=CAM.z+CAM.dz*d+CAMR[2]*a;
      const y=CAM.y+5-((hs(i,4)*10+t*(.85+hs(i,5)))%10);
      const k=(.38+.53*hs(i,6))*(1-sstep(9,20,d));
      for(const [u,v] of [[-1,0],[0,-1],[1,0],[1,0],[0,1],[-1,0]])dv(x+u*w*CAMR[0],y+v*w,z+u*w*CAMR[2],.81*k,.88*k,k,k)
    }
  }else if(f.id=='usurp'){
    if(f.shot.set!='seat'&&f.shot.set!='grave')return;
    const fire=f.shot.set=='seat',k=fire?sstep(0,2.4,f.t):.32+.17*sin(t*5);
    for(let i=0;i<36;i++){
      const a=i*TAU/36+t*.72,r=fire?.58:.41;
      const [x,y,z]=filmPoint(r*sin(a),fire?2.54:.05,r*cos(a));
      const h=k*(1.46+.47*sin(5*t+i*3)+.49*cos(i*11+t*4)),w=k*.23;
      for(const [u,v,g] of [[-1,0,.24],[1,0,.18],[0,.58,.38],[-.47,.26,.45],[.5,.23,.36],[.74,1,0]])
        dv(x+CAMR[0]*w*u,y+h*v,z+CAMR[2]*w*u,g*k,.38*g*k,.034*g*k,g*.38)
    }
  }else if(f.index<2){
    // Catene di Vark. Le due estremità si separano al nome di Lira.
    const recoil=f.index?sstep(1.32,2.48,f.t):0;
    for(const s of [-1,1])for(let i=0;i<32;i++){
      const p=i*.174+recoil*(2+i*.13),fade=(1-recoil)*sstep(32,19,i);
      const [x,y,z]=filmPoint(s*p,1.48-.24*sin(i*.27)+p*.24-recoil*(1+i*.11),.73-p*.22);
      const slope=.24-.37*cos(i*.27);
      const ring=(j,r)=>{
        const a=j*TAU/10,h=.077*r*sin(a),k=fade*(.51+.43*cos(a)+recoil);
        const dx=.132*r*cos(a);
        dv(x+s*dx,y+slope*dx+h*(i%2?.43:1),z-.22*dx+(i%2?h:0),k,.64*k,.31*k,fade)
      };
      for(let j=0;j<10;j++){
        ring(j,1);ring(j+1,1);ring(j,.69);
        ring(j,.69);ring(j+1,1);ring(j+1,.69)
      }
    }
  }
}
