/* ===== RENDER ===== */
const QL=[
  {n:'Patata',res:.5,dist:120,gr:0,cl:0,shadow:0,desc:'Profilo leggero. Lascia attivo l’adattamento se il gioco va a scatti.'},
  {n:'Bassa',res:.66,dist:170,gr:28,cl:1,shadow:0,desc:'Bagliori, luci di combattimento, colori per zona e pozzanghere.'},
  {n:'Media',res:.85,dist:235,gr:44,cl:1,shadow:1024,desc:'Ombre dinamiche, raggi di luce, foschia e riflessi sull’acqua.'},
  {n:'Alta',res:1,dist:330,gr:64,cl:1,shadow:2048,desc:'Ombre più morbide e lontane, luce diffusa e occlusione ambientale.'}
];
let O={q:2,auto:1,vol:.7,mus:.5,effects:1,amb:.7,sens:1,inv:0,fps:0};try{O={...O,...JSON.parse(localStorage.getItem(OPT)||'{}')}}catch(e){}
const saveO=()=>{try{localStorage.setItem(OPT,JSON.stringify(O))}catch(e){}};
const RS={s:1,dm:1,acc:0,n:0,good:0,cap:1,fps:60,no:0,ref:0,floor:0}; // s moltiplicatore risoluzione, dm distanza
function resize(){const q=QL[O.q],k=q.res*RS.s,w=max(320,Math.round(innerWidth*k)),h=max(180,Math.round(innerHeight*k));if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}}
addEventListener('resize',resize);
function setQ(i){O.q=i;RS.s=1;RS.dm=1;RS.cap=1;RS.good=RS.no=RS.down=RS.floor=0;resize();for(const c of CHK)if(c.gr&&!QL[i].gr){gl.deleteBuffer(c.gr.b);c.gr=null}if(i<2)weatherFreeRefl();saveO()}
// regola da sola risoluzione e distanza per restare fluida
function governor(ms){if(ms>400)return;RS.acc+=ms;RS.n++;if(RS.acc<1200)return;const a=RS.acc/RS.n;RS.fps=1000/a;RS.acc=RS.n=0;if(!O.auto||document.hidden)return;
  // se ridurre non aiuta il limite non e la scheda video (risparmio energetico, vsync a 30): si torna indietro
  if(RS.down){if(a>RS.ref*.93){if(++RS.no>=2){RS.s=1;RS.dm=1;RS.floor=a*1.12;RS.no=0;RS.down=0;resize();return}}else{RS.no=0;RS.ref=a}RS.down=0}
  if(a>max(21.5,RS.floor||0)){if(RS.up){RS.cap=max(.5,RS.s-.12);RS.up=0}RS.good=0;if(!RS.no)RS.ref=a;if(RS.s>.5){RS.s=max(.5,RS.s-(a>32?.2:.1));RS.down=1}else if(RS.dm>.6){RS.dm=max(.6,RS.dm-.1);RS.down=1}}
  else if(a<17.6){RS.floor=0;if(++RS.good>6){RS.good=0;if(RS.dm<1)RS.dm=min(1,RS.dm+.1);else if(RS.s<RS.cap){RS.s=min(RS.cap,RS.s+.1);RS.up=1}}}else RS.good=0;resize()}

