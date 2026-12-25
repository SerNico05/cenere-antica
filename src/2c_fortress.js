/* ===== ARCHITETTURA MONUMENTALE: CASTELLI, MERLATURE, FINESTRE ILLUMINATE, STENDARDI E ROVINE =====
   Chiamato da 2_world.js tramite buildFortress() prima della chiusura dei chunk.
   Usa solo dichiarazioni di funzione con stato/RNG interni per compatibilità con l'ordine di caricamento. */

function buildFortress(){
  const rf=RNG(7741);
  const rfr=(a,b)=>a+rf()*(b-a);
  const CASTLE_ST=0x655956,CASTLE_DK=0x463d3d,CASTLE_TRIM=0x82756c;
  const VAEL_ST=0x7a7c88,VAEL_DK=0x525564,VAEL_TRIM=0x9ba0b2;
  const CHAPEL_ST=0x8b8273,CHAPEL_DK=0x5f584d,IRON=0x2c2728,WOOD_DK=0x3b2f28;
  const GLOW_FIRE=0xff9638,GLOW_MOON=0x7eb6ff,GLOW_GOLD=0xffcf6e,GLOW_TEAL=0x52eee2;
  const BAN_RED=0x7d1c19,BAN_GOLD=0xcfa149,BAN_VAEL=0x314a70,BAN_SILV=0x9ab3d4;

  // Controllo di sicurezza prima di aggiungere nuovi collider a terra:
  // non tocca strade, arene, falò, accessi sotterranei né il cancello della Rocca.
  function pathClear(x,z,rad){
    if(roadAt(x,z)[0]<rad+4.8)return false;
    if(hyp(x,z+92)<rad+9)return false;
    for(const k in ARENAS){
      const a=ARENAS[k];
      if(depthAt(a.x))continue;
      if(hyp(x-a.x,z-a.z)<a.r+rad+2.5)return false
    }
    for(const f of FIRES)if(hyp(x-f.x,z-f.z)<rad+4.8)return false;
    for(const d of DEPTHS)if(hyp(x-d.entry.x,z-d.entry.z)<rad+6.5)return false;
    return true
  }

  // Finestra gotica ad arco acuto con cornice scura, vetro luminoso e traforo a croce
  function gothicWindow(m,x,y,z,w,h,depth,glowCol,frameCol,em){
    const fc=frameCol||CASTLE_DK,e=em===undefined?.88:em;
    m.box(x,y-h*.5-.12,z,w+.42,.24,depth+.28,fc);
    m.box(x-w*.5-.1,y,z,.2,h+.15,depth+.24,fc);
    m.box(x+w*.5+.1,y,z,.2,h+.15,depth+.24,fc);
    m.box(x-w*.24,y+h*.5+.22,z,w*.56,.26,depth+.24,fc,.65,1);
    m.box(x+w*.24,y+h*.5+.22,z,w*.56,.26,depth+.24,fc,.65,1);
    m.box(x,y+h*.5+.42,z,.32,.26,depth+.26,fc,.5,1);
    m.em=e;
    m.box(x,y+.05,z,w*.84,h*.94,depth*.72,glowCol);
    m.box(x,y+h*.5+.12,z,w*.48,.34,depth*.7,glowCol,.3,1);
    m.em=0;
    // Traforo verticale e orizzontale (mullion)
    m.box(x,y+.05,z,.09,h+.18,depth+.06,fc);
    m.box(x,y+h*.12,z,w*.88,.09,depth+.06,fc)
  }

  // Stendardo reale/araldico sospeso in quota (zero collider a terra, ondeggia nel vento)
  function wallBanner(m,x,y,z,w,len,col,trimCol,poleOut){
    const pz=poleOut===undefined?.65:poleOut,sgn=pz>=0?1:-1;
    m.limb([x,y+.12,z],[x,y+.12,z+pz],.06,.05,5,IRON);
    m.box(x,y+.12,z+pz,w+0.32,.09,.09,IRON);
    m.box(x-w*.5-.18,y+.12,z+pz,.14,.14,.14,trimCol||BAN_GOLD);
    m.box(x+w*.5+.18,y+.12,z+pz,.14,.14,.14,trimCol||BAN_GOLD);
    m.wd=.42;
    m.box(x,y-len*.46,z+pz,w,len*.86,.05,col,.94,1);
    // Punta inferiore a coda di rondine
    m.box(x-w*.24,y-len*.96,z+pz,w*.42,len*.24,.045,col,.2,1);
    m.box(x+w*.24,y-len*.96,z+pz,w*.42,len*.24,.045,col,.2,1);
    // Banda araldica e rombo centrale su entrambi i lati visibili
    m.box(x,y-len*.28,z+pz+sgn*.035,w*.22,len*.58,.03,trimCol||BAN_GOLD);
    m.box(x,y-len*.4,z+pz+sgn*.04,w*.56,w*.56,.035,trimCol||BAN_GOLD,.5,1);
    m.wd=0
  }

  // Contrafforte gotico a gradoni addossato a una parete
  function buttress(m,x,z,h,w,d,col,trimCol,face){
    const c=col||CASTLE_ST,tc=trimCol||CASTLE_TRIM,s=face||1;
    m.box(x,h*.28-1,z,w*1.12,h*.56+2,d*1.15,c,.88,.85);
    m.box(x,h*.68,z-s*d*.14,w*.88,h*.36,d*.82,c,.85,.8);
    m.box(x,h*.56,z+s*d*.02,w*1.18,.28,d*1.12,tc,.85,1);
    m.box(x,h*.89,z-s*d*.2,w*.94,.32,d*.88,tc,.6,1)
  }

  // Arco gotico a sesto acuto in quota (solo geometria superiore o completo di piloni)
  function gothicArchSpan(m,span,y0,archH,th,col,trimCol,broken){
    const half=span*.5,steps=6,tc=trimCol||CASTLE_TRIM;
    for(const s of[-1,1]){
      const lim=broken?steps-1:steps;
      for(let i=0;i<lim;i++){
        if(broken&&s>0&&i>=steps-2)continue;
        const t0=i/steps,t1=(i+1)/steps;
        const x0=s*half*(1-t0),yA=y0+Math.sin(t0*PI*.5)*archH;
        const x1=s*half*(1-t1),yB=y0+Math.sin(t1*PI*.5)*archH;
        m.limb([x0,yA,0],[x1,yB,0],th*.46,th*.44,5,col);
        if(i%2==0)m.box((x0+x1)*.5,(yA+yB)*.5+.28,0,th*.52,.32,th*1.14,tc)
      }
    }
    if(!broken){
      m.box(0,y0+archH+.2,0,.72,.92,th*1.18,tc,.7,1)
    }
  }

  // Arricchimento di una torre esistente: corona di beccatelli, finestre gotiche illuminate,
  // contrafforti, pinnacoli e stendardi pendenti (zero nuovi collider!)
  function dressTower(x,z,r,h,opts){
    const col=opts.col||CASTLE_ST,dk=opts.dk||CASTLE_DK,trim=opts.trim||CASTLE_TRIM;
    const glow=opts.glow||GLOW_FIRE,ban=opts.ban||BAN_RED,bTrim=opts.bTrim||BAN_GOLD;
    const m=M(x,z);
    // Anello marcapiano e zoccolo scolpito
    m.cyl(0,h*.36,0,r*1.04,r*1.02,.48,9,trim);
    m.cyl(0,h*.72,0,r*.96,r*.94,.42,9,trim);
    // Contrafforti angolari aderenti alla base della torre (dentro r+.45, nessun ostacolo)
    for(let i=0;i<4;i++){
      const a=i*PI*.5+PI*.25;
      m.push(cos(a)*r*.94,0,sin(a)*r*.94,0,-a+PI*.5,0);
      buttress(m,0,.22,h*.52,1.15,.9,dk,trim);
      m.pop()
    }
    // Beccatelli (machicolations) e merli a corona sotto il tetto
    const q=r*(1-.05*Math.ceil(h/4));
    for(let i=0;i<9;i++){
      const a=i/9*TAU;
      m.push(cos(a)*q*1.06,h-.35,sin(a)*q*1.06,0,-a+PI*.5,0);
      m.box(0,0,.12,.38,.95,.62,dk,.65,1);
      m.box(0,2.15,.08,.34,.55,.34,trim,.5,1);
      m.pop()
    }
    // Finestre gotiche illuminate su due piani (non sovrapposte alle vecchie feritoie)
    const levels=h>=22?[h*.46,h*.76]:[h*.52];
    for(let li=0;li<levels.length;li++){
      const wy=levels[li],wr=r*(1-.05*(wy/4));
      for(let i=0;i<4;i++){
        const a=i*PI*.5+(li?.4:0);
        m.push(cos(a)*wr*.98,wy,sin(a)*wr*.98,0,-a+PI*.5,0);
        gothicWindow(m,0,0,.12,r*.28,h>=22?2.4:1.75,.38,glow,dk,opts.em||.9);
        m.pop()
      }
    }
    // Guglia e cuspide metallica in cima (solo torri con tetto conico) o asta stendardo sul parapetto
    if(opts.spire){
      const topY=h+1.1+r*2.4;
      m.cyl(0,topY-.3,0,.14,.04,3.4,5,IRON);
      m.box(0,topY+1.6,0,1.15,.14,.14,IRON);
      m.wd=.48;
      m.box(.7,topY+2.45,0,1.4,.55,.04,ban,.25,1);
      m.wd=0
    }else if(opts.flagpole){
      const topY=h+1.0;
      m.cyl(0,topY,0,.11,.06,4.2,5,IRON);
      m.wd=.45;
      m.box(.85,topY+3.2,0,1.7,.95,.04,ban,.35,1);
      m.wd=0
    }
    // Stendardi pendenti dai lati della torre
    if(opts.banners){
      for(const a of opts.banners){
        const br=r*(1-.05*(h*.72/4));
        m.push(cos(a)*br,h*.78,sin(a)*br,0,-a+PI*.5,0);
        wallBanner(m,0,0,.18,opts.bw||1.45,opts.bl||5.2,ban,bTrim,.72);
        m.pop()
      }
    }
    if(opts.light){
      LIGHTS.push({x,y:hAt(x,z)+h*.58,z,r:opts.lr||14,c:opts.light,sub:1})
    }
  }

  // Arricchimento delle mura della fortezza: contrafforti, beccatelli, feritoie illuminate e stendardi
  function dressWall(x0,z0,x1,z1,h,th,opts){
    const L=hyp(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0);
    const col=opts.col||CASTLE_ST,dk=opts.dk||CASTLE_DK,trim=opts.trim||CASTLE_TRIM;
    const step=opts.step||11,n=max(1,Math.floor(L/step));
    const face=opts.face||1; // +1 o -1 lato esterno
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=lerp(x0,x1,t),z=lerp(z0,z1,t);
      const m=M(x,z,-a);
      // Cornice marcapiano + galleria di beccatelli lungo il segmento
      const segW=L/n;
      m.box(0,h-.45,face*(th*.5+.18),segW*.98,.42,.45,trim);
      const bm=max(2,Math.round(segW/2.4));
      for(let k=0;k<bm;k++){
        const bx=lerp(-segW*.42,segW*.42,bm>1?k/(bm-1):.5);
        m.box(bx,h-.95,face*(th*.5+.16),.36,.72,.44,dk,.55,1);
        // Merli aggiuntivi sagomati in cima
        m.box(bx,h+1.05,face*(th*.42),.68,.55,.42,trim,.7,1)
      }
      // Contrafforte esterno (non ostacola strade/arene)
      if(opts.buttress){
        buttress(m,0,face*(th*.5+.42),h*.86,1.35,1.05,dk,trim,face)
      }
      // Finestre/feritoie illuminate alternate lungo le cortine
      if(opts.windows&&(i%2==0)){
        gothicWindow(m,0,h*.56,face*(th*.5+.18),.82,1.85,.34,opts.glow||GLOW_FIRE,dk,.92)
      }
      // Stendardi reali appesi in alto sulle mura
      if(opts.banners&&(i%2==1||n==1)){
        wallBanner(m,0,h*.82,face*(th*.5+.08),1.4,4.8,opts.ban||BAN_RED,opts.bTrim||BAN_GOLD,face*.68)
      }
    }
  }

  /* =========================================================================
     1. ROCCA CINEREA — FORTEZZA REALE, ANTIPORTA, MERLATURE E MASTIO
     ========================================================================= */
  function buildCitadel(){
    const z0=-211,z1=-92;
    // Mura esterne e divisorio del cortile con contrafforti, beccatelli, finestre e stendardi
    dressWall(-53,z1,-12,z1,10,2.2,{face:1,buttress:1,windows:1,banners:1,step:10});
    dressWall(12,z1,53,z1,10,2.2,{face:1,buttress:1,windows:1,banners:1,step:10});
    dressWall(-55,z0,-55,z1,10,2.2,{face:1,buttress:1,windows:1,banners:1,step:14});
    dressWall(55,z0,55,z1,10,2.2,{face:-1,buttress:1,windows:1,banners:1,step:14});
    dressWall(-53,z0,53,z0,13,2.4,{face:1,buttress:0,windows:1,banners:1,step:15});
    dressWall(-53,-151,-8,-151,8,1.8,{face:1,buttress:0,windows:1,banners:1,step:11});
    dressWall(8,-151,53,-151,8,1.8,{face:1,buttress:0,windows:1,banners:1,step:11});

    // Torri della cinta con finestre gotiche accese, guglie e stendardi cremisi/oro
    dressTower(-10,z1,4.3,17,{spire:1,banners:[PI*.5,PI*.25],bw:1.6,bl:6.2,light:[1.3,.58,.22],lr:15});
    dressTower(10,z1,4.3,17,{spire:1,banners:[PI*.5,PI*.75],bw:1.6,bl:6.2,light:[1.3,.58,.22],lr:15});
    dressTower(-55,z1,4.2,15,{spire:1,banners:[PI*.5,PI],bw:1.45,bl:5.2});
    dressTower(55,z1,4.2,15,{spire:1,banners:[PI*.5,0],bw:1.45,bl:5.2});
    dressTower(-55,-151,4.2,15,{spire:1,banners:[PI*.5],bw:1.4,bl:5});
    dressTower(55,-151,4.2,15,{spire:1,banners:[PI*.5],bw:1.4,bl:5});

    // 5 Torri colossali del Mastio (z = -219) + ponti volanti/archi rampanti tra le torri
    const keeps=[[-40,5,24],[-20,6,32],[0,8,44],[20,6,30],[40,5,26]];
    for(const[kx,kr,kh]of keeps){
      dressTower(kx,-219,kr,kh,{
        col:0x574c4b,dk:0x362e2f,trim:0x776864,spire:1,
        banners:kx==0?[PI*.5,PI*.3,PI*.7]:[PI*.5],
        bw:kx==0?2.1:1.65,bl:kx==0?8.5:6.4,
        light:kx==0?[1.55,.58,.2]:null,lr:22
      })
    }
    // Archi rampanti sospesi ad alta quota tra le 5 torri del Mastio
    for(let i=0;i<keeps.length-1;i++){
      const a=keeps[i],b=keeps[i+1],mx=(a[0]+b[0])*.5,yBridge=min(a[2],b[2])*.62;
      const m=M(mx,-219);
      m.box(0,yBridge,0,14,1.3,2.2,CASTLE_DK);
      m.box(0,yBridge+1.1,1.0,14,.95,.36,CASTLE_TRIM);
      gothicArchSpan(m,12,yBridge-3.8,3.8,1.1,CASTLE_ST,CASTLE_TRIM,false);
      // Merli sul ponte volante
      for(let k=-2;k<=2;k++)m.box(k*2.5,yBridge+1.85,1.0,.9,.75,.42,CASTLE_ST)
    }

    // Antiporta Monumentale (Barbican) sopra GATE (z = -92, passaggio 0..8.5 m libero)
    {
      const m=M(0,z1);
      // Saracinesca di ferro sollevata sotto l'arco (ben sopra la testa: y = 7.6..9.8)
      m.box(0,9.4,0,11.6,.35,.35,IRON);
      for(let i=-5;i<=5;i++){
        m.box(i*1.05,8.55,0,.14,1.7,.14,IRON);
        m.cyl(i*1.05,7.35,0,.1,.01,.4,4,IRON)
      }
      // Frontone gotico monumentale + rosone di brace acceso sopra l'antiporta
      m.box(0,15.4,0,12.2,4.2,2.5,CASTLE_ST,.72,1);
      m.box(0,18.2,0,7.4,2.8,2.2,CASTLE_DK,.35,1);
      m.cyl(0,19.5,0,.22,.04,3.8,5,IRON);
      // Rosone centrale di brace (visibile da tutta la strada nord!)
      m.push(0,15.6,1.28,PI*.5,0,0);m.cyl(0,0,0,1.72,1.72,.26,12,CASTLE_DK);m.pop();
      m.em=.94;
      m.push(0,15.6,1.38,PI*.5,0,0);m.cyl(0,0,0,1.28,1.28,.18,12,GLOW_FIRE);m.pop();
      m.em=0;
      for(let i=0;i<6;i++){
        const a=i*PI/6;
        m.push(0,15.6,1.52,0,0,a);m.box(0,0,0,2.55,.12,.12,CASTLE_DK);m.pop()
      }
      // Arco ogivale d'incorniciamento e stendardi della corona
      gothicArchSpan(m,12.4,8.6,3.4,1.25,CASTLE_TRIM,CASTLE_DK,false);
      wallBanner(m,-5.2,13.6,1.35,1.55,5.4,BAN_RED,BAN_GOLD,.65);
      wallBanner(m,5.2,13.6,1.35,1.55,5.4,BAN_RED,BAN_GOLD,.65)
    }

    // Arco di Trionfo Interno al muro divisorio (z = -151, luce libera 11 m)
    {
      const m=M(0,-151);
      gothicArchSpan(m,11.2,7.2,4.2,1.35,CASTLE_ST,CASTLE_TRIM,false);
      m.box(0,12.4,0,12.8,2.2,2.1,CASTLE_ST,.86,1);
      for(let i=-2;i<=2;i++)m.box(i*2.4,14.1,0,1.1,1.1,2.2,CASTLE_TRIM);
      gothicWindow(m,0,12.5,1.02,.9,1.5,.28,GLOW_FIRE,CASTLE_DK,.9);
      wallBanner(m,-4.6,11.8,1.1,1.35,4.6,BAN_RED,BAN_GOLD,.6);
      wallBanner(m,4.6,11.8,1.1,1.35,4.6,BAN_RED,BAN_GOLD,.6)
    }

    // Abside / Baldacchino gotico dietro il trono del Re (0, -207.5, fuori dall'arena di combattimento)
    {
      const m=M(0,-207.5);
      for(const s of[-1,1]){
        m.box(s*5.4,5.5,0,1.3,11,1.3,CASTLE_DK);
        m.box(s*5.4,11.2,0,1.6,.6,1.6,CASTLE_TRIM);
        m.cyl(s*5.4,11.5,0,.65,0,2.8,6,CASTLE_ST);
        wallBanner(m,s*5.4,9.8,.75,1.25,5.6,BAN_RED,BAN_GOLD,.55)
      }
      gothicArchSpan(m,10.8,9.2,4.4,1.1,CASTLE_ST,CASTLE_TRIM,false);
      gothicWindow(m,0,7.2,-1.1,2.1,4.8,.35,GLOW_FIRE,CASTLE_DK,.95)
    }

    // Ponte/Viale d'accesso davanti alla Soglia della Rocca (z = -79, luce libera 11.4 m)
    {
      const m=M(0,-79);
      for(const s of[-1,1]){
        const px=s*6.6;
        m.box(px,3.6,0,2.1,8.2,2.4,CASTLE_ST);
        m.box(px,7.9,0,2.45,.55,2.75,CASTLE_TRIM);
        m.box(px,8.9,0,1.5,1.4,1.6,CASTLE_DK,.65,1);
        gothicWindow(m,px,4.5,1.22,.58,1.5,.25,GLOW_FIRE,CASTLE_DK,.85);
        wallBanner(m,px,7.2,1.25,1.15,3.8,BAN_RED,BAN_GOLD,.55);
        if(pathClear(px,-79,1.35))cBox(px,-79,1.1,1.25,0,9)
      }
      gothicArchSpan(m,11.4,6.8,3.6,1.1,CASTLE_ST,CASTLE_TRIM,false);
      // Parapetti bassi spezzati ai lati del ponte (ben fuori dalla strada)
      for(const pz of[-84,-75])for(const s of[-1,1]){
        const px=s*6.8;
        const pm=M(px,pz);
        pm.box(0,.75,0,.95,1.9,3.2,CASTLE_ST);
        pm.box(0,1.8,0,1.1,.28,3.4,CASTLE_TRIM);
        if(pathClear(px,pz,1.2))cBox(px,pz,.55,1.6,0,2.2)
      }
    }

    // Rifinitura delle 3 caserme nel cortile della Rocca (frontoni spezzati, travi e finestre alte; interni liberi!)
    for(const[hx,hz,hw,hd,hyaw,hh]of[[-38,-112,7,6,0,7],[38,-112,7,6,0,7],[36,-138,6,5,PI,6]]){
      const m=M(hx,hz,hyaw);
      // Frontoni sui muri laterali e travi annerite del tetto crollato
      for(const s of[-1,1]){
        m.box(s*(hw-.1),hh+1.5,0,.7,3.2,hd*1.9,CASTLE_DK,1,.18);
        buttress(m,s*(hw+.45),-hd*.5,hh*.8,1.05,.9,CASTLE_DK,CASTLE_TRIM);
        buttress(m,s*(hw+.45),hd*.5,hh*.8,1.05,.9,CASTLE_DK,CASTLE_TRIM)
      }
      // Travi di copertura spezzate in alto (y >= hh - .4, ben sopra la testa)
      for(let i=-2;i<=2;i++){
        if(i==0)continue;
        m.limb([-hw,hh-.2,i*1.8],[hw*(i>0?.65:1),hh+.5-(i>0?.7:0),i*1.8],.18,.15,4,WOOD_DK)
      }
      // Finestre illuminate sulla facciata d'ingresso e sul retro
      gothicWindow(m,-hw*.52,hh*.58,hd+.25,.78,1.5,.28,GLOW_FIRE,CASTLE_DK,.78);
      gothicWindow(m,hw*.52,hh*.58,hd+.25,.78,1.5,.28,GLOW_FIRE,CASTLE_DK,.78);
      gothicWindow(m,0,hh*.6,-hd-.25,.95,1.8,.28,GLOW_FIRE,CASTLE_DK,.82);
      // Architrave e stendardo sopra l'ingresso
      m.box(0,4.2,hd+.1,3.8,.55,.85,CASTLE_TRIM);
      wallBanner(m,0,hh-.2,hd+.32,1.25,3.2,BAN_RED,BAN_GOLD,.55)
    }
  }

  /* =========================================================================
     2. ROVINE DI VAEL — LE 6 CASE GOTICHE, VOLTE SPEZZATE, TORRI E SANTUARIO
     ========================================================================= */
  function buildVaelRuins(){
    // Le 6 case di Vael (x 126..166) con frontoni gotici, comignoli, travi crollate,
    // finestre lunari soffuse e stendardi di Vael (zero collider interni!)
    const houses=[
      [128,32,5,4,3.3,5.2],[146,34,4.5,4,3.04,5.6],[166,32,5,4,3.25,4.9],
      [126,-6,4.5,4,.1,5.4],[146,-11,5,4.5,-.1,5.8],[164,-14,3.6,3.6,.12,4.7]
    ];
    for(let idx=0;idx<houses.length;idx++){
      const[hx,hz,hw,hd,hyaw,hh]=houses[idx];
      const m=M(hx,hz,hyaw);
      // Frontone spezzato sul retro e architrave scolpito sopra la porta (local +hd)
      m.box(0,hh+.9,-hd+.05,hw*1.95,2.4,.68,VAEL_DK,.28,1);
      m.box(0,3.35,hd+.06,3.6,.48,.78,VAEL_TRIM);
      // Contrafforti angolari esterni (dentro il perimetro dei muri esistenti)
      for(const sx of[-1,1])for(const sz of[-1,1]){
        m.box(sx*(hw+.18),hh*.42,sz*(hd+.18),.72,hh*.88,.72,VAEL_DK,.82,1);
        m.box(sx*(hw+.18),hh*.88,sz*(hd+.18),.84,.24,.84,VAEL_TRIM)
      }
      // Travi del tetto spezzate e inclinate in alto
      for(let i=-1;i<=1;i++){
        const zOff=i*(hd*.52);
        m.limb([-hw+.1,hh-.2,zOff],[hw*(i==0?.25:.92),hh+(i==0?-.9:.4),zOff+rfr(-.2,.2)],.14,.11,4,WOOD_DK)
      }
      // Comignolo di pietra spezzato su un lato
      const cs=idx%2?1:-1;
      m.box(cs*(hw-.3),hh+1.1,-hd*.35,1.05,3.2,1.05,VAEL_ST,.78,1);
      m.box(cs*(hw-.3),hh+2.75,-hd*.35,1.2,.25,1.2,VAEL_TRIM);
      // Finestre gotiche: alcune con tenue bagliore lunare/candela, altre buie
      const lit=idx%2==0;
      gothicWindow(m,-hw*.54,hh*.58,hd+.22,.68,1.35,.26,lit?GLOW_MOON:0x1b2130,VAEL_DK,lit?.65:0);
      gothicWindow(m,hw*.54,hh*.58,hd+.22,.68,1.35,.26,lit?0x202738:GLOW_GOLD,VAEL_DK,lit?0:.62);
      gothicWindow(m,0,hh*.56,-hd-.22,.82,1.5,.26,GLOW_MOON,VAEL_DK,.58);
      if(idx%2==0){
        wallBanner(m,cs*hw*.48,hh-.3,hd+.28,1.05,3.1,BAN_VAEL,BAN_SILV,.5)
      }
    }

    // 3 Torri di Vael potenziate con finestre lunari, merlature e stendardi azzurro-argento (tetti piani -> flagpole)
    dressTower(176,42,3.6,17,{col:VAEL_ST,dk:VAEL_DK,trim:VAEL_TRIM,glow:GLOW_MOON,ban:BAN_VAEL,bTrim:BAN_SILV,flagpole:1,banners:[PI*.5,PI],bw:1.4,bl:5.4,light:[.38,.66,1.35],lr:15});
    dressTower(112,44,3.0,8,{col:VAEL_ST,dk:VAEL_DK,trim:VAEL_TRIM,glow:GLOW_MOON,ban:BAN_VAEL,bTrim:BAN_SILV,banners:[PI*.5],bw:1.15,bl:3.8});
    dressTower(150,-34,3.4,14,{col:VAEL_ST,dk:VAEL_DK,trim:VAEL_TRIM,glow:GLOW_MOON,ban:BAN_VAEL,bTrim:BAN_SILV,flagpole:1,banners:[-PI*.5,0],bw:1.35,bl:4.8,light:[.38,.66,1.35],lr:14});

    // Volte ogivali e archi rampanti spezzati sopra il viale colonnato di Vael (x = 112..166, z = 6..18.5)
    // Completa i pilastri portanti nei punti dove gli archi si appoggiano (dentro i collider dei pilastri esistenti).
    for(let x=112,i=0;x<168;x+=9,i++){
      const m=M(x,12.25,PI*.5);
      const broken=(i%2==1);
      // Appoggi in pietra allineati esattamente ai pilastri a z=6 e z=18.5 (local x = ±6.25)
      for(const s of[-1,1]){
        m.cyl(s*6.25,-.2,0,.48,.43,5.0,8,VAEL_ST);
        m.box(s*6.25,4.9,0,1.3,.42,1.3,VAEL_TRIM)
      }
      gothicArchSpan(m,12.5,4.95,4.0,1.05,VAEL_ST,VAEL_TRIM,broken);
      if(!broken){
        wallBanner(m,0,8.55,.55,1.15,3.4,BAN_VAEL,BAN_SILV,.42)
      }
    }

    // Coronamento dell'Arco di Porta di Vael a (105, 19.5)
    {
      const m=M(105,19.5,-.905);
      m.box(0,7.7,0,6.8,1.8,1.25,VAEL_DK,.65,1);
      m.box(0,9.1,0,3.2,1.5,1.15,VAEL_ST,.3,1);
      gothicWindow(m,0,7.75,.64,.72,1.15,.22,GLOW_MOON,VAEL_DK,.85);
      wallBanner(m,-2.6,6.8,.62,.95,3.2,BAN_VAEL,BAN_SILV,.45);
      wallBanner(m,2.6,6.8,.62,.95,3.2,BAN_VAEL,BAN_SILV,.45)
    }

    // Santuario Lunare in rovina a nord di Vael (146, 54 — fuori dalle case e dalla strada)
    if(pathClear(146,54,8)){
      const sx=146,sz=54,m=M(sx,sz,PI);
      // Basamento a gradoni
      m.cyl(0,-.5,0,7.2,6.8,1.1,10,VAEL_DK);
      m.cyl(0,.6,0,6.1,5.9,.5,10,VAEL_ST);
      // Abside semicircolare di 6 pilastri gotici con archi ogivali e vetrata centrale
      for(let i=0;i<6;i++){
        const a=lerp(-PI*.72,PI*.72,i/5);
        const px=sin(a)*5.2,pz=cos(a)*5.2;
        m.box(px,3.6,pz,.95,6.4,.95,VAEL_ST);
        m.box(px,6.9,pz,1.22,.35,1.22,VAEL_TRIM);
        if(i==2||i==3){
          m.box(px,7.8,pz,.8,1.4,.8,VAEL_DK,.5,1)
        }
        const wx=sx-px,wz=sz-pz;
        if(pathClear(wx,wz,.7))cCirc(wx,wz,.62,7)
      }
      // Arco centrale e stele lunare illuminata
      m.push(0,0,4.8);
      gothicArchSpan(m,5.2,5.8,2.8,.85,VAEL_ST,VAEL_TRIM,false);
      gothicWindow(m,0,4.1,.2,1.1,2.6,.26,GLOW_MOON,VAEL_DK,.9);
      m.pop();
      // Altare spezzato al centro
      m.box(0,1.65,0,2.2,1.1,1.3,VAEL_TRIM);
      m.em=.85;m.blob(0,2.55,0,.28,GLOW_MOON,1.2);m.em=0;
      cBox(sx,sz,1.2,.75,0,2.2);occ(sx,sz,8,.55);
      LIGHTS.push({x:sx,y:hAt(sx,sz)+3.2,z:sz,r:13,c:[.42,.72,1.45],sub:1})
    }
  }

  /* =========================================================================
     3. CAPPELLA DEL RISVEGLIO — ABISIDE GOTICA, CAMPANILE E ARCHI RAMPANTI
     ========================================================================= */
  function buildChapel(){
    // Vetrata ogivale e frontone alto sulla parete di fondo (0, 203)
    {
      const m=M(0,203);
      m.box(0,7.4,0,14.4,3.4,1.05,CHAPEL_ST,.42,1);
      m.box(0,9.6,0,5.2,2.1,.95,CHAPEL_DK,.25,1);
      m.box(0,11.1,0,.26,1.8,.22,IRON);
      m.box(0,11.45,0,1.05,.2,.22,IRON);
      // Trittico di vetrate dorate illuminate sull'abside
      gothicWindow(m,0,4.6,-.52,1.55,3.4,.3,GLOW_GOLD,CHAPEL_DK,.92);
      gothicWindow(m,-2.8,4.0,-.52,.85,2.2,.28,GLOW_GOLD,CHAPEL_DK,.78);
      gothicWindow(m,2.8,4.0,-.52,.85,2.2,.28,GLOW_GOLD,CHAPEL_DK,.78);
      LIGHTS.push({x:0,y:hAt(0,203)+5.5,z:201.8,r:14,c:[1.35,.95,.46],sub:1})
    }
    // Campanile spezzato sull'angolo nord-ovest della Cappella (-7.5, 203.2)
    {
      const bx=-7.5,bz=203.2,m=M(bx,bz);
      m.box(0,5.5,0,3.2,12,3.2,CHAPEL_ST,.92,1);
      m.box(0,11.6,0,3.5,.45,3.5,CHAPEL_DK);
      // Cella campanaria aperta con 4 pilastrini e campana in bronzo
      for(const sx of[-1,1])for(const sz of[-1,1])m.box(sx*1.15,13.4,sz*1.15,.55,3.4,.55,CHAPEL_ST);
      m.box(0,15.3,0,3.3,.7,3.3,CHAPEL_DK,.8,1);
      m.cyl(0,15.65,0,2.1,0,3.8,4,0x3c322e);
      m.cyl(0,13.1,0,.62,.28,1.15,7,0x6e5938);
      m.limb([0,14.8,0],[0,14.1,0],.08,.08,4,IRON);
      gothicWindow(m,0,8.2,-1.62,.75,1.8,.26,GLOW_GOLD,CHAPEL_DK,.8);
      gothicWindow(m,0,8.2,1.62,.75,1.8,.26,GLOW_GOLD,CHAPEL_DK,.8);
      cBox(bx,bz,1.7,1.7,0,16);occ(bx,bz,4,.6);mapTowers.push({x:bx,z:bz,r:2.2})
    }
    // Archi rampanti esterni sui fianchi della Cappella (±8.6, z = 194, 199)
    for(const z of[194,199])for(const s of[-1,1]){
      const bx=s*8.6,m=M(bx,z);
      m.box(0,2.1,0,1.2,5.0,1.3,CHAPEL_DK);
      m.box(0,4.8,0,1.4,.35,1.5,CHAPEL_ST);
      m.limb([0,4.2,0],[-s*1.8,5.4,0],.34,.28,5,CHAPEL_ST);
      if(pathClear(bx,z,1))cBox(bx,z,.65,.7,0,5.5)
    }
    // Frontone e stendardi sull'arco d'ingresso della Cappella (0, 187)
    {
      const m=M(0,187);
      m.box(0,6.65,0,5.8,1.7,1.15,CHAPEL_ST,.42,1);
      gothicWindow(m,0,6.55,-.55,.65,1.05,.22,GLOW_GOLD,CHAPEL_DK,.78);
      wallBanner(m,-2.35,5.3,-.6,.88,2.8,BAN_RED,BAN_GOLD,-.42);
      wallBanner(m,2.35,5.3,-.6,.88,2.8,BAN_RED,BAN_GOLD,-.42)
    }
  }

  /* =========================================================================
     4. ARCHI DI CONFINE, TORRI DI GUARDIA E SANTUARI REGIONALI
     ========================================================================= */
  function buildLandmarks(){
    // 4a. Grande Arco di Confine della Strada Nord (0, -18) — incornicia Rocca Cinerea e Albero!
    function highwayGate(x,z,yaw,col,dk,trim,ban,bTrim,glow){
      const m=M(x,z,yaw),span=12.6,half=span*.5;
      for(const s of[-1,1]){
        const lx=s*half;
        m.box(lx,4.2,0,2.5,9.6,2.8,col);
        m.box(lx,9.2,0,2.85,.5,3.15,trim);
        for(let k=-1;k<=1;k+=2)m.box(lx+k*.75,9.9,0,.75,.85,2.9,col);
        buttress(m,lx+s*1.4,0,6.4,1.1,1.3,dk,trim);
        gothicWindow(m,lx,5.4,1.42,.62,1.6,.26,glow,dk,.86);
        gothicWindow(m,lx,5.4,-1.42,.62,1.6,.26,glow,dk,.86);
        wallBanner(m,lx,8.2,1.46,1.2,4.1,ban,bTrim,.58);
        wallBanner(m,lx,8.2,-1.46,1.2,4.1,ban,bTrim,-.58);
        const wx=x+cos(yaw)*lx,wz=z-sin(yaw)*lx;
        if(pathClear(wx,wz,1.45))cBox(wx,wz,1.35,1.5,-yaw,10)
      }
      gothicArchSpan(m,span-1.6,7.2,3.8,1.25,col,trim,false);
      m.box(0,11.6,0,span+1.6,1.6,2.2,col);
      for(let i=-3;i<=3;i++)m.box(i*2.1,12.85,0,1.0,1.0,2.3,trim)
    }

    // Arco della Via Nord verso la Rocca (0, -18)
    highwayGate(0,-18,0,CASTLE_ST,CASTLE_DK,CASTLE_TRIM,BAN_RED,BAN_GOLD,GLOW_FIRE);
    // Arco della Via della Palude (-64, 46.5, lungo il segmento (-40,48)->(-95,45))
    highwayGate(-64,46.5,1.52,0x5a614e,0x3d4336,0x777e68,0x3f5432,0xa69d5c,0x92d664);
    // Arco del Bosco Muto (-70, -35, lungo il segmento (-45,0)->(-95,-70))
    highwayGate(-70,-35,.62,0x646e6e,0x434a4b,0x85908f,0x334852,BAN_SILV,GLOW_MOON);

    // 4a-bis. Portali monumentali sui tre nuovi viali dei Sigilli (mappa 1024x1024)
    if(WORLD_MIN<=-480){
      // Portale dell'Ultimo Guado verso Ulmarg (segmento (-271,-85)->(-322,-121))
      highwayGate(-295,-102,.956,0x4d5947,0x313a2e,0x6d7d64,0x2f4b2b,0x9ea358,0x84d95c);
      // Portale del Viale della Luna verso Serin (segmento (236,-32)->(282,-19))
      highwayGate(259,-25.5,1.295,VAEL_ST,VAEL_DK,VAEL_TRIM,BAN_VAEL,BAN_SILV,GLOW_MOON);
      // Portale dei Pellegrini verso il Chiostro dei Tre Giurati (segmento (-47,301)->(-81,340))
      highwayGate(-64,320.5,-.717,0x786a62,0x4a403d,0x9e8c78,BAN_RED,BAN_GOLD,GLOW_GOLD);
      // Cippi-lanterna di orientamento lungo i sentieri periferici (Gorm, Morwen, Fenra)
      for(const[wx,wz,col,glow,lc]of[
        [246,-238,CHAPEL_ST,GLOW_FIRE,[1.3,.68,.26]],
        [223,296,0x635972,0xc678ff,[.95,.42,1.45]],
        [-205,-264,0x7e94a8,0x7ef2ff,[.42,.92,1.45]]
      ]){
        if(!pathClear(wx,wz,2.4))continue;
        const m=M(wx,wz,rfr(0,TAU));
        m.box(0,.45,0,1.9,.9,1.9,col);
        m.cyl(0,.9,0,.62,.42,4.4,6,col);
        m.box(0,5.55,0,1.15,.36,1.15,col);
        m.em=.94;m.blob(0,6.15,0,.34,glow,1.35);m.em=0;
        cCirc(wx,wz,1.0,6.5);occ(wx,wz,3.2,.45);
        LIGHTS.push({x:wx,y:hAt(wx,wz)+6.15,z:wz,r:13,c:lc,sub:1})
      }
    }

    // 4b. Torre di Guardia di Nord-Est potenziata (134, -124) + muro di bastione spezzato
    dressTower(134,-124,4,15,{col:CHAPEL_ST,dk:CHAPEL_DK,trim:0xa19784,glow:GLOW_FIRE,ban:BAN_RED,bTrim:BAN_GOLD,flagpole:1,banners:[PI*.5,-PI*.5],bw:1.4,bl:5.0,light:[1.3,.68,.28],lr:14});
    if(pathClear(143,-121,3.5)){
      wall(138.5,-123,148,-119,6.2,1.2,CHAPEL_ST,{cren:1,br:.25});
      dressWall(138.5,-123,148,-119,6.2,1.2,{col:CHAPEL_ST,dk:CHAPEL_DK,trim:0xa19784,face:1,windows:1,banners:1,step:9})
    }

    // 4c. Santuario delle Acque sul Lago delle Voci (-108, 176 — si riflette nel lago!)
    if(pathClear(-108,176,7.5)){
      const lx=-108,lz=176,yaw=-2.35,m=M(lx,lz,yaw),h0=hAt(lx,lz),ca=cos(-yaw),sa=sin(-yaw);
      const st=0x5f8584,dk=0x3d5c5c,tr=0x8db2b0;
      m.cyl(0,-3.6,0,6.6,6.0,4.0,10,dk);
      m.cyl(0,.4,0,5.3,5.1,.45,10,st);
      addCol({k:0,x:lx,z:lz,r:6.2,top:h0+.4});
      addCol({k:0,x:lx,z:lz,r:5.2,top:h0+.85});
      for(let i=0;i<5;i++){
        const a=lerp(-PI*.62,PI*.62,i/4);
        const px=sin(a)*4.4,pz=cos(a)*4.4;
        m.box(px,3.3,pz,.85,5.8,.85,st);
        m.box(px,6.3,pz,1.1,.32,1.1,tr);
        const wx=lx+sin(a+yaw)*4.4,wz=lz+cos(a+yaw)*4.4;
        addCol({k:1,x:wx,z:wz,hx:.46,hz:.46,c:ca,s:sa,top:h0+6.5});
        if(i<4){
          const na=lerp(-PI*.62,PI*.62,(i+1)/4);
          m.limb([px,6.1,pz],[sin(na)*4.4,6.1,cos(na)*4.4],.34,.34,5,tr)
        }
      }
      // Architrave spezzato e lanterna turchese centrale
      gothicArchSpan(m,5.2,5.8,2.6,.72,st,tr,true);
      m.box(0,1.45,0,1.7,1.2,1.7,tr);
      m.em=.95;m.blob(0,2.5,0,.35,GLOW_TEAL,1.4);m.em=0;
      addCol({k:1,x:lx,z:lz,hx:.9,hz:.9,c:ca,s:sa,top:h0+2.85});
      occ(lx,lz,7,.5);
      LIGHTS.push({x:lx,y:h0+3.2,z:lz,r:14,c:[.30,1.25,1.28],sub:1})
    }

    // 4d. Santuario di Basalto verso le Falesie di Scoria (156, 114)
    if(pathClear(156,114,5.5)){
      const fx=156,fz=114,m=M(fx,fz,-.6);
      const bs=0x3e323c,bd=0x261f27;
      for(const s of[-1,1]){
        m.cyl(s*3.4,-1,0,1.3,1.0,8.2,6,bs);
        m.em=.9;m.box(s*3.4,4.2,.95,.18,4.6,.14,GLOW_FIRE);m.em=0;
        const wx=fx+cos(-.6)*s*3.4,wz=fz-sin(-.6)*s*3.4;
        if(pathClear(wx,wz,1.2))cCirc(wx,wz,1.15,8)
      }
      m.box(0,7.5,0,8.8,1.4,1.9,bd,.88,1);
      m.em=.85;m.box(0,7.5,1.0,5.2,.24,.14,GLOW_FIRE);m.em=0;
      wallBanner(m,-3.4,6.6,1.05,1.05,3.5,0x661a14,0xff8b38,.45);
      wallBanner(m,3.4,6.6,1.05,1.05,3.5,0x661a14,0xff8b38,.45);
      occ(fx,fz,6,.55)
    }

    // 4e. Santuario dell'Aurora sulle creste innevate (-52, -296)
    if(pathClear(-52,-296,6)){
      const ax=-52,az=-296,m=M(ax,az,.2);
      const ice=0xa8c3dc,iceDk=0x516885,gold=0xcfa660;
      for(const s of[-1,1]){
        m.box(s*3.8,3.6,0,1.25,7.8,1.25,ice);
        m.box(s*3.8,7.7,0,1.5,.38,1.5,gold);
        m.cyl(s*3.8,7.9,0,.62,0,2.4,6,ice);
        wallBanner(m,s*3.8,6.6,.72,1.05,3.6,0x2a4d78,0xc4e8ff,.45);
        const wx=ax+cos(.2)*s*3.8,wz=az-sin(.2)*s*3.8;
        if(pathClear(wx,wz,1))cBox(wx,wz,.7,.7,-.2,8)
      }
      gothicArchSpan(m,7.6,6.8,3.2,.88,ice,gold,false);
      m.em=.92;m.blob(0,10.5,0,.42,0x78f6ff,1.5);m.em=0;
      gothicWindow(m,0,4.2,-.3,1.1,2.8,.25,0x78f6ff,iceDk,.88);
      occ(ax,az,6,.48);
      LIGHTS.push({x:ax,y:hAt(ax,az)+5.2,z:az,r:13,c:[.35,.95,1.45],sub:1})
    }
  }

  /* =========================================================================
     5. CATTEDRALE SPEZZATA DELLA LUNA (2° Sigillo · Serin a (366, -15))
     ========================================================================= */
  function buildLunarCathedral(){
    if(WORLD_MIN>-480||!ARENAS.serin)return;
    const {x:ax,z:az,r:ar}=ARENAS.serin;
    const ST=VAEL_ST,DK=VAEL_DK,TR=VAEL_TRIM,MB=0xbac4d6,SL=0x393d4d;
    const safe=(x,z,rad)=>hyp(x-ax,z-az)>ar+1.4&&hyp(x-310,z+9)>4.8&&hyp(x-331,z+22)>3.8&&roadAt(x,z)[0]>rad+3.6;

    // 5a. Pavimento lunare piatto nel disco dell'arena (zero gradini e zero collider)
    {
      const m=M(ax,az);
      const pt=(a,d,h)=>[cos(a)*d,h,sin(a)*d];
      const ring=(d0,d1,n,h,col,gap=0)=>{
        for(let i=0;i<n;i++){
          const a=i*TAU/n+gap,b=(i+1)*TAU/n-gap;
          m.quad(pt(a,d0,h),pt(b,d0,h),pt(b,d1,h),pt(a,d1,h),rgb(typeof col=='number'?col:col()))
        }
      };
      occ(ax,az,ar+4,.42);
      for(let j=0;j<9;j++){
        const d=j*2.05;
        ring(d+.04,d+2.0,16+6*j,.028,()=>[0x676b7a,0x737787,0x6f7484,0x5f6473][rf()*4|0],.018/(d+2))
      }
      ring(18.2,19.4,56,.042,DK);
      ring(19.4,20.3,56,.050,TR,.004);
      ring(12.2,12.6,48,.044,MB,.005);
      ring(5.8,6.15,36,.048,MB,.006);
      // 8 raggi d'argento e mezzaluna centrale intarsiata
      for(let i=0;i<8;i++){
        m.push(0,0,0,0,i*PI/4);
        m.box(0,.042,12.2,.24,.04,12.2,TR);
        m.pop()
      }
      ring(0,4.2,28,.042,SL);
      ring(1.8,3.6,28,.052,MB);
      // Spicchio scuro decentrato per scolpire la falce lunare nel marmo
      for(let i=0;i<24;i++){
        const a=i*TAU/24,b=(i+1)*TAU/24;
        m.tri([-1.05,.058,0],[-1.05+cos(b)*2.65,.058,sin(b)*2.65],[-1.05+cos(a)*2.65,.058,sin(a)*2.65],rgb(SL))
      }
      for(let j=-10;j<=10;j++)for(let i=-10;i<=10;i++){
        if(hyp(i,j)*CELL<ar+1.5){
          const gi=Math.round((ax-WORLD_MIN)/CELL)+i,gj=Math.round((az-WORLD_MIN)/CELL)+j;
          if(gi>=0&&gj>=0&&gi<GN&&gj<GN)RDG[gj*GN+gi]=max(RDG[gj*GN+gi],.78)
        }
      }
    }

    // 5b. Navata processionale spezzata da Viale della Luna verso la Facciata (x = 319, 328, 337)
    const hSer=hAt(ax,az),naveX=[319,328,337],naveOff=8.8;
    for(let k=0;k<naveX.length;k++){
      const nx=naveX[k];
      for(const s of[-1,1]){
        const nz=az+s*naveOff,dy=hSer-hAt(nx,nz),m=M(nx,nz,s>0?PI:0,1,dy);
        const broken=k==1&&s<0;
        const h=broken?7.4:11.6;
        m.box(0,-1.8,0,2.35,5.4,2.35,DK);
        m.box(0,h*.5,0,1.65,h,1.65,ST);
        m.box(0,h+.25,0,2.0,.42,2.0,TR);
        buttress(m,0,-1.05,h*.72,.92,.95,DK,TR,-1);
        gothicWindow(m,0,5.2,.85,.42,2.2,.18,GLOW_MOON,DK,.84);
        if(!broken){
          m.cyl(0,h+.45,0,.62,.05,3.2,4,SL);
          m.em=.85;m.blob(0,h+3.75,0,.16,GLOW_MOON,1.6);m.em=0;
          wallBanner(m,0,8.2,.9,1.1,3.6,BAN_VAEL,BAN_SILV,.48)
        }
        if(safe(nx,nz,1.1)){cBox(nx,nz,1.0,1.0,0,h+max(0,dy)+1);mapTowers.push({x:nx,z:nz,r:1.1})}
        occ(nx,nz,3.2,.52);
        // Arcate laterali longitudinali tra un pilastro e il successivo
        if(k<naveX.length-1){
          const mx=(nx+naveX[k+1])*.5,am=M(mx,nz,0,1,hSer-hAt(mx,nz));
          gothicArchSpan(am,naveX[k+1]-nx-1.2,6.4,2.4,.78,ST,TR,k==0&&s<0);
          if(!(k==0&&s<0))am.box(0,9.0,0,naveX[k+1]-nx,.55,1.05,TR)
        }
      }
      // Volte ogivali aeree trasversali sopra il viale (una spezzata, due solenni)
      const vm=M(nx,az,PI*.5,1,hSer-hAt(nx,az));
      gothicArchSpan(vm,naveOff*2-1.2,9.2,4.4,.95,ST,TR,k==1);
      if(k==0)LIGHTS.push({x:nx,y:hAt(nx,az)+8.8,z:az,r:15,c:[.42,.74,1.38],sub:1})
    }

    // 5c. Facciata a doppia torre campanaria all'ingresso della Cattedrale (x = 345.5, z = -15 ± 8.6)
    const fx=ax-20.5,fOff=8.6;
    for(const s of[-1,1]){
      const fz=az+s*fOff,m=M(fx,fz,0);
      m.box(0,.8,0,4.3,2.0,4.3,DK);
      m.box(0,8.2,0,3.6,14.8,3.6,ST);
      for(const y of[5.2,10.8,15.6])m.box(0,y,0,4.0,.42,4.0,TR);
      // Contrafforti angolari
      for(const bx of[-1.65,1.65])for(const bz of[-1.65,1.65])m.box(bx,6.2,bz,.75,12.4,.75,DK,.9);
      // Finestre gotiche lunari a est e ovest
      gothicWindow(m,-1.84,7.6,0,.78,3.2,.24,GLOW_MOON,DK,.9);
      gothicWindow(m,1.84,7.6,0,.78,3.2,.24,GLOW_MOON,DK,.88);
      // Cella campanaria aperta + guglia d'ardesia e falce di luna
      for(const bx of[-1.25,1.25])for(const bz of[-1.25,1.25])m.box(bx,17.2,bz,.62,3.0,.62,TR);
      m.box(0,18.85,0,3.6,.48,3.6,TR);
      m.cyl(0,19.1,0,1.75,.06,5.2,4,SL);
      m.em=.92;m.blob(0,24.4,0,.28,GLOW_MOON,1.5);m.em=0;
      wallBanner(m,-1.95,12.6,0,1.45,5.0,BAN_VAEL,BAN_SILV,-.65);
      if(safe(fx,fz,1.9)){cBox(fx,fz,1.95,1.95,0,22);mapTowers.push({x:fx,z:fz,r:2.4})}
      occ(fx,fz,5.2,.6)
    }
    // Portale ogivale aereo e rosone lunare spezzato tra le due torri (passaggio a terra 100% libero)
    {
      const pm=M(fx,az,PI*.5);
      gothicArchSpan(pm,fOff*2-3.2,8.4,4.8,1.15,ST,TR,false);
      pm.box(0,13.6,0,fOff*2-2.6,1.3,1.8,ST);
      pm.box(0,14.4,0,fOff*2-2.2,.35,2.0,TR);
      // Frontone spezzato + rosone luminoso in quota
      pm.box(-4.2,16.1,0,4.6,3.2,1.3,ST,.72,1);
      pm.box(4.6,15.6,0,3.8,2.4,1.3,ST,.65,1);
      for(let i=0;i<10;i++){
        if(i==2||i==3)continue;
        const a=i*TAU/10,b=(i+1)*TAU/10;
        pm.limb([cos(a)*2.1,16.5+sin(a)*2.1,0],[cos(b)*2.1,16.5+sin(b)*2.1,0],.2,.2,5,TR)
      }
      pm.em=.88;pm.cyl(0,16.5,0,1.55,1.55,.22,10,GLOW_MOON);pm.em=0;
      pm.box(0,16.5,0,.18,3.2,.32,DK);pm.box(0,16.5,0,3.2,.18,.32,DK);
      LIGHTS.push({x:fx,y:hAt(fx,az)+12.5,z:az,r:17,c:[.42,.74,1.45],sub:1})
    }

    // 5d. Abside spezzata a due piani con archi rampanti esterni (r = 21.6 e r = 25.8)
    const bays=14,R1=21.6,R2=25.8;
    const bayPos=(i,R)=>[ax+cos(i*TAU/bays)*R,az+sin(i*TAU/bays)*R];
    const openBay=i=>abs(angDiff(i*TAU/bays,PI))<.45||i===0;
    for(let i=0;i<bays;i++){
      if(openBay(i))continue;
      const a=i*TAU/bays,[px,pz]=bayPos(i,R1),[ox,oz]=bayPos(i,R2);
      const isEast=i===0||i===1||i===bays-1;
      const ruined=!isEast&&(i%3===1);
      const h=isEast?15.2:ruined?8.6:13.2;
      const pm=M(px,pz,-a+PI*.5);
      pm.box(0,.5,0,2.3,1.4,2.3,DK);
      pm.cyl(0,1.1,0,.86,.72,h-1.1,8,ST);
      for(const y of[1.6,6.8,min(h,11.6)])pm.box(0,y,0,1.95,.34,1.95,TR);
      if(!ruined){
        pm.box(0,h+.35,0,2.1,.55,2.1,TR);
        pm.cyl(0,h+.65,0,.78,.04,3.4,4,SL);
        pm.em=.84;pm.blob(0,h+4.15,0,.17,GLOW_MOON,1.6);pm.em=0;
        if(i%2===0)wallBanner(pm,0,9.4,-1.0,1.2,4.2,BAN_VAEL,BAN_SILV,-.52)
      }else{
        pm.box(0,h+.2,0,1.65,.75,1.65,ST,.65)
      }
      cCirc(px,pz,1.08,h+1);occ(px,pz,3.2,.56);mapTowers.push({x:px,z:pz,r:1.15});

      // Pilastro esterno e arco rampante gotico (flying buttress)
      const om=M(ox,oz,-a+PI*.5);
      const oh=ruined?6.2:9.6;
      om.box(0,oh*.5-.4,0,1.8,oh+.8,2.1,DK);
      om.box(0,oh+.15,0,2.05,.38,2.3,TR);
      om.cyl(0,oh+.35,0,.68,.04,2.6,4,SL);
      om.limb([0,oh-.8,-1.0],[0,min(h-1.0,11.4),-(R2-R1)+.8],.44,.38,5,ST);
      om.limb([0,oh-2.8,-1.0],[0,min(h-3.2,8.4),-(R2-R1)+.8],.32,.30,5,TR);
      cCirc(ox,oz,1.05,oh+1);occ(ox,oz,2.8,.48);

      // Arcata a due ordini verso il pilastro successivo
      const ni=(i+1)%bays;
      if(!openBay(ni)){
        const [nx,nz]=bayPos(ni,R1),len=hyp(nx-px,nz-pz),mid=(i+.5)*TAU/bays;
        const am=M((px+nx)*.5,(pz+nz)*.5,-mid+PI*.5);
        gothicArchSpan(am,len-1.3,5.8,2.4,.85,ST,TR,ruined&&ni%3===1);
        if(!ruined){
          am.box(0,8.55,0,len,.52,1.1,TR);
          // Triforio superiore con finestre lunari illuminate
          am.box(0,10.6,0,len,3.5,.88,ST);
          gothicWindow(am,0,10.6,-.48,1.15,2.2,.2,GLOW_MOON,DK,.84);
          gothicWindow(am,0,10.6,.48,1.15,2.2,.2,GLOW_MOON,DK,.84);
          am.box(0,12.55,0,len,.48,1.15,TR)
        }
        // Muretto basso di chiusura dietro l'arcata (fuori dal disco r=19)
        const wx=(px+nx)*.5+cos(mid)*1.3,wz=(pz+nz)*.5+sin(mid)*1.3;
        wall(px+cos(a)*1.3,pz+sin(a)*1.3,nx+cos(ni*TAU/bays)*1.3,nz+sin(ni*TAU/bays)*1.3,ruined?2.8:4.4,.95,DK,{br:.22,low:1});
        occ(wx,wz,2.4,.42)
      }
    }

    // 5e. Grande Abside Orientale con Rosone Lunare Monumentale dietro Serin (x = ax + 22.8, z = az)
    {
      const ex=ax+22.8,em=M(ex,az,-PI*.5);
      // Parete absidale solenne + due guglie del coro
      em.box(0,8.2,0,12.8,17.2,2.0,ST);
      em.box(0,17.0,0,13.6,.6,2.3,TR);
      em.box(0,19.4,0,8.2,4.4,1.7,ST,.52,1);
      for(const s of[-1,1]){
        em.box(s*6.4,9.2,0,2.6,19.2,2.6,DK);
        em.box(s*6.4,19.0,0,3.0,.5,3.0,TR);
        em.cyl(s*6.4,19.25,0,1.25,.05,4.8,4,SL);
        em.em=.9;em.blob(s*6.4,24.2,0,.24,GLOW_MOON,1.6);em.em=0;
        wallBanner(em,s*4.2,10.8,1.08,1.45,5.2,BAN_VAEL,BAN_SILV,.6);
        mapTowers.push({x:ex,z:az+s*6.4,r:1.8})
      }
      // Grande Rosone Lunare luminoso (r = 3.4 m) al centro dell'abside
      const ry=11.4;
      for(let i=0;i<16;i++){
        const a=i*TAU/16,b=(i+1)*TAU/16;
        em.limb([cos(a)*3.4,ry+sin(a)*3.4,1.06],[cos(b)*3.4,ry+sin(b)*3.4,1.06],.34,.34,5,TR);
        em.limb([cos(a)*3.4,ry+sin(a)*3.4,-1.06],[cos(b)*3.4,ry+sin(b)*3.4,-1.06],.34,.34,5,TR)
      }
      em.em=.95;
      em.push(0,ry,0,PI*.5,0,0).cyl(0,-1.05,0,3.1,3.1,2.1,16,GLOW_MOON);em.pop();
      em.em=0;
      for(let i=0;i<4;i++){
        em.push(0,ry,0,0,0,i*PI/4);
        em.box(0,0,1.12,.22,6.5,.22,DK);
        em.box(0,0,-1.12,.22,6.5,.22,DK);
        em.pop()
      }
      // Grande falce di luna scolpita sopra il frontone del coro
      for(let i=0;i<8;i++){
        const a=-PI*.75+i*PI*1.5/8,b=-PI*.75+(i+1)*PI*1.5/8;
        em.limb([cos(a)*2.2,22.2+sin(a)*2.2,0],[cos(b)*2.2,22.2+sin(b)*2.2,0],.30,.24,5,MB)
      }
      cBox(ex,az,1.2,7.4,0,20);
      mapWalls.push({x0:ex,z0:az-7,x1:ex,z1:az+7,th:2.2});
      LIGHTS.push({x:ex-3.2,y:hAt(ex,az)+10.5,z:az,r:20,c:[.48,.78,1.55],sub:1});
      LIGHTS.push({x:ex-3.5,y:hAt(ex,az)+3.5,z:az,r:16,c:[.38,.66,1.35],sub:1})
    }
  }

  /* =========================================================================
     6. ABBAZIA DEL GIURAMENTO (3° Sigillo · I Tre Giurati a (-166, 360))
        Completa le arcate interne di 2e_oath.js con chiostro d'accesso,
        antiporta a doppia torre, cinta monastica e i Tre Campanili dei Giurati.
     ========================================================================= */
  function buildOathAbbey(){
    if(WORLD_MIN>-480||!ARENAS.triad)return;
    const {x:ax,z:az,r:ar}=ARENAS.triad;
    const ST=0x81716a,DK=0x4a3d3b,TR=0xb7a088,BR=0xb87e38,IR=0x483633;
    const JCOL=[0x712438,0xd7b873,0x431d52]; // Varen (cremisi), Liora (oro), Kael (viola)
    const safe=(x,z,rad)=>hyp(x-ax,z-az)>26.2&&hyp(x+108,z-366)>5.0&&hyp(x+141,z-360)>4.2&&hyp(x+166,z-386)>4.8&&roadAt(x,z)[0]>rad+3.5;

    // 6a. Chiostro esterno e galleria dei pellegrini lungo la via da (-110, 360) verso (-166, 360)
    const hAbb=hAt(ax,az),cloX=[-118,-126,-134],cloOff=8.8;
    for(let k=0;k<cloX.length;k++){
      const cx=cloX[k];
      for(const s of[-1,1]){
        const cz=az+s*cloOff,dy=hAbb-hAt(cx,cz),m=M(cx,cz,s>0?PI:0,1,dy);
        m.box(0,-2.0,0,2.35,5.8,2.35,DK);
        m.box(0,4.6,0,1.55,8.4,1.55,ST);
        m.box(0,8.95,0,1.95,.42,1.95,TR);
        buttress(m,0,-1.0,6.2,.88,.95,DK,TR,-1);
        m.cyl(0,9.15,0,.55,.04,2.4,4,IR);
        m.em=.82;m.blob(0,11.65,0,.15,GLOW_GOLD,1.6);m.em=0;
        wallBanner(m,0,6.8,.86,1.05,3.4,JCOL[(k+(s>0?1:0))%3],BR,.46);
        if(safe(cx,cz,1.05)){cBox(cx,cz,.95,.95,0,10+max(0,dy));mapTowers.push({x:cx,z:cz,r:1.05})}
        occ(cx,cz,3.0,.52);
        // Arcate del chiostro che collegano i pilastri lungo il viale
        if(k<cloX.length-1){
          const mx=(cx+cloX[k+1])*.5,am=M(mx,cz,0,1,hAbb-hAt(mx,cz));
          gothicArchSpan(am,abs(cloX[k+1]-cx)-1.2,5.6,2.2,.75,ST,TR,false);
          am.box(0,8.1,0,abs(cloX[k+1]-cx),.48,1.05,TR);
          // Falda di tetto spiovente da chiostro sul lato esterno
          am.push(0,8.9,s*1.2,-s*.42,0,0);
          am.box(0,0,0,abs(cloX[k+1]-cx)+.4,.28,2.8,DK);
          am.pop()
        }
      }
      // Archi aerei ogivali sul viale dei pellegrini
      const vm=M(cx,az,PI*.5,1,hAbb-hAt(cx,az));
      gothicArchSpan(vm,cloOff*2-1.4,7.8,3.8,.88,ST,TR,k==1);
      if(k==0)LIGHTS.push({x:cx,y:hAt(cx,az)+7.5,z:az,r:15,c:[1.3,.74,.32],sub:1})
    }

    // 6b. Antiporta monumentale dell'Abbazia a doppia torre (x = -135.5, z = 360 ± 8.8)
    const gx=ax+30.5,gOff=8.8;
    for(const s of[-1,1]){
      const gz=az+s*gOff,m=M(gx,gz,0);
      m.box(0,.8,0,4.2,2.0,4.2,DK);
      m.box(0,7.4,0,3.5,13.4,3.5,ST);
      for(const y of[4.8,9.8,14.2])m.box(0,y,0,3.9,.42,3.9,TR);
      for(const bx of[-1.6,1.6])for(const bz of[-1.6,1.6])m.box(bx,5.8,bz,.72,11.6,.72,DK,.9);
      gothicWindow(m,1.8,7.2,0,.74,2.8,.22,GLOW_GOLD,DK,.9);
      gothicWindow(m,-1.8,7.2,0,.74,2.8,.22,GLOW_GOLD,DK,.88);
      // Cella campanaria + campana di bronzo + cuspide in ferro
      for(const bx of[-1.2,1.2])for(const bz of[-1.2,1.2])m.box(bx,15.8,bz,.58,2.8,.58,TR);
      m.cyl(0,15.3,0,.76,.34,1.15,8,BR);
      m.box(0,17.35,0,3.5,.46,3.5,TR);
      m.cyl(0,17.6,0,1.7,.05,4.6,4,IR);
      m.em=.86;m.blob(0,22.3,0,.22,GLOW_GOLD,1.6);m.em=0;
      wallBanner(m,1.9,11.8,0,1.4,4.8,s>0?JCOL[0]:JCOL[2],BR,.62);
      if(safe(gx,gz,1.9)){cBox(gx,gz,1.9,1.9,0,20);mapTowers.push({x:gx,z:gz,r:2.3})}
      occ(gx,gz,5.0,.58)
    }
    // Ponte merlato e stemma tripartito sospesi sopra l'ingresso (passaggio libero sotto!)
    {
      const pm=M(gx,az,PI*.5);
      gothicArchSpan(pm,gOff*2-3.2,8.0,4.2,1.1,ST,TR,false);
      pm.box(0,12.6,0,gOff*2-2.6,1.6,2.1,ST);
      pm.box(0,13.55,0,gOff*2-2.2,.36,2.3,TR);
      for(let i=-4;i<=4;i++)pm.box(i*1.65,14.25,0,.85,1.0,2.2,ST);
      // Tre medaglioni d'ottone dei Giurati sul fronte est
      for(let k=-1;k<=1;k++){
        pm.push(k*2.3,12.6,1.14,0,0,PI*.25);
        pm.box(0,0,0,.95,.95,.14,BR);
        pm.em=.88;pm.box(0,0,.08,.56,.56,.08,GLOW_GOLD);pm.em=0;
        pm.pop()
      }
      LIGHTS.push({x:gx,y:hAt(gx,az)+11.5,z:az,r:17,c:[1.35,.78,.34],sub:1})
    }

    // 6c. I Tre Campanili monumentali dei Giurati (r = 30.2, allineati a i = 4, 12, 20 di 2e_oath.js)
    const campIdx=[4,12,20],Rcamp=30.2,Rinn=23.5;
    for(let c=0;c<3;c++){
      const i=campIdx[c],a=i*TAU/24;
      const cx=ax+sin(a)*Rcamp,cz=az+cos(a)*Rcamp;
      const main=c===1,H=main?16.4:14.2,sh=main?5.0:4.4;
      const m=M(cx,cz,a);
      // Basamento massiccio + corpo torre + contrafforti
      m.box(0,.9,0,4.9,2.4,4.9,DK);
      m.box(0,H*.5+.8,0,4.1,H,4.1,ST);
      for(const y of[5.2,10.2,H+.7])m.box(0,y,0,4.55,.46,4.55,TR);
      for(const bx of[-1.9,1.9])for(const bz of[-1.9,1.9])m.box(bx,H*.45,bz,.82,H*.9,.82,DK,.9);
      // Vetrate gotiche ambrate sui lati interno ed esterno
      gothicWindow(m,0,7.6,-2.1,.92,3.4,.26,GLOW_GOLD,DK,.92);
      gothicWindow(m,0,7.6,2.1,.92,3.4,.26,GLOW_GOLD,DK,.88);
      if(main)gothicWindow(m,0,13.0,-2.1,.82,2.8,.24,GLOW_GOLD,DK,.92);
      // Cella campanaria aperta con grande campana di bronzo
      const by=H+1.0;
      for(const bx of[-1.45,1.45])for(const bz of[-1.45,1.45])m.box(bx,by+1.6,bz,.68,3.4,.68,TR);
      m.box(0,by+3.45,0,4.1,.52,4.1,TR);
      m.cyl(0,by+.85,0,1.15,.52,1.75,10,BR);
      m.cyl(0,by+.72,0,1.28,1.18,.22,10,TR);
      m.blob(0,by+.55,0,.28,IR,1.4);
      // Cuspide slanciata + stendardo del Giurato
      m.cyl(0,by+3.7,0,1.95,.06,sh,4,IR);
      m.em=.9;m.blob(0,by+3.8+sh,0,.26,GLOW_GOLD,1.6);m.em=0;
      wallBanner(m,0,12.2,-2.2,1.65,5.6,JCOL[c],BR,-.65);
      // Doppi archi rampanti verso il pilastro alto di 2e_oath.js a r = 23.5
      const span=Rcamp-Rinn-.8;
      m.limb([0,13.6,-1.9],[0,10.8,-span-1.2],.48,.42,5,ST);
      m.limb([0,9.4,-1.9],[0,7.2,-span-1.2],.36,.32,5,TR);
      cBox(cx,cz,2.2,2.2,-a,H+6);occ(cx,cz,6.2,.65);mapTowers.push({x:cx,z:cz,r:2.8});
      LIGHTS.push({x:cx-sin(a)*3.5,y:hAt(cx,cz)+by+1.2,z:cz-cos(a)*3.5,r:18,c:[1.3,.74,.32],sub:1})
    }

    // 6d. Cinta monastica esterna con contrafforti e finestre (r = 29.8, aperta a Est e a Sud per strade e memorie!)
    const segs=18,Rw=29.8;
    const wPos=i=>[ax+sin(i*TAU/segs)*Rw,az+cos(i*TAU/segs)*Rw];
    // Lascia aperti i settori Est (intorno a a = PI/2, via dei pellegrini + mem_triad_pact)
    // e Sud (intorno a a = 0, mem_triad_choir a (-166, 386))
    const wallOpen=i=>{
      const a=i*TAU/segs;
      return abs(angDiff(a,0))<.58||abs(angDiff(a,PI*.5))<.52
    };
    for(let i=0;i<segs;i++){
      const ni=(i+1)%segs;
      if(wallOpen(i)||wallOpen(ni))continue;
      const [x0,z0]=wPos(i),[x1,z1]=wPos(ni);
      const mx=(x0+x1)*.5,mz=(z0+z1)*.5;
      if(!safe(mx,mz,1.6))continue;
      const tall=i>=7&&i<=11;
      const h=tall?7.8:5.6;
      wall(x0,z0,x1,z1,h,1.25,ST,{cren:tall?1:0,br:tall?.14:.26});
      dressWall(x0,z0,x1,z1,h,1.25,{col:ST,dk:DK,trim:TR,face:1,windows:1,banners:tall?1:0,glow:GLOW_GOLD,ban:JCOL[i%3],bTrim:BR,step:10})
    }
  }

  buildCitadel();
  buildVaelRuins();
  buildChapel();
  buildLandmarks();
  buildLunarCathedral();
  buildOathAbbey();
}
