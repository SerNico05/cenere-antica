/* ===== Seconda fase dei guardiani ===== */
// Un solo disegno aggiuntivo per boss. Le forme crescono dalle ossa del
// modello base, che continua ad animarsi anche durante la trasformazione.
const phaseForms={};
function phaseModel(id){
  const m=new MB(1200,true);m.jit=.1;
  function branch(a,b,r,t,c,glow=0){
    m.em=glow;m.limb(a,b,r,t,5,c);m.em=0
  }
  function gem(p,r,c){
    m.em=.87;m.blob(...p,r,c,1.45,.07);m.em=0
  }
  function shard(a,b,r,rock,light){
    const c=a.map((x,i)=>lerp(x,b[i],.67));
    branch(a,c,r,r*.49,rock);
    branch(c,b,r*.51,.002,light,.8);
    branch([a[0],a[1],a[2]+r*.82],[c[0],c[1],c[2]+r*.4],r*.14,.005,light,.88)
  }
  for(const s of [-1,1]){
    m.b=1;
    if(id=='triad'||id=='triadBlade'||id=='triadFinal'){
      const last=id=='triadFinal',color=id=='triadBlade'?0xff6834:0xffe493;
      for(let j=0;j<5;j++){
        const a=.31+.296*j;
        shard([s*.15,.42,-.14],[s*sin(a)*.95,.36+cos(a)*1.17,-.41],.068,0xc89041,color);
        if(last)shard([s*.21,.26,-.16],[s*(1.42-.15*j),.34-.28*j,-.58],.128,0x7b1822,0xff4332)
      }
      if(last){
        m.b=2;shard([s*.09,.17,-.06],[s*.37,.85,-.16],.079,0xac6329,0xffca4e);
        m.b=11;branch([0,0,.32],[s*.08,0,1.84],.039,.014,0xff5322,.86)
      }
    }else if(id=='beast'||id=='fenra'){
      // Ramificazione del muschio e criniera di ghiaccio.
      const ice=id=='fenra',root=ice?0x658abb:0x54462a,tip=ice?0x90f4ff:0xb8ed43;
      m.b=0;
      for(let j=0;j<6;j++){
        const z=.42-j*.165;
        shard([s*.09,.16,z],[s*(.33+.09*cos(j)),.68-j*.051,z-.16],.115-j*.008,root,tip)
      }
      m.b=2;
      branch([s*.1,.08,0],[s*.27,.33,-.03],.072,.048,root);
      for(let j=0;j<3;j++){
        const a=[s*(.27+j*.08),.33+j*.071,-.03-j*.05];
        branch(a,[a[0]+s*.08,a[1]+.071,a[2]-.05],.051-j*.01,.04-j*.01,root);
        shard(a,[a[0]+s*.026,a[1]+.23,a[2]+.06],.043,root,tip)
      }
    }else if(id=='malcor'||id=='veglia'){
      const wood=id=='malcor'?0x661915:0x634222,leaf=id=='malcor'?0xff5420:0xd9ee6d;
      for(let j=0;j<3;j++){
        const x=s*(.38+j*.15),y=1.09-j*.25,z=-.25-j*.1;
        branch([s*.14,.36,0],[x,y,z],.085,.039,wood);
        shard([x,y,z],[x+s*.2,y+.24,z-.03],.057,wood,leaf);
        shard([x,y,z],[x-s*.05,y+.23,z+.02],.038,wood,leaf)
      }
    }else if(id=='king'||id=='gorm'||id=='vark'){
      // Placche di basalto percorse da vene incandescenti.
      const fire=id=='king'?0xffbe38:id=='vark'?0xff4014:0xff9b37;
      for(let j=0;j<4;j++){
        const a=j*.33;
        shard([s*.25,.45,-j*.07],[s*(.33+.61*sin(a)),1.09-j*.135,-.25-j*.07],.126,0x362731,fire)
      }
      m.b=s<0?4:6;
      m.blob(0,-.14,0,.117,0x332832,1.47,.14);
      for(let j=0;j<3;j++)shard([s*.06,-.22+j*.065,0],[s*.23,-.14+j*.113,-.04],.056,0x513138,fire);
      if(id=='king'){
        m.b=2;
        for(let j=0;j<3;j++)shard([s*(.03+j*.04),.23,0],[s*(.09+j*.127),.76-j*.085,-.11],.047,0xbb6820,fire)
      }
    }else if(id=='salmar'){
      // Costole di un relitto incrostate di sale.
      for(let j=0;j<4;j++){
        const y=.44-.106*j,x=s*(.84-.068*j);
        branch([s*.12,y,-.1],[x,y+.24,-.24],.104,.064,0x44202a);
        shard([x,y+.24,-.24],[x+s*.09,y+.56-j*.038,-.18],.07,0xdd955e,0xff774e);
        gem([x,y+.24,-.17],.038,0xff984d)
      }
      m.b=11;
      shard([s*.32,0,1.64],[s*.69,0,2.1],.11,0x683640,0xff975e)
    }else if(id=='nivara'||id=='serin'||id=='morwen'||id=='oswin'){
      const light={nivara:0xb792ff,serin:0x8ddaff,morwen:0xf482ff,oswin:0xffbe53}[id];
      const disc=id=='oswin'||id=='nivara';
      const p=a=>[s*sin(a)*.78,.53+cos(a)*.78,-.31];
      for(let j=0;j<14;j++){
        const a=j*PI/14;
        if(!disc&&(j<3||j>11))continue;
        const r=disc?.025:.085*sin((j-2)*PI/10);
        branch(p(a),p(a+PI/14),r,r,light,.63);
        if(j%2)gem(p(a),id=='morwen'?.091:.036,light)
      }
      if(id=='nivara'||id=='serin'){
        m.b=2;shard([s*.11,.11,0],[s*.48,.6,-.06],.064,0x7355a6,light)
      }
    }else{
      // Ali di cristallo, pinne e lame di gelo.
      const light={iriel:0x91faff,eidra:0x62ffda,neride:0x40f3eb,soren:0xbdd7ff}[id];
      const fin=id=='neride',length=id=='eidra'?1.09:id=='soren'?.76:.88;
      for(let j=0;j<6;j++){
        const a=.43+j*.263,r=length*(1-j*.044);
        const start=[s*.18,.47-.038*j,-.12],end=[s*(.24+sin(a)*r),.44+cos(a)*r,-.32-.09*j];
        shard(start,end,fin?.075:.104,fin?0x157c98:0x3e6794,light);
        if(fin&&j>0)branch(end,[s*(.24+sin(a-.26)*r),.44+cos(a-.26)*r,-.23-.09*j],.035,.035,0x61d4d7,.42)
      }
      m.b=2;shard([s*.11,.14,0],[s*.26,.55,-.15],.05,0x5782af,light)
    }
  }
  return m.done()
}

function updateForm(e,dt){
  if(!e.ph2){e.growth=0;return}
  e.growth=min(1,(e.growth||0)+dt/.84);
  const t=sstep(0,1,e.growth),g=t*(1+.035*sin(3.2*e.time));
  const b=e.formBones??=new Float32Array(e.B.length);
  for(const i of [0,1,2,4,6,11]){
    const f=i==2||i==11?sstep(.18,1,e.growth):g;
    const h=i==1?.38:i==2?.15:i==11?1.52:0;
    aff(b,i*12,e.B,i*12,0,h*(1-f),0,0,0,0,max(.001,f))
  }
}

function drawBody(u,e){
  gl.uniform4fv(u.uB,e.B);drawMesh(MESH[e.mesh]);
  if(!e.bid||!e.ph2||!e.growth)return;
  const id=e.ph3?'triadFinal':e.type;
  const form=phaseForms[id]??=phaseModel(id);
  gl.uniform4fv(u.uB,e.formBones);drawMesh(form)
}
