/* ===== CARTA DEL MONDO ===== */
// Disegna il terreno una sola volta. Le coordinate della carta sono quelle di gioco.
const MAPC=document.createElement('canvas');
MAPC.width=0;
function drawAtlas(){
  const density=1.5,size=WORLD_SIZE*density;
  MAPC.width=MAPC.height=size;
  const g=MAPC.getContext('2d'),im=g.createImageData(size,size);
  const shallow=[86,143,147],deep=[33,77,92];
  const inks=[[201,169,112],[128,142,99],[172,163,138],[165,119,90],[107,126,91],[143,168,132],[180,106,77],[226,181,154],[167,198,219]];
  // Precalcola i colori sulla griglia, poi interpola per disegnare le isoipse.
  const color=new Float32Array(HG.length*3);
  for(let j=0;j<GN;j++)for(let i=0;i<GN;i++){
    const x=i*CELL+WORLD_MIN,z=j*CELL+WORLD_MIN,k=j*GN+i,w=zoneW(x,z);
    for(let a=0;a<3;a++)for(let l=0;l<w.length;l++)color[3*k+a]+=inks[l][a]*w[l]
  }
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=i/density+WORLD_MIN,z=j/density+WORLD_MIN,h=hAt(x,z);
    const fx=i/(density*CELL),fz=j/(density*CELL),ix=fx|0,iz=fz|0,k=ix+iz*GN;
    const dx=hAt(x+1,z)-hAt(x-1,z),dz=hAt(x,z+1)-hAt(x,z-1);
    const grain=(hs(i,j)-.5)*22+(vn(x*.18,z*.18)-.5)*11+(vn(x*.053,z*.053)-.5)*19;
    const edge=min(i,j,size-1-i,size-1-j)/density;
    const shade=clamp((dx+dz*.65)*16,-65,41)-min(19,(dx*dx+dz*dz)*2);
    const line=abs(h-4*Math.round(h/4))/max(.05,Math.sqrt(dx*dx+dz*dz));
    const ink=18*(1-sstep(.04,.31,line))*sstep(.04,.5,abs(dx)+abs(dz));
    const rim=1-sstep(2,34,edge),summit=sstep(15,38,h);
    const light=shade+grain-ink-rim*48;
    const depth=WATER-h,salt=depth>0?saltWeight(x,z):0;
    for(let a=0;a<3;a++){
      const v=k*3+a,across=n=>lerp(color[n],color[n+3],fx-ix);
      let c=lerp(across(v),across(v+3*GN),fz-iz);
      c=lerp(c,205-20*a,summit*.8)+light;
      if(depth>0){
        c=lerp(shallow[a],deep[a],sstep(0,6,depth))+grain*.55+shade*.23;
        if(salt)c=lerp(c,[213,116,117][a]+shade*.5+grain,salt);
        if(depth<.14)c-=30;
        if(depth>.35&&depth<.52)c+=27
      }else if(depth>-.28)c+=17;
      im.data[(j*size+i)*4+a]=c
    }
    im.data[(j*size+i)*4+3]=255
  }
  g.putImageData(im,0,0);
  g.scale(density,density);g.translate(-WORLD_MIN,-WORLD_MIN);
  g.lineJoin=g.lineCap='round';
  // Sentieri, muri e torri seguono i dati usati dalle collisioni.
  for(const [width,col] of [[4.4,'#63442ab5'],[3.1,'#eed298'],[.7,'#ad7a4880']]){
    g.strokeStyle=col;g.lineWidth=width;g.beginPath();
    for(const road of ROADS){
      g.moveTo(road[0][0],road[0][1]);
      for(const [x,z] of road)g.lineTo(x,z)
    }
    g.stroke()
  }
  for(const {x0,z0,x1,z1,th} of mapWalls){
    g.beginPath();g.moveTo(x0,z0);g.lineTo(x1,z1);
    g.strokeStyle='#4b3428';g.lineWidth=th+1.4;g.stroke();
    g.strokeStyle='#d5b985';g.lineWidth=th;g.stroke()
  }
  for(const {x,z,r} of mapTowers){
    g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle='#63483a';g.fill();
    g.strokeStyle='#efcf99';g.lineWidth=1;g.stroke()
  }
  // Le navi seguono le stesse coordinate e la stessa rotazione dei relitti.
  for(const {x,z,yaw,s} of saltFleet){
    g.save();g.translate(x,z);g.rotate(-yaw);g.scale(s,s);
    g.strokeStyle='#4b2924';g.lineWidth=.85;g.fillStyle='#ab573c';
    g.beginPath();g.moveTo(-9,-2);g.lineTo(5,-2.8);g.lineTo(11,0);g.lineTo(5,2.8);g.lineTo(-9,2);g.closePath();g.fill();g.stroke();
    g.beginPath();for(const X of [-4,3]){g.moveTo(X,-4);g.lineTo(X,4)}g.stroke();g.restore()
  }
  // Piccole incisioni di alberi e rilievi.
  for(const {x,z,s,kind} of mapTrees){
    if(grid(RDG,x,z)>.1||slopeAt(x,z)>.6)continue;
    g.save();g.translate(x,z);g.scale(s,s);
    g.fillStyle=kind==1?'#293f30ad':kind==3?'#693522a8':'#55502397';
    g.strokeStyle='#3d3524bc';g.lineWidth=.55;
    g.beginPath();g.moveTo(0,1.3);g.lineTo(0,-2.5);g.stroke();
    g.beginPath();g.moveTo(-2,0);g.lineTo(-1,-1.7);g.lineTo(-1.6,-1.7);
    g.lineTo(0,-4.7);g.lineTo(1.6,-1.7);g.lineTo(1,-1.7);g.lineTo(2,0);
    g.closePath();g.fill();g.stroke();
    g.strokeStyle='#ffe2a560';g.beginPath();g.moveTo(-1.6,0);g.lineTo(0,-4);g.stroke();
    g.restore()
  }
  for(let z=WORLD_MIN+19;z<WORLD_MAX-14;z+=10)for(let x=WORLD_MIN+15;x<WORLD_MAX-11;x+=12){
    const X=x+hs(z,x)*10,Z=z+hs(x,z)*8;
    if(hAt(X,Z)<21||dawnWeight(X,Z)>.5&&hAt(X,Z)<32||grid(RDG,X,Z)||hs(x,z+7)<.61)continue;
    const h=6+hs(z+2,x)*8;
    g.beginPath();g.moveTo(X-h*.86,Z);g.lineTo(X,Z-h);g.lineTo(X+h*.8,Z);
    g.fillStyle='#f7da9770';g.fill();g.strokeStyle='#4f372891';g.lineWidth=.85;g.stroke();
    g.lineTo(X,Z);g.lineTo(X,Z-h);g.fillStyle='#4c322a73';g.fill();
    g.beginPath();
    for(let i=1;i<=3;i++){
      const d=h*.19*i;g.moveTo(X-d*.86,Z-h+d);g.lineTo(X-d*.42,Z-h+d*1.35)
    }
    g.lineWidth=.5;g.stroke()
  }
  for(const a of arenaList){
    if(a.night||depthAt(a.x))continue;
    g.beginPath();g.arc(a.x,a.z,a.r,0,TAU);
    g.strokeStyle='#482f2085';g.lineWidth=1.1;g.setLineDash([2,3]);g.stroke();g.setLineDash([])
  }
}

