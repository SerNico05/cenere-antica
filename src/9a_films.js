/* Scene in tempo reale. Le riprese usano gli stessi modelli, luci e terreno del gioco. */
const endingFilms=['usurp','winter','oath'];
const filmList=['wake','beast','serin','triad','gate','king',...endingFilms];
let film=null;
const reel=document.createElement('div');
reel.id='reel';reel.hidden=true;
reel.innerHTML='<div class="iris"></div><div class="credit"><small></small><strong></strong><i></i></div><div class="line"></div><button></button>';
document.body.append(reel);
const filmStyle=document.createElement('style');
filmStyle.textContent=`
#reel{position:fixed;inset:0;z-index:80;pointer-events:none;color:#fff4d8;font-family:Georgia,serif;text-align:center;--bar:clamp(38px,10vh,110px);background:linear-gradient(to bottom,#0907084d,transparent 28%,transparent 55%,#090708ab)}
#reel::before,#reel::after{content:"";position:absolute;left:0;right:0;height:var(--bar);background:#080608}
#reel::before{top:0}#reel::after{bottom:0}
#reel .iris{position:absolute;inset:0;background:#080608}
#reel .credit{position:absolute;bottom:calc(var(--bar) + 6vh);left:3%;right:3%;text-shadow:0 2px 6px #000,0 1px 26px #000;line-height:1.26}
#reel .credit small{color:#f6cb82;display:block;letter-spacing:.28em;text-transform:uppercase;font-size:clamp(10px,1.3vw,17px)}
#reel .credit strong{display:block;font-weight:400;font-variant:small-caps;font-size:clamp(26px,4.7vw,74px);letter-spacing:.08em}
#reel .credit i{display:block;width:clamp(152px,30vw,580px);height:1px;background:linear-gradient(90deg,transparent,#efb764,transparent);margin:10px auto}
#reel .credit i:before{display:block;content:"";width:7px;height:7px;transform:translateY(-3px) rotate(45deg);background:#ffdf91;margin:auto}
#reel .line{position:absolute;z-index:2;display:grid;place-items:center;bottom:0;left:14%;right:14%;height:var(--bar);font-size:clamp(13px,1.55vw,24px);line-height:1.2}
#reel button{position:absolute;z-index:2;right:2vw;top:calc(var(--bar)/2);transform:translateY(-50%);pointer-events:auto;background:none;border:0;color:#eadac0;width:auto;padding:6px;cursor:pointer;font:14px Georgia,serif}
#reel button:hover{color:white}
body.screening #st-whisp,body.screening #st-epi,body.screening #hud,body.screening #fps{visibility:hidden}
@media(max-width:700px){#reel .line{left:4%;right:4%}#reel{--bar:12vh}}
`;
document.head.append(filmStyle);
const filmSkip=reel.querySelector('button');
bindHint(filmSkip,'{accept}  Salta');
filmSkip.onclick=()=>skipFilm();
addEventListener('keydown',e=>{
  if(!film)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(!e.repeat&&['Enter','NumpadEnter','Escape','Space'].includes(e.code))skipFilm()
},true);

