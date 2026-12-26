/* ===== GIOCATORE ===== */
const IN={k:{},mx:0,mz:0,ml:0,wa:0,buf:null,bt:0,guard:0,sprint:0,heavyHeld:0};
const press=a=>{IN.buf=a;IN.bt=.38};
const take=a=>{if(IN.buf===a){IN.buf=null;return true}return false};
function dismount(){if(PL.mount){PL.mount=0;burst(PL.x,PL.y+1,PL.z,26,3,.8,.3,FXD.moon,0)}}
function findLock(auto){let b=null,bs=1e9;for(const e of EN){if(!canHit(e))continue;const dx=e.x-PL.x,dz=e.z-PL.z,d=hyp(dx,dz);if(d>(auto?13:32))continue;const a=abs(angDiff(G.cy,Math.atan2(dx,dz)));if(a>1.1&&!auto)continue;if(!losClear(PL.x,PL.y+1.5,PL.z,e.x,e.y+1.2*e.T.scale,e.z))continue;const s=d*(1+a*1.7);if(s<bs){bs=s;b=e}}return b}
function cycleLock(dir){if(!G.lock)return;const rel=e=>angDiff(G.cy,Math.atan2(e.x-PL.x,e.z-PL.z)),me=rel(G.lock);let b=null,bs=9;for(const e of EN){if(e===G.lock||!canHit(e)||hyp(e.x-PL.x,e.z-PL.z)>28)continue;const a=(rel(e)-me)*dir;if(a>0&&a<bs){bs=a;b=e}}if(b)G.lock=b}
const attackPrice=heavy=>WPN[S.wp].st*(heavy?1.5:1);
// Conserva il comando fino alla scadenza del buffer se manca poco vigore.
function takeCombat(a){
  if(IN.buf!==a)return false;
  const cost=a=='roll'?rollPrice(bonuses()):attackPrice(a=='heavy');
  if(PL.st<cost){PL.lowSt=.22;return false}
  PL.lowSt=0;return take(a)
}
function pAtk(c,m,h){const p=PL;p.st-=attackPrice(h);p.stD=.75;setSt(p,'atk',CL[c]);p.hits=new Set();p.mul=m;p.heavy=h;p.ch=0;p.chF=0;p.snd=0;p.waved=0;p.as=WPN[S.wp].sp;if(WPN[S.wp].bow){if(!G.lock&&!p.mount)p.yaw=G.cy}else if(IN.ml>.1&&!G.lock)p.yaw=IN.wa}
function critT(){for(const e of EN)if(e.state=='stun'&&!e.critD&&canHit(e)&&inRange(e,PL))return e;return null}
function roll(ml,wx,wz){const p=PL;p.st-=rollPrice(bonuses());p.stD=.6;setSt(p,'roll');p.back=ml<.1;p.ra=p.back?p.yaw+PI:Math.atan2(wx,wz);if(!p.back)p.yaw=p.ra;p.inv=bonuses().inv;snd('roll');p.combo=0;for(let i=0;i<6;i++)emit(p.x,p.y+.1,p.z,rnd(-1,1),rnd(.2,.9),rnd(-1,1),.6,.5,.4,.34,.26,.3,0)}
function mountT(){const p=PL;if(p.mount)return dismount();if(!S.f.elk)return toast('Non hai ancora una cavalcatura: parla con Nera, al primo falò',2.5);if(depthAt(p.x)||arenaAt(p)||p.swim||inFight()||abs(p.x)<58&&p.z<-95&&p.z>BZ[0])return toast('Qui il Cervo Pallido non può venire',1.5);p.mount=1;p.vel=p.spd;ELK.pose.set(QST);snd('mount');burst(p.x,p.y+.8,p.z,36,3,.9,.35,FXD.moon,0)}
// Sui bassifondi si cammina. In acqua alta la quota è controllata dalle bracciate.
const floatY=WATER-1.18;
function swimState(p){
  const wet=p.state!='dead'&&p.y<WATER-.9&&hAt(p.x,p.z)<floatY-(p.swim?0:.14);
  if(wet&&!p.swim){
    dismount();p.vy=0;p.vel=min(p.vel||0,4);p.rp=0;p.gT=undefined;
    setSt(p,'move');G.lock=null;IN.buf=null;snd('splash');
    burst(p.x,WATER,p.z,16,2,.55,.23,[.5,.85,1]);
  }
  p.swim=wet;
  p.mesh=playerMesh(wet);
  if(wet)G.lock=null;
  else p.surfacing=0
}
function swimMotion(p,dt){
  const up=p.surfacing||IN.rise,down=IN.dive&&!up;
  const target=up?4:down?-3.2:p.y>floatY-.32?clamp((floatY-p.y)*6,-2,2):0;
  p.vy=lerp(p.vy,target,1-Math.exp(-9*dt));
  let bottom=hAt(p.x,p.z),ceil=max(bottom,floatY);
  const r=p.T.r;
  for(const c of colsAt(p.x,p.z)){
    if(!c.on||c.ceiling!==undefined||!inCol2D(p.x,p.z,r-.04,c))continue;
    if(p.y>=c.top-.38)bottom=max(bottom,c.top);
    else if(c.bot!==undefined&&p.y+1.15<=c.bot+.38)ceil=min(ceil,c.bot-1.15);
  }
  const y=clamp(p.y+p.vy*dt,bottom,max(bottom,ceil));
  if(y==bottom||y==ceil)p.vy=0;
  p.y=y;
  const under=y<floatY-.45;
  p.air=clamp(p.air+dt*(under?-1/18:1/3),0,1);
  if(!p.air&&!p.surfacing){p.surfacing=1;toast('Fiato esaurito, risali in superficie',2)}
  if(p.surfacing&&p.air>.35)p.surfacing=0;
  if(rnd()<dt*(under?7:p.spd*3)){
    const a=p.yaw+PI+rnd(-.65,.65);
    emit(p.x+sin(a)*.55,under?y+1.25:WATER,p.z+cos(a)*.55,0,under?1.5:.25,0,under?1.2:.55,.18,.55,.95,1,.6)
  }
}
// Quota minima del fondale guadabile da un nemico (oltre questa soglia l'acqua è troppo profonda).
const enemyFloorMin=e=>WATER-clamp((e.T.q?.62:.92)*e.T.scale,.62,1.35);
function moveBody(e,vx,vz,dt,r){const g0=hAt(e.x,e.z),deep=!depthAt(e.x)&&e!==PL;
  if(deep&&e.y<WATER-.08){vx*=.74;vz*=.74}
  vx+=e.kx;vz+=e.kz;const f=Math.exp(-7*dt);e.kx*=f;e.kz*=f;const ox=e.x,oz=e.z;e.x+=vx*dt;e.z+=vz*dt;collide(e,r);collide(e,r);
  if(!depthAt(ox)){e.x=clamp(e.x,LIMIT_MIN,LIMIT_MAX);e.z=clamp(e.z,LIMIT_MIN,LIMIT_MAX)}
  let g=hAt(e.x,e.z);const d=hyp(e.x-ox,e.z-oz);
  if(deep){
    const minG=enemyFloorMin(e);
    // Se il nemico sta entrando in acqua troppo profonda, scivola lungo la riva invece di scendere sott'acqua.
    if(g<minG&&g<g0-.005){
      const gx=hAt(e.x,oz),gz=hAt(ox,e.z);
      if(gx>=minG&&gx>=gz){e.z=oz;g=gx}
      else if(gz>=minG){e.x=ox;g=gz}
      else{e.x=ox;e.z=oz;g=g0}
    }
  }
  const moved=hyp(e.x-ox,e.z-oz);
  if(moved>1e-4&&e.y<=g0+.1&&g-g0>moved*1.25){e.x=ox;e.z=oz;g=g0}
  if(e===PL&&e.swim){swimMotion(e,dt);return d}
  e.vy-=21*dt;e.y+=e.vy*dt;if(e.y<=g){if(e===PL&&e.vy<-6)snd('land');e.y=g;e.vy=0}else if(e.vy<=0&&e.y-g<.35&&e.y-g<moved*1.6+.02){e.y=g;e.vy=0}return hyp(e.x-ox,e.z-oz)}
