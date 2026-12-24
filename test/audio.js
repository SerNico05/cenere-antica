// Prova i campioni incorporati, il percorso Web Audio e gli stacchi di regia.
const check=(v,m)=>{if(!v)throw Error(m)};
const wait=t=>new Promise(r=>setTimeout(r,t));
const names=Object.keys(AUDIO_DATA),samples=new Map();
for(const name of names){
  const b=await soundscape.buffer(name);
  check(b?.duration>.3&&b.getChannelData(0).some(x=>Math.abs(x)>.01),'File audio '+name);
  samples.set(b,name)
}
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
  S.hour=23;await flush();check(started.some(v=>v.name=='moon'),'Notte');
  S.hour=12;await flush();check(started.some(v=>v.name=='fields'),'Giorno');
  G.boss={ph2:true};await flush();G.boss=null;
  check(started.some(v=>v.name=='battle'&&v.src.loop),'Tema degli scontri');
  WEATHER.set('clear',true);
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
  return {campioni:names.length,scene:filmList.length,effetti:count}
}finally{
  proto.start=start;proto.stop=stop;
  if(film)skipFilm();
  Object.assign(O,opts);setVol();WEATHER.auto();T.start(1)
}