function filmScript(id){
  if(id=='wake')return {title:'Il risveglio',sub:'Cappella del Risveglio',shots:[
    {duration:3.4,from:[-8,8,13,0,2,-9,50],to:[-4.1,3.8,8.2,0,1.4,-5,46],
     pose:'sit',start:1,end:1,caption:'Ventisei tombe. E una fossa ancora vuota.'},
    {duration:2.9,from:[1.7,.32,1.4,.15,.68,.1,37],to:[1.45,1.23,1.9,0,1.52,0,39],
     pose:'sit',start:1,end:0,glow:[1,.53,.14],caption:'Alzati, pellegrino.'},
    {duration:3.5,from:[-1.6,1.22,-2.9,2,2,11,45],to:[-2.9,2.1,-5.7,1,5,21,52]}
  ]};
  if(id=='gate')return {title:'Rocca Cinerea',sub:'Oltre i tre Sigilli',shots:[
    {duration:2.8,from:[-4.3,.65,9.3,.1,2.6,.4,48],to:[-2.1,3.1,8.7,0,4,.28,48],caption:'Il muschio. La luna. Il giuramento.'},
    {duration:2.9,from:[.3,3.7,8.3,0,4,.3,48],to:[0,4.05,6.8,0,4,.3,52],caption:'Tre serrature cedono a un solo battito.'},
    {duration:3.9,from:[0,2,5.7,0,3,-23,54],to:[0,3.1,-9,0,9,-45,60]}
  ]};
  if(id=='triad')return {title:'I Tre Giurati',sub:'Un solo battito',shots:[
    {duration:2.7,from:[-6,5.4,12,0,1,-1,50],to:[-2.7,2.25,10,0,1.4,-1,51],caption:'Abbiamo teso i polsi allo stesso fuoco.'},
    {duration:2.2,from:[3.6,1.09,3.55,2.65,1.99,.2,44],to:[2.15,1.58,3.25,2.73,2.25,.1,42],roles:{triadStaff:{pose:'invoke',start:0,end:.37}},glow:[1,.74,.34]},
    {duration:2.1,from:[-4,1.66,2.55,-2.8,1.7,0,32],to:[-2.37,1.23,3.05,-2.61,1.4,.1,44],roles:{triadBlade:{pose:'slash1',start:0,end:.34}},glow:[1,.22,.11],caption:'Se un cuore tace, gli altri lo portano.'},
    {duration:3.65,from:[.31,1.32,3.6,0,2,1.25,37],to:[0,1.46,10.3,0,1.13,.3,42],pose:'gs1',start:0,end:.31,glow:[1,.58,.21]}
  ]};
  return endingFilms.includes(id)?endingFilm(id):bossFilm(id)
}
function filmStage(id,set){
  if(endingFilms.includes(id))return endingStage(id,set);
  if(id=='wake')return {x:-.3,z:178,yaw:PI,roles:[['hero',0,0],['keeper',-4.9,.5]]};
  if(id=='gate')return {x:0,z:-92,yaw:0,roles:[]};
  if(id=='triad')return {x:cloister.x,z:cloister.z,yaw:PI/2,
    roles:[['triad',0,1.35],['triadBlade',-2.68,0],['triadStaff',2.68,0]]};
  const b=BOSS[id],a=ARENAS[b.a];
  return {x:b.x,z:b.z,yaw:Math.atan2(a.x-b.x,a.z-b.z),roles:[[id,0,0]]}
}
function filmActor([type,u,v,mesh]){
  const e=mkE(ET[type]||{scale:1,r:.36,w:1},0,0);
  e.mesh=mesh||(type=='hero'?'p_sword':type);e.type=type;
  if(type=='hero'&&armorCode(S.gear.armor)){
    const wp=mesh=='unarmed'?'none':mesh=='p_king'?'king':'sword';
    e.mesh=wornMesh('cinema',wp,armorCode(S.gear.armor))
  }
  if(type.startsWith('triad'))e.bid='triad';
  e.u=u;e.v=v;e.time=0;e.vis=true;
  return e
}
function filmGallery(){
  const entries=filmList.map(id=>{
    const f=filmScript(id),ready=f&&(S.f['film_'+id]||(endingFilms.includes(id)
      ? S.f.st_ending===id
      : id=='wake'||S.f[id]||S.f['mem_boss_'+id]));
    return {t:ready?f.title:'Scena da scoprire',off:!ready,r:ready?Math.round(f.shots.reduce((t,s)=>t+s.duration,0))+' s':'',f:()=>playFilm(id,filmGallery)}
  });
  menu('Scene','Rivedi i momenti della tua storia.',[...entries,{t:'Indietro',f:pauseM}],{back:pauseM})
}
// Le prime visite restano registrate anche in gruppo. La simulazione di rete non si ferma.
function visitFilm(id){
  if(!filmList.includes(id)||S.f['film_'+id]===S.ng+1)return false;
  S.f['film_'+id]=S.ng+1;save();
  return !NET.on&&O.films!==0&&playFilm(id)
}
function playFilm(id,back=null){
  if(film||NET.on||!filmList.includes(id)||!back&&G.mode!='play')return false;
  const script=filmScript(id);
  if(!script)return false;
  film={...script,id,back,index:0,t:0,elapsed:0,ending:endingFilms.includes(id),
    camera:{...CAM},environment:structuredClone(E),weather:{...WEATHER},particles:PT.d,particleIndex:PT.i,zone:G.zone,
    shotsInAir:PRJ.splice(0),hazards:HZ.splice(0)};
  PT.d=new Float32Array(PT.d.length);PT.i=0;
  WEATHER.ripples=new Float32Array(32);WEATHER.bolt=null;WEATHER.flash=0;
  G.mode='film';MI=null;mEl.className='hid';
  IN.k={};IN.buf=null;IN.guard=IN.guardM=IN.sprint=IN.heavyHeld=0;resetPadActions();
  document.body.classList.add('screening');reel.hidden=false;
  reel.querySelector('strong').textContent=film.title;
  reel.querySelector('small').textContent=film.sub;
  frameFilm(0);
  soundscape.startFilm(film);
  return true
}
function skipFilm(){
  if(!film)return;
  const f=film;film=null;
  soundscape.endFilm();
  reel.hidden=true;document.body.classList.remove('screening');
  Object.assign(CAM,f.camera);Object.assign(E,f.environment);Object.assign(WEATHER,f.weather);
  PT.d=f.particles;PT.i=f.particleIndex;
  PRJ.push(...f.shotsInAir);HZ.push(...f.hazards);
  G.zone=f.zone;
  if(f.back){G.mode='menu';f.back()}
  else{
    G.mode='play';
    if(!locked()&&wantLock)lockP()
  }
  f.done?.()
}
function filmPoint(u,h,v){
  const {x,z,yaw}=film.stage;
  return [x+u*cos(yaw)+v*sin(yaw),hAt(x,z)+h,z-u*sin(yaw)+v*cos(yaw)]
}
function frameFilm(dt){
  const f=film;f.t+=dt;f.elapsed+=dt;
  let shot=f.shots[f.index];
  if(f.t>=shot.duration){
    f.t-=shot.duration;shot=f.shots[++f.index];
    if(!shot)return skipFilm()
  }
  const u=clamp(f.t/shot.duration,0,1),k=lerp(u,sstep(0,1,u),.61);
  if(!f.stage||f.shot.set!==shot.set){
    f.stage=filmStage(f.id,shot.set);
    f.actors=f.stage.roles.map(filmActor);
    PT.d.fill(0);PT.i=0;
    f.snap=true
  }
  if(f.ending&&f.shot!==shot){
    WEATHER.set(f.id=='winter'&&f.index>0?'snow':'clear',true);
    f.hour=shot.hour??(f.id=='winter'?22:18.5)
  }
  const a=shot.from.map((v,i)=>lerp(v,shot.to[i],k));
  const [x,y,z]=filmPoint(a[0],a[1],a[2]),[tx,ty,tz]=filmPoint(a[3],a[4],a[5]);
  const cy=max(y,hAt(x,z)+.23),len=hyp(tx-x,ty-cy,tz-z)||1;
  Object.assign(CAM,{x,y:cy,z,dx:(tx-x)/len,dy:(ty-cy)/len,dz:(tz-z)/len,l:0});
  f.fov=a[6]*PI/180;
  const last=f.index===f.shots.length-1,tail=shot.duration-f.t;
  reel.querySelector('.iris').style.opacity=max(1-sstep(0,.52,f.elapsed),last?sstep(.52,0,tail):0);
  const credit=reel.querySelector('.credit');
  credit.style.opacity=last?sstep(.44,1.23,f.t)*sstep(.22,.74,tail):0;
  credit.style.transform='translateY('+((1-k)*9)+'px)';
  const subtitle=reel.querySelector('.line');
  if(f.shot!==shot){subtitle.textContent=shot.caption||'';f.shot=shot}
  subtitle.style.opacity=sstep(.04,.31,f.t)*sstep(.04,.31,tail);
  for(const [i,e] of f.actors.entries()){
    const part=shot.roles?.[e.type]||(i===0?shot:{});
    const [x0,z0,x1,z1]=part.move||[0,0,0,0];
    const [X,,Z]=filmPoint(e.u+lerp(x0,x1,k),0,e.v+lerp(z0,z1,k));
    e.x=X;e.z=Z;e.y=hAt(X,Z);e.time=f.elapsed;
    e.yaw=f.stage.yaw+(part.yaw??(f.ending?0:e.type=='keeper'?1.23:-.085*e.u));
    e.dis=part.dissolve?sstep(...part.dissolve,u):0;
    if(f.ending&&endingProp(f,e,u))continue;
    e.clip=CL[part.pose]||null;e.ct=e.clip?e.clip.dur*lerp(part.start??0,part.end??1,k):0;
    e.state=e.clip?'atk':'idle';e.spd=hyp(x1-x0,z1-z0)/shot.duration;
    animate(e,f.snap ? .3 : dt);
    if(shot.glow&&e.dis<1&&(shot.roles?part.pose:i===0)){
      const s=e.T.scale;
      for(let j=rnd();j<dt*48;j++)emit(X+rnd(-.65,.65)*s,e.y+rnd(.2,1.65)*s,Z+rnd(-.6,.6)*s,
        rnd(-.22,.22),rnd(.5,1.35),rnd(-.2,.2),rnd(.34,.96),.11,...shot.glow)
    }
  }
  if(f.id=='gate')gateEmbers(f,dt);
  if(f.ending)endingEffects(f,u,dt)
}
// Tutto ciò che dipende dalla posizione del giocatore (bioma, ombre, riflessi)
// usa l'origine del set solo per la durata del disegno.
function drawFilm(dt){
  const f=film,cast=EN,boss=G.boss,t=G.t;
  const {x,z}=f.stage,hero={x:PL.x,y:PL.y,z:PL.z,mount:PL.mount,swim:PL.swim};
  try{
    G.t+=f.elapsed;G.boss=null;EN=f.actors;
    Object.assign(PL,{x,y:hAt(x,z),z,mount:0,swim:0});
    updEnv(dt,f.snap);f.snap=false;
    if(f.ending)endingLight(f);
    render(dt)
  }finally{
    Object.assign(PL,hero);EN=cast;G.boss=boss;G.t=t
  }
}

