/* ===== MODELLI 3D DEL BESTIARIO (FASE 4: 11 NUOVI NEMICI DEDICATI) =====
   Usa human()/quad() di 3_actors.js tramite l'hook o.detail(m,o) per aggiungere
   dettagli scultorei dedicati sulle ossa del rig. */
(()=>{
  const mkH=(o,detail)=>human({...o,detail});
  const mkQ=(o,detail)=>quad({...o,detail});
  const spike=(m,a,b,r,col,em=0)=>{m.em=em;m.limb(a,b,r,0,4,col);m.em=0};

  Object.assign(MESH,{
      // 1. Spada Votiva (Memoriale delle Ventidue Spade): elmo crestato, scudo cremisi votivo
      votive:mkH({
        cloth:0x352527,armor:0x584c47,metal:0xb89652,skin:0x8c7b6a,
        helm:'full',plate:1,pad:.14,wp:'sword',shield:0x7c2020,
        cape:0x7e2124,skirt:0x591c1e,plume:0xd6a64d,eye:0xffcf66,sigil:0xe0b458
      },(m,o,w)=>{
        m.b=2;
        for(const s of[-1,1])spike(m,[s*.11,.22,.02],[s*.22,.42,-.04],.032,0xc89f4e);
        m.b=1;
        for(const s of[-1,1])m.limb([s*.11,.46,.15],[s*-.08,.22,.15],.018,.014,4,0xd6a84f);
        m.b=12;
        m.em=.55;m.box(0,.02,.09,.12,.36,.02,0xe8bc5c);m.box(0,.12,.09,.30,.055,.02,0xe8bc5c);m.em=0
      }),

      // 2. Verro del Muschio (Santuario delle Radici Marce · Ulmarg): quadrupede con grandi zanne e spore
      bogtusk:mkQ({
        c:0x41492f,d:0x292f1d,eye:0xc6ff4d,moss:1,mane:1,k:1.28
      },(m,o,k)=>{
        m.b=0;
        m.blob(0,.18,.28,.22,0x4f6132,.8,.18);
        for(let i=0;i<5;i++){
          m.em=.85;m.blob((i%2?1:-1)*.16,.24,.34-i*.18,.045,0x9cff44,1.1,.08);m.em=0
        }
        m.b=2;
        // Grandi zanne ricurve d'avorio ai lati del grugno
        for(const s of[-1,1]){
          m.limb([s*.09,-.03,.24],[s*.24,.04,.38],.042,.03,5,0xe2d8bc);
          m.limb([s*.24,.04,.38],[s*.27,.24,.46],.03,.006,5,0xf2ead2)
        }
      }),

      // 3. Arciera del Rosone (Cattedrale Spezzata della Luna · Serin): diadema lunare e arco d'argento
      moonbow:mkH({
        cloth:0x222c47,armor:0x44527a,metal:0xb8c8e6,skin:0xc6cce0,
        helm:'hood',hood:0x2b385a,plate:1,pad:.09,wp:'bow',quiver:1,
        cape:0x324675,skirt:0x2a3554,eye:0x9bd2ff,sigil:0x9ec5ff
      },(m)=>{
        m.b=2;
        for(const s of[-1,1]){
          m.em=.85;
          m.limb([s*.05,.24,.10],[s*.16,.34,.08],.024,.016,4,0xc8ddff);
          m.limb([s*.16,.34,.08],[s*.12,.48,.06],.016,.004,4,0x98c4ff);
          m.em=0
        }
        m.b=12;
        m.em=.8;
        m.blob(0,-.62,-.12,.038,0x8fc0ff);m.blob(0,.62,-.12,.038,0x8fc0ff);
        m.em=0
      }),

      // 4. Penitente dei Giurati (Abbazia del Giuramento): gogna di ferro, catene e corona spinata
      penitent:mkH({
        cloth:0x381922,armor:0x534542,metal:0xb98c4a,skin:0x8a796b,
        helm:'full',plate:1,w:1.12,pad:.15,wp:'halb',
        cape:0x5e1e30,skirt:0x4b1a29,eye:0xffc25c,sigil:0xd4a44a
      },(m)=>{
        m.b=1;
        // Gogna di ferro sulle spalle con maglie pendenti
        m.box(0,.52,-.02,.76,.09,.12,0x2c2424);
        for(const s of[-1,1]){
          m.box(s*.35,.52,-.02,.12,.14,.15,0xb98c4a);
          for(let i=0;i<3;i++)m.box(s*.35,.38-i*.11,.02,.045,.085,.045,0x3a3030)
        }
        m.b=2;
        for(let i=0;i<6;i++){
          const a=i*TAU/6;
          spike(m,[cos(a)*.14,.26,sin(a)*.14],[cos(a)*.21,.37,sin(a)*.21],.018,0x423332)
        }
        m.b=11;
        m.em=.7;m.box(0,0,WP.halb.len-.36,.12,.12,.08,0xffbe52);m.em=0
      }),

      // 5. Zanna di Brina (Tana delle Zanne · Fenra): lupo pallido con cresta di ghiaccio
      rimefang:mkQ({
        c:0xb2c8dc,d:0x6d8ca8,eye:0x8cf4ff,mane:1,k:1.06
      },(m)=>{
        m.b=0;
        for(let i=0;i<6;i++){
          const z=.42-i*.17;
          spike(m,[0,.18,z],[(i%2?1:-1)*.08,.48-i*.03,z-.12],.048,0x8ae8ff,.75)
        }
        m.b=2;
        for(const s of[-1,1]){
          spike(m,[s*.05,-.03,.30],[s*.055,-.16,.34],.022,0xcbf8ff,.82);
          spike(m,[s*.08,.12,-.02],[s*.18,.28,-.10],.032,0x90e4ff,.65)
        }
        m.b=11;
        spike(m,[0,-.18,-.45],[0,-.24,-.66],.035,0xa8f0ff,.75)
      }),

      // 6. Spaccaroccia (Cava del Titano · Gorm): spallacci di roccia incatenati e maglio fessurato
      hewer:mkH({
        cloth:0x4b4640,armor:0x6a635a,metal:0x8e8679,skin:0x857c70,
        helm:'horn',w:1.25,plate:1,pad:.17,wp:'maul',
        skirt:0x3f3a34,eye:0xff9c3b
      },(m)=>{
        m.b=1;
        for(const s of[-1,1]){
          m.blob(s*.30,.50,-.02,.18,0x736c63,.82,.18);
          m.em=.85;m.box(s*.12,.36,.15,.03,.24,.03,0xff8b28);m.em=0
        }
        m.b=11;
        // Testa di pietra spaccata con venature incandescenti sul maglio
        m.blob(0,0,WP.maul.len-.04,.24,0x5f5952,1.1,.16);
        m.em=.9;m.box(0,0,WP.maul.len-.04,.35,.06,.35,0xff8e2c);m.em=0
      }),

      // 7. Astrolatra (Cerchio delle Sfere · Morwen): anelli d'astrolabio in bronzo e sfere viola
      orrery:mkH({
        cloth:0x2b1e42,armor:0x432f61,metal:0xd2a85c,skin:0xa89db8,
        helm:'hood',hood:0x2b1c45,plate:0,pad:.1,wp:'staff',orb:0xcf78ff,
        cape:0x3b255c,skirt:0x2c1d45,eye:0xdfa0ff,sigil:0xd48aff
      },(m)=>{
        m.b=1;
        // Due anelli d'astrolabio incrociati dietro le spalle con 3 astri viola
        for(let i=0;i<12;i++){
          const a=i*TAU/12,b=(i+1)*TAU/12;
          m.limb([cos(a)*.44,.48+sin(a)*.44,-.18],[cos(b)*.44,.48+sin(b)*.44,-.18],.018,.018,4,0xd2a85c);
          m.limb([cos(a)*.34,.48+sin(a)*.20,-.18+sin(a)*.26],[cos(b)*.34,.48+sin(b)*.20,-.18+sin(b)*.26],.014,.014,4,0xb88940)
        }
        for(let i=0;i<3;i++){
          const a=i*TAU/3+PI/6;
          m.em=.95;m.blob(cos(a)*.44,.48+sin(a)*.44,-.18,.048,0xd484ff);m.em=0
        }
        m.b=11;
        for(let i=0;i<8;i++){
          const a=i*TAU/8,b=(i+1)*TAU/8;
          m.limb([cos(a)*.18,sin(a)*.18,.88],[cos(b)*.18,sin(b)*.18,.88],.012,.012,4,0xd2a85c)
        }
      }),

      // 8. Portatore del Vespro (Catacombe del Vespro · Oswin): maglio-campana in bronzo
      knell:mkH({
        cloth:0x3f1822,armor:0x463d42,metal:0xc49a52,skin:0x766c5c,
        helm:'full',plate:1,w:1.12,pad:.15,wp:'maul',
        cape:0x6e1f2d,skirt:0x571a26,eye:0xffbe52,sigil:0xe5b254
      },(m)=>{
        m.b=2;
        m.box(0,.39,0,.04,.22,.04,0xc49a52);m.box(0,.42,0,.16,.04,.04,0xc49a52);
        m.b=11;
        // Campana funebre in bronzo innestata sulla testa del maglio
        const z=WP.maul.len-.04;
        m.cyl(0,-.18,z,.24,.12,.34,9,0xc89a4a);
        m.em=.82;m.cyl(0,-.20,z,.26,.24,.05,9,0xffcf64);m.em=0;
        m.blob(0,-.24,z,.075,0x2a2224)
      }),

      // 9. Scheggia Speculare (Grotte di Vetro · Iriel): doppie lame e cristalli riflettenti
      facet:mkH({
        cloth:0x1b344f,armor:0x3c6f82,metal:0xb8ecf2,skin:0x8edce6,
        helm:'full',plate:1,pad:.11,wp:'dual',off:'dual',
        cape:0x1c5970,skirt:0x1f405e,eye:0x9effff,plume:0x7cf5ff
      },(m)=>{
        m.b=1;
        for(const s of[-1,1]){
          spike(m,[s*.16,.46,-.06],[s*.34,.74,-.16],.052,0x82f0ff,.75);
          spike(m,[s*.18,.34,-.10],[s*.38,.48,-.22],.038,0xc4fbff,.85)
        }
        m.b=2;
        spike(m,[0,.22,-.02],[0,.46,-.08],.045,0xa8f8ff,.82);
        for(const b of[11,12]){
          m.b=b;m.em=.85;m.box(0,0,.32,.024,.045,.44,0x92f8ff);m.em=0
        }
      }),

      // 10. Seminatore di Brace (Radici del Rogo · Malcor): braciere a gabbia sulla schiena e turibolo
      tinder:mkH({
        cloth:0x2a1414,armor:0x4d2219,metal:0xa85b2c,skin:0x522e24,
        helm:'hood',hood:0x3c1814,plate:0,pad:.12,wp:'staff',orb:0xff5a18,
        cape:0x521b14,skirt:0x331514,eye:0xff7626
      },(m)=>{
        m.b=1;
        // Braciere di ferro carico di carboni accesi sulle spalle
        m.cyl(0,.28,-.22,.16,.20,.30,7,0x2a2020);
        m.em=.96;m.blob(0,.56,-.22,.14,0xff5e18,1.1,.16);m.em=0;
        for(const s of[-1,1])m.limb([s*.14,.32,-.16],[s*.18,.60,-.24],.02,.015,4,0xa85b2c);
        m.b=2;
        for(const s of[-1,1])spike(m,[s*.10,.22,.02],[s*.22,.40,.06],.032,0x3d2219);
        m.b=11;
        // Gabbia turibolo attorno alla sfera del bastone
        for(let i=0;i<4;i++){
          const a=i*PI/2;
          m.limb([cos(a)*.12,sin(a)*.12,.76],[cos(a)*.12,sin(a)*.12,1.00],.014,.014,4,0x342422)
        }
      }),

      // 11. Custode dei Feretri (Ossario del Gelo · Soren): corona di brina, lancia e scudo-feretro
      pall:mkH({
        cloth:0x1a2a3d,armor:0x486985,metal:0xbad9eb,skin:0xa8c6d8,
        helm:'crown',plate:1,w:1.08,pad:.14,wp:'spear',shield:0x2b455e,
        cape:0x243e59,skirt:0x1f334a,eye:0x94efff,sigil:0x96e4ff
      },(m)=>{
        m.b=2;
        for(let i=0;i<6;i++){
          const a=i*TAU/6;
          spike(m,[cos(a)*.13,.24,sin(a)*.13],[cos(a)*.18,.44,sin(a)*.18],.022,0x9eeeff,.78)
        }
        m.b=11;
        m.em=.8;spike(m,[0,0,WP.spear.len-.38],[0,0,WP.spear.len+.06],.055,0x9af4ff,.82);m.em=0;
        m.b=12;
        // Scudo funebre con cornice di ghiaccio e spuntoni di brina
        m.em=.65;m.box(0,.02,.09,.06,.56,.02,0xa2eeff);m.box(0,.14,.09,.36,.05,.02,0xa2eeff);m.em=0;
        for(const s of[-1,1])spike(m,[s*.21,.22,.06],[s*.26,.34,.08],.022,0xb2f2ff,.7)
      })
    });
})();
