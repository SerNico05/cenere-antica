/* Campioni incorporati da build.py. L'audio non richiede rete o permessi per file locali. */
const soundscape=(()=>{
  let ambience,sceneFx,weatherFilter,score,thunderVoice;
  const buffers=new Map(),layers={},cues=new Set();
  const themes={wake:'fields',gate:'omen',serin:'moon',beast:'omen',triad:'battle',
    king:'omen',usurp:'crownTheme',winter:'winterTheme',oath:'oathTheme'};
  const duels={beast:'ulmarg',serin:'serin',triad:'giurati',king:'aldren'};
  const duelNames=new Set(Object.values(duels));
  // Stesso ordine di ZN. I quattro sotterranei condividono un solo brano.
  const regions=['fields','morgh','vael','rocca','bosco','moon','scoria','mirra','aurora'];
  const exploration=new Set([...regions,'abissi']),recent=new Set(),ready=new WeakSet();
  let lastDuel;
  function buffer(name){
    // Tieni in memoria due regioni vicine per chi ripassa sul confine.
    // Fields e moon servono anche alla regia delle scene.
    if(exploration.has(name)&&name!='fields'&&name!='moon'){
      recent.delete(name);recent.add(name);
      if(recent.size>2){
        const oldest=recent.values().next().value;
        recent.delete(oldest);buffers.delete(oldest)
      }
    }
    if(!buffers.has(name)){
      // Le tracce lunghe occupano decine di MB una volta decodificate.
      // Conserva l'ultimo duello per i tentativi successivi.
      if(duelNames.has(name)){
        if(lastDuel)buffers.delete(lastDuel);
        lastDuel=name
      }
      const data=Uint8Array.fromBase64 ? Uint8Array.fromBase64(AUDIO_DATA[name])
        : Uint8Array.from(atob(AUDIO_DATA[name]),c=>c.charCodeAt(0));
      const task=AC.decodeAudioData(data.buffer).catch(()=>null);
      buffers.set(name,task);
      task.then(()=>ready.add(task))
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
  function stop(v,fade=.14,cross=false){
    if(!v||v.stopped)return;
    v.stopped=true;
    if(!v.source){v.gain.disconnect();return}
    const t=AC.currentTime,p=v.gain.gain;
    if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
    else{const current=p.value;p.cancelScheduledValues(t);p.setValueAtTime(current,t)}
    if(cross)p.linearRampToValueAtTime(0,t+fade);
    else p.setTargetAtTime(0,t,fade/5);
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
    if(!f.back&&duels[f.id])buffer(duels[f.id]);
    tick()
  }
  function endFilm(){
    if(!ambience)return;
    stop(score,.21);score=null;
    for(const v of cues)stop(v);
    cues.clear();
    SG.gain.setTargetAtTime(O.effects,AC.currentTime,.025)
  }
  function regionTheme(room){
    if(G.mode=='title')return 'fields';
    if(room)return 'abissi';
    // La zona mostrata a schermo cambia solo oltre la fascia di confine.
    if(regions[G.zone])return regions[G.zone];
    // Dopo il viaggio rapido la zona può non avere ancora un nome.
    const w=zoneW(PL.x,PL.z);
    return regions[w.indexOf(max(...w))]
  }
  function tick(){
    if(!ambience||AC.state!='running'||document.hidden)return;
    const room=depthAt(film?film.stage.x:PL.x),under=CAM.y<WATER;
    const fight=!film&&G.mode!='title'&&inFight()&&G.boss;
    const name=film ? themes[film.id] : fight ? duels[fight.bid]||'battle' : regionTheme(room);
    const level=film ? (film.ending ? .97 : .76)
      : fight ? (fight.ph2 ? (fight.bid=='triad'&&!fight.ph3 ? .94 : 1) : .86)
      : (G.mode=='story' ? .24 : .57)*(name=='moon' ? .64 : 1);
    if(!score||score.name!==name){
      // Lascia suonare la zona di partenza finché la destinazione è pronta.
      const cross=!film&&!fight&&score?.source&&exploration.has(score.name);
      if(!cross||ready.has(buffer(name))){
        const fade=cross ? 1.8 : film ? .19 : fight ? .10 : .87;
        stop(score,cross ? fade : fight ? .48 : .86,cross);
        score=play(name,MU,level,{loop:!film,fade,scene:film})
      }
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
