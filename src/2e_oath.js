/* Il pavimento delle tre promesse. Nessun gradino nell'area dello scontro. */
function buildOathFloor(){
  const {x,z,r}=ARENAS.triad,m=M(x,z),rand=RNG(81641);
  const gold=0xb58748,dark=0x433434;
  const point=(a,d,h)=>[sin(a)*d,h,cos(a)*d];
  function band(d,w,n,h,col,gap=0){
    for(let i=0;i<n;i++){
      const a=i*TAU/n+gap,b=(i+1)*TAU/n-gap;
      m.quad(point(a,d,h),point(a,d+w,h),point(b,d+w,h),point(b,d,h),rgb(typeof col=='number'?col:col()))
    }
  }
  // Pietra a spicchi con intarsi di ottone. Il bordo è interrotto alle tre punte.
  occ(x,z,r+3,.46);
  for(let j=0;j<10;j++){
    const d=j*2;
    band(d+.03,1.96,12+6*j,.033,()=>[0x786960,0x806f67,0x837269,0x76655c][rand()*4|0],.024/(d+2))
  }
  for(const d of [4,10,18]){
    band(d-.21,.42,72,.047,dark);
    band(d-.11,.22,72,.054,gold,.004)
  }
  for(let i=0;i<3;i++){
    const a=PI/2+i*TAU/3;
    m.push(0,0,0,0,a);
    m.box(0,.039,10,.21,.048,13,gold);
    m.push(0,.065,14,0,PI/4);
    m.box(0,0,0,3.8,.038,3.8,dark);
    m.box(0,.017,0,3.36,.033,3.36,gold);
    m.box(0,.032,0,2.96,.032,2.96,dark);m.pop();
    for(let k=0;k<=i;k++)m.box((k-i/2)*.61,.12,14,.23,.034,1.88,gold);
    m.pop()
  }
  for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
    if(hyp(i,j)*CELL<r)RDG[(z-WORLD_MIN)/CELL*GN+(x-WORLD_MIN)/CELL+j*GN+i]=.73
  }
  buildOathArcades(x,z)
}

// Tre gallerie, ognuna interrotta da un varco verso la strada.
function buildOathArcades(x,z){
  const stone=0x81716a,trim=0xb7a088,bronze=0xb87e38,iron=0x483633,d=23.5,n=24;
  const pos=i=>[x+sin(i*TAU/n)*d,z+cos(i*TAU/n)*d];
  for(let i=0;i<n;i++){
    if(i%8===0||i===6)continue;
    const [u,v]=pos(i),a=i*TAU/n,m=M(u,v,a),tall=i%8===4,H=tall?12:7.4;
    m.box(0,.01,0,2.1,2.24,2.1,stone,.83);
    m.box(0,1.08,0,1.98,.24,1.98,trim);
    m.cyl(0,1.12,0,.79,.61,H-1.12,8,stone);
    for(const h of [1.47,5.63,H])m.box(0,h,0,1.63,.32,1.63,trim);
    m.box(0,H+.39,0,1.78,.74,1.78,stone,.74);
    m.cyl(0,H+.75,0,.82,.025,tall?3.9:1.75,4,iron);
    m.em=.78;m.blob(0,H+(tall?4.7:2.5),0,.15,0xffc66b,2);m.em=0;
    if(tall){
      // La campana di ciascuna navata sovrasta il drappo.
      m.box(0,11.76,-1.23,.31,.34,3,iron);
      m.cyl(0,10.36,-2.36,.1,.1,1.44,6,iron);
      m.cyl(0,8.75,-2.36,1.22,.53,1.85,10,bronze);
      m.cyl(0,8.62,-2.36,1.35,1.23,.24,10,trim);
      m.blob(0,8.48,-2.36,.29,iron,1.5);
      m.box(0,7.36,-.96,2.6,.12,.17,bronze);
      m.wd=.22;
      const fabric=[0x712438,0xd7b873,0x431d52][i>>3];
      m.box(0,4.89,-1.01,2.15,4.92,.1,fabric);
      m.box(0,2.05,-1.01,.09,.83,.1,fabric,24,1);
      m.push(0,5,-1.09,0,0,PI/4);
      m.box(0,0,0,1.19,1.19,.07,bronze);m.box(0,0,-.055,.84,.84,.06,fabric);m.pop();m.wd=0;
      LIGHTS.push({x:u-2*sin(a),y:hAt(u,v)+7,z:v-2*cos(a),r:10,c:[1,.62,.27],sub:1})
    }
    occ(u,v,3,.6);cCirc(u,v,1.02,H);mapTowers.push({x:u,z:v,r:1});
    if(i%8===7||i===5)continue;
    const [X,Z]=pos(i+1),len=hyp(u-X,v-Z),mid=(i+.5)*TAU/n;
    const arch=M((X+u)*.5,(Z+v)*.5,mid);
    arch.box(0,7.14,0,len,.56,1.17,stone);
    arch.box(0,7.48,0,len,.21,1.35,trim);
    for(const side of [-1,1]){
      for(let j=0;j<6;j++){
        const t=(j+.5)*PI/12;
        arch.push(side*cos(t)*(len*.5-.42),4.3+2.55*sin(t),0,0,0,side*t);
        arch.box(0,0,0,.63,.74,1.04,j%2?stone:trim);arch.pop()
      }
    }
    arch.box(0,6.93,0,.67,.95,1.34,bronze,1.23,1)
  }
}
