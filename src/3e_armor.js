/* ===== ARMATURE COMBINABILI DEL GIOCATORE (6 COMPLETI + PELLEGRINO) =====
   Definisce armorStyle(parts, base) per comporre testa, busto e gambe in modo
   indipendente su human(o) preservando arma, scudo, faretra, mantello e sigillo. */
function armorStyle(parts,base){
  const [hId='plain',cId='plain',lId='plain']=parts||[];
  const o={...base};
  if(hId=='plain'&&cId=='plain'&&lId=='plain')return o;

  const HEAD={
    reed:{helm:'hood',hood:0x2d4a3a,headMetal:0xa89b62,eye:0x86f5b0},
    iron:{helm:'full',headMetal:0x7e7b82,plume:0xd4963a,eye:0xffbe4a},
    moon:{helm:'hood',hood:0x23325c,headMetal:0xb8ccf0,eye:0x98d4ff},
    thorn:{helm:'hood',hood:0x3d2824,headMetal:0x8d7b6c,eye:0xff9a52},
    coal:{helm:'horn',headMetal:0x4b4046,eye:0xff661c},
    frost:{helm:'cap',headMetal:0x9fc5de,eye:0xa6f6ff}
  };
  const CHEST={
    reed:{cloth:0x243b30,armor:0x3f5e48,metal:0xa89b62,plate:0,pad:.09,w:.97},
    iron:{cloth:0x2b292e,armor:0x55525a,metal:0x8e8a92,plate:1,pad:.17,w:1.14},
    moon:{cloth:0x1e284a,armor:0x334778,metal:0xb8ccf0,plate:0,pad:.1,w:.98},
    thorn:{cloth:0x33241f,armor:0x54382c,metal:0x9c8872,plate:0,pad:.12,w:1.0},
    coal:{cloth:0x241619,armor:0x422a2d,metal:0x6e4a44,plate:1,pad:.16,w:1.12},
    frost:{cloth:0x1f354a,armor:0x587f9c,metal:0xc4e4f5,plate:1,pad:.13,w:1.04}
  };
  const LEGS={
    reed:{skirt:0x294435,legStyle:{cloth:0x23382e,metal:0x9e925b,boot:0x2c2a21,plate:0}},
    iron:{skirt:0x3a3538,legStyle:{cloth:0x2c2a2f,metal:0x8e8a92,boot:0x423e45,plate:1}},
    moon:{skirt:0x243460,legStyle:{cloth:0x1d2748,metal:0xb8ccf0,boot:0x253052,plate:0}},
    thorn:{skirt:0x3d2522,legStyle:{cloth:0x2f211c,metal:0x96826d,boot:0x38241d,plate:0}},
    coal:{skirt:0x4a1919,legStyle:{cloth:0x241619,metal:0x6e4a44,boot:0x362226,plate:1}},
    frost:{skirt:0x2d4f6b,legStyle:{cloth:0x1e3448,metal:0xc4e4f5,boot:0x4a6f8c,plate:1}}
  };

  // Applica prima il busto, poi testa e gambe (preservando plain sugli slot non cambiati
  // e conservando sempre wp, off, shield, quiver, cape, sigil per single e multiplayer).
  if(CHEST[cId])Object.assign(o,CHEST[cId]);
  if(HEAD[hId])Object.assign(o,HEAD[hId]);
  else{o.helm=base.helm;o.hood=base.hood;o.headMetal=base.headMetal||base.metal}
  if(LEGS[lId])Object.assign(o,LEGS[lId]);
  else{o.skirt=base.skirt||base.cloth;o.legStyle={cloth:base.cloth,metal:base.metal,boot:base.boot||base.armor,plate:base.plate?1:0}}
  o.wp=base.wp;o.off=base.off;o.shield=base.shield?base.shield:0;
  o.quiver=base.quiver;o.cape=base.cape;o.sigil=base.sigil;

  const prevDetail=base.detail;
  const sp=(m,a,b,r,col,em=0)=>{m.em=em;m.limb(a,b,r,0,4,col);m.em=0};

  o.detail=function(m,op){
    if(prevDetail)prevDetail(m,op);
    const w=op.w||1;

    // --- DETTAGLI TESTA (osso 2) ---
    if(hId!='plain'){
      m.b=2;
      if(hId=='reed'){
        // Fascetta d'ottone e piuma di giunco sul lato del cappuccio
        m.box(0,.22,.02,.26,.042,.27,0xa89b62);
        sp(m,[.12,.22,-.04],[.24,.44,-.12],.024,0x66b87a);
        sp(m,[.13,.24,-.06],[.20,.39,-.15],.016,0x9be092,.45)
      }else if(hId=='iron'){
        // Cresta rinforzata con borchie d'ambra sull'elmo chiuso
        m.box(0,.30,-.01,.055,.11,.26,0x9e9aa2);
        m.em=.65;m.box(0,.34,.02,.03,.04,.20,0xffb844);m.em=0;
        for(const s of[-1,1])m.box(s*.13,.15,.03,.03,.12,.08,0xd4963a)
      }else if(hId=='moon'){
        // Mezzaluna d'argento luminosa sul cappuccio
        for(const s of[-1,1]){
          m.em=.85;
          m.limb([s*.04,.23,.11],[s*.15,.33,.09],.022,.015,4,0xc8deff);
          m.limb([s*.15,.33,.09],[s*.11,.46,.07],.015,.004,4,0x92c4ff);
          m.em=0
        }
      }else if(hId=='thorn'){
        // Rovi metallici ricurvi e maschera scura
        m.box(0,.07,.11,.15,.075,.04,0x2a1d1a);
        for(const s of[-1,1]){
          sp(m,[s*.10,.22,.02],[s*.22,.35,-.04],.024,0x6a5042);
          sp(m,[s*.14,.16,-.04],[s*.24,.24,-.12],.018,0x8d7b6c)
        }
      }else if(hId=='coal'){
        // Visiera chiusa in ferro nero, fessura ardente e punte infuocate sulle corna
        m.box(0,.07,.015,.195,.12,.22,0x342a2e);
        m.em=.92;
        m.box(0,.145,.132,.145,.024,.025,0xff661c);
        for(const s of[-1,1])sp(m,[s*.27,.27,.01],[s*.34,.49,.04],.022,0xff7a22,.9);
        m.em=0
      }else if(hId=='frost'){
        // Corona d'argento con velo di brina dietro la nuca e punte glaciali
        m.box(0,.07,-.105,.21,.24,.05,0x2b4b66);
        m.cyl(0,.19,0,.135,.142,.055,8,0xc4e4f5);
        for(let i=0;i<5;i++){
          const a=(i-2)*.52;
          sp(m,[sin(a)*.125,.23,cos(a)*.125],[sin(a)*.175,.43+(i==2?.08:0),cos(a)*.175],.024,0xa2f2ff,.85)
        }
      }
    }

    // --- DETTAGLI BUSTO (ossa 1, 3, 5) ---
    if(cId!='plain'){
      m.b=1;
      if(cId=='reed'){
        // Fibbia d'ottone sul petto e mantellina leggera di foglie/cuoio
        m.box(0,.46,.12,.38*w,.08,.07,0x2d4a3a);
        m.box(0,.34,.15,.11,.11,.03,0xa89b62);
        m.em=.55;m.blob(0,.34,.165,.028,0x7cf0a2);m.em=0
      }else if(cId=='iron'){
        // Gorgiera pesante, piastre rivettate e spallacci a doppia lamella
        m.cyl(0,.50,0,.20*w,.18*w,.09,8,0x8e8a92);
        m.box(0,.36,.155,.26*w,.24,.045,0x7e7b82);
        m.em=.6;m.box(0,.36,.18,.045,.18,.02,0xffb844);m.box(0,.40,.18,.18*w,.04,.02,0xffb844);m.em=0;
        for(const[b,s]of[[3,-1],[5,1]]){
          m.b=b;
          m.box(s*.05,.04,0,.20*w,.12,.22,0x8e8a92);
          m.box(s*.07,-.05,0,.17*w,.08,.19,0xd4963a)
        }
      }else if(cId=='moon'){
        // Stola cerimoniale e sigillo stellare sul petto
        for(const s of[-1,1])m.box(s*.11*w,.26,.14,.055,.38,.03,0xb8ccf0);
        m.em=.85;m.blob(0,.39,.155,.045,0x8fc8ff,1.2);m.em=0;
        for(let i=0;i<8;i++){
          const a=i*TAU/8,b=(i+1)*TAU/8;
          m.limb([cos(a)*.26,.46+sin(a)*.22,-.16],[cos(b)*.26,.46+sin(b)*.22,-.16],.014,.014,4,0xb8ccf0)
        }
      }else if(cId=='thorn'){
        // Bandoliera di pugnali da caccia e spine sulle spalle
        for(let i=-1;i<=1;i++)m.box(i*.08,.33+i*.05,.15,.026,.14,.026,0xb8b2a8);
        for(const[b,s]of[[3,-1],[5,1]]){
          m.b=b;
          sp(m,[s*.04,.06,0],[s*.16,.18,-.04],.028,0x6e5344);
          sp(m,[s*.05,.02,.04],[s*.16,.08,.10],.022,0x9c8872)
        }
      }else if(cId=='coal'){
        // Piastre di basalto sulle spalle e griglia di fornace ardente sul petto
        m.box(0,.36,.155,.22*w,.23,.035,0x2a1d20);
        m.em=.92;
        for(const s of[-1,0,1])m.box(s*.06*w,.36,.172,.022,.19,.02,s==0?0xff9430:0xff5818);
        m.em=0;
        for(const s of[-1,1]){
          sp(m,[s*.20*w,.46,-.04],[s*.34*w,.68,-.10],.065,0x2a1d20);
          sp(m,[s*.22*w,.46,0],[s*.33*w,.64,-.06],.02,0xff6c20,.9)
        }
      }else if(cId=='frost'){
        // Gemma di cristallo romboidale sul petto e punte di brina sulle spalle
        m.em=.85;
        m.limb([0,.49,.165],[0,.24,.165],.01,.01,4,0xa6f6ff);
        m.limb([0,.47,.165],[.09*w,.365,.165],.016,.016,4,0xcaf9ff);
        m.limb([0,.47,.165],[-.09*w,.365,.165],.016,.016,4,0xcaf9ff);
        m.limb([.09*w,.365,.165],[0,.26,.165],.016,.016,4,0x8ae8ff);
        m.limb([-.09*w,.365,.165],[0,.26,.165],.016,.016,4,0x8ae8ff);
        m.blob(0,.365,.17,.034,0xd8fbff);
        m.em=0;
        for(const s of[-1,1])sp(m,[s*.21*w,.46,-.04],[s*.33*w,.64,-.10],.042,0x9eeeff,.78)
      }
    }

    // --- DETTAGLI GAMBE (ossa 0, 7, 8, 9, 10) ---
    if(lId!='plain'){
      if(lId=='reed'){
        for(const b of[8,10]){m.b=b;m.box(0,-.18,.045,.11*w,.05,.08,0xa89b62);m.box(0,-.28,.045,.11*w,.05,.08,0xa89b62)}
      }else if(lId=='iron'){
        m.b=0;m.box(0,-.14,.14,.18*w,.24,.05,0x8e8a92);
        for(const b of[8,10]){m.b=b;m.box(0,.02,.06,.12*w,.13,.07,0xd4963a);m.box(0,-.20,.055,.11*w,.24,.06,0x8e8a92)}
      }else if(lId=='moon'){
        m.b=0;m.em=.6;m.box(0,-.30,.155,.36*w,.035,.02,0x98d4ff);m.em=0;
        for(const b of[8,10]){m.b=b;m.box(0,-.16,.05,.09*w,.22,.04,0xb8ccf0)}
      }else if(lId=='thorn'){
        for(const[b,s]of[[8,-1],[10,1]]){m.b=b;sp(m,[s*.04,-.12,.04],[s*.13,-.05,.08],.02,0x8d7b6c);sp(m,[0,-.32,-.05],[0,-.33,-.14],.018,0x9c8872)}
      }else if(lId=='coal'){
        for(const b of[8,10]){m.b=b;m.em=.85;m.box(0,-.18,.055,.024,.24,.025,0xff6a1e);m.em=0}
      }else if(lId=='frost'){
        for(const b of[8,10]){m.b=b;m.em=.75;m.box(0,-.04,.06,.09*w,.09,.04,0xa2f2ff);m.box(0,-.20,.05,.03,.22,.03,0xa2f2ff);m.em=0}
      }
    }
  };

  return o
}
