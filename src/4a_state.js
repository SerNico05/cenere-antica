/* ===== STATO E COMBATTIMENTO ===== */
const SAVE='cenere-antica-v1',OPT='cenere-antica-opt';
const newS=()=>({v:1,world:3,gear:freshGear(),builds:[null,null,null],lv:{vig:0,tem:0,frz:0,arc:0},souls:0,fire:'start',fires:{},f:{},wp:'sword',wp2:null,wps:['sword'],up:0,stone:0,seeds:0,drop:null,ng:0,time:0,hour:10,deaths:0});
let S=newS();
const hasSave=()=>{try{return !!localStorage.getItem(SAVE)}catch(e){return false}};
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(S))}catch(e){}};
function restoreWorld(d){
  // Il vecchio estremo est era a x=320. Oltre quella quota c'erano solo le quattro mappe interne.
  if(!d.world){
    for(const p of [d.drop,d.pin])if(p&&p.x>400)p.x+=256;
    const pin=d.pin;
    if(pin&&pin.n!='Punto segnato'){
      for(const [x,z,id] of [[-185,5,'beast'],[190,-15,'serin'],[-38,-46,'triad'],[-185,-165,'fenra'],[185,-165,'gorm'],[185,208,'morwen'],[150,-133,'titan'],[145,202,'witch']]){
        if(pin.x!=x||pin.z!=z)continue;
        const dest=ARENAS[id]||FIRES.find(f=>f.id==id);
        pin.x=dest.x;pin.z=dest.z;break
      }
    }
  }
  if((d.world??0)<3){
    // Le vecchie sale erano di 13 caselle. Conserva gli obiettivi e sposta le
    // ceneri sul pavimento libero più vicino, fuori da trappole e arene.
    for(const p of [d.pin,d.drop]){
      if(!p)continue;
      const room=depthAt(p.x);if(!room)continue;
      const cell=depthTile(room,p.x,p.z);
      let dest;
      if(p===d.pin&&p.n!='Punto segnato'){
        if(p.z==-24)dest=room.arena;
        if(abs(p.z-31.7)<.1)dest=room.hearth;
        if(abs(p.z-37.9)<.1)dest=room.exit
      }
      const safe=c=>c.k=='.'&&!inside(room.arena,c);
      if(!dest&&(!cell||cell===room.gate||secretTile(cell.k)||solidAt(p.x,1,p.z,.6)||p===d.drop&&!safe(cell))){
        const dist=c=>hyp(c.x-p.x,c.z-p.z);
        dest=room.cells.filter(safe).reduce((a,b)=>dist(a)<dist(b)?a:b)
      }
      if(dest){p.x=dest.x;p.z=dest.z}
    }
    d.world=3
  }
  return restoreGear({...newS(),...d})
}
const loadS=()=>{try{const d=JSON.parse(localStorage.getItem(SAVE));if(d&&d.v==1){S=restoreWorld(d);return true}}catch(e){}return false};
const G={mode:'title',t:0,hs:0,shake:0,boss:null,lock:null,cy:PI,cp:.22,near:null,combat:0,slow:1,zone:-1};
const WPN={
 sword:{n:'Spada del Pellegrino',dm:42,st:15,sp:1.08,po:15,mesh:'p_sword',L:['slash1','slash2','over'],H:'over',sh:1,d:'Equilibrata. Scudo per parare.'},
 gs:{n:'Spadone di Vael',dm:80,st:25,sp:.98,po:36,mesh:'p_gs',L:['gs1','gs2','slam'],H:'slam',two:1,d:'Lento e devastante, difficile da interrompere.'},
 kat:{n:'Lama Lunare',dm:45,st:13,sp:1.28,po:13,mesh:'p_kat',L:['slash2','slash1','spin'],H:'thrust',sh:1,rb:.15,d:'Rapidissima. Il colpo pesante scaglia un arco di luna.'},
 spear:{n:'Lancia del Guado',dm:44,st:15,sp:1.1,po:14,mesh:'p_spear',L:['poke','poke2','thrust'],H:'lunge',sh:1,rb:.75,d:'Colpisce da lontano e tiene lo scudo. Il pesante è uno scatto in avanti.'},
 dual:{n:'Zanne Gemelle',dm:32,st:9,sp:1.35,po:10,mesh:'p_dual',L:['dagA','dagB','dagA','dagX'],H:'spin',dual:1,rb:-.12,d:'Due pugnali velocissimi. A forza di colpi causano un\'emorragia.'},
 maul:{n:'Maglio del Gigante',dm:102,st:31,sp:.86,po:44,mesh:'p_maul',L:['slam','gs1','slam'],H:'slam',two:1,rb:.1,sk:'quake',d:'Il più lento e il più forte. Il pesante fa tremare la terra intorno.'},
 halb:{n:'Alabarda della Veglia',dm:66,st:21,sp:1.04,po:27,mesh:'p_halb',L:['gs1','gs2','thrust'],H:'spin',two:1,rb:.6,d:'Spazzate larghissime, ottima contro i gruppi.'},
 king:{n:'Spada di Cenere',dm:88,st:25,sp:1,po:36,mesh:'p_king',L:['gs1','gs2','slam'],H:'slam',two:1,rb:.35,sk:'er',d:'La lama del re. Il pesante apre una fila di fuoco (12 mana).'},
 bow:{n:'Arco del Cacciatore',dm:60,st:11,sp:1.26,po:13,mesh:'p_bow',L:['pshoot'],H:'pshoot',bow:1,d:'Frecce infinite. Tieni il pesante per caricare. Si usa anche in sella.'},
 hex:{n:'Bastone di Morwen',dm:42,st:11,sp:1.12,po:13,mesh:'p_hex',L:['zap'],H:'zap',bow:1,hex:1,d:'Sfere che crescono con Arcano, 4 mana l\'una. Il pesante ne lancia quattro.'}};
const wDmg=k=>Math.round(k=='hex'?pSp()*.74:physicalPower(k,S.lv,bonuses()));
function addWp(k){if(S.wps.includes(k))return;S.wps.push(k);if(!S.wp2)S.wp2=k}
const setT=(T,k)=>{const w=WPN[k];T.two=w.two;T.bow=w.bow&&!w.hex;T.dual=w.dual};
const lvl=()=>S.lv.vig+S.lv.tem+S.lv.frz+S.lv.arc+1,xpCost=()=>{const l=lvl();return Math.round(140+55*l+6.5*l*l)};
const mHP=()=>healthCap(S.lv,bonuses()),mST=()=>staminaCap(S.lv,bonuses()),mFP=()=>manaCap(S.lv,bonuses()),mFL=()=>4+S.seeds;
const pDmg=()=>physicalPower(S.wp,S.lv,bonuses()),pSp=()=>spellPower(S.lv,bonuses());

const castCost=()=>S.f.talDawn?12:15;
const flaskHeal=()=>mHP()*((S.f.talForge?.58:.48)+bonuses().heal);
function drinkFlask(p){
  p.fl--;p.hp=min(mHP(),p.hp+flaskHeal());
  if(p.ail)for(const k of ailmentKeys)if(p.ail[k]&&!p.ail[k].time)delete p.ail[k];
  if(S.f.talMoon&&isNight())p.fp=min(mFP(),p.fp+20);
  snd('heal')
}
const mkE=(T,x,z,yaw=0)=>({T,x,z,y:hAt(x,z),vy:0,yaw,pose:new Float32Array(T.q?QST:ST),B:new Float32Array(216),ph:rnd(6),time:rnd(9),state:'idle',t:0,spd:0,flash:0,dis:0,kx:0,kz:0,clip:null,ct:0});
const PL=mkE({scale:1,r:.36,w:1},0,180,PI);PL.hp=330;PL.st=100;PL.fp=60;PL.fl=4;PL.inv=0;PL.state='move';
const TELK={scale:1.45,r:.6,q:1,elk:1},ELK=mkE(TELK,0,0);ELK.mesh='elk';
const NPC=mkE({scale:1,r:.4,w:1},4.6,177.5,-1.9);NPC.mesh='keeper';
const neraGone=()=>!!(S?.f&&(S.f.st_ending=='winter'||S.f.st_ending=='oath'));