// Le tinte di ogni zona restano riconoscibili durante le transizioni.
const twilight={fog:[.95,.47,.29],top:[.22,.19,.39],sun:[1.36,.63,.35],sky:[.57,.47,.59],gnd:[.35,.2,.2],glow:[1.36,.68,.26]};
const midnight={fog:[.072,.107,.196],top:[.008,.014,.064],sun:[.29,.41,.69],sky:[.29,.36,.56],gnd:[.13,.14,.23],glow:[.24,.34,.58]};
function lightCycle(h){
  const night=1-sstep(5,7.6,h)+sstep(18.25,20.8,h);
  const amber=sstep(4.9,6.45,h)*(1-sstep(6.45,8.8,h))+sstep(16,18.75,h)*(1-sstep(18.75,20.4,h));
  const a=isNight(h)?PI+PI*((h+4)%24)/10:PI*(h-6)/14;
  const x=cos(a),y=sin(a);
  E.night=night;
  E.solar=[x,.8*y,-.6*y];E.moon=[-x,-.48*y,.877268*y];
  // La luce cambia direzione gradualmente quando il sole è basso.
  const blend=sstep(.3,.88,night);
  const dx=lerp(x,-x,blend),dy=max(.12,lerp(.8*y,-.48*y,blend)),dz=-max(.22,abs(y))*lerp(.6,.877268,blend);
  const length=hyp(dx,dy,dz);
  E.dir=[dx/length,dy/length,dz/length];
  for(const key in midnight)for(let i=0;i<3;i++){
    const base=E[key][i],warm=lerp(base,twilight[key][i],amber*.78);
    E[key][i]=lerp(warm,midnight[key][i]*(.76+.4*base),night)
  }
  E.den*=1+.17*night
}
const E={dir:SUN,solar:SUN,moon:[0,-1,0],night:0,fog:[.8,.64,.45],top:[.3,.4,.55],sun:[1,1,1],sky:[.5,.5,.6],gnd:[.3,.3,.2],glow:[1,.8,.4],den:.005,w:ENV.map((_,i)=>i?0:1)};
function updEnv(dt,snap){
  const room=depthAt(PL.x);
  if(room){
    E.dir=E.solar=SUN;E.night=0;
    const id=ZN.length+DEPTHS.indexOf(room);G.sanctuary=null;
    if(G.zone!=id){
      E.w.fill(0);E.den=1/34;
      E.fog=room.theme=='roots'?[.175,.048,.031]:room.theme=='ossuary'?[.075,.127,.225]:room.cave?[.045,.12,.19]:[.108,.072,.089];
      E.glow=E.fog.slice();E.top=E.fog.slice();
      E.sun=[.1,.09,.11];E.sky=[.36,.4,.52];E.gnd=[.21,.19,.23];
      if(G.mode=='play')zoneT(room.name);
      G.zone=id
    }
    weatherTick(dt,snap);
    return
  }
  if(!E.w.some(Boolean))snap=true;
  const w=zoneW(PL.x,PL.z),k=snap?1:1-Math.exp(-dt*.9);for(let i=0;i<ENV.length;i++)E.w[i]=lerp(E.w[i],w[i],k);const s=E.w.reduce((a,b)=>a+b)||1;
  for(const c of['fog','top','sun','sky','gnd','glow'])for(let a=0;a<3;a++){let v=0;for(let i=0;i<ENV.length;i++)v+=ENV[i][c][a]*E.w[i];E[c][a]=v/s}let d=0;for(let i=0;i<ENV.length;i++)d+=ENV[i].den*E.w[i];E.den=d/s;lightCycle(G.mode=='film'&&film.ending?film.hour:worldHour());weatherTick(dt,snap);
  if(CAM.y<WATER){
    E.fog=[.035,.25,.32];E.top=[.12,.52,.56];E.glow=[.18,.55,.62];E.den=1/24;
    E.sun=[.52,.94,1];E.sky=[.38,.75,.83];E.gnd=[.12,.35,.42];
    for(const key in midnight)for(let i=0;i<3;i++)E[key][i]*=1-.43*E.night
  }
  if(G.mode!='play')return;
  const site=sanctuaryAt(PL.x,PL.z,G.sanctuary);
  if(site&&site!==G.sanctuary)zoneT(sanctuaryNames[site]);
  G.sanctuary=site;
  let z=0;for(let i=1;i<ENV.length;i++)if(w[i]>w[z])z=i;
  if(z!=G.zone&&w[z]>.75){if(!site&&(G.zone>=0||z==0))zoneT(ZN[z]);G.zone=z}
}

