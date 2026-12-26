/* Equipaggiamento personale. I reperti della storia restano sempre attivi. */
function freshGear(){return {armor:['plain','plain','plain'],runes:['','']}}
const ARMOR={
  plain:{n:'Pellegrino',parts:['Cappuccio','Giubba','Stivali'],mass:[2,5,3],def:[0,0,0],place:'Dotazione iniziale'},
  reed:{n:'Sentinella del Guado',parts:['Cappuccio','Giaco','Ghette'],mass:[1,3,2],def:[1,2,1],
    two:'Vigore fisico +14',three:'Recupero vigore +20%',place:'A ovest della Cappella del Risveglio',at:[-8,176]},
  iron:{n:'Bastione',parts:['Elmo','Corazza','Schinieri'],mass:[5,13,7],def:[5,10,6],
    two:'Vita +36',three:'Vigore in parata −30%',place:'Sconfiggi il Cavaliere della Veglia',boss:'veglia'},
  moon:{n:'Astrologo Lunare',parts:['Velo','Veste','Calzari'],mass:[1,4,2],def:[1,3,1],
    two:'Mana +18',three:'Danno magico +16%',place:'A est della Porta di Vael',at:[106,31]},
  thorn:{n:'Cacciatore di Spine',parts:['Cappuccio','Farsetto','Stivali'],mass:[2,5,3],def:[2,4,2],
    two:'Arco e Zanne Gemelle +12%',three:'Critici +25%',place:'Vicino all’Arco del Cacciatore',at:[34,119]},
  coal:{n:'Cavaliere del Rogo',parts:['Elmo','Usbergo','Gambali'],mass:[4,10,6],def:[3,8,4],
    two:'Danno fisico +10%',three:'Postura in mischia +25%',place:'Sconfiggi Vark alla Fornace',boss:'vark'},
  frost:{n:'Cantore di Brina',parts:['Corona','Cotta','Schinieri'],mass:[3,7,4],def:[3,6,3],
    two:'Fiaschetta +10% della vita massima',three:'Parata perfetta +12 mana',place:'A sud delle Pietre del Gelo',at:[-219,-278]}
};
const RUNES={
  ember:{n:'Brace viva',desc:'Danno magico +12%',place:'A nord della Cappella del Risveglio',at:[1,167]},
  well:{n:'Pozzo di vetro',desc:'Mana +24',place:'Grotte di Vetro · ala est',at:[DEPTHS[1].cx+48,30]},
  fang:{n:'Zanna scarlatta',desc:'Danno critico +20%',place:'Sconfiggi Fenra nella Tana delle Zanne',boss:'fenra'},
  wall:{n:'Muro di sale',desc:'Vigore in parata −25%',place:'A sud del Molo Bianco',at:[-247,68]},
  wind:{n:'Vento del passo',desc:'Costo schivata −15%',place:'Catacombe del Vespro · ala ovest',at:[DEPTHS[0].cx-42,24]},
  owl:{n:'Occhio di civetta',desc:'Danno dell’arco +15%',place:'A sud della Radura Muta',at:[-125,-108]},
  bloom:{n:'Fiore della veglia',desc:'Vita +42',place:'Ossario del Gelo · ala ovest',at:[DEPTHS[3].cx-48,-42]},
  anvil:{n:'Incudine spezzata',desc:'Postura in mischia +18%',place:'Radici del Rogo · ala est',at:[DEPTHS[2].cx+36,0]}
};
const GEAR={...ARMOR,...RUNES},armorIds=Object.keys(ARMOR);
const gearFlag=id=>'gear_'+id;
function ownsGear(id,s=S){return id=='plain'||!!s.f[gearFlag(id)]}
function gearChronicle(){
  return Object.entries(GEAR).filter(([id])=>id!='plain').map(([id,t])=>({
    id,n:t.n,owned:ownsGear(id),desc:t.desc||'2 pezzi · '+t.two+' / 3 pezzi · '+t.three
  }))
}
for(const [id,t] of Object.entries(GEAR))if(t.at){
  const k=gearFlag(id);
  ITEMS.push({id:k,k,x:t.at[0],z:t.at[1],gear:id});
  INAME[k]=[(t.parts?'Completo · ':'Runa · ')+t.n,'Equipaggia al falò']
}
// Scrigni e piedistalli condividono la posizione e lo stato del reperto.
const gearDrops=ITEMS.filter(i=>i.gear);
for(const i of gearDrops){
  const m=new MB(1080).at(i.x,hAt(i.x,i.z),i.z,.25);
  const gold=0xaa8051,iron=0x343038;
  if(ARMOR[i.gear]){
    m.box(0,.18,0,1.05,.51,.64,0x56372a);
    m.box(0,.47,0,1.08,.12,.68,iron);
    m.box(0,.56,0,1.02,.16,.64,0x794635,.93,.58);
    for(const x of [-.42,.42]){
      m.box(x,.26,0,.063,.56,.68,gold);
      m.box(x,.57,0,.069,.17,.67,gold,1,.62)
    }
    for(const s of [-1,1]){
      m.box(0,.39,s*.334,.19,.22,.038,gold);
      m.em=.86;m.blob(0,.38,s*.37,.058,0x4bf6c7,1.32,.02);m.em=0
    }
  }else{
    m.cyl(0,-.12,0,.44,.38,.34,8,iron);
    m.cyl(0,.22,0,.26,.18,.32,8,0x575360);
    m.cyl(0,.54,0,.31,.34,.075,8,gold);
    for(let n=0;n<4;n++){
      m.push(0,.56,0,0,n*PI/2);m.limb([.26,0,0],[.19,.25,0],.04,.008,5,gold);m.pop()
    }
    m.em=.76;
    m.cyl(0,.68,0,.01,.14,.29,5,0xa56beb);
    m.cyl(0,.97,0,.14,.01,.2,5,0xe9baff)
  }
  i.model=m.done()
}
function bossGear(bid){
  const id=Object.keys(GEAR).find(k=>GEAR[k].boss==bid);
  if(!id||ownsGear(id))return '';
  S.f[gearFlag(id)]=1;if(S.pin?.gear==id)delete S.pin;return GEAR[id].n
}
function cleanGear(g,s){
  const out=freshGear();
  for(let i=0;i<3;i++){
    const id=g?.armor?.[i];
    if(typeof id=='string'&&Object.hasOwn(ARMOR,id)&&ownsGear(id,s))out.armor[i]=id
  }
  for(let i=0;i<2;i++){
    const id=g?.runes?.[i];
    if(typeof id=='string'&&Object.hasOwn(RUNES,id)&&ownsGear(id,s)&&!out.runes.includes(id))out.runes[i]=id
  }
  return out
}
const attrKeys=['vig','tem','frz','arc'];
const points=lv=>attrKeys.reduce((n,k)=>n+lv[k],0);
function restoreGear(s){
  for(const [id,t] of Object.entries(GEAR))if(t.boss&&s.f[t.boss])s.f[gearFlag(id)]=1;
  s.gear=cleanGear(s.gear,s);
  s.builds=Array.from({length:3},(_,i)=>{
    const b=s.builds?.[i];
    if(!b||!s.wps.includes(b.wp)||!attrKeys.every(k=>Number.isSafeInteger(b.lv?.[k])&&b.lv[k]>=0)||points(b.lv)>points(s.lv))return null;
    return {gear:cleanGear(b.gear,s),lv:{...b.lv},wp:b.wp,wp2:b.wp2!=b.wp&&s.wps.includes(b.wp2)?b.wp2:null}
  });
  return s
}
// I menu costruiscono una copia e la confrontano con la configurazione in uso.
function gearStats(g,tem){
  let def=0,mass=0;
  g.armor.forEach((id,i)=>{def+=ARMOR[id].def[i];mass+=ARMOR[id].mass[i]});
  const set=g.armor.find((id,i)=>id!='plain'&&g.armor.indexOf(id)<i);
  const full=set&&g.armor.every(id=>id==set),has=id=>g.runes.includes(id);
  const limit=17+Math.floor(tem/3),weight=mass<=7?0:mass<=limit?1:2;
  return {mass,def,set,full,limit,weight,wards:armorWards(g.armor),label:['Leggero','Medio','Pesante'][weight],
    hp:(set=='iron'?36:0)+(has('bloom')?42:0),st:set=='reed'?14:0,fp:(set=='moon'?18:0)+(has('well')?24:0),
    regen:full&&set=='reed'?1.2:1,heal:set=='frost'?.1:0,parry:full&&set=='frost'?12:0,
    guard:(full&&set=='iron'?.7:1)*(has('wall')?.75:1),
    roll:[.85,1,1.25][weight]*(has('wind')?.85:1),travel:[1.1,1,.84][weight],inv:[.33,.28,.24][weight],
    magic:1+(full&&set=='moon'?.16:0)+(has('ember')?.12:0),
    crit:1+(full&&set=='thorn'?.25:0)+(has('fang')?.2:0),
    poise:1+(full&&set=='coal'?.25:0)+(has('anvil')?.18:0),
    physical:set=='coal'?1.1:1,archery:has('owl')?.15:0}
}
let lastGear,lastTem,activeStats;
function bonuses(){
  if(lastGear!==S.gear||lastTem!==S.lv.tem){
    lastGear=S.gear;lastTem=S.lv.tem;activeStats=gearStats(lastGear,lastTem)
  }
  return activeStats
}
const physicalPower=(wp,lv,b)=>WPN[wp].dm*(1+.07*lv.frz)*(1+.13*S.up)*(S.f.talTit?1.1:1)*
  (b.physical+(wp=='bow'?b.archery:0)+(b.set=='thorn'&&(wp=='bow'||wp=='dual')?.12:0));
