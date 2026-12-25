/* ===== CORPI E ANIMAZIONI ===== */
/* umano: 0 bacino 1 busto 2 testa 3 braccioDx 4 avambraccioDx 5 braccioSx 6 avambraccioSx 7 cosciaDx 8 stincoDx 9 cosciaSx 10 stincoSx 11 arma 12 scudo 13-14 mantello 15-16 piedi 17 orlo */
function human(o){const m=new MB(2600,true);m.jit=.07;const B=b=>(m.b=b,m),{cloth,armor,metal,skin}=o,w=o.w||1;
  B(0);m.box(0,-.01,0,.32*w,.2,.22,cloth,1.02);m.box(0,-.2,0,.40*w,.26,.3,o.skirt||cloth,.8);m.box(0,.06,0,.34*w,.07,.24,0x4a3524);
  B(1);m.box(0,.16,0,.3*w,.24,.2,cloth,1.2,1.15);m.box(0,.4,.005,.42*w,.28,.27,armor,.92,.82);if(o.plate){m.box(0,.36,.12,.3*w,.3,.08,metal,.8,.6);m.box(0,.12,0,.32*w,.1,.23,metal)}m.cyl(0,.5,0,.075,.065,.12,6,skin);
  B(2);if(o.helm!='full'){m.box(0,.13,.01,.17,.23,.2,skin,.92);m.box(0,.12,.115,.035,.06,.03,skin)}
  if(o.helm=='hood'){m.box(0,.12,-.015,.25,.2,.26,o.hood,.94);m.box(0,.26,-.03,.235,.08,.24,o.hood,.5,.6);m.box(0,.0,-.02,.36,.1,.28,o.hood,.72)}
  else if(o.helm=='full'){m.cyl(0,.0,0,.135,.14,.2,7,o.headMetal||metal);m.cyl(0,.2,0,.14,.04,.12,7,o.headMetal||metal);m.em=o.eye?1:0;m.box(0,.14,.135,.17,.028,.02,o.eye||0x0c0a0a);m.em=0;m.box(0,.08,.14,.025,.16,.03,o.headMetal||metal);if(o.plume){m.box(0,.36,-.08,.05,.2,.3,o.plume,.8)}}
  else if(o.helm=='cap'){m.cyl(0,.17,0,.14,.06,.12,7,o.headMetal||metal);m.cyl(0,.16,0,.17,.14,.03,7,o.headMetal||metal)}
  else if(o.helm=='crown'){m.cyl(0,.2,0,.125,.14,.06,8,0xc99b3f);for(let i=0;i<6;i++){const a=i/6*TAU;m.limb([cos(a)*.13,.25,sin(a)*.13],[cos(a)*.17,.42,sin(a)*.17],.025,0,4,0xc99b3f)}m.box(0,.02,.09,.15,.2,.07,0x8d8579,.5);m.box(0,.13,-.1,.2,.34,.08,0x8d8579)}
  else if(o.helm=='hair'){m.box(0,.2,-.03,.21,.16,.22,o.hair,.8);m.box(0,.02,-.11,.2,.4,.07,o.hair,1,.8)}
  else if(o.helm=='horn'){m.cyl(0,.1,0,.14,.1,.18,7,o.headMetal||metal);for(const s of[-1,1]){m.limb([s*.12,.2,0],[s*.3,.28,0],.045,.035,5,0xb9a98a);m.limb([s*.3,.28,0],[s*.34,.48,.04],.035,0,5,0xb9a98a)}}
  if(o.admiral){
    m.cyl(0,.29,0,.37,.31,.06,8,0x302336);
    for(const k of [-1,1]){
      m.limb([0,.31,.15],[k*.44,.45,0],.145,.04,5,0x422239);
      m.limb([0,.45,.16],[k*.44,.49,0],.018,.012,4,0xe9aa58);
      m.limb([k*.17,.25,-.02],[k*.27,.66,-.3],.09,.025,5,0xbe342d)
    }
    m.em=.7;m.blob(0,.38,.28,.056,0xff9a5c,1.35);m.em=0
  }
  if(o.aurora){
    for(let i=-4;i<=4;i++){
      const a=i*.39;
      m.em=.58;m.limb([sin(a)*.37,.16+cos(a)*.37,-.16],
        [sin(a)*.64,.16+cos(a)*(i%2?.54:.73),-.21],.071,0,5,i%2?0x97afff:0x70ffde)
    }
    m.em=0
  }
  if(o.eclipse){
    // Due falci d'argento incorniciano il volto.
    for(const s of [-1,1])for(let i=0;i<9;i++){
      const point=j=>[s*(.12+.32*sin(j*PI/10)),.045+j*.072,-.075];
      m.em=i>5?.95:.48;
      m.limb(point(i),point(i+1),.061-i*.005,.056-i*.005,6,0xb4cdff)
    }
    m.em=1;m.blob(0,.48,-.04,.086,0xd990ff);m.em=0
  }
  if(o.halo){
    for(let i=0;i<16;i++){
      const a=i/16*TAU,b=a+TAU/16;
      m.limb([cos(a)*.38,.16+sin(a)*.38,-.16],[cos(b)*.38,.16+sin(b)*.38,-.16],.018,.018,5,metal);
      m.em=1;m.blob(cos(a)*.38,.16+sin(a)*.38,-.16,.031,o.halo);m.em=0
    }
  }
  if(o.slag){
    B(1);
    for(const s of[-1,1])for(let i=0;i<3;i++){
      m.limb([s*.31,.47,-i*.06],[s*(.42+.08*i),.71+i*.07,-.12*i],.11,.015,5,0x211c28);
      m.em=1;m.limb([s*.31,.47,.02-i*.06],[s*(.42+.08*i),.71+i*.07,.02-.12*i],.024,.008,4,o.eye);m.em=0
    }
    B(2)
  }
  if(o.eye&&o.helm!='full'){m.em=1;for(const s of[-1,1])m.box(s*.042,.15,.115,.03,.018,.015,o.eye);m.em=0}
  for(const[u,f,s]of[[3,4,-1],[5,6,1]]){B(u);m.limb([0,.02,0],[0,-.29,0],.066*w,.052*w,6,cloth);if(o.pad)m.blob(s*.02,.03,0,o.pad*w,o.plate?metal:armor,.75,.06);B(f);m.limb([0,.01,0],[0,-.25,0],.054*w,.042*w,6,o.plate?metal:armor);m.box(0,-.31,0,.07,.1,.085,o.plate?metal:skin)}
  const leg=o.legStyle||o;
  for(const[u,f]of[[7,8],[9,10]]){B(u);m.limb([0,.03,0],[0,-.43,0],.092*w,.066*w,6,leg.cloth);if(leg.plate)m.box(0,-.2,.05,.13*w,.3,.08,leg.metal,.8);B(f);m.limb([0,.02,0],[0,-.4,0],.066*w,.05*w,6,leg.boot||armor);if(leg.plate)m.box(0,-.02,.05,.1,.12,.06,leg.metal);B(u==7?15:16);bootModel(m,leg.boot||armor,leg.metal,w)}
  B(11);weapon(m,o.wp||'sword',o);
  if(o.halo){
    const l=WP.spear.len;m.em=.85;
    for(const s of[-1,1]){
      m.limb([0,0,l-.38],[s*.14,0,l-.28],.036,.025,5,o.halo);
      m.limb([s*.14,0,l-.28],[s*.15,0,l-.04],.025,0,5,o.halo)
    }m.em=0
  }
  if(o.slag){m.em=1;m.box(0,0,WP.maul.len-.05,.32,.08,.32,o.eye);m.em=0}
  B(12);if(o.shield){const c=o.shield;m.box(0,0,.05,.44,.5,.05,c,1);m.C=null;m.limb([0,-.25,.05],[0,-.48,.05],.24,.02,4,c);m.blob(0,.02,.08,.1,metal,1,.02);m.box(0,.0,.082,.05,.6,.02,metal);m.box(0,.12,.082,.42,.045,.02,metal)}
  else if(o.wp=='bow'){const p=[[0,-.62,-.12],[0,-.36,.06],[0,0,.12],[0,.36,.06],[0,.62,-.12]];for(let i=0;i<4;i++)m.limb(p[i],p[i+1],.022,.022,4,0x5a4026);m.limb(p[0],p[4],.005,.005,3,0xcfc5ae)}
  if(o.off=='dual')dagger(m);if(o.wp=='bow'&&o.quiver){B(1);m.limb([.13,.12,-.17],[-.09,.56,-.2],.06,.07,6,0x5a3d28);for(let i=0;i<4;i++)m.limb([-.09+i*.025,.54,-.2],[-.12+i*.03,.7,-.21],.008,.02,3,0xd8d0bb);B(12)}
  if(o.off=='dagger'){m.box(0,0,.28,.025,.05,.5,0xb9c6e4,.6,1)}
  if(o.oath)oathRegalia(m,o.oath);
  outfit(m,o,w);
  if(o.cape)capeModel(m,o,w);
  if(o.sigil){
    // Ricamo solidale al pannello delle spalle.
    B(13);m.em=.29;
    for(const s of[-1,1]){
      const gold=o.sigil;
      m.limb([0,-.045,-.025],[s*.105,-.2,-.025],.013,.009,4,gold);
      m.limb([s*.105,-.2,-.025],[0,-.35,-.025],.009,.013,4,gold);
      m.limb([s*.11,-.095,-.025],[s*.16,-.16,-.025],.011,.004,4,gold)
    }
    m.em=.86;m.blob(0,-.195,-.027,.031,0xff9637,1.9,.04);
    m.em=0
  }
  if(o.detail)o.detail(m,o);
  const mesh=m.done();mesh.cape=!!o.cape;return mesh}