const LP=new Float32Array(16),LC=new Float32Array(12);
// Le luci condividono i quattro posti dello shader. Quelle di breve durata
// seguono le pose e gli impatti già sincronizzati fra i giocatori.
function combatLights(c){
  function light(x,y,z,r,col,power,priority){
    if(power<=.02)return;
    const d=hyp(x-CAM.x,y-CAM.y,z-CAM.z);
    if(d<34)c.push([d-priority*min(1,power*1.6),x,y,z,r,col,power])
  }
  function player(p,wp){
    if(p.state=='dead'||p.swim)return;
    const t=p.ct;
    if(p.state=='cast'){
      const glow=sstep(0,.37,t)*(1-sstep(.41,.6,t));
      light(p.x+sin(p.yaw)*.8,p.y+1.45,p.z+cos(p.yaw)*.8,5,PCL.fire,glow*1.05,10)
    }else if(p.state=='heal'){
      const glow=sstep(.24,.62,t)*(1-sstep(.64,1.05,t));
      light(p.x,p.y+1.24,p.z,4,[1,.65,.22],glow*.84,9)
    }else if(p.state=='crit'){
      light(p.x+sin(p.yaw),p.y+1,p.z+cos(p.yaw),5,[1,.38,.12],1-sstep(0,.22,abs(t-.46)),10)
    }else{
      const hit=p.state=='atk'&&p.clip?.hit;
      const charge=hit?sstep(.08,.82,p.ch||0)*(1-sstep(hit[0],hit[1]+.14,t)):0;
      const col=wp=='king'?PCL.fire:wp=='kat'?PCL.moon:wp=='hex'?PCL.hex:null;
      if(!col&&!charge)return;
      const swing=hit?sstep(hit[0]-.18,hit[0],t)*(1-sstep(hit[1],hit[1]+.2,t)):0;
      const tip=affPt(p.B,132,0,0,WP[wp].len*.78);
      light(...tip,4.2,col||[1,.74,.34],(col ? .17+.52*swing : 0)+charge*.64,10)
    }
  }
  if(G.mode!='film')player(PL,S.wp);
  for(const p of RPS)if(p.ok)player(p,p.wp);
  for(const e of EN){
    if(e.far)continue;
    const y=e.y+(e.lift||0)+e.T.scale;
    if(e.flash>0)light(e.x,y,e.z,4,[1,.55,.29],.65*sstep(0,.16,e.flash),9);
    const hit=e.bid&&e.state=='atk'&&e.clip?.hit;
    if(hit){
      const glow=sstep(hit[0]-.23,hit[0],e.ct)*(1-sstep(hit[1],hit[1]+.23,e.ct));
      const d=e.T.scale;
      light(e.x+sin(e.yaw)*d,y,e.z+cos(e.yaw)*d,6,e.T.col||PCL.fire,.74*glow,10)
    }
  }
}
function pickLights(){const c=[];
  if(G.mode=='film'&&film.light)c.push(film.light);
  if(O.q>0)combatLights(c);
  if(depthAt(PL.x))c.push([-9,PL.x,PL.y+2.25,PL.z,9,[1.22,.92,.72],1]);
  else if(E.night>.02)c.push([-3,PL.x,PL.y+2.3,PL.z,10,[.55,.56,.67],E.night]);
  for(const e of EN)if(e.T.night&&e.state!='dead'){
    const d=hyp(e.x-CAM.x,e.z-CAM.z);
    if(d<34)c.push([d-8,e.x,e.y+1.6,e.z,e.bid?10:5,e.T.col,.85])
  }
  for(const l of LIGHTS){if(l.fire&&!S.fires[l.fire.id]||G.mode=='film'&&film.cold===1)continue;const d=hyp(l.x-CAM.x,l.z-CAM.z);if(d<60)c.push([d-l.r*.5,l.x,l.y,l.z,l.r,l.c,l.fl?.86+.14*sin(G.t*11+l.x)*sin(G.t*7.3+l.z):1])}
  for(const b of PRJ)if(b.k!='arrow'&&b.k!='rock'&&b.life>0)c.push([hyp(b.x-CAM.x,b.z-CAM.z)-9,b.x,b.y,b.z,8,PCL[b.k],1.3]);
  for(const h of HZ)if(h.k=='pillar'){
    const d=hyp(h.x-CAM.x,h.z-CAM.z),t=h.t-h.dl;
    if(d>36)continue;
    const power=h.hit?1.32*(1-sstep(.06,.25,t)):O.q>0?.52*sstep(-.4,0,t):0;
    if(power>.02)c.push([d-8*power,h.x,h.y+(h.hit?1.5:.65),h.z,h.hit?8:4,h.c,power])
  }
  if(G.boss&&(G.boss.type=='king'||G.boss.ph2)){const b=G.boss,k=b.T.col||(b.type=='king'?PCL.fire:b.type=='serin'?PCL.moon:[.5,.7,.2]);c.push([-5,b.x,b.y+2*b.T.scale,b.z,11,k,1.1])}
  for(const r of RPS)if(r.ok&&r.mount)c.push([hyp(r.x-CAM.x,r.z-CAM.z)-5,r.x,r.y+1.5,r.z,7,[.35,.5,.75],.7]);if(PL.mount)c.push([-2,PL.x,PL.y+1.5,PL.z,7,[.35,.5,.75],.7]);
  c.sort((a,b)=>a[0]-b[0]);LP.fill(0);LC.fill(0);for(let i=0;i<min(4,c.length);i++){const l=c[i];LP[i*4]=l[1];LP[i*4+1]=l[2];LP[i*4+2]=l[3];LP[i*4+3]=1/(l[4]*l[4]);for(let a=0;a<3;a++)LC[i*3+a]=l[5][a]*l[6]}}
