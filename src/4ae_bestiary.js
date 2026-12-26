/* Incontri delle sette vie e dei quattro sotterranei. Le finestre d'impatto
   sono in tempo locale della clip, come gli eventi replicati dall'host. */
const BESTIARY={
  votive:{n:'Spada Votiva',hp:138,poise:36,xp:96,shield:1,riposte:1,scale:1.04,
    A:[{c:'wardThrust',s:.9,d:44,w:2,g:1.35},{c:'slash1',s:.73,d:39,w:3,g:1.15}]},
  bogtusk:{n:'Verro del Muschio',hp:240,poise:48,xp:195,q:1,scale:1.44,r:.65,turn:4.6,run:6.4,
    A:[{c:'tuskRush',s:1,d:67,w:4,m:4.4,r:15,kb:1},{c:'swipe',s:.91,d:51,w:2,g:1.8}]},
  moonbow:{n:'Arciera del Rosone',hp:132,poise:26,xp:155,bow:1,keep:9,dodge:1,sight:24,rest:[1.4,2.1],
    A:[{c:'twinShot',s:1,d:34,w:3,r:23,ev:[[.76,'arrow'],[1.34,'arrow']]}]},
  penitent:{n:'Penitente dei Giurati',hp:275,poise:65,xp:235,two:1,scale:1.2,r:.49,turn:3.7,
    A:[{c:'vowSweep',s:1,d:67,w:4,g:1.55,ch:1,cp:1},{c:'poke',s:.82,d:49,w:1,m:4.6,r:6,g:2.4}]},
  rimefang:{n:'Zanna di Brina',hp:136,poise:25,xp:114,q:1,scale:1.19,r:.46,sp:2.8,run:7.6,turn:7,dodge:.8,
    A:[{c:'iceBound',s:1,d:49,w:3,m:3.5,r:9,ch:1,cp:1},{c:'bite',s:1.12,d:37,w:2,g:2.1,r:3.6}]},
  hewer:{n:'Spaccaroccia',hp:356,poise:83,xp:288,two:1,scale:1.44,w:1.25,r:.59,turn:3.25,run:4,hyper:1,col:[1,.62,.23],
    A:[{c:'faultBlow',s:.96,d:73,w:3,g:1.25,r:12,kb:1,ev:[[.91,'fault']]},{c:'gs1',s:.76,d:60,g:1.8,w:2}]},
  orrery:{n:'Astrolatra',hp:164,poise:30,xp:210,scale:1.09,keep:8,hov:.15,sight:22,col:[.84,.44,1],
    A:[{c:'conjunction',s:.96,d:55,w:3,m:3,r:21,ev:[[.84,'trine']]},{c:'spin',s:.81,d:48,g:.9,w:1}]},
  knell:{n:'Portatore del Vespro',hp:204,poise:52,xp:152,two:1,scale:1.18,r:.47,turn:3.7,col:[1,.72,.24],
    A:[{c:'toll',s:1,d:50,w:3,r:8,ev:[[.82,'knell']]},{c:'gs1',s:.7,d:55,g:1.3,w:3}]},
  facet:{n:'Scheggia Speculare',dual:1,hp:145,poise:27,xp:158,run:5.7,turn:6.3,dodge:1,rest:[.65,1.35],
    A:[{c:'mirrorCut',s:1,d:58,w:3,r:5.3,g:3},{c:'dagA',s:.83,d:34,g:1,w:2,ch:0,cp:.68}]},
  tinder:{n:'Seminatore di Brace',hp:158,poise:32,xp:188,scale:1.06,keep:6,rest:[1.7,2.5],col:[1,.29,.06],
    A:[{c:'sow',s:.94,d:24,w:3,m:3,r:17,ev:[[.68,'embers']]},{c:'spin',s:.85,d:49,g:1.2,w:2}]},
  pall:{n:'Custode dei Feretri',hp:242,poise:56,xp:238,scale:1.12,r:.45,shield:1,col:[.48,.9,1],
    A:[{c:'frostPike',s:1,d:52,w:3,g:1.9,ch:1,cp:1,ev:[[.58,'graveIce']]},
       {c:'poke2',s:.86,d:43,w:1,g:1.7,m:4.9,r:5.6}]}
};
for(const [id,t] of Object.entries(BESTIARY))
  ET[id]={scale:1,r:.39,turn:5,sp:1.9,run:4.7,sight:18,rest:[.95,1.75],...t};

