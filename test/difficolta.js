const check=(v,m)=>{if(!v)throw Error(m)};
T.start(1);EN=[];T.go(0,128,0);
IN.buf=null;IN.guard=IN.sprint=IN.mx=IN.mz=IN.heavyHeld=0;
const w=WPN[S.wp];
for(const chain of [false,true]){
  for(const [a,cost] of [['light',w.st],['heavy',w.st*1.5],['roll',rollPrice(bonuses())]]){
    setSt(PL,'move');PL.stD=1;PL.combo=0;
    if(chain){
      pAtk(w.L[0],1);PL.ct=PL.clip.cancel;PL.combo=1
    }
    PL.st=cost-1;press(a);updP(.025);hud(.025);
    check(IN.buf===a&&PL.st===cost-1&&$('#bs').classList.contains('low'),'Vigore insufficiente '+a);
    PL.st=cost;updP(.025);hud(.025);
    check(!IN.buf&&PL.st===0&&!$('#bs').classList.contains('low'),'Vigore esatto '+a);
    if(a==='roll')check(PL.state==='roll'&&PL.inv===bonuses().inv,'Schivata');
    else check(PL.state==='atk'&&PL.clip===CL[a==='heavy'?w.H:w.L[+chain]],'Attacco '+a)
  }
}
setSt(PL,'move');PL.st=0;PL.stD=1;press('heavy');
for(let i=0;i<16;i++)updP(.025);
PL.st=mST();updP(.025);
check(!IN.buf&&PL.state==='move','Comando scaduto');
PL.inv=0;PL.yaw=0;IN.guard=1;
const hp=PL.hp,block=()=>hurtP(50,{x:PL.x,z:PL.z+1},{prj:1});
for(let i=0;i<7;i++)updP(.025);
block();check(PL.hp===hp,'Parata tempestiva');
updP(.025);block();check(PL.hp<hp,'Guardia normale');
press('roll');updP(.025);
for(let i=0;i<27;i++)updP(.025);
check(PL.guard&&PL.gT>.16,'Guardia tenuta durante la schivata');
IN.guard=0;updP(.025);IN.guard=1;updP(.025);
check(PL.gT===0,'Nuova parata');IN.guard=0;

const e=spawnE('hollow',PL.x,PL.z+3);
EN=[e];e.seen=e.los=1;hitEnemy(e,1,1);
check(e.state==='stag','Prima interruzione');
const slots={n:2};
for(let i=0;i<18;i++)updE(e,.025,slots);
hitEnemy(e,1,1);check(e.state==='chase','Resistenza alle interruzioni');
e.cd=0;e.yaw=PI;e.side=0;updE(e,.025,slots);
check(e.state==='chase'&&abs(e.mvx)>1,'Aggiramento');
slots.n=1;updE(e,.025,slots);check(e.state==='atk','Attacco sul fianco');
hitEnemy(e,1,e.po);check(e.state==='stun','Rottura della postura');

const a=ARENAS.veglia;T.go(a.x,a.z,0);
const b=spawnE('veglia',a.x,a.z-6);b.bid='veglia';EN=[b];
b.hp=b.mhp*.61;updE(b,.025,slots);check(b.act&&!b.ph2,'Prima fase');
b.hp=b.mhp*.59;updE(b,.025,slots);check(b.ph2,'Seconda fase');
stunE(b);b.ct=b.clip.dur;updE(b,.025,slots);
check(!breakPoise(b,b.maxPo),'Recupero postura boss');
T.start(1);
return 'Vigore, combo, schivata, parata, aggiramento, postura e fasi OK'
