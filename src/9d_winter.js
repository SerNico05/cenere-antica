/* ===== REGIA 3D DEL FINALE II: L'ULTIMO INVERNO =====
   Fornisce winterFilm() al motore 9a_films.js.
   Inizia nella Sala del Trono (hero disarmato al centro, +Z verso il cortile)
   e stacca alla Cappella del Risveglio (set:'chapel', origine su Nera a 4.6,177.5,
   falò spento a -4.6,0,-1.5 e Cappella verso +Z). */

function winterFilm(){
  return{
    title:'L’Ultimo Inverno',
    sub:'Finale II',
    shots:[
      {
        duration:3.2,
        hour:18.6,
        from:[-2.15,1.52,3.25, -0.12,1.22,0.0,  42],
        to:  [-1.45,0.68,2.25, -0.44,0.22,0.36, 36],
        pose:'invoke',start:.78,end:1.0,
        caption:'La lama scivola nella polvere. Basta fuoco.'
      },
      {
        duration:3.2,
        hour:19.4,
        from:[-1.8,1.65,4.6,   0.0,1.65,-4.5,  44],
        to:  [-2.8,3.55,7.8,   0.0,2.55,-9.5,  52],
        move:[0,.2,0,2.3],
        caption:'L’Albero tace. Scende la prima neve vera.'
      },
      {
        duration:3.1,
        set:'chapel',
        hour:21.4,
        yaw:-1.88,
        from:[-6.4,1.02,-2.4, -2.4,0.75,-0.8,  42],
        to:  [-2.9,1.38,1.85, -0.1,1.15,0.0,   36],
        pose:'sit',start:0.0,end:.66,
        caption:'Alla Cappella si spegne anche il primo falò.'
      },
      {
        duration:3.4,
        set:'chapel',
        hour:22.0,
        yaw:-1.65,
        from:[-2.05,1.08,1.85, 0.0,1.05,0.0,   36],
        to:  [1.45,1.35,2.25,  0.0,1.08,0.0,   38],
        pose:'sit',start:.66,end:.96,
        dissolve:[.22,.84],
        caption:'Finalmente il freddo sembra gentile.'
      },
      {
        duration:3.5,
        set:'chapel',
        hour:22.4,
        dissolve:[-1,0],
        from:[-3.4,1.35,-5.6, -3.8,2.2,10.0,   46],
        to:  [-4.4,3.35,-10.4,-4.4,2.8,14.0,   54]
      }
    ]
  }
}
