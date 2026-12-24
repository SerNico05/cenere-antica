/* Sale chiuse, corridoi e volte. Lo stesso reticolo alimenta collisioni e carta. */
function buildDepth(d){
  const m=new MB(115000),rand=RNG(d.cx),cave=d.cave,th=d.theme||(cave?'glass':'vesper');
  const roots=th=='roots',ossuary=th=='ossuary',glass=th=='glass';
  const dark=roots?0x261918:ossuary?0x1f2d3d:glass?0x293449:0x443d41;
  const stone=roots?0x4c302b:ossuary?0x7b98b0:glass?0x4c5f74:0x817570;
  const accent=roots?0xff6a20:ossuary?0x9ef0ff:glass?0x61eee8:0xffbb60;
  const metal=roots?0x9d6034:ossuary?0x8db6cc:glass?0x639390:0xb68b52;
  const lampCol=roots?[2.3,.74,.22]:ossuary?[.55,1.25,1.75]:glass?[.32,1.42,1.65]:[2.15,1.05,.44];
  const light=(x,y,z,c,r,fl=false)=>LIGHTS.push({x,y:y+depthFloor(z),z,c,r,fl});
  const detail=RNG(d.cx+42);
  const lamp=(x,z,a)=>{
    m.at(x,0,z,a);
    m.box(0,1.8,0,.24,.8,.24,0x211c23);
    m.cyl(0,1.94,.18,.12,.34,.29,7,metal);
    m.em=.96;m.cyl(0,2.2,.18,.22,.03,.57,6,accent);m.em=0;
    light(x,2.93,z,lampCol,12,true)
  };
  function shard(x,y,z,h){
    m.push(x,y,z,rand()-.5,rand()*TAU,rand()-.5);
    const r=h*.16;
    m.em=.42;m.cyl(0,0,0,r,r*.79,h*.76,5,ossuary?0x7fcde8:0x25aaca);
    m.em=.95;m.cyl(0,h*.76,0,r*.79,0,h*.24,5,accent);m.em=0;m.pop()
  }
  function rootStrand(a,b,r0,r1,glow){
    m.limb(a,b,r0,r1,5,0x2f1e1b,false);
    if(glow){m.em=.92;m.limb([a[0],a[1],a[2]+.06],[b[0],b[1],b[2]+.06],r0*.24,r1*.24,4,accent,false);m.em=0}
  }
  function wallFace(x,z,dx,dz,exit){
    // La faccia con Z positiva guarda verso il corridoio.
    const a=Math.atan2(-dx,-dz);
    m.at(x,0,z,a);
    m.box(0,4,-.44,6.12,8.4,.9,dark);
    cBox(x+dx*.33,z+dz*.33,dx?.66:3.05,dz?.66:3.05,0,18);
    if(roots){
      for(let j=0;j<4;j++)m.box(-2.25+j*1.5,3.4,-.1,1.44,6.8,.32+rand()*.18,j%2?stone:0x3a2422);
      for(const s of [-1,1]){
        rootStrand([s*2.65,-.1,.16],[s*1.55,3.2,.36],.34,.22,rand()<.7);
        rootStrand([s*1.55,3.2,.36],[s*(.5+rand()*.9),6.8,.28],.22,.11,rand()<.6)
      }
      if(!exit&&rand()<.55){
        rootStrand([-1.8,1.2,.2],[1.8,4.6,.34],.18,.12,true);
        light(x-dx,2.4,z-dz,[1.8,.52,.14],9,true)
      }
    }else if(ossuary){
      for(let row=0;row<5;row++)for(let j=0;j<3;j++)
        m.box(-2+j*2,.7+row*1.3,.02,1.96,1.26,.12+rand()*.09,row%2?stone:0x587188);
      m.box(0,.28,.16,6,.56,.44,dark);m.box(0,5.1,.15,6,.26,.42,metal);
      for(const s of [-1,1]){
        m.box(s*2.86,2.8,.22,.46,5.6,.56,0x90aec4);
        m.limb([s*2.84,5.1,.2],[s*1.35,7.0,.2],.28,.2,5,0x90aec4)
      }
      if(!exit&&rand()<.55){
        // Nicchia ossario con sarcofago di brina e stalattiti
        m.box(0,2.1,.22,2.7,3.1,.18,0x16222f);
        m.box(0,.62,.42,2.1,.72,.68,0x67839c);
        m.box(0,1.02,.42,2.24,.14,.74,0x9cb9cf);
        for(let i=-2;i<=2;i++)m.blob(i*.34,1.24,.34,.11,0xd8e4ec,.9);
        for(let i=-1;i<=1;i++){m.em=.55;m.cyl(i*.75,3.55,.26,0,.12,.75,5,accent);m.em=0}
      }
    }else if(glass){
      for(let j=0;j<5;j++){
        const w=.85+rand()*.35,h=5.8+rand()*2.5;
        m.cyl(j*1.3-2.6,-.3,-.38,w,w*.78,h,6,j%2?stone:0x38435a)
      }
      m.blob(0,6.9,-.6,3.55,dark,.53);
      if(rand()<.6){
        for(let i=0;i<5;i++)shard((rand()-.5)*2.8,-.25,.4,rand()*2.5+.7);
        light(x-dx,1.8,z-dz,[.12,.62,.94],8)
      }
    }else{
      for(let row=0;row<6;row++)for(let j=0;j<3;j++)
        m.box(-2+j*2,.55+row*1.15,.02,1.97,1.12,.14+rand()*.13,row%3?stone:0x6a6261);
      m.box(0,.27,.15,6,.55,.44,dark);m.box(0,4.87,.14,6,.3,.44,metal);
      for(const s of [-1,1]){
        m.box(s*2.88,2.65,.21,.45,5.3,.55,0x9b8a77);
        m.box(s*2.88,4.7,.32,.72,.44,.77,stone);
        m.limb([s*2.85,4.98,.2],[s*1.65,6.85,.2],.33,.24,5,stone)
      }
      if(rand()<.45&&!exit){
        for(const s of [-1,1]){
          m.box(s*1.36,1.99,.23,1.12,2.78,.17,0x39343a);
          m.box(s*1.36,2.25,.36,.15,1.85,.16,metal);
          m.box(s*1.36,2.63,.37,.75,.14,.16,metal);
          m.box(s*1.36,.63,.36,1.54,.18,.66,stone)
        }
      }
    }
    if(!exit){
      for(let j=0;j<7;j++){
        const X=detail()*5-2.5,Z=detail()*.82+.6,s=.09+detail()*.24;
        m.push(X,.018,Z,0,detail()*PI);
        m.box(0,0,0,s,s*.48,s*.76,roots?0x3b2421:ossuary?0x84a5bd:glass?0x537993:0x62544b,.65);
        m.pop()
      }
      if(roots){
        m.em=.72;m.box(0,.018,1.02,5.6,.024,.18,accent);m.em=0
      }else if(ossuary){
        m.box(0,.012,1.05,6,.026,.32,0x354d63);
        m.em=.45;m.box(0,.028,1.05,6,.014,.06,accent);m.em=0
      }else if(!glass){
        m.box(0,.01,1.05,6,.026,.29,0x44333b);
        for(const z of [.94,1.16])m.box(0,.031,z,6,.014,.028,metal);
        const X=detail()>.5?2.36:-2.36;
        for(let i=0;i<3;i++){
          const h=.14+detail()*.41;
          m.cyl(X+i*.14-.14,0,.68,.054,.047,h,5,0xd7b375);
          m.em=1;m.cyl(X+i*.14-.14,h,.68,.05,0,.13,4,0xffcb70);m.em=0
        }
      }else if(detail()<.55){
        for(let i=0;i<5;i++){
          const X=i*.53-1.6;
          m.em=.57;
          m.limb([X,.025,.75+(i%2)*.5],[X+.53,.025,1.25-(i%2)*.5],.035,.023,4,0x33b2c3);
          m.em=0
        }
      }
    }
    if(exit){
      m.box(0,1.9,.85,3.6,4,.36,0x352826);
      for(const s of [-1,1]){
        m.box(s*1.86,2,.9,.45,4,.7,metal);
        for(let j=0;j<3;j++)m.box(s*.84,.55+j*1.45,1.1,1.6,.1,.1,metal)
      }
      m.box(0,4,.88,4.25,.46,.85,metal);
      m.em=1;
      for(const s of [-1,1])for(let i=0;i<3;i++)
        m.limb([s*.62,1.42+i*.48,1.2],[0,1.77+i*.48,1.2],.05,.05,5,0xffdc98);
      m.em=0;light(x-dx*2,2.5,z-dz*2,[1.6,1.26,.78],8)
    }else if(rand()<.31)lamp(x-dx*.81,z-dz*.81,a)
  }
  function veil(x,z,dx,dz){
    d.veil={x,z,dx,dz};
    m.at(x,0,z,Math.atan2(-dx,-dz));
    m.box(0,5.75,0,6.15,4.5,.65,dark);
    for(const s of [-1,1])m.box(s*2.5,1.9,0,1,4.15,.65,stone);
    // Un drappo, cascata, radici o velo di brina nasconde il varco senza bloccare il passaggio.
    const cloth=new MB(1400);
    cloth.at(x,0,z,Math.atan2(-dx,-dz));
    for(let i=-6;i<=6;i++){
      const l=3.45-rand()*.23;
      cloth.em=roots?.32:ossuary?.48:glass?.38:.05;
      const col=roots?(i%2?0x4a2219:0x782c16):ossuary?(i%2?0x72b6d6:0xaadff5):glass?(i%2?0x287a95:0x58b8c2):(i%2?0x952636:0x742235);
      cloth.box(i*.31,3.6-l*.5,.1*sin(i*2),.34,l,.19,col);
      cloth.em=.88;cloth.box(i*.31,3.72-l,.1*sin(i*2),.32,.055,.23,roots?0xff8d3a:ossuary?0xd6f8ff:0xffda75);cloth.em=0
    }
    cloth.box(0,3.63,0,4.45,.21,.49,metal);
    cloth.em=.77;
    for(const s of [-1,1])for(const t of [-1,1])
      cloth.limb([s*.56,1.94,.27],[0,1.94+t*.86,.27],.055,.055,5,roots?0xff9442:ossuary?0xcff7ff:0xffda75);
    d.curtain=cloth.done();
    m.em=0;light(x-dx*1.6,2,z-dz*1.6,roots?[1.8,.7,.22]:ossuary?[.6,1.3,1.8]:[1.2,.89,.54],7)
  }
  for(const {i,j,x,z,k,across} of d.cells){
    m.at(x,0,z);
    m.box(0,-.35,0,6.02,.58,6.02,dark);
    if(roots){
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
        m.box(a*2,-.12,b*2,1.96,.24,1.96,rand()<.48?0x3a2625:0x2e1e1e);
      if((i+j)%2==0){
        rootStrand([-3,6.4,-2],[3,6.7,2],.26,.22,true);
        rootStrand([-2,6.6,2.8],[2.5,6.3,-2.5],.22,.16,false)
      }
      if((i+j)%3==0)light(x,3.8,z,[1.95,.62,.18],11,true)
    }else if(ossuary){
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
        m.box(a*2,-.12,b*2,1.97,.24,1.97,rand()<.5?0x5c758c:0x4b6378);
      m.box(0,6.82,0,6.06,.3,.4,0x85a3ba);
      m.box(0,6.82,0,.4,.3,6.06,0x85a3ba);
      if((i+j)%3==0){
        m.em=.72;m.cyl(0,5.4,0,0,.38,1.5,6,accent);m.em=0;
        light(x,4.1,z,[.6,1.15,1.65],11)
      }
    }else if(glass){
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
        const X=a*2,Z=b*2;
        m.C=null;
        const col=rgb(rand()<.45?0x48586a:0x526074);
        m.tri([X-1,0,Z-1],[X-1,0,Z+1],[X+1,0,Z-1],col);
        m.tri([X+1,0,Z-1],[X-1,0,Z+1],[X+1,0,Z+1],col);
      }
      m.blob(0,8.5,0,4.05,dark,.45);
      for(let v=0;v<4;v++)m.cyl(rand()*5-2.5,5.3+rand(),rand()*5-2.5,0,.84,2.8,6,stone)
    }else{
      for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)
        m.box(a*2,-.12,b*2,1.976,.24,1.976,rand()<.52?0x716969:0x635e5c);
      m.box(0,6.82,0,6.06,.32,.42,stone);
      m.box(0,6.82,0,.42,.32,6.06,stone);
      if((i+j)%3==0){
        m.cyl(0,4.6,0,.04,.04,2.3,5,dark);
        m.cyl(0,4.36,0,.48,.21,.27,7,metal);
        m.em=.87;m.cyl(0,3.96,0,.19,.32,.45,6,accent);m.em=0;
        light(x,3.76,z,[1.65,.84,.32],10)
      }
    }
    m.box(0,7.44,0,6.05,.95,6.05,dark);
    if(k=='^'){
      if(across)m.at(x,0,z,PI/2);
      m.box(0,.022,0,4.7,.05,2.2,0x28232a);
      for(let b=-1;b<=1;b++)m.box(0,.06,b*.83,4.65,.055,.08,metal);
      for(let a=-5;a<=5;a++)m.box(a*.45,.058,0,.08,.04,2.26,metal)
    }
    if(k=='S'||k=='t'){
      m.cyl(0,0,0,.88,.62,.22,8,dark);m.cyl(0,.22,0,.62,.72,.18,8,metal);
      if(k=='S')light(x,1.7,z,ossuary?[.7,1.4,1.9]:roots?[2,.8,.25]:[1.7,1.2,.5],9)
    }
    for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const next=d.rows[j+dz]?.[i+dx]||'#',X=x+dx*3,Z=z+dz*3;
      if(next=='#')wallFace(X,Z,dx,dz,k=='O'&&dz==1);
      else if(!secretTile(k)&&secretTile(next))veil(X,Z,dx,dz)
    }
  }
  const {x,z}=d.arena;
  m.at(x,0,z);
  for(let j=0;j<32;j++){
    const a=TAU*j/32,X=sin(a),Z=cos(a);
    m.push(0,0,0,0,a);
    m.box(0,.022,13.43,2.69,.035,.28,metal);
    m.em=.71;m.box(0,.05,13.46,2.4,.035,.055,accent);
    m.box(0,.052,12.88,.085,.035,j%4?.31:.87,accent);m.em=0;
    if(j%8==4){
      m.cyl(0,0,17,.83,.5,7.1,7,stone);
      if(roots){
        rootStrand([0,0,16.4],[0,7.2,14.8],.45,.2,true);
        rootStrand([-.9,0,16.6],[.9,4.5,16.1],.22,.12,true)
      }else if(ossuary){
        for(let l=-1;l<=1;l++)shard(l*.55,0,16.2,4.4-abs(l)*.9);
        m.box(0,3.8,16.3,1.8,4.6,.15,0x27455e)
      }else if(glass)for(let l=-2;l<=2;l++)shard(l*.44,0,16.3,4-abs(l));
      else{
        m.box(0,3.75,16.24,2.3,5.2,.17,0x852d32);
        m.box(0,3.75,16.13,.14,3.8,.12,metal);
        m.box(0,4.5,16.11,1.43,.14,.12,metal)
      }
      light(x+X*14,2.7,z+Z*14,roots?[2.2,.68,.2]:ossuary?[.55,1.35,1.95]:glass?[.32,1.44,1.92]:[1.9,.89,.32],15)
    }
    m.pop()
  }
  light(x,4,z,roots?[1.8,.62,.22]:ossuary?[.55,1.05,1.55]:glass?[.3,.89,1.22]:[1.4,.94,.55],16);
  // Rampa dall'uscita al primo bivio.
  for(let i=0;i<m.n;i++)m.f[i*5+1]+=depthFloor(m.f[i*5+2]);
  const f=d.hearth;FIRES.push(f);buildFire(f,m.at(f.x,hAt(f.x,f.z),f.z));
  d.mesh=m.done()
}
for(const d of DEPTHS)buildDepth(d);