function weapon(m,k,o){if(k=='none')return;const L=WP[k].len;m.em=0;
  if(k=='sword'||k=='kat'||k=='gs'||k=='king'){const w=k=='gs'?.15:k=='king'?.17:k=='kat'?.045:.065,c=k=='kat'?0xc3d0ea:o.rust||0xb6b3aa;m.limb([0,0,-.14-(L>1.2?.16:0)],[0,0,.08],.02,.022,5,0x3d2a1c);m.box(0,0,.1,k=='kat'?.08:.24+(L>1.2?.12:0),.05,.05,0x8a6f3c);
    m.C=[0,0,L/2];const a=.12,e=L-.16,q=.014,v=rgb(c);for(const s of[-1,1]){m.quad([-w/2,0,a],[0,s*q,a],[0,s*q,e],[-w/2*.8,0,e],v);m.quad([0,s*q,a],[w/2,0,a],[w/2*.8,0,e],[0,s*q,e],v);m.tri([-w/2*.8,0,e],[0,s*q,e],[0,0,L],v);m.tri([0,s*q,e],[w/2*.8,0,e],[0,0,L],v)}m.C=null;
    if(k=='king'){m.em=1;m.box(0,0,L*.5,.05,.04,L*.72,0xff6a1c,1,1);m.em=0}if(k=='kat'){m.em=.6;m.box(-w*.5,0,L*.5,.012,.012,L*.8,0x9fc0ff);m.em=0}}
  else if(k=='anchor'){
    m.limb([0,0,-.55],[0,0,L],.045,.082,7,0x39343a);
    m.box(0,0,.56,.63,.1,.105,0xc89046);
    for(const s of [-1,1]){
      m.limb([0,0,L],[s*.46,0,L-.18],.115,.086,6,0x37323c);
      m.limb([s*.46,0,L-.18],[s*.51,0,L-.54],.092,.045,5,0x4f4a54);
      m.em=.65;m.limb([s*.51,0,L-.42],[s*.48,0,L-.72],.16,.01,4,0xff8e64);m.em=0
    }
    for(let i=0;i<6;i++)m.box(0,0,.65+.12*i,.155,.155,.035,0xaf8142)
  }
  else if(k=='halb'){m.limb([0,0,-.8],[0,0,L-.35],.025,.025,5,0x4a3522);m.limb([0,0,L-.35],[0,0,L],.05,0,4,0xb6b3aa);m.C=[0,0,L-.5];m.box(-.16,0,L-.5,.28,.03,.34,0xb6b3aa,1,1);m.box(.1,0,L-.5,.16,.03,.1,0xb6b3aa,1,1)}
  else if(k=='club'){m.limb([0,0,-.15],[0,0,L],.05,.15,6,0x55402c);m.blob(0,0,L,.2,0x4a3726,1,.2)}
  else if(k=='staff'||k=='hex'){m.limb([0,0,-.7],[0,0,.75],.022,.028,5,0x4a3a2c);m.em=1;m.blob(0,0,.88,.085,k=='hex'?0xc27aff:o.orb||0x7fb0ff,1,.1);m.em=0}
  else if(k=='spear'){m.limb([0,0,-.85],[0,0,L-.36],.02,.022,6,0x5b4228);m.limb([0,0,L-.4],[0,0,L-.34],.05,.045,6,0x8a6f3c);m.C=[0,0,L-.2];const v=rgb(0xc2c4c0),a=L-.36,b=L-.24;for(const s of[-1,1]){m.tri([-.055,0,b],[0,s*.018,b],[0,0,L],v);m.tri([0,s*.018,b],[.055,0,b],[0,0,L],v);m.tri([-.055,0,b],[0,s*.018,b],[0,0,a],v);m.tri([0,s*.018,b],[.055,0,b],[0,0,a],v)}m.C=null;m.box(0,-.11,L-.5,.015,.2,.1,0x8a2c22,1,1)}
  else if(k=='dual')dagger(m);
  else if(k=='maul'){m.limb([0,0,-.3],[0,0,L-.1],.03,.036,6,0x4a3522);m.box(0,0,L-.05,.3,.5,.3,0x6f6a66,1,1);for(const s of[-1,1])m.box(0,s*.2,L-.05,.34,.07,.34,0x8a6f3c,1,1);m.limb([0,0,L+.1],[0,0,L+.22],.06,0,5,0x8a6f3c)}
  else if(k=='bow'){m.em=0}}
function dagger(m){m.limb([0,0,-.09],[0,0,.05],.017,.019,5,0x2c1c18);m.box(0,0,.065,.13,.035,.035,0x8a6f3c);m.C=[0,0,.3];const v=rgb(0xb9b4b0);for(const s of[-1,1]){m.quad([-.032,0,.08],[0,s*.012,.08],[0,s*.012,.46],[-.026,0,.46],v);m.quad([0,s*.012,.08],[.032,0,.08],[.026,0,.46],[0,s*.012,.46],v);m.tri([-.026,0,.46],[0,s*.012,.46],[0,0,.6],v);m.tri([0,s*.012,.46],[.026,0,.46],[0,0,.6],v)}m.C=null;m.em=.8;m.box(0,0,.27,.012,.028,.34,0xc8281e,1,1);m.em=0}
const WP={anchor:{len:1.75},sword:{len:1.0},kat:{len:1.22},gs:{len:1.65},king:{len:1.75},halb:{len:1.7},club:{len:1.0},staff:{len:.9},bow:{len:.3},spear:{len:2.05},dual:{len:.6},maul:{len:1.2},hex:{len:.9}};