function pSwing(h){const p=PL,w=WPN[S.wp],rch=h[2]+(p.mount?1:0)+(w.rb||0);for(const e of EN.slice()){if(!canHit(e)||p.hits.has(e))continue;const dx=e.x-p.x,dz=e.z-p.z,d=hyp(dx,dz);if(d>rch+e.T.r||depthAt(p.x)&&!losClear(p.x,p.y+1,p.z,e.x,e.y+1,e.z)||abs(p.y-e.y-(e.lift||0))>2.2*max(1,e.T.scale))continue;if(d>e.T.r+.3&&abs(angDiff(p.yaw,Math.atan2(dx,dz)))>h[3]+.15)continue;p.hits.add(e);G.hs=max(G.hs,p.heavy||w.two?.075:.045);shake(w.two||p.heavy?.22:.1);const c=1+(p.ch||0)*.75;p.fp=min(mFP(),p.fp+(S.f.talPrism?3:1.5));hitEnemy(e,pDmg()*p.mul*c*rnd(.95,1.05),w.po*bonuses().poise*(p.heavy?2.3*c:p.mul),{heavy:p.heavy||w.two,charged:p.heavy,source:S.wp})}}
/* effetti speciali delle armi: terremoto e colonne di fuoco. own=1 fa danno, gli altri li vedono soltanto */
const PFX=[];
function pfx(k,x,z,R,d,dl,own){PFX.push({k,x,z,R,d,t:dl,own,arena:own?arenaAt(PL)||null:null});if(own)send({t:'fx',k,x:r2(x),z:r2(z),dl:r2(dl)})}
function updPfx(dt){for(let i=PFX.length-1;i>=0;i--){const f=PFX[i];if((f.t-=dt)>0)continue;PFX.splice(i,1);const y=hAt(f.x,f.z),q=f.k=='quake',at={x:f.x,y,z:f.z};if(q){groundRing(f.x,f.z,.8,30,[.5,.42,.32,.5],7);groundRing(f.x,f.z,2.2,20,[.6,.5,.36,.4],4);snd('slam',at);shake(clamp(.6-hyp(PL.x-f.x,PL.z-f.z)*.03,0,.5))}else{for(let j=0;j<22;j++)emit(f.x+rnd(-.8,.8),y+rnd(1),f.z+rnd(-.8,.8),0,rnd(3,9),0,rnd(.4,.9),rnd(.5,1),1,.4,.1);snd('boom',at)}
  if(f.own)for(const e of EN.slice())if(canHit(e,PL,f.arena)&&hyp(e.x-f.x,e.z-f.z)<f.R+e.T.r&&abs(e.y-y)<3){hitEnemy(e,f.d,q?16:9,{heavy:1,mag:!q,source:f.k});G.hs=max(G.hs,.04)}}}
function bowShot(){const p=PL,k=G.lock,X=p.x+sin(p.yaw)*.4,Z=p.z+cos(p.yaw)*.4,Y=p.y+(p.mount?2.4:1.45),w9=0;let v=WPN[S.wp].hex?25:40,yw=G.cy,pt=-(G.cp-.2)*.8+.03;if(k){const d0=hyp(k.x-X,k.z-Z),t=d0/v,tx=k.x+(k.mvx||0)*t*.8,tz=k.z+(k.mvz||0)*t*.8,d=hyp(tx-X,tz-Z);yw=Math.atan2(tx-X,tz-Z);pt=Math.atan2(k.y+(k.lift||0)+k.T.scale*(k.T.q?.75:1.05)-Y+(WPN[S.wp].hex?0:3*t*t),d)}if(WPN[S.wp].hex){const n=p.heavy?4:1,c=p.heavy?12:4,ok=p.fp>=c;if(ok)p.fp-=c;for(let i=0;i<(ok?n:1);i++)shot('hex',X+sin(p.yaw)*.6,Y+.2,Z+cos(p.yaw)*.6,yw+(n>1&&ok?(i-1.5)*.11:0),pt,25,pSp()*(ok?n>1?.52*(1+(p.ch||0)*.5):.74:.3)*(n>1?1:p.mul),1,.45,{life:2.2});snd('cast');return}
  shot('arrow',X,Y,Z,yw,pt,v,pDmg()*p.mul*(1+(p.ch||0)*.95),1,.35,{g:6,life:2.4,hv:p.heavy&&p.ch>.6?1:0});snd('bow')}
function wSpecial(w){const p=PL,c=1+(p.ch||0)*.5,s=sin(p.yaw),z=cos(p.yaw);if(w.sk=='quake')pfx('quake',p.x+s*1.9,p.z+z*1.9,4.2,pDmg()*.42*c,.08,1);else if(w.sk=='er'&&p.fp>=12){p.fp-=12;for(let j=1;j<5;j++)pfx('er',p.x+s*(1.2+j*2),p.z+z*(1.2+j*2),1.5,pDmg()*.55*c,.06+j*.11,1)}}
function swapW(){if(!S.wp2||!S.wps.includes(S.wp2))return toast('Ti serve una seconda arma: cercala nel mondo',2);[S.wp,S.wp2]=[S.wp2,S.wp];PL.combo=0;snd('ui');toast(WPN[S.wp].n,1.2)}

