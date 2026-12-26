/* ===== Incontri lungo la via del sale e il passo boreale ===== */
ET.salter={
  n:'Salinaro',hp:190,sp:2.1,run:4.7,sight:20,poise:37,xp:185,scale:1.08,r:.4,turn:5.2,
  rest:[1,1.8],col:[1,.5,.34],
  A:[{c:'poke',s:.96,d:52,g:1.9,w:3},{c:'thrust',s:.85,d:62,m:3,r:9,g:5,w:2},
     {c:'invoke',s:.92,d:46,m:5,r:18,w:2,ev:[[.65,'broadside']]}]
};
ET.seer={
  n:'Veggente Boreale',hp:165,sp:2.1,run:4.2,sight:23,poise:33,xp:200,scale:1.1,r:.39,
  turn:5,keep:8,rest:[1.15,2.1],col:[.38,.8,1],
  A:[{c:'invoke',s:.88,d:53,m:4,r:22,w:2,ev:[[.7,'weave']]},
     {c:'invoke',s:.92,d:46,m:4,r:21,w:2,ev:[[.58,'bolt']]},{c:'spin',s:.88,d:50,r:5,g:1.2,w:2}]
};
ET.salmar={
  n:'Sàlmar, Ammiraglio dei Relitti',hp:3050,xp:4800,sp:2.55,run:5.9,poise:230,
  scale:1.91,r:.83,w:1.27,turn:3.8,rest:[.52,1.12],two:1,hyper:1,boss:1,col:[1,.43,.28],
  A:[{c:'gs1',s:.81,d:92,g:2.5,w:3,ch:1,cp:.75},
     {c:'gs2',s:.8,d:98,g:2.1,w:1.5,kb:1},
     {c:'slam',s:.8,d:120,g:2.6,kb:1,w:3,ev:[[.64,'shock']]},
     {c:'leap',s:.85,d:106,m:6,r:17,kb:1,w:2.2},
     {c:'invoke',s:.96,d:76,m:4,r:36,w:3,ev:[[.66,'broadside']]},
     {c:'invoke',s:.93,d:78,r:44,w:2.5,ph:1,ev:[[.6,'broadside']]}]
};
ET.eidra={
  n:'Eidra, Tessitrice del Gelo',hp:3150,xp:5400,sp:2.45,run:5.6,poise:190,scale:1.57,
  r:.58,turn:5.6,rest:[.48,1.02],hyper:1,boss:1,hov:.29,keep:8,blink:1,col:[.24,1,.92],
  A:[{c:'invoke',s:1.02,d:56,m:5,r:29,w:2.3,ev:[[.58,'bolt'],[.93,'bolt']]},
     {c:'spin',s:.92,d:78,r:6,w:3,g:2.4},
     {c:'invoke',s:.94,d:86,r:44,w:3.1,ev:[[.73,'weave']]},
     {c:'invoke',s:1,d:90,r:48,w:2.4,ph:1,ev:[[.66,'weave']]},
     {c:'stomp',s:1.12,d:78,r:8,w:1.8,ev:[[.58,'crescent']]}]
};
BOSS.salmar={a:'salmar',x:-288,z:6,tal:'talSalt'};
BOSS.eidra={a:'eidra',x:0,z:-289,tal:'talDawn'};
INAME.talSalt=['Nodo del Marinaio','Le schivate consumano il 20% di vigore in meno'];
INAME.talDawn=['Filo dell’Aurora','La Palla di brace costa 12 mana anziché 15'];
ITEMS.push({id:'stSalt',k:'stone',x:-287,z:-37},{id:'stDawn',k:'stone',x:65,z:-266});
SP.push(
  ['salter',-174,91],['salter',-182,97],['salter',-213,87],['salter',-266,39],
  ['salter',-280,-53],['salter',-274,-78],['wolf',-235,-137],['wolf',-238,-133],
  ['seer',-218,-199],['seer',-146,-236],['seer',-119,-265],['seer',-45,-280],
  ['seer',124,-209],['seer',86,-260],['seer',43,-280],['salter',192,144],
  // Pattuglie distanziate lungo gli accessi. Ultimo tratto libero dopo il falò.
  ['bogtusk',-217,-27],['drowned',-223,-28],['bogtusk',-251,-47],
  ['moonbow',239,-30],['knight',274,-21],
  ['guard',-49,207],['hollow',-48,216],['archer',-31,251],['penitent',-32,256],
  ['penitent',-48,303],['duskHound',-65,321],
  ['rimefang',-185,-171],['wolf',-189,-175],['rimefang',-187,-244],
  ['giant',186,-165],['hewer',217,-184],['archer',225,-186],
  ['orrery',183,208],['orrery',222,240],['wolf',217,244],['shade',213,266],
  ['salter',-284,155],['archer',-331,210],['votive',-329,216],['giant',-164,296],
  ['hollow',28,351],['penitent',103,370],['archer',108,367],['duskHound',163,328],
  ['moonbow',276,-117],['guard',274,-112]
);
ITEMS.push({id:'stWatch',k:'stone',x:-336,z:218},{id:'stCamp',k:'stone',x:104,z:362},
  {id:'stPass',k:'stone',x:272,z:-116});

