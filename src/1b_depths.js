/* Ogni sotterraneo ha un intervallo di coordinate separato. Così il gruppo
   può dividersi e chi ospita continua a simulare tutti gli incontri. */
const TILE=6;
const DEPTHS=[
  {id:'vesper',name:'Catacombe del Vespro',cx:768,entry:{x:-24,z:160,dir:1},
   fire:'Atrio del Vespro',boss:'oswin',reward:'talBell',secret:'talFang',
   clue:'Un filo d’aria passa sotto l’arazzo ricamato d’oro.',
   rows:[
    '########.....########',
    '########.....########',
    '########..B..##...t##',
    '########.....##..h.##',
    '########.....##....##',
    '##########.#####.####',
    '##########.#####A####',
    '###...##..g..###.####',
    '#t..!..P.........??S#',
    '###...##..L..###.####',
    '###.######.#####P####',
    '###....###.####...###',
    '###A##.###.####.k.###',
    '##.g.#.###.####h....#',
    '##....h###.#####.##.#',
    '##...#####D#####G##.#',
    '###.######.#####.##.#',
    '###..^.......^......#',
    '#########...#########',
    '#########...#########',
    '#########FO.#########'
   ]},
  {id:'glass',name:'Grotte di Vetro',cx:1024,entry:{x:118,z:54,dir:-1},cave:true,
   fire:'Soglia di Vetro',boss:'iriel',reward:'talPrism',secret:'talEcho',
   clue:'Segui il luccichio dorato. Dietro la cascata si nasconde una fenditura.',
   rows:[
    '##.....##############',
    '##.....##############',
    '##..B..#####...######',
    '##.....##d...m.....##',
    '##.....##.##...###.##',
    '####.####.###G####t##',
    '####...G..###.#######',
    '####P########...#####',
    '###..L####....!...###',
    '#S?..g......#...#.###',
    '###...###...##.##P###',
    '####.####...##.##.###',
    '####....##.###s...###',
    '#######A##.######.###',
    '##tm.##.##D#####...##',
    '##......##.#####.d.##',
    '##.g.#####.#####...##',
    '###.######....^...###',
    '###...^.....#########',
    '#########...#########',
    '#########.OF#########'
   ]},
  {id:'roots',name:'Radici del Rogo',cx:1280,entry:{x:233,z:136,dir:1},theme:'roots',
   fire:'Cuore delle Radici',boss:'malcor',reward:'talRoot',secret:'talMarrow',
   clue:'Tra le radici a ovest, una cortina di brace nasconde una nicchia intatta.',
   rows:[
    '##############.....##',
    '##############.....##',
    '########t..###..B..##',
    '#......#...###.....##',
    '#.c....##.####.....##',
    '#...##A##.######P##t#',
    '##.###.#...#####.##.#',
    '##.###......G..L.##.#',
    '##.#####.b.####.###.#',
    '##......##.###.c.##.#',
    '####.##.##.###.!....#',
    '####G##.##.###...####',
    '#S?..r#.##.####.#####',
    '###.....##.####...###',
    '###r..####.######A###',
    '####P#####D#####...##',
    '####.#####.#####.r.##',
    '####...^......^....##',
    '#########...#########',
    '#########...#########',
    '#########FO.#########'
   ]},
  {id:'ossuary',name:'Ossario del Gelo',cx:1536,entry:{x:112,z:-248,dir:1},cave:true,theme:'ossuary',
   fire:'Soglia dell’Ossario',boss:'soren',reward:'talRime',secret:'talShroud',
   clue:'A nord-est della navata, un velo di brina nasconde un sarcofago sigillato.',
   rows:[
    '########.....########',
    '########.....########',
    '#t..####..B..##S?..t#',
    '#...####.....####...#',
    '#..m####.....####.f.#',
    '##.#######.#######.##',
    '##.................##',
    '####.#####P#####.####',
    '####A####.L.####P####',
    '###...###.!.###...###',
    '#...f..P...m.G......#',
    '#.#...####.####.p.#.#',
    '#.##...###.###...##.#',
    '#.####^###.###^####A#',
    '#G###...##D##...###.#',
    '#.###.f.##.##.f.###.#',
    '#.......##.##.......#',
    '######.###.###.######',
    '######.........######',
    '#########...#########',
    '#########.OF#########'
   ]}
];
// B arena, F falò, O uscita, ? e S passaggio e reliquia, t pietra.
// D cancello, L leva, ! imboscata, ^ punte, A dardi, P pendolo, G getti.
const depthEnemies={g:'guard',h:'hollow',m:'mage',d:'drowned',r:'rootborn',c:'cinder',f:'frostkin',
  k:'knell',s:'facet',b:'tinder',p:'pall'};
const depthAt=x=>x>WORLD_MAX+80?DEPTHS.find(d=>abs(x-d.cx)<120):undefined;
const depthFloor=z=>max(0,z-51)*.18;
const secretTile=k=>k=='?'||k=='S';
for(const d of DEPTHS){
  d.mid=(d.rows.length-1)/2;d.span=(d.rows.length+3)*TILE;
  d.cells=[];d.traps=[];d.walls=[];d.grid=[];d.gateKey=d.id+'Gate';
  for(const [j,row] of d.rows.entries())for(const [i,k] of [...row].entries()){
    if(k=='#')continue;
    const c={k,i,j,x:d.cx+(i-d.mid)*TILE,z:(j-d.mid)*TILE};
    (d.grid[j]??=[])[i]=c;
    d.cells.push(c);
    if(k=='B')d.arena={x:c.x,z:c.z,r:13.6};
    if(k=='O')d.exit={x:c.x,z:c.z+1.9};
    if(k=='F')d.hearth={id:d.id,n:d.fire,x:c.x,z:c.z-4.3};
    if(k=='D')d.gate=c;
    if(k=='L')d.lever=c;
    if(k=='!')d.ambush=c;
    c.across=row[i-1]!='#'&&row[i+1]!='#';
    if('^APG'.includes(k)){
      c.offset=d.traps.length*1.35;d.traps.push(c)
    }
  }
  for(const c of d.cells){
    const {i,j}=c;
    c.links=[d.grid[j]?.[i-1],d.grid[j]?.[i+1],d.grid[j-1]?.[i],d.grid[j+1]?.[i]].filter(Boolean)
  }
}
// Risali il corridoio dalla destinazione fino alla prossima svolta del nemico.
function depthWaypoint(d,e,x,z){
  const from=depthTile(d,e.x,e.z),to=depthTile(d,x,z);
  if(!from||!to||from===to)return null;
  const queue=[to],seen=new Set(queue);
  if(!WF(d.gateKey)){
    if(to===d.gate||from===d.gate)return null;
    seen.add(d.gate)
  }
  for(const c of queue)for(const n of c.links){
    if(n===from)return c;
    if(!seen.has(n)){seen.add(n);queue.push(n)}
  }
  return null
}
function depthTile(d,x,z){
  return d.grid[Math.round(z/TILE)+d.mid]?.[Math.round((x-d.cx)/TILE)+d.mid]
}
function depthCell(d,x,z){return depthTile(d,x,z)?.k||'#'}
// Su una carta diversa si indica il passaggio per raggiungere la meta.
function chartTarget(point){
  if(!point)return;
  const here=depthAt(PL.x),there=depthAt(point.x);
  return here===there?point:{...point,...(here?here.exit:there.entry)}
}
