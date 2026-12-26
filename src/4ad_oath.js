/* I Tre Giurati. Identità distinte per mira, postura e attacchi, un unico incontro. */
const oathGold=[1,.72,.24],oathRed=[1,.23,.12];
const oathPhases=['Il Coro dei Tre','Il Primo Sacrificio','Il Giurato Unico'];
const oathRoles=[
  {type:'triad',dx:-3,dz:-1},
  {type:'triadBlade',dx:1,dz:5,id:290},
  {type:'triadStaff',dx:1,dz:-7,id:291}
];
const oathBase={hp:2280,sp:2.9,run:6.3,turn:5.2,poise:105,rest:[.65,1.12],boss:1,hyper:1,xp:0};
ET.triad={...oathBase,n:'I Tre Giurati',xp:4800,scale:1.43,r:.61,poise:152,col:oathGold,two:1,
  A:[
    {c:'gs1',s:.85,d:68,g:2.6},
    {c:'thrust',s:.78,d:63,g:6.1},
    {c:'invoke',s:.97,d:47,ev:[[.74,'oathBells']]},
    {c:'spin',s:.77,d:69,g:1.6},
    {c:'leap',s:.87,d:80,kb:1,ev:[[.96,'oathPulse']]},
    {c:'thrust',s:1.04,d:58,g:7,ch:3,cp:.88},
    {c:'invoke',s:.93,d:46,ev:[[.68,'oathPulse'],[.93,'oathBells']]},
    {c:'invoke',s:.91,d:0}
  ]};
ET.triadBlade={...oathBase,oathGuard:1,n:'Kael, Ombra della Corona',scale:1.19,r:.44,run:7.6,turn:6.4,col:oathRed,
  A:[{c:'slash1',s:.87,d:43,g:2.3,ch:1,cp:.8},{c:'slash2',s:.84,d:45,g:1.9},
    {c:'thrust',s:.82,d:56,g:6.4},{c:'spin',s:.79,d:54,g:1.8}]};
ET.triadStaff={...oathBase,oathGuard:1,n:'Liora, Voce del Rintocco',scale:1.29,r:.45,col:[1,.92,.6],hov:.18,
  A:[{c:'invoke',s:.89,d:44,ev:[[.7,'oathBells']]},{c:'invoke',s:.91,d:39,ev:[[.77,'oathPulse']]}]};
const cloister=ARENAS.triad;
BOSS.triad={a:'triad',x:cloister.x+oathRoles[0].dx,z:cloister.z+oathRoles[0].dz,seal:'Sigillo del Giuramento'};
const sealIds=Object.keys(BOSS).filter(id=>BOSS[id].seal);
const sealCount=()=>sealIds.filter(WF).length;
const hasSeals=()=>sealIds.every(WF);

function oathRegalia(m,role){
  const gold=0xe6b653,light=role=='kael'?0xff6242:0xffe399;
  m.b=1;
  for(const s of [-1,1]){
    m.limb([0,.31,.18],[s*.21,.54,.11],.024,.035,5,gold);
    m.limb([s*.09,.3,.16],[0,.12,.15],.018,.021,5,gold)
  }
  m.em=1;m.blob(0,.35,.19,.065,light,1.56);m.em=0;
  m.b=2;
  if(role=='varen'){
    for(let i=-2;i<=2;i++){
      const a=i*.62;
      m.limb([.13*sin(a),.18,.13*cos(a)],[.31*sin(a),.56-.075*abs(i),.04],.06,.005,5,gold)
    }
    m.b=11;
    for(const s of [-1,1])m.limb([0,0,1.32],[s*.24,0,1.58],.068,.008,4,gold)
  }else if(role=='liora'){
    for(let i=-5;i<=5;i++){
      const t=i*.393;
      m.limb([sin(t)*.24,.15+cos(t)*.24,-.125],[sin(t)*.48,.15+cos(t)*.48,-.125],.041,.006,5,gold);
      m.em=.78;m.blob(sin(t)*.51,.15+cos(t)*.51,-.125,.034,light);m.em=0
    }
    m.b=11;
    m.limb([0,0,.7],[0,0,1.06],.24,.115,10,gold);
    m.limb([0,0,.68],[0,0,.74],.27,.23,10,0x936332);
    m.em=.95;m.blob(0,0,1.1,.079,light);m.em=0
  }else{
    for(const s of [-1,1]){
      m.limb([0,.07,.155],[s*.21,.28,.05],.058,.01,4,0xab5644);
      m.em=1;m.box(s*.062,.139,.161,.071,.02,.026,light);m.em=0
    }
    m.b=11;m.em=.9;m.box(0,.028,.75,.026,.015,.78,light);m.em=0
  }
}