/* quadrupede: 0 corpo 1 collo 2 testa 3/4 antDx 5/6 antSx 7/8 postDx 9/10 postSx 11 coda 12 mandibola */
function quad(o){const m=new MB(2200,true);m.jit=.08;const B=b=>(m.b=b,m),c=o.c,d=o.d,k=o.k||1;
  B(0);m.limb([0,.02,.52],[0,0,0],.17*k,.2*k,7,c);m.limb([0,0,0],[0,.02,-.5],.2*k,.145*k,7,c);m.blob(0,.06,.36,.235*k,c,.95,.08);m.blob(0,.02,-.42,.185*k,c,1,.08);
  if(o.moss){for(let i=0;i<9;i++)m.blob((i%3-1)*.14,.2+.03*(i%2),.5-i*.12,.12,i%2?0x55683a:0x687a3f,.6,.3);for(let i=0;i<6;i++)m.limb([0,.2,.5-i*.19],[(i%2-.5)*.12,.5-.03*i,.42-i*.21],.05,0,4,0xa79b7e)}
  B(1);m.limb([0,-.04,-.1],[0,.2,.26],.15*k,.09*k,6,c);if(o.mane)m.blob(0,.06,.02,.2,d,.95,.2);
  B(2);if(o.elk){m.box(0,.02,.06,.13,.16,.2,c,.85);m.box(0,-.02,.24,.085,.1,.22,c,1,.8);for(const s of[-1,1]){m.limb([s*.07,.08,0],[s*.16,.13,-.06],.03,0,4,c);m.em=.75;const p=[[s*.04,.1,0],[s*.16,.3,-.08],[s*.3,.46,-.02],[s*.3,.7,.04]];for(let i=0;i<3;i++)m.limb(p[i],p[i+1],.02,.014,4,0xb9d8ff);m.limb(p[1],[s*.1,.5,.06],.014,0,4,0xb9d8ff);m.limb(p[2],[s*.46,.6,0],.014,0,4,0xb9d8ff);m.limb(p[2],[s*.2,.64,.1],.012,0,4,0xb9d8ff);m.em=0}}
  else{m.box(0,.03,.05,.2*k,.18,.22,c,.8);m.box(0,.0,.24,.11*k,.09,.24,c,1,.7);m.box(0,.04,.35,.05,.035,.04,0x191414);for(const s of[-1,1]){m.limb([s*.07,.1,0],[s*.1,.24,-.03],.035,0,4,d);m.limb([s*.035,-.04,.33],[s*.035,-.11,.34],.012,0,3,0xe6dfc8)}
    if(o.horn)for(const s of[-1,1]){m.limb([s*.1,.1,.02],[s*.3,.2,.06],.05,.04,5,0xa79b7e);m.limb([s*.3,.2,.06],[s*.36,.24,.34],.04,0,5,0xa79b7e)}}
  m.em=1;for(const s of[-1,1])m.box(s*.075*(o.elk?.9:k),.065,.13,.02,.025,.04,o.eye);m.em=0;
  B(12);m.box(0,-.02,.13,.085*k,.035,.24,d,1,1);
  for(const[a,b,s,bk]of[[3,4,-1,0],[5,6,1,0],[7,8,-1,1],[9,10,1,1]]){B(a);m.limb([0,.06,0],[0,-.36,0],.085*k*(bk?1.15:1),.048*k,6,c);B(b);m.limb([0,.02,0],[0,-.32,0],.046*k,.034*k,5,d);m.box(0,-.345,.03,.075*k,.06,.13*k,d);if(o.horn)for(const q of[-1,0,1])m.limb([q*.035,-.35,.08],[q*.045,-.37,.18],.016,0,3,0xd9cfb4)}
  beastDetails(m,o,k);
  B(11);if(o.elk)m.limb([0,0,0],[0,-.14,-.08],.04,.02,5,c);else{m.limb([0,0,0],[0,-.1,-.25],.05*k,.075*k,5,d);m.limb([0,-.1,-.25],[0,-.2,-.5],.075*k,.01,5,d)}
  if(o.detail)o.detail(m,o);
  return m.done()}