const mapEl=$('#map'),chart=$('#chart canvas'),pen=chart.getContext('2d');
const mapView={zoom:1,cx:0,cz:0,size:0,markers:[],hidden:new Set(),drag:null,hover:null,pad:false,cursor:[.5,.5],last:0};
const mapTypes={goal:'Obiettivi',boss:'Boss facoltativi',fire:'Falò accesi',zone:'Nomi delle zone',passage:'Sotterranei',trap:'Trappole',shortcut:'Scorciatoie'};
const zoneLabels=[[69,243],[-347,-66],[325,-73],[0,-191],[-135,-146],[-158,205],[278,115],[-361,101],[0,-363]];
const mapGold='#f6d590',mapMint='#7cf3e7';
function mapSymbol(g,type,x,y,angle=0,col){
  g.save();g.translate(x,y);
  g.lineJoin='round';g.lineCap='round';
  function shape(v,fill,line,width=1.3){
    g.beginPath();g.moveTo(v[0],v[1]);
    for(let i=2;i<v.length;i+=2)g.lineTo(v[i],v[i+1]);
    if(fill){g.closePath();g.fillStyle=fill;g.fill()}
    if(line){g.strokeStyle=line;g.lineWidth=width;g.stroke()}
  }
  function dot(x,y,r,fill,line){
    g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=fill;g.fill();
    if(line){g.lineWidth=1.3;g.strokeStyle=line;g.stroke()}
  }
  const dark='#271c14';
  if(type=='player'||type=='mate'){
    g.rotate(PI-angle);
    dot(0,0,11,'#211d1888',col||'#fff3c8');
    shape([0,-14,8,9,0,5,-8,9],col||'#fff',dark,2)
  }else if(type=='village'){
    dot(0,0,10,dark,'#e1ba80');
    shape([-7,0,0,-6,7,0,5,0,5,5,1.5,5,1.5,1,-1.5,1,-1.5,5,-5,5,-5,0],'#f4d296')
  }else if(type=='passage'){
    dot(0,0,11,dark,'#8de4da');
    shape([-7,5,-7,-2,-4,-7,4,-7,7,-2,7,5,4,5,4,-1,2,-4,-2,-4,-4,-1,-4,5],'#8de4da');
    shape([-2,1,0,3,2,1,0,6],'#ffe5b6')
  }else if(type=='shortcut'){
    const ink=col=='open'?mapMint:'#f5c46b';
    dot(0,0,10,dark,ink);
    if(col=='lever'){
      shape([-5,5,5,5],null,ink,2);shape([-2,4,3,-4],null,ink,2);dot(3,-4,2.1,ink)
    }else if(col=='open')shape([-5,0,-1,4,6,-4],null,ink,2);
    else{
      shape([-5,5,-5,-5,5,-5,5,5,-5,5],null,ink);
      for(const x of [-2,2])shape([x,-5,x,5],null,ink,1.4)
    }
  }else if(type=='trap'){
    shape([-8,6,0,-8,8,6],'#722e21','#ffbd75');
    shape([0,-3,0,1.4],null,'#ffe8a6',2);dot(0,3.8,1,'#ffe8a6')
  }else if(type=='goal'){
    shape([0,-14,12,0,0,14,-12,0],'#621d18',mapGold,1.6);
    shape([0,-9,7,0,0,9,-7,0],'#e14b32','#ffb46b');
    shape([0,-5,3,0,0,5,-3,0],'#fff4c2')
  }else if(type=='pin'){
    shape([0,1,-9,-10,0,-18,9,-10],dark,mapMint,1.8);dot(0,-10,3,mapMint)
  }else if(type=='drop'){
    dot(0,0,10,dark,'#cdf99b');
    shape([0,-8,2,-2,7,0,2,2,0,8,-2,2,-7,0,-2,-2],'#b4fa7c')
  }else if(type=='zone'){
    g.font='italic 20px Georgia';g.fillStyle=mapGold;g.textAlign='center';g.fillText('Aa',0,6)
  }else{
    dot(0,0,11,dark,mapGold);
    if(type=='fire'){
      shape([-6,2,-4,-4,-2,-1,1,-9,5,-3,6,2,3,6,-3,6],'#ff8b23');
      shape([-3,4,0,-2,3,4,0,6],'#fff2a1');
      shape([-6,7,6,7],null,mapGold)
    }else{
      shape([-8,-7,-4,-3,0,-5,4,-3,8,-7,6,0,4,4,2,6,-2,6,-4,4,-6,0],'#f2bb79');
      shape([-5,-1,-1,0,-2,2,-4,1],dark);shape([5,-1,1,0,2,2,4,1],dark);
      shape([0,2,1,5,-1,5],dark)
    }
  }
  g.restore()
}
for(const [type,title] of Object.entries(mapTypes)){
  const b=document.createElement('button'),c=document.createElement('canvas');
  c.width=c.height=54;const ctx=c.getContext('2d');ctx.scale(2,2);mapSymbol(ctx,type,13.5,13.5);
  b.append(c,title);b.setAttribute('aria-pressed','true');$('#legend').append(b);
  b.onclick=()=>{
    const h=mapView.hidden;
    if(h.has(type))h.delete(type);else h.add(type);
    b.setAttribute('aria-pressed',String(!h.has(type)));drawMap()
  }
}
function mapRose(g,x,y,r){
  g.save();g.translate(x,y);g.scale(r/24,r/24);
  g.strokeStyle='#352519';g.lineWidth=1;
  for(const k of[15,18]){g.beginPath();g.arc(0,0,k,0,TAU);g.stroke()}
  for(let i=0;i<8;i++){
    const len=i%2?13:24;
    for(const s of[-1,1]){
      g.beginPath();g.moveTo(0,0);g.lineTo(s*3.5,-4);g.lineTo(0,-len);g.closePath();
      g.fillStyle=s>0?'#372419':'#f9df9c';g.fill();g.stroke()
    }
    g.rotate(PI/4)
  }
  g.font='bold 14px Georgia';g.textAlign='center';g.fillStyle='#ffedbb';g.lineWidth=3;
  g.strokeText('N',0,-28);g.fillText('N',0,-28);g.restore()
}
function mapPoints(){
  const marks=[],room=depthAt(PL.x);
  if(room){
    marks.push({type:'passage',...room.exit,n:'Uscita'});
    const open=WF(room.gateKey),g=room.gate,l=room.lever;
    marks.push({type:'shortcut',x:g.x,z:g.z,n:open?'Scorciatoia aperta':'Grata chiusa',col:open?'open':'closed'});
    if(!open)marks.push({type:'shortcut',x:l.x,z:l.z,n:'Leva della scorciatoia',col:'lever'});
    const jets={vesper:'Getti di vapore',glass:'Getti di cristallo',roots:'Getti di brace',ossuary:'Getti di gelo'};
    const traps={'^':'Grata a punte',A:'Pedana a dardi',G:jets[room.id],P:'Lama a pendolo'};
    for(const t of room.traps)marks.push({type:'trap',x:t.x,z:t.z,n:traps[t.k]})
  }else for(const d of DEPTHS)marks.push({type:'passage',...d.entry,n:d.name+(WF(d.boss)?' ✓':'')});
  if(!room&&mapView.zoom>=1.55&&!mapView.hidden.has('zone')){
    for(const {x,z,n} of hamlets)marks.push({type:'village',x,z,n})
  }
  for(const [x,z,n] of goals())marks.push({type:'goal',x,z,n});
  for(const id of BID)if(id!='king'&&(!BOSS[id].seal||id=='triad'&&WF('gate'))&&!WF(id)&&(!ET[id].night||nightArenaOpen())){
    const a=ARENAS[BOSS[id].a];if(depthAt(a.x)===room)marks.push({type:'boss',x:a.x,z:a.z,n:ET[id].n,night:a.night})
  }
  for(const f of FIRES)if(S.fires[f.id]&&depthAt(f.x)===room)marks.push({...f,type:'fire'});
  if(S.drop)marks.push({...chartTarget(S.drop),type:'drop',n:S.drop.n+' ceneri'});
  for(const r of RPS)if(r.ok){
    const {x,z}=chartTarget(r);
    marks.push({x,z,type:'mate',n:r.name,col:RCOL[r.pid],yaw:r.yaw})
  }
  marks.push({type:'player',n:'Tu',x:PL.x,z:PL.z,yaw:PL.yaw});
  return marks.filter(m=>!mapView.hidden.has(m.type))
}
const mapScale=()=>mapView.size*mapView.zoom/(depthAt(PL.x)?.span??WORLD_SIZE);
const onMap=(x,z)=>[mapView.size/2+(x-mapView.cx)*mapScale(),mapView.size/2+(z-mapView.cz)*mapScale()];
const fromMap=(u,v)=>[mapView.cx+(u-mapView.size/2)/mapScale(),mapView.cz+(v-mapView.size/2)/mapScale()];
function markerNear(u,v){
  let nearest=null,d=15;
  for(const m of mapView.markers){
    const dist=hyp(m.u-u,m.v-v);
    if(dist<=d){nearest=m;d=dist}
  }
  return nearest
}
// La freccia resta nella posizione esatta. Sposta solo i simboli troppo vicini,
// collegandoli al punto di origine e conservando x,z per la meta e la distanza.
function placeSymbols(g,marks,w,space){
  const placed=[];
  for(let i=marks.length-1;i>=0;i--){
    const m=marks[i],[x,y]=onMap(m.x,m.z);
    m.u=x;m.v=y;
    if(x<0||x>w||y<0||y>w)continue;
    const free=(u,v)=>placed.every(q=>hyp(q.u-u,q.v-v)>23);
    if(!free(x,y)){
      for(let j=0;j<24;j++){
        const a=(j%12)*TAU/12-PI/2,r=j<12?27:49,u=x+r*cos(a),v=y+r*sin(a);
        if(u<13||u>w-13||v<13||v>w-13||!free(u,v))continue;
        m.u=u;m.v=v;
        g.beginPath();g.moveTo(x,y);g.lineTo(u,v);
        g.strokeStyle='#352416';g.lineWidth=2;g.stroke();
        g.strokeStyle='#f9d895';g.lineWidth=1;g.stroke();break
      }
    }
    placed.push(m);space.push([m.u,m.v,15,15])
  }
}
function mapInfo(mark){
  const info=$('#mapInfo'),pin=chartTarget(S.pin),room=depthAt(PL.x);
  const names={village:'Villaggio abbandonato',goal:'Obiettivo',boss:'Boss facoltativo',fire:'Falò acceso',mate:'Compagno',drop:'Ceneri perdute',passage:room?'Passaggio':'Sotterraneo',trap:'Trappola',shortcut:'Scorciatoia'};
  const target=mark&&mark.type!='player'?mark:pin;
  const location=zoneW(PL.x,PL.z);
  const title=target?(names[target.type]||'Meta personale'):'Posizione attuale';
  const spot=target||PL,site=!room&&sanctuaryNames[sanctuaryAt(spot.x,spot.z)];
  const place=target?target.n:room?room.name:site||ZN[location.indexOf(max(...location))];
  const details=target?(site?site+' · ':'')+Math.round(hyp(target.x-PL.x,target.z-PL.z))+' m in linea d’aria':
     room?(WF(room.boss)?'Miniboss sconfitto':'Miniboss in vita')+'  ·  '+(S.f[room.secret]?'Reliquia raccolta':'Reliquia nascosta'):
     'Falò '+FIRES.filter(f=>S.fires[f.id]).length+'/'+FIRES.length+'  ·  Boss '+BID.filter(id=>WF(id)).length+'/'+BID.length;
  for(const [i,t] of [title,place,details].entries())if(info.children[i].textContent!==t)info.children[i].textContent=t;
  $('#unpin').classList.toggle('hid',!pin)
}
function drawFloorPlan(g,w,d){
  const [x0,z0]=onMap(d.cx,0),s=mapScale();
  const roots=d.theme=='roots',ice=d.theme=='ossuary';
  g.save();g.fillStyle=roots?'#281312':ice?'#101b33':d.cave?'#0c2129':'#21191a';g.fillRect(0,0,w,w);
  g.translate(x0,z0);g.scale(s,s);
  g.lineWidth=.09;g.strokeStyle='#e3c68824';
  const half=d.span/2;
  for(let i=-half;i<=half;i+=TILE){
    g.beginPath();g.moveTo(-half,i);g.lineTo(half,i);g.moveTo(i,-half);g.lineTo(i,half);g.stroke()
  }
  const visible=k=>k&&k!='#'&&(!secretTile(k)||S.f[d.id+'Found']);
  const path=new Path2D();
  for(const {x,z,i,j,k} of d.cells){
    if(!visible(k))continue;
    const X=x-d.cx,h=TILE/2;
    g.fillStyle=secretTile(k)?'#9a733d':roots?'#913d29':ice?'#4c6789':d.cave?'#396268':'#705048';
    g.fillRect(X-h,z-h,TILE+.03,TILE+.03);
    for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
      if(visible(d.rows[j+b]?.[i+a]))continue;
      path.moveTo(X+(a-b)*h,z+(a+b)*h);path.lineTo(X+(a+b)*h,z+(b-a)*h)
    }
  }
  g.lineCap='round';g.lineWidth=.85;g.strokeStyle='#120f0e';g.stroke(path);
  g.lineWidth=.31;g.strokeStyle=roots?'#ff9961':ice?'#ceeaff':d.cave?'#9ad9d1':'#efc788';g.stroke(path);
  const a=d.arena;g.beginPath();g.arc(a.x-d.cx,a.z,a.r,0,TAU);
  g.fillStyle='#280f1660';g.fill();g.strokeStyle='#eab376';g.setLineDash([.6,.6]);g.stroke();
  g.restore()
}
function drawMap(){
  if(G.mode!='map')return;
  const v=mapView,g=pen,w=chart.clientWidth;
  if(!w)return;
  v.size=w;
  const res=Math.round(w*clamp(devicePixelRatio,1,2));
  if(chart.width!=res)chart.width=chart.height=res;
  const room=depthAt(PL.x),span=room?.span??WORLD_SIZE,margin=span*(1-1/v.zoom)/2;
  const mid=(WORLD_MIN+WORLD_MAX)/2,X=room?room.cx:mid,Z=room?0:mid;
  v.cx=clamp(v.cx,X-margin,X+margin);v.cz=clamp(v.cz,Z-margin,Z+margin);
  if(v.room!==room||!v.initialized){
    v.room=room;v.initialized=true;
    $('#map h1').textContent=room?room.name:'Terre di Cenere';
    for(const [i,key] of Object.keys(mapTypes).entries()){
      const button=$('#legend').children[i];
      button.style.display=(room?key=='zone':key=='trap'||key=='shortcut')?'none':'';
      button.lastChild.textContent=room&&key=='passage'?'Uscita':room&&key=='boss'?'Miniboss':mapTypes[key]
    }
  }
  g.setTransform(res/w,0,0,res/w,0,0);
  const [left,top]=onMap(WORLD_MIN,WORLD_MIN);
  if(room)drawFloorPlan(g,w,room);else g.drawImage(MAPC,left,top,w*v.zoom,w*v.zoom);
  g.strokeStyle='#3d281cb3';g.lineWidth=1;
  for(const a of[4,7])g.strokeRect(a,a,w-a*2,w-a*2);
  g.textAlign='center';g.lineJoin='round';
  const marks=v.markers=mapPoints();
  $('#map header small').textContent=dayPhase(worldHour())+' · '+hourLabel();
  for(const m of marks)if(m.night){
    const [u,y]=onMap(m.x,m.z);
    g.strokeStyle='#4b397f';g.lineWidth=2;g.setLineDash([3,3]);
    g.beginPath();g.arc(u,y,ARENAS.nivara.r*mapScale(),0,TAU);g.stroke();g.setLineDash([])
  }
  const space=[];
  placeSymbols(g,marks,w,space);
  const point=v.pad?v.cursor.map(q=>q*w):v.hover;
  const hover=point&&markerNear(...point);
  const rose=clamp(w*.04,14,30);
  if(v.zoom==1){
    mapRose(g,w-rose*1.9,rose*2.15,rose);
    space.push([w-rose*1.9,rose*2.15,rose*1.2,rose*1.6])
  }
  const meters=room?(v.zoom<2?10:4):v.zoom<2?100:v.zoom<4?50:v.zoom<6?25:10,len=meters*mapScale();
  g.font='bold 12px Georgia';g.lineWidth=3;g.strokeStyle='#2c1f17';g.fillStyle='#fff0c1';
  g.strokeText(meters+' m',21+len/2,w-29);g.fillText(meters+' m',21+len/2,w-29);
  g.fillStyle='#3d281c';g.fillRect(20,w-24,len+2,6);g.fillStyle='#fff0c1';g.fillRect(21,w-23,len/2,4);
  space.push([20+len/2,w-28,len/2+6,15]);
  if(S.pin){
    const pin=chartTarget(S.pin),[u,y]=onMap(pin.x,pin.z);
    g.strokeStyle=mapMint;g.lineWidth=2;g.beginPath();g.arc(u,y,17,0,TAU);g.stroke();
    if(!markerNear(u,y))mapSymbol(g,'pin',u,y);
    space.push([u,y-5,18,19])
  }
  // Riserva prima lo spazio delle icone. I nomi secondari si aprono con lo zoom.
  function label(name,u,y,kind){
    const zone=kind=='zone',hovered=kind=='hover';
    const size=zone?clamp(w*.025,13,22):clamp(w*.022,13,17);
    g.font=(zone?'italic ':'')+size+'px Georgia';
    const hw=g.measureText(name).width/2+6,hh=size*.72;
    if(hw>w/2-9)return;
    const offsets=zone?[[0,0],[0,20],[0,-20],[0,40],[0,-40],[-24,26],[24,26],[-24,-26],[24,-26],[0,60],[0,-60]]:[[0,-17-hh],[0,17+hh],[16+hw,0],[-16-hw,0]];
    for(const [dx,dy] of offsets){
      const X=clamp(u+dx,hw+10,w-hw-10),Y=y+dy;
      if(Y<hh+9||Y>w-hh-9||space.some(([x,z,a,b])=>abs(X-x)<a+hw+1&&abs(Y-z)<b+hh+1))continue;
      space.push([X,Y,hw,hh]);
      if(zone){
        g.lineWidth=3;g.strokeStyle='#ecd6a5bd';g.strokeText(name,X,Y+size*.32);
        g.fillStyle='#2b2017'
      }else{
        const bg=g.createLinearGradient(X-hw-6,0,X+hw+6,0);
        const c=kind=='goal'?'#531d17ed':'#261912e8';
        bg.addColorStop(0,'transparent');bg.addColorStop(.12,c);bg.addColorStop(.88,c);bg.addColorStop(1,'transparent');
        g.fillStyle=bg;g.fillRect(X-hw-6,Y-hh,hw*2+12,hh*2);g.fillStyle=hovered?'#fff':'#fff0c5'
      }
      g.fillText(name,X,Y+size*.32);return
    }
  }
  if(hover)label(hover.n,hover.u,hover.v,'hover');
  for(const m of marks){
    if(m.u<0||m.v<0||m.u>w||m.v>w)continue;
    mapSymbol(g,m.type,m.u,m.v,m.yaw,m.col);
    if(m!==hover&&(['goal','drop','mate'].includes(m.type)||room&&['boss','shortcut'].includes(m.type)||m.night||v.zoom>=1.55&&['boss','fire','passage','village'].includes(m.type)))
      label(m.n,m.u,m.v,m.type)
  }
  if(!room&&!v.hidden.has('zone')&&v.zoom<2.6){
    for(const [i,[x,z]] of zoneLabels.entries()){
      const [u,y]=onMap(x,z);if(u>0&&u<w&&y>0&&y<w)label(ZN[i],u,y,'zone')
    }
    const [u,y]=onMap(-60,398);
    if(u>0&&u<w&&y>0&&y<w)label('Via dei Pellegrini',u,y,'zone')
  }
  if(v.pad){
    g.beginPath();g.arc(...point,8,0,TAU);
    g.strokeStyle='#241b13';g.lineWidth=4;g.stroke();
    g.strokeStyle='#fff6d8';g.lineWidth=2;g.stroke()
  }
  mapInfo(hover);
  $('#map output').textContent=Math.round(v.zoom*100)+'%';
  $('#map [data-act="out"]').disabled=v.zoom<=1;
  $('#map [data-act="in"]').disabled=v.zoom>=(room?5:8);
  v.last=performance.now()
}