// La prima bordata avanza di traverso fino al punto mirato. La seconda arriva dal lato opposto.
EV.broadside=function(e,a){
  if(NET.sup)return;
  const p=tgOf(e),dir=Math.atan2(p.x-e.x,p.z-e.z),dx=sin(dir),dz=cos(dir);
  const rows=e.bid?4:2;
  for(const side of e.ph2?[1,-1]:[1]){
    for(let i=0;i<rows;i++)for(let j=-1;j<=1;j++){
      const u=side*(rows-1-i)*3.1,v=j*3.1;
      const x=p.x+u*dz+v*dx,z=p.z-u*dx+v*dz;
      if(e.bid&&!inside(ARENAS.salmar,{x,z}))continue;
      haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.62,dl:.76+i*.19+(side<0?.94:0),d:e.dm*a.d,c:e.T.col})
    }
  }
};
// Ogni filo è una corda del cerchio dell'arena. La tessitura prende la mira una volta sola.
EV.weave=function(e,a){
  snd('cast',e);if(NET.sup)return;
  const p=tgOf(e),base=Math.atan2(p.z-e.z,p.x-e.x);
  const count=e.bid?(e.ph2?4:2):3;
  for(let i=0;i<count;i++){
    const angle=base+PI*i/count,dx=cos(angle),dz=sin(angle);
    let {x,z}=p,R=4.5;
    if(e.bid){
      const arena=ARENAS.eidra,off=(x-arena.x)*dz-(z-arena.z)*dx;
      R=Math.sqrt(max(0,arena.r**2-off**2));
      if(!R)continue;
      x=arena.x+off*dz;z=arena.z-off*dx
    }
    haz({aff:enemyAffinity[e.type],k:'thread',x,z,R,angle,width:e.bid?.94:.64,dl:1.02+(e.ph2?i%2*.52:0),d:e.dm*a.d,c:e.T.col})
  }
};
function updateFrostThread(h,p,air){
  if(h.t<h.dl)return;
  if(!h.hit){
    h.hit=1;
    const dx=cos(h.angle),dz=sin(h.angle),x=p.x-h.x,z=p.z-h.z;
    if(abs(x*dx+z*dz)<h.R+.25&&abs(x*dz-z*dx)<h.width+.18&&air<1.6)
      hurtP(h.d,null,{aff:h.aff,x:h.x,z:h.z,nb:1});
    for(let i=-h.R;i<h.R;i+=1.2){
      const X=h.x+i*dx,Z=h.z+i*dz;
      emit(X,hAt(X,Z),Z,0,6,0,.4,.7,...h.c)
    }
  }
  if(h.t>h.dl+.32)h.end=1
}
function drawFrostThread(h){
  const u=h.t/h.dl,dx=cos(h.angle),dz=sin(h.angle),w=h.width;
  const alpha=h.hit?max(0,1-(h.t-h.dl)/.32):.28+.5*u;
  const vertex=(t,q,y,v)=>{
    const x=h.x+dx*t+dz*q,z=h.z+dz*t-dx*q,k=v*alpha;
    dv(x,hAt(x,z)+y,z,h.c[0]*k,h.c[1]*k,h.c[2]*k,k*.55)
  };
  for(let t=-h.R;t<h.R;t+=2){
    const end=min(h.R,t+2);
    for(const side of [-w,w]){
      vertex(t,side,.09,1);vertex(t,0,.1,.38);vertex(end,0,.1,.38);
      vertex(t,side,.09,1);vertex(end,0,.1,.38);vertex(end,side,.09,1);
      if(h.hit){
        vertex(t,side,.12,1);vertex(end,side,.12,1);vertex((t+end)*.5,0,2.2*alpha,.8)
      }
    }
  }
}