/* ---------- mesh ---------- */
const PLR={sigil:0xdfb467,cloth:0x3b3a44,armor:0x5f4a38,metal:0x8f8d92,skin:0xc79a78,helm:'hood',hood:0x343846,skirt:0x343846,plate:0,pad:.1,cape:0x34405c,shield:0x5b4330,boot:0x3a2c21};
const MATE=[[0x46352f,0x6b5237,0x7a2d22,0x8c3324],[0x33402f,0x5d5a3a,0x2f5a34,0x3a7040],[0x3a3344,0x564a66,0x553a78,0x6a4a94],[0x47402e,0x6b5a34,0x8a6a22,0xa88230]].map(c=>({cloth:c[0],armor:c[1],metal:0xb39a5c,hood:c[2],skirt:c[2],cape:c[3],shield:0x6b4a2c}));
const MESH={
 ...Object.fromEntries(['sword','gs','kat','spear','dual','maul','halb','king','bow','hex'].flatMap(w=>[['p_',{}],...MATE.map((c,i)=>['rgvo'[i]+'_',c])].map(([p,c])=>[p+w,human({...PLR,...c,wp:w,...(['sword','kat','spear'].includes(w)?{}:{shield:0}),...(w=='dual'?{off:'dual'}:{}),quiver:1})]))),
 ...Object.fromEntries([['',{}],...MATE.map((c,i)=>['rgvo'[i]+'_',c])].map(([p,c])=>[p+'swimmer',human({...PLR,...c,wp:'none',shield:0})])),
 drowned:human({cloth:0x1e3843,armor:0x376869,metal:0x759999,skin:0x659393,helm:'full',wp:'spear',skirt:0x184748,eye:0x61ffdc,pad:.14}),
 cinder:human({cloth:0x401623,armor:0x743335,metal:0xcb7333,skin:0x422329,helm:'hood',hood:0x75291b,wp:'staff',orb:0xff6828,eye:0xffb345,cape:0x411927}),
 shade:human({cloth:0x15152e,armor:0x282442,metal:0x8077af,skin:0x1c1730,helm:'hood',hood:0x393259,skirt:0x392952,cape:0x29233e,wp:'staff',orb:0x9b78ff,eye:0xc9aeff}),
 duskHound:quad({c:0x272b4d,d:0x55628a,eye:0x94f8ff,horn:1,mane:1}),
 nivara:human({cloth:0x1d1b3e,armor:0x3c326b,metal:0xaba8d8,skin:0x5e5389,helm:'full',plate:1,wp:'spear',cape:0x4c2982,skirt:0x312554,eye:0xd9caff,eclipse:1,pad:.16}),
 oswin:human({cloth:0x471925,armor:0x463c43,metal:0xc19857,skin:0x726856,helm:'full',plate:1,wp:'halb',cape:0x922638,eye:0xffbc57,halo:0xffad48,skirt:0x712536,pad:.16}),
 iriel:human({cloth:0x223e60,armor:0x407786,metal:0xaad7da,skin:0x97e2e8,helm:'horn',plate:1,wp:'kat',off:'dagger',cape:0x196981,eye:0xa0fffd,plume:0x68eeee,pad:.12}),
 salmar:human({cloth:0x591e28,armor:0x253040,metal:0xb78d57,skin:0x694e4d,helm:'full',admiral:1,w:1.27,plate:1,wp:'anchor',eye:0xff7c4c,skirt:0x702433,cape:0x8c2524,pad:.17,sigil:0xffad6c}),
 salter:human({cloth:0xb66947,armor:0x704132,metal:0xd19c69,skin:0x844535,helm:'hood',hood:0xe6b188,wp:'spear',eye:0xff9556,skirt:0x742f2a}),
 seer:human({cloth:0x34406a,armor:0x486486,metal:0x7ca9b9,skin:0x27516e,helm:'hood',hood:0xb7d2ef,wp:'staff',orb:0x63ffe1,skirt:0x40527b,eye:0x90ffd8}),
 eidra:human({cloth:0x163154,armor:0x386588,metal:0xbddeff,skin:0x769fc8,helm:'hair',hair:0xf5edff,aurora:1,halo:0x73ffe6,plate:1,wp:'staff',orb:0x5ffadb,eye:0xaffffd,skirt:0x3e57a0,cape:0x16465b,pad:.11,sigil:0x76ffeb}),
 neride:human({cloth:0x12475a,armor:0x1e7579,metal:0xd9b266,skin:0x8bc4ce,helm:'full',plate:1,wp:'spear',cape:0x1b8494,eye:0x71fff4,halo:0x53ffed,plume:0x60bfb9,pad:.14}),
 vark:human({cloth:0x301f2a,armor:0x443746,metal:0x88503d,skin:0x664234,helm:'horn',w:1.3,plate:1,wp:'maul',eye:0xff6221,slag:1,skirt:0x8b331e,pad:.17}),
 hollow:human({cloth:0x5d5043,armor:0x6b5a48,metal:0x6d6357,skin:0x8b7a66,helm:'cap',wp:'sword',rust:0x85705c,eye:0xffa040}),
 archer:human({cloth:0x54503f,armor:0x5e5442,metal:0x6d6357,skin:0x8b7a66,helm:'hood',hood:0x4d4a38,wp:'bow',eye:0xffa040}),
 guard:human({cloth:0x4d2f2b,armor:0x57504c,metal:0x7d7876,skin:0x8b7a66,helm:'full',plate:1,pad:.12,wp:'sword',shield:0x6b2c26,skirt:0x6b2c26}),
 knight:human({cloth:0x2d2a2e,armor:0x4d4a50,metal:0x696670,skin:0x8b7a66,helm:'full',plate:1,pad:.15,wp:'gs',cape:0x6b1f1b,w:1.12,eye:0xff5a20,plume:0x8a2620}),
 mage:human({cloth:0x343c5a,armor:0x3d4668,metal:0x8f8d92,skin:0x9aa0a8,helm:'hood',hood:0x2b3252,skirt:0x343c5a,wp:'staff',cape:0x2b3252,eye:0x8fc0ff}),
 giant:human({cloth:0x6a5844,armor:0x83705a,metal:0x6d6357,skin:0x8d7a64,helm:'horn',w:1.35,pad:.14,wp:'club',eye:0xffa040}),
 veglia:human({cloth:0x33302a,armor:0x5c5238,metal:0x9a8446,skin:0x8b7a66,helm:'full',plate:1,pad:.16,wp:'halb',cape:0x3d4a2c,w:1.08,eye:0xffd060,plume:0xc9a64a}),
 serin:human({cloth:0x2b3350,armor:0x56638c,metal:0xa9b6d6,skin:0xc9cede,helm:'hair',hair:0xd9deee,plate:1,pad:.1,wp:'kat',off:'dagger',cape:0x3c4c86,eye:0x9fc8ff,skirt:0x3c4c86}),
 king:human({cloth:0x2a2021,armor:0x40363a,metal:0x5b5055,skin:0x7d7068,helm:'crown',plate:1,pad:.17,wp:'king',cape:0x5c1916,w:1.12,eye:0xff6a1c,skirt:0x3a1d1b}),
 keeper:human({cloth:0x6b5c4d,armor:0x7d6c58,metal:0xc99b3f,skin:0xc79a78,helm:'hood',hood:0x8a7a62,skirt:0x6b5c4d,wp:'staff',orb:0xff9a3a,cape:0x8a7a62}),
 fenra:quad({c:0xc9d0da,d:0x98a4b6,eye:0x7fd8ff,mane:1,k:1.18}),
 gorm:human({cloth:0x5c5a55,armor:0x77736b,metal:0x8b857a,skin:0x8f897e,helm:'horn',w:1.45,pad:.17,plate:1,wp:'maul',eye:0xff8a30,skirt:0x4a4640}),
 morwen:human({cloth:0x35264a,armor:0x4b3568,metal:0xb39ad0,skin:0xb9b0c4,helm:'hood',hood:0x2b1e40,skirt:0x35264a,wp:'staff',orb:0xc27aff,cape:0x2b1e40,eye:0xd09aff,pad:.08}),
 rock:(()=>{const m=new MB(80,true);m.jit=.14;m.blob(0,0,0,1,0x7d766c,.9,.22);return m.done()})(),
 wolf:quad({c:0x57534f,d:0x3b3836,eye:0xffb040,mane:1}),
 beast:quad({c:0x4d4a35,d:0x34321f,eye:0xd8ff50,moss:1,horn:1,mane:1,k:1.3}),
 elk:quad({c:0x8fa6bd,d:0x6f86a0,eye:0xd8f0ff,elk:1}),
 arrow:(()=>{const m=new MB(80,true);m.limb([0,0,-.4],[0,0,.35],.014,.014,4,0x7a5f3d);m.limb([0,0,.35],[0,0,.48],.035,0,4,0xb6b3aa);m.box(0,0,-.35,.09,.01,.12,0xd8d0bb);m.box(0,0,-.35,.01,.09,.12,0xd8d0bb);return m.done()})(),
 wave:(()=>{const m=new MB(300,true);m.em=1;const c=rgb(0xa9c8ff),n=8;for(let i=0;i<n;i++){const f=i/n*2-1,g=(i+1)/n*2-1,p=(t,k)=>[t*1.5,0,(1-t*t)*(k?.9:.45)];for(const s of[0,1]){const q=[p(f,0),p(g,0),p(g,1),p(f,1)];s?m.quad(q[0],q[1],q[2],q[3],c):m.quad(q[3],q[2],q[1],q[0],c)}}return m.done()})()};

