// Prova i campioni incorporati, il percorso Web Audio e gli stacchi di regia.
const check=(v,m)=>{if(!v)throw Error(m)};
const wait=t=>new Promise(r=>setTimeout(r,t));
const battles={beast:'ulmarg',serin:'serin',triad:'giurati',king:'aldren'};
const areas=[
  ['fields',0,180],['morgh',-150,20],['vael',331,-22],
  ['rocca',0,-155],['bosco',-125,-120],['moon',-150,155],
  ['scoria',202,86],['mirra',-286,33],['aurora',0,-363]
];
const longTracks=new Set([...Object.values(battles),...areas.map(a=>a[0]),'abissi']);
const names=Object.keys(AUDIO_DATA),samples=new WeakMap();
async function sample(name){
  const b=await soundscape.buffer(name);
  check(b?.duration>.3&&b.getChannelData(0).some(x=>Math.abs(x)>.01),'File audio '+name);
  samples.set(b,name);
  return b
}
for(const name of names)if(!longTracks.has(name))await sample(name);
check(AC.state=='running','Audio sospeso');
const started=[],stopped=new Set(),proto=AudioBufferSourceNode.prototype;
const {start,stop}=proto,opts={...O};
proto.start=function(t,...args){
  if(samples.has(this.buffer))started.push({src:this,name:samples.get(this.buffer),delay:t-AC.currentTime});
  return start.call(this,t,...args)
};
proto.stop=function(...args){stopped.add(this);return stop.apply(this,args)};
const flush=async()=>{soundscape.tick();await Promise.resolve()};
try{
  O.vol=1;O.mus=0;O.effects=.5;setVol();
  check(MG.gain.value===1&&SG.gain.value===.5&&MU.gain.value===0,'Volumi');
  O.mus=.7;setVol();
  S.fires.start=1;
  WEATHER.set('storm',true);await flush();
  const rain=started.find(v=>v.name=='rain'),thunder=started.find(v=>v.name=='thunder');
  check(rain?.src.loop&&started.some(v=>v.name=='embers'),'Pioggia e falò');
  check(thunder?.delay>.1&&thunder.delay<.4,'Ritardo tuono');
  WEATHER.set('snow',true);await flush();
  check(stopped.has(rain.src),'Pioggia durante la neve');
  EN=[];S.hour=12;
  G.boss={ph2:true};await flush();G.boss=null;
  check(started.some(v=>v.name=='battle'&&v.src.loop),'Tema degli scontri');
  WEATHER.set('clear',true);
  const lastLoop=()=>started.findLast(v=>v.src.loop&&(v.name==='battle'||longTracks.has(v.name)));
  const move=async(x,z)=>{T.go(x,z,0);updEnv(0,1);await flush()};
  check(areas.length===ZN.length&&new Set(areas.map(a=>a[0])).size===ZN.length,'Temi distinti');
  for(const [i,[name,x,z]] of areas.entries()){
    const b=await sample(name),prev=lastLoop();
    await move(x,z);
    const music=lastLoop();
    check(G.zone===i&&music?.src.buffer===b&&b.duration>30&&b.numberOfChannels===2,'Tema '+ZN[i]);
    check(stopped.has(prev.src),'Fine tema '+prev.name);
    S.hour=23;await flush();S.hour=12;await flush();
    check(lastLoop()===music&&!stopped.has(music.src),'Ciclo del giorno '+ZN[i])
  }
  await sample('vael');await move(331,-22);
  const vael=lastLoop();
  PL.x=98;PL.z=-15;updEnv(0,1);await flush();
  check(lastLoop()===vael&&!stopped.has(vael.src),'Confine delle rovine');
  await sample('abissi');
  let underground;
  for(const d of DEPTHS){
    await move(d.cx,0);
    underground??=lastLoop();
    check(underground.name==='abissi'&&lastLoop()===underground&&!stopped.has(underground.src),'Tema '+d.name)
  }
  check(stopped.has(vael.src),'Uscita da Vael');
  await move(0,180);
  check(lastLoop().name=='fields'&&stopped.has(underground.src),'Ritorno alla Piana');
  for(const [bid,name] of Object.entries(battles)){
    const b=await sample(name);
    check(b.duration>59&&b.numberOfChannels==2,'Durata e stereo '+name);
    if(bid==='serin')await move(331,-22);
    G.boss={bid,ph2:0,ph3:0};
    if(bid==='serin'){
      // In gruppo il duello di un compagno lontano non interrompe Vael.
      const current=lastLoop(),local=PL.inA;
      try{
        NET.on=1;PL.inA=0;await flush();
        check(lastLoop()===current&&!stopped.has(current.src),'Boss remoto fuori arena')
      }finally{NET.on=0;PL.inA=local}
      check(playFilm(bid),'Ingresso di Serin');await flush();
      check(started.at(-1).name==='moon'&&!started.at(-1).src.loop,'Musica della scena di Serin');
      skipFilm()
    }
    await flush();
    const music=lastLoop();
    check(music.name===name&&music.src.buffer===b,'Tema del boss '+bid);
    G.boss.ph2=1;await flush();
    if(bid=='triad'){G.boss.ph3=1;await flush()}
    check(lastLoop()===music&&!stopped.has(music.src),'Cambio di fase '+bid);
    G.boss=null;await flush();
    check(stopped.has(music.src)&&lastLoop().name===(bid==='serin'?'vael':'fields'),'Fine duello '+bid);
    if(bid==='serin')await move(0,180)
  }
  let count=0;
  for(const id of filmList){
    check(playFilm(id),'Avvio audio '+id);
    await flush();
    const music=started.at(-1);
    check(!music.src.loop&&music.src.buffer.duration>8,'Traccia scena '+id);
    for(const [index,t,name,level] of film.cues){
      check(t>=0&&t<film.shots[index].duration&&level>0&&level<=1,'Tempo o volume '+id);
      film.index=index;film.t=t;
      const n=started.length;
      await flush();await flush();
      check(started.length===n+1&&started[n].name===name,'Sincronizzazione '+id+' '+name);
      count++
    }
    const last=started.at(-1);
    skipFilm();
    check(stopped.has(last.src)&&stopped.has(music.src),'Suono residuo '+id)
  }
  check(count===42,'Effetti delle scene');
  const meter=AC.createAnalyser();
  MG.connect(meter);soundscape.effect('chime',.8);await wait(190);
  const a=new Float32Array(meter.fftSize);meter.getFloatTimeDomainData(a);
  MG.disconnect(meter);
  check(a.some(v=>Math.abs(v)>.001),'Uscita audio muta');
  return {campioni:names.length,zone:areas.length,sotterranei:DEPTHS.length,duelli:Object.keys(battles).length,scene:filmList.length,effetti:count}
}finally{
  proto.start=start;proto.stop=stop;
  if(film)skipFilm();
  Object.assign(O,opts);setVol();WEATHER.auto();T.start(1)
}
