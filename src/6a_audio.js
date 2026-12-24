/* Campioni incorporati da build.py. L'audio non richiede rete o permessi per file locali. */
const soundscape=(()=>{
  let ambience,sceneFx,weatherFilter,score,thunderVoice;
  const buffers=new Map(),layers={},cues=new Set();
  const themes={wake:'fields',gate:'omen',serin:'moon',beast:'omen',triad:'battle',
    king:'omen',usurp:'crownTheme',winter:'winterTheme',oath:'oathTheme'};
  function buffer(name){
    if(!buffers.has(name)){
      const data=Uint8Array.fromBase64 ? Uint8Array.fromBase64(AUDIO_DATA[name])
        : Uint8Array.from(atob(AUDIO_DATA[name]),c=>c.charCodeAt(0));
      buffers.set(name,AC.decodeAudioData(data.buffer).catch(()=>null))
    }
    return buffers.get(name)
  }
  function bus(target){
    const g=AC.createGain();g.connect(target);return g
  }
  // Anche una decodifica ancora in corso si può annullare quando cambia la scena.
  function play(name,target,level,{loop=false,fade=.008,delay=0,offset=0,pan=0,scene=null}={}){
    const gain=bus(target),voice={name,gain,level},start=AC.currentTime+delay;
    gain.gain.value=0;
    buffer(name).then(b=>{
      if(voice.stopped)return;
      if(!b){gain.disconnect();cues.delete(voice);return}
      const t=max(start,AC.currentTime);
      const pos=scene ? scene.elapsed : loop ? 0 : offset+max(0,t-start);
      if(!loop&&pos>=b.duration){gain.disconnect();cues.delete(voice);return}
      const src=voice.source=AC.createBufferSource();
      src.buffer=b;src.loop=loop;
      if(pan&&AC.createStereoPanner){
        const p=AC.createStereoPanner();p.pan.value=pan;src.connect(p);p.connect(gain)
      }else src.connect(gain);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(voice.level,t+fade);
      src.onended=()=>{gain.disconnect();cues.delete(voice)};
      src.start(t,pos%b.duration)
    });
    return voice
  }
  function stop(v,fade=.14){
    if(!v||v.stopped)return;
    v.stopped=true;
    if(!v.source){v.gain.disconnect();return}
    const t=AC.currentTime,p=v.gain.gain;
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
    else{const current=p.value;p.cancelScheduledValues(t);p.setValueAtTime(current,t)}
    p.setTargetAtTime(0,t,fade/5);
    v.source.stop(t+fade)
  }
  function adjust(v,level,tau=.24){
    if(abs(v.level-level)<.002)return;
    v.level=level;
    if(v.source)v.gain.gain.setTargetAtTime(level,AC.currentTime,tau)
  }
  function layer(name,level){
    const v=layers[name];
    if(level<.002){
      if(v){stop(v,.65);delete layers[name]}
    }else if(v)adjust(v,level);
    else layers[name]=play(name,weatherFilter,level,{loop:true,fade:.65})
  }
  function init(){
    ambience=bus(MG);sceneFx=bus(MG);
    weatherFilter=AC.createBiquadFilter();weatherFilter.type='lowpass';
    weatherFilter.frequency.value=18500;weatherFilter.Q.value=.15;weatherFilter.connect(ambience);
    for(const n of ['thunder','steel','flame','chime'])buffer(n)
  }
  function volumes(){
    SG.gain.cancelScheduledValues(AC.currentTime);
    SG.gain.value=film?0:O.effects;
    sceneFx.gain.value=O.effects;ambience.gain.value=O.amb
  }
  function thunder(distance,angle){
    if(!ambience||AC.state!='running'||depthAt(PL.x)||film)return;
    stop(thunderVoice);
    thunderVoice=play('thunder',weatherFilter,.95-distance*.003,
      {delay:distance/343,pan:sin(angle)*.76})
  }
  function effect(name,level){
    if(AC?.state=='running'&&!film)play(name,SG,level)
  }
  function startFilm(f){
    f.cues=filmCues(f.id);f.nextCue=0;
    if(!ambience)return;
    stop(thunderVoice);stop(score,.32);score=null;
    SG.gain.setTargetAtTime(0,AC.currentTime,.035);
    for(const [,,name] of f.cues)buffer(name);
    tick()
  }
  function endFilm(){
    if(!ambience)return;
    stop(score,.21);score=null;
    for(const v of cues)stop(v);
    cues.clear();
    SG.gain.setTargetAtTime(O.effects,AC.currentTime,.025)
  }
  function tick(){
    if(!ambience||AC.state!='running'||document.hidden)return;
    const room=depthAt(film?film.stage.x:PL.x),under=CAM.y<WATER;
    const fight=!film&&G.mode!='title'&&G.boss;
    const name=film?themes[film.id]:fight?'battle':room||isNight()?'moon':'fields';
    const level=film ? (film.ending ? .97 : .76)
      : fight ? (fight.ph2 ? 1 : .86) : G.mode=='story' ? .24 : .57;
    if(!score||score.name!==name){
      stop(score,.86);
      score=play(name,MU,level,{loop:!film,fade:film ? .19 : .87,scene:film})
    }else adjust(score,level);
    if(film){
      // La regia segue il tempo della ripresa, anche se il browser perde fotogrammi.
      while(film.nextCue<film.cues.length){
        const [index,t,sample,v]=film.cues[film.nextCue];
        if(index>film.index||index===film.index&&t>film.t)break;
        film.nextCue++;
        if(index===film.index)cues.add(play(sample,sceneFx,v,{offset:film.t-t}))
      }
    }
    const W=WEATHER,air=room ? 0 : under ? .17 : film ? .78 : 1;
    const gust=clamp(hyp(W.windX,W.windZ)/6,0,1);
    const cutoff=under?580:room?2900:18500;
    if(weatherFilter.cutoff!==cutoff){
      weatherFilter.cutoff=cutoff;
      weatherFilter.frequency.setTargetAtTime(cutoff,AC.currentTime,.13)
    }
    if(room&&thunderVoice)stop(thunderVoice);
    layer('rain',air*W.rain*(.49+.32*W.storm));
    layer('wind',air*(.042+.23*gust+.33*W.snow+.19*W.storm));
    let heat=0;
    if(!film&&G.mode!='title'&&!under){
      for(const f of FIRES)if(S.fires[f.id])heat=max(heat,sstep(10,1,hyp(PL.x-f.x,PL.z-f.z)))
    }else if(film?.id=='usurp'&&film.shot.set=='seat')heat=1;
    layer('embers',heat*.66)
  }
  document.addEventListener('visibilitychange',()=>{
    if(!AC)return;
    if(document.hidden)AC.suspend();
    else AC.resume()
  });
  return {init,volumes,thunder,effect,startFilm,endFilm,tick,buffer}
})();