/* attacchi: c clip, s velocita, d danno, r/m distanza max/min, w peso, g affondo, ch concatenato, kb atterra, nb non parabile, ph solo fase 2, ev eventi */
const ET={
 duskHound:{n:'Segugio d’Ombra',night:1,hp:108,sp:2.4,run:7.7,sight:20,poise:22,xp:105,scale:1.26,r:.48,turn:6.7,rest:[.75,1.6],q:1,col:[.36,.79,1],
   A:[{c:'bite',s:1.08,d:44,w:3,g:2.3,r:3.7},{c:'pounce',s:1.1,d:58,m:3,r:8,w:3},{c:'swipe',s:.96,d:47,w:1,g:1.3}]},
 shade:{n:'Araldo della Notte',night:1,hp:155,sp:1.8,run:3.9,sight:24,poise:34,xp:185,scale:1.13,r:.4,turn:4.7,rest:[1.2,2.1],keep:8,hov:.25,bk:'hex',col:[.65,.43,1],
   A:[{c:'invoke',s:.88,d:41,m:4,r:24,w:3,ev:[[.58,'bolt'],[.93,'bolt']]},{c:'spin',s:.83,d:57,r:5,w:2,g:1.3}]},
 nivara:{n:'Nivara, Custode dell’Eclissi',night:1,boss:1,hyper:1,hp:3100,sp:2.45,run:5.9,poise:215,xp:4100,scale:1.55,r:.64,turn:4.8,rest:[.48,1.05],col:[.64,.52,1],
   A:[{c:'poke',s:.85,d:74,w:3,g:1.6,ch:1,cp:.72},{c:'spin',s:.8,d:84,w:2,g:1.5},
      {c:'lunge',s:.86,d:100,w:3,g:6,m:3.5,r:10},{c:'invoke',s:.94,d:84,w:3,m:4,r:32,ev:[[.61,'eclipse']]},
      {c:'stomp',s:.84,d:76,w:3,r:28,ph:1,ev:[[.56,'eclipse'],[.85,'crescent']]}]},
 oswin:{n:'Oswin, Campanaro del Vespro',hp:1180,sp:1.95,run:4.8,poise:115,xp:1250,scale:1.36,r:.56,turn:3.9,rest:[.58,1.18],two:1,hyper:1,boss:1,col:[1,.62,.18],
   A:[{c:'gs1',s:.72,d:62,w:3,g:1.8,ch:1,cp:.56},{c:'gs2',s:.74,d:56,w:1,g:1.6},
      {c:'thrust',s:.7,d:72,w:3,g:4.4,m:3,r:7},{c:'stomp',s:.8,d:60,w:2,r:22,ev:[[.58,'knell']]},
      {c:'slam',s:.82,d:78,w:2,r:14,kb:1,ph:1,ev:[[.65,'knell']]}]},
 iriel:{n:'Iriel, Scheggia Vivente',hp:1880,sp:2.65,run:6.2,poise:145,xp:2450,scale:1.28,r:.49,turn:5.8,rest:[.48,1.05],hyper:1,boss:1,dodge:.34,col:[.24,.92,1],
   A:[{c:'slash1',s:.84,d:56,w:3,g:2,ch:1,cp:.76},{c:'spin',s:.8,d:66,w:2,g:1.85},
      {c:'lunge',s:.84,d:80,w:3,g:6,m:3,r:10},{c:'invoke',s:.94,d:65,w:3,r:24,ev:[[.61,'prisms']]},
      {c:'spin',s:.84,d:72,w:2,r:17,ph:1,ev:[[.55,'prisms']]}]},
 drowned:{n:'Lanciere Annegato',hp:165,sp:1.55,run:4.7,sight:18,poise:36,xp:125,scale:1.04,r:.4,turn:4.8,rest:[.75,1.55],
   A:[{c:'poke',s:.75,d:49,w:3,g:1.6,ch:1,cp:.6},{c:'lunge',s:.72,d:67,w:2,g:4,r:6.5}]},
 cinder:{n:'Accolito della Fornace',hp:155,sp:1.8,run:4,sight:24,poise:32,xp:185,scale:1.13,r:.42,turn:5,rest:[.9,1.8],keep:7,col:[1,.34,.12],
   A:[{c:'invoke',s:.94,d:52,w:3,m:4,r:23,ev:[[.72,'fissure']]},{c:'spin',s:.84,d:62,w:1,g:1.6}]},
 neride:{n:'Neride, Voce del Lago',hp:2150,sp:2.5,run:6.2,poise:165,xp:3600,scale:1.44,r:.6,turn:5.2,rest:[.55,1.15],boss:1,hyper:1,col:[.23,1,.92],
   A:[{c:'poke',s:.8,d:68,w:3,g:2.1,ch:1,cp:.68},{c:'spin',s:.8,d:72,w:2,g:1.6},
      {c:'lunge',s:.85,d:88,w:4,g:7,r:11,m:4},{c:'invoke',s:.9,d:62,w:2,r:32,ev:[[.7,'tide']]},
      {c:'invoke',s:.9,d:58,w:2,r:32,ph:1,ev:[[.5,'tide'],[1,'pillar']]}]},
 vark:{n:'Vark, Fabbro di Scoria',hp:2850,sp:2.15,run:5.5,poise:220,xp:4400,scale:1.95,r:.82,w:1.3,turn:3.5,rest:[.52,1.1],two:1,hyper:1,boss:1,col:[1,.36,.1],
   A:[{c:'gs1',s:.8,d:96,w:3,g:2,ch:1,cp:.7},{c:'slam',s:.82,d:126,w:2,g:2,kb:1,nb:1,ev:[[.58,'fissure']]},
      {c:'leap',s:.95,d:110,m:6,r:16,w:3,kb:1,ev:[[.95,'shock']]},{c:'slam',s:.72,d:98,r:30,m:6,w:3,ev:[[.58,'fissure']]},
      {c:'stomp',s:.88,d:90,r:28,w:2,ph:1,ev:[[.58,'fissure'],[.7,'shock']]}]},
 hollow:{n:'Soldato Vuoto',hp:95,sp:1.5,run:4.1,sight:17,poise:26,xp:48,scale:1,r:.38,turn:4.5,rest:[.7,1.8],A:[{c:'slash1',s:.62,d:44,w:3,g:1.1,ch:1,cp:.45},{c:'slash2',s:.66,d:40,w:1,g:.8},{c:'over',s:.6,d:62,w:2,g:1.3}]},
 archer:{n:'Arciere Vuoto',hp:72,sp:1.5,run:3.6,sight:30,poise:18,xp:55,scale:1,r:.38,turn:5,rest:[.9,2],bow:1,keep:9,A:[{c:'shoot',s:.85,d:46,r:27,w:1,ev:[[1.0,'arrow']]}]},
 guard:{n:'Guardia Cinerea',hp:170,sp:1.6,run:3.9,sight:18,poise:48,xp:130,scale:1.08,r:.42,turn:4.2,rest:[.6,1.6],shield:1,A:[{c:'slash1',s:.68,d:60,w:3,g:1.2,ch:1,cp:.6},{c:'slash2',s:.7,d:56,w:1,g:1,ch:2,cp:.4},{c:'thrust',s:.7,d:74,w:2,g:2,r:4.4}]},
 knight:{n:'Cavaliere di Brace',hp:430,sp:1.6,run:4.2,sight:20,poise:95,xp:340,scale:1.28,r:.55,w:1.12,turn:3.6,rest:[.5,1.3],two:1,hyper:1,drop:1,A:[{c:'gs1',s:.72,d:88,w:3,g:1.6,ch:1,cp:.7},{c:'gs2',s:.74,d:84,w:1,g:1.4,ch:2,cp:.45},{c:'slam',s:.75,d:125,w:2,g:1.8,kb:1},{c:'leap',s:.95,d:120,m:5,r:10,w:2,kb:1}]},
 mage:{n:'Veggente di Vael',hp:92,sp:1.3,run:2.8,sight:27,poise:20,xp:115,scale:1.02,r:.38,turn:5,rest:[1.1,2.2],keep:8,A:[{c:'invoke',s:.95,d:56,r:25,w:3,ev:[[.7,'bolt'],[.8,'bolt'],[.9,'bolt']]},{c:'invoke',s:1,d:64,r:22,w:1,ev:[[.72,'pillar']]}]},
 giant:{n:'Gigante Ramingo',hp:820,sp:1.7,run:4.3,sight:24,poise:150,xp:620,scale:2.9,r:1.15,w:1.35,turn:1.9,rest:[.5,1.4],two:1,hyper:1,drop:2,A:[{c:'slam',s:.62,d:150,w:3,g:2,kb:1,nb:1,ev:[[.64,'shock']]},{c:'gs1',s:.6,d:115,w:3,g:2,kb:1},{c:'gs2',s:.6,d:115,w:1,g:2,kb:1}]},
 wolf:{n:'Lupo Grigio',hp:58,sp:2,run:7.4,sight:22,poise:12,xp:34,scale:1.12,r:.42,turn:7,rest:[.8,2.2],q:1,A:[{c:'bite',s:1.05,d:38,w:3,g:2.4,r:3.6},{c:'pounce',s:1.15,d:46,m:3.5,r:7.5,w:2}]},
 veglia:{n:'Cavaliere della Veglia',hp:1450,sp:2.1,run:5.3,poise:150,xp:1600,scale:1.42,r:.6,w:1.08,turn:4.5,rest:[.42,1],two:1,hyper:1,boss:1,drop:3,reach:1.12,A:[{c:'gs1',s:.8,d:82,w:3,g:2.2,ch:1,cp:.78},{c:'gs2',s:.82,d:80,w:2,g:1.8,ch:2,cp:.55},{c:'spin',s:.74,d:88,w:2,g:1.4},{c:'thrust',s:.64,d:99,m:4,r:9,w:4,g:6.5},{c:'slam',s:.84,d:118,w:1.5,g:1.5,kb:1,ev:[[.64,'shock']]}]},
 beast:{n:'Ulmarg, Bestia del Muschio',hp:2250,sp:2.7,run:7.6,poise:205,xp:3000,scale:3.3,r:1.5,turn:2.7,rest:[.42,1.05],q:1,hyper:1,boss:1,A:[{c:'swipe',s:.94,d:92,w:3,g:2.6,ch:1,cp:.7},{c:'swipe2',s:.97,d:86,w:2,g:2.2},{c:'bite',s:.78,d:98,w:2.5,g:3.4,r:7},{c:'pounce',s:.97,d:122,m:7,r:17,w:4,kb:1,nb:1,ev:[[1.1,'shock']]},{c:'qrun',s:1.02,d:108,m:9,r:30,w:3,kb:1},{c:'roar',s:1,d:58,r:30,w:1.2,ph:1,ev:[[.8,'roar'],[.9,'pools']]}]},
 serin:{n:'Serin, Lama della Luna',hp:2350,sp:2.7,run:6.8,poise:165,xp:3400,scale:1.16,r:.42,turn:6.8,rest:[.34,.78],hyper:1,boss:1,dodge:.38,A:[{c:'slash1',s:0.89,d:60,w:3,g:2.2,ch:1,cp:.92},{c:'slash2',s:0.9,d:60,w:1,g:2,ch:2,cp:.74},{c:'spin',s:0.82,d:72,w:1.5,g:2.2,recover:.28},{c:'thrust',s:0.78,d:82,m:4,r:10,w:4,g:7},{c:'slash2',s:0.78,d:64,m:5,r:20,w:2.5,ev:[[.32,'wave']]},{c:'invoke',s:0.98,d:61,m:5,r:24,w:2,ph:1,ev:[[.6,'moons'],[.8,'moons']]}]},
 fenra:{n:'Fenra, Lupa d\'Inverno',hp:2450,sp:3.1,run:9.2,poise:175,xp:3800,scale:2.5,r:1.05,turn:4.3,rest:[.38,.98],q:1,hyper:1,boss:1,col:[.5,.85,1],A:[{c:'bite',s:.93,d:86,w:3,g:4.5,r:7.5},{c:'swipe',s:1.08,d:84,w:2.5,g:2.6,ch:2,cp:.66},{c:'swipe2',s:1.1,d:80,w:1.5,g:2.2},{c:'pounce',s:1.08,d:100,m:5,r:17,w:3.5,ch:3,cp:.52},{c:'qrun',s:1.08,d:96,m:9,r:30,w:2,kb:1},{c:'roar',s:1.15,d:70,m:4,r:20,w:2,ev:[[.8,'frost']]},{c:'roar',s:1.1,d:56,r:30,w:1.6,ph:1,ev:[[.8,'pack']]}]},
 gorm:{n:'Gorm, Titano di Pietra',hp:3200,sp:2.3,run:5.2,poise:275,xp:4600,scale:3.8,r:1.5,w:1.45,turn:2.1,rest:[.62,1.45],two:1,hyper:1,boss:1,reach:.64,col:[.8,.62,.4],A:[{c:'slam',s:.65,d:136,w:3,recover:.38,g:2.5,kb:1,nb:1,ev:[[.64,'shock']]},{c:'gs1',s:.65,d:108,w:3,g:2.4,ch:2,cp:.66,kb:1},{c:'gs2',s:.67,d:104,w:1.5,g:2.2,kb:1},{c:'stomp',s:.88,d:94,r:7,w:3,recover:.3,ev:[[.58,'shock']]},{c:'hurl',s:.97,d:112,m:9,r:40,w:4,ev:[[1.1,'rock']]},{c:'invoke',s:.78,d:96,r:40,w:2.2,ph:1,ev:[[.75,'rubble']]}]},
 morwen:{n:'Morwen, Strega delle Sfere',hp:2150,sp:2.3,run:4.4,poise:145,xp:4200,scale:1.35,r:.45,turn:6,rest:[.62,1.4],hyper:1,boss:1,keep:8,hov:.35,blink:1,bk:'hex',col:[.75,.38,1],A:[{c:'invoke',s:1,d:36,m:3,r:40,w:3,ev:[[.6,'bolt'],[.68,'bolt'],[.76,'bolt'],[.84,'bolt'],[.92,'bolt']]},{c:'invoke',s:1,d:48,m:3,r:40,w:2.4,ev:[[.7,'pillar'],[1.0,'pillar']]},{c:'invoke',s:.9,d:58,r:13,w:2.4,ev:[[.72,'nova']]},{c:'slash1',s:.88,d:46,w:2,g:1.5},{c:'invoke',s:.95,d:39,r:40,w:2.6,ph:1,ev:[[.6,'comets']]}]},
 king:{n:'Aldren, Re di Cenere',hp:4000,sp:2.2,run:5.9,poise:265,xp:12000,scale:1.75,r:.75,w:1.12,turn:4.3,rest:[.42,.98],two:1,hyper:1,boss:1,A:[{c:'gs1',s:.81,d:106,w:3,g:2.8,ch:1,cp:.84},{c:'gs2',s:.83,d:102,w:1.2,g:2.4,ch:2,cp:.68},{c:'slam',s:.83,d:140,w:2,g:2.4,kb:1,ev:[[.64,'shock']]},{c:'leap',s:.87,d:144,m:6,r:18,w:4,kb:1,nb:1,ev:[[.95,'shock']]},{c:'invoke',s:.92,d:88,r:26,m:3,w:2,ev:[[.7,'pillars']]},{c:'spin',s:.66,d:112,w:1.6,g:2,kb:1},{c:'invoke',s:.82,d:76,r:30,m:4,w:2.2,ph:1,ev:[[.7,'rain']]}]}};