function useP(P,far,mul=1){const u=shadows.use(P);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniform3f(u.uCam,CAM.x,CAM.y,CAM.z);gl.uniform3fv(u.uSun,E.dir);gl.uniform3fv(u.uSunC,E.sun);gl.uniform3fv(u.uSky,E.sky);gl.uniform3fv(u.uGnd,E.gnd);gl.uniform3fv(u.uFog,E.fog);gl.uniform3fv(u.uGlow,E.glow);gl.uniform4f(u.uFP,E.den,far,G.t,mul);gl.uniform4fv(u.uLP,LP);gl.uniform3fv(u.uLC,LC);if(u.uWeath){const wf=weatherUniforms(depthAt(PL.x));gl.uniform4f(u.uWeath,wf[0],wf[1],wf[2],wf[3])}if(u.uCold)gl.uniform1f(u.uCold,G.mode=='film'?film.cold||0:0);if(u.uClipY)gl.uniform1f(u.uClipY,-999);return u}
function drawEnt(u,e){const f=e.flash>0?e.flash/.16*.55:0;gl.uniform4f(u.uTint,1,.75,.55,f);gl.uniform1f(u.uDis,e.dis||0);drawBody(u,e)}
function blob(x,z,r,a){const n=10,d=hyp(x-CAM.x,z-CAM.z);if(d>55)return;const o=.04+d*.003,offset=shadows.active?0:r*.35,cx=x-E.dir[0]*offset,cz=z-E.dir[2]*offset;if(shadows.active){r*=.83;a*=.72}let px,py,pz;for(let i=0;i<=n;i++){const t=i/n*TAU,X=cx+cos(t)*r*1.15,Z=cz+sin(t)*r*1.15,Y=hAt(X,Z)+o;if(i){dv(x,hAt(x,z)+o,z,0,0,0,a);dv(px,py,pz,0,0,0,0);dv(X,Y,Z,0,0,0,0)}px=X;py=Y;pz=Z}}
function disc(x,z,r,c,a,ra){const n=18;let p=null;const y0=hAt(x,z)+.08;for(let i=0;i<=n;i++){const t=i/n*TAU,X=x+cos(t)*r,Z=z+sin(t)*r,q=[X,hAt(X,Z)+.08,Z,x+cos(t)*r*.86,0,z+sin(t)*r*.86];q[4]=hAt(q[3],q[5])+.09;if(p){dv(x,y0,z,c[0]*a*.4,c[1]*a*.4,c[2]*a*.4,a*.35);dv(p[0],p[1],p[2],c[0]*a,c[1]*a,c[2]*a,a*.5);dv(X,q[1],Z,c[0]*a,c[1]*a,c[2]*a,a*.5);
    for(const k of[[p,0],[q,0],[q,3],[p,0],[q,3],[p,3]])dv(k[0][k[1]],k[0][k[1]+1]+.01,k[0][k[1]+2],c[0]*ra,c[1]*ra,c[2]*ra,0)}p=q}}
