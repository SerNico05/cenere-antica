/* Passaggi, scoperte e trappole dei sotterranei. */
function nearPassage(p){
  const d=depthAt(p.x);
  if(d){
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
  p.x=out?x:d.cx;p.z=out?z+dir*4.6:34;
  p.y=hAt(p.x,p.z);p.yaw=G.cy=out&&dir>0?0:PI;
  p.vel=p.vy=p.kx=p.kz=p.lvx=p.lvz=p.inA=0;
  p.inv=.9;p.tr=[];G.cp=.18;G.near=G.lock=null;
  CAM.ty=p.y+1.55;CAM.l=2;G.zone=-1;updEnv(0,1);
  snd('mount');burst(p.x,p.y+1,p.z,24,2,.8,.24,FXD.moon,0);
  if(!out)tip((S.fires[d.id]?'':'Accendi il falò. ')+'Quando le grate brillano, salta o aspetta.',5)
}
// Il tempo di gioco si ferma in pausa. In gruppo le grate seguono chi ospita.
function trapTime(t){
  return (S.time+(NET.cl?NET.clockOffset||0:0)+t.offset)%4
}
function updateDepth(dt){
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
  for(const t of d.traps){
    const time=trapTime(t),dx=abs(p.x-t.x),dz=abs(p.z-t.z);
    if(time<3){t.hit=t.up=false;continue}
    if(!t.up){
      t.up=true;snd(d.cave?'cast':'slam',t);
      if(dx+dz<15)burst(t.x,.4,t.z,14,2,.65,.25,d.cave?FXD.moon:FXD.spark)
    }
    if(t.hit||time>3.78||p.y-hAt(p.x,p.z)>.64)continue;
    if((t.across?dz:dx)<2.55&&(t.across?dx:dz)<1.2){
      const dmg=d.theme=='ossuary'?68:d.theme=='roots'?64:d.cave?60:38;
      if(hurtP(dmg*(1+.25*NGV()),t,{nb:1}))t.hit=true
    }
  }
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
    const time=trapTime(t);
    if(time<2||hyp(t.x-PL.x,t.z-PL.z)>50)continue;
    const glow=time<3?.25+(time-2)*.55+.12*sin(time*27):1;
    const h=sstep(3,3.09,time)*(1-sstep(3.78,4,time))*1.18;
    const c=d.theme=='ossuary'?[.6,.92,1]:d.theme=='roots'?[1,.38,.08]:d.cave?[.32,.86,1]:[1,.26,.055];
    const v=(x,z,y,k)=>dv(t.x+(t.across?z:x),.105+y,t.z+(t.across?x:z),c[0]*k,c[1]*k,c[2]*k,.7*k);
    for(const z of [-.65,0,.65]){
      for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1],[1,-1],[-1,1]])
        v(a*2.35,z+b*.21,0,glow*.67);
      if(h)for(let i=-5;i<=5;i++){
        const x=i*.42;
        for(let l=0;l<4;l++){
          v(x+.17*cos(l*PI/2),z+.17*sin(l*PI/2),0,.46);
          v(x+.17*cos((l+1)*PI/2),z+.17*sin((l+1)*PI/2),0,.61);
          v(x,z,h,1)
        }
      }
    }
  }
}