const BOSS={veglia:{a:'veglia',x:62,z:60,wp:'halb'},beast:{a:'beast',x:ARENAS.beast.x-8,z:ARENAS.beast.z-3,seal:'Sigillo del Muschio'},serin:{a:'serin',x:ARENAS.serin.x+4,z:ARENAS.serin.z-4,seal:'Sigillo della Luna',wp:'kat'},king:{a:'king',x:0,z:-192,wp:'king'},fenra:{a:'fenra',x:ARENAS.fenra.x-5,z:ARENAS.fenra.z-4,tal:'talBr'},gorm:{a:'gorm',x:ARENAS.gorm.x+6,z:ARENAS.gorm.z-5,tal:'talTit'},morwen:{a:'morwen',x:ARENAS.morwen.x+5,z:ARENAS.morwen.z,wp:'hex'},
 neride:{a:'neride',x:-190,z:155,tal:'talTide'},vark:{a:'vark',x:ARENAS.vark.x+5,z:ARENAS.vark.z-2,tal:'talForge'}};
const SP=[
 ['hollow',-3,148],['hollow',6,132],['hollow',-12,112],['hollow',-42,117],['hollow',-50,121],['hollow',-38,124],['archer',-54,129],['archer',-44,131],['guard',-47,127],
 ['hollow',12,92],['hollow',-1,83],['archer',10,76],['giant',78,142],['wolf',-82,150],['wolf',-86,146],['wolf',-80,143],['hollow',36,120],['hollow',40,124],['votive',110,90],['wolf',114,94],['wolf',108,96],
 ['hollow',-40,52],['archer',-52,44],['hollow',-70,50],['hollow',-112,40],['hollow',-122,30],['archer',-137,34],['guard',-143,20],['hollow',-120,0],['hollow',-188,1],['wolf',-160,60],['wolf',-156,64],['wolf',-164,56],['giant',-150,-30],['hollow',-135,70],['archer',-130,74],
 ['votive',60,32],['hollow',78,31],['hollow',118,14],['mage',128,20],['guard',136,11],['mage',146,0],['hollow',204,-19],['guard',160,13],['moonbow',157,27],['mage',172,-2],['knight',152,22],['hollow',208,-23],['hollow',235,-34],
 ['hollow',-4,8],['guard',6,-10],['archer',10,-24],['guard',-5,-34],['hollow',4,-46],['guard',4,-58],
 ['wolf',-92,-66],['wolf',-96,-70],['wolf',-112,-88],['wolf',-108,-92],['rimefang',-146,-128],['wolf',-150,-124],['wolf',-148,-134],['giant',-165,-95],['knight',-125,-128],
 ['giant',122,-104],['mage',134,-112],['hewer',118,-90],['hollow',112,-94],
 ['guard',-4,-104],['guard',4,-104],['archer',-20,-100],['archer',20,-100],['knight',0,-124],['guard',-26,-128],['mage',26,-126],['knight',20,-142],['guard',-38,-111],['archer',-34,-140],
 ['drowned',-91,157],['drowned',-94,165],['drowned',-108,141],['drowned',-176,130],
 ['cinder',131,112],['guard',137,108],['cinder',177,76],['cinder',188,103]];
