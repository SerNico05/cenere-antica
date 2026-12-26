/* Alterazioni temporanee. L'accumulo è condiviso fra i membri dei Giurati.
   Solo chi ospita calcola le alterazioni dei nemici. */
const AILMENTS={
  poison:{n:'Veleno',color:'#b8d76d',seconds:8,dot:.012,cap:18},
  frost:{n:'Gelo',color:'#89ddff',seconds:5},
  bleed:{n:'Sanguinamento',color:'#ff827b',seconds:3},
  burn:{n:'Bruciatura',color:'#ffa95e',seconds:4,dot:.018,cap:28},
  rot:{n:'Corruzione',color:'#d7a4ff',seconds:7}
};
const ailmentKeys=Object.keys(AILMENTS);
const weaponAilments={
  dual:['bleed',19],halb:['bleed',27],spear:['poison',29],bow:['poison',27],
  kat:['frost',23],king:['burn',28],hex:['rot',24],fire:['burn',38],wave:['frost',25],er:['burn',19]
};
const affinities={
  poison:['bogtusk','beast','drowned','neride'],
  frost:['frostkin','soren','fenra','rimefang','seer','eidra','pall','iriel','facet','moonbow','serin'],
  bleed:['wolf','penitent','votive','hewer','veglia','salter','salmar','triadBlade'],
  burn:['cinder','vark','tinder','king','knight','rootborn','malcor','triad'],
  rot:['duskHound','shade','nivara','mage','morwen','orrery','triadStaff','oswin','knell']
};
const enemyAffinity=Object.fromEntries(ailmentKeys.flatMap(k=>affinities[k].map(type=>[type,k])));
const armorWard={reed:'poison',iron:'bleed',moon:'rot',coal:'burn',frost:'frost',thorn:'poison'};
function armorWards(armor){
  const wards={};
  for(const id of armor){
    const k=armorWard[id];
    if(k)wards[k]=(wards[k]||0)+15
  }
  return wards
}
function statusOwner(e){
  return e.bid=='triad'&&e.type!='triad'?EN.find(q=>q.type=='triad')||e:e
}
function resistance(e,k){
  if(e===PL)return bonuses().wards[k]||0;
  if(e.type=='gorm'&&(k=='poison'||k=='bleed'))return 70;
  const affinity=enemyAffinity[e.type];
  if(affinity===k)return 50;
  if(affinity=='burn'&&k=='frost'||affinity=='frost'&&k=='burn')return -25;
  return 0
}
function afflicted(e,k){return statusOwner(e).ail?.[k]?.time>0}
function statusDamage(e,d){
  if(e===PL){
    e.hp-=d;e.hurtT=.18;
    if(e.hp<=0)dieP();
    return
  }
  if(e.T.boss&&!anyIn(arenaOf(e),0))return;
  e.flash=.1;e.barT=4;
  e.dmgN=(e.barT2>0?e.dmgN||0:0)+d;e.barT2=1.4;
  if(e.bid=='triad'){woundOath(e,d);return}
  e.hp-=d;
  if(e.hp<=0)killE(e)
}
function inflict(target,k,amount){
  if(typeof k!='string'||!Object.hasOwn(AILMENTS,k)||!(amount>0)||target.state=='dead')return;
  const e=statusOwner(target);
  if(e!==PL&&(NET.cl||e.state=='dead'||e.T.boss&&!e.act))return;
  const list=e.ail??={},s=list[k]??={value:0,time:0};
  if(s.time>0)return;
  s.wait=3;
  s.value+=amount*(1-resistance(target,k)/100);
  if(s.value<99.999)return;
  s.value=100;s.time=AILMENTS[k].seconds;s.tick=1;
  if(e===PL||G.lock===target||G.boss===e)snd(k=='bleed'?'crit':'cast',target);
  if(k=='bleed'){
    burst(target.x,target.y+1,target.z,20,5,.65,.2,FXD.blood,8,.8);
    statusDamage(e,Math.round(e===PL?mHP()*.095:min(220,e.mhp*.09+24)))
  }
}
function weaponBuildup(e,source,heavy){
  if(!Object.hasOwn(weaponAilments,source))return;
  const [k,n]=weaponAilments[source];
  inflict(e,k,n*(heavy?1.55:1))
}
function tickAilments(e,dt){
  if(!e.ail||e.state=='dead')return;
  let left=false;
  for(const k of ailmentKeys){
    const s=e.ail[k];if(!s)continue;
    const def=AILMENTS[k];
    if(s.time>0){
      s.time-=dt;
      if(def.dot&&(s.tick-=dt)<=1e-8){
        s.tick+=1;
        statusDamage(e,Math.round(min(def.cap,(e===PL?mHP():e.mhp)*def.dot)));
        if(e.state=='dead')return
      }
      if(s.time<=1e-8)delete e.ail[k]
    }else{
      s.wait-=dt;
      if(s.wait<=0)s.value-=dt*10;
      if(s.value<=0)delete e.ail[k]
    }
    if(e.ail[k])left=true
  }
  if(!left)e.ail=null
}
// Ogni valore positivo descrive l'accumulo, quelli negativi i decimi di secondo residui.
function packAilments(e){
  if(!e.ail)return [];
  return ailmentKeys.map(k=>{
    const s=e.ail[k];return !s?0:s.time>0?-Math.ceil(s.time*10):clamp(Math.round(s.value),1,99)
  })
}
function readAilments(e,row){
  if(row.length<17+ailmentKeys.length){e.ail=null;return}
  const list=e.ail??={};
  ailmentKeys.forEach((k,i)=>{
    const v=row[17+i];
    if(!v){delete list[k];return}
    list[k]={value:clamp(v,0,99),time:clamp(-v/10,0,AILMENTS[k].seconds)}
  })
}