// Nuove pose con rientro in guardia. Riutilizza i fotogrammi comuni di arco e mazza.
{
  const draw=CL.shoot.keys,smash=CL.slam.keys;
  const guard=pS({...stepR,bx:-1.05,by:-.48,be:-1.13,try:-.5,ax:-.48,ae:-2.1,wx:2.35});
  const reach=pS({...stepL,trx:.27,try:.36,ax:-1.52,ay:-.32,ae:-.08,wx:1.57,bx:-1.1,by:-.6,be:-1});
  const raised=pG({...stepR,trx:-.32,ax:-2.82,ae:-.63,wx:.47});
  const crossed=pS({...stepL,hy:-.22,trx:.26,ax:-1.56,ay:.7,ae:-.42,bx:-1.56,by:-.7,be:-.42,wx:1.48});
  const clips={
    wardThrust:clip(1.05,[[0,ST],[.25,guard],[.42,guard],[.56,reach],[.68,reach],[1.05,ST]],[.48,.64,2.85,.56]),
    tuskRush:clip(2.46,[[0,QST],[.45,Q({hy:-.19,nx:.49,hx:.12,f:-.4,fk:.75,b:-.6,bk:1.1})],
      [.76,Q({hy:-.13,nx:.46,hx:.16,f:.28,b:-.45})],[1.85,Q({nx:-.4,hx:-.38,jaw:.55})],
      [2.08,Q({hy:-.15,nx:.27,f:-.54,g:-.54})],[2.46,QST]],[.8,1.93,1.78,.78],2.2,{q:1,run:[.76,1.88],straight:1}),
    twinShot:clip(1.93,[[0,ST],[.28,draw[1][1]],[.7,draw[2][1]],[.76,draw[3][1]],
      [.95,draw[1][1]],[1.27,draw[2][1]],[1.34,draw[3][1]],[1.93,ST]],0,1.6,{aim:1.24}),
    vowSweep:clip(1.54,[[0,STG],[.39,pG({...stepR,hry:-.65,try:-.9,ax:-1.17,ay:-1,ae:-.47,wx:1.28})],
      [.77,pG({...stepR,hy:-.21,hry:-.72,try:-.8,ax:-1.38,ay:-1,ae:-.27,wx:1.39})],
      [1.06,pG({...stepL,hry:.63,try:.8,ax:-1.29,ay:.98,ae:-.32,wx:1.45})],[1.54,STG]],[.83,1.1,3.54,1.97],1.29),
    iceBound:clip(1.48,[[0,QST],[.4,CL.pounce.keys[1][1]],[.58,Q({hrx:-.24,f:-1.32,g:-.92,b:1,d:.58,jaw:.68})],
      [.88,Q({hrx:.16,f:-.75,g:-.93,b:.5,d:.46,jaw:.83})],[1.04,CL.pounce.keys[4][1]],[1.48,QST]],
      [.85,1.02,2.18,1.18],1.23,{q:1,leap:[.43,.93,1.48]}),
    faultBlow:clip(1.87,[[0,STG],[.56,raised],[.75,raised],[.91,smash[2][1]],[1.28,smash[3][1]],[1.87,STG]],[.81,.98,3.46,.74]),
    conjunction:clip(1.83,[[0,ST],[.46,pS({trx:-.14,ax:-2.52,ay:-.82,ae:-.63,bx:-2.54,by:.85,be:-.44})],
      [.85,pS({trx:-.22,nrx:-.29,ax:-2.94,ae:-.14,bx:-2.96,be:-.16,wx:1.3})],
      [1.1,CL.invoke.keys[2][1]],[1.83,ST]]),
    toll:clip(1.78,[[0,STG],[.45,pG({lx:-1.15,lk:1.35,trx:-.14,ax:-1.4,ae:-1.6,wx:.8})],
      [.67,raised],[.82,smash[2][1]],[1.25,smash[3][1]],[1.78,STG]],[.74,.9,2.96,.81]),
    mirrorCut:clip(1.03,[[0,ST],[.29,crossed],[.45,crossed],[.59,CL.dagX.keys[2][1]],
      [.72,pS({...stepR,trx:.15,ax:-1.19,ay:-1.38,ae:-.22,bx:-1.19,by:1.38,be:-.22,wx:1.44})],
      [1.03,ST]],[.5,.71,2.55,1.38],.86,{lh:1}),
    sow:clip(1.46,[[0,ST],[.42,pS({...stepL,hy:-.25,trx:.54,try:.76,bx:.23,ax:-1.1,ae:-.64})],
      [.69,pS({...stepR,trx:-.13,try:-.55,bx:-1.98,by:-.24,be:-.1,ax:-1.57,wx:1.4})],[1.46,ST]]),
    frostPike:clip(1.29,[[0,ST],[.26,guard],[.46,pS({...stepR,hy:-.23,try:-.62,bx:-1.22,ax:-.51,ae:-1.93,wx:2.33})],
      [.58,reach],[.81,reach],[1.29,ST]],[.51,.7,3.5,.46],.92)
  };
  for(const [name,c] of Object.entries(clips)){c.name=name;CL[name]=c}
}