const ITEMS=[
 {id:'pearl',k:'pearl',x:-144,z:155},
 {id:'seed1',k:'seed',x:-56,z:122},{id:'seed2',k:'seed',x:146,z:34},{id:'seed3',k:'seed',x:-130,z:-124},{id:'seed4',k:'seed',x:38,z:-112},{id:'seed5',k:'seed',x:-140,z:75},
 {id:'gs',k:'gs',x:146,z:-12},{id:'bow',k:'bow',x:38,z:122},{id:'spear',k:'spear',x:-156,z:-12},{id:'dual',k:'dual',x:-147,z:-129},{id:'maul',k:'maul',x:121,z:-108},{id:'talHp',k:'talHp',x:134,z:-129.5},{id:'talSt',k:'talSt',x:-38,z:-113},
 ...[[5.5,199],[75,146],[110,94],[-84,148],[-120,-2],[-152,-34],[-160,62],[128,33],[164,-14],[-168,-98],[122,-90],[36,-138],[-46,-200],[46,-160],[-30,20],[84,60]].map((p,i)=>({id:'st'+i,k:'stone',x:p[0],z:p[1]}))];
for(const d of DEPTHS){
  const a=d.arena;
  BOSS[d.boss]={a:d.boss,x:a.x,z:a.z-4,tal:d.reward,mini:true};
  let stones=0;
  for(const {k,x,z} of d.cells){
    if(depthEnemies[k])SP.push([depthEnemies[k],x,z]);
    if(k=='S')ITEMS.push({id:d.secret,k:d.secret,x,z});
    if(k=='t')ITEMS.push({id:d.id+'Stone'+(stones++?'2':''),k:'stone',x,z})
  }
  // Riserva gli ID fin dal caricamento. Anche i client riconoscono i rinforzi.
  const pair={vesper:['knell','hollow'],glass:['facet','mage'],roots:['rootborn','tinder'],ossuary:['pall','frostkin']}[d.id];
  d.reinforcements=d.ambush.links.filter(c=>c.k=='.').slice(0,2).map((c,i)=>
    SP.push([pair[i],c.x,c.z,'ambush'])-1)
}
// Le posizioni notturne hanno ID stabili anche quando il mondo si ripopola.
BOSS.nivara={a:'nivara',x:ARENAS.nivara.x,z:ARENAS.nivara.z-5,tal:'talMoon'};
SP.push(['duskHound',-30,67],['duskHound',-51,168],['duskHound',45,146],
  ['duskHound',-75,-40],['duskHound',-110,-76],['shade',-28,-13],['shade',92,62],
  ['shade',49,-66],['shade',120,130]);
const INAME={
 talMoon:['Lacrima di Luna','Di notte la Fiaschetta ripristina anche 20 mana'],
 talBell:['Campana del Vespro','La parata perfetta restituisce il 6% della vita'],
 talPrism:['Cuore di Vetro','I colpi in mischia recuperano il doppio del mana'],
 talFang:['Dente del Sepolcro','+20% ai danni dei colpi critici'],
 talEcho:['Eco di Cristallo','+10% alla potenza degli incantesimi'],
 pearl:['Perla Sommersa','+12 vigore massimo'],talTide:['Talismano della Marea','+25 mana massimo'],talForge:['Cuore della Fornace','La fiaschetta cura il 58% della vita'],
 seed:['Seme di Brace','+1 carica alla Fiaschetta'],stone:['Pietra da Forgia','Potenzia l\'arma a un falò'],talHp:['Talismano della Quercia','+15% vita massima'],talSt:['Talismano del Vento','Vigore recuperato più in fretta'],talBr:['Talismano del Branco','Schivate e corsa costano meno vigore'],talTit:['Talismano del Titano','+10% a tutti i danni']};

