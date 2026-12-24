// Eseguito da solo.mjs nel browser. Avanza a passi fissi come aiuti.js.
const check=(condition,label)=>{if(!condition)throw Error(label)};
S=newS();S.f.elk=1;S.hour=22;toFire('start');
for(const id of BID){
  const a=ARENAS[BOSS[id].a],e=EN.find(q=>q.bid==id);
  T.go(a.x+a.r+2,a.z,-PI/2);PL.mount=1;
  hitEnemy(e,10,500);
  check(!e.seen&&!e.act&&e.hp==e.mhp&&e.po==e.maxPo,'Boss inattivo '+id);
  T.go(a.x+a.r-1,a.z,-PI/2);updP(.025);
  check(!PL.mount,'Ingresso a cavallo '+id);
  mountT();check(!PL.mount,'Richiamo del cervo '+id);
}
const e=EN.find(q=>q.bid=='veglia'),a=ARENAS.veglia;
EN=[e];T.go(a.x,a.z,PI);T.sim(.15);
check(e.act,'Attivazione Veglia');
T.go(a.x+a.r+1,a.z,-PI/2);
e.x=a.x+a.r-1;e.z=a.z;e.y=hAt(e.x,e.z);
S.wp='dual';pAtk('dagA',1);pSwing(CL.dagA.hit);
check(!e.bl&&!PL.hits.size&&!findLock(),'Mischia ed emorragia oltre il bordo');
setSt(PL,'move');S.wp='sword';
shot('arrow',e.x,e.y+1,e.z,0,0,0,40,1,.3);
pfx('quake',e.x,e.z,4,50,.02,1);
T.go(a.x+a.r-2,a.z,-PI/2);updPrj(.025);updPfx(.025);
check(e.hp==e.mhp&&e.po==e.maxPo,'Attacchi partiti da fuori');
hitEnemy(e,10,1);check(e.hp==e.mhp-10,'Colpo valido');
const hp=e.hp/e.mhp,po=e.po/e.maxPo;
for(let i=1;i<=3;i++){
  addR(i,'Test');rescale();
  check(abs(e.hp/e.mhp-hp)<1e-6&&abs(e.po/e.maxPo-po)<1e-6,'Percentuali dopo ingresso');
}
check(e.maxPo>3*e.T.poise&&e.mhp>3*e.T.hp&&e.dm>1,'Difficoltà in quattro');
hitEnemy(e,1,1000);e.ct=.3;
check(claimCrit(e,PL)&&!claimCrit(e,PL),'Un critico per stordimento');
hitEnemy(e,1,1000);
check(e.state=='stun'&&e.ct==.3&&e.critD,'Stordimento non rinnovabile');
T.sim(1.65);hitEnemy(e,1,1000);
check(e.state!='stun'&&e.poLock>0&&e.po==e.maxPo,'Recupero postura');
for(const r of RPS.slice())remR(r.pid);
rescale();check(e.maxPo==e.T.poise&&e.dm==1,'Ritorno in solitaria');

toFire('shore');EN=[];G.cy=-PI/2;T.go(-106,155,G.cy);mountT();
IN.mz=1;T.sim(6);IN.mz=0;
check(PL.swim&&!PL.mount&&abs(PL.y-floatY)<.1,'Dalla riva al nuoto');
PL.x=-144;PL.z=155;PL.vel=0;
check(!findNear(),'La Perla non si raccoglie dalla superficie');
IN.k.ShiftLeft=1;readIn(.025);T.sim(2.5);delete IN.k.ShiftLeft;readIn(.025);
check(PL.air<1&&PL.y>=hAt(PL.x,PL.z)&&findNear()?.i.id=='pearl','Immersione');
press('use');T.sim(.1);check(S.f.pearl&&mST()==112,'Premio sommerso');
IN.k.KeyF=1;readIn(.025);T.sim(2);delete IN.k.KeyF;readIn(.025);
check(abs(PL.y-floatY)<.1,'Risalita manuale');
IN.dive=1;T.sim(1);IN.dive=0;PL.air=.005;T.sim(2);
check(abs(PL.y-floatY)<.1&&PL.air>0,'Risalita senza fiato');
IN.mz=1;T.sim(7);IN.mz=0;
check(!PL.swim&&PL.x<-162,'Approdo sull’isola');
for(const id of ['neride','vark']){
  toFire('start');const a=ARENAS[id];T.go(a.x,a.z,0);
  EN=EN.filter(q=>q.bid==id);const boss=EN[0];T.sim(.2);
  updEnv(.05,1);
  check(G.boss===boss&&G.zone==(id=='neride'?5:6),'Incontro '+id);
  boss.hp=boss.mhp*.5;PL.inv=10;T.sim(1.2);
  check(boss.ph2&&HZ.length>0,'Seconda fase '+id);
  updEnv(.05,1);render(.025);check(!gl.getError(),'WebGL '+id);
  hitEnemy(boss,1e5,0);
  check(S.f[id]&&S.f[BOSS[id].tal],'Ricompensa '+id);
}
save();check(loadS()&&S.f.pearl&&S.f.talTide&&S.f.talForge,'Salvataggio');
S=newS();G.slow=1;toFire('start');
return 'ok'