/* ---------- pose ---------- */
const HN=['hy','hz','hrx','hry','hrz','trx','try','trz','nrx','nry','ax','ay','az','ae','bx','by','bz','be','lx','lz','lk','mx','mz','mk','wx','wy','wz'];
const QN=['hy','hz','hrx','hry','hrz','nx','ny','hx','jaw','f','fk','g','gk','b','bk','d','dk','tl','tz','x1','x2','x3','x4','x5','x6','x7','x8'];
const ix=a=>Object.fromEntries(a.map((k,i)=>[k,i])),HI=ix(HN),QI=ix(QN),NP=27;
function P(o,base,I=HI){const a=new Float32Array(NP);if(base)a.set(base);for(const k in o){if(!(k in I))throw new Error('posa '+k);a[I[k]]=o[k]}return a}
const ST=P({hy:-.04,trx:.06,ax:-.2,az:-.16,ae:-.55,bx:-.3,bz:.16,be:-.85,lx:-.14,lz:-.06,lk:.18,mx:.12,mz:.06,mk:.2,wx:.95});
const STG=P({hy:-.05,trx:.08,ax:-.65,az:-.1,ae:-1.65,bx:-.15,bz:.14,be:-.4,lx:-.14,lz:-.08,lk:.2,mx:.12,mz:.08,mk:.2,wx:-.1});
const QST=P({},0,QI);
const two=o=>({...o,bx:o.ax+.05,by:(o.ay||0)-.6,be:(o.ae||0)-.35});
const pS=(k,b=ST)=>P(k,b),pG=(k)=>P(two(k),STG);
// clip: durata, chiavi, colpo [t0,t1,portata,semi-arco], cancel = da quando si puo concatenare
const clip=(dur,keys,hit,cancel,x={})=>({dur,keys,hit,cancel:cancel||dur,...x});
const stepR={lx:-.55,lk:.5,mx:.5,mk:.25,hy:-.1},stepL={mx:-.55,mk:.5,lx:.5,lk:.25,hy:-.1};
const CL={
 slash1:clip(.72,[[0,ST],[.19,pS({hry:-.35,try:-.75,ax:-1.45,ay:-1.15,ae:-.8,wx:.5,bx:-.6,by:.2})],[.31,pS({hry:.1,try:.1,ax:-1.45,ay:.0,ae:-.1,wx:1.4,...stepL})],[.4,pS({hry:.3,try:.75,ax:-1.2,ay:.9,ae:-.25,wx:1.5,...stepL})],[.52,pS({hry:.25,try:.6,ax:-1.0,ay:.9,ae:-.5,wx:1.4,...stepL})],[.72,ST]],[.21,.39,2.5,1.15],.42),
 slash2:clip(.7,[[0,pS({try:.5,ax:-1,ay:.8,ae:-.6,wx:1.3})],[.18,pS({hry:.3,try:.85,ax:-1.4,ay:1.15,ae:-1,wx:.9,...stepL})],[.3,pS({hry:0,try:0,ax:-1.45,ay:.1,ae:-.1,wx:1.4,...stepR})],[.39,pS({hry:-.3,try:-.8,ax:-1.25,ay:-.95,ae:-.15,wx:1.5,...stepR})],[.5,pS({try:-.6,ax:-1.1,ay:-.8,ae:-.5,wx:1.2,...stepR})],[.7,ST]],[.2,.38,2.5,1.15],.42),
 over:clip(.95,[[0,ST],[.3,pS({trx:-.28,try:-.25,ax:-2.85,ay:-.1,ae:-.6,wx:.5,bx:-1.2,be:-.6,...stepR})],[.42,pS({trx:.45,ax:-1.0,ae:-.08,wx:1.15,...stepL,hy:-.17})],[.62,pS({trx:.5,ax:-.75,ae:-.1,wx:1.05,...stepL,hy:-.18})],[.95,ST]],[.32,.45,2.7,.7],.6),
 thrust:clip(.85,[[0,ST],[.28,pS({hry:-.4,try:-.6,ax:-.35,ay:-.1,ae:-2.0,wx:2.35,bx:-1.1,be:-.4,...stepR,hy:-.16})],[.39,pS({hry:.1,try:.5,trx:.3,ax:-1.5,ay:-.4,ae:-.04,wx:1.56,bx:.4,...stepL,hy:-.2})],[.56,pS({hry:.1,try:.5,trx:.3,ax:-1.45,ay:-.4,ae:-.1,wx:1.56,bx:.4,...stepL,hy:-.2})],[.85,ST]],[.3,.46,3.2,.42],.6,{lg:9}),
 poke:clip(.64,[[0,ST],[.17,pS({hry:-.3,try:-.5,ax:-.4,ay:-.1,ae:-1.8,wx:2.15,...stepR})],[.27,pS({hry:.1,try:.4,trx:.22,ax:-1.5,ay:-.35,ae:-.04,wx:1.56,...stepL,hy:-.14})],[.38,pS({hry:.1,try:.4,trx:.22,ax:-1.45,ay:-.35,ae:-.1,wx:1.56,...stepL,hy:-.14})],[.64,ST]],[.18,.33,3,.4],.4),
 poke2:clip(.64,[[0,ST],[.17,pS({hry:-.25,try:-.35,ax:-.9,ay:-.3,ae:-1.9,wx:2.7,...stepL})],[.27,pS({hry:.15,try:.45,trx:.12,ax:-1.62,ay:-.2,ae:-.04,wx:1.62,...stepR,hy:-.1})],[.38,pS({hry:.15,try:.45,trx:.12,ax:-1.58,ay:-.2,ae:-.1,wx:1.62,...stepR,hy:-.1})],[.64,ST]],[.18,.33,3,.4],.4),
 lunge:clip(1.05,[[0,ST],[.36,pS({hry:-.5,try:-.75,ax:-.2,ay:-.1,ae:-2.1,wx:2.3,bx:-1.2,be:-.3,...stepR,hy:-.26})],[.48,pS({hry:.1,try:.6,trx:.42,ax:-1.55,ay:-.45,ae:-.02,wx:1.56,bx:.6,lx:.75,lk:.15,mx:-1,mk:.9,hy:-.3})],[.7,pS({hry:.1,try:.6,trx:.42,ax:-1.5,ay:-.45,ae:-.06,wx:1.56,bx:.6,lx:.75,lk:.15,mx:-1,mk:.9,hy:-.3})],[1.05,ST]],[.37,.6,3.2,.45],.74,{lg:13}),
 dagA:clip(.5,[[0,ST],[.12,pS({hry:-.2,try:-.6,ax:-1.35,ay:-.9,ae:-.9,wx:.8,bx:-.9,be:-1.2})],[.2,pS({hry:.1,try:.1,ax:-1.45,ay:.05,ae:-.15,wx:1.45,bx:-.5,...stepL})],[.27,pS({hry:.2,try:.6,ax:-1.2,ay:.85,ae:-.3,wx:1.5,bx:-.3,by:.5,...stepL})],[.5,ST]],[.13,.26,2.4,1.1],.28),
 dagB:clip(.5,[[0,pS({try:.4})],[.12,pS({hry:.2,try:.6,bx:-1.35,by:.9,be:-.9,ax:-.9,ae:-1.2})],[.2,pS({hry:-.1,try:-.1,bx:-1.45,by:-.05,be:-.15,ax:-.5,...stepR})],[.27,pS({hry:-.2,try:-.6,bx:-1.2,by:-.85,be:-.3,ax:-.3,ay:-.5,...stepR})],[.5,ST]],[.13,.26,2.4,1.1],.28,{lh:1}),
 dagX:clip(.78,[[0,ST],[.2,pS({trx:-.2,ax:-1.6,ay:-1.2,ae:-.5,wx:1.1,bx:-1.6,by:1.2,be:-.5,...stepR})],[.31,pS({trx:.35,ax:-1.35,ay:.1,ae:-.1,wx:1.45,bx:-1.35,by:-.1,be:-.1,...stepL,hy:-.16})],[.38,pS({trx:.4,ax:-1.05,ay:.8,ae:-.2,wx:1.45,bx:-1.05,by:-.8,be:-.2,...stepL,hy:-.18})],[.78,ST]],[.22,.37,2.6,1],.5,{lh:1}),
 pshoot:clip(.95,[[0,ST],[.2,pS({hry:-.9,try:-.2,nry:.9,bx:-1.5,by:.5,be:-.05,ax:-1.45,ay:.5,ae:-1.6})],[.44,pS({hry:-1.1,try:-.25,nry:1.1,bx:-1.52,by:1.15,be:-.02,ax:-1.5,ay:-.35,ae:-2.3})],[.5,pS({hry:-1.1,try:-.25,nry:1.1,bx:-1.52,by:1.15,be:-.02,ax:-1.5,ay:-.35,ae:-2.3})],[.56,pS({hry:-1.1,try:-.25,nry:1.1,bx:-1.52,by:1.15,be:-.02,ax:-1.5,ay:-.8,ae:-1.9})],[.95,ST]],[.5,.6,0,0],.64),
 gs1:clip(1.15,[[0,STG],[.4,pG({hry:-.4,try:-.85,ax:-1.35,ay:-.9,ae:-.6,wx:.6,...stepR})],[.58,pG({hry:.1,try:.2,ax:-1.4,ay:.3,ae:-.15,wx:1.45,...stepL})],[.7,pG({hry:.35,try:.95,ax:-1.15,ay:1,ae:-.2,wx:1.5,...stepL,hy:-.16})],[.85,pG({hry:.3,try:.8,ax:-1,ay:1,ae:-.4,wx:1.4,...stepL})],[1.15,STG]],[.44,.67,3.2,1.35],.78),
 gs2:clip(1.15,[[0,pG({try:.6,ax:-1,ay:.9,ae:-.5,wx:1.3})],[.36,pG({hry:.35,try:.95,ax:-1.45,ay:1.1,ae:-.6,wx:.8,...stepL})],[.54,pG({try:0,ax:-1.4,ay:.2,ae:-.15,wx:1.45,...stepR})],[.66,pG({hry:-.35,try:-.9,ax:-1.2,ay:-.7,ae:-.15,wx:1.5,...stepR,hy:-.16})],[.82,pG({try:-.7,ax:-1,ay:-.6,ae:-.4,wx:1.3,...stepR})],[1.15,STG]],[.4,.63,3.2,1.35],.76),
 slam:clip(1.45,[[0,STG],[.5,pG({trx:-.35,ax:-2.9,ae:-.45,wx:.4,...stepR,hy:-.02})],[.64,pG({trx:.6,ax:-1.0,ae:-.05,wx:1.1,...stepL,hy:-.24})],[.95,pG({trx:.62,ax:-.85,ae:-.05,wx:1.0,...stepL,hy:-.25})],[1.45,STG]],[.53,.68,3.4,.75],.98),
 spin:clip(1.1,[[0,ST],[.3,pS({hry:-.7,try:-.8,ax:-1.4,ay:-.9,ae:-.3,wx:1.4,hy:-.2,lx:-.5,lk:.8,mx:.4,mk:.6})],[.75,pS({hry:.2,try:.5,ax:-1.45,ay:-.3,ae:-.05,wx:1.5,hy:-.2,lx:-.5,lk:.8,mx:.4,mk:.6})],[1.1,ST]],[.33,.72,3,3.2],.85,{spin:[.3,.74]}),
 leap:clip(1.5,[[0,STG],[.35,pG({hy:-.4,trx:.4,ax:-.4,ae:-1,lx:-1,lk:1.7,mx:-.6,mk:1.4,wx:.4})],[.6,pG({trx:-.3,ax:-2.9,ae:-.4,wx:.4,lx:-.6,lk:1.1,mx:.4,mk:1})],[.85,pG({trx:-.2,ax:-2.9,ae:-.4,wx:.4,lx:-.7,lk:1,mx:.2,mk:.8})],[.95,pG({trx:.65,ax:-1,ae:-.05,wx:1.1,hy:-.35,lx:-1.1,lk:1.3,mx:.5,mk:.9})],[1.2,pG({trx:.65,ax:-.9,ae:-.05,wx:1,hy:-.35,lx:-1.1,lk:1.3,mx:.5,mk:.9})],[1.5,STG]],[.9,1.0,3.6,1.6],1.3,{leap:[.42,.92,3]}),
 shoot:clip(1.6,[[0,ST],[.4,pS({hry:-.9,try:-.2,nry:.9,bx:-1.5,by:.5,be:-.05,ax:-1.45,ay:.5,ae:-1.6})],[.95,pS({hry:-1.1,try:-.25,nry:1.1,bx:-1.52,by:1.15,be:-.02,ax:-1.5,ay:-.35,ae:-2.3})],[1.0,pS({hry:-1.1,try:-.25,nry:1.1,bx:-1.52,by:1.15,be:-.02,ax:-1.5,ay:-.8,ae:-1.9})],[1.6,ST]],0,1.2),
 cast:clip(1.0,[[0,ST],[.3,pS({trx:-.15,try:.5,bx:-2.5,be:-.7,ax:.3})],[.42,pS({trx:.2,try:-.3,bx:-1.5,be:-.05,ax:.4,...stepL})],[.65,pS({trx:.2,try:-.3,bx:-1.45,be:-.1,ax:.4,...stepL})],[1.0,ST]],0,.62),
 invoke:clip(1.5,[[0,ST],[.5,pS({trx:-.25,nrx:-.3,ax:-2.9,ae:-.2,wx:1.4,bx:-2.6,bz:.5,be:-.2})],[.85,pS({trx:.35,ax:-.9,ae:-.2,wx:1.3,bx:-1,bz:.5,be:-.1,hy:-.18,...stepL})],[1.1,pS({trx:.35,ax:-.9,ae:-.2,wx:1.3,bx:-1,bz:.5,be:-.1,hy:-.18,...stepL})],[1.5,ST]],0,1.4),
 stomp:clip(1.35,[[0,STG],[.45,pG({hy:.02,trx:-.2,ax:-.7,ae:-1.5,wx:0,lx:-1.35,lk:1.25,mx:.08,mk:.1})],[.58,pG({hy:-.14,trx:.3,ax:-.6,ae:-1.4,wx:0,lx:-.45,lk:.1,mx:.35,mk:.45})],[.9,pG({hy:-.14,trx:.3,ax:-.6,ae:-1.4,wx:0,lx:-.45,lk:.1,mx:.35,mk:.45})],[1.35,STG]],[.53,.66,2.3,3.2],1.05),
 hurl:clip(1.9,[[0,STG],[.5,pG({hy:-.42,trx:.85,ax:-.8,ae:-.2,wx:.9,lx:-1.2,lk:1.6,mx:-.4,mk:1.35})],[.95,pG({trx:-.35,ax:-2.9,ae:-.3,wx:.5,...stepR})],[1.12,pG({trx:.5,ax:-1.15,ae:-.1,wx:1,...stepL,hy:-.18})],[1.4,pG({trx:.5,ax:-1.05,ae:-.1,wx:1,...stepL,hy:-.18})],[1.9,STG]],0,1.6),
 zap:clip(.66,[[0,ST],[.16,pS({hry:-.3,try:-.4,ax:-.9,ay:-.4,ae:-1.5,wx:1.5,...stepR})],[.24,pS({hry:.1,try:.35,trx:.15,ax:-1.5,ay:-.2,ae:-.1,wx:.5,bx:.3,...stepL})],[.4,pS({hry:.1,try:.35,trx:.15,ax:-1.45,ay:-.2,ae:-.15,wx:.5,bx:.3,...stepL})],[.66,ST]],[.2,.3,0,0],.42),
 drink:clip(1.05,[[0,ST],[.28,pS({bx:-1.9,by:-.35,be:-1.7,nrx:-.3})],[.75,pS({bx:-2.0,by:-.35,be:-1.8,nrx:-.45})],[1.05,ST]],0,.85),
 hurt:clip(.42,[[0,pS({trx:-.35,try:.4,nrx:.3,ax:.3,az:-.5,bx:.3,bz:.5,lx:.2,mx:-.3,mk:.4})],[.14,pS({trx:-.3,try:.3,nrx:.3,ax:.2,az:-.5,bx:.2,bz:.5,lx:.2,mx:-.3,mk:.4})],[.42,ST]],0,.3),
 down:clip(1.35,[[0,pS({hrx:-.6,hy:-.2})],[.25,pS({hrx:-1.45,hy:-.78,ax:-.6,az:-1.1,bx:-.6,bz:1.1,lx:-.3,mx:-.5,mk:.7})],[.75,pS({hrx:-1.5,hy:-.8,ax:0,az:-1.1,bx:0,bz:1.1,lx:-.1,mx:-.3,mk:.6})],[1.05,pS({hy:-.5,trx:.6,lx:-1.5,lk:2,mx:-.5,mk:1.8,bx:-.6})],[1.35,ST]],0,1.2),
 stun:clip(2.4,[[0,pS({trx:-.4,nrx:.4})],[.3,pS({hy:-.46,trx:.55,nrx:.5,ax:.1,az:-.2,ae:-.2,bx:.1,be:-.2,lx:-1.45,lk:1.75,mx:.2,mk:1.5,wx:1.4})],[2.1,pS({hy:-.46,trx:.5,nrx:.45,ax:.1,az:-.2,ae:-.2,bx:.1,be:-.2,lx:-1.45,lk:1.75,mx:.2,mk:1.5,wx:1.4})],[2.4,ST]],0),
 die:clip(1.3,[[0,pS({trx:-.3,nrx:-.3})],[.4,pS({hy:-.46,trx:.2,nrx:.5,lx:-.1,lk:1.6,mx:-.1,mk:1.6,ax:.1,bx:.1,be:0,ae:0})],[.95,pS({hrx:1.4,hy:-.8,trx:.1,lx:.1,mx:.1,lk:.2,mk:.2,ax:-2.4,az:-.5,bx:-2.4,bz:.5})],[1.3,pS({hrx:1.5,hy:-.83,trx:0,lx:.05,mx:.05,lk:.1,mk:.1,ax:-2.4,az:-.5,bx:-2.4,bz:.5})]],0),
 sit:clip(1,[[0,ST],[.6,pS({hy:-.62,hz:-.1,trx:.2,nrx:.15,lx:-1.5,lk:2.2,mx:-1.35,mk:1.4,ax:-.7,ae:-.7,bx:-.9,be:-.6,wx:1.7})]],0),
 crit:clip(1.25,[[0,ST],[.35,pS({hry:-.4,try:-.6,ax:-.35,ay:-.1,ae:-2.1,wx:2.45,...stepR,hy:-.16})],[.46,pS({try:.5,trx:.3,ax:-1.45,ay:-.3,ae:-.04,wx:1.5,...stepL,hy:-.2})],[.8,pS({try:.5,trx:.3,ax:-1.4,ay:-.3,ae:-.1,wx:1.5,...stepL,hy:-.2})],[.95,pS({try:-.4,ax:-1.2,ay:-.8,ae:-.4,wx:1.2,...stepR})],[1.25,ST]],0,1.1)};