function updP(dt){const p=PL,w=WPN[S.wp],T=p.T;p.time+=dt;p.t+=dt;setT(T,S.wp);swimState(p);if(!p.swim)p.air=min(1,(p.air??1)+dt/3);p.inv=max(0,p.inv-dt);p.hurtT=max(0,(p.hurtT||0)-dt);
  const mx=IN.mx,mz=IN.mz,ml=min(1,hyp(mx,mz)),fx=sin(G.cy),fz=cos(G.cy);let wx=fx*mz-fz*mx,wz=fz*mz+fx*mx;if(ml>.05){const l=hyp(wx,wz);wx/=l;wz/=l}IN.ml=ml;IN.wa=Math.atan2(wx,wz);
  IN.bt-=dt;if(IN.bt<=0)IN.buf=null;const lk=G.lock;let vx=0,vz=0;const gnd=p.y<=hAt(p.x,p.z)+.06,wet=p.y<WATER-.05,wm=(wet?.72:1)*(afflicted(p,'frost')?.75:1);p.guard=0;if(p.stD>0)p.stD-=dt;
  const st=p.state;let spr=0;
  if(p.lowSt>0)p.lowSt-=dt;
  // Tenere premuta la guardia durante un'altra azione non rinnova la parata.
  p.gT=IN.guard?(p.gT===undefined?0:p.gT+dt):undefined;
  if(p.swim&&st=='move'){
    spr=IN.sprint&&ml>.1&&p.st>1;
    if(spr){p.st-=dt*10;p.stD=.45}
    p.vel=lerp(p.vel,ml*(spr?5.3:3.35),1-Math.exp(-6*dt));
    if(ml>.05)p.yaw=turnTo(p.yaw,IN.wa,7*dt);
    vx=sin(p.yaw)*p.vel;vz=cos(p.yaw)*p.vel;
    if(take('use'))interact();
    else if(take('mount'))mountT();
    IN.buf=null
  }else if(st=='move'){
    const gh=IN.guard&&!p.mount&&p.st>0;if(gh)p.guard=1;
    spr=IN.sprint&&ml>.3&&p.st>1&&!gh;const sp=p.mount?(spr?15.5:10.5):gh?2.3:spr?7.3:4.7;
    if(spr&&(p.mount?G.combat>0:1)){p.st-=dt*(p.mount?7:13)*(S.f.talBr?.7:1);p.stD=.35}
    p.vel=lerp(p.vel||0,ml>.05?sp*ml*wm:0,1-Math.exp(-(p.mount?3.5:12)*dt));
    const face=lk&&!spr&&!p.mount;if(face)p.yaw=turnTo(p.yaw,Math.atan2(lk.x-p.x,lk.z-p.z),12*dt);else if(ml>.05)p.yaw=turnTo(p.yaw,IN.wa,(p.mount?3.6:gh?8:13)*dt);
    if(p.mount){vx=sin(p.yaw)*p.vel;vz=cos(p.yaw)*p.vel}else if(ml>.05){vx=wx*p.vel;vz=wz*p.vel}
    const r=angDiff(p.yaw,IN.wa);p.mf=ml>.05?cos(r):1;p.ms=ml>.05?-sin(r):0;if(abs(p.mf)<.35)p.mf=.35*(p.mf<0?-1:1);
    if(take('jump')&&gnd){p.vy=p.mount?9:7.2;p.y+=.08;p.st-=8;p.stD=.5;snd('roll')}
    else if(take('use')){const e=critT();if(e&&claimCrit(e,p)){setSt(p,'crit',CL.crit);p.tgt=e;if(NET.cl)send({t:'crit',i:e.id});p.yaw=Math.atan2(e.x-p.x,e.z-p.z);p.done=0}else interact()}
    else if(takeCombat('light')){if(!gnd&&!p.mount&&!w.bow)pAtk(w.two?'slam':'over',1.5);else pAtk(w.L[0],1);p.combo=1}
    else if(!p.mount&&takeCombat('heavy'))pAtk(w.H,1.55,1);
    else if(IN.buf=='roll'&&p.mount)take('roll');
    else if(gnd&&takeCombat('roll'))roll(ml,wx,wz);
    else if(take('heal')){if(p.fl<=0)toast('Fiaschetta vuota',1.2);else if(p.mount){drinkFlask(p)}else{setSt(p,'heal',CL.drink);p.done=0}}
    else if(IN.buf=='cast'&&!p.mount&&take('cast')){if(p.fp>=castCost()){setSt(p,'cast',CL.cast);p.done=0}else toast('Mana insufficiente: colpisci i nemici per recuperarlo',1.6)}
    else if(take('mount'))mountT();else if(take('swap'))swapW()}
  else{p.vel=lerp(p.vel||0,0,1-Math.exp(-9*dt));
    if(st=='atk'){const c=p.clip,h=c.hit;if(p.heavy&&p.ct<h[0]&&p.ct+dt*p.as>=h[0]-.03&&IN.heavyHeld&&p.ch<.85){p.ch+=dt;if(p.ch>=.8&&!p.chF){p.chF=1;burst(p.x,p.y+1.6,p.z,18,2.5,.5,.2,FXD.spark,0);snd('charge')}}else p.ct+=dt*p.as;
      if(w.bow&&!lk&&!p.mount&&p.ct<h[0])p.yaw=turnTo(p.yaw,G.cy,14*dt);if(p.ct<h[0]&&lk&&!(w.bow&&p.mount))p.yaw=turnTo(p.yaw,Math.atan2(lk.x-p.x,lk.z-p.z),10*dt);
      if(p.mount){const s=IN.sprint?14:10.5;if(ml>.05)p.yaw=turnTo(p.yaw,IN.wa,3*dt);p.vel=s*ml;vx=sin(p.yaw)*p.vel;vz=cos(p.yaw)*p.vel}
      else if(w.bow){if(ml>.05&&p.ct<h[0]){vx=wx*2.2;vz=wz*2.2}}
      else if(p.ct>h[0]-.14&&p.ct<h[1]-.02){let s=c.lg||5.2;if(lk&&hyp(lk.x-p.x,lk.z-p.z)<lk.T.r+.95)s=0;vx=sin(p.yaw)*s;vz=cos(p.yaw)*s}
      if(p.ct>=h[0]&&p.ct<=h[1]){if(!p.snd){p.snd=1;if(w.bow)bowShot();else snd(w.two?'swingH':'swing');if(p.heavy&&w.sk)wSpecial(w)}if(!w.bow)pSwing(h);if(S.wp=='kat'&&p.heavy&&!p.waved&&p.fp>=8){p.waved=1;p.fp-=8;shot('wave',p.x+sin(p.yaw),p.y+1,p.z+cos(p.yaw),p.yaw,0,19,pDmg()*1.1,1,1.3)}}
      const fin=p.ct>=c.dur;if(p.ct>=c.cancel||fin){
        if(gnd&&!p.mount&&takeCombat('roll'))roll(ml,wx,wz);
        else if(takeCombat('light')){const n=w.L.length,i=(p.combo||0)%n;pAtk(w.L[i],n>1&&i==n-1?1.4:1+.05*i);p.combo=i+1}
        else if(!p.mount&&takeCombat('heavy'))pAtk(w.H,1.6,1);
        else if(fin||(ml>.3&&p.ct>c.cancel+.12))setSt(p,'move')}}
    else if(st=='roll'){const u=p.t/.62;p.rp=p.back?0:sstep(0,.82,u)*TAU;const s=(p.back?8.2:9.6)*bonuses().travel*(1-sstep(.45,1,u))*wm;vx=sin(p.ra)*s;vz=cos(p.ra)*s;if(u>=1||(u>.8&&IN.buf)){p.rp=0;setSt(p,'move');p.vel=3}}
    else if(st=='crit'){p.ct+=dt;p.inv=.2;const e=p.tgt;if(!p.done&&p.ct>.44){p.done=1;G.hs=.16;shake(.5);snd('crit');burst(e.x,e.y+1.2*e.T.scale,e.z,34,6,.8,.2,FXD.blood,8,.8);hitEnemy(e,pDmg()*(e.T.boss?2.6:3.6)*bonuses().crit*(S.f.talFang?1.2:1),0,{heavy:1,crit:1})}if(p.ct>1.2){if(!RPS.length&&e.state=='stun')e.ct=max(e.ct,e.clip.dur-.6);setSt(p,'move')}}
    else if(st=='heal'){p.ct+=dt;if(!p.done&&p.ct>.6){p.done=1;drinkFlask(p);for(let i=0;i<22;i++)emit(p.x+rnd(-.5,.5),p.y+rnd(.2,1.2),p.z+rnd(-.5,.5),0,rnd(.6,2),0,rnd(.5,1),.2,1,.65,.2)}if(ml>.05){vx=wx*1.5;vz=wz*1.5;if(!lk)p.yaw=turnTo(p.yaw,IN.wa,5*dt)}if(p.ct>=p.clip.dur||(p.ct>=p.clip.cancel&&IN.buf))setSt(p,'move')}
    else if(st=='cast'){p.ct+=dt*1.15;if(lk)p.yaw=turnTo(p.yaw,Math.atan2(lk.x-p.x,lk.z-p.z),12*dt);else if(p.ct<.35)p.yaw=turnTo(p.yaw,G.cy,12*dt);
      if(!p.done&&p.ct>.41){p.done=1;p.fp-=castCost();const X=p.x+sin(p.yaw)*.8,Z=p.z+cos(p.yaw)*.8,Y=p.y+1.45;let v=-(G.cp-.2)*.8;if(lk)v=Math.atan2(lk.y+(lk.lift||0)+lk.T.scale-Y,hyp(lk.x-X,lk.z-Z));shot('fire',X,Y,Z,p.yaw,v+.02,21,pSp(),1,.45);snd('fire')}
      if(p.ct>=p.clip.dur||(p.ct>=p.clip.cancel&&IN.buf))setSt(p,'move')}
    else if(st=='sit'||st=='dead')p.ct+=dt;
    else{p.ct+=dt;if(!p.clip||p.ct>=p.clip.dur||(p.ct>=p.clip.cancel&&IN.buf=='roll'))setSt(p,'move')}}
  if(!(p.stD>0)&&p.state!='atk'&&p.state!='roll')p.st=min(mST(),p.st+dt*(p.guard?14:38)*(afflicted(p,'frost')?.65:1)*bonuses().regen*(S.f.talSt?1.3:1));p.st=max(p.st,-12);
  moveBody(p,vx,vz,dt,p.mount?.6:T.r);
  if(!p.swim)swimState(p);
  if(p.mount&&arenaAt(p))dismount();
  const a=G.boss&&arenaOf(G.boss);
  if(!a)p.inA=0;
  else{
    const dx=p.x-a.x,dz=p.z-a.z,d=hyp(dx,dz);
    if(a.open)p.inA=d<a.r;else if(d<a.r)p.inA=1;
    if(p.inA&&!a.open&&d>a.r-.5){p.x=a.x+dx/d*(a.r-.5);p.z=a.z+dz/d*(a.r-.5)}
  }
  p.spd=p.state=='move'?hyp(vx,vz):p.mount?p.vel:0;p.gA=lerp(p.gA||0,p.guard?1:0,1-Math.exp(-18*dt));
  if(!p.swim&&gnd&&p.spd>1.5&&p.state=='move'){p.step=(p.step||0)+p.spd*dt;if(p.step>(p.mount?3.4:1.9)){p.step=0;snd(wet?'splash':'step');if(spr||wet)for(let i=0;i<3;i++)emit(p.x,p.y+.1,p.z,rnd(-.7,.7),rnd(.4,1),rnd(-.7,.7),.6,.4,wet?.35:.45,wet?.42:.38,wet?.35:.3,.35,1)}}
  p.poseFx=poseP;p.ride=p.mount?.5:0;animate(p,dt);
  if(p.mount){ELK.x=p.x-sin(p.yaw)*.1;ELK.z=p.z-cos(p.yaw)*.1;ELK.y=p.y;ELK.yaw=p.yaw;ELK.spd=p.vel;ELK.time+=dt;ELK.tilt=lerp(ELK.tilt||0,gnd?clamp((hAt(p.x-sin(p.yaw),p.z-cos(p.yaw))-hAt(p.x+sin(p.yaw),p.z+cos(p.yaw)))*.4,-.5,.5):-p.vy*.05,.15);animate(ELK,dt);if(p.vel>8&&rnd()<.4)emit(p.x+rnd(-.4,.4),p.y+rnd(.1,.8),p.z+rnd(-.4,.4),0,.5,0,.8,.25,.3,.5,.8)}}