Object.assign(MESH,{
  triad:human({cloth:0x471925,armor:0x512d33,metal:0xc49145,skin:0x39272c,helm:'full',plate:1,
    w:1.24,wp:'halb',cape:0x982e27,eye:0xffe6a1,skirt:0x731b1d,pad:.18,oath:'varen'}),
  triadBlade:human({cloth:0x211932,armor:0x40344c,metal:0xaf8764,skin:0x391b25,helm:'hood',hood:0x331933,
    wp:'kat',off:'dagger',cape:0x601e46,eye:0xff5836,skirt:0x26142a,pad:.08,oath:'kael'}),
  triadStaff:human({cloth:0xeee0bf,armor:0xa2723a,metal:0xe9bd63,skin:0x4c3436,helm:'hood',hood:0xffe6bc,
    wp:'staff',orb:0xffd675,cape:0xd9c699,eye:0xffffb3,skirt:0xd9bf83,pad:.07,oath:'liora'})
});

// Il segno centrale si accende per ultimo. Fino al rintocco rimangono vie di fuga tra i raggi.
EV.oathBells=(e,a)=>{
  if(NET.sup)return;
  const p=tgOf(e),n=e.ph3?6:3;
  for(let i=0;i<=n;i++){
    const t=e.yaw+i*TAU/n,r=i==n?0:4.15,x=p.x+r*sin(t),z=p.z+r*cos(t);
    if(inside(cloister,{x,z}))haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:r?1.32:1.95,dl:r?.93:1.39,d:a.d*e.dm,c:r?oathGold:oathRed})
  }
};
EV.oathPulse=(e,a)=>{
  if(NET.sup)return;
  haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,y:e.y,z:e.z,R:18,sp:10,dl:.53,d:a.d*e.dm*.78,c:oathGold})
};

function spawnOathGuard(){
  for(const {type,id,dx,dz} of oathRoles.slice(1)){
    const q=spawnE(type,cloister.x+dx,cloister.z+dz);
    q.bid='triad';q.id=id;q.yaw=PI/2;EN.push(q)
  }
}
function oathMembers(){return EN.filter(e=>e.bid=='triad'&&e.state!='dead')}
function restoreOath(b){
  b.ph3=b.turn=b.lit=b.kx=b.kz=0;b.beat=1.25;b.yaw=PI/2;
  for(const e of EN)if(e.bid=='triad'&&e!==b){
    if(G.lock===e)G.lock=null;
    e.gone=1;e.state='dead'
  }
  spawnOathGuard()
}
function dissolveOath(e,b){
  if(e.state=='dead')return;
  if(G.lock===e)G.lock=b;
  e.act=e.lift=e.lit=0;setSt(e,'dead',CL.die);e.t=1.6;
  for(let i=0;i<30;i++){
    const t=i/30;
    emit(lerp(e.x,b.x,t),lerp(e.y,b.y,t)+1.4+sin(t*PI)*1.5,lerp(e.z,b.z,t),
      (b.x-e.x)*.65,rnd(.5,1.8),(b.z-e.z)*.65,.62,.36,...e.T.col)
  }
}
// La fase viaggia anche negli aggiornamenti di stato. Un ospite che arriva a metà
// scontro può ricostruire la formazione senza aver visto i sacrifici precedenti.
function bindOath(b,phase){
  if(phase===(b.ph3?3:b.ph2?2:1))return;
  b.ph2=phase>=2;b.ph3=phase===3;
  if(phase===1)return;
  const near=inside(cloister,PL,10);
  if(near){snd('roar',b);shake(.44);groundRing(b.x,b.z,1,36,b.ph3?oathRed:oathGold,6)}
  for(const q of oathMembers()){
    if(q.type=='triadStaff'||b.ph3&&q!==b){dissolveOath(q,b);continue}
    q.ph2=1;
    if(NET.cl)continue;
    q.lift=q.kx=q.kz=q.critD=q.lit=0;q.po=q.maxPo;q.critBy=null;
    setSt(q,'chase')
  }
  if(!NET.cl){
    b.turn=0;b.beat=1.85;
    startA(b,b.T.A[7])
  }
}
function woundOath(b,d){
  const group=oathMembers();
  // Un singolo critico non può saltare il sacrificio successivo.
  const floor=b.ph3?0:Math.ceil(b.mhp*(b.ph2?.30:.65));
  const hp=max(floor,b.hp-d);
  for(const q of group)q.hp=hp;
  if(hp===0){killE(b);return true}
  if(hp===floor){bindOath(b,b.ph2?3:2);return true}
  return false
}