const Q=o=>P(o,0,QI);
Object.assign(CL,{
 bite:clip(1.0,[[0,QST],[.38,Q({hy:-.14,hz:-.18,hrx:-.08,nx:.1,hx:-.1,f:.3,fk:-.4,g:.3,gk:-.4,b:-.4,bk:.7,d:-.4,dk:.7})],[.5,Q({hz:.25,hrx:-.12,nx:.35,hx:-.2,jaw:.7,f:-.7,g:-.5,b:.6,d:.6})],[.62,Q({hz:.2,hrx:.08,nx:.45,hx:.1,jaw:0,f:-.4,g:-.3,b:.4,d:.4})],[1.0,QST]],[.45,.6,1.7,.7],.8,{q:1}),
 swipe:clip(1.25,[[0,QST],[.45,Q({hrx:-.42,hry:-.3,hy:.1,nx:.1,f:-1.5,fk:.9,g:.4,b:.35,bk:.3,d:.35,dk:.3})],[.6,Q({hrx:.02,hry:.35,hy:-.1,nx:.3,f:-.55,fk:-.1,g:.2,b:.1,d:.1,jaw:.4})],[.85,Q({hrx:.04,hry:.35,hy:-.1,nx:.3,f:-.4,g:.2})],[1.25,QST]],[.5,.66,1.75,1.15],.88,{q:1}),
 swipe2:clip(1.1,[[0,Q({hry:.3,f:-.3})],[.36,Q({hrx:-.42,hry:.3,hy:.1,nx:.1,g:-1.5,gk:.9,f:.4,b:.35,bk:.3,d:.35,dk:.3})],[.5,Q({hrx:.02,hry:-.35,hy:-.1,nx:.3,g:-.55,f:.2,jaw:.4})],[.72,Q({hry:-.35,hy:-.1,nx:.3,g:-.4,f:.2})],[1.1,QST]],[.41,.56,1.75,1.15],.75,{q:1}),
 pounce:clip(1.7,[[0,QST],[.5,Q({hy:-.22,hrx:-.05,nx:.2,f:-.5,fk:.9,g:-.5,gk:.9,b:-.7,bk:1.2,d:-.7,dk:1.2})],[.72,Q({hrx:-.4,f:-1.1,g:-1,b:.9,d:.9,jaw:.6})],[1.05,Q({hrx:.25,f:-.9,g:-.9,b:.5,d:.4,jaw:.6})],[1.14,Q({hy:-.24,hrx:.08,nx:.4,f:-.5,fk:.8,g:-.5,gk:.8,b:-.2,bk:.6,d:-.2,dk:.6})],[1.7,QST]],[1.06,1.18,2.2,3.2],1.4,{q:1,leap:[.55,1.1,2.6]}),
 roar:clip(2.2,[[0,QST],[.5,Q({hy:-.1,nx:.5,hx:.3,f:-.2,g:-.2})],[.8,Q({hrx:-.22,nx:-.75,hx:-.35,jaw:.9,f:.2,g:.2,b:.15,d:.15})],[1.6,Q({hrx:-.22,nx:-.7,hx:-.3,jaw:.8,f:.2,g:.2,b:.15,d:.15})],[2.2,QST]],0,1.9,{q:1}),
 qrun:clip(2.3,[[0,QST],[.55,Q({hy:-.12,nx:.5,hx:.2,f:.4,fk:-.6,g:-.1})],[.6,QST],[2.0,QST],[2.3,QST]],[.65,1.95,1.6,.9],2.1,{q:1,run:[.6,1.95]}),
 qhurt:clip(.5,[[0,Q({hrz:.2,hry:.3,nx:-.3,ny:.5,hy:-.06})],[.2,Q({hrz:.15,hry:.25,nx:-.2,ny:.4,hy:-.06})],[.5,QST]],0,.35,{q:1}),
 qstun:clip(2.6,[[0,QST],[.3,Q({hy:-.36,hrz:.3,nx:.55,hx:.2,f:-1.1,fk:1.5,g:-1.1,gk:1.5,b:-1.2,bk:1.7,d:-1.2,dk:1.7,jaw:.4})],[2.2,Q({hy:-.36,hrz:.28,nx:.5,hx:.2,f:-1.1,fk:1.5,g:-1.1,gk:1.5,b:-1.2,bk:1.7,d:-1.2,dk:1.7,jaw:.3})],[2.6,QST]],0,0,{q:1}),
 qdie:clip(1.2,[[0,Q({nx:-.4,jaw:.6})],[.6,Q({hy:-.42,hrz:1.2,nx:.3,jaw:.4,f:-.4,g:-.2,b:.4,d:.2})],[1.2,Q({hy:-.56,hrz:1.5,nx:.2,jaw:.2,f:-.3,g:-.1,b:.3,d:.2})]],0,0,{q:1})});