function poseP(o){const p=PL,I=HI,g=p.gA||0;if(p.swim&&p.state=='move'){
    const a=p.time*4.8,t=sin(a),k=min(1,p.spd/3);
    o.set(ST);o[I.hrx]=.33+.68*k-p.vy*.14;o[I.hy]=.045*t;
    o[I.nrx]=-.32-.45*k;o[I.trz]=.12*t;o[I.hrz]=.08*t;
    o[I.ax]=-1.45-.95*t;o[I.bx]=-1.45+.95*t;
    o[I.az]=-.75+.4*cos(a);o[I.bz]=.75+.4*cos(a);
    o[I.ae]=-.42+.36*cos(a);o[I.be]=-.42-.36*cos(a);
    o[I.lx]=.15+.36*sin(2*a);o[I.mx]=.15-.36*sin(2*a);
    o[I.lk]=.3+.23*cos(2*a);o[I.mk]=.3-.23*cos(2*a);return
  }
  if(g>.02&&p.state=='move'){if(WPN[S.wp].two){o[I.ax]=lerp(o[I.ax],-1.15,g);o[I.ay]=lerp(o[I.ay],-.1,g);o[I.ae]=lerp(o[I.ae],-.9,g);o[I.wx]=lerp(o[I.wx],.7,g);o[I.wy]=1.2*g}else{o[I.bx]=lerp(o[I.bx],-.75,g);o[I.by]=lerp(o[I.by],-.45,g);o[I.be]=lerp(o[I.be],-1.05,g)}o[I.hy]-=.05*g}
  if(p.state=='roll'){if(!p.back){const t=sin(clamp(p.t/.62,0,1)*PI);o[I.hy]=-.5*t;o[I.trx]=.9*t;o[I.nrx]=.6*t;o[I.lx]=-1.7*t;o[I.lk]=2*t+.1;o[I.mx]=-1.6*t;o[I.mk]=1.9*t+.1;o[I.ax]=-1*t;o[I.bx]=-1*t}else{o[I.hy]=-.2;o[I.trx]=.35;o[I.lx]=-.6;o[I.mx]=.4;o[I.mk]=.6}}
  if(p.mount){o[I.lx]=-1.15;o[I.lz]=-.5;o[I.lk]=1.35;o[I.mx]=-1.15;o[I.mz]=.5;o[I.mk]=1.35;o[I.hy]=sin(ELK.ph)*.04;if(p.state=='move'){o[I.trx]=.12+min(.35,p.vel*.022);o[I.bx]=-.8;o[I.be]=-.5;o[I.hry]=0;o[I.try]=0}}
  else if(p.state=='move'&&p.y>hAt(p.x,p.z)+.25){o[I.lx]=-.9;o[I.lk]=1.2;o[I.mx]=.1;o[I.mk]=.9;o[I.ax]=-.6;o[I.bx]=-.8}}