let EN=[];const PRJ=[],HZ=[];
function spawnE(type,x,z){const T=ET[type],e=mkE(T,x,z,rnd(TAU));collide(e,T.r);e.y=hAt(e.x,e.z);e.type=type;e.mesh=type;e.cm=coopM(T);const m=(1+.65*NGV())*e.cm;e.hp=e.mhp=T.hp*m;e.po=e.maxPo=maxPoise(T);e.poLock=0;e.hx=e.x;e.hz=e.z;e.dm=enemyDamage(T);e.cd=rnd(1);e.ai=rnd(.3);e.sd=rnd()<.5?1:-1;e.seen=0;return e}
function populate(night){
  SP.forEach((s,i)=>{
    if(s[3]=='ambush'||!!ET[s[0]].night!==night)return;
    const e=spawnE(...s);e.id=i;
    if(night)e.cd=1.8;
    EN.push(e)
  });
  for(const id of BID)if(!S.f[id]&&!!ET[id].night===night&&!EN.some(e=>e.bid===id&&e.state!='dead')){
    const b=BOSS[id],e=spawnE(id,b.x,b.z),a=ARENAS[b.a];
    e.bid=id;e.id=200+BID.indexOf(id);
    e.yaw=id=='king'?0:Math.atan2(a.x-b.x,a.z-b.z);EN.push(e);
    if(id=='triad'){e.yaw=PI/2;spawnOathGuard()}
  }
}
function respawnAll(){
  for(const d of DEPTHS)d.sprung=false;
  EN=[];PRJ.length=HZ.length=PFX.length=0;G.boss=null;G.lock=null;
  populate(false);if(isNight())populate(true)
}

const FXD={blood:[.55,.08,.05],ash:[.9,.45,.15],spark:[1,.8,.4],moon:[.45,.65,1],moss:[.55,.75,.25]};
const shake=a=>{G.shake=max(G.shake,a)};
function groundRing(x,z,r,n,c,sp=3){for(let i=0;i<n;i++){const a=i/n*TAU,X=x+cos(a)*r,Z=z+sin(a)*r;emit(X,hAt(X,Z)+.15,Z,cos(a)*sp,rnd(.5,2),sin(a)*sp,rnd(.4,.9),rnd(.5,1.2),c[0],c[1],c[2],c[3]||0,1)}}

function setSt(e,s,c){e.state=s;e.t=0;e.clip=c||null;e.ct=0;e.atk=null;e.chk=0}
function breakPoise(e,po){
  if(e.state=='stun'||e.poLock>0||po<=0)return false;
  e.poT=e.T.boss?4:5;e.po-=po;
  if(e.po>0)return false;
  stunE(e);return true
}
function stunE(e){
  e.po=e.maxPo;setSt(e,'stun',CL[e.T.q?'qstun':'stun']);e.lift=0;e.critD=0;e.critBy=null
}
function hitEnemy(e,d,po,o={}){const by=o.by||PL,d0=d,po0=po;
  if(!canHit(e,by))return;
  if(o.crit){if(!NET.cl&&(e.state!='stun'||e.critBy!==by))return;e.critBy=null}
  const blocked=e.T.shield&&!['atk','stun','stag'].includes(e.state)&&!o.mag&&!o.heavy&&abs(angDiff(e.yaw,Math.atan2(by.x-e.x,by.z-e.z)))<1&&e.seen;
  if(blocked){d*=.22;po*=.8;snd('block',e);burst(e.x+sin(e.yaw)*.5,e.y+1.2,e.z+cos(e.yaw)*.5,8,4,.35,.12,FXD.spark);e.gA=1}
  else{const k=.25*min(1,1/e.T.scale);burst(lerp(e.x,by.x,k),e.y+1.1*min(e.T.scale,2),lerp(e.z,by.z,k),10,3.4,.5,.16,FXD.blood,9,.8);snd(o.mag?'boom':'hit',e)}
  if(!e.seen&&!e.T.boss){d*=1.8;if(!o.by)toast('Colpo alle spalle',1)}
  d=Math.round(d*(afflicted(e,'rot')?1.2:1));e.flash=.16;e.barT=5;
  const bar=e.bid=='triad'?EN.find(q=>q.type=='triad')||e:e;
  bar.dmgN=(bar.barT2>0?bar.dmgN||0:0)+d;bar.barT2=1.4;
  if(!o.by&&!blocked&&weaponAilments[o.source])G.lastStatus=e;
  if(NET.cl){e.mine=performance.now();return send({t:'hit',i:e.id,d:d0,po:po0,source:o.source,charged:o.charged,h:o.heavy?1:0,m:o.mag?1:0,crit:o.crit})}
  if(e.bid=='triad'){if(woundOath(bar,d))return}else e.hp-=d;
  e.seen=1;
  for(const q of EN)if(q!==e&&!q.T.boss&&hyp(q.x-e.x,q.z-e.z)<11)q.seen=1;
  const a=Math.atan2(e.x-by.x,e.z-by.z),k=e.T.hyper?.6:2.6;e.kx+=sin(a)*k;e.kz+=cos(a)*k;
  if(e.hp<=0)return killE(e);
  if(breakPoise(e,po)){snd('break',e);burst(e.x,e.y+1.2*e.T.scale,e.z,24,5,.6,.18,FXD.spark);G.hs=.09;if(e.T.hyper&&!o.by)toast('Postura spezzata! Premi {use} per il colpo critico',2.2)}
  else if(blocked&&e.T.riposte&&hyp(e.x-by.x,e.z-by.z)<4.4){
    e.cd=0;setSt(e,'chase');e.counterUntil=e.time+.65
  }
  else if(!e.T.hyper&&e.state!='stun'&&!(e.state=='atk'&&e.clip.hit&&e.ct>e.clip.hit[0]-.08)
    &&e.state!='stag'&&e.poLock<=0&&!(e.stagLock>0)){
    setSt(e,'stag',CL[e.T.q?'qhurt':'hurt']);e.stagLock=RPS.length?1.15:1
  }
  if(!blocked&&o.source)weaponBuildup(e,o.source,o.charged)
}
function killE(e){e.ail=null;e.hp=0;setSt(e,'dead',CL[e.T.q?'qdie':'die']);e.lift=0;send({t:'kill',i:e.id});reward(e)}
// Lo stesso gruppo può affrontare più boss in superficie o in sotterranei diversi.
function clearEncounter(id){
  const arena=ARENAS[BOSS[id].a],room=depthAt(arena.x);
  for(const list of [HZ,PRJ])for(let i=list.length-1;i>=0;i--){
    const effect=list[i];
    if(depthAt(effect.x)!==room)continue;
    // Le onde e le fenditure possono superare il bordo di circa un raggio.
    if(room||effect.src?.bid===id||inside(arena,effect,arena.r))list.splice(i,1)
  }
}
function reward(e){if(G.lock===e)G.lock=e.bid?null:findLock(1);S.souls+=Math.round(e.T.xp*(1+.5*NGV()));snd('die',e);PL.fp=min(mFP(),PL.fp+4);
  const n=e.T.drop||(e.type=='guard'&&rnd()<.3?1:0);if(n&&!e.bid){S.stone+=n;toast(`Pietra da Forgia ×${n}`,2)}
  if(e.bid){const b=BOSS[e.bid];S.f[e.bid]=1;
    if(G.boss===e)G.boss=null;
    if(!activeBoss()&&depthAt(b.x)===depthAt(PL.x)){G.slow=.25;setTimeout(()=>{G.slow=1},900)}
    clearEncounter(e.bid);PL.ail=null;PL.hp=mHP();PL.fl=mFL();S.stone+=3;snd('win');
    if(b.wp)addWp(b.wp);if(b.tal)S.f[b.tal]=1;for(const q of EN.slice())if(e.bid=='fenra'&&q.add&&q.state!='dead'&&!NET.cl)killE(q);const got=[bossGear(e.bid),b.seal,b.tal&&INAME[b.tal][0],b.wp&&WPN[b.wp].n].filter(Boolean).join(' e ');
    if(b.mini||e.T.night){
      big(INAME[b.tal][0],INAME[b.tal][1],4.5);
      if(depthAt(PL.x)?.boss==e.bid)tip('Il cerchio al centro della sala ti riporta in superficie.',6)
    }else big(e.bid=='king'?'LA CENERE È TUA':'NEMICO ABBATTUTO',got?'Ottenuto: '+got:e.T.n,4.5);
    save();
    if(e.bid=='king')setTimeout(ending,6500);else if(b.seal&&hasSeals()&&!WF('gate'))setTimeout(()=>tip('I tre Sigilli ardono insieme. Il cancello della Rocca Cinerea, a nord, ora può aprirsi.',8),5200)}}