const spellPower=(lv,b)=>85*(1+.1*lv.arc)*(S.f.talTit?1.1:1)*(S.f.talEcho?1.1:1)*b.magic;
const healthCap=(lv,b)=>Math.round((330+32*lv.vig)*(S.f.talHp?1.15:1))+b.hp;
const staminaCap=(lv,b)=>100+6*lv.tem+(S.f.pearl?12:0)+b.st;
const manaCap=(lv,b)=>60+9*lv.arc+(S.f.talTide?25:0)+b.fp;
const rollPrice=b=>(S.f.talBr?15:21)*(S.f.talSalt?.8:1)*b.roll;
const armorCode=parts=>parts.reduce((n,id)=>n*armorIds.length+armorIds.indexOf(id),0);
function decodeArmor(code){
  const n=armorIds.length;
  return [n*n,n,1].map(k=>armorIds[Math.floor(code/k)%n])
}
// Un solo buffer personalizzato per giocatore, più il manichino dei menu.
function wornMesh(owner,wp,code,swim=false){
  const part=swim?'swimmer':wp,local=typeof owner!='number';
  if(!code)return (local?swim?'':'p_':RPRE[owner])+part;
  const tag='kit_'+owner,key=tag+(swim?'_swimmer':''),prior=MESH[tag]||MESH[tag+'_swimmer'];
  if(prior?.code===code&&prior.part===part)return key;
  if(prior){gl.deleteBuffer(prior.b);delete MESH[tag];delete MESH[tag+'_swimmer']}
  const base={...PLR,...(local?{}:MATE[owner]),wp:swim?'none':wp,quiver:swim?0:1};
  if(swim||!WPN[wp]?.sh)base.shield=0;
  if(wp=='none')base.quiver=0;
  if(!swim&&wp=='dual')base.off='dual';
  if(!local)base.sigil=[0xff8375,0xa9eca3,0xe3abff,0xffcf65][owner];
  const m=human(armorStyle(decodeArmor(code),base));
  m.code=code;m.part=part;MESH[key]=m;return key
}
function playerMesh(swim=false){
  return wornMesh('player',S.wp,armorCode(S.gear.armor),swim)
}
function currentBuild(){
  return {gear:cleanGear(S.gear,S),wp:S.wp,wp2:S.wp2,lv:{...S.lv}}
}
function wearBuild(b){
  if(PL.state!='sit'||points(b.lv)!=points(S.lv))return;
  S.gear=cleanGear(b.gear,S);S.wp=b.wp;S.wp2=b.wp2;S.lv={...b.lv};
  PL.mesh=playerMesh();setT(PL.T,S.wp);PL.combo=0;
  PL.hp=mHP();PL.st=mST();PL.fp=mFP();save()
}
