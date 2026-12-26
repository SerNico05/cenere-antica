const check=(v,m)=>{if(!v)throw Error(m)};
T.start(1);const legacy=newS();delete legacy.gear;delete legacy.builds;
legacy.f.veglia=legacy.f.fenra=legacy.f.vark=1;
S=restoreWorld(legacy);
check(ownsGear('iron')&&ownsGear('coal')&&ownsGear('fang')&&mHP()==330&&pDmg()==42,'Salvataggio precedente');
T.start(1);EN=[];const bad=[];
for(const i of ITEMS.filter(i=>i.gear)){
  T.go(i.x,i.z,0);setSt(PL,'move');G.near=findNear();
  if(solidAt(i.x,PL.y+1,i.z,.46)||PL.y<WATER||G.near?.i!==i||depthAt(i.x)&&depthCell(depthAt(i.x),i.x,i.z)!='.'){
    bad.push([i.gear,i.x,i.z,G.near?.k,depthAt(i.x)?depthCell(depthAt(i.x),i.x,i.z):'superficie',PL.y]);continue
  }
  interact();check(ownsGear(i.gear),'Raccolta '+i.gear)
}
check(!bad.length,'Posizioni oggetti '+JSON.stringify(bad));
for(const bid of ['veglia','vark','fenra'])check(bossGear(bid)&&!bossGear(bid),'Ricompensa unica '+bid);
check(gearChronicle().length==14&&gearChronicle().every(v=>v.owned),'Catalogo');
const choose=t=>{const i=MI.items.findIndex(it=>it.t==t);check(i>=0&&!MI.items[i].off,'Voce '+t);sel(i);act()};
restAt(FIRES[0]);choose('Equipaggiamento');choose('Completi');choose('Bastione');
check(S.gear.armor.every(k=>k=='iron')&&bonuses().def==21&&mHP()==366,'Completo pesante');
check(!gl.getError(),'WebGL armatura');
const outfit=(id,runes=['',''],wp='sword')=>{
  const b=currentBuild();b.gear={armor:[id,id,id],runes};b.wp=wp;wearBuild(b)
};
check(bonuses().weight==2&&rollPrice(bonuses())>21&&bonuses().guard===.7,'Peso e parata Bastione');
choose('Testa');choose('Velo · Astrologo Lunare');check(bonuses().set=='iron'&&!bonuses().full&&mHP()==366,'Due pezzi');
choose('Busto');choose('Veste · Astrologo Lunare');check(mHP()==330&&mFP()==78,'Cambio coppia');
choose('Runa 1');choose('Brace viva');choose('Runa 2');choose('Pozzo di vetro');
choose('Runa 1');choose('Pozzo di vetro');check(S.gear.runes.join()=='well,ember'&&mFP()==102,'Scambio rune');
choose('Runa 2');choose('Rimuovi runa');check(S.gear.runes[1]===''&&pSp()==85,'Rimozione');
for(const id of ['bow','dual','maul','hex'])addWp(id);
outfit('moon',['well','ember'],'hex');check(abs(pSp()-108.8)<.01&&mFP()==102&&wDmg('hex')==81,'Incantatore');
outfit('thorn',['owl','fang'],'bow');check(abs(pDmg()-60*1.27)<.01&&wDmg('dual')==36&&wDmg('sword')==42&&bonuses().crit==1.45,'Arco e lame');
outfit('reed',['wind','bloom']);check(mST()==114&&mHP()==372&&bonuses().weight==0&&rollPrice(bonuses())<16,'Leggero');
outfit('coal',['anvil','wall'],'maul');check(abs(bonuses().poise-1.43)<.01&&bonuses().guard==.75&&wDmg('maul')==112,'Mischia');
outfit('frost');check(abs(flaskHeal()-mHP()*.58)<.01,'Guarigione');
closeMenu();PL.inv=0;PL.fp=0;PL.guard=1;PL.gT=.01;PL.yaw=0;
hurtP(100,{x:PL.x,z:PL.z+1},{prj:1});check(PL.fp==12,'Mana da parata');
PL.guard=0;PL.inv=0;const hp=PL.hp;hurtP(100,{x:PL.x,z:PL.z+1});
check(abs(hp-PL.hp-88)<.01,'Difesa reale');
S.lv={vig:2,tem:2,arc:0,frz:1};restAt(FIRES[0]);choose('Equipaggiamento');
outfit('moon',['well','ember'],'hex');choose('Build salvate');choose('Build 1');choose('Salva build attuale');
MI.back();outfit('iron');choose('Ridistribuisci punti');choose('Arcano');MI.back();
check(S.lv.vig==2&&S.lv.arc==0,'Annullamento punti');
choose('Ridistribuisci punti');for(let i=0;i<5;i++)choose('Forza');choose('Conferma distribuzione');
check(S.lv.frz==5&&lvl()==6,'Redistribuzione');
S.lv.tem++;
choose('Build salvate');choose('Build 1');choose('Usa questa build');
check(MI.title=='Attributi'&&S.wp=='sword','Livelli in più');
choose('Arcano');choose('Conferma distribuzione');
check(loadS()&&S.wp=='hex'&&S.lv.arc==1&&lvl()==7&&S.builds[0].lv.arc==0&&bonuses().full,'Persistenza build');
fireMenu(FIRES[0]);choose('Cronaca delle Ceneri');
$('#st-book .tabs button:last-child').click();
check($('#st-book .tabs .on').textContent.includes('14/14')&&document.querySelectorAll('#st-book .list button:not(.lk)').length==14,'Cronaca equipaggiamento');
for(let i=1;i<=14;i++){
  $('#st-book .list button:nth-child('+i+')').click();
  check($('#st-book .view p').textContent.length>20,'Storia oggetto '+i)
}
$('#st-book [data-st="close"]').click();
closeMenu();toFire('start');PL.mesh=playerMesh();animate(PL,.025);render(.01);
check(MESH[PL.mesh].code==armorCode(S.gear.armor)&&!gl.getError(),'Mesh equipaggiata');
const hero=filmActor(['hero',0,0,'unarmed']);
check(MESH[hero.mesh]?.code==armorCode(S.gear.armor)&&MESH[hero.mesh].part=='none','Armatura nelle scene');
const old=PL.mesh;
PL.mesh=playerMesh(true);check(PL.mesh.endsWith('swimmer')&&MESH[PL.mesh]?.n,'Nuoto');
PL.mesh=playerMesh();check(PL.mesh==old&&MESH[PL.mesh]?.n,'Rientro');
const corrupt=restoreWorld({...newS(),gear:{armor:['constructor','iron','__proto__'],runes:['owl','owl']},builds:[{wp:'sword',lv:{vig:999}}]});
check(!corrupt.builds[0]&&armorCode(corrupt.gear.armor)==0&&!corrupt.gear.runes.some(Boolean),'Slot non validi');
T.start(1);pause();choose('Equipaggiamento');choose('Completi');choose('Bastione');
check(S.pin?.gear=='iron'&&S.pin.x==ARENAS.veglia.x&&!ownsGear('iron')&&bonuses().def==0,'Meta senza equipaggiare');
closeMenu();const boss=spawnE('veglia',62,60);boss.bid='veglia';reward(boss);
check(ownsGear('iron')&&!S.pin&&loadS()&&ownsGear('iron'),'Premio boss');
T.start(1);return '6 completi, 8 rune, anteprime, livelli, build, ricompense e salvataggi OK'