function trail(e,dt){const c=e.clip;e.tr=e.tr||[];for(const t of e.tr)t[6]-=dt;while(e.tr.length&&e.tr[0][6]<=0)e.tr.shift();if(e.T.q||!c||!c.hit||e.state=='dead')return;if(e.ct>c.hit[0]-.05&&e.ct<c.hit[1]+.05){const wp=e===PL?S.wp:e.pid!==undefined?e.wp:{guard:'sword',hollow:'sword',knight:'gs',giant:'club',veglia:'halb',triad:'halb',triadBlade:'kat',triadStaff:'staff',serin:'kat',king:'king',gorm:'maul',vark:'maul',neride:'spear',drowned:'spear',cinder:'staff',oswin:'halb',iriel:'kat',nivara:'spear',shade:'staff',salmar:'anchor',salter:'spear',eidra:'staff',seer:'staff',malcor:'gs',soren:'spear',rootborn:'sword',frostkin:'spear'}[e.type];if(!wp||wp=='bow'||wp=='hex')return;const L=WP[wp].len,o=c.lh?144:132,a=affPt(e.B,o,0,0,L*.35),b=affPt(e.B,o,0,0,L);e.tr.push([...a,...b,.16])}}
const WCOL={kat:[.5,.68,1],king:[1,.45,.12],dual:[.85,.25,.2],maul:[.7,.6,.45]};
function drawTrail(e){const T=e.tr;if(!T||T.length<2)return;const c=e===PL||e.pid!==undefined?(e.ch>=.8?[1,.75,.3]:WCOL[e===PL?S.wp:e.wp]||[.75,.72,.65]):e.type=='king'?[1,.42,.1]:e.type=='serin'?[.45,.62,1]:e.atk&&e.atk.nb?[1,.2,.12]:[.6,.5,.42];
  for(let i=1;i<T.length;i++){const a=T[i-1],b=T[i],f=a[6]/.16*.75,g=b[6]/.16*.75;dv(a[0],a[1],a[2],0,0,0,0);dv(a[3],a[4],a[5],c[0]*f,c[1]*f,c[2]*f,f*.2);dv(b[3],b[4],b[5],c[0]*g,c[1]*g,c[2]*g,g*.2);dv(a[0],a[1],a[2],0,0,0,0);dv(b[3],b[4],b[5],c[0]*g,c[1]*g,c[2]*g,g*.2);dv(b[0],b[1],b[2],0,0,0,0)}}
function drawFlames(){
  if(G.mode=='film'&&film.cold===1)return;
  for(const l of LIGHTS){
    if(!l.fl||l.fire&&!S.fires[l.fire.id]||hyp(l.x-CAM.x,l.z-CAM.z)>45)continue;
    const t=G.t*6+l.x,y=l.y-.68;
    for(let j=0;j<4;j++){
      const a=t+j*3.4,h=(.66+.21*sin(a*1.35))*(j?.76:1.13),w=j?.12:.23;
      const base=sin(j*3.45)*.13,bend=sin(a)*.11;
      const v=(dx,dy,k)=>dv(l.x+CAMR[0]*dx,y+dy,l.z+CAMR[2]*dx,l.c[0]*k,l.c[1]*k,l.c[2]*k,.28*k);
      v(base-w,0,0);v(base+w,0,0);v(base+bend,h*.37,.7);
      v(base-w*.72,h*.19,.28);v(base+w*.7,h*.19,.42);v(base+bend*1.6,h,0)
    }
  }
}
function ambientFx(dt){
  weatherAmbient(dt);
  if(E.night>.1&&!depthAt(PL.x)&&rnd()<dt*22*E.night){
    const x=PL.x+rnd(-14,14),z=PL.z+rnd(-14,14);
    emit(x,max(WATER,hAt(x,z))+rnd(.35,2.4),z,rnd(-.3,.3),.12,rnd(-.3,.3),rnd(2,4),.15,.42,.76,1)
  }
  if(nightArenaOpen()&&!WF('nivara')&&hyp(PL.x-ARENAS.nivara.x,PL.z-ARENAS.nivara.z)<80){
    for(const p of moonStones)if(rnd()<dt*10)emit(p.x+rnd(-.35,.35),p.y,p.z+rnd(-.35,.35),0,.86,0,1.8,.42,.53,.42,1)
  }
  if(E.w[8]>.3){
    for(let i=0;i<3;i++)if(rnd()<dt*16*E.w[8])
      emit(PL.x+rnd(-14,14),PL.y+rnd(3,12),PL.z+rnd(-14,14),1.2,-1.7,.45,5,.095,.85,.96,1,.75,0);
    return
  }
  const n=rnd()<dt*(E.w[3]*26+9);if(n){const c=E.w[5]>.4?[.3,1,.95]:E.w[6]>.4?[1,.3,.08]:E.w[3]>.4?[1,.4,.1]:E.w[1]>.4?[.5,.8,.25]:E.w[2]>.4?[.4,.55,1]:[1,.75,.35],a=rnd(TAU),r=rnd(3,16);emit(CAM.x+CAM.dx*8+cos(a)*r,max(hAt(CAM.x,CAM.z),PL.y)+rnd(.3,6),CAM.z+CAM.dz*8+sin(a)*r,rnd(-.6,.6),rnd(-.15,.5),rnd(-.6,.6),rnd(3,6),.09,...c)}
  if(E.w[0]>.4&&O.q>=2&&rnd()<dt*4){
    const x=PL.x+rnd(-14,14),z=PL.z+rnd(-14,14);
    emit(x,hAt(x,z)+rnd(3,8),z,.9,-.6,.24,5,.16,.96,.54,.11,.82,.16)
  }
  for(const l of LIGHTS){const d=hyp(l.x-CAM.x,l.z-CAM.z);if(l.sub||d>48||l.fire&&!S.fires[l.fire.id]||rnd()>dt*(d<22?22:9))continue;const c=l.c;emit(l.x+rnd(-.16,.16),l.y-.55,l.z+rnd(-.16,.16),rnd(-.15,.15),rnd(.8,1.9),rnd(-.15,.15),rnd(.4,.9),rnd(.35,.7),min(1,c[0]*.7),c[1]*.6,c[2]*.5)}
  for(const i of ITEMS)if(!S.f[i.id]&&hyp(i.x-PL.x,i.z-PL.z)<45&&rnd()<dt*14){const g=i.k=='stone';emit(i.x+rnd(-.2,.2),hAt(i.x,i.z)+.25,i.z+rnd(-.2,.2),0,rnd(.4,1.3),0,rnd(.6,1.1),g?.28:.42,i.gear?.5:g?.7:1,i.gear?.87:g?.75:.8,i.gear?1:g?.85:.3)}
  const s=S.drop;if(s&&hyp(s.x-PL.x,s.z-PL.z)<60&&rnd()<dt*26)emit(s.x+rnd(-.3,.3),hAt(s.x,s.z)+.2,s.z+rnd(-.3,.3),0,rnd(.5,1.8),0,rnd(.6,1.2),.45,1,.4,.08)}

