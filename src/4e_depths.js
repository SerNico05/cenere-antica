/* Passaggi, scoperte e trappole dei sotterranei. */
function nearPassage(p){
  const d=depthAt(p.x);
  if(d){
    if(!WF(d.gateKey)){
      if(hyp(p.x-d.lever.x,p.z-d.lever.z)<2.6)return {k:'lever',d,t:'Aziona la leva della scorciatoia'};
      if(hyp(p.x-d.gate.x,p.z-d.gate.z)<3.3)return {k:'barred',d,t:'Esamina la grata'}
    }
    if(hyp(p.x-d.exit.x,p.z-d.exit.z)<3.2||
       WF(d.boss)&&hyp(p.x-d.arena.x,p.z-d.arena.z)<2.7)
      return {k:'passage',d,out:true,t:'Torna in superficie'}
  }else for(const d of DEPTHS){
    const {x,z,dir}=d.entry,r=(p.z-z)*dir;
    if(r>0&&r<4&&abs(p.x-x)<2)return {k:'passage',d,t:'Scendi · '+d.name}
  }
  return null
}
function passage(d,out){
  if(inFight()||PL.state!='move')return;
  dismount();
  const {x,z,dir}=d.entry,p=PL;
  p.x=out?x:d.exit.x;p.z=out?z+dir*4.6:d.exit.z-3.9;
  p.y=hAt(p.x,p.z);p.yaw=G.cy=out&&dir>0?0:PI;
  p.vel=p.vy=p.kx=p.kz=p.lvx=p.lvz=p.inA=0;
  p.inv=.9;p.tr=[];G.cp=.18;G.near=G.lock=null;
  CAM.ty=p.y+1.55;CAM.l=2;G.zone=-1;updEnv(0,1);
  snd('mount');burst(p.x,p.y+1,p.z,24,2,.8,.24,FXD.moon,0);
  if(!out)tip((S.fires[d.id]?'':'Accendi il falò. ')+(WF(d.gateKey)?'Scorciatoia aperta. ':'Cerca la leva per aprire la scorciatoia. ')+'Controlla le trappole sulla mappa.',5)
}
// Collisioni e modello leggono lo stesso stato, anche al cambio di host e in NG+.
for(const d of DEPTHS)Object.defineProperty(d.gateCol,'on',{get:()=>!WF(d.gateKey)});
function openedShortcut(d){
  if(NET.cl)NET.wf[d.gateKey]=1;
  else{
    S.f[d.gateKey]=1;save();send({t:'shortcut',id:d.id})
  }
  if(depthAt(PL.x)===d){
    snd('slam');tip('Scorciatoia aperta · '+d.fire,4);
    burst(d.lever.x+1,1,d.lever.z,22,2,.75,.22,FXD.spark)
  }
}
function pullLever(d,p=PL){
  if(WF(d.gateKey)||hyp(p.x-d.lever.x,p.z-d.lever.z)>3.4)return;
  if(NET.cl)send({t:'lever',id:d.id});else openedShortcut(d)
}
function armDarts(t,start){
  t.start=start;t.world=S;t.fired=false;t.hit=false
}
function depthTriggers(p){
  const d=depthAt(p.x);if(!d||p.state=='dead')return;
  const a=d.ambush;
  if(!d.sprung&&hyp(a.x-p.x,a.z-p.z)<3.9){
    d.sprung=true;
    for(const id of d.reinforcements){
      const e=spawnE(...SP[id]);
      e.id=id;e.seen=1;e.cd=1.35;e.yaw=Math.atan2(p.x-e.x,p.z-e.z);
      EN.push(e)
    }
    if(depthAt(PL.x)===d)tip('Imboscata!',2);
    for(const link of NET.peers)if(depthAt(link.r.x)===d)put(link.ev,{t:'note',x:'Imboscata!'})
  }
  if(p.y-hAt(p.x,p.z)>.22)return;
  for(const [index,t] of d.traps.entries()){
    if(t.k!='A'||t.world===S&&S.time-t.start<3)continue;
    const dx=abs(p.x-t.x),dz=abs(p.z-t.z);
    // Pedana da 2,75 × 2,15 m più il margine per il piede. Si può costeggiare.
    if((t.across?dx:dz)>1.2||(t.across?dz:dx)>1.5)continue;
    armDarts(t,S.time);send({t:'darts',id:d.id,index,time:S.time})
  }
}
const depthClock=()=>S.time+(NET.cl?NET.clockOffset||0:0);
// Lo stesso istante determina geometria, segnali, rumori e finestra di danno.
function trapPhase(t){
  const clock=depthClock(),time=clock+t.offset;
  if(t.k=='A'){
    const dt=t.world===S?clock-t.start:Infinity;
    return {cycle:t.start,warn:dt>=0&&dt<.65,active:dt>=.65&&dt<1.1,u:-2.7+12*(dt-.65)}
  }
  if(t.k=='P'){
    const u=2.35*cos(time*PI/1.9);
    return {cycle:Math.floor(time/1.9),u,active:true,y:6.4-Math.sqrt(5.35**2-u*u)}
  }
  const period=t.k=='G'?5:4,phase=time%period,end=t.k=='G'?4.55:3.78;
  return {cycle:Math.floor(time/period),warn:phase>=2&&phase<3,active:phase>=3&&phase<end,
    h:sstep(3,3.09,phase)*(1-sstep(end,period,phase)),phase}
}
function updateTrap(d,t){
  const dx=PL.x-t.x,dz=PL.z-t.z;
  if(dx*dx+dz*dz>24*24)return;
  const u=t.across?dz:dx,v=t.across?dx:dz,s=trapPhase(t);
  if(t.cycle!==s.cycle||t.owner!==S){
    t.cycle=s.cycle;t.owner=S;t.hit=t.fired=t.warned=false
  }
  if(s.warn&&!t.warned){t.warned=true;snd('block',t)}
  if(s.active&&!t.fired&&(t.k!='P'||abs(s.u)<1)){
    t.fired=true;snd(t.k=='A'||t.k=='P'?'swingH':d.cave?'cast':'slam',t);
    if(t.k!='P'&&t.k!='A')burst(t.x,.4,t.z,14,2,.65,.25,d.cave?FXD.moon:FXD.spark)
  }
  if(!s.active||t.hit)return;
  const height=PL.y-hAt(PL.x,PL.z),power=1+.25*NGV();
  if(t.k=='A'){
    if(abs(u-s.u)>.52||abs(v)>1.2||height>1.01)return;
    const source={x:t.x-(t.across?0:2.7),z:t.z-(t.across?2.7:0)};
    t.hit=!!hurtP(45*power,source,{prj:1});return
  }
  if(t.k=='P'){
    if(abs(u-s.u)>.94||abs(v)>.56||height>s.y+.58)return
  }else if(abs(u)>2.55||abs(v)>1.2||height>(t.k=='G'?3.4:.64))return;
  const base=d.theme=='ossuary'?68:d.theme=='roots'?64:d.cave?60:38;
  t.hit=!!hurtP((base+(t.k=='P'?12:0))*power,t,{nb:1})
}
function updateDepth(dt){
  if(!NET.cl){
    depthTriggers(PL);
    for(const r of RPS)if(r.ok)depthTriggers(r)
  }
  const p=PL,d=depthAt(p.x);
  if(!d)return;
  const v=d.veil,dist=hyp(p.x-v.x,p.z-v.z),roots=d.theme=='roots',ossuary=d.theme=='ossuary';
  if(dist<15&&rnd()<dt*22){
    const l=rnd(-1.75,1.75);
    emit(v.x-v.dx*.48+l*v.dz,hAt(v.x,v.z)+rnd(.5,3.3),v.z-v.dz*.48-l*v.dx,
      -.35*v.dx,roots?1.1:d.cave?-1.8:.35,-.35*v.dz,1,.21,
      roots?1:ossuary?.7:1,roots?.48:ossuary?.94:.78,roots?.14:ossuary?1:.28)
  }
  if(dist<8&&!S.f[d.id+'Hint']){
    S.f[d.id+'Hint']=1;tip(d.clue,5)
  }
  if(!S.f[d.id+'Found']&&secretTile(depthCell(d,p.x,p.z))){
    S.f[d.id+'Found']=1;save();snd('item');tip('Passaggio segreto scoperto',3)
  }
  if(WF(d.boss)){
    const a=d.arena;
    if(rnd()<dt*28)emit(a.x+rnd(-1,1),.2,a.z+rnd(-1,1),0,1.7,0,1.7,.32,1,.79,.34)
  }
  for(const t of d.traps)updateTrap(d,t)
}
function drawDepthFx(d){
  if(d.cave){
    const {x,z,dx,dz}=d.veil,oss=d.theme=='ossuary';
    for(let i=0;i<38;i++){
      const l=sin(i*76)*1.78,y=3.45-(G.t*(oss?1.8:3.1)+i*.747)%3.45;
      for(const [w,h,k] of [[-.048,0,0],[.048,0,0],[0,.58,.63]])
        dv(x-dx*.29+(l+w)*dz,y+h,z-dz*.29-(l+w)*dx,(oss?.68:.24)*k,(oss?.95:.81)*k,k,.58*k)
    }
  }
  if(WF(d.boss))disc(d.arena.x,d.arena.z,2.1,[1,.72,.24],.28,.8);
  for(const t of d.traps){
    if(hyp(t.x-PL.x,t.z-PL.z)>48)continue;
    const s=trapPhase(t);
    if(!s.warn&&!s.active&&!s.h)continue;
    const c=d.theme=='ossuary'?[.6,.92,1]:d.theme=='roots'?[1,.38,.08]:d.cave?[.32,.86,1]:[1,.49,.11];
    // u attraversa il corridoio, v corre lungo il percorso.
    const point=(u,y,v,r,g,b,a)=>dv(t.x+(t.across?v:u),y,t.z+(t.across?u:v),r,g,b,a);
    const v=(x,z,y,k)=>point(x,.105+y,z,c[0]*k,c[1]*k,c[2]*k,.7*k);
    if(t.k=='P'){
      // Braccio rigido e lama a ventaglio solidali al perno della volta.
      const sn=s.u/5.35,cs=(6.4-s.y)/5.35;
      const p=(u,r,z,k)=>point(sn*r+cs*u,6.4-cs*r+sn*u,z,k,k*.87,k*.71,1);
      const plate=(x,y,X,Y,z,k)=>{
        p(x,y,z,k);p(X,y,z,k);p(X,Y,z,k);p(x,y,z,k);p(X,Y,z,k);p(x,Y,z,k)
      };
      for(const side of [-1,1]){
        const z=side*.09;
        plate(-.092,0,.092,5.25,z,.35);
        for(let j=1;j<7;j++)plate(-.15,j*.7,.15,j*.7+.095,z*1.1,.71);
        for(let j=-5;j<5;j++){
          const a=j*.034,b=a+.034;
          const fan=(angle,r,k)=>p(sin(angle)*r,cos(angle)*r,z,k);
          p(0,4.6,z,.26);fan(a,5.87,.58);fan(b,5.87,.4);
          fan(a,5.79,.96);fan(b,5.79,.96);fan(b,5.91,1);
          fan(a,5.79,.96);fan(b,5.91,1);fan(a,5.91,1)
        }
        plate(-.15,5.03,.15,5.37,z*1.2,1)
      }
      continue
    }
    const glow=s.warn?.48+.18*sin(depthClock()*23):.83;
    if(t.k=='A'){
      for(const z of [-.86,0,.86]){
        if(s.warn){
          for(const [x,w] of [[-1,-1],[1,-1],[-1,1],[1,1],[1,-1],[-1,1]])
            point(x*2.7,1+w*.023,z,glow,.08,.04,.48)
        }else for(const side of [-1,1]){
          point(s.u+.36,1,z,1,1,.65,1);
          point(s.u-.45,1+.11*side,z+.1,.93,.35,.08,.92);
          point(s.u-.45,1-.11*side,z-.1,.95,.42,.09,.92)
        }
      }
      continue
    }
    for(const z of [-.65,0,.65]){
      for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[1,-1],[-1,1]])
        v(a*2.35,z+b*.21,0,glow*.67)
    }
    if(!s.h)continue;
    if(t.k=='G'){
      for(let j=-3;j<=3;j++)for(let i=0;i<8;i++){
        const a=i*PI/4,b=a+PI/4,x=j*.69,h=s.h*(3.25+.41*sin(31*s.phase+2*j));
        v(x+.4*cos(a),.97*sin(a),0,.92);v(x+.4*cos(b),.97*sin(b),0,.7);
        v(x+.15*sin(23*s.phase+i),.57*sin(a),h,.18)
      }
    }else for(const z of [-.65,0,.65])for(let i=-5;i<=5;i++){
      const x=i*.42;
      for(let l=0;l<4;l++){
        v(x+.17*cos(l*PI/2),z+.17*sin(l*PI/2),0,.46);
        v(x+.17*cos((l+1)*PI/2),z+.17*sin((l+1)*PI/2),0,.61);
        v(x,z,s.h*1.18,1)
      }
    }
  }
}
