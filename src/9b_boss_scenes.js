/* ===== REGIA 3D DEI BOSS PRINCIPALI: ULMARG, SERIN E RE ALDREN =====
   Fornisce bossFilm(id) al motore di regia cutscene. Coordinate in metri locali
   rispetto ai piedi del boss orientato verso +Z, FOV verticale in gradi (28..65). */

function bossFilm(id){
  if(id=='beast')return{
    title:'Ulmarg, Bestia del Muschio',
    sub:'Custode del Sigillo del Muschio · Palude di Morgh',
    shots:[
      {
        duration:2.6,
        from:[-6.4,1.45,7.8,  0.0,2.35,0.6, 42],
        to:  [-4.2,2.15,6.5,  0.0,2.75,0.8, 37],
        pose:'roar',start:.06,end:.26,
        glow:[.45,.72,.24],
        caption:'Il fango non basta a spegnere la brace dentro le ossa.'
      },
      {
        duration:2.4,
        from:[5.4,1.85,6.4,   0.0,2.7,0.7,  46],
        to:  [3.5,3.55,7.9,   0.0,3.2,1.0,  40],
        pose:'swipe',start:.12,end:.64,
        move:[0,-.45,0,.55],
        glow:[.58,.86,.28],
        caption:'Un tempo custodiva le radici dell’Albero.'
      },
      {
        duration:2.6,
        from:[-1.7,1.55,8.4,  0.0,3.6,0.9,  38],
        to:  [1.3,2.55,9.8,   0.0,4.05,0.7, 44],
        pose:'roar',start:.26,end:.76,
        glow:[.48,.92,.25],
        caption:'«Odore di brace… Portala via da me!»'
      },
      {
        duration:2.6,
        from:[0.7,2.45,8.8,   0.0,3.25,0.4, 44],
        to:  [0.0,3.35,13.0,  0.0,3.05,0.2, 52],
        pose:'roar',start:.76,end:1.0,
        glow:[.44,.78,.24]
      }
    ]
  };

  if(id=='serin')return{
    title:'Serin, Lama della Luna',
    sub:'Custode del Sigillo della Luna · Rovine di Vael',
    shots:[
      {
        duration:2.7,
        from:[-2.45,1.15,2.75, 0.0,1.18,0.0, 36],
        to:  [-1.55,1.52,2.95, 0.0,1.58,0.0, 34],
        pose:'sit',start:.95,end:0.0,
        glow:[.44,.66,1.0],
        caption:'Fra le rovine di Vael, Serin veglia sul suo re.'
      },
      {
        duration:2.4,
        from:[2.45,1.45,2.55,  0.05,1.82,0.2, 36],
        to:  [1.65,1.98,3.25,  0.08,2.10,0.25,40],
        pose:'invoke',start:.06,end:.46,
        glow:[.54,.78,1.0],
        caption:'Sul collo di Aldren, la sua lama tremò.'
      },
      {
        duration:2.5,
        from:[-1.9,1.28,4.25,  0.0,1.42,0.1, 42],
        to:  [1.75,1.46,3.95,  0.0,1.48,0.3, 38],
        pose:'spin',start:.16,end:.88,
        move:[0,-.75,0,.45],
        glow:[.60,.84,1.0],
        caption:'«Vuoi il Sigillo? Sii più crudele di me.»'
      },
      {
        duration:2.8,
        from:[0.55,1.28,3.2,   0.0,1.52,0.0, 38],
        to:  [-0.15,1.58,4.85, 0.0,1.48,0.0, 46],
        pose:'slash2',start:.52,end:1.0,
        glow:[.46,.70,1.0]
      }
    ]
  };

  if(id=='king')return{
    title:'Aldren, Re di Cenere',
    sub:'Il Sovrano del Rogo · Sala del Trono',
    shots:[
      {
        duration:2.9,
        from:[2.9,1.32,4.0,    0.0,1.72,0.0, 36],
        to:  [1.95,2.15,4.55,  0.0,2.55,0.0, 34],
        pose:'sit',start:.98,end:0.0,
        glow:[1.0,.46,.14],
        caption:'Da secoli il ferro gli brucia nelle mani.'
      },
      {
        duration:2.5,
        from:[-2.35,1.55,3.75, 0.0,2.15,0.15,34],
        to:  [-1.25,3.05,3.35, 0.0,3.08,0.05,32],
        pose:'invoke',start:.08,end:.48,
        glow:[1.0,.54,.18],
        caption:'«...Lira? No... un’altra ombra mandata da mia sorella.»'
      },
      {
        duration:2.6,
        from:[-3.7,2.25,5.6,   0.0,2.2,0.5,  44],
        to:  [2.9,1.75,5.35,   0.0,2.05,0.65,40],
        pose:'slam',start:.14,end:.68,
        move:[0,-.55,0,.7],
        glow:[1.0,.42,.10],
        caption:'«Non so più abbassare la spada. Aiutami.»'
      },
      {
        duration:3.0,
        from:[0.35,1.95,5.55,  0.0,2.58,0.0, 42],
        to:  [0.0,2.68,8.95,   0.0,2.65,0.0, 52],
        pose:'slam',start:.68,end:1.0,
        glow:[1.0,.48,.14]
      }
    ]
  };

  return null
}