// Infrange in sequenza i tre medaglioni. Il velo al centro cede per ultimo.
const sealInk=[[.52,.92,.35],[.38,.67,1],[1,.55,.13]];
function gateEmbers(f,dt){
  for(let i=0;i<3;i++){
    const t=f.elapsed-3.04-i*.79;
    if(t>=0&&t<dt)burst((i-1)*3,18,-91.5,94,5,.88,.25,sealInk[i],3,0);
  }
  if(f.elapsed>=5.13&&f.elapsed-dt<5.13)burst(0,18,-91.6,145,9,.88,.36,[1,.68,.26],2,0)
}
function drawFilmFx(){
  if(film.ending){drawEndingFx(film);return}
  if(film.id=='triad'){drawOath();return}
  if(film.id!='gate')return;
  const t=film.elapsed,fade=sstep(5.36,5,t);
  if(!fade)return;
  function ink(x,y,c,k,a=0){dv(x,18+y,-91.64,c[0]*k,c[1]*k,c[2]*k,a)}
  for(const [x,y] of [[-6,-4],[6,-4],[-6,4],[-6,4],[6,-4],[6,4]])ink(x,y,[.21,.06,.025],fade,.79*fade);
  for(let i=0;i<3;i++){
    const c=sealInk[i],cx=(i-1)*3,b=t-3.04-.79*i,f=sstep(.12,0,b);
    if(!f)continue;
    const pulse=.83+.25*sin(t*4+i)+sstep(-.4,.03,b);
    function stroke(x,y,X,Y,w=.028){
      const l=hyp(X-x,Y-y),u=(y-Y)*w/l,v=(X-x)*w/l;
      for(const [a,b] of [[x-u,y-v],[X-u,Y-v],[X+u,Y+v],[X+u,Y+v],[x+u,y+v],[x-u,y-v]])
        ink(cx+a,b,c,f*pulse)
    }
    function arc(x,y,r,start,end,w=.025){
      for(let j=0;j<28;j++){
        const a=lerp(start,end,j/28),b=lerp(start,end,(j+1)/28);
        stroke(x+r*cos(a),y+r*sin(a),x+r*cos(b),y+r*sin(b),w)
      }
    }
    if(i===0){
      // Le corna di Ulmarg, la falce di Serin e i tre anelli del patto.
      for(const s of [-1,1]){
        stroke(0,-.63,.19*s,-.14,.043);stroke(.19*s,-.14,.5*s,.18,.043);
        stroke(.5*s,.18,.58*s,.46);stroke(.19*s,-.14,.16*s,.52);
        stroke(.32*s,0,.4*s,.49);stroke(.12*s,-.38,.49*s,-.21)
      }
    }else if(i===1){
      arc(0,0,.66,1.14,TAU-1.14,.042);
      arc(.43,0,.62,1.82,TAU-1.82,.031);
      stroke(.39,-.18,.39,.18,.032);stroke(.25,0,.53,0,.032)
    }else for(let j=0;j<3;j++){
      const a=TAU*j/3;
      arc(.32*sin(a),.32*cos(a),.37,0,TAU,.04)
    }
    for(const [r,n,w,spin] of [[1.14,48,.032,0],[.98,12,.042,.25],[.91,12,.012,-.32]]){
      for(let j=0;j<n;j++){
        for(const [step,edge] of [[0,0],[0,1],[1,1],[1,1],[1,0],[0,0]]){
          const a=(j+step)*TAU/n+spin*t,R=(r+w*edge)*(1+.5*sstep(-.19,.08,b));
          ink(cx+R*sin(a),R*cos(a),c,f*pulse)
        }
      }
    }
  }
}