/* 0 mancato, 1 colpito, 2 parato */
function hurtP(d,src,o={}){const p=PL;if(p.state=='dead'||!live()||p.inv>0||p.state=='crit'||p.state=='sit')return 0;const sx=o.x===undefined?src.x:o.x,sz=o.z===undefined?src.z:o.z,a=Math.atan2(sx-p.x,sz-p.z);
  d*=(1-bonuses().def/100)*(afflicted(p,'rot')?1.2:1);
  if(p.guard&&!o.nb&&abs(angDiff(p.yaw,a))<1.35){const fx=p.x+sin(p.yaw)*.6,fz=p.z+cos(p.yaw)*.6;
    if(p.gT<.16){p.fp=min(mFP(),p.fp+bonuses().parry);if(S.f.talBell)p.hp=min(mHP(),p.hp+.06*mHP());snd('parry');burst(fx,p.y+1.2,fz,22,6,.5,.2,[1,.9,.6]);G.hs=.12;shake(.25);p.st=min(mST(),p.st+20);
      if(src&&!o.prj){if(NET.cl){send({t:'parry',i:src.id});toast('Parata perfetta',1)}else toast(...parryE(src)?['Parata perfetta! Premi {use} per il colpo critico',2]:['Parata perfetta',1])}return 2}
    const sh=WPN[S.wp].sh;p.st-=d*(sh?.42:.6)*bonuses().guard;d*=sh?.12:.4;snd('block');burst(fx,p.y+1.2,fz,10,4,.35,.13,FXD.spark);shake(.15);p.kx-=sin(a)*4;p.kz-=cos(a)*4;p.stD=.6;if(p.st<0){p.st=0;setSt(p,'hurt',CL.hurt);p.guard=0}p.hp-=d;if(p.hp<=0)dieP();return 2}
  p.hp-=d;p.hurtT=.5;G.hs=.05;shake(o.kb?.6:.35);snd('hurt');burst(p.x,p.y+1.2,p.z,12,3.5,.5,.17,FXD.blood,9,.8);p.combo=0;p.rp=0;
  const f=o.kb?9:4;p.kx-=sin(a)*f;p.kz-=cos(a)*f;if(p.hp<=0){dieP();return 1}
  inflict(p,o.aff||enemyAffinity[src?.type],o.prj?34:40);
  if(p.state=='dead')return 1;
  if(p.mount){if(o.kb||d>80)dismount();else return 1}
  if(o.kb){p.yaw=a;setSt(p,'down',CL.down);p.inv=1.15}else if(!(p.state=='atk'&&WPN[S.wp].two)){setSt(p,'hurt',CL.hurt);p.inv=.3}return 1}
let LIFE=0;
function dieP(){const p=PL;p.ail=null;if(p.state=='dead')return;p.hp=0;dismount();p.swim=0;setSt(p,'dead',CL.die);p.guard=0;p.rp=0;S.deaths++;if(S.souls>0)S.drop={x:p.x,z:p.z,n:S.souls};S.souls=0;save();snd('death');big('SEI MORTO','Torni al falò tra 5',4.7,'#b3271d');p.deadAt=performance.now();G.lock=null;const l=++LIFE;setTimeout(()=>{if(l==LIFE)fade(1)},4300);setTimeout(()=>{if(l==LIFE){toFire(S.fire);fade(0)}},5000)}
function toFire(id,reset=!NET.on){const f=FIRES.find(a=>a.id==id)||FIRES[0],p=PL;p.ail=G.lastStatus=null;dismount();p.x=f.x-.3;p.z=f.z+2;p.y=hAt(p.x,p.z);p.vy=0;p.kx=p.kz=0;p.yaw=Math.atan2(f.x-p.x,f.z-p.z);p.hp=mHP();p.st=mST();p.fp=mFP();p.fl=mFL();setSt(p,'move');p.inv=1;p.rp=0;p.vel=0;G.cy=p.yaw;G.cp=.2;S.fire=f.id;p.inA=0;p.swim=0;p.mesh=playerMesh();p.air=1;p.surfacing=0;G.lock=null;if(reset)respawnAll()}

/* ---------- proiettili e pericoli ---------- */
function shot(k,x,y,z,yaw,pit,sp,d,own,r,o={}){if(NET.sup)return;const tg=o.tg!==undefined?o.tg:o.src&&tgOf(o.src)!==PL?tgOf(o.src).pid:NET.me;if(!NET.rx&&NET.on)send({t:'shot',a:[k,r2(x),r2(y),r2(z),r3(yaw),r3(pit),sp,Math.round(d),own?2:0,r],o:{life:o.life,hom:o.hom,g:o.g,dl:o.dl,src:o.src?o.src.id:-1},g:tg});PRJ.push({tg,arena:own==1?arenaAt(PL)||null:null,hv:o.hv,k,x,y,z,vx:sin(yaw)*cos(pit)*sp,vy:sin(pit)*sp,vz:cos(yaw)*cos(pit)*sp,d,own,r,life:o.life||3.2,hom:o.hom||0,g:o.g||0,dl:o.dl||0,src:o.src,B:new Float32Array(192)})}
const PCL={fire:[1,.45,.12],bolt:[.35,.55,1],moon:[.5,.7,1],wave:[.5,.7,1],ember:[1,.4,.1],arrow:[.5,.45,.4],hex:[.75,.35,1],rock:[.5,.42,.34]};
function updPrj(dt){for(let i=PRJ.length-1;i>=0;i--){const b=PRJ[i],me=PL,p=b?byPid(b.tg):PL;if(!b)continue;b.life-=dt;let dead=b.life<=0;
  if(b.dl>0){b.dl-=dt;const a=Math.atan2(p.x-b.x,p.z-b.z),e=Math.atan2(p.y+1-b.y,hyp(p.x-b.x,p.z-b.z)),s=hyp(b.vx,b.vy,b.vz);b.vx=sin(a)*cos(e)*s;b.vy=sin(e)*s;b.vz=cos(a)*cos(e)*s}
  else{if(b.hom){const s=hyp(b.vx,b.vy,b.vz),dx=p.x-b.x,dy=p.y+1-b.y,dz=p.z-b.z,l=hyp(dx,dy,dz);if(l>3){b.vx+=dx/l*b.hom*dt*s;b.vy+=dy/l*b.hom*dt*s;b.vz+=dz/l*b.hom*dt*s;const q=s/hyp(b.vx,b.vy,b.vz);b.vx*=q;b.vy*=q;b.vz*=q}}b.vy-=b.g*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt}
  if(b.k=='wave')b.y=hAt(b.x,b.z)+.75;
  const c=PCL[b.k];if(b.k=='rock'){if(rnd()<.5)emit(b.x,b.y,b.z,0,.3,0,.7,.9,.45,.4,.34,.35,0)}else if(b.k!='arrow'){const n=b.k=='wave'?1:2;for(let j=0;j<n;j++)emit(b.x+rnd(-.12,.12),b.y+rnd(-.12,.12),b.z+rnd(-.12,.12),rnd(-.5,.5),rnd(-.2,.9),rnd(-.5,.5),rnd(.2,.5),b.k=='fire'||b.k=='ember'?.55:.4,c[0],c[1],c[2])}
  if(!(b.dl>0)){if(b.y<hAt(b.x,b.z)||solidAt(b.x,b.y,b.z,0))dead=true;
    if(b.own){for(const e of EN){if(e.state=='dead'||b.hs&&b.hs.has(e))continue;const s=e.T.scale;if(hyp(e.x-b.x,e.z-b.z)<b.r+e.T.r&&b.y>e.y-.4&&b.y<e.y+(e.lift||0)+2*s){if(b.own==1&&canHit(e,PL,b.arena)){hitEnemy(e,b.d*rnd(.95,1.05),b.k=='fire'?20:b.k=='arrow'?(b.hv?22:13):16,{mag:b.k!='arrow',heavy:b.hv,charged:b.hv,source:b.k=='arrow'?'bow':b.k});G.hs=.04}if(b.k=='wave')(b.hs=b.hs||new Set()).add(e);else{dead=true;break}}}}
    else if(hyp(me.x-b.x,me.z-b.z)<b.r+.36&&b.y>me.y-.2&&b.y<me.y+(me.mount?2.8:1.9)){if(hurtP(b.d,b.src||b,{prj:1,x:b.x-b.vx,z:b.z-b.vz}))dead=true}}
  if(dead){const k=PRJ.indexOf(b);if(k>=0)PRJ.splice(k,1);if(b.k!='arrow'){burst(b.x,b.y,b.z,14,4,.5,.3,c,2);if(b.k=='fire'||b.k=='ember')snd('boom',b);if(b.k=='rock'){snd('slam',b);groundRing(b.x,b.z,.6,22,[.5,.42,.32,.5],5);const q=hyp(me.x-b.x,me.z-b.z);shake(clamp(.5-q*.025,0,.45));if(!b.own&&q<2.8&&me.y<b.y+2)hurtP(b.d*.6,null,{x:b.x,z:b.z,nb:1})}}}}}
