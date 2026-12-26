/* Manichino WebGL. Un'immagine per selezione, nessuna seconda simulazione del mondo. */
let fittingRoom;
function showArmor(canvas,build){
  const code=armorCode(build.gear.armor),wp=build.wp,key=code+'_'+wp;
  if(canvas.dataset.key===key)return;
  const w=384,h=448;
  if(!fittingRoom){
    const shader=prog(SKIN_POS+`
      attribute vec4 n; varying mediump vec3 color;
      void main(){
        vec3 a=worldPos(),normal=normalize(bone(vec4(n.xyz,0.)));
        float key=max(0.,dot(normal,normalize(vec3(-.6,.8,.55))));
        float rim=pow(1.-abs(normal.z),2.);
        color=c.rgb*(.66+.81*key+max(-n.w,0.))+
          vec3(.19,.16,.1)*rim+vec3(.09,.11,.14)*max(normal.x,0.);
        gl_Position=vec4(a.x*.87,(1.13-a.y)*.77,-a.z*.22,1.);
      }`,`varying mediump vec3 color; void main(){gl_FragColor=vec4(color,1.);}`);
    const fb=gl.createFramebuffer(),old=gl.getParameter(gl.FRAMEBUFFER_BINDING);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    const color=gl.createTexture(),prev=gl.getParameter(gl.TEXTURE_BINDING_2D);
    gl.bindTexture(gl.TEXTURE_2D,color);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,color,0);
    gl.bindTexture(gl.TEXTURE_2D,prev);
    const depth=gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE;
    gl.bindRenderbuffer(gl.RENDERBUFFER,null);gl.bindFramebuffer(gl.FRAMEBUFFER,old);
    fittingRoom={shader,fb,ok,image:new ImageData(w,h)}
  }
  const {shader,fb,image,ok}=fittingRoom;
  if(!ok){canvas.hidden=true;return}
  const e=mkE({scale:1,r:.36,w:1},0,0,-.24);
  e.mesh=wornMesh('preview',wp,code);e.y=0;e.sitting=1;e.time=0;setT(e.T,wp);
  e.pose.set(e.T.two?STG:ST);e.gA=WPN[wp].sh?.67:0;
  if(e.gA)poseG.call(e,e.pose);
  bones(e,.025);
  const old=gl.getParameter(gl.FRAMEBUFFER_BINDING),view=gl.getParameter(gl.VIEWPORT),
    clear=gl.getParameter(gl.COLOR_CLEAR_VALUE),caps=[gl.CULL_FACE,gl.BLEND,gl.DEPTH_TEST],
    enabled=caps.map(c=>gl.isEnabled(c)),mask=gl.getParameter(gl.DEPTH_WRITEMASK);
  gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);
  gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(shader.p);gl.uniform4fv(shader.u.uB,e.B);
  for(let i=0;i<3;i++)gl.enableVertexAttribArray(i);
  drawMesh(MESH[e.mesh]);
  gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(image.data.buffer));
  gl.bindFramebuffer(gl.FRAMEBUFFER,old);gl.viewport(...view);gl.clearColor(...clear);gl.depthMask(mask);
  caps.forEach((c,i)=>enabled[i]?gl.enable(c):gl.disable(c));
  canvas.width=w;canvas.height=h;canvas.getContext('2d').putImageData(image,0,0);canvas.dataset.key=key
}
const slotNames=['Testa','Busto','Gambe'],attrLabels=['Vigore','Tempra','Forza','Arcano'];
function buildPanel(title,sub,items,back){
  const panel=document.createElement('section');
  panel.className='ext fitting';
  panel.innerHTML='<header></header><canvas aria-label="Anteprima armatura"></canvas><div class="numbers"></div><div class="perks"></div><p></p>';
  const before=currentBuild();
  const values=(b,s)=>[healthCap(b.lv,s),staminaCap(b.lv,s),manaCap(b.lv,s),
    Math.round(b.wp=='hex'?spellPower(b.lv,s)*.5:physicalPower(b.wp,b.lv,s)),Math.round(spellPower(b.lv,s)),
    s.def,Math.round(rollPrice(s)*10)/10,s.mass];
  const base=values(before,bonuses());
  function inspect(it){
    const b=it.preview||before,s=gearStats(b.gear,b.lv.tem);
    showArmor(panel.querySelector('canvas'),b);
    const header=panel.querySelector('header');
    header.textContent=(it.preview?'Anteprima':'In uso')+'  ·  '+WPN[b.wp].n;
    const labels=['Vita','Vigore','Mana','Arma','Magia','Difesa','Costo schivata','Peso'];
    panel.querySelector('.numbers').innerHTML=values(b,s).map((v,i)=>{
      const diff=(v-base[i])*(i<6?1:-1),unit=i==5?'%':'';
      return '<div>'+labels[i]+'<b class="'+(diff>0?'gain':diff<0?'loss':'')+'">'+
        (diff?base[i]+' → ':'')+v+unit+'</b></div>'
    }).join('');
    const set=ARMOR[s.set],runes=b.gear.runes.filter(Boolean).map(id=>RUNES[id].n);
    const wards=Object.entries(s.wards).map(([k,v])=>AILMENTS[k].n+' −'+v+'%');
    panel.querySelector('.perks').textContent=[
      s.label+' · Leggero fino a 7 · Medio fino a '+s.limit,
      set?set.n+' · '+(s.full?'3/3':'2/3')+'\n'+set.two+(s.full?' · '+set.three:''):'Nessun bonus di completo',
      runes.length?runes.join('  /  '):'Nessuna runa incisa',
      wards.length?'Accumulo · '+wards.join(' · '):'Nessuna resistenza alle alterazioni'
    ].join('\n');
    panel.querySelector('p').textContent=it.note||'La difesa riduce i danni subiti. Il peso cambia il costo e la distanza della schivata.'
  }
  menu(title,sub,[...items,{t:'Indietro',f:back}],{cls:'equipment',back,ext:panel,inspect})
}
function gearMenu(back,edit=true){
  const home=()=>gearMenu(back,edit),armor=S.gear.armor;
  const slots=slotNames.map((t,i)=>({t,r:ARMOR[armor[i]].n,f:()=>chooseGear(i,home,edit)}));
  for(let i=0;i<2;i++)slots.push({t:'Runa '+(i+1),r:RUNES[S.gear.runes[i]]?.n||'Vuota',f:()=>chooseGear(i+3,home,edit)});
  const label=edit?'Scegli un pezzo o un completo. Segna sulla carta ciò che ti manca.':'Riposa a un falò per modificare la build. Puoi provare i pezzi e segnare dove trovarli.';
  buildPanel('Equipaggiamento',label,[
    {t:'Completi',r:armor.every(id=>id==armor[0])?ARMOR[armor[0]].n:'Misto',f:()=>chooseGear(-1,home,edit)},
    ...slots,
    {t:'Armi',r:WPN[S.wp].n,f:()=>kitWeapons(home,edit)},
    {t:'Alterazioni',r:'Effetti e resistenze',f:()=>statusGuide(home),
      note:'A 100% scatta l’effetto. Le resistenze dell’armatura rallentano l’accumulo. La fiaschetta lo azzera prima che si attivi.'},
    {t:'Build salvate',r:S.builds.filter(Boolean).length+' / 3',f:()=>buildSlots(home,edit)},
    {t:'Ridistribuisci punti',r:'Livello '+lvl(),off:!edit||lvl()==1,f:()=>respec(home,currentBuild(),true),
      note:'Al falò puoi riassegnare gratis i punti dei livelli già acquistati. Conferma solo quando sei soddisfatto.'}
  ],back)
}
function chooseGear(slot,back,edit){
  const rune=slot>=3,all=slot<0,i=rune?slot-3:slot;
  const list=rune?['',...Object.keys(RUNES)]:armorIds;
  const items=list.map(id=>{
    const b=currentBuild(),g=b.gear,t=GEAR[id],owned=!id||ownsGear(id);
    const same=all?g.armor.every(k=>k==id):(rune?g.runes:g.armor)[i]==id;
    const duplicate=rune&&id&&g.runes[1-i]==id;
    if(all)g.armor.fill(id);else if(rune){if(duplicate)g.runes[1-i]=g.runes[i];g.runes[i]=id}else g.armor[i]=id;
    const title=!id?'Rimuovi runa':rune||all?t.n:t.parts[i]+' · '+t.n;
    const detail=rune?t?.desc||'Lascia lo spazio libero.':(all?'':t.parts[i]+' · Difesa '+t.def[i]+'% · Peso '+t.mass[i]+'\n')+
      (t.two?all?'Due pezzi attivano il primo bonus. Con il terzo li ottieni entrambi.':'2 pezzi · '+t.two+'   /   3 pezzi · '+t.three:'Abiti iniziali del Pellegrino.');
    const pinned=!owned&&S.pin?.gear==id;
    return {t:title,r:!owned?pinned?'Togli meta':'Segna meta':same?'In uso':!edit?'Prova':duplicate?'Scambia':!id?'Rimuovi':rune?'Incidi':'Indossa',
      preview:!same?b:null,note:(!owned?t.place+'\n':'')+detail,off:owned&&(!edit||same),
      f:()=>{
        if(!owned){
          if(pinned)delete S.pin;
          else{
            const a=t.boss?ARENAS[BOSS[t.boss].a]:null;
            S.pin={x:a?a.x:t.at[0],z:a?a.z:t.at[1],n:t.n,gear:id}
          }
          save();chooseGear(slot,back,edit)
        }else{wearBuild(b);back()}
      }}
  });
  buildPanel(all?'Completi':rune?'Runa '+(i+1):slotNames[i],
    rune?'Due rune diverse. Scegli una runa già incisa per scambiare gli spazi.':'I completi si trovano interi. Puoi indossare ogni pezzo separatamente.',items,back)
}
function kitWeapons(back,edit){
  buildPanel('Armi della build','Con {swap} passi all’arma precedente.',S.wps.map(wp=>{
    const b=currentBuild(),same=S.wp==wp;if(!same){b.wp2=S.wp;b.wp=wp}
    return {t:WPN[wp].n,r:same?'In uso':wp==S.wp2?'{swap}':wDmg(wp)+' danni',off:!edit||same,
      note:WPN[wp].d+(weaponAilments[wp]?'\nAccumula '+AILMENTS[weaponAilments[wp][0]].n.toLowerCase()+'.':''),preview:same?null:b,f:()=>{wearBuild(b);back()}}
  }),back)
}
function buildSlots(back,edit){
  const reopen=()=>buildSlots(back,edit);
  const items=S.builds.map((b,i)=>{
    const t='Build '+(i+1),note=b?b.gear.armor.map(k=>ARMOR[k].n).join(' / ')+'\n'+
      attrKeys.map((k,j)=>attrLabels[j]+' '+b.lv[k]).join(' · ')+'\nSeconda arma · '+(WPN[b.wp2]?.n||'Nessuna'):'Salva la configurazione in uso in questo spazio.';
    return {t,r:b?WPN[b.wp].n:'Libera',preview:b,note,off:!edit,f:()=>{
      const saveSlot=()=>{S.builds[i]=currentBuild();save();reopen()};
      buildPanel(t,'Salva o richiama una configurazione.',[
        ...(b?[{t:'Usa questa build',preview:b,note,f:()=>{
          const next={...b,lv:{...b.lv}};
          if(points(next.lv)<points(S.lv))respec(reopen,next,false);
          else{wearBuild(next);back()}
        }}]:[]),
        {t:b?'Sovrascrivi con la build attuale':'Salva build attuale',f:saveSlot}
      ],reopen)
    }}
  });
  buildPanel('Build salvate','Ogni build conserva armatura, rune, due armi e attributi. I livelli aggiuntivi restano disponibili.',items,back)
}
function respec(back,b,reset){
  if(reset)b.lv={vig:0,tem:0,frz:0,arc:0};
  const left=points(S.lv)-points(b.lv),again=()=>respec(back,b,false);
  const items=attrKeys.map((k,i)=>({t:attrLabels[i],r:b.lv[k]+'  +',preview:b,off:!left,
    note:'Vigore aumenta la vita. Tempra dà vigore fisico e alza la soglia del peso medio ogni 3 punti. Forza e Arcano migliorano danni fisici e magia.',
    f:()=>{b.lv[k]++;again()}}));
  for(const [i,k] of attrKeys.entries())items.push({t:'Riduci '+attrLabels[i],r:'− 1',off:!b.lv[k],preview:b,f:()=>{b.lv[k]--;again()}});
  items.push({t:'Conferma distribuzione',off:!!left,preview:b,f:()=>{wearBuild(b);back()}});
  buildPanel('Attributi','Punti da assegnare · '+left+'   /   '+points(S.lv)+'     Indietro annulla.',items,back)
}