// Le zone di danno vengono decise dall'host. Un muro o una grata interrompe il lancio.
function markGround(e,x,z){
  const y=hAt(x,z);
  if(!solidAt(x,y+.5,z,.12)&&losClear(e.x,e.y+1,e.z,x,y+.55,z))return {x,y,z,c:e.T.col}
}
Object.assign(EV,{
  fault(e,a){
    snd('slam',e);
    if(NET.sup)return;
    for(let i=0;i<5;i++){
      const r=3.35+2.25*i,m=markGround(e,e.x+r*sin(e.yaw),e.z+r*cos(e.yaw));
      if(!m)break;
      haz({aff:enemyAffinity[e.type],...m,k:'pillar',R:1.12,dl:.47+.19*i,d:e.dm*a.d*.67})
    }
  },
  trine(e,a){
    snd('cast',e);
    if(NET.sup)return;
    const p=tgOf(e);
    for(let i=0;i<3;i++){
      const t=e.yaw+i*TAU/3,m=markGround(e,p.x+1.24*sin(t),p.z+1.24*cos(t));
      if(m)haz({aff:enemyAffinity[e.type],...m,k:'pillar',R:1.36,dl:.89+.19*i,d:e.dm*a.d})
    }
  },
  knell(e,a){
    snd('slam',e);
    haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,z:e.z,r:0,R:8.6,sp:6.7,dl:.48,d:e.dm*a.d*.82,c:e.T.col,bounded:1})
  },
  embers(e,a){
    snd('fire',e);
    if(NET.sup)return;
    const p=tgOf(e),m=markGround(e,p.x,p.z);
    if(m)haz({aff:enemyAffinity[e.type],...m,k:'pool',R:1.65,life:4.25,d:e.dm*a.d})
  },
  graveIce(e,a){
    snd('cast',e);
    if(NET.sup)return;
    const p=tgOf(e),m=markGround(e,p.x,p.z);
    if(m)haz({aff:enemyAffinity[e.type],...m,k:'pillar',R:1.28,dl:1.27,d:e.dm*a.d*.86})
  }
});