/* ===== INTELLIGENZA NEMICA ===== */
function eMove(e,ang,sp,dt,face){if(afflicted(e,'frost'))sp*=.75;e.spd=sp;e.yaw=turnTo(e.yaw,face,e.T.turn*dt);const r=angDiff(e.yaw,ang);e.mf=cos(r);e.ms=-sin(r);let a=ang;if(e.side>0){e.side-=dt;a+=e.sd*1.25}e.mvx=sin(a)*sp;e.mvz=cos(a)*sp;e.want=sp*dt}
function startA(e,a){e.an=(e.an||0)+1;e.state='atk';e.t=0;e.atk=a;e.clip=CL[a.c];e.ct=0;e.hit=0;e.evi=0;e.sn=0;e.lp=null;e.chk=0;e.as=a.s*(e.ph2?1.2:1)*(afflicted(e,'frost')?.83:1)}
function pickA(e,d){
  if(e.counterUntil>e.time&&d<4.4){e.counterUntil=0;return e.T.A[0]}
  const L=[];let s=0;for(const a of e.T.A){if(a.ph&&!e.ph2)continue;const c=CL[a.c],r=a.r||(c.hit?c.hit[2]*e.T.scale*(e.T.reach||1):9)*.82+(a.g||0);if(d>r||d<(a.m||0))continue;const w=a.w*(a===e.last?.4:1);L.push([a,w]);s+=w}if(!L.length)return null;let k=rnd(s);for(const[a,w]of L){k-=w;if(k<=0)return a}return L[0][0]}