// Un unico tempo di attacco per il gruppo. Il compagno fuori turno si allarga
// sul fianco. Nel duetto l'affondo segue i segni di Varen con un breve ritardo.
function conductOath(b,dt){
  const group=oathMembers();
  for(const q of group)q.act=q.seen=1;
  b.turn??=0;b.beat=(b.beat??1.25)-dt;
  const solo=b.ph3,duo=b.ph2&&!solo;
  const order=solo?[0]:duo?[0,1]:[0,1,2,1,0,2];
  const lead=group[order[b.turn%order.length]]||b;
  for(const q of group)q.lit=q===lead;
  if(b.beat>0||lead.state=='atk'||lead.state=='stun')return;
  const target=pickTg(lead,0);
  if(target.state=='dead'||!inside(cloister,target))return;
  const d=hyp(target.x-lead.x,target.z-lead.z);
  const step=b.turn,blade=lead.type=='triadBlade',caster=lead.type=='triadStaff';
  let i;
  if(caster)i=d<9&&step%2?1:0;
  else if(solo)i=step%4===0?6:d>9?4:step%4===1?5:d>5?1:step%4===2?0:3;
  else if(duo&&!blade&&step%4===0)i=2;
  else{
    if(d>9)return;
    i=blade?(d>4.1?2:duo?3:0):(d>4.7?1:0)
  }
  lead.yaw=Math.atan2(target.x-lead.x,target.z-lead.z);
  startA(lead,lead.T.A[i]);b.turn++;
  b.beat=solo?1.65:duo?(blade?2.16:i===2?.8:.96):1.64
}
function moveOath(e,d,ang,dt){
  const staff=e.type=='triadStaff',melee=e.lit&&!staff;
  if(melee&&d>3.5)eMove(e,ang,e.T.run,dt,ang);
  else{
    const goal=staff?10:melee?2.6:6.2;
    const side=e.type=='triadBlade'?-1:1;
    eMove(e,ang+side*clamp(1.57+(goal-d)*.27,.28,2.88),d>goal+3?e.T.run*.82:e.T.sp,dt,ang)
  }
}

// Fili tra i tre cuori, disegnati nello stesso passaggio delle scie delle armi.
function drawOath(){
  const group=oathMembers();
  for(let i=0;i<group.length;i++){
    const a=group[i],b=group[(i+1)%group.length];
    if(a.lit||a.state=='atk')disc(a.x,a.z,a.ph3?1.55:1.04,a.ph3?oathRed:oathGold,.22,.69);
    if(a===b||group.length==2&&i)continue;
    const h=q=>q.y+(q.lift||0)+(q.T.hov||0)+1.23*q.T.scale;
    const A=h(a),B=h(b);
    for(let j=0;j<12;j++){
      const t=j/12,u=(j+1)/12;
      for(const [f,s] of [[t,-1],[u,-1],[t,1],[t,1],[u,-1],[u,1]]){
        const k=.48+.36*cos(12*f-5*G.t);
        dv(lerp(a.x,b.x,f),lerp(A,B,f)-.65*sin(PI*f)+s*.022,lerp(a.z,b.z,f),k,k*.64,k*.16,.18)
      }
    }
  }
}
