/* ===== NUOVI REGNI SOTTERRANEI: NEMICI, BOSS, EVENTI E RELIQUIE =====
   Caricato dopo 4a_state.js e prima di 4b_play.js / 4c_net.js così ET, MESH,
   INAME ed EV sono pronti prima dell'inizializzazione di rete e del mondo. */
Object.assign(MESH,{
  rootborn:human({cloth:0x2b1918,armor:0x4a2821,metal:0x8a4d2c,skin:0x4c2d26,helm:'full',plate:1,wp:'sword',rust:0x542c1d,eye:0xff7426,slag:1,skirt:0x361d1a,pad:.13}),
  frostkin:human({cloth:0x213548,armor:0x496d88,metal:0xa2cce0,skin:0x9eb8c8,helm:'hood',hood:0x274259,plate:1,wp:'spear',cape:0x2a4f6b,eye:0x9ef4ff,skirt:0x1f3447,pad:.12}),
  malcor:human({cloth:0x2c1414,armor:0x4b241d,metal:0xb8662c,skin:0x542a22,helm:'horn',w:1.22,plate:1,wp:'king',cape:0x5e1e15,eye:0xff6a1c,slag:1,skirt:0x3d1915,pad:.17}),
  soren:human({cloth:0x1e3044,armor:0x567b99,metal:0xc8e7f5,skin:0xb4cedc,helm:'crown',w:1.1,plate:1,wp:'spear',cape:0x2e5878,eye:0xa8f5ff,halo:0x9ef2ff,skirt:0x233b52,pad:.15})
});

Object.assign(ET,{
  rootborn:{n:'Arso delle Radici',hp:195,sp:1.75,run:4.6,sight:18,poise:44,xp:210,scale:1.12,r:.44,turn:4.5,rest:[.7,1.5],col:[1,.42,.12],
    A:[{c:'slash1',s:.74,d:56,w:3,g:1.4,ch:1,cp:.62},{c:'over',s:.7,d:72,w:2,g:1.8,ev:[[.42,'rootBurst']]},
       {c:'thrust',s:.74,d:64,w:2,g:3.2,r:6}]},
  frostkin:{n:'Spettro di Brina',hp:185,sp:1.95,run:5.1,sight:20,poise:38,xp:220,scale:1.08,r:.41,turn:5.4,rest:[.68,1.45],col:[.6,.94,1],
    A:[{c:'poke',s:.82,d:52,w:3,g:1.8,ch:1,cp:.65},{c:'lunge',s:.78,d:68,w:2,g:4.6,r:7.5},
       {c:'invoke',s:.92,d:48,w:2,m:4,r:18,ev:[[.65,'iceLance']]}]},
  malcor:{n:'Malcor, Cuore delle Radici',hp:2650,sp:2.2,run:5.4,poise:195,xp:3200,scale:1.52,r:.64,w:1.22,turn:4.1,rest:[.5,1.08],two:1,hyper:1,boss:1,col:[1,.42,.12],
    A:[{c:'gs1',s:.79,d:86,w:3,g:2.1,ch:1,cp:.72},{c:'gs2',s:.81,d:82,w:2,g:1.8},
       {c:'slam',s:.81,d:106,w:2.5,g:1.8,kb:1,nb:1,ev:[[.62,'rootBurst']]},
       {c:'invoke',s:.92,d:76,w:2.6,r:24,ev:[[.65,'emberCross']]},
       {c:'stomp',s:.85,d:88,w:2.4,r:22,ph:1,ev:[[.58,'rootBurst'],[.72,'emberCross']]}]},
  soren:{n:'Soren, Principe del Gelo',hp:2850,sp:2.65,run:6.5,poise:195,xp:3500,scale:1.46,r:.58,w:1.1,turn:5.5,rest:[.46,1.02],hyper:1,boss:1,dodge:.28,col:[.62,.94,1],
    A:[{c:'poke',s:.86,d:70,w:3,g:2.2,ch:1,cp:.74},{c:'spin',s:.83,d:80,w:2,g:1.7},
       {c:'lunge',s:.88,d:95,w:3.2,g:6.4,m:3.2,r:11},
       {c:'invoke',s:.94,d:68,w:2.8,r:25,ev:[[.6,'iceLance']]},
       {c:'stomp',s:.86,d:78,w:2.5,r:22,ph:1,ev:[[.56,'frostRing'],[.8,'iceLance']]}]}
});