function updE(e,dt,atkN){if(e.state=='dead')return deadE(e,dt);const p=pickTg(e,dt),T=e.T;let dx=p.x-e.x,dz=p.z-e.z,d=hyp(dx,dz)||.01;const ang=Math.atan2(dx,dz),boss=T.boss;
  if(e.ail){tickAilments(e,dt);if(e.state=='dead')return}
  if(d>95&&!e.act){e.far=1;return}e.far=0;
  e.time+=dt;e.t+=dt;e.flash=max(0,e.flash-dt);e.cd-=dt;if(e.barT>0)e.barT-=dt;if(e.barT2>0)e.barT2-=dt;if(e.poLock>0)e.poLock-=dt;if(e.stagLock>0)e.stagLock-=dt;if(e.poT>0)e.poT-=dt;else e.po=min(e.maxPo,e.po+dt*e.maxPo*.15);e.spd=0;e.mvx=e.mvz=0;e.want=0;
  const bz=boss&&ARENAS[BOSS[e.bid].a];
  // Solo Varen apre o ripristina lo scontro dei Giurati.
  if(boss&&!T.oathGuard&&!e.act){if(inside(bz,p,-(bz.open?8:2.5))&&p.state!='dead'){e.act=1;e.seen=1;snd('roar',e);if(inside(bz,PL))dismount();e.outT=0;e.state='chase';e.cd=1.2;if(T.q)startA(e,{c:'roar',s:1,d:0})}}
  else if(boss&&!T.oathGuard&&e.act){
    if(anyIn(bz,0))e.outT=0;
    else if((e.outT+=dt)>3)return resetBoss(e)
  }
  if(e.type=='triad'&&e.act)conductOath(e,dt);
  if(boss&&e.bid!='triad'&&e.act&&!e.ph2&&e.hp<e.mhp*.60&&e.state!='atk'&&e.state!='stun'){e.ph2=1;snd('roar',e);if(depthAt(e.x)===depthAt(PL.x))shake(.7);const c=T.col||(e.type=='king'?FXD.ash:e.type=='serin'?FXD.moon:FXD.moss);burst(e.x,e.y+1.3*T.scale,e.z,70,9,1.1,.5,c,0);if(d<5&&p===PL){p.kx+=sin(ang)*14;p.kz+=cos(ang)*14}const u=T.A.find(a=>a.ph);if(u)startA(e,u)}
  phFx(e);
  if(T.blink&&e.act&&e.state!='atk'&&e.state!='stun'){e.blT=(e.blT===undefined?8.5:e.blT)-dt;if(e.blH===undefined||e.blH<e.hp)e.blH=e.hp;if(e.blT<0&&d<5||e.blH-e.hp>e.mhp*.24){e.blH=e.hp;runEV('blink',e);e.blT=rnd(9.5,13.5)*(e.ph2?.8:1);e.cd=min(e.cd,.5);return}}
  e.ai-=dt;if(e.ai<=0){e.ai=.3;e.los=d<45&&losClear(e.x,e.y+1.4*T.scale,e.z,p.x,p.y+1.3,p.z);
    const room=!boss&&depthAt(e.x);
    if(room){
      const home=e.state=='home';
      e.via=home?depthWaypoint(room,e,e.hx,e.hz):
        e.seen&&!e.los?depthWaypoint(room,e,p.x,p.z):null
    }
    if(!e.seen&&!boss&&p.state!='dead'&&!(e.swCool>0&&p.swim)&&d<T.sight*(p.mount?1.25:1)&&e.los&&(abs(angDiff(e.yaw,ang))<1.15||d<3.5||(p.spd>6&&d<10))){e.seen=1;for(const q of EN)if(q!==e&&!q.T.boss&&!(q.swCool>0&&p.swim)&&hyp(q.x-e.x,q.z-e.z)<7)q.seen=1;snd(T.q?'growl':'alert',e)}}
  if(p.state=='dead'&&e.state!='atk'&&!boss){e.seen=0;if(e.state!='idle'&&e.state!='home')setSt(e,'home')}
  const hd=hyp(e.x-e.hx,e.z-e.hz);if(!boss&&e.seen&&(hd>(T.q?55:46)||depthAt(e.x)&&!e.los&&d>21)&&e.state!='atk'){e.seen=0;setSt(e,'home')}
  // Se il bersaglio nuota in acqua profonda irraggiungibile, i nemici da mischia desistono dalla riva.
  if(e.swCool>0){if(!p.swim)e.swCool=0;else e.swCool=max(0,e.swCool-dt)}
  if(!boss&&e.seen&&!T.bow&&!T.keep&&!depthAt(e.x)&&p.swim&&hAt(p.x,p.z)<enemyFloorMin(e)-.3){
    e.swT=(e.swT||0)+dt;
    if(e.swT>3.2&&e.state!='atk'){e.seen=0;e.swT=0;e.swCool=4.5;setSt(e,'home')}
  }else e.swT=0;
  if(e.bid=='triad'&&e.act&&(e.state=='chase'||e.state=='wait'))moveOath(e,d,ang,dt);
  else switch(e.state){
   case'idle':if(e.seen&&(!boss||e.act)){e.state='chase';break}if(!boss){if(e.cd<0){e.cd=rnd(3,8);e.wk=rnd()<.5?rnd(1,2.4):0;e.wa=hd>4?Math.atan2(e.hx-e.x,e.hz-e.z):rnd(TAU)}if(e.wk>0){e.wk-=dt;eMove(e,e.wa,T.sp*.6,dt,e.wa)}}break;
   case'home':if(e.seen&&hd<25){e.state='chase';break}if(hd<2){e.state='idle';if(!e.seen){e.ail=null;e.hp=e.mhp}}else{const a=e.via?Math.atan2(e.via.x-e.x,e.via.z-e.z):Math.atan2(e.hx-e.x,e.hz-e.z);eMove(e,a,T.sp*1.8,dt,a)}break;
   case'chase':{if(!e.seen){e.state='home';break}if(p.state=='dead')break;
    if(e.via&&!e.los){const a=Math.atan2(e.via.x-e.x,e.via.z-e.z);eMove(e,a,T.run,dt,a);break}
    if(T.keep&&d<T.keep&&e.cd>0){eMove(e,ang+PI,T.run*.75,dt,ang);break}
    // Chi aspetta un varco si sposta sul fianco, senza aumentare gli attacchi simultanei.
    const ready=boss||atkN.n<2+RPS.length;
    if(!ready&&!T.keep&&e.los&&d<7&&!(e.side>0)){
      const radius=T.r+p.T.r+1.9*T.scale;
      eMove(e,ang+e.sd*clamp(PI/2+(radius-d)*.35,.72,2.1),T.sp*1.35,dt,ang);break
    }
    if(e.cd<=0&&ready&&abs(angDiff(e.yaw,ang))<.7&&(e.los||d<4)){const a=pickA(e,d);if(a){startA(e,a);e.last=a;if(!boss)atkN.n++;break}}
    const near=T.r+p.T.r+(T.keep||1.2*T.scale);if(d>near)eMove(e,ang,d>near+3.5?T.run:T.sp*1.35,dt,e.side>0?ang+e.sd:ang);else{e.state='wait';e.t=0;e.wT=rnd(.4,1);e.yaw=turnTo(e.yaw,ang,T.turn*dt)}break}
   case'wait':{if(!e.seen){e.state='home';break}if(e.cd<=0||e.t>e.wT&&d>3*T.scale+1){e.state='chase';break}
    const want=(T.keep||2.1*T.scale)+T.r;eMove(e,ang+e.sd*(d<want?2.1:d>want+1.5?.6:1.5),T.sp*.85,dt,ang);if(rnd()<dt*.35)e.sd*=-1;break}
   case'atk':{const a=e.atk,c=e.clip,h=c.hit,rch=h?h[2]*T.scale*(T.reach||1):0;e.ct+=dt*e.as;const t=e.ct,tr=c.aim??(h?h[0]-.06:.6);
    if(t<tr&&!(c.leap&&t>c.leap[0]))e.yaw=turnTo(e.yaw,ang,T.turn*(t<tr*.75?1.15:.5)*dt);
    if(c.leap&&t>=c.leap[0]&&t<=c.leap[1]){const L=c.leap,u=(t-L[0])/(L[1]-L[0]);if(!e.lp){const D=min(19,max(0,d-1.1*T.scale)),q=(L[1]-L[0])/e.as;e.lp=[dx/d*D/q+(p.lvx||0)*.3,dz/d*D/q+(p.lvz||0)*.3];snd('swingH',e)}e.mvx=e.lp[0];e.mvz=e.lp[1];e.lift=4*L[2]*u*(1-u)*Math.sqrt(T.scale)}else if(c.leap)e.lift=0;
    if(c.run&&t>c.run[0]&&t<c.run[1]){if(!c.straight)e.yaw=turnTo(e.yaw,ang,.95*dt);e.spd=T.run*1.75;e.mvx=sin(e.yaw)*e.spd;e.mvz=cos(e.yaw)*e.spd;if(rnd()<.6)emit(e.x,e.y+.2,e.z,rnd(-1,1),rnd(1,2),rnd(-1,1),.8,1,.4,.38,.28,.35,0)}
    else if(a.g&&h&&t>h[0]-.16&&t<h[1]&&d>T.r+p.T.r+.45*T.scale){const s=a.g/(h[1]-h[0]+.16)*e.as;e.mvx=sin(e.yaw)*s;e.mvz=cos(e.yaw)*s}
    if(h&&a.d&&t>=h[0]&&t<=h[1]){if(!e.sn){e.sn=1;snd(T.scale>1.2?'swingH':'swing',e);if(e.type=='serin'&&e.ph2&&a.c!='thrust'&&!a.ev&&(a.c=='spin'||rnd()<.6))EV.wave(e)}
      eHit(e);if(e.state!='atk')break}
    if(a.ev)while(e.evi<a.ev.length&&t>=a.ev[e.evi][0])runEV(a.ev[e.evi++][1],e,a);
    if(a.ch!==undefined&&t>c.cancel&&!e.chk){e.chk=1;if(d<rch+1.8&&p.state!='dead'&&rnd()<a.cp+(e.ph2?.22:boss?.1:0)){startA(e,T.A[a.ch]);break}}
    if(t>=c.dur){
      setSt(e,rnd()<.6?'wait':'chase');e.lift=0;e.wT=rnd(.5,1.3);
      e.cd=rnd(...T.rest)*(e.ph2?.52:boss?.78:.84)+(a.recover||0);
      const retreat=e.type=='serin'&&e.ph2&&a.c=='spin';
      if(T.dodge&&d<4&&(retreat||rnd()<T.dodge)){e.kx-=sin(ang)*16;e.kz-=cos(ang)*16;snd('roll',e)}
    }break}
   case'stag':e.ct+=dt;if(e.ct>=e.clip.dur){setSt(e,'chase');e.cd=min(e.cd,rnd(.2,.7))}break;
   case'stun':e.ct+=dt*(1+.14*RPS.length);
     if(e.ct>=e.clip.dur){
       setSt(e,'chase');e.critD=0;e.critBy=null;e.cd=RPS.length?.18:.5;
       e.poLock=RPS.length?(boss?2.5+.5*RPS.length:1.2):boss?1.5:0
     }break}
  const sx0=e.x,sz0=e.z;
  for(const q of EN){if(q===e||q.far||q.state=='dead')continue;const ax=e.x-q.x,az=e.z-q.z,m=T.r+q.T.r;if(abs(ax)>m||abs(az)>m)continue;const D=hyp(ax,az);if(D<m&&D>.01){e.x+=ax/D*(m-D)*.4;e.z+=az/D*(m-D)*.4}}
  pushP(e,PL);for(const r of RPS)if(r.ok)pushP(e,r);
  if(!depthAt(sx0)){const g1=hAt(e.x,e.z);if(g1<enemyFloorMin(e)&&g1<hAt(sx0,sz0)){e.x=sx0;e.z=sz0}}
  const mv=moveBody(e,e.mvx,e.mvz,dt,min(T.r,1.5));if(e.want>0&&mv<e.want*.35&&!(e.side>0)){e.side=.7;if(rnd()<.4)e.sd*=-1}
  // Schizzi durante il guado e annegamento se finisce comunque in acqua profonda (es. spinto da un colpo).
  if(!depthAt(e.x)&&e.y<WATER-.08){
    if(mv>dt*.4&&rnd()<dt*8)emit(e.x+rnd(-.3,.3),WATER+.04,e.z+rnd(-.3,.3),rnd(-.6,.6),rnd(.5,1.2),rnd(-.6,.6),.45,.28,.5,.75,.85,.4,2);
    if(!boss&&hAt(e.x,e.z)<enemyFloorMin(e)-.35&&e.y<WATER-.95){
      snd('splash',e);burst(e.x,WATER+.1,e.z,24,2.8,.8,.3,[.55,.88,1],2);
      return killE(e)
    }
  }
  if(bz&&e.act){const ax=e.x-bz.x,az=e.z-bz.z,D=hyp(ax,az),R=bz.r-T.r*.6;if(D>R){e.x=bz.x+ax/D*R;e.z=bz.z+az/D*R}}
  bodyFx(e,d);
  if(e.vis||boss||d<30)animate(e,dt)}