for(const k in CL)CL[k].name=k;

// Tangenti monotone fra pose. I tratti d'impatto mantengono la velocità originale.
function sample(c,t,out){
  const K=c.keys;
  let i=0;
  while(i<K.length-2&&t>=K[i+1][0])i++;
  const a=K[i],b=K[min(i+1,K.length-1)],span=b[0]-a[0];
  const u=span>0?clamp((t-a[0])/span,0,1):1;
  const hit=c.hit&&a[0]<c.hit[1]&&b[0]>c.hit[0];
  const left=K[i-1],right=K[i+2];
  const tangent=(a,b)=>a*b>0?2*a*b/(a+b):0;
  for(let k=0;k<NP;k++){
    const x=a[1][k],y=b[1][k],d=y-x;
    if(hit||!d||!span){out[k]=x+u*d;continue}
    const m=left?tangent(d,(x-left[1][k])*span/max(.001,a[0]-left[0])):0;
    const n=right?tangent(d,(right[1][k]-y)*span/max(.001,right[0]-b[0])):0;
    out[k]=x+d*u*u*(3-2*u)+u*(1-u)*((1-u)*m-u*n)
  }
}
const TMP=new Float32Array(NP);
// locomozione
function loco(e,o,spd,f,sd,dt){const q=e.T.q,sc=e.T.scale;
  if(q){const run=spd>3.2*Math.sqrt(sc);e.ph=(e.ph+dt*(spd>.2?(run?spd*.95+3:spd*2.2+1.6)/Math.pow(sc,.8):0))%TAU;const a=min(1,spd/(2*sc)),s=sin(e.ph),c=cos(e.ph),p=e.ph,I=QI;o.fill(0);
    if(spd>.2){if(run){o[I.f]=-sin(p)*.95;o[I.g]=-sin(p-.6)*.95;o[I.b]=-sin(p+PI-.2)*.95;o[I.d]=-sin(p+PI-.7)*.95;o[I.fk]=-max(0,cos(p))*1.1;o[I.gk]=-max(0,cos(p-.6))*1.1;o[I.bk]=max(0,cos(p+PI-.2))*1.2;o[I.dk]=max(0,cos(p+PI-.7))*1.2;o[I.hrx]=s*.12;o[I.hy]=c*.05;o[I.nx]=.12-s*.14}
      else{o[I.f]=-s*.5*a;o[I.g]=s*.5*a;o[I.b]=s*.45*a;o[I.d]=-s*.45*a;o[I.fk]=-max(0,c)*.7*a;o[I.gk]=-max(0,-c)*.7*a;o[I.bk]=max(0,-c)*.7*a;o[I.dk]=max(0,c)*.7*a;o[I.hy]=-abs(s)*.02}}
    else{o[I.hy]=sin(e.time*1.7)*.008;o[I.nx]=.08+sin(e.time*.7)*.05;o[I.bk]=.12;o[I.dk]=.12;o[I.b]=-.08;o[I.d]=-.08}
    o[I.tl]=.25+sin(e.time*2.3)*.12+(run?-.6:0);o[I.tz]=sin(e.time*3)*.2;return}
  o.set(e.T.two?STG:ST);const I=HI,a=min(1.3,spd/4.6),k=Math.sqrt(sc);
  if(spd>.15){e.ph=(e.ph+dt*(spd*1.42+2.1)/k)%TAU;const s=sin(e.ph),c=cos(e.ph),A=(.35+.5*a);
    o[I.lx]=-s*A*f-.05;o[I.mx]=s*A*f-.05;o[I.lk]=.16+max(0,c)*1.25*a*(f<0?.6:1);o[I.mk]=.16+max(0,-c)*1.25*a*(f<0?.6:1);o[I.lz]=-.05+s*.4*sd*a;o[I.mz]=.05-s*.4*sd*a;
    o[I.hy]=-.05-abs(s)*.07*a+(a>1?.02:0);o[I.trx]+=(.1*a+(a>1.1?.16:0))*f;o[I.hry]=-s*.12*a;o[I.try]=s*.2*a;
    if(!e.T.two)o[I.ax]+=s*.5*a;o[I.bx]-=s*.55*a;if(a>1.1){o[I.ae]-=.5;o[I.be]-=.4}}
  else{const b=sin(e.time*1.7);o[I.trx]+=b*.018;o[I.ax]+=b*.03;o[I.bx]+=b*.03;o[I.hy]+=b*.006}}

