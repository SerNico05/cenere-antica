/* ===== Saline di Mirra e Alture dell’Aurora ===== */
// Riserva anche lo spazio per le memorie, gli oggetti e gli accessi alle profondità.
const frontierClear=[
  [-342,-130,7],[331,-22,7],[-224,-290,6],[270,-262,6],[253,305,6],
  [246,-238,7],[223,296,7],[-205,-264,7],
  [-332,214,17],[104,370,17],[276,-116,16],
  [-284,10,31],[-221,91,7],[-257,57,7],[-289,-34,8],[0,-283,34],
  [-132,-255,7],[-76,-290,7],[69,-265,10],[233,136,9],[112,-248,9]
];
function saltCrystals(x,z,s){
  const m=M(x,z,rr(-PI,PI),s,-.28);
  for(let i=-1;i<=1;i++){
    const h=i?rr(.8,2):rr(1.7,3.8);
    m.push(i*.35,0,rr(-.25,.25),rr(-.38,.38),0,-i*.38);
    m.cyl(0,0,0,.37,.31,h,5,i?0xf9bcac:0xdd745f);
    m.em=.42;m.cyl(0,h,0,.31,0,.54,5,0xffdbbf);m.em=0;m.pop()
  }
  occ(x,z,s*1.6,.33);
  if(s>.66)cCirc(x,z,s*.66,s*2.35)
}
function snowPine(x,z,s){
  mapTrees.push({x,z,kind:1,s});
  const m=M(x,z,rr(-PI,PI),s,-.45);
  m.cyl(0,0,0,.34,.15,4,6,0x413744);m.wd=.08;
  for(let i=0;i<4;i++){
    const r=2.24-.48*i,y=1.36+i*1.6;
    m.cyl(0,y,0,r,.12,2.52,7,0x24465b);
    m.cyl(0,y+.34,0,r*.96,0,2.52,7,0xe5f5ff)
  }
  m.wd=0;cCirc(x,z,.4*s,8*s);occ(x+1.6,z+1.6,s*4,.42)
}
// Due file di costole sorreggono le fiancate e i resti delle vele.
const saltFleet=[];
function saltWreck(x,z,yaw,s,tilt){
  saltFleet.push({x,z,yaw,s});
  const m=M(x,z,yaw,s,-.75),hull=0x61362a,trim=0xc58a50;
  m.push(0,0,0,tilt,0,.055);
  for(let i=-5;i<=5;i++){
    const u=i/5,w=2.95-u*u*1.66,h=2.9+u*u*1.26;
    m.box(i*1.75,1,0,1.9,1.85,w*1.65,hull,1,1.22);
    for(const k of [-1,1]){
      m.limb([i*1.75,1,k*w*.56],[i*1.75,h+.4,k*w],.27,.17,5,0x361f1d);
      m.box(i*1.75,h*.66,k*w*.83,1.91,h*.65,.22,i%2?hull:0x724034);
      m.box(i*1.75,h-.04,k*w*.9,1.94,.18,.28,trim);
      if(abs(i)<4)m.box(i*1.75,2.1,k*w*.88,.8,.65,.14,0x281925)
    }
  }
  m.limb([8,2,0],[12,6,0],.4,.15,6,hull);
  for(const [u,h] of [[-4.2,12.4],[2.65,16.3]]){
    m.limb([u,1,0],[u+.43,h,0],.28,.13,7,0x46261d);
    for(const k of [-1,1])m.limb([u+.43,h-.6,0],[u+k*4,3,k*1.9],.04,.04,4,0xb69970);
    m.limb([u-3.42,h-2,0],[u+3.6,h-2,0],.11,.1,6,hull);
    for(let i=-3;i<=3;i++){
      const len=(h*.41)*(1-.19*abs(i)/3)-(i==2?2.45:0);
      m.push(u+i*.89,h-2.1,0,-.17,0,.055);
      m.box(0,-len*.5,0,.91,len,.061,i==0||abs(i)==3?0xa5352c:0xedb77b,.94);
      m.pop()
    }
    m.box(u+1.85,h-.2,0,2.9,.78,.045,0xb32620)
  }
  m.pop();cBox(x,z,s*9.3,s*2.95,-yaw,s*4.5);occ(x,z,10*s,.52)
}
function skyDial(x,z,yaw,s){
  const m=M(x,z,yaw,s,-.32),gold=0xd6ac60;
  m.cyl(0,-2,0,3.5,2.85,3.4,8,0x465581);
  for(const side of [-1,1]){
    m.limb([side*1.15,.85,0],[side*4.6,6.65,0],.65,.23,6,0x34506b);
    m.limb([side*1.15,.85,.58],[side*4.6,6.65,.23],.15,.06,5,gold)
  }
  for(const [r,tilt,angle] of [[4.25,0,0],[3.75,.58,.61],[3.1,-.34,-.67]]){
    m.push(0,6.7,0,tilt,angle,0);
    const pt=(i,d)=>[d*cos(i*TAU/32),d*sin(i*TAU/32),0];
    for(let i=0;i<32;i++){
      m.limb(pt(i,r),pt(i+1,r),.115,.115,5,gold);
      if(!tilt){
        m.em=.7;m.limb(pt(i,r),pt(i,r+(i%4?.34:.95)),.095,.015,4,0xaffffd);m.em=0
      }
    }
    m.pop()
  }
  m.em=1;m.blob(0,6.7,0,.94,0x66ffe6,1.64);
  for(const d of [-1,1])m.limb([0,6.7,0],[0,6.7+d*6.6,0],.21,0,6,0xb5fffb);
  m.em=0;
  cCirc(x,z,s*3.25,s*10);occ(x,z,s*4,.35);mapTowers.push({x,z,r:s*3});
  LIGHTS.push({x,y:hAt(x,z)+6*s,z,r:10*s,c:[.23,1.05,1.24]})
}
function buildFrontier(){
  // Tre punti di riferimento lungo i sentieri che collegano le vie dei boss.
  tower(-340,214,3.8,17,ST1,true);
  banner(-337,219,PI/2,6,0x405e60);brazier(-337,209);
  tent(99,362,.25);tent(109,362,-.32);brazier(104,365);
  for(let i=0;i<5;i++)stuckSword(100+i*2,378+sin(i));
  for(const z of [-122,-116,-110])pillar(284,z,6,ST1,z!=-116);
  statue(269,-116,PI/2,1.6);brazier(270,-112,[.4,.75,1.7]);
  // Relitti accanto alle vasche di sale. Gli alberi sono visibili già dalla strada.
  saltWreck(-313,5,-1.28,1.22,.14);saltWreck(-276,-21,.22,1.12,-.21);
  saltWreck(-231,47,-.26,.84,-.19);saltWreck(-302,78,.7,.69,.15);
  for(const [x,z] of [[-264,-12],[-298,36],[-310,26],[-262,29],[-272,75],[-237,69],[-242,17],[-276,-51],[-214,76]]){
    saltCrystals(x,z,2.08);saltCrystals(x+1.7,z+.7,.8)
  }
  for(let i=0;i<11;i++){
    const a=TAU*i/11,x=-284+26*cos(a),z=10+26*sin(a);
    if(roadAt(x,z)[0]<5)continue;
    const m=M(x,z,-a);
    m.cyl(0,-1.8,0,.32,.24,4.8,6,0x613522);
    for(const y of [2.28,2.54,2.8])m.cyl(0,y,0,.29,.29,.13,7,0xeac690);
    m.em=1;m.blob(0,3,0,.26,0xff906a,1.5);m.em=0;cCirc(x,z,.31,3)
  }
  // Tre coppie di fanali segnano la via lungo il molo e le vecchie saline.
  for(const [x,z] of [[-138,79],[-140,94],[-245,51],[-254,70],[-270,27],[-278,32]])
    brazier(x,z,[1.45,.59,.32],2.1);
  // Colonnato spezzato dell'osservatorio, con due accessi da est e da ovest.
  skyDial(0,-315,0,1.77);skyDial(-87,-298,0,.72);skyDial(82,-278,-1.05,.64);
  for(let i=0;i<20;i++){
    const a=TAU*i/20,x=cos(a)*27.7,z=-283+sin(a)*27.7;
    if(abs(sin(a))<.2||i==15)continue;
    const m=M(x,z,-a),h=i%4==0?4.7:8.65;
    m.box(0,0,0,2.28,2.24,2.28,0x3e4766);
    m.cyl(0,1,0,1,.65,h,7,0x697b9a);
    for(const y of [1.1,h+.7])m.cyl(0,y,0,1.1,1.05,.32,7,0xcca05b);
    m.cyl(0,h+1,0,1.25,0,2.44,6,0xd4eaff);
    m.em=.9;m.box(-.85,h*.5+1,0,.17,h*.74,.16,0x69f5ff);m.em=0;
    occ(x,z,3,.44);cCirc(x,z,1.1,h+3)
  }
  for(const [x,z] of [[-119,-190],[-135,-227],[-115,-253],[-76,-275],[-40,-289],[-40,-277],[40,-288],[38,-276],[103,-254],[121,-224]])
    brazier(x,z,[.34,1.1,1.68],2.2);
  // Segnavia sul crinale che collega le due regioni.
  for(const [x,z] of [[-278,-98],[-249,-121],[-245,-175],[-231,-200],[-207,-218]]){
    pillar(x,z,6,0x78667b);brazier(x+1.4,z,[.6,1,1.35],1.6)
  }
}
