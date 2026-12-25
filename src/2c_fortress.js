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

  buildCitadel();
  buildVaelRuins();
  buildChapel();
  buildLandmarks();
}
