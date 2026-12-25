const sanctuaryNames={
  beast:'Santuario delle Radici Marce',serin:'Cattedrale Spezzata della Luna',triad:'Abbazia del Giuramento',
  veglia:'Memoriale delle Ventidue Spade',fenra:'Tana delle Zanne',gorm:'Cava del Titano',morwen:'Cerchio delle Sfere'
};
function sanctuaryAt(x,z,previous){
  for(const id in sanctuaryNames){
    const a=ARENAS[id],dx=x-a.x,dz=z-a.z;
    // Un margine di uscita evita di ripetere il titolo sul confine.
    const r=a.r+(id=='veglia'?4:14)+(previous===id?6:0);
    if(dx*dx+dz*dz<r*r)return id
  }
  return null
}

/* Architetture delle arene. L'asse Z locale punta verso il sentiero d'ingresso. */
function buildSanctuaries(){
  const rand=RNG(80617),range=(a,b)=>a+(b-a)*rand(),sides=[-1,1];
  const bronze=0xb6884a,iron=0x332d32,ash=0x645853;
  function site(id,yaw){
    const a=ARENAS[id],c=cos(yaw),s=sin(yaw);
    function pos(u,v){return [a.x+c*u+s*v,a.z-s*u+c*v]}
    function base(u,v,r,h,angle=0){
      const [x,z]=pos(u,v);
      cCirc(x,z,r,h);occ(x,z,r+2,.65);mapTowers.push({x,z,r});
      return M(x,z,yaw+angle)
    }
    function glow(u,v,h,color,r=10){
      const [x,z]=pos(u,v);
      LIGHTS.push({x,z,y:hAt(x,z)+h,r,c:color,sub:1})
    }
    return {a,pos,base,glow}
  }
  function path(m,p,w,end,col,n=6){
    for(let i=1;i<p.length;i++){
      const radius=k=>lerp(w,end,k/(p.length-1));
      m.limb(p[i-1],p[i],radius(i-1),radius(i),n,col,false);
      if(i<p.length-1)m.blob(...p[i],radius(i),col,1,.04)
    }
  }
  function hoop(m,r,t,col,n=32){
    const p=i=>[r*cos(i*TAU/n),r*sin(i*TAU/n),0];
    for(let i=0;i<n;i++)m.limb(p(i),p(i+1),t,t,5,col,false)
  }
  // Intarsi orizzontali su plateau piani. Le interruzioni lasciano visibile il suolo.
  function inlay(id,r,w,col,parts,em=0){
    const a=ARENAS[id],m=M(a.x,a.z),n=parts*6;
    m.C=null;m.em=em;
    const p=(i,d)=>[sin(i*TAU/n)*d,.045,cos(i*TAU/n)*d],ink=rgb(col);
    for(let i=0;i<n;i++){
      const j=i+(i%6==5?.68:1);
      m.quad(p(i,r),p(i,r+w),p(j,r+w),p(j,r),ink)
    }
    m.em=0
  }

  function paving(id,layers,colors,missing){
    const a=ARENAS[id],m=M(a.x,a.z);
    const p=(b,d)=>[sin(b)*d,.023,cos(b)*d];
    m.C=null;
    for(let i=0;i<layers;i++){
      const n=8+i*6,r=i*2;
      for(let j=0;j<n;j++){
        if(rand()<missing*i/layers)continue;
        const u=(j+i*.5)*TAU/n,v=u+TAU/n-.035/(r+2);
        m.quad(p(u,r+.04),p(u,r+2),p(v,r+2),p(v,r+.04),rgb(colors[Math.floor(rand()*colors.length)]))
      }
    }
  }

  // Santuario delle Radici Marce. Due ceppi si ricongiungono sopra il seme.
  {
    const yaw=Math.atan2(48,34),{a,pos,base,glow}=site('beast',yaw);
    const bark=0x493122,wood=0x715031,moss=0x60702b,stone=0x696549,seed=0xc0fc58;
    function tendrils(m,x,y,z,n){
      for(let j=0;j<n;j++){
        const u=x+range(-1.3,1.3),v=z+range(-1,1),h=range(1.4,5.8);
        m.wd=.15;
        m.limb([u,y,v],[u+.25,y-h,v],.11,.025,4,moss);
        if(j%3==0){m.em=.78;m.blob(u+.25,y-h,v,.14,seed,1.8);m.em=0}
        m.wd=0
      }
    }
    for(const s of sides){
      const m=base(s*8,-27,4.1,28);
      path(m,[[0,-2,0],[s,7,0],[0,13,1],[-s*5,19,0],[-s*10,21,0],[-s*14,28,2]],4.6,.24,bark,9);
      for(let j=0;j<7;j++){
        // Controforti vivi e radici affioranti alla base del tronco.
        const b=j*TAU/7,u=cos(b),v=sin(b);
        path(m,[[u*2,11,v*2],[u*3,5,v*3],[u*4,1.1,v*4],[u*6,-.4,v*6]],1.3,.15,wood);
        const t=range(13,20),X=s*range(6,14),Z=range(-7,7),Y=t+range(5,11);
        path(m,[[0,t-4,0],[X*.55,t,Z*.4],[X,Y,Z],[X+s*4,Y+2,Z+1]],1.56,.12,bark);
        m.blob(X,Y,Z,range(3,6),j%2?0x485424:0x68732b,.46,.32);
        tendrils(m,X,Y,Z,4)
      }
      tendrils(m,-s*4,18,2,7);
      path(m,[[-s*6,20,1],[-s*9,16,2],[-s*12,12,2],[-s*10,8,2],[-s*8,6,2]],.84,.12,wood);
      for(let i=0;i<8;i++){
        const y=2+i*.68,x=sin(i*2.7)*2;
        m.blob(x,y,3.8,.85,0xb4692c,.25);m.em=.64;m.blob(x,y-.13,3.8,.69,0xf6c252,.18);m.em=0
      }
    }
    const heart=M(...pos(0,-25),yaw);
    heart.cyl(0,13,0,.24,.63,6,7,bark);
    heart.push(0,11,0);hoop(heart,4.5,.2,bronze);
    heart.em=1;heart.blob(0,0,0,1.62,seed,1.87,.08);heart.em=0;
    for(let j=0;j<7;j++){
      heart.push(0,0,0,0,j*TAU/7);
      path(heart,[[0,-3,0],[1.55,-1,0],[1.8,1,0],[0,3.25,0]],.28,.08,wood);heart.pop()
    }
    heart.pop();glow(0,-23,11,[.53,1.4,.15],18);
    // Pili votivi invasi da radici. Una coppia più alta segna la soglia.
    for(const s of sides)for(let i=0;i<6;i++){
      const angle=s*(.38+i*.39),u=27*sin(angle),v=27*cos(angle),h=i?range(5,13):15;
      const m=base(u,v,1.85,h+1,angle);
      m.box(0,1,0,4,3.2,4,stone,.83);
      m.box(0,h/2,0,2.7,h,2.7,stone,.73);
      m.box(0,h,0,3.5,.9,3.5,stone);m.blob(0,h+.5,0,2.25,moss,.45);
      for(let j=0;j<2;j++){
        const p=[];
        for(let k=0;k<=11;k++){const t=k*.57+j*PI;p.push([1.62*cos(t),k*h/11,1.62*sin(t)])}
        path(m,p,.49,.19,j?wood:bark,5)
      }
      tendrils(m,0,h,-1.3,5);
      if(!i){
        path(m,[[0,0,0],[s,8,0],[-s*3,13,0],[-s*9,15,0],[-s*13,14,0]],2,.45,bark);
        tendrils(m,-s*6,14,0,6);
        for(const d of [32,42,49]){
          const [x,z]=pos(s*5.7,d);
          brazier(x,z,[.58,1.25,.25],1.7)
        }
      }
    }
    paving('beast',10,[0x656445,0x646846,0x5b583b,0x686044],.45);
    for(const r of [7,18,19])inlay('beast',r,.28,stone,9);
    const floor=M(a.x,a.z,yaw);
    for(let i=0;i<13;i++){
      floor.push(0,0,0,0,i*TAU/13);
      path(floor,[[0,-.17,23],[.5,-.05,19],[-1,0,16],[0,0,range(8,14)]],.36,.035,wood,5);
      floor.pop()
    }
  }

  // Memoriale delle Ventidue Spade. Quattro varchi mantengono aperta la piana.
  {
    const {base,pos}=site('veglia',0);
    for(const s of sides)for(const d of sides){
      const angle=Math.atan2(s,d),m=base(19*s,19*d,2,14,angle);
      m.box(0,.35,0,4.2,1.9,4.2,ash,.86);m.box(0,1.7,0,3.55,1.3,3.55,0x423e3e);
      m.box(0,2.4,0,3.8,.25,3.8,bronze);
      // Lame conficcate nei plinti. Il filo chiaro è rivolto all'interno.
      m.box(0,5.75,0,.62,6.65,.43,0xabb7bb,2.65);
      m.box(0,5.75,-.39,.14,6.65,.1,0x555460,2);
      m.box(0,9.1,0,4.8,.5,.75,bronze,.93);
      m.cyl(0,9.25,0,.35,.27,2.92,8,iron);m.blob(0,12.4,0,.59,bronze);
      for(const q of sides){
        m.push(q*2,8.52,-.08,0,0,q*.18);m.wd=.22;
        m.box(0,-2.4,0,.9,5.8,.08,0x952b23);m.box(0,-4.9,0,.91,.2,.1,bronze);m.wd=0;m.pop()
      }
      const [x,z]=pos(26*s,8*d);brazier(x,z,[1.6,.59,.22],2.35)
    }
    paving('veglia',9,[0x88765e,0x897158,0x796a5a],.57);
    for(const r of [6,17,17.7])inlay('veglia',r,.21,0xaa895b,22)
  }

  // Tana delle Zanne. La volta d'ossa resta alta sopra il terreno di combattimento.
  {
    const {base,glow}=site('fenra',Math.atan2(40,32)),bone=0xcabda6,snow=0xdde9f3;
    const skull=base(0,-26,4.5,15);
    skull.blob(0,6,-1,6,bone,1.32,.08);skull.blob(0,11,-1,5.1,snow,.52,.09);
    skull.box(0,4,3.2,5.2,4,5.6,bone,.78);
    skull.box(0,4.6,6,2.4,1.7,1.1,0x443f44,.54);
    for(const s of sides){
      skull.blob(3.1*s,7.8,3.7,1.87,0x3c393c,.83,.03);
      skull.em=.88;skull.blob(3.1*s,7.6,5.35,.35,0x6ddfff,1.2);skull.em=0;
      skull.limb([s,8.55,5],[5.3*s,10,3.6],.58,.85,6,bone);
      path(skull,[[1.97*s,3.3,5.1],[2.5*s,1.9,5.2],[2.1*s,.12,5]],.64,.055,0xffefd0);
      path(skull,[[4*s,9,0],[7*s,13,-1],[9*s,17,-4],[8*s,21,-6]],1.75,.09,bone);
    }
    for(const s of sides){
      for(let j=0;j<7;j++){
        const a=.38+j*.37,x=26*sin(a)*s,z=26*cos(a),h=range(9,16);
        const m=base(x,z,1.31,h,s*a);
        path(m,[[0,-1,0],[0,h*.36,-.3],[0,h*.71,-1.7],[0,h*.94,-4.5],[0,h,-8]],1.36,.1,bone);
        m.limb([0,h+.16,-8],[0,h*.94+.21,-4.4],.08,.41,5,snow);
        for(let i=0;i<4;i++)m.cyl(range(-.28,.28),h*.94-range(1.6,3),-4.9-i*.53,.01,.23,3,5,0x8bc4e7);
        m.blob(0,.38,0,2,snow,.52)
      }
    }
    glow(0,-19,7,[.35,.85,1.65],13)
  }

  // Cava del Titano. Il volto incompiuto emerge dai gradoni fra due argani.
  {
    const {base,glow}=site('gorm',Math.atan2(-47,29));
    const granite=0x786f63,slate=0x464145,wood=0x5c3622;
    const face=base(0,-29,5.2,25);
    face.box(0,10,0,12,23,9,granite,.88);face.box(0,17,0,13,5,10,slate);
    face.box(0,19.5,0,13.3,.55,10.3,bronze);
    face.box(0,10,5.3,2.7,6,2.4,granite,.49);
    face.box(0,5,4.7,6,3,1.3,slate,.85);
    for(const s of sides){
      face.push(s*3,13,4.7,0,0,s*.17);
      face.box(0,0,0,4.5,2.1,.45,iron);
      face.em=1;face.box(0,-.2,.26,3.15,.42,.23,0xff9a27);face.em=0;
      face.box(0,1.18,.25,5,1.5,1.84,granite);face.pop();
      face.box(s*4,8,4,2.7,6,2.9,granite);
      for(let j=0;j<3;j++)face.box(s*(j*1.1+.55),2.3,5,1,5.2-j*.88,1.1,granite);
    }
    for(const s of sides){
      for(let i=0;i<3;i++){
        const h=range(12,21),m=base(s*(8+4.4*i),-27+i*2.7,2.3,h);
        m.cyl(0,-2,0,3.5,2.6,h+2,6,i%2?granite:slate);
        m.cyl(0,h,0,2.7,2.42,.5,6,0xcacdd0)
      }
      const m=base(28*s,4,1.75,18,-s*PI/2);
      m.box(0,.85,0,3.8,3.5,3.8,slate,.9);
      m.box(0,9,0,1.55,16,1.55,wood);m.box(0,15,3,1.15,1.22,15,wood);
      m.limb([0,8,0],[0,15,7],.52,.52,6,wood);
      for(let j=0;j<4;j++)m.box(0,3+j*4,0,1.73,.54,1.73,iron);
      m.box(0,13.6,-3.15,2.6,2.7,2.1,granite);
      for(const q of sides){
        m.limb([q*.65,16.9,0],[q*.65,15,9],.09,.09,5,iron);
        m.limb([q*.52,15,9],[q*1.44,9.6,9],.12,.12,6,iron);
        for(let j=0;j<9;j++)m.box(q*(.56+.1*j),14.6-j*.6,9,.35,.18,.38,bronze)
      }
      m.box(0,8.5,9,3.6,2.6,3.6,granite);
      for(const q of sides)m.box(1.4*q,8.5,9,.3,2.76,3.68,iron)
    }
    glow(0,-22,13,[1.5,.5,.1],13)
  }

  // Cerchio delle Sfere. La meridiana è visibile fra le colonne dal falò a ovest.
  {
    const {a,base,glow}=site('morwen',-PI/2),purple=0xcf74ff,obsidian=0x382f46;
    const m=base(0,-26,3.4,9);
    m.cyl(0,-1,0,4,3,4,10,obsidian);m.cyl(0,3,0,3.3,1.8,2,10,bronze);
    m.cyl(0,5,0,1.7,.6,3,8,obsidian);
    m.push(0,13,0);m.em=.85;m.blob(0,0,0,2.28,purple,1,.04);m.em=0;
    for(let i=0;i<4;i++){
      m.push(0,0,0,i*.68,i*.5,i*.28);hoop(m,5+i*.72,.16,bronze,40);
      for(let j=0;j<12;j++){
        m.push(0,0,0,0,0,j*PI/6);m.box(5+i*.72,0,0,j%3?.55:1.04,.18,.31,bronze);
        if(j%3==0){m.em=.78;m.blob(5.62+i*.72,0,0,.35,0xffdb99);m.em=0}
        m.pop()
      }
      m.pop()
    }
    m.pop();glow(0,-23,13,[1.1,.34,1.6],19);
    for(const s of sides)for(let i=0;i<5;i++){
      const b=s*(.43+i*.51),h=i%2?7:11;
      const ob=base(26*sin(b),26*cos(b),1.6,h+3,b);
      ob.cyl(0,-1,0,1.85,.89,h,6,obsidian);
      ob.cyl(0,h-1,0,1.11,1.11,.48,6,bronze);
      ob.em=.87;ob.cyl(0,h-.51,0,.08,.71,1.3,5,purple);
      ob.cyl(0,h+.79,0,.71,0,2.5,5,purple);ob.em=0
    }
    paving('morwen',9,[0x5f536c,0x5e5364,0x544e61],.04);
    for(const r of [4,11.8,13,17])inlay('morwen',r,.18,0xe29deb,12,.54);
    const floor=M(a.x,a.z);
    floor.em=.55;
    for(let j=0;j<8;j++){
      floor.push(0,0,0,0,j*PI/4);
      for(const s of sides)floor.limb([0,.055,12],[s*2.8,.055,2.8],.045,.04,4,0xffcb95);
      floor.pop()
    }
    floor.em=0
  }
}