Object.assign(INAME,{
  talRoot:['Radice Ardente','Uccidere un nemico ripristina l’8% della vita massima'],
  talMarrow:['Midollo di Brace','Gli attacchi pesanti infliggono il 15% di danno e postura in più'],
  talRime:['Corona di Brina','Sotto il 35% di vita subisci il 20% di danno in meno'],
  talShroud:['Sudario del Gelo','Uccidere un nemico ripristina +18 vigore e +6 mana']
});

Object.assign(EV,{
  rootBurst(e,a){
    snd('slam',e);
    const n=e.bid?(e.ph2?8:6):3,r0=e.bid?4.2:2.4;
    for(let i=0;i<n;i++){
      const t=e.yaw+i*TAU/n,x=e.x+sin(t)*r0,z=e.z+cos(t)*r0;
      haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.45,dl:.55+(i%2)*.18,d:e.dm*a.d*.75,c:e.T.col})
    }
    if(e.bid)haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,z:e.z,r:0,R:15,sp:8.2,dl:.45,d:e.dm*a.d*.65,c:e.T.col})
  },
  emberCross(e,a){
    snd('fire',e);
    const arms=e.ph2?6:4;
    for(let k=0;k<arms;k++){
      const t=e.yaw+k*TAU/arms+(e.ph2?PI/6:0);
      for(let j=1;j<=5;j++){
        const x=e.x+sin(t)*j*2.55,z=e.z+cos(t)*j*2.55;
        haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.35,dl:.42+j*.14,d:e.dm*a.d*.8,c:e.T.col})
      }
    }
  },
  frostRing(e,a){
    snd('roar',e);
    for(const dl of e.ph2?[.48,1.55]:[.5])
      haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,z:e.z,r:0,R:18,sp:8.6,dl,d:e.dm*a.d*.82,c:e.T.col})
  },
  iceLance(e,a){
    snd('cast',e);
    const p=tgOf(e),n=e.bid?(e.ph2?5:3):1,base=Math.atan2(p.x-e.x,p.z-e.z);
    for(let i=0;i<n;i++){
      const ang=base+(i-(n-1)/2)*.2;
      shot('moon',e.x+sin(ang)*1.1,e.y+1.5*e.T.scale,e.z+cos(ang)*1.1,ang,0,17,e.dm*a.d*.75,0,.35,{life:3,hom:e.bid?.35:0,src:e})
    }
    if(e.bid)haz({aff:enemyAffinity[e.type],k:'pillar',x:p.x,y:p.y,z:p.z,R:1.5,dl:.9,d:e.dm*a.d*.85,c:e.T.col})
  }
});

/* Effetti persistenti delle 4 nuove reliquie sotterranee. */
(()=>{
  const origHit=hitEnemy;
  hitEnemy=function(e,d,po,o={}){
    if(S.f.talMarrow&&!o.by&&o.heavy&&!o.crit){d*=1.15;po*=1.15}
    return origHit(e,d,po,o)
  };
  const origHurt=hurtP;
  hurtP=function(d,src,o={}){
    if(S.f.talRime&&PL.hp<mHP()*.35)d*=.8;
    return origHurt(d,src,o)
  };
  const origRew=reward;
  reward=function(e){
    origRew(e);
    if(PL.state!='dead'){
      if(S.f.talRoot)PL.hp=min(mHP(),PL.hp+mHP()*.08);
      if(S.f.talShroud){PL.st=min(mST(),PL.st+18);PL.fp=min(mFP(),PL.fp+6)}
    }
  }
})();