const VIS=[];let frameN=0;
function viewFov(asp){
  if(G.mode!='film')return asp<1?1.25:.98;
  return 2*Math.atan(Math.tan(film.fov*.5)*max(1,1.48/asp))
}
function render(dt){frameN++;if(G.mode!='film')updCam(dt);const room=depthAt(PL.x),q=QL[O.q],far=room?94:q.dist*RS.dm,asp=cv.width/cv.height;
  setVP(CAM.x,CAM.y,CAM.z,CAM.dx,CAM.dy,CAM.dz,viewFov(asp),asp,.15,1100);pickLights();
  shadows.draw(room,q.shadow);
  gl.bindFramebuffer(gl.FRAMEBUFFER,window.SCENE_FB||null);
  gl.viewport(0,0,cv.width,cv.height);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);
  // blocchi statici, dal piu vicino
  VIS.length=0;for(let i=0;i<CHK.length;i++){const c=CHK[i],dx=max(c.x-CAM.x,0,CAM.x-c.x-CH),dz=max(c.z-CAM.z,0,CAM.z-c.z-CH),d=hyp(dx,dz);c.d=d;if(d<far+c.pad&&boxVis(c.x-c.pad,c.y0,c.z-c.pad,c.x+CH+c.pad,c.y1,c.z+CH+c.pad))VIS.push(c)}VIS.sort((a,b)=>a.d-b.d);
  weatherRenderRefl(room,far);
  let u=useP(PK,far);for(const e of EN){e.vis=!e.far&&hyp(e.x-CAM.x,e.z-CAM.z)<min(far,130)&&sphVis(e.x,e.y+e.T.scale+(e.lift||0),e.z,2.2*e.T.scale);if(e.vis)drawEnt(u,e)}
  if(CAM.l>1)drawEnt(u,PL);if(PL.mount)drawEnt(u,ELK);if(G.mode!='film'&&!neraGone()&&hyp(NPC.x-PL.x,NPC.z-PL.z)<60)drawEnt(u,NPC);for(const r of RPS)if(r.ok&&hyp(r.x-CAM.x,r.z-CAM.z)<min(far,140)&&sphVis(r.x,r.y+1.2,r.z,2.6)){drawEnt(u,r);if(r.mount)drawEnt(u,r.elk)}
  for(const b of PRJ)if(b.k=='arrow'||b.k=='wave'||b.k=='rock'){aff(b.B,0,AI,0,b.x,b.y,b.z,b.k=='arrow'?-Math.atan2(b.vy,hyp(b.vx,b.vz)):b.k=='rock'?b.life*5:0,Math.atan2(b.vx,b.vz),0,1);if(b.k=='wave')gl.disable(gl.CULL_FACE);gl.uniform4fv(u.uB,b.B);gl.uniform4f(u.uTint,0,0,0,0);gl.uniform1f(u.uDis,0);drawMesh(MESH[b.k]);gl.enable(gl.CULL_FACE)}
  u=useP(PS,far);gl.uniform3f(u.uGr,0,0,0);if(room){
    drawMesh(room.mesh);
    if(!WF(room.gateKey))drawMesh(room.gateMesh);
    // Il drappo non deve nascondere il giocatore mentre attraversa la soglia.
    const v=room.veil,side=p=>(p.x-v.x)*v.dx+(p.z-v.z)*v.dz;
    if(hyp(PL.x-v.x,PL.z-v.z)>6||side(PL)*side(CAM)>.28)drawMesh(room.curtain)
  }else for(const c of VIS)drawMesh(c.m);
  if(G.mode!='film')for(const i of gearDrops)if(!S.f[i.id]&&hyp(i.x-CAM.x,i.z-CAM.z)<60)drawMesh(i.model);
  // erba
  const gr=RS.dm<.75?0:q.gr;if(gr){gl.disable(gl.CULL_FACE);gl.uniform3f(u.uGr,gr,PL.x,PL.z);let made=0;for(const c of VIS){if(c.d>gr)break;if(!c.gr){if(made)continue;made=1;c.gr=makeGrass(c,CHK.indexOf(c))}drawMesh(c.gr)}if(frameN%120==0)for(const c of CHK)if(c.gr&&c.d>gr*2.5){gl.deleteBuffer(c.gr.b);c.gr=null}}
  // albero lontano
  if(!room&&E.w[1]<.9&&CAM.y>=WATER){gl.disable(gl.CULL_FACE);u=useP(PS,1e6,.11);gl.uniform3f(u.uGr,0,0,0);TREEM&&drawMesh(TREEM)}
  // cielo
  gl.disable(gl.CULL_FACE);gl.useProgram(PY.p);u=PY.u;const t=Math.tan(viewFov(asp)/2);gl.uniform3f(u.uR,CAMR[0]*t*asp,0,CAMR[2]*t*asp);gl.uniform3f(u.uU,CAMU[0]*t,CAMU[1]*t,CAMU[2]*t);gl.uniform3f(u.uD,CAM.dx,CAM.dy,CAM.dz);gl.uniform3fv(u.uSun,E.solar);gl.uniform3fv(u.uMoon,E.moon);gl.uniform1f(u.uNight,CAM.y<WATER?0:E.night);gl.uniform1f(u.uAurora,E.night*E.w[8]);gl.uniform3fv(u.uSunC,E.sun);gl.uniform3fv(u.uFog,E.fog);gl.uniform3fv(u.uGlow,E.glow);gl.uniform3fv(u.uTop,E.top);gl.uniform2f(u.uT,G.t,CAM.y<WATER?0:q.cl);if(u.uSkyW)gl.uniform3f(u.uSkyW,CAM.y<WATER?0:WEATHER.clouds,CAM.y<WATER?0:WEATHER.flash,CAM.y<WATER?0:WEATHER.storm);
  gl.bindBuffer(gl.ARRAY_BUFFER,QUADB);gl.vertexAttribPointer(0,3,gl.FLOAT,false,12,0);gl.disableVertexAttribArray(1);gl.disableVertexAttribArray(2);gl.drawArrays(gl.TRIANGLES,0,3);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);
  // trasparenze
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);if(!room){const wu=useP(PW,far);weatherBindWater(wu);drawMesh(WTR)}useP(PC,far);
  if(room)drawDepthFx(room);
  if(G.mode!='film'){if(PL.mount)blob(PL.x,PL.z,1.2,.5);else blob(PL.x,PL.z,.55,.55/(1+max(0,PL.y-hAt(PL.x,PL.z))));if(!neraGone())blob(NPC.x,NPC.z,.5,.5)}for(const r of RPS)if(r.ok)blob(r.x,r.z,r.mount?1.2:.55,.5);for(const e of EN)if(e.vis)blob(e.x,e.z,(e.T.q?.62:.55)*e.T.scale,.55*(1-e.dis)/(1+(e.lift||0)*.3));
  for(const h of HZ){if(h.k=='pillar'&&!h.hit){const k=clamp(h.t/h.dl,0,1);disc(h.x,h.z,h.R,h.c,.18+.4*k,.5+.5*k)}else if(h.k=='pool'){const k=min(1,h.t)*min(1,(h.life-h.t)*2);disc(h.x,h.z,h.R,h.c||[.3,.42,.08],.6*k,.25*k)}
    else if(h.k=='thread')drawFrostThread(h);
    else if(h.k=='ring'){if(h.t<(h.dl||0)){disc(h.x,h.z,1.25,h.c,.22,.52);continue}const n=30,f=max(0,1-h.r/h.R)*.8+.15;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,p=(t,r,y)=>{const x=h.x+cos(t)*r,z=h.z+sin(t)*r;return[x,hAt(x,z)+y,z]},A=p(a,h.r,.55),B=p(b,h.r,.55),C=p(a,h.r,.03),D=p(b,h.r,.03),c=h.c;for(const[v,m]of[[C,f],[D,f],[A,0],[A,0],[D,f],[B,0]])dv(v[0],v[1],v[2],c[0]*m,c[1]*m,c[2]*m,m*.3)}}}
  if(G.boss?.bid=='triad')drawOath();
  if(!room)drawSanctuaryFx();
  drawFlames();
  if(G.mode=='film')drawFilmFx();else{trail(PL,dt);drawTrail(PL)}
  for(const r of RPS)if(r.ok){trail(r,dt);drawTrail(r)}for(const e of EN)if(e.vis){trail(e,dt);drawTrail(e)}
  // muro di nebbia dell'arena
  const bb=G.boss&&ARENAS[BOSS[G.boss.bid].a];if(bb&&!bb.open){const c=G.boss.T.col||(G.boss.type=='king'?[.9,.42,.15]:G.boss.type=='serin'?[.5,.6,1]:[.55,.65,.35]),n=40;for(let i=0;i<n;i++){const a=i/n*TAU,b=(i+1)/n*TAU,y0=hAt(bb.x+cos(a)*bb.r,bb.z+sin(a)*bb.r),y1=hAt(bb.x+cos(b)*bb.r,bb.z+sin(b)*bb.r),f=.34+.12*sin(i*2.1+G.t*2),g=.34+.12*sin((i+1)%n*2.1+G.t*2),X=bb.x+cos(a)*bb.r,Z=bb.z+sin(a)*bb.r,U=bb.x+cos(b)*bb.r,V=bb.z+sin(b)*bb.r;for(const v of[[X,y0-.3,Z,f],[U,y1-.3,V,g],[X,y0+5,Z,0],[X,y0+5,Z,0],[U,y1-.3,V,g],[U,y1+5,V,0]])dv(v[0],v[1],v[2],c[0]*v[3],c[1]*v[3],c[2]*v[3],v[3]*.7)}}
  if(G.mode!='film'&&!WF('gate')&&hyp(PL.x,PL.z+92)<110){const s=sealCount(),c=[.95,.6,.22];for(let i=0;i<8;i++)for(let j=0;j<4;j++){const f=(a,b)=>{const k=.42+.14*sin(a*1.9+G.t*1.3+b)*cos(b*1.4-G.t)-s*.1;dv(-6.4+a*1.6,13.7+b*2.5,-92,c[0]*k,c[1]*k,c[2]*k,k*.95)};f(i,j);f(i+1,j);f(i,j+1);f(i,j+1);f(i+1,j);f(i+1,j+1)}}
  // bagliore degli oggetti: colonna di luce
  if(G.mode!='film')for(const i of ITEMS){if(S.f[i.id])continue;const d=hyp(i.x-CAM.x,i.z-CAM.z);if(d>60)continue;const y=hAt(i.x,i.z),c=i.gear?(ARMOR[i.gear]?[.35,1,.85]:[.85,.54,1]):i.k=='stone'?[.5,.6,.75]:[1,.75,.25],a=.22+.06*sin(G.t*3+i.x),w=.12,rx=CAMR[0]*w,rz=CAMR[2]*w;for(const v of[[-1,0,0],[0,0,1],[0,2.6,0],[0,0,1],[1,0,0],[0,2.6,0]])dv(i.x+rx*v[0],y+v[1],i.z+rz*v[0],c[0]*a*v[2]*2,c[1]*a*v[2]*2,c[2]*a*v[2]*2,0)}
  weatherDrawFx(room);
  dyFlush();
  u=useP(PP,far);gl.uniform1f(u.uPx,cv.height/(2*t));drawParticles(dt);
  gl.disable(gl.BLEND);gl.depthMask(true)}
const QUADB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,QUADB);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);gl.enableVertexAttribArray(2);gl.clearColor(.04,.03,.03,1);
// l'albero e traslato una volta sola nel buffer
const TREEM=BIGTREE;