// Lucciole nelle radici e astri in orbita. Il tempo è quello della simulazione.
function drawSanctuaryFx(){
  const time=G.t;
  for(const id of ['beast','morwen']){
    const a=ARENAS[id],dx=a.x-CAM.x,dz=a.z-CAM.z;
    if(dx*dx+dz*dz>95*95)continue;
    const swamp=id=='beast',h=hAt(a.x,a.z),n=swamp?66:9;
    for(let i=0;i<n;i++){
      const t=time*.36+i*2.4,r=swamp?20+sin(i*31)*4:4.7+cos(i)*1.6;
      const x=a.x+(swamp?r*cos(i*2.4)+sin(t):26+r*sin(t)*.5);
      const z=a.z+(swamp?r*sin(i*2.4)+cos(t):r*cos(t));
      const y=h+(swamp?3+sin(t*3)*1.8+cos(i):13+r*sin(t)*.86);
      const k=.58+.37*sin(t*5),w=(swamp?.1:.34)*k;
      for(let j=0;j<4;j++){
        const point=b=>dv(x+CAMR[0]*w*cos(b),y+w*sin(b),z+CAMR[2]*w*cos(b),0,0,0,0);
        dv(x,y,z,swamp?.7*k:k,swamp?k:.65*k,swamp?.15*k:k,.25*k);
        point(j*PI/2);point((j+1)*PI/2)
      }
    }
  }
}