function poseG(o){const g=this.gA||0,I=HI;if(g>.02&&!this.clip){o[I.bx]=lerp(o[I.bx],-.75,g);o[I.by]=lerp(o[I.by],-.45,g);o[I.be]=lerp(o[I.be],-1.05,g)}}

/* ===== INTERAZIONI ===== */
const TIPS=[
  [0,181,'{move} per muoverti, {look} per guardarti intorno, {use} per interagire. Parla con Nera, accanto al falò.'],
  [1,168,'Tocca {roll} per schivare, tieni premuto per correre.'],
  [4,155,'Attacca con {light}. Usa {heavy} per un colpo pesante, tieni premuto per caricarlo. Se la barra lampeggia in arancione, ti manca vigore.'],
  [2,141,'Premi {lock} per agganciare. Para con {guard}. Alza lo scudo all’ultimo istante per una parata perfetta.'],
  [-6,120,'{heal} Fiaschetta · {cast} Palla di brace · {map} Mappa · {mount} Cervo'],
  [0,52,'Un falò ti cura, ti fa salire di livello e viaggiare. Ma risveglia i nemici.']
];
function findNear(){const p=PL;if(p.state!='move')return null;if(!p.swim&&critT()&&!p.mount)return{k:'crit',t:'Colpo critico'};
  for(const f of FIRES)if(hyp(p.x-f.x,p.z-f.z)<2.7)return{k:'fire',f,t:S.fires[f.id]?'Riposa al falò':'Accendi il falò'};
  for(const i of ITEMS)if(!S.f[i.id]&&hyp(p.x-i.x,p.z-i.z)<2&&abs(p.y-hAt(i.x,i.z))<2)return{k:'item',i,t:i.gear?'Raccogli · '+GEAR[i.gear].n:'Raccogli'};
  if(S.drop&&hyp(p.x-S.drop.x,p.z-S.drop.z)<2.4&&abs(p.y-hAt(S.drop.x,S.drop.z))<2.4)return{k:'drop',t:'Recupera le ceneri perdute'};
  if(!neraGone()&&hyp(p.x-NPC.x,p.z-NPC.z)<2.7)return{k:'npc',t:'Parla con Nera'};
  if(!WF('gate')&&abs(p.x)<8&&abs(p.z+92)<5)return{k:'gate',t:hasSeals()?'Apri il cancello':'Esamina il cancello'};return nearPassage(p)}