function mapZoom(factor,u=mapView.size/2,v=mapView.size/2){
  const [x,z]=fromMap(u,v);
  mapView.zoom=clamp(mapView.zoom*factor,1,depthAt(PL.x)?5:8);
  const [nx,nz]=fromMap(u,v);
  mapView.cx+=x-nx;mapView.cz+=z-nz;drawMap()
}
function mapPan(dx,dz){
  mapView.cx+=dx/mapScale();mapView.cz+=dz/mapScale();drawMap()
}
function mapPin(u,v){
  const [x,z]=fromMap(u,v),m=markerNear(u,v);
  if(S.pin&&hyp(x-S.pin.x,z-S.pin.z)*mapScale()<16)delete S.pin;
  else if(m&&m.type!='player')S.pin={x:m.x,z:m.z,n:m.n};
  else if(depthAt(PL.x)){
    const d=depthAt(PL.x),k=depthCell(d,x,z);
    if(k=='#'||secretTile(k)&&!S.f[d.id+'Found'])return;
    S.pin={x,z,n:'Punto segnato'}
  }else S.pin={x:clamp(x,LIMIT_MIN,LIMIT_MAX),z:clamp(z,LIMIT_MIN,LIMIT_MAX),n:'Punto segnato'};
  save();snd('ui');drawMap()
}
function mapAction(action){
  if(action=='close')return mapT();
  if(action=='in'||action=='out')return mapZoom(action=='in'?1.4:1/1.4);
  if(action=='clear'){delete S.pin;save()}
  if(action=='fit'){mapView.zoom=1;mapView.cursor=[.5,.5]}
  drawMap()
}
function mapT(){
  if(G.mode=='map'){
    mapEl.classList.add('hid');G.mode='play';lockP();return
  }
  if(G.mode!='play')return;
  G.mode='map';unlock();IN.buf=null;IN.guardM=IN.heavyHeld=0;IN.k={};
  if(!MAPC.width)drawAtlas();
  Object.assign(mapView,{hover:null,pad:!!GP.layout,drag:null,zoom:1,cursor:[.5,.5]});
  mapEl.classList.remove('hid');drawMap();mapFilter(0)
}
for(const button of mapEl.querySelectorAll('[data-act]'))button.onclick=()=>mapAction(button.dataset.act);
chart.addEventListener('wheel',e=>{
  e.preventDefault();mapView.pad=false;
  mapZoom(Math.exp(-clamp(e.deltaY,-150,150)*.0028),e.offsetX,e.offsetY)
},{passive:false});
chart.onpointerdown=e=>{
  if(e.button==2)return mapAction('clear');
  if(e.button!=0)return;
  chart.setPointerCapture(e.pointerId);
  mapView.pad=false;mapView.drag={x:e.offsetX,y:e.offsetY,moved:false}
};
chart.onpointermove=e=>{
  if(GP.layout)return;
  const d=mapView.drag,wasPad=mapView.pad;
  mapView.pad=false;
  if(d){
    const dx=d.x-e.offsetX,dz=d.y-e.offsetY;
    if(!d.moved&&hyp(dx,dz)<4)return;
    d.moved=true;d.x=e.offsetX;d.y=e.offsetY;
    mapView.hover=null;mapPan(dx,dz)
  }else{
    const prev=mapView.hover?markerNear(...mapView.hover):null;
    mapView.hover=[e.offsetX,e.offsetY];
    if(wasPad||markerNear(...mapView.hover)!==prev)drawMap()
  }
};
chart.onpointerup=e=>{
  // Su un fotogramma lento il rilascio può precedere l'ultimo evento di movimento.
  if(mapView.drag)chart.onpointermove(e);
  if(mapView.drag&&!mapView.drag.moved)mapPin(e.offsetX,e.offsetY);
  mapView.drag=null
};
chart.onlostpointercapture=()=>mapView.drag=null;
chart.onpointerleave=()=>{mapView.hover=null;drawMap()};
addEventListener('resize',drawMap);
function mapKey(c,key){
  if(['KeyM','Escape','KeyE'].includes(c))return mapT();
  if(c.startsWith('Arrow')||c=='Space'){mapView.pad=true;mapView.cursor=[.5,.5]}
  if(key=='+'||c=='Equal'||c=='NumpadAdd')return mapAction('in');
  if(key=='-'||c=='Minus'||c=='NumpadSubtract')return mapAction('out');
  if(c=='Digit0')return mapAction('fit');
  if(c=='Delete'||c=='Backspace')return mapAction('clear');
  if(c=='Space')return mapPin(mapView.size/2,mapView.size/2);
  const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[c];
  if(dir)mapPan(dir[0]*35,dir[1]*35)
}
function mapFilter(step){
  const buttons=Array.from($('#legend').children).filter(b=>b.style.display!='none');
  const current=$('#legend .selected');
  current?.classList.remove('selected');
  const i=max(0,buttons.indexOf(current)),b=buttons[(i+step+buttons.length)%buttons.length];
  b.classList.add('selected');
  if(step)b.scrollIntoView({block:'nearest'});
  return b
}
function mapPad(down,step,x,y,dt){
  if(down('map')||down('back'))return mapT();
  if(step||down('use')){
    const button=mapFilter(step);
    if(down('use'))button.click()
  }
  if(down('lock'))return mapAction('fit');
  const v=mapView,w=v.size;
  if(x||y){
    // Muovi il mirino a qualsiasi zoom. Al bordo scorri anche la carta.
    const delta=[x,y].map((a,i)=>{
      const next=v.cursor[i]+a*abs(a)*dt*.74;
      v.cursor[i]=clamp(next,.012,.988);
      return (next-v.cursor[i])*w
    });
    mapPan(...delta)
  }
  const point=v.cursor.map(q=>q*w);
  if(down('guard')||down('light'))mapZoom(down('guard')?1/1.4:1.4,...point);
  if(down('accept'))mapPin(...point);
  if(down('heal'))mapAction('clear')
}
