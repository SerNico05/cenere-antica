const check=(v,m)=>{if(!v)throw Error(m)};
T.start(2);S.f.beast=S.f.serin=1;openGate();
check(!S.f.gate&&GATE.on&&goals().some(q=>q[2]=='I Tre Giurati'),'Il terzo Sigillo deve essere obbligatorio');
STORY.openChronicle();
$('#st-book .tabs button').click();
check(sealCount()==2&&$('#st-book .list button:nth-child(2) small').textContent=='2 di 3','Conteggio nella Cronaca');
$('#st-book [data-st="close"]').click();
for(const id of ['mem_triad_pact','mem_triad_choir']){
  const m=STORY.MEMS.find(m=>m.id===id);
  check(m&&!solidAt(m.x,hAt(m.x,m.z),m.z,.4),'Memoria irraggiungibile '+id)
}
const {x,z,r}=ARENAS.triad;
for(let a=0;a<6.28;a+=.1)for(let d=0;d<r;d+=.75){
  const u=x+d*sin(a),v=z+d*cos(a);
  check(!solidAt(u,hAt(u,v),v,.55),'Ostacolo nel Chiostro')
}
T.go(x+10,z,-PI/2);PL.inv=90;T.sim(.3);
const b=G.boss;
check(b?.type=='triad'&&oathMembers().length==3,'Ingresso dei Tre Giurati');
check($('#st-whisp').textContent.includes(STORY.BOSS_LORE.triad.intro[0]),'Sussurro del Coro');
const actors=new Set();
T.sim(10,()=>{for(const q of oathMembers())if(q.state=='atk')actors.add(q.type)});
check(actors.size==3,'Turni del Coro '+[...actors]);
const [varen,kael,liora]=oathMembers();
hitEnemy(kael,136,22);
check(kael.po<kael.maxPo&&varen.po==varen.maxPo&&liora.po==liora.maxPo,"Postura indipendente");
check(oathMembers().every(q=>q.hp==varen.mhp-136),'Vita condivisa');
inflict(kael,'poison',61);inflict(liora,'poison',40);
check(afflicted(varen,'poison')&&afflicted(kael,'poison')&&!liora.ail,'Accumulo unico dei Giurati');
G.lock=liora;hitEnemy(liora,9000,0);
check(G.lock===varen&&varen.ph2&&!varen.ph3&&oathMembers().length==2&&kael.ph2,'Sacrificio di Liora');
check(!S.f.triad&&!S.stone&&!S.souls,'Ricompensa anticipata');
T.sim(3.2);check($('#st-whisp').textContent.includes(STORY.BOSS_LORE.triad.ph2[0]),'Sussurro di Liora');
check(HZ.some(h=>h.k=='pillar'),'Rintocco ereditato');
hitEnemy(kael,9000,0);
check(varen.ph3&&oathMembers().length==1&&!S.f.triad,'Fusione di Kael');
T.sim(3);render(.01);check(HZ.some(h=>h.k=='ring')&&gl.getError()==gl.NO_ERROR,'Anello del Giurato Unico');
check($('#st-whisp').textContent.includes(STORY.BOSS_LORE.triad.ph3[0]),'Sussurro di Kael');
resetBoss(varen);T.sim(.1);
check(!varen.ail,'Reset alterazioni dei Giurati');
check(oathMembers().length==3&&oathMembers().every(q=>!q.ph2&&!q.ph3&&q.hp===q.mhp)&&!HZ.length,'Ritorno dei tre');
for(let i=0;i<3;i++)hitEnemy(varen,9000,0);
check(S.f.triad&&S.f.mem_boss_triad&&S.souls==4800&&S.stone==3&&!activeBoss(),'Premio finale');
check(hasSeals()&&goals().some(q=>q[2]=='Cancello della Rocca'),'Obiettivo della Rocca');
openGate();check(S.f.gate&&!GATE.on,'Apertura con tre sigilli');
S=newS();check(loadS()&&S.f.triad&&S.f.gate,'Salvataggio');
respawnAll();check(!oathMembers().length,'Giurati già sconfitti');
delete S.f.triad;begin();check(!GATE.on&&oathMembers().length==3&&goals().some(q=>q[2]=='Re di Cenere'),'Salvataggio con Rocca già aperta');
T.run();T.start(1);
return '3 → 2 → 1, postura, vita, sacrifici, reset e terzo sigillo OK';