function interact(){const n=G.near;if(!n)return;
  if(n.k=='lever')pullLever(n.d);
  else if(n.k=='barred')tip('La leva si trova oltre la grata. Cerca un’altra strada.',4);
  else if(n.k=='passage')passage(n.d,n.out);
  else if(n.k=='fire'){if(inFight())return toast('Non mentre combatti',1.5);dismount();const f=n.f;if(!S.fires[f.id]){S.fires[f.id]=1;S.fire=f.id;save();snd('fireon');big('FALÒ ACCESO',f.n,2.4,'#e8b45a');burst(f.x,hAt(f.x,f.z)+.6,f.z,60,5,1.3,.4,FXD.ash,-1);PL.hp=mHP();PL.fl=mFL();PL.fp=mFP()}else restAt(f)}
  else if(n.k=='item'){const i=n.i;S.f[i.id]=1;if(i.gear&&S.pin?.gear==i.gear)delete S.pin;snd('item');if(i.k=='seed'){S.seeds++;PL.fl++}else if(i.k=='stone')S.stone++;else if(WPN[i.k])addWp(i.k);const nm=WPN[i.k]?[WPN[i.k].n,'premi {swap} per impugnarla, o sceglila a un falò']:INAME[i.k];toast(`${nm[0]}: ${nm[1]}`,4);save()}
  else if(n.k=='drop'){S.souls+=S.drop.n;toast(`Recuperate ${S.drop.n} ceneri`,2.5);burst(S.drop.x,hAt(S.drop.x,S.drop.z)+.6,S.drop.z,40,3,1,.3,FXD.ash,-1);S.drop=null;snd('item');save()}
  else if(n.k=='npc')talk();
  else if(n.k=='gate'){if(hasSeals()){if(NET.cl)send({t:'gate'});else openGate()}else{const m=[];if(!WF('beast'))m.push('la Bestia nella palude, a ovest');if(!WF('serin'))m.push('la Lama fra le rovine, a est');if(!WF('triad'))m.push('i Tre Giurati nel Chiostro a ovest del ponte');tip('Sigilli '+(3-m.length)+'/3. Cerca '+m.join(' e ')+'.',6)}}}

/* ===== TELECAMERA ===== */
const CAM={x:0,y:0,z:0,dx:0,dy:0,dz:1,d:4.6,ty:0,l:0};
function updCam(dt){const p=PL,k=G.lock;if(k&&(!canHit(k)||hyp(k.x-p.x,k.z-p.z)>38))G.lock=null;
  if(G.lock){const e=G.lock,d=hyp(e.x-p.x,e.z-p.z),a=Math.atan2(e.x-p.x,e.z-p.z);G.cy+=angDiff(G.cy,a)*(1-Math.exp(-7*dt));const h=e.y+(e.lift||0)*.5+e.T.scale*(e.T.q?.8:1.1)-p.y;G.cp+=(clamp(.3-(h-1.1)/max(d,3)*.55,-.12,.5)-G.cp)*(1-Math.exp(-5*dt))}
  G.cp=clamp(G.cp,-.65,1.2);const lg=G.boss&&G.boss.T.scale>1.5||G.lock&&G.lock.T.scale>2,hg=G.boss&&G.boss.T.scale>3.5&&!G.boss.T.q&&(!NET.on||p.inA),D=hg?9:p.swim?3.7:p.mount?6.8:lg?6.6:4.6;CAM.d+=(D-CAM.d)*(1-Math.exp(-3*dt));
  const ty=p.y+(p.state=='dead'?.7:p.swim?1.3:p.mount?2.35:1.55);CAM.ty+=(ty-CAM.ty)*(1-Math.exp(-14*dt));if(abs(CAM.ty-ty)>4)CAM.ty=ty;
  const dx=sin(G.cy)*cos(G.cp),dy=-sin(G.cp),dz=cos(G.cy)*cos(G.cp),o=G.mode=='title'?1.75:G.lock?.5:.32,tx=p.x-cos(G.cy)*o,tz=p.z+sin(G.cy)*o;
  let L=CAM.d;for(let i=1;i<=14;i++){const t=CAM.d*i/14,x=tx-dx*t,y=CAM.ty-dy*t,z=tz-dz*t;if(solidAt(x,y,z,.3)||y<hAt(x,z)+.22||depthAt(x)&&y>depthFloor(z)+5.6){L=max(.6,t-CAM.d/14);break}}CAM.l=L<CAM.l?L:lerp(CAM.l,L,1-Math.exp(-6*dt));
  let x=tx-dx*CAM.l,y=CAM.ty-dy*CAM.l,z=tz-dz*CAM.l;if(p.swim){
    if(p.y<floatY-.65)y=min(y,WATER-.24);
    else y=max(y,WATER+.28)
  }
  y=max(y,hAt(x,z)+.25);if(G.shake>0){const s=G.shake*.22;x+=rnd(-s,s);y+=rnd(-s,s);z+=rnd(-s,s);G.shake=max(0,G.shake-dt*1.6)}CAM.x=x;CAM.y=y;CAM.z=z;CAM.dx=dx;CAM.dy=dy;CAM.dz=dz}

function update(dt){G.t+=dt;S.time+=dt;tickClock(dt);const ox=PL.x,oz=PL.z;if(PL.ail&&live())tickAilments(PL,dt);updP(dt);const k=min(1,dt*8);PL.lvx=lerp(PL.lvx||0,clamp((PL.x-ox)/dt,-9,9),k);PL.lvz=lerp(PL.lvz||0,clamp((PL.z-oz)/dt,-9,9),k);
  const n={n:0};G.combat=0;for(const e of EN){if(e.state=='atk'&&!e.T.boss&&!e.far)n.n++;if(e.seen&&e.state!='dead'&&!e.far&&hyp(e.x-PL.x,e.z-PL.z)<30)G.combat++}
  const L=EN;for(const e of L.slice()){if(NET.cl)cliE(e,dt);else updE(e,dt,n);if(L!==EN)break}for(let i=EN.length-1;i>=0;i--)if(EN[i].gone)EN.splice(i,1);
  if(!NET.cl)focusBoss();
  updPrj(dt);updHz(dt);updPfx(dt);updateDepth(dt);if(!neraGone()){NPC.time+=dt;const nd=hyp(PL.x-NPC.x,PL.z-NPC.z);if(nd<60){if(nd<7)NPC.yaw=turnTo(NPC.yaw,Math.atan2(PL.x-NPC.x,PL.z-NPC.z),2*dt);animate(NPC,dt)}}
  G.near=findNear();for(let i=0;i<TIPS.length;i++){const t=TIPS[i];if(!S.f['tip'+i]&&hyp(PL.x-t[0],PL.z-t[1])<7&&G.mode=='play'){S.f['tip'+i]=1;tip(t[2],7);break}}}