/* ---------- scheletro ---------- */
function bones(e,dt){const o=e.B,q=e.pose,s=e.T.scale*(e.ph3?1.19:1),yaw=e.yaw,ay=e.y+(e.lift||0)+(e.T.hov?e.T.hov+sin(e.time*1.8)*.08:0);
  if(e.T.q){const I=QI,hz=q[I.hz]*s,R0=.74;aff(o,0,AI,0,e.x+sin(yaw)*hz,ay+(R0+q[I.hy])*s,e.z+cos(yaw)*hz,q[I.hrx]+(e.tilt||0),yaw+q[I.hry],q[I.hrz],s);
    aff(o,12,o,0,0,.12,.46,q[I.nx],q[I.ny],0,1);aff(o,24,o,12,0,.22,.27,q[I.hx]+(e.T.elk?.35:.15),0,0,1);aff(o,144,o,24,0,-.05,.04,q[I.jaw],0,0,1);
    aff(o,36,o,0,-.14,-.04,.38,q[I.f],0,0,1);aff(o,48,o,36,0,-.36,0,q[I.fk],0,0,1);aff(o,60,o,0,.14,-.04,.38,q[I.g],0,0,1);aff(o,72,o,60,0,-.36,0,q[I.gk],0,0,1);
    aff(o,84,o,0,-.13,-.02,-.42,q[I.b],0,0,1);aff(o,96,o,84,0,-.36,0,q[I.bk],0,0,1);aff(o,108,o,0,.13,-.02,-.42,q[I.d],0,0,1);aff(o,120,o,108,0,-.36,0,q[I.dk],0,0,1);
    aff(o,132,o,0,0,.06,-.6,q[I.tl],q[I.tz],0,1);fitFeet(e,dt);return}
  const I=HI,hz=q[I.hz]*s;
  aff(o,0,AI,0,e.x+sin(yaw)*hz,ay+(.93+q[I.hy]+(e.ride||0))*s,e.z+cos(yaw)*hz,q[I.hrx]+(e.rp||0),yaw+q[I.hry]+(e.sp||0),q[I.hrz],s);
  aff(o,12,o,0,0,.08,0,q[I.trx],q[I.try],q[I.trz],1);aff(o,24,o,12,0,.58,0,q[I.nrx],q[I.nry],0,1);
  const w=(e.T.w||1)*.235;
  aff(o,36,o,12,-w,.46,0,q[I.ax],q[I.ay],q[I.az],1);aff(o,48,o,36,0,-.29,0,q[I.ae],0,0,1);
  aff(o,60,o,12,w,.46,0,q[I.bx],q[I.by],q[I.bz],1);aff(o,72,o,60,0,-.29,0,q[I.be],0,0,1);
  aff(o,84,o,0,-.1,-.04,0,q[I.lx],0,q[I.lz],1);aff(o,96,o,84,0,-.43,0,q[I.lk],0,0,1);aff(o,108,o,0,.1,-.04,0,q[I.mx],0,q[I.mz],1);aff(o,120,o,108,0,-.43,0,q[I.mk],0,0,1);
  aff(o,132,o,48,0,-.31,0,q[I.wx],q[I.wy],q[I.wz],1);
  const g=e.gA||0;if(e.T.dual)aff(o,144,o,72,0,-.31,0,e.clip&&e.clip.lh?1.45:1.0,0,0,1);else aff(o,144,o,72,0,-.2,0,-(q[I.bx]+q[I.be]),e.T.bow?0:lerp(1.25,-.15,g)-q[I.by]*g,-q[I.bz],1);
  fitFeet(e,dt);capeBones(e,dt)
}
function animate(e,dt){const run=e.clip&&e.clip.run&&e.ct>e.clip.run[0]&&e.ct<e.clip.run[1];if(e.clip&&!run){sample(e.clip,e.ct,TMP);const c=e.clip;e.sp=c.spin?sstep(c.spin[0],c.spin[1],e.ct)*TAU:0}else{e.gait=lerp(e.gait||0,e.spd||0,1-Math.exp(-17*dt));loco(e,TMP,e.gait,e.mf===undefined?1:e.mf,e.ms||0,dt);e.sp=0}
  if(e.poseFx)e.poseFx(TMP,dt);
  const changed=e.lastClip!==e.clip;
  e.lastClip=e.clip;
  if(changed)e.blendAge=0;
  e.blendAge=(e.blendAge||0)+dt;
  const speed=e.clip?lerp(17,30,sstep(0,.085,e.blendAge)):lerp(11,17,sstep(0,.15,e.blendAge));
  const k=1-Math.exp(-speed*dt);
  for(let i=0;i<NP;i++)e.pose[i]+=(TMP[i]-e.pose[i])*k;
  bones(e,dt);
  if(e.bid)updateForm(e,dt)
}