const haz=o=>{if(NET.sup)return;if(!NET.rx)send({t:'haz',h:{...o,x:r2(o.x),z:r2(o.z),y:r2(o.y||0)}});o.t=0;HZ.push(o)};
function updHz(dt){const p=PL;for(const h of HZ.slice()){h.t+=dt;const d=hyp(p.x-h.x,p.z-h.z),air=p.y-hAt(p.x,p.z);
  if(h.k=='ring'){h.r=max(0,h.t-(h.dl||0))*h.sp;if(h.t<(h.dl||0))continue;if(!h.hit&&abs(d-h.r)<.7&&air<.45&&(!h.bounded||losClear(h.x,hAt(h.x,h.z)+.6,h.z,p.x,p.y+.6,p.z))){if(hurtP(h.d,null,{aff:h.aff,x:h.x,z:h.z}))h.hit=1}if(rnd()<.8)groundRing(h.x,h.z,h.r,10,h.c,1);if(h.r>h.R)h.end=1}
  else if(h.k=='pillar'){if(h.t>h.dl&&!h.hit){h.hit=1;snd('boom',h);shake(clamp(.3-d*.012,0,.3));for(let j=0;j<24;j++)emit(h.x+rnd(-h.R,h.R)*.6,h.y+rnd(1),h.z+rnd(-h.R,h.R)*.6,0,rnd(3,10),0,rnd(.4,.9),rnd(.5,1.1),...h.c);if(d<h.R+.2&&air<2.5)hurtP(h.d,null,{aff:h.aff,x:h.x,z:h.z,nb:1})}if(h.t>h.dl+.25)h.end=1}
  else if(h.k=='thread')updateFrostThread(h,p,air);
  else if(h.k=='pool'){const col=h.c||[.4,.6,.12];if(h.t>.8&&d<h.R&&air<.3&&live()&&p.state!='dead'&&p.state!='sit'){p.hp-=h.d*dt;if(p.hp<=0)dieP();else if(p.inv<=0)inflict(p,h.aff,46*dt)}if(rnd()<.35)emit(h.x+rnd(-h.R,h.R)*.7,h.y+.1,h.z+rnd(-h.R,h.R)*.7,0,rnd(.5,1.3),0,1,.4,...col);if(h.t>h.life)h.end=1}}
  for(let i=HZ.length-1;i>=0;i--)if(HZ[i].end)HZ.splice(i,1)}
const EV={
 // Due file di esplosioni attraversano il punto in cui si trovava il bersaglio.
 eclipse(e,a){
   const p=tgOf(e),dir=Math.atan2(p.x-e.x,p.z-e.z);
   snd('cast',e);
   for(let j=0;j<=(e.ph2?1:0);j++)for(let i=-5;i<=5;i++){
     if(j&&i==0)continue;
     const t=dir+j*PI/2,x=p.x+cos(t)*i*2.35,z=p.z-sin(t)*i*2.35;
     if(inside(ARENAS.nivara,{x,z}))haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.45,dl:.88+j*.45+.05*abs(i),d:a.d*e.dm,c:e.T.col})
   }
 },
 crescent(e,a){
   haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,z:e.z,r:0,R:24,sp:8.6,dl:.8,d:a.d*e.dm*.82,c:e.T.col})
 },
 knell(e,a){
   snd('slam',e);
   for(const dl of e.ph2?[.55,1.8]:[.55])
     haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,z:e.z,r:0,R:19,sp:8,dl,d:a.d*e.dm*.8,c:e.T.col})
 },
 prisms(e,a){
   snd('cast',e);
   const p=tgOf(e),n=e.ph2?8:4;
   // Una corona di schegge si chiude sul punto segnato.
   for(let i=0;i<=n;i++){
     const t=i*TAU/n+e.yaw,r=i==n?0:3.35;
     haz({aff:enemyAffinity[e.type],k:'pillar',x:p.x+r*sin(t),y:p.y,z:p.z+r*cos(t),R:1.28,dl:r?.85:1.55,d:a.d*e.dm,c:e.T.col})
   }
 },
 // Una coppia di onde che si espandono dal punto segnato ai piedi del bersaglio.
 tide(e,a){
   const p=tgOf(e);snd('splash',e);
   for(const dl of[.85,1.9])haz({aff:enemyAffinity[e.type],k:'ring',x:p.x,z:p.z,sp:7.5,R:16,r:0,dl,d:e.dm*a.d,c:e.T.col})
 },
 // Frattura in avanti. In seconda fase si aprono anche due rami laterali.
 fissure(e,a){
   snd('slam',e);
   for(const offset of e.ph2?[-.55,0,.55]:[0]){
     const t=e.yaw+offset;
     for(let j=1;j<=9;j++){
       const x=e.x+sin(t)*j*2.7,z=e.z+cos(t)*j*2.7;
       haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.5,dl:.35+j*.115,d:e.dm*a.d*(e.bid?.75:1),c:e.T.col})
     }
   }
 },
 arrow(e,a){const X=e.x+sin(e.yaw)*.6,Z=e.z+cos(e.yaw)*.6,Y=e.y+1.45,p=tgOf(e),d=hyp(p.x-X,p.z-Z),t=d/27,tx=p.x+(p.lvx||0)*t*.6,tz=p.z+(p.lvz||0)*t*.6;shot('arrow',X,Y,Z,Math.atan2(tx-X,tz-Z),Math.atan2(p.y+1.1-Y+.5*5*t*t,d),27,e.dm*a.d,0,.2,{g:5,src:e});snd('bow',e)},
 bolt(e,a){const s=rnd(-.5,.5);shot(e.T.bk||'bolt',e.x+sin(e.yaw+s)*.9,e.y+2.1,e.z+cos(e.yaw+s)*.9,e.yaw+s,.25,11,e.dm*a.d,0,.3,{hom:1.5,life:3.4,src:e});snd('cast',e)},
 pillar(e,a){const p=tgOf(e);for(let i=0;i<3;i++)haz({aff:enemyAffinity[e.type],k:'pillar',x:p.x+(p.lvx||0)*i*.35,z:p.z+(p.lvz||0)*i*.35,y:p.y,R:1.5,dl:.75+i*.3,d:e.dm*a.d,c:e.T.col||[.4,.6,1]})},
 shock(e,a){const s=e.T.scale,f=e.clip&&e.clip.leap?.5:1.6,X=e.x+sin(e.yaw)*f*s,Z=e.z+cos(e.yaw)*f*s;snd('slam',e);shake(clamp(.75-hyp(PL.x-X,PL.z-Z)*.025,0,.7));const c=e.type=='king'?[1,.4,.1]:[.5,.42,.32,.5];groundRing(X,Z,.8,26,c,5);haz({aff:enemyAffinity[e.type],k:'ring',x:X,z:Z,sp:9.5,R:e.bid?11:6,d:e.dm*a.d*.55,c});
  if(e.type=='king'&&e.ph2)for(let i=0;i<5;i++){const t=e.yaw+(i-2)*.5;for(let j=1;j<4;j++){const x=X+sin(t)*j*2.8,z=Z+cos(t)*j*2.8;haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.3,dl:.25+j*.22,d:e.dm*72,c:[1,.4,.1]})}}},
 // Fenra: ventaglio di gelo e richiamo del branco
 frost(e,a){snd('roar',e);for(let i=0;i<5;i++){const t=e.yaw+(i-2)*.42;for(let j=1;j<5;j++){const x=e.x+sin(t)*(1.5+j*3),z=e.z+cos(t)*(1.5+j*3);haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.35,dl:.35+j*.2,d:e.dm*(a.d||62),c:[.5,.85,1]})}}},
 pack(e){snd('roar',e);shake(.4);if(NET.sup)return;const n=EN.filter(q=>q.add&&q.state!='dead').length;for(let i=n;i<2;i++){const t=e.yaw+(i?1.6:-1.6),q=spawnE('wolf',e.x+sin(t)*5,e.z+cos(t)*5);q.id=300+(EV.n=(EV.n+1)%600);q.add=1;q.seen=1;q.cd=1;EN.push(q);burst(q.x,q.y+.7,q.z,24,4,.7,.3,[.5,.85,1],0)}},n:0,
 // Gorm: masso lanciato e crollo
 rock(e,a){const p=tgOf(e),X=e.x+sin(e.yaw)*2,Z=e.z+cos(e.yaw)*2,Y=e.y+6.5,d=hyp(p.x-X,p.z-Z),v=21,t=d/v,tx=p.x+(p.lvx||0)*t*.5,tz=p.z+(p.lvz||0)*t*.5,D=hyp(tx-X,tz-Z),k=D/v;shot('rock',X,Y,Z,Math.atan2(tx-X,tz-Z),Math.atan2(p.y-Y+7*k*k,D),hyp(v,(p.y-Y+7*k*k)/max(k,.2)),e.dm*a.d,0,1.1,{g:14,src:e,life:5});snd('swingH',e)},
 rubble(e,a){const p=tgOf(e);snd('slam',e);shake(.5);for(let i=0;i<12;i++){const t=rnd(TAU),r=i<4?rnd(0,2.5):rnd(3,13),x=p.x+cos(t)*r+(p.lvx||0)*i*.12,z=p.z+sin(t)*r+(p.lvz||0)*i*.12;haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.8,dl:.7+i*.16,d:e.dm*a.d,c:[.85,.6,.35]})}},
 // Morwen: onde concentriche, comete, teletrasporto
 nova(e,a){snd('boom',e);for(let i=0;i<3;i++)haz({aff:enemyAffinity[e.type],k:'ring',x:e.x,z:e.z,sp:8.5,R:16,dl:i*.75,d:e.dm*a.d*.75,c:[.75,.38,1]})},
 comets(e,a){for(let i=0;i<10;i++){const t=i/10*TAU;shot('hex',e.x+cos(t)*3,e.y+4.5+(i%2),e.z+sin(t)*3,e.yaw,0,17,e.dm*a.d,0,.38,{dl:.5+i*.2,src:e,life:5})}snd('cast',e)},
 blink(e){burst(e.x,e.y+1.2,e.z,30,4,.7,.35,[.75,.38,1],0);snd('mount',e);if(NET.sup)return;const A=ARENAS[BOSS[e.bid].a],p=tgOf(e);for(let i=0;i<14;i++){const t=rnd(TAU),r=rnd(2,A.r-3),x=A.x+cos(t)*r,z=A.z+sin(t)*r;if(hyp(x-p.x,z-p.z)>8.5){e.x=x;e.z=z;break}}e.y=hAt(e.x,e.z);e.yaw=Math.atan2(p.x-e.x,p.z-e.z);e.kx=e.kz=0;burst(e.x,e.y+1.2,e.z,30,4,.7,.35,[.75,.38,1],0)},
 roar(e){snd('roar',e);shake(.6);groundRing(e.x,e.z,2,40,[.5,.55,.3,.4],9);if(hyp(PL.x-e.x,PL.z-e.z)<7)hurtP(40*e.dm,e,{kb:1,nb:1})},
 pools(e){const p=tgOf(e);for(let i=0;i<6;i++){const a=rnd(TAU),r=rnd(3,15),x=i?e.x+cos(a)*r:p.x,z=i?e.z+sin(a)*r:p.z;haz({aff:enemyAffinity[e.type],k:'pool',x,z,y:hAt(x,z),R:2.5,life:11,d:30})}},
 wave(e,a){shot('wave',e.x+sin(e.yaw)*1.2,e.y+1,e.z+cos(e.yaw)*1.2,e.yaw,0,15,e.dm*(a?a.d:62),0,1.25,{src:e,life:2});snd('cast',e)},
 moons(e){for(let i=0;i<3;i++){const t=e.yaw+(i-1)*1.1+rnd(-.2,.2);shot('moon',e.x+cos(t)*1.8,e.y+2.6+rnd(.8),e.z-sin(t)*1.8,e.yaw,0,17,e.dm*60,0,.35,{dl:.7+i*.28,src:e,life:3.5,hom:.35})}snd('cast',e)},
 pillars(e,a){const p=tgOf(e);for(let i=0;i<(e.ph2?7:4);i++){const x=p.x+(p.lvx||0)*i*.3+rnd(-1,1)*i*.3,z=p.z+(p.lvz||0)*i*.3+rnd(-1,1)*i*.3;haz({aff:enemyAffinity[e.type],k:'pillar',x,z,y:hAt(x,z),R:1.9,dl:.8+i*.32,d:e.dm*a.d,c:[1,.4,.1]})}snd('fire',e)},
 rain(e,a){for(let i=0;i<9;i++){const t=i/9*TAU;shot('ember',e.x+cos(t)*2.4,e.y+4.2,e.z+sin(t)*2.4,e.yaw,0,18,e.dm*a.d,0,.4,{dl:.5+i*.17,src:e,life:4.5})}snd('fire',e)}};
