/* ===== STORIA, ECHI, VIANDANTI E FINALI =====
   Modulo narrativo autonomo per Cenere Antica.
   Tutta la progressione vive in S.f così salvataggi e co-op restano compatibili. */
(()=>{

/* ---------- stile e contenitori DOM ---------- */
const css=document.createElement('style');
css.textContent=`
#st-whisp{max-width:min(740px,90vw);text-align:center;padding:10px 32px;pointer-events:none;opacity:0;transition:opacity .55s ease;background:linear-gradient(90deg,transparent,#090606d4 16%,#090606d4 84%,transparent);text-shadow:0 2px 6px #000}
#st-whisp:not(.on){display:none}
#st-whisp.on{opacity:1}
#st-whisp em{display:block;font-style:italic;font-size:clamp(15px,2vw,20px);line-height:1.4;color:#efe3c6;letter-spacing:.02em}
#st-whisp small{display:block;margin-top:4px;font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#c9a66b}
@media(max-height:560px){#st-whisp{padding:6px 22px}#st-whisp em{font-size:14px}}
#st-epi{display:block;font-size:15px;font-style:italic;letter-spacing:.04em;color:#cbb88c;margin-top:10px;opacity:.92;text-shadow:0 1px 4px #000}
#st-cin{position:fixed;inset:0;z-index:40;background:#050404;color:#e9dfc9;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:clamp(24px,6vw,72px);opacity:0;pointer-events:none;transition:opacity .8s ease;overflow:hidden}
#st-cin.on{opacity:1;pointer-events:auto}
#st-cin .bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 85%,#3a180d55,transparent 60%),radial-gradient(ellipse at 50% 25%,#1b141499,#040303 78%);pointer-events:none}
#st-cin.snow .bg{background:radial-gradient(ellipse at 50% 80%,#2b364044,transparent 62%),radial-gradient(ellipse at 50% 20%,#11161c99,#040507 80%)}
#st-cin.ash .bg{background:radial-gradient(ellipse at 50% 75%,#5c230e66,transparent 58%),radial-gradient(ellipse at 50% 20%,#1a0d0b99,#050303 78%)}
#st-cin .wrap{position:relative;z-index:2;max-width:740px;width:100%;text-align:center}
#st-cin .kicker{font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:#b89762;margin-bottom:18px;opacity:.85}
#st-cin h2{font-weight:400;font-size:clamp(28px,4.5vw,48px);letter-spacing:.1em;color:#f0d89e;margin-bottom:24px;text-shadow:0 0 28px #b5542255}
#st-cin .body{font-size:clamp(17px,2.2vw,22px);line-height:1.75;color:#dfd4bc;white-space:pre-line;min-height:132px;transition:opacity .55s ease}
#st-cin .meta{margin-top:26px;font-size:14px;letter-spacing:.1em;color:#a89a7e}
#st-cin .bar{position:relative;left:auto;height:auto;background:none;border:0;overflow:visible;margin-top:34px;display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
#st-cin button{background:#120d0acc;border:1px solid #9e814d88;color:#efe2c4;font:inherit;font-size:16px;padding:10px 22px;cursor:pointer;letter-spacing:.05em;transition:background .2s,border-color .2s}
#st-cin button:hover,#st-cin button:focus-visible{background:#8c683044;border-color:#e5c378;outline:none}
#st-cin button.pri{border-color:#d9b65c;background:#69491788}
#st-cin .hint{margin-top:22px;font-size:14px;color:#cbb990;letter-spacing:.08em}
#st-cin .sparks{position:absolute;inset:0;pointer-events:none;overflow:hidden}
#st-cin .sparks i{position:absolute;bottom:-12px;width:3px;height:3px;border-radius:50%;background:#ff9447;box-shadow:0 0 8px #ff6a20;opacity:.7;animation:stRise linear infinite}
#st-cin.snow .sparks i{top:-12px;bottom:auto;background:#cbd6de;box-shadow:0 0 6px #9fb5c7;animation-name:stFall}
@keyframes stRise{0%{transform:translateY(0) translateX(0);opacity:0}15%{opacity:.75}100%{transform:translateY(-108vh) translateX(48px);opacity:0}}
@keyframes stFall{0%{transform:translateY(0) translateX(0);opacity:0}15%{opacity:.65}100%{transform:translateY(108vh) translateX(-32px);opacity:0}}
#st-book{position:fixed;inset:0;z-index:35;background:radial-gradient(ellipse at 50% 35%,#1d1512f2,#070505fa 76%);display:flex;align-items:center;justify-content:center;padding:clamp(12px,3vw,32px);color:#e9dfc9}
#st-book.hid{display:none!important}
#st-book .panel{width:min(980px,96vw);height:min(86vh,760px);display:grid;grid-template-rows:auto auto 1fr auto;border:1px solid #8f744777;outline:1px solid #3c2d1f;outline-offset:5px;background:linear-gradient(180deg,#14100ef5,#0c0909f7);box-shadow:0 22px 80px #000c}
#st-book header{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:18px 24px 12px;border-bottom:1px solid #8c714344}
#st-book header h1{font-weight:400;font-size:clamp(22px,3.2vw,32px);letter-spacing:.1em;color:#edd497}
#st-book header span{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#b29d76}
#st-book .tabs{display:flex;flex-wrap:wrap;gap:6px;padding:10px 24px;border-bottom:1px solid #8c714333;background:#090707aa}
#st-book .tabs button{background:transparent;border:1px solid #7e663d55;color:#c7b899;font:inherit;font-size:15px;padding:6px 14px;cursor:pointer}
#st-book .tabs button.on,#st-book .tabs button:hover{color:#fff0c8;border-color:#d9b65c;background:#7c5e2c33}
#st-book .cols{display:grid;grid-template-columns:minmax(220px,34%) 1fr;min-height:0}
#st-book .list{border-right:1px solid #8c714333;overflow:auto;padding:10px 12px;scrollbar-width:thin}
#st-book .list button{display:block;width:100%;text-align:left;padding:9px 12px;margin:2px 0;background:transparent;border:1px solid transparent;color:#dfd4bc;font:inherit;font-size:15px;cursor:pointer}
#st-book .list button small{display:block;font-size:12px;color:#9e8e70;margin-top:2px}
#st-book .list button.on{background:linear-gradient(90deg,#8c6f3344,transparent);border-color:#d9b65c66;color:#fff2cc}
#st-book .list button.lk{opacity:.48;font-style:italic}
#st-book .view{overflow:auto;padding:24px 28px;scrollbar-width:thin}
#st-book .view .tag{font-size:12px;letter-spacing:.18em;text-transform:uppercase;color:#b89762;margin-bottom:6px}
#st-book .view h2{font-weight:400;font-size:clamp(22px,2.8vw,30px);color:#f0d89e;margin-bottom:14px;letter-spacing:.04em}
#st-book .view .quote{border-left:2px solid #b58d4a88;padding:4px 0 4px 16px;margin:0 0 18px;font-style:italic;color:#d6c39c;font-size:17px;line-height:1.55}
#st-book .view p{font-size:16px;line-height:1.72;color:#dfd4bc;margin-bottom:14px;white-space:pre-line}
#st-book .view .foot{margin-top:18px;padding-top:12px;border-top:1px solid #8c714333;font-size:14px;color:#a89674}
#st-book footer{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 24px;border-top:1px solid #8c714344;background:#090707bb;font-size:14px;color:#a8997c}
#st-book footer .acts{display:flex;gap:10px}
#st-book footer button{background:transparent;border:1px solid #8c714366;color:#e9dfc9;font:inherit;font-size:14px;padding:6px 14px;cursor:pointer}
#st-book footer button:hover{border-color:#d9b65c;background:#7c5e2c33}
#st-card{position:fixed;inset:0;z-index:36;background:#060404d8;display:flex;align-items:center;justify-content:center;padding:24px}
#st-card.hid{display:none!important}
#st-card .box{max-width:620px;width:100%;padding:28px 32px;border:1px solid #a88a5488;outline:1px solid #3b2d1d;outline-offset:5px;background:linear-gradient(180deg,#16110ff7,#0b0808fa);box-shadow:0 20px 70px #000e;text-align:left}
#st-card .tag{font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#c29e61;margin-bottom:6px}
#st-card h2{font-weight:400;font-size:28px;color:#f1da9f;margin-bottom:14px}
#st-card .quote{font-style:italic;color:#d8c499;border-left:2px solid #c29e6177;padding-left:14px;margin-bottom:16px;line-height:1.55;font-size:17px}
#st-card p{font-size:16px;line-height:1.7;color:#e2d7c1;white-space:pre-line;margin-bottom:18px}
#st-card .btn{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-top:10px;border-top:1px solid #8c714333;font-size:13px;color:#9e8e70}
#st-card button{background:#2d1f1299;border:1px solid #c9a66088;color:#f3e5c6;font:inherit;font-size:15px;padding:8px 18px;cursor:pointer}
#st-card button:hover{background:#7d5b2755;border-color:#f0cf82}
@media(max-width:740px){#st-book .cols{grid-template-columns:1fr;grid-template-rows:38% 62%}#st-book .list{border-right:0;border-bottom:1px solid #8c714333}}
`;
document.head.append(css);

const whEl=document.createElement('div');
whEl.id='st-whisp';
whEl.innerHTML='<em></em><small></small>';
($('#hud-stack')||$('#hud')).prepend(whEl);

const cinEl=document.createElement('div');
cinEl.id='st-cin';
cinEl.innerHTML='<div class="bg"></div><div class="sparks"></div><div class="wrap"><div class="kicker"></div><h2></h2><div class="body"></div><div class="meta"></div><div class="bar"></div><div class="hint"></div></div>';
document.body.append(cinEl);
{
  const sp=cinEl.querySelector('.sparks');
  for(let i=0;i<28;i++){
    const dot=document.createElement('i');
    dot.style.left=(i*37%100)+'%';
    dot.style.animationDuration=(5.5+(i%7)*1.1)+'s';
    dot.style.animationDelay=(-(i%11)*0.9)+'s';
    dot.style.width=dot.style.height=(2+(i%3))+'px';
    sp.append(dot)
  }
}

const bookEl=document.createElement('div');
bookEl.id='st-book';
bookEl.className='hid';
bookEl.innerHTML='<div class="panel"><header><h1>Cronaca delle Ceneri</h1><span></span></header><div class="tabs"></div><div class="cols"><div class="list"></div><div class="view"></div></div><footer><span></span><div class="acts"><button data-st="prologue">Rivedi il Prologo</button><button data-st="close">Chiudi</button></div></footer></div>';
document.body.append(bookEl);

const cardEl=document.createElement('div');
cardEl.id='st-card';
cardEl.className='hid';
cardEl.innerHTML='<div class="box"><div class="tag"></div><h2></h2><div class="quote"></div><p></p><div class="btn"><span></span><button>Chiudi</button></div></div>';
document.body.append(cardEl);
bindHint(bookEl.querySelector('footer span'),['{book} o {back} per chiudere · Frecce per sfogliare','{filters} Voci · {guard} {light} Sezioni · {look} Scorri']);
bindHint(bookEl.querySelector('[data-st="prologue"]'),['Rivedi il Prologo','{heal} Rivedi il Prologo']);
bindHint(bookEl.querySelector('[data-st="close"]'),['Chiudi','{back} Chiudi']);
bindHint(cardEl.querySelector('.btn span'),'Salvato nella Cronaca delle Ceneri ({book})');
bindHint(cardEl.querySelector('button'),['Chiudi','{accept} Chiudi']);

/* ---------- suono narrativo ---------- */
function storyChime(kind='mem'){
  if(kind=='mem')soundscape.effect('chime',.36);
  else if(kind=='dread')soundscape.effect('stone',.23);
  else if(kind=='end')soundscape.effect('chime',.26)
}

/* ---------- dati narrativi ---------- */
const PROLOGUE=[
  {k:'I · L’Albero Bianco',h:'Prima della Cenere',
   b:'Un tempo queste terre si chiamavano Vael.\nA nord si levava l’Albero Bianco: le sue radici bevevano i morti e li restituivano al mondo come memoria, pioggia e stagioni.\n\nPoi scese il Gelo Senza Nome. Le culle tacquero. I campi marcirono prima del raccolto. E la principessa Lira, figlia di Re Aldren, morì stringendo le redini del suo Cervo Pallido.'},
  {k:'II · L’Eresia del Rogo',h:'Il Re che non volle piegarsi',
   b:'Disperato, Aldren ascoltò Morwen, la strega delle sfere.\n«Inchioda la tua anima alle radici dell’Albero e dagli fuoco», gli sussurrò lei. «Il calore fermerà l’inverno per sempre.»\n\nIl fabbro Vark forgiò le catene. Ma un uomo solo non bastava a nutrire un dio: ogni fedele della corona fu legato a quel rogo, condannato a bruciare e a rialzarsi finché il Re respira.'},
  {k:'III · Il Peccato Nascosto',h:'Le mani che tremarono',
   b:'La notte del Rogo, Aldren si inginocchiò davanti all’Albero e non riuscì ad accendere la torcia.\nQualcuno la raccolse dalla polvere per lui.\n\nDa quella notte il cielo brucia di fuliggine. Le acque si sono fatte palude, le città tombe aperte, e i campioni del Re insieme ai Tre Giurati hanno chiuso la Rocca Cinerea dall’esterno con tre Sigilli — non per difenderla, ma per seppellirvi il proprio sovrano ancora vivo.'},
  {k:'IV · La Fossa dei Ventisei',h:'Un altro guscio senza nome',
   b:'Dietro la Cappella del Risveglio giacciono ventisei fosse.\nVentisei pellegrini risvegliati prima di te, tutti mandati verso nord con una spada consunta e una menzogna pietosa.\n\nNessuno è mai tornato. Nessuno ricorda più il proprio volto. Tu sei il ventisettesimo.'},
  {k:'V · Cenere Antica',h:'Alzati, senza nome',
   b:'Le braci crepitano ancora fra le pietre.\nNera ti attende accanto al primo falò, con le mani segnate da una colpa che non osa pronunciare.\n\nTrova i tre Sigilli. Apri la Rocca. Guarda ciò che resta di un regno che ha avuto troppa paura di morire.'}
];

const ZONE_EPITAPHS={
  'Piana dei Caduti':'Dove i morti tornano in piedi perché nessuno ha più il coraggio di seppellirli.',
  'Palude di Morgh':'Dove le lacrime del bosco marcirono prima di raggiungere il mare.',
  'Rovine di Vael':'Case vuote che ricordano ancora le voci di chi le ha abbandonate.',
  'Rocca Cinerea':'Una tomba murata dall’esterno, per un re che brucia da solo.',
  'Bosco Muto':'Da quando la principessa tacque, persino il vento qui trattiene il fiato.',
  'Lago delle Voci':'Le voci sotto l’acqua non cantano: chiamano qualcuno che le tiri fuori.',
  'Falesie di Scoria':'Il martello non si ferma mai, perché il silenzio è più pesante del ferro.',
  'Saline di Mirra':'Dove il mare si ritirò dal fuoco, lasciando navi di legno bianco e marinai di sale.',
  'Alture dell’Aurora':'Oltre la Rocca il fuoco del Re non arriva più: il Gelo Senza Nome sta già tornando sulle creste.',
  'Catacombe del Vespro':'Ogni rintocco prega i morti di chiudere gli occhi. Nessuno obbedisce.',
  'Grotte di Vetro':'Chi chiese di non sentire più dolore diventò fredda come il vetro.',
  'Radici del Rogo':'Qui l’Albero beve ancora i morti di Vael, bruciandoli prima che possano dimenticare.',
  'Ossario del Gelo':'Le tombe più antiche non temono la cenere: temono il silenzio che la precedette.',
  'Santuario delle Radici Marce':'Dove un guardiano affondò nel fango pur di soffocare la brace nel proprio petto.',
  'Cattedrale Spezzata della Luna':'Sotto il rosone infranto danza ancora chi non seppe abbassare la lama sul proprio re.',
  'Abbazia del Giuramento':'Tre campane battono all’unisono per chi legò il sangue a una promessa impossibile da sciogliere.',
  'Memoriale delle Ventidue Spade':'Ventidue nomi nella polvere, e un solo capitano rimasto a custodirli dal vento.',
  'Tana delle Zanne':'Fra le ossa del branco una lupa veglia ancora il passo di chi non tornerà mai.',
  'Cava del Titano':'Pietra su pietra per una corona che finì per diventare una bara.',
  'Cerchio delle Sfere':'Sotto l’astrolabio di bronzo bruciano i rimorsi di chi sussurrò il nome del Rogo.'
};

const DEATH_WHISPERS=[
  'Un’altra volta nella polvere. La fossa dietro la cappella ti conosce già.',
  'Il fuoco non ti lascia dormire. Rialzati e ricomincia.',
  'Anche i ventisei prima di te caddero così, uno dopo l’altro.',
  'Le braci ti richiamano indietro, non per pietà, ma perché il debito non è pagato.',
  'Nessuna pace per chi porta il sigillo della cenere.'
];

const BOSS_LORE={
 veglia:{
  intro:['«Nessuno passa. Nessuno disturbi i miei fratelli...»','Cavaliere della Veglia'],
  ph2:['«Ventidue lame ho piantato qui! Non mi piegherò alla ventitreesima!»','Cavaliere della Veglia'],
  death:['«...finalmente... posso posare l’alabarda... fratelli, vi raggiungo...»','Ultimo respiro'],
  title:'Ricordo della Veglia Spezzata',
  quote:'«Giurai di restare in piedi finché qualcuno non avesse aperto quel cancello. Ho dimenticato i loro volti, ma non il peso del turno.»',
  text:'Quando il Rogo accese l’Albero, ventidue cavalieri tentarono di forzare la Rocca Cinerea per strappare Re Aldren dalle fiamme. Nessuno raggiunse le mura.\n\nIl loro capitano li seppellì in cerchio nella piana e piantò le loro spade nella terra perché il vento non ne cancellasse la memoria. Secoli dopo, la maledizione gli ha svuotato il nome e la ragione: ora uccide chiunque osi camminare fra le tombe che aveva giurato di custodire.'
 },
 beast:{
  intro:['«Sento odore di brace... via... il fuoco non deve toccarmi ancora!»','Ulmarg, Bestia del Muschio'],
  ph2:['«Brucia! Brucia ancora dentro le ossa! Annegami nel fango!»','Ulmarg, Bestia del Muschio'],
  death:['«...che freddo gentile... il muschio non brucia più...»','Ultimo respiro'],
  title:'Ricordo del Sigillo del Muschio',
  quote:'«Preferì farsi divorare dalla palude pur di non sentire più il calore del suo re.»',
  text:'Prima della Cenere, Ulmarg era il Guardiano delle Radici, amico d’infanzia di Aldren e custode delle foreste occidentali. Quando capì che l’Albero bruciava divorando le anime del regno, aiutò Serin a sigillare il cancello della Rocca.\n\nMa il legame del giuramento gli ardeva nel petto come ferro rovente. Fuggì nella palude più marcia e si seppellì vivo nel fango finché corna, radici e veleno non cancellarono quel che restava dell’uomo. Custodiva il Sigillo del Muschio non per fedeltà, ma per terrore che qualcuno riaprisse l’inferno.'
 },
 serin:{
  intro:['«Sei venuto per il Sigillo? Allora mostrami che sei più crudele di me.»','Serin, Lama della Luna'],
  ph2:['«Guardami, Aldren! Neanche la luna riesce più a lavare questa cenere!»','Serin, Lama della Luna'],
  death:['«...se lo incontri dietro il cancello... digli che non ho mai smesso di aspettarlo...»','Ultimo respiro'],
  title:'Ricordo del Sigillo della Luna',
  quote:'«Amava il Re più della propria vita. Proprio per questo non ebbe la forza di ucciderlo, e lo murò vivo nel fuoco.»',
  text:'Serin era la prima lama di Vael e la sposa promessa di Re Aldren. Dopo la morte della piccola Lira, implorò il sovrano di non ascoltare Morwen. Quando il Rogo divampò, lei impugnò la Lama Lunare per porre fine alla sua agonia — ma la mano le tremò davanti agli occhi dell’uomo che amava.\n\nScelse la codardia più atroce: chiuse il cancello della Rocca con il proprio Sigillo e si ritirò fra le rovine di Vael, danzando sola fra case vuote in attesa di uno straniero abbastanza spietato da fare ciò che lei non seppe compiere.'
 },
 triad:{
  intro:['«Tre lame, un solo polso. Tre voci, un solo sepolcro. Non passerai.»','Varen, Kael e Liora · I Tre Giurati'],
  ph2:['«Prendete la mia fiamma, fratelli... non lasciatemi morire da sola...»','Il Primo Sacrificio · Liora'],
  ph3:['«Ancora insieme, Varen! Spezzalo con tutte e tre le nostre mani!»','Il Giurato Unico · La Fusione'],
  death:['«...tre voci... tacciono nello stesso respiro... finalmente siamo sciolti...»','Ultimo respiro dei Tre Giurati'],
  title:'Ricordo del Sigillo del Giuramento',
  quote:'«Giurarono col sangue che nessuno dei tre avrebbe mai ceduto da solo. Quando la follia arrivò, si trascinarono nell’abisso tenendosi per mano.»',
  text:'Varen, Kael e Liora erano i Tre Testimoni della Corona, i giudici incaricati di custodire la parola del Re. La notte del Rogo furono i primi tre a tendere i polsi al fuoco per dimostrare al popolo che l’eresia di Aldren non uccideva.\n\nLa brace non li incenerì: saldò i loro tre cuori in un solo battito. Quando Ulmarg e Serin chiusero la Rocca Cinerea, i Tre Giurati presero il terzo Sigillo e si murarono nel Chiostro del Giuramento al termine del sentiero dei pellegrini a sud-ovest, terrorizzati dall’idea che uno di loro potesse impazzire e aprire il cancello. Nemmeno la morte li separa davvero: ogni volta che uno cade, la sua anima viene strappata dentro i superstiti finché un solo corpo non brucia con la voce di tutti e tre.'
 },
 fenra:{
  intro:['Un ululato spezzato fende il Bosco Muto: non è fame, è un lutto antico quanto la neve.','Fenra, Lupa d’Inverno'],
  ph2:['«Grrrrr...!» La neve si solleva: anche i morti del branco rispondono al suo pianto.','Fenra, Lupa d’Inverno'],
  death:['La grande lupa si accascia rivolta verso la radura, come ad aspettare un passo leggero che non tornerà mai.','Ultimo respiro'],
  title:'Ricordo del Branco Perduto',
  quote:'«Quando la principessa chiuse gli occhi, la lupa smise di cacciare i vivi e cominciò a raccogliere ossa per non restare sola.»',
  text:'Fenra era la compagna inseparabile della principessa Lira. Correva accanto al Cervo Pallido nei sentieri del Bosco Muto, prima che il Gelo Senza Nome spegnesse la voce della bambina.\n\nIl Rogo di Aldren bruciò il resto del branco. Da allora Fenra è rimasta fra le pietre ritte a nord-ovest, trascinando ossa nella neve nel tentativo disperato di ricostruire una famiglia che non esiste più.'
 },
 gorm:{
  intro:['«Ho alzato io quelle mura... lasciami almeno morire sotto la loro pietra.»','Gorm, Titano di Pietra'],
  ph2:['«Crolli tutto! Crolli la cava, la rocca e il cielo che brucia!»','Gorm, Titano di Pietra'],
  death:['«...finalmente... silenzio di pietra...»','Ultimo respiro'],
  title:'Ricordo dello Scalpellino',
  quote:'«Costruì la reggia per proteggere un re dal gelo, e scoprì di avergli edificato la fornace.»',
  text:'Gorm era l’ultimo dei giganti muratori che innalzarono le torri della Rocca Cinerea. Aldren lo aveva pagato con il rispetto dovuto a un fratello, e Gorm aveva posato ogni blocco con orgoglio.\n\nQuando il cielo si tinse di brace e dalle feritoie giunsero le urla del sovrano incatenato, il titano si rifugiò nella cava a nord-est. Da secoli spacca la montagna a colpi di maglio, sperando che prima o poi un macigno gli cada addosso e metta fine alla sua veglia.'
 },
 morwen:{
  intro:['«Un’altra favilla mandata da lei... non vedi che bruciate tutti invano?»','Morwen, Strega delle Sfere'],
  ph2:['«Guardate nelle sfere! Non c’è nessun domani oltre la cenere!»','Morwen, Strega delle Sfere'],
  death:['«...avevo promesso al Re l’estate... e gli ho dato soltanto un rogo... perdonami...»','Ultimo respiro'],
  title:'Ricordo della Strega Cieca',
  quote:'«Si cavò gli occhi quando vide cosa aveva fatto, ma le sfere continuarono a mostrarle il futuro che aveva ucciso.»',
  text:'Fu Morwen a decifrare l’eresia del Rogo e a sussurrarla all’orecchio di un padre distrutto dal dolore. Credeva davvero che il sacrificio di una corona avrebbe salvato Vael dal Gelo.\n\nQuando capì che l’Albero non generava vita ma soltanto un’agonia senza fine, si accecò e si chiuse nel proprio cerchio di candele a sud-est. Le sue sfere viola non sono armi di odio: sono frammenti di rimorso cristallizzato.'
 },
 neride:{
  intro:['«Sotto l’acqua il fuoco non arriva. Vieni... smetti di respirare.»','Neride, Voce del Lago'],
  ph2:['«Non lasciarmi sola a riva! Il cielo brucia ancora!»','Neride, Voce del Lago'],
  death:['«...le voci... tacciono... chi canterà ora per chi ho portato giù?...»','Ultimo respiro'],
  title:'Ricordo della Voce Sommersa',
  quote:'«Convinse un intero villaggio che annegare fosse più dolce che bruciare. Poi restò a galla da sola.»',
  text:'Quando le ceneri cominciarono a piovere sul lato occidentale di Vael, la sacerdotessa Neride guidò i suoi fedeli nel lago profondo, promettendo che l’acqua avrebbe spento la maledizione del Re.\n\nI fedeli scesero fra gli archi sommersi e non risalirono più. Neride, trattenuta dalla maledizione della brace, non riuscì a morire con loro: rimase sull’isola col tridente in mano, ad ascoltare i loro ultimi respiri e a chiamarli canti per non impazzire.'
 },
 vark:{
  intro:['«Ho forgiato io le sue catene! Se vuoi spezzarle, spezza prima me!»','Vark, Fabbro di Scoria'],
  ph2:['«Senti questo ferro?! È intriso delle sue urla!»','Vark, Fabbro di Scoria'],
  death:['«...il martello... tace... ora vai dal Re, e finisci il mio lavoro...»','Ultimo respiro'],
  title:'Ricordo del Fabbro di Scoria',
  quote:'«Si versò metallo fuso sulle spalle perché il dolore della carne fosse più forte del rimorso.»',
  text:'Vark era il maestro della fornace reale. Sotto ordine di Aldren forgiò la Spada di Cenere e i ceppi incandescenti che saldarono il Re alle radici dell’Albero.\n\nQuando sentì il lamento di Aldren echeggiare fino alle falesie, Vark impazzì di vergogna. Si coprì le spalle di scoria bollente e continuò a battere il basalto per secoli, cercando invano una lega capace di recidere l’opera delle proprie mani.'
 },
 oswin:{
  intro:['«Dormite... vi prego, al prossimo rintocco dormite...»','Oswin, Campanaro del Vespro'],
  ph2:['«Perché vi alzate ancora?! Il vespro è finito da cent’anni!»','Oswin, Campanaro del Vespro'],
  death:['«...l’ultimo rintocco... finalmente qualcuno riposa...»','Ultimo respiro'],
  title:'Ricordo del Campanaro',
  quote:'«Suonava la campana della sera per accompagnare i morti nel sonno. Ma dopo il Rogo nessuno chiuse più gli occhi.»',
  text:'Oswin era il custode delle Catacombe del Vespro, incaricato di suonare la campana funebre a ogni sepoltura di Vael.\n\nQuando la maledizione del Rogo strappò il sonno ai defunti, Oswin si chiuse sottoterra e non smise mai di battere il bronzo, convinto che un rintocco abbastanza potente avrebbe finalmente concesso ai suoi morti la misericordia dell’oblio.'
 },
 iriel:{
  intro:['«Non toccarmi! Ogni colpo mi fa ricordare di avere ancora un cuore!»','Iriel, Scheggia Vivente'],
  ph2:['«Sento ancora il freddo... spezzami del tutto o lasciami sola!»','Iriel, Scheggia Vivente'],
  death:['«...il vetro si scioglie... fa caldo... come prima...»','Ultimo respiro'],
  title:'Ricordo della Scheggia Vivente',
  quote:'«Pregò di diventare cristallo per non provare più fame né lutto. La preghiera fu esaudita nel modo più crudele.»',
  text:'Iriel era una giovane novizia delle rovine di Vael che vide morire tutta la sua famiglia durante il Gelo. Si rifugiò nelle grotte a sud-est della porta cittadina, supplicando l’Albero di renderla pura e insensibile come il ghiaccio.\n\nIl calore sotterraneo delle radici fuse la sabbia intorno al suo corpo, tramutandola in una lama di vetro vivente che si frantuma a ogni passo e si ricompone a ogni respiro.'
 },
 nivara:{
  intro:['«Solo nel buio l’Albero non mi acceca... non portarmi via questa notte!»','Nivara, Custode dell’Eclissi'],
  ph2:['«Spegni il sole! Spegni la brace! Lasciaci soltanto l’eclissi!»','Nivara, Custode dell’Eclissi'],
  death:['«...l’alba torna sempre... e con lei la cenere...»','Ultimo respiro'],
  title:'Ricordo dell’Eclissi Spezzata',
  quote:'«Misurava le stelle per annunciare le stagioni. Quando il cielo prese fuoco, pregò per una notte che non finisse mai.»',
  text:'Nivara era l’astronoma di corte di Vael. Dopo il Rogo, il chiarore malato dell’Albero cancellò le costellazioni e trasformò il giorno in un eterno crepuscolo di fumo.\n\nSola nel cerchio di pietre a nord-ovest delle rovine, Nivara veglia soltanto quando cala il buio, stringendo la Lacrima di Luna nella speranza disperata di evocare un’eclissi tanto profonda da soffocare il fuoco del Re.'
 },
 salmar:{
  intro:['«Giù dai ponti! La marea sta tornando... tenetevi alle funi!»','Sàlmar, Ammiraglio dei Relitti'],
  ph2:['«Non lascerò affondare nemmeno un relitto! Il mare non ci ha traditi!»','Sàlmar, Ammiraglio dei Relitti'],
  death:['«...finalmente... sento odore di salmastro... salpate senza di me...»','Ultimo respiro'],
  title:'Ricordo del Mare Prosciugato',
  quote:'«Promesse di portare in salvo le famiglie di Vael oltre l’orizzonte. Poi il mare bollì via sotto le chiglie.»',
  text:'Quando il Rogo accese il cielo, l’ammiraglio Sàlmar radunò donne e bambini nei velieri della baia occidentale, giurando di portarli lontano dalla cenere.\n\nMa il calore dell’Albero prosciugò le acque in una distesa di sale rosa prima ancora che le ancore venissero salpate. Le navi si adagiarono sul fondo secco con l’equipaggio imprigionato sottocoperta. Sàlmar veglia ancora tra gli scafi spezzati, trascinando l’ancora nell’attesa folle di un’onda che non tornerà mai.'
 },
 eidra:{
  intro:['«Avevo letto il gelo nelle stelle, e il Re scelse il fuoco. Ora non resta nessuno a cui dare ragione.»','Eidra, Tessitrice del Gelo'],
  ph2:['«Lascia che la brina fermi il tempo! Almeno il ghiaccio conserva ciò che muore!»','Eidra, Tessitrice del Gelo'],
  death:['«...le stelle si spengono una a una... chi ricorderà il cielo di Vael?...»','Ultimo respiro'],
  title:'Ricordo dell’Osservatorio Gelato',
  quote:'«Implorò Aldren di lasciare che il regno morisse con dignità. Il Re scelse la fiamma, e lei salì sul monte a cucire il sudario del cielo.»',
  text:'Eidra guidava i veggenti boreali delle Alture dell’Aurora. Fu lei ad annunciare al palazzo l’arrivo del Gelo Senza Nome e a scongiurare Aldren di non ascoltare l’eresia di Morwen.\n\nQuando il fumo dell’Albero oscurò l’osservatorio, Eidra si ritirò fra i ghiacci eterni a nord, tessendo fili d’aurora e brina per imprigionare nel ghiaccio le ultime notti pulite del regno prima che la cenere cancellasse ogni cosa.'
 },
 malcor:{
  intro:['«Le radici chiedono ancora carne... vieni, brucia con me sotto la terra!»','Malcor, Cuore delle Radici'],
  ph2:['«Strappamele dal petto! Ti prego... non smettono di crescere!»','Malcor, Cuore delle Radici'],
  death:['«...il mio petto... è finalmente vuoto... grazie...»','Ultimo respiro'],
  title:'Ricordo del Giardiniere Arso',
  quote:'«Un tempo potava i rami dell’Albero Bianco perché desse fiori. Poi i suoi rami in fiamme gli hanno divorato il cuore.»',
  text:'Malcor era il custode sotterraneo delle radici, scelto da Aldren per scendere sotto le falesie e sorvegliare che il Rogo non si spegnesse.\n\nCol passare dei secoli le radici roventi si sono avvolte alle sue costole fino a sostituirgli il cuore. Intrappolato nella fornace viva sotto l’Albero, combatte chiunque scenda nel buio sperando in segreto che una lama recida ciò che lo tiene in vita.'
 },
 soren:{
  intro:['«Odori della cenere di mio fratello... qui sotto il suo fuoco non comanda.»','Soren, Principe del Gelo'],
  ph2:['«Il Gelo mi ha preso la corona! Il Rogo mi ha tolto il riposo! Non resterà nessuno dei due!»','Soren, Principe del Gelo'],
  death:['«...Aldren... piccolo sciocco... avevi davvero così tanta paura del freddo?...»','Ultimo respiro'],
  title:'Ricordo del Primogenito di Brina',
  quote:'«Morì prima di regnare, ucciso dal primo soffio del Gelo Senza Nome. La cenere di suo fratello lo ha strappato alla tomba.»',
  text:'Soren era il fratello maggiore di Aldren e Nera, legittimo erede di Vael prima che il Gelo Senza Nome gli fermasse il respiro in gioventù. Fu sepolto nell’Ossario a nord-est perché il popolo non vedesse il ghiaccio che gli affiorava sulle labbra.\n\nQuando il Rogo risvegliò i morti del regno, Soren si rialzò nella propria cripta, stretto fra il freddo che lo uccise e la fiamma che gli impedisce di tornare a dormire.'
 },
 king:{
  intro:['«L\'ennesima ombra che viene a giudicare la mia morale. Vieni. Fammi almeno sentire la lama.»','Aldren, Re di Cenere'],
  ph2:['«Io volevo soltanto salvarli! Volevo che non avessero più freddo!»','Aldren, Re di Cenere'],
  death:['«...Nera... non piangere più... la torcia... è finalmente spenta...»','Ultimo respiro di Re Aldren'],
  title:'Ricordo del Re di Cenere',
  quote:'«Non rifiutò di morire per superbia. Rifiutò di lasciare morire il suo popolo, e lo condannò a non morire mai più.»',
  text:'Aldren fu un sovrano giusto finché il dolore non gli spezzò la mente. Dopo la morte della figlia Lira e la rovina dei raccolti, offrì la propria carne alle radici dell’Albero Bianco perché il regno avesse calore.\n\nPer secoli è rimasto solo davanti a un trono vuoto, con l’armatura saldata alle ossa dal fuoco, ascoltando i passi dei pellegrini che sua sorella Nera risvegliava uno dopo l’altro per liberarlo — ma incapace, per via della maledizione, di abbassare la spada davanti a chi viene a dargli la pace.'
 }
};

const WPN_LORE={
 sword:'Ferro anonimo consegnato a ciascuno dei ventisei pellegrini usciti dalla fossa della Cappella. Sull’elsa restano i graffi di chi l’ha stretta prima di te, pregando invano di ricordare il proprio nome.',
 gs:'L’arma dei campioni di Vael prima della caduta. Così pesante da piegare le spalle di un uomo sano: veniva impugnata per reggere le porte della città quando il Gelo scendeva dalle montagne.',
 kat:'Forgiata con argento freddo per Serin, sposa promessa del Re. La sua lama non riflette il fuoco ma soltanto la luna, quasi rifiutasse di guardare l’Albero che arde a nord.',
 spear:'Asta consunta dei battellieri che attraversavano il guado prima che diventasse la Palude di Morgh. Oggi serve solo a tenere a distanza ciò che striscia nel fango.',
 dual:'Due lame corte usate dai cacciatori del Bosco Muto. Portano ancora macchie di sangue secco: dopo il Rogo, i lupi e gli uomini smisero di distinguere la preda dal compagno.',
 maul:'Un blocco di roccia legato a un manico di ferro dai giganti muratori. Gorm ne spezzò decine costruendo la Rocca Cinerea, ignorando che stava innalzando la gabbia di un re.',
 halb:'Insegna del capitano della Veglia. Il drappo legato sotto la lama è ormai cenere grigia; restano solo ventidue tacche incise sul legno, una per ogni compagno sepolto nella piana.',
 king:'La lama fusa direttamente sulle dita di Re Aldren da Vark il fabbro. Anche ora che il sovrano tace, il metallo scotta come una febbre che nessuno riesce a guarire.',
 bow:'Arco semplice delle vedette della piana. Le frecce non mancano mai nelle Terre di Cenere: basta raccoglierle dalle costole di chi ha camminato prima di te.',
 hex:'Un ramo annerito coronato da una sfera che trattiene la luce viola del rimorso. Morwen vi incise le parole dell’eresia del Rogo, poi cercò invano di raschiarle via con le unghie.'
};

const ITEM_LORE={
 pearl:'Un piccolo globo pallido rimasto sul fondale del Lago delle Voci. Dentro risuona ancora l’ultimo respiro di una bambina che credette alla promessa di Neride.',
 talTide:'Amuleto salmastro portato al collo da Neride. È freddo come acqua di pozzo e umido di lacrime che non asciugano mai.',
 talForge:'Un grumo di scoria ancora pulsante strappato al petto di Vark. Chi lo stringe sente il battito lento e furioso di una fornace che non vuole spegnersi.',
 talHp:'Foglia di quercia calcificata, strappata all’Albero Bianco prima che prendesse fuoco. È l’unica cosa rimasta in queste terre che ricordi ancora il colore della primavera.',
 talSt:'Campanello di bronzo senza batacchio, trovato nel cortile della Rocca. Un tempo annunciava il ritorno del Cervo Pallido della principessa Lira.',
 talBr:'Zanna bianca legata con un filo d’argento. La portavano i cacciatori che accompagnavano Fenra nel Bosco Muto, prima che il bosco ammutolisse per sempre.',
 talTit:'Scheggia della prima pietra posata da Gorm alle fondamenta della Rocca Cinerea. Pesa più di quanto sembri, come ogni promessa mantenuta troppo tardi.',
 talBell:'Piccola campana d’ottone incrinata dal troppo suonare. Oswin la stringeva sul cuore sperando di addormentare i morti; ora restituisce calore solo a chi respinge il colpo altrui.',
 talPrism:'Frammento trasparente raccolto dalle ceneri di Iriel. Guardandoci attraverso, il fuoco dell’Albero sembra per un istante neve che cade piano.',
 talFang:'Reliquia nascosta dietro l’arazzo delle Catacombe del Vespro. Apparteneva ai becchini che sigillavano le bare dei nobili di Vael affinché non si rialzassero.',
 talEcho:'Scheggia cantante celata dietro la cascata delle Grotte di Vetro. Conserva l’ultima preghiera di Iriel prima che la sua voce si congelasse nel cristallo.',
 talMoon:'Goccia d’argento liquido custodita da Nivara. Brilla soltanto quando il cielo si oscura e l’Albero smette per poche ore di imporre il proprio giorno malato.',
 talSalt:'Corda incrostata di sale rosa, strappata al polso di Sàlmar. Il nodo è così stretto che nemmeno il mare avrebbe potuto scioglierlo.',
 talDawn:'Filamento d’argento glaciale intessuto da Eidra nell’osservatorio. Raffredda le dita di chi lancia la brace, risparmiandogli parte dello sforzo.',
 talRoot:'Scheggia di radice ancora tiepida, strappata dal petto di Malcor. Beve l’ultima scintilla dei caduti e la trasforma in respiro per chi la porta.',
 talMarrow:'Frammento di midollo carbonizzato nascosto dietro la cortina delle Radici del Rogo. Rende ogni colpo caricato pesante come la caduta di un tronco in fiamme.',
 talRime:'Diadema incrinato appartenuto a Soren, primogenito di Vael. Quando il corpo è prossimo alla morte, la sua brina irrigidisce le ferite contro l’ultimo colpo.',
 talShroud:'Lembo del velo funebre celato nel sarcofago dell’Ossario del Gelo. Ogni vita spenta vi lascia un soffio gelido che ridesta le forze.'
};

const ARMOR_IDS=new Set(['reed','iron','moon','thorn','coal','frost']);
const GEAR_LORE={
 reed:'Vesti di giunco cerato e cuoio d’acqua, portate dalle vedette che sorvegliavano i guadi di Morgh prima che Ulmarg si abbandonasse al fango.\n\nNon promettono di fermare una lama pesante: furono cucite per attraversare la nebbia senza lasciare un’impronta né un respiro udibile.',
 iron:'Piastre spesse di ferro spento e cinghie d’ambra, battute nella fucina di Vark per gli scudieri che tennero le strade della Rocca Cinerea il giorno in cui cadde la prima cenere.\n\nChi la indossa cammina come una torre di pietra: lenta, sorda al dolore e incapace di arretrare.',
 moon:'Manto tinto d’indaco freddo e argento velato, appartenuto agli astrologi di Vael che seguivano Serin scrutando la luna oltre il fumo dell’Albero.\n\nI suoi fili trattengono la luce calma della notte e impediscono alla brace di consumare la mente di chi lancia sortilegi.',
 thorn:'Cuoio scuro e fasce intrecciate di rovo secco, cucite dai battitori del Bosco Muto che cacciavano al fianco di Fenra prima che gli uccelli smettessero di cantare.\n\nLascia libere le spalle per tendere l’arco e i polsi per affondare lame corte dove le piastre si aprono.',
 coal:'Ferro nero temprato nella brace stessa dell’Albero Bianco, destinato ai cavalieri giurati che vegliavano il rogo di Re Aldren senza mai spegnere le torce.\n\nL’interno della corazza non si raffredda mai del tutto: brucia piano contro il petto e costringe il braccio a colpire con rabbia.',
 frost:'Stoffe chiare orlate di brina e lamelle pallide del coro dell’osservatorio di Eidra, dove si pregava il Gelo come una misericordia e non come una condanna.\n\nSotto quel mantello il battito rallenta, le ferite si richiudono più docili e la lama altrui scivola come su ghiaccio fermo.',
 ember:'Scheggia di carbone vivo staccata dalla radice più antica dell’Albero Bianco. Nella mano chiusa vibra ancora come una voce soffocata.\n\nIncastonata nella veste, accende il sangue di chi invoca la brace e rende ogni sortilegio più feroce.',
 well:'Piccolo prisma cavo raccolto nelle Grotte di Vetro, colmo fino all’orlo di lacrime limpide che il calore del Rogo non riesce ad asciugare.\n\nChi lo porta sente lo spirito allargarsi come una cisterna silenziosa sotto la pietra.',
 fang:'Zanna scarlatta incisa con la tacca dei vecchi cacciatori di Vael, macchiata da un sangue che rifiutò di rapprendersi.\n\nGuida il ferro verso le fessure dell’armatura e rende ogni affondo preciso una sentenza.',
 wall:'Sigillo di sale compatto strappato agli scafi arenati dell’ammiraglio Sàlmar presso Mirra, duro come la chiglia di una nave mai salpata.\n\nSostiene il braccio dietro lo scudo e spezza l’urto dei colpi come un frangiflutti contro la marea.',
 wind:'Spirale leggera di bronzo battuto, cucita sugli stivali dei messaggeri che attraversavano la Piana dei Caduti prima che i cancelli si chiudessero.\n\nSottrae peso al passo e lascia scivolare il corpo fuori dalla traiettoria del ferro.',
 owl:'Lente di vetro pallido molata dalle vedette notturne di Vael, abituate a cercare ombre immobili nel fumo rosso del cielo.\n\nAvvicina il bersaglio lontano e concede alla corda dell’arco la fermezza di uno sguardo che non batte ciglio.',
 bloom:'Fiore bianco essiccato accanto alle ventidue spade del cerchio della Veglia, unico stelo che rifiutò di annerire sotto la pioggia di cenere.\n\nStringerlo sul petto strappa alla morte un ultimo filo tenace di respiro.',
 anvil:'Frammento dell’incudine spaccata di Vark, ancora segnato dal colpo che ribatté l’ultimo anello delle catene di Re Aldren.\n\nOgni fendente in mischia eredita il peso di quel martello e fa vacillare chi osa reggerne l’urto.'
};
function gearChronicleList(){return typeof gearChronicle==='function'?gearChronicle():[]}

/* ---------- Memorie di Cenere sparse nel mondo ---------- */
const MEMS=[
 {id:'mem_chapel',x:-11.5,z:182,zone:'Cappella del Risveglio',
  title:'Lapide dei Ventisei',
  quote:'«Qui non giace nessuno. Si sono rialzati tutti, e nessuno è tornato.»',
  text:'Ventisei nomi erano incisi su questa pietra, ma la pioggia di cenere li ha resi illeggibili. Sotto l’ultima riga qualcuno ha graffiato con la punta di una spada un ventisettesimo segno, ancora fresco.\n\nÈ la tua fossa. La terra intorno è smossa da poco.'},
 {id:'mem_camp',x:-42,z:120,zone:'Piana dei Caduti',
  title:'Ordine di Marcia Bruciato',
  quote:'«Se il cielo a nord si fa rosso, non guardate indietro. Chiudete le tende e pregate che il Re non ci chiami.»',
  text:'Un dispaccio dell’ultima guarnigione accampata nella piana. Le firme in calce appartengono a soldati che ancora pattugliano queste tende senza più ricordare quale nemico stiano aspettando.\n\nSul retro, una mano tremante ha scritto: «Siamo diventati la legna del suo fuoco.»'},
 {id:'mem_veglia',x:36,z:66,zone:'Piana dei Caduti',
  title:'Giuramento delle Ventidue Spade',
  quote:'«Marciammo per salvare il Re dal suo stesso rogo. Le porte si chiusero davanti ai nostri occhi.»',
  text:'Ai margini del cerchio di colonne giace uno stendardo strappato. Elenca ventidue nomi di guardie reali cadute per mano della cenere e del fumo prima ancora di toccare la Rocca.\n\nL’ultimo sopravvissuto, il loro capitano, rifiutò di andarsene e giurò di vegliare le loro spade finché la maledizione non fosse stata spezzata.'},
 {id:'mem_swamp',x:-342,z:-130,zone:'Palude di Morgh',
  title:'Corteccia che Sanguina',
  quote:'«Il Sigillo mi brucia nel petto come una brace viva. Se il fango mi copre, forse smetterò di sentirlo.»',
  text:'Parole incise nella pietra dell’arco prima che le radici la spaccassero. È la mano di Ulmarg, un tempo guardiano delle foreste.\n\nQui inizia la sua metamorfosi: pur di soffocare il richiamo del fuoco di Aldren, il campione si lasciò marcire nella palude finché la bestia non divorò l’uomo.'},
 {id:'mem_vael',x:331,z:-22,zone:'Rovine di Vael',
  title:'Lettera Senza Destinatario',
  quote:'«Aldren, perdonami. Ho sollevato la Lama Lunare sul tuo collo e non sono riuscita a colpire. Ti ho chiuso dentro perché sono una codarda.»',
  text:'Una pergamena piegata ai piedi della statua, macchiata di cera blu. È la lettera che Serin non ebbe mai il coraggio di far scivolare sotto il cancello della Rocca.\n\n«Se un giorno arriverà qualcuno senza pietà né memoria, gli darò il mio Sigillo col sangue, purché ti conceda la morte che io ti ho negato.»'},
 {id:'mem_forest',x:-117,z:-118,zone:'Bosco Muto',
  title:'Il Nastro di Lira',
  quote:'«Non avere paura del buio, piccola mia. Il Cervo Pallido conosce la strada di casa.»',
  text:'Un nastro azzurro sbiadito, legato a una delle pietre della radura. Qui la principessa Lira veniva a cavalcare prima che il Gelo Senza Nome la portasse via.\n\nDopo il suo funerale, suo padre Aldren ordinò di chiudere il bosco al canto e al passo degli uomini. Da allora soltanto i lupi osano attraversarlo.'},
 {id:'mem_fenra',x:-224,z:-290,zone:'Bosco Muto',
  title:'Ossa nella Brina',
  quote:'«La lupa bianca non ringhia per fame. Difende una tomba vuota da un fuoco che non perdona.»',
  text:'Accanto ai due bracieri azzurri giace il diario congelato di un cacciatore reale. Racconta di come Fenra seguì il feretro di Lira fino alla radura e non lasciò più il Bosco Muto.\n\nQuando il Rogo bruciò gli alberi vicini, la lupa trascinò le ossa del proprio branco nella sua tana per non restare sola nella neve.'},
 {id:'mem_gorm',x:270,z:-262,zone:'Passo del Titano',
  title:'Incisione dello Scalpellino',
  quote:'«Pietra su pietra per il Re buono. Poi il fumo salì dalle torri e capii che avevo costruito una bara.»',
  text:'Solchi profondi scavati nella roccia con un colpo di maglio. È la confessione di Gorm, ultimo dei giganti muratori.\n\n«Non verrò giù da questa cava. Se qualcuno vuole la mia vita, porti un’arma abbastanza pesante da farmi finalmente dormire.»'},
 {id:'mem_morwen',x:253,z:305,zone:'Soglia del Cerchio',
  title:'Appunti della Cieca',
  quote:'«Gli promisi che il fuoco avrebbe ucciso l’inverno. Invece ha ucciso soltanto il diritto di morire.»',
  text:'Fogli bruciacchiati tenuti fermi da una pietra di quarzo viola. Morwen annotò con orrore i primi giorni dopo il Rogo: i morti si rialzavano senza memoria, l’acqua diventava veleno, e il sovrano implorava invano che le sue catene si spezzassero.\n\nL’ultima riga è scritta alla cieca: «Non fu il Re ad accendere la torcia. Le sue mani tremavano troppo.»',
  clue:1},
 {id:'mem_lake',x:-161,z:155,zone:'Lago delle Voci',
  title:'L’Ultimo Respiro del Coro',
  quote:'«Scendete con me fra gli archi. Dove arriva l’acqua, la cenere del Re non può bruciarvi.»',
  text:'Un salmo inciso sul pilastro dell’isola, consumato dalle onde. Neride guidò decine di abitanti nelle profondità del lago per salvarli dal cielo in fiamme.\n\nNessuno risalì. Lei stessa tentò di seguirli, ma la maledizione delle braci la rigettò a riva, condannandola ad ascoltare in eterno l’eco di chi aveva convinto a morire.'},
 {id:'mem_vark',x:180,z:89,zone:'Falesie di Scoria',
  title:'Marchio delle Catene',
  quote:'«Quattro anelli per le braccia, due per la corona, uno per la lama. E nessuna fiamma che basti a lavarmi le mani.»',
  text:'Una lastra di ferro battuto conficcata fra gli archi di basalto. È il registro della forgia di Vark la notte del Rogo.\n\nSotto l’elenco delle catene forgiate per Re Aldren, il fabbro ha lasciato un’impronta di mano bruciata fino all’osso.'},
 {id:'mem_gate',x:-5,z:-72,zone:'Soglia della Rocca',
  title:'Editto dei Tre Sigilli',
  quote:'«Per pietà di ciò che resta di Vael, questo cancello resterà chiuso. Che il Re bruci solo, finché la cenere non lo avrà dimenticato.»',
  text:'Un decreto di bronzo fissato davanti al ponte della Rocca, siglato da Ulmarg, Serin e dai Tre Giurati. Non era un bando contro gli invasori, ma un sigillo di quarantena contro il loro stesso sovrano.\n\nA margine, qualcuno ha inciso in fretta: «La sorella del Re è fuggita a sud verso la Cappella. Porta ancora la fuliggine sulle dita.»',
  clue:1},
 {id:'mem_triad_pact',x:-141,z:360,zone:'Chiostro del Giuramento',
  title:'Patto dei Tre Polsi',
  quote:'«Se uno di noi cade, gli altri due ne porteranno il respiro. Se due cadono, l’ultimo diverrà tutti e tre.»',
  text:'Una lastra d’ottone spezzata sulla soglia orientale del Chiostro, segnata da tre impronte di palmi bruciati.\n\nVaren, Kael e Liora la incisero l’alba dopo il Rogo, quando scoprirono che le loro ferite sanguinavano all’unisono. Credevano fosse una grazia della fiamma; capirono troppo tardi che era una catena impossibile da sciogliere.'},
 {id:'mem_triad_choir',x:-166,z:386,zone:'Chiostro del Giuramento',
  title:'Lamento del Coro Spezzato',
  quote:'«Varen non dorme più. Kael affila la lama sulle proprie nocche. E io sento i loro incubi come fossero miei. Che qualcuno ci uccida in un solo colpo.»',
  text:'Parole graffiate da Liora sul lato meridionale del Chiostro del Giuramento, accanto a un batacchio di campana fuso dal calore.\n\nIn fondo alla preghiera resta una confessione che Nera non ha mai voluto ripetere: «Non ci siamo fermati qui per proteggere Aldren. Ci siamo fermati perché da queste arcate sentiamo ancora sua sorella piangere presso la Cappella.»',
  clue:1},
 {id:'mem_throne',x:10,z:-143,zone:'Rocca Cinerea',
  title:'Preghiera del Re Solo',
  quote:'«Nera, se mi senti ancora dalla Cappella, smetti di mandarmi i morti. Non so più abbassare la spada, e ogni volto che spezzo mi somiglia.»',
  text:'Una tavola spezzata nel cortile interno del castello, annerita dal calore che scende dalla sala del trono.\n\nRe Aldren sapeva che sua sorella stava risvegliando cadaveri uno dopo l’altro per cercare qualcuno capace di finirlo. Eppure, incatenato al Rogo, il suo corpo bruciava e combatteva contro la sua stessa volontà.',
  clue:1},
 {id:'mem_vesper',x:DEPTHS.find(d=>d.id=='vesper').cx+6,z:60,zone:'Catacombe del Vespro',
  title:'Registro del Campanaro',
  quote:'«Cento rintocchi, e ancora le bare si aprono. Ho le mani piene di sangue, ma se smetto di suonare li sentirò grattare la pietra.»',
  text:'Il libro dei morti delle Catacombe del Vespro, aperto sull’ultima pagina compilata da Oswin.\n\nLe prime cinquanta pagine portano date, nomi e preghiere. Le ultime cento contengono solo una parola ripetuta fino a sfondare la carta: «DORMITE».'},
 {id:'mem_glass',x:DEPTHS.find(d=>d.id=='glass').cx-6,z:60,zone:'Grotte di Vetro',
  title:'Supplica di Vetro',
  quote:'«Non voglio più sentire il freddo né il loro pianto. Fammi di cristallo, Albero, così niente potrà più ferirmi.»',
  text:'Parole graffiate con una scheggia sulla parete umida dell’atrio delle Grotte di Vetro. La scrittura è minuta, incerta: quella della giovane novizia Iriel.\n\nPiù sotto, con tratto spezzato: «Mi ero sbagliata. Il vetro non dimentica. Il vetro fa solo più male quando si rompe.»'}
];
if(typeof ARENAS!=='undefined'&&ARENAS.nivara){
  MEMS.push({id:'mem_eclipse',x:54,z:-14,zone:'Cerchio dell’Eclissi',
   title:'Astrolabio Spezzato',
   quote:'«Da quando l’Albero brucia, il sole e la luna sono soltanto due cicatrici sullo stesso cielo malato.»',
   text:'I resti di un astrolabio d’argento abbandonato ai margini delle pietre di Nivara. Le sue ultime note misurano il lento morire della luce: solo fra le venti e le sei, quando il bagliore del Rogo arretra, la Custode dell’Eclissi osa uscire dall’ombra per maledire il fuoco del Re.'});
}
MEMS.push(
 {id:'mem_roots',x:DEPTHS.find(d=>d.id=='roots').cx+6,z:60,zone:'Radici del Rogo',
  title:'Giuramento del Giardiniere',
  quote:'«Le radici non bevono più acqua, mio Re. Bevono il mio sangue e chiedono ancora legna.»',
  text:'Parole graffiate col pugnale sulla parete annerita dell’atrio. È la testimonianza di Malcor, sceso sotto le falesie per custodire le radici dell’Albero Bianco.\n\nLe ultime righe sono illeggibili: la corteccia bruciata è cresciuta sopra la pietra, sigillando la supplica di chi non è mai riuscito a risalire.'},
 {id:'mem_ossuary',x:DEPTHS.find(d=>d.id=='ossuary').cx-6,z:60,zone:'Ossario del Gelo',
  title:'Corona del Primogenito',
  quote:'«Qui giace Soren, che non regnò mai. Che suo fratello Aldren abbia più fortuna contro l’inverno.»',
  text:'Un’iscrizione funebre incisa nel marmo azzurro dell’Ossario. Prima che il Gelo Senza Nome colpisse la piccola Lira, aveva già spento il fratello maggiore di Aldren e Nera.\n\nSotto la lapide qualcuno ha aggiunto una riga spezzata: «Il sigillo della bara è rotto dall’interno.»'}
);
if(WORLD_MIN<=-320){
  MEMS.push(
   {id:'mem_salt_wreck',x:-221,z:91,zone:'Saline di Mirra',
    title:'Diario di Bordo di Mirra',
    quote:'«All’alba l’acqua scese di tre braccia. A mezzogiorno le chiglie toccarono il sale. Alla sera i bambini smisero di piangere.»',
    text:'Pagine rigide di salsedine rimaste tra i relitti arenati della baia occidentale. La flotta di Sàlmar doveva portare gli abitanti di Vael oltre il mare prima che la cenere soffocasse le coste.\n\nNessuna nave riuscì a lasciare il porto: il calore del Rogo prosciugò la baia in una sola notte, trasformando la fuga in una fossa bianca.'},
   {id:'mem_salt_anchor',x:-289,z:-32,zone:'Saline di Mirra',
    title:'Giuramento della Marea',
    quote:'«Non aprite i boccaporti finché non sentite le onde. L’ammiraglio vi darà il segnale.»',
    text:'Un ordine inchiodato a una tavola di quercia bianca oltre lo scafo di Sàlmar. I marinai ubbidirono fino all’ultimo respiro.\n\nOra che i ponti sono sfondati dal sale, Sàlmar continua a girare intorno al proprio relitto con l’ancora in pugno, attendendo una marea che non può più tornare.'},
   {id:'mem_dawn_lens',x:-132,z:-255,zone:'Alture dell’Aurora',
    title:'Lettera dell’Osservatorio',
    quote:'«Maestà, l’inverno che scende non è un nemico da bruciare: è la fine di una stagione. Se accenderete l’Albero, condannerete i morti a non riposare.»',
    text:'Una copia sigillata dell’avvertimento che Eidra inviò alla Rocca Cinerea prima del Rogo. Il sigillo reale non è mai stato rotto: nessuno a corte ebbe il coraggio di consegnarla a un padre in lutto.\n\nCosì l’osservatorio boreale tacque, e il cielo si riempì di fuliggine.'},
   {id:'mem_dawn_sky',x:74,z:-263,zone:'Alture dell’Aurora',
    title:'Epitaffio del Primo Inverno',
    quote:'«Sotto queste creste giace il principe Soren, primo tributo al Gelo. Scendi a sud-est se vuoi vedere cosa diventa una corona nella brina.»',
    text:'Una stele ghiacciata lungo il passo orientale che collega le Alture dell’Aurora al sentiero del Titano.\n\nIndica l’ingresso nascosto dell’Ossario del Gelo, dove il fratello maggiore di Aldren e Nera fu nascosto agli occhi del regno molto prima che l’Albero prendesse fuoco.'}
  );
}

/* ---------- 3 Viandanti Tragici (NPC 3D con questline) ---------- */
MESH.npc_taren=human({cloth:0x3f3932,armor:0x52493f,metal:0x777068,skin:0x9b8c7c,helm:'hood',hood:0x38322c,skirt:0x3a342e,wp:'none',cape:0x4a4238});
MESH.npc_vaelia=human({cloth:0x233540,armor:0x2e4552,metal:0x8fa8b0,skin:0xb0b8bc,helm:'hood',hood:0x1f313b,skirt:0x233540,wp:'none',cape:0x2a4452});
MESH.npc_bran=human({cloth:0x3d2825,armor:0x4e4844,metal:0x706a66,skin:0xa8927c,helm:'cap',plate:1,pad:.11,wp:'none',shield:0x552924,skirt:0x3d2825,cape:0x522521});
MESH.npc_orin=human({cloth:0x4b4648,armor:0x777378,metal:0xb4b8be,skin:0x9e9288,helm:'hood',hood:0x5d575b,skirt:0x464246,wp:'none',cape:0x665e62});

function safeGround(x,z){
  const e={x,z,y:hAt(x,z)};
  if(!depthAt(x)){collide(e,.55);collide(e,.55);e.y=hAt(e.x,e.z)}
  return e
}
// Assesta le coordinate di superficie delle memorie fuori da alberi/rocce
for(const m of MEMS){const p=safeGround(m.x,m.z);m.x=p.x;m.z=p.z;m.y=p.y}

function mkNpc(id,name,mesh,sitting){
  const e=mkE({scale:1,r:.4,w:1},0,0,0);
  e.id=id;e.name=name;e.mesh=mesh;e.sitting=sitting;
  if(sitting){e.clip=CL.sit;e.ct=.65}
  return e
}
const SNPC={
  taren:mkNpc('taren','Taren, pellegrino cieco','npc_taren',true),
  vaelia:mkNpc('vaelia','Vaelia, penitente del lago','npc_vaelia',false),
  bran:mkNpc('bran','Bran, disertore della fornace','npc_bran',true),
  orin:mkNpc('orin','Orin, nostromo di sale','npc_orin',true)
};
const NPC_POS={
  taren:[safeGround(-11.5,36),safeGround(102.5,29.5),safeGround(13,-71)],
  vaelia:[safeGround(-101.5,162.5)],
  bran:[safeGround(11,146),safeGround(158,102),safeGround(-19,-142)],
  orin:WORLD_MIN<=-320?[safeGround(-257,57),safeGround(-76,-290)]:[safeGround(0,180),safeGround(0,180)]
};
const VAELIA_ECHO=safeGround(-111,156);

function tarenStage(){if(WF('gate'))return 2;if(WF('serin'))return 1;return 0}
function vaeliaStage(){
  if(WF('neride')&&S.f.st_vaelia_1&&(WF('gate')||WF('king')||WF('serin')||WF('beast')||WF('triad')))return 2;
  if(WF('neride'))return 1;
  return 0
}
function branStage(){
  if(WF('vark'))return 2;
  if(S.fires.kiln||WF('beast')||WF('serin')||WF('triad'))return 1;
  return 0
}
function orinStage(){return WF('salmar')?1:0}
function syncNpcs(){
  const ts=tarenStage(),tp=NPC_POS.taren[ts];
  SNPC.taren.active=true;SNPC.taren.stage=ts;SNPC.taren.x=tp.x;SNPC.taren.y=tp.y;SNPC.taren.z=tp.z;
  const vs=vaeliaStage(),vp=NPC_POS.vaelia[0];
  SNPC.vaelia.active=vs<2;SNPC.vaelia.stage=vs;SNPC.vaelia.x=vp.x;SNPC.vaelia.y=vp.y;SNPC.vaelia.z=vp.z;
  const bs=branStage(),bp=NPC_POS.bran[bs];
  SNPC.bran.active=true;SNPC.bran.stage=bs;SNPC.bran.x=bp.x;SNPC.bran.y=bp.y;SNPC.bran.z=bp.z;
  const os=orinStage(),op=NPC_POS.orin[os];
  SNPC.orin.active=WORLD_MIN<=-320;SNPC.orin.stage=os;SNPC.orin.x=op.x;SNPC.orin.y=op.y;SNPC.orin.z=op.z;
}
syncNpcs();

/* ---------- sussurri non bloccanti ---------- */
let whT=0;
function whisper(text,who='',sec=6.5){
  if(!text)return;
  whEl.children[0].textContent=text;
  whEl.children[1].textContent=who||'';
  whEl.classList.add('on');
  whT=sec
}

/* ---------- aiuto stato storia ---------- */
const truthCount=()=>['mem_morwen','mem_gate','mem_throne','mem_triad_choir'].filter(k=>S.f[k]).length+(S.f.st_bran_truth?1:0)+(S.f.st_nera_truth?1:0);
const hasTruth=()=>!!(S.f.st_nera_truth||S.f.st_bran_truth||truthCount()>=2);
const memFound=()=>MEMS.filter(m=>S.f[m.id]).length;
const bossFound=()=>Object.keys(BOSS_LORE).filter(k=>k in BOSS&&(WF(k)||S.f['mem_boss_'+k])).length;
const bossTotal=()=>Object.keys(BOSS_LORE).filter(k=>k in BOSS).length;
const storyProgressLabel=()=>`${memFound()}/${MEMS.length} memorie · ${bossFound()}/${bossTotal()} caduti`;

/* ---------- UI cinematografica (Prologo & Finali) ---------- */
const STUI={mode:null,slides:[],idx:0,onDone:null,prevMode:null,bookTab:'story',bookIdx:0,bookBack:null};

function openCinema(slides,o={}){
  STUI.mode='cin';STUI.slides=slides;STUI.idx=0;STUI.onDone=o.onDone||null;
  cinEl.className='on'+(o.theme?' '+o.theme:'');
  $('#hud').style.opacity=0;
  mEl.className='hid';MI=null;
  if(G.mode=='play'){G.mode='story';unlock()}
  renderCin();
  storyChime(o.chime||'dread')
}
function renderCin(){
  const s=STUI.slides[STUI.idx];if(!s)return;
  cinEl.querySelector('.kicker').textContent=s.k||'';
  cinEl.querySelector('h2').textContent=s.h||'';
  const body=cinEl.querySelector('.body');
  body.style.opacity=0;
  setTimeout(()=>{body.textContent=s.b||'';body.style.opacity=1},60);
  cinEl.querySelector('.meta').textContent=s.meta||'';
  const bar=cinEl.querySelector('.bar');bar.innerHTML='';
  const last=STUI.idx>=STUI.slides.length-1;
  if(s.actions&&s.actions.length){
    for(const a of s.actions){
      const b=document.createElement('button');
      b.textContent=a.t;if(a.pri)b.className='pri';
      if(a.off){b.disabled=true;b.style.opacity=.45}
      b.onclick=()=>{snd('ok');a.f()};
      bar.append(b)
    }
    selectEnding(0);
    bindHint(cinEl.querySelector('.hint'),['Frecce per scegliere · Invio per confermare','{filters} Scegli · {accept} Conferma'])
  }else{
    const nx=document.createElement('button');
    nx.className='pri';
    nx.textContent=last?(s.endLabel||'Entra nelle Terre di Cenere'):'Continua';
    nx.onclick=()=>{snd('ui');nextCin()};
    bar.append(nx);
    if(!last&&!s.noSkip){
      const sk=document.createElement('button');
      sk.textContent='Salta';
      sk.onclick=()=>{snd('ui');finishCin()};
      bar.append(sk)
    }
    const n=(STUI.idx+1)+' / '+STUI.slides.length+'  ·  ';
    bindHint(cinEl.querySelector('.hint'),[
      n+'Spazio o Invio per continuare'+(!last&&!s.noSkip?' · Esc per saltare':''),
      n+'{accept} Continua'+(!last&&!s.noSkip?' · {back} Salta':'')
    ])
  }
}
function selectEnding(dir){
  const buttons=Array.from(cinEl.querySelectorAll('.bar button:enabled'));
  if(!buttons.length)return;
  const i=max(0,buttons.findIndex(b=>b.classList.contains('pri')));
  const selected=buttons[(i+dir+buttons.length)%buttons.length];
  for(const b of buttons)b.classList.toggle('pri',b===selected)
}
function nextCin(){
  if(STUI.mode!='cin')return;
  const s=STUI.slides[STUI.idx];
  if(s&&s.actions&&s.actions.length)return;
  if(STUI.idx<STUI.slides.length-1){STUI.idx++;renderCin()}
  else finishCin()
}
function finishCin(){
  cinEl.className='';
  const cb=STUI.onDone;
  STUI.mode=null;STUI.onDone=null;
  if(cb)cb();else closeMenu()
}

/* ---------- Scheda Memoria / Eco ---------- */
function openCard(tag,title,quote,text,onClose){
  STUI.mode='card';STUI.onDone=onClose||null;
  cardEl.querySelector('.tag').textContent=tag;
  cardEl.querySelector('h2').textContent=title;
  const q=cardEl.querySelector('.quote');
  q.textContent=quote||'';q.style.display=quote?'':'none';
  cardEl.querySelector('p').textContent=text;
  cardEl.classList.remove('hid');
  $('#hud').style.opacity=0;
  if(G.mode=='play'){G.mode='story';unlock()}
  storyChime('mem')
}
function closeCard(){
  cardEl.classList.add('hid');
  const cb=STUI.onDone;STUI.mode=null;STUI.onDone=null;
  if(cb)cb();else closeMenu()
}
cardEl.querySelector('button').onclick=()=>{snd('ui');closeCard()};

/* ---------- Cronaca delle Ceneri ---------- */
function storyChapters(){
  const ch=[
    {t:'Atto I · Il Risveglio nella Cappella',sub:S.f.elk?'Compiuto':'In corso',
     q:'«Ventisei si sono alzati prima di te. Nessuno ha più risposto al proprio nome.»',
     b:'Ti sei risvegliato fra le lapidi della Cappella del Risveglio, con la spada consunta di un pellegrino senza passato. Nera, la custode delle braci, ti ha indicato l’Albero in fiamme all’orizzonte e ti ha affidato il Cervo Pallido.\n\nIl suo ordine è semplice e spietato: strappa i tre Sigilli a Ulmarg nella Palude di Morgh, a Serin nelle Rovine di Vael e ai Tre Giurati nel Chiostro del Giuramento, apri la Rocca Cinerea a nord e metti fine al rogo di Re Aldren.'},
    {t:'Atto II · I Tre Sigilli della Quarantena',sub:hasSeals()?'Tutti e tre spezzati':WF('gate')?'Rocca già aperta':`${sealCount()} di 3`,
     q:'«Non chiusero il cancello per tenere fuori i nemici. Lo chiusero per murarvi dentro il loro Re.»',
     b:`Sigillo del Muschio (Santuario delle Radici Marce): ${WF('beast')?'Spezzato. Ulmarg ha finalmente trovato il freddo che cercava nel fango.':'Ancora intatto. La bestia marcisce nella palude profonda a ovest.'}\n\nSigillo della Luna (Cattedrale Spezzata della Luna): ${WF('serin')?'Spezzato. Serin è caduta sussurrando il nome dell’uomo che non seppe uccidere.':'Ancora intatto. La Lama della Luna danza oltre le rovine a est.'}\n\nSigillo del Giuramento (Abbazia del Giuramento): ${WF('triad')?'Spezzato. Varen, Kael e Liora sono finalmente sciolti dal patto di sangue che li incatenava.':'Ancora intatto. I Tre Giurati vegliano nell’Abbazia del Giuramento a sud-ovest, legati a un solo battito.'}`},
    {t:'Atto III · La Verità del Rogo',sub:hasTruth()?'Svelata':'Nascosta nella cenere',
     q:hasTruth()?'«Le mani del Re tremavano troppo. Fu sua sorella a raccogliere la torcia dalla polvere.»':'«Qualcosa nel racconto di Nera non torna. Cerca fra le memorie del mondo e ascolta i viandanti.»',
     b:hasTruth()?'Hai ricostruito la verità che Nera ti aveva taciuto: Aldren non rifiutò di morire per arroganza. Distrutto dalla morte della figlia Lira, si offrì all’Albero Bianco per salvare Vael dal Gelo.\n\nMa la notte del Rogo il Re si piegò in lacrime e non riuscì ad accendere il fuoco. Fu Nera — sua sorella minore — a prendere la torcia e a dare fuoco alle radici. Da secoli sconta la colpa risvegliando i morti uno dopo l’altro per porre fine al tormento di suo fratello.':'Nera afferma che Aldren brucia per aver rifiutato la morte, eppure i monumenti, i boss e i pochi sopravvissuti sembrano piangere il Re più che odiarlo.\n\nParla con Bran il disertore, esplora le rovine di Morwen e leggi gli editti davanti alla Rocca Cinerea.'},
    {t:'Atto IV · I Viandanti della Cenere',sub:'Storie di chi resta',
     q:'«Nelle Terre di Cenere nessuno trova ciò che cerca. O trova troppo tardi ciò che resta.»',
     b:`Taren, il pellegrino cieco: ${tarenStage()==0?'Siede presso il Crocevia delle Braci, cercando ancora notizie della figlia perduta a Vael.':tarenStage()==1?'Ha raggiunto la Porta di Vael. Fra le case vuote ha trovato soltanto un nastro bruciato.':'Si è trascinato fino alla Soglia della Rocca. Ormai non ricorda più né il volto della figlia né il tuo.'}\n\nVaelia, la penitente del lago: ${vaeliaStage()==0?'Veglia alla Riva dei Sussurri, pregando che qualcuno faccia tacere Neride e le voci del lago.':vaeliaStage()==1?'Ora che il lago tace, non sente più nemmeno la voce di sua madre. Ti guarda con un rimprovero muto.':'È scomparsa dalla riva. Sul bordo dell’acqua resta soltanto il suo eco.'}\n\nBran, il disertore: ${branStage()==0?'Si nasconde vicino al primo bivio della piana, perseguitato dal ricordo della notte del Rogo.':branStage()==1?'È tornato alla Fornace Spenta, ma non ha il coraggio di affrontare Vark tra il basalto.':'Ha raggiunto il Cortile del Re per guardare Aldren un’ultima volta e liberarsi finalmente dal segreto su Nera.'}`+(WORLD_MIN<=-320?`\n\nOrin, il nostromo di sale: ${orinStage()==0?'Siede al Molo Bianco tra i relitti di Mirra, pregando qualcuno di far posare l’ancora all’ammiraglio Sàlmar.':'Ha risalito le Alture dell’Aurora fino alla Scala del Cielo, scoprendo che oltre il mare prosciugato resta soltanto ghiaccio.'}`:'')},
    {t:'Atto V · La Fine della Cenere',sub:WF('king')?'Compiuto':'In attesa alla Rocca',
     q:WF('king')?'«Il Re tace. Davanti al trono vuoto resta soltanto il peso della scelta.»':'«Oltre il cancello della Rocca, la corona brucia ancora.»',
     b:WF('king')?(S.f.st_ending=='usurp'?'Hai reclamato la Corona di Cenere e hai preso il posto di Aldren davanti all’Albero. Ora bruci tu al suo posto, aspettando che un altro cadavere si alzi dalla Cappella.':S.f.st_ending=='winter'?'Hai lasciato che il fuoco si spegnesse. L’Ultimo Inverno è sceso sulle Terre di Cenere, e Nera si è sbriciolata insieme all’ultima brace.':S.f.st_ending=='oath'?'Hai pronunciato il nome di Lira e spezzato il giuramento che incatenava Aldren e Nera. Ora entrambi riposano nella cenere, e tu resti l’ultimo testimone di un mondo spento.':'Aldren è caduto e il fuoco attende il tuo verdetto.'):'Raggiungi la sala del trono nella Rocca Cinerea a nord. Solo affrontando Re Aldren potrai decidere il destino della fiamma.'}
  ];
  return ch
}

function bookEntries(tab){
  if(tab=='story')return storyChapters().map(c=>({t:c.t,sub:c.sub,tag:'Capitolo della Storia',q:c.q,b:c.b,ok:1}));
  if(tab=='mem')return MEMS.map(m=>S.f[m.id]
    ?{t:m.title,sub:m.zone,tag:'Memoria di Cenere · '+m.zone,q:m.quote,b:m.text,ok:1}
    :{t:'??? (Eco non ascoltato)',sub:m.zone,tag:'Memoria ancora nascosta',q:'',b:`Un’eco pallida attende ancora in: ${m.zone}.\nCerca il bagliore d’argento e cenere fra le rovine o ai margini dei sentieri.`,ok:0});
  if(tab=='boss')return Object.entries(BOSS_LORE).filter(([k])=>k in BOSS).map(([k,v])=>{
    const done=!!(WF(k)||S.f['mem_boss_'+k]);
    return done
      ?{t:ET[k].n,sub:v.title,tag:'Ricordo del Caduto',q:v.quote,b:v.text,foot:`Ultimo respiro: ${v.death[0]}`,ok:1}
      :{t:ET[k].n,sub:'Ancora in vita',tag:'Presagio',q:v.intro[0],b:'Sconfiggi questo custode per risvegliarne il ricordo completo nella Cronaca.',ok:0}
  });
  if(tab=='gear'){
    const out=[];
    for(const k of Object.keys(WPN)){
      const has=S.wps.includes(k);
      out.push(has
        ?{t:WPN[k].n,sub:'Arma · Danno '+wDmg(k),tag:'Cronaca delle Armi',q:WPN[k].d,b:WPN_LORE[k]||'',ok:1}
        :{t:'??? (Arma sconosciuta)',sub:'Non ancora trovata',tag:'Arma perduta',q:'',b:'Quest’arma giace ancora nascosta nelle Terre di Cenere o stretta nel pugno di un boss.',ok:0})
    }
    for(const [k,lore] of Object.entries(ITEM_LORE)){
      if(!INAME[k])continue;
      const has=!!S.f[k];
      out.push(has
        ?{t:INAME[k][0],sub:'Reliquia · '+INAME[k][1],tag:'Cronaca delle Reliquie',q:INAME[k][1],b:lore,ok:1}
        :{t:'??? (Reliquia perduta)',sub:'Non ancora raccolta',tag:'Reliquia sconosciuta',q:'',b:'Una reliquia ancora celata nelle Terre di Cenere o nei sotterranei.',ok:0})
    }
    return out
  }
  if(tab=='build')return gearChronicleList().map(g=>{
    const isArmor=ARMOR_IDS.has(g.id);
    return g.owned
      ?{t:g.n,sub:(isArmor?'Armatura':'Runa')+(g.desc?' · '+g.desc:''),tag:isArmor?'Cronaca delle Armature':'Cronaca delle Rune',q:g.desc||'',b:GEAR_LORE[g.id]||'',ok:1}
      :{t:isArmor?'??? (Armatura perduta)':'??? (Runa sconosciuta)',sub:'Non ancora trovata',tag:isArmor?'Armatura ancora celata':'Runa ancora celata',q:'',b:isArmor?'Un completo ancora nascosto nelle Terre di Cenere o custodito da un caduto. I suoi pezzi si scoprono insieme e si combinano liberamente.':'Una runa incisa ancora celata lungo i sentieri o nei sotterranei delle Terre di Cenere.',ok:0}
  });
  return []
}

function renderBook(){
  const gc=gearChronicleList();
  const tabs=[['story','Storia'],['mem',`Memorie (${memFound()}/${MEMS.length})`],['boss',`Caduti (${bossFound()}/${bossTotal()})`],['gear','Armi e Reliquie']];
  if(gc.length)tabs.push(['build',`Armature e Rune (${gc.filter(g=>g.owned).length}/${gc.length})`]);
  if(!tabs.some(([k])=>k==STUI.bookTab))STUI.bookTab='story';
  bookEl.querySelector('header span').textContent=hasTruth()?'La Verità del Rogo è nota':storyProgressLabel();
  const tb=bookEl.querySelector('.tabs');tb.innerHTML='';
  for(const [k,label] of tabs){
    const b=document.createElement('button');b.textContent=label;
    if(STUI.bookTab==k)b.className='on';
    b.onclick=()=>{snd('ui');STUI.bookTab=k;STUI.bookIdx=0;renderBook()};
    tb.append(b)
  }
  const items=bookEntries(STUI.bookTab);
  STUI.bookIdx=clamp(STUI.bookIdx,0,max(0,items.length-1));
  const ls=bookEl.querySelector('.list');ls.innerHTML='';
  items.forEach((it,i)=>{
    const b=document.createElement('button');
    if(i==STUI.bookIdx)b.classList.add('on');
    if(!it.ok)b.classList.add('lk');
    b.append(it.t);
    if(it.sub){const sm=document.createElement('small');sm.textContent=it.sub;b.append(sm)}
    b.onclick=()=>{snd('ui');STUI.bookIdx=i;renderBook()};
    ls.append(b)
  });
  const cur=items[STUI.bookIdx];
  const vw=bookEl.querySelector('.view');
  if(cur){
    vw.innerHTML='';vw.scrollTop=0;
    const tag=document.createElement('div');tag.className='tag';tag.textContent=cur.tag||'';
    const h2=document.createElement('h2');h2.textContent=cur.t;
    vw.append(tag,h2);
    if(cur.q){const q=document.createElement('div');q.className='quote';q.textContent=cur.q;vw.append(q)}
    const p=document.createElement('p');p.textContent=cur.b||'';vw.append(p);
    if(cur.foot){const ft=document.createElement('div');ft.className='foot';ft.textContent=cur.foot;vw.append(ft)}
  }
  const on=ls.children[STUI.bookIdx];on&&on.scrollIntoView({block:'nearest'})
}

function openChronicle(back){
  STUI.mode='book';STUI.bookBack=back||null;
  mEl.className='hid';MI=null;
  $('#hud').style.opacity=0;
  if(G.mode=='play'){G.mode='story';unlock()}
  bookEl.classList.remove('hid');
  renderBook()
}
function closeChronicle(){
  bookEl.classList.add('hid');
  const back=STUI.bookBack;STUI.mode=null;STUI.bookBack=null;
  if(back){if(G.mode=='story')G.mode='menu';back()}else closeMenu()
}
bookEl.querySelector('[data-st="close"]').onclick=()=>{snd('ui');closeChronicle()};
bookEl.querySelector('[data-st="prologue"]').onclick=()=>{
  snd('ok');bookEl.classList.add('hid');
  const back=STUI.bookBack;
  openCinema(PROLOGUE.map((s,i)=>i==PROLOGUE.length-1?{...s,endLabel:'Torna alla Cronaca'}:s),{
    theme:'ash',chime:'dread',onDone:()=>openChronicle(back)
  })
};

/* ---------- dialoghi a sequenza ---------- */
function saySeq(speaker,lines,done){
  let i=0;
  const nx=()=>{
    if(i<lines.length){
      const last=i==lines.length-1;
      menu(speaker,lines[i++],[{t:last?'Continua':'Avanti',f:nx}],{back:nx})
    }else done()
  };
  nx()
}

/* ---------- Nera, custode delle braci (storia profonda) ---------- */
function neraMainLines(){
  const night=typeof isNight==='function'&&isNight();
  if(WF('king')){
    if(S.f.st_ending=='usurp')return [
      'Hai raccolto la sua corona... e l’Albero brucia di nuovo.',
      'Credevo che abbattere mio fratello avrebbe spento tutto. E invece la brace ha semplicemente trovato un altro cuore da divorare.',
      'Dietro questa cappella la terra di una ventottesima fossa sta già tremando... perdonami, senza nome.'
    ];
    if(S.f.st_nera_truth)return [
      'Il fuoco si è spento... e mio fratello finalmente tace.',
      'Ho le dita fredde per la prima volta in un secolo. Strano... avevo dimenticato che il freddo potesse sembrare gentile.',
      'Resta pure quanto vuoi fra queste pietre, senza nome. Ma non voltarti quando non mi sentirai più rispondere.'
    ];
    return [
      'Aldren è caduto. L’Albero tace, e la cenere smette di salire verso il cielo.',
      'Pensavo che avrei provato sollievo... invece sento soltanto quanto è silenzioso un mondo che ha finito di bruciare.',
      'Sei stato più forte dei ventisei che ti hanno preceduto. Forse anche più sfortunato.'
    ]
  }
  if(WF('gate'))return [
    'Il cancello della Rocca Cinerea è aperto. Da qui sento il vento scendere dalla sala del trono.',
    'Aldren non ti parlerà da sovrano, ma da prigioniero. La sua spada brucia con la carne delle sue stesse mani.',
    night?'Di notte il bagliore dell’Albero sembra ancora più feroce. Non lasciarti impietosire quando lo vedrai in ginocchio.':'Quando salirai i gradini del trono, non guardarlo negli occhi. Colpisci e basta.'
  ];
  if(hasSeals())return [
    'Hai tutti e tre i Sigilli. Il muschio, la luna e il giuramento di sangue si sono finalmente arresi.',
    'Varen, Kael e Liora avevano promesso di non separarsi mai... e la cenere li ha presi in parola. Ora tacciono nello stesso respiro.',
    'Va’ a nord, alla Rocca Cinerea. Apri il cancello e metti fine al rogo di Aldren.'
  ];
  if(sealCount()>0){
    const miss=[];
    if(!WF('beast'))miss.push('Ulmarg nella palude a ovest');
    if(!WF('serin'))miss.push('Serin fra le rovine di Vael a est');
    if(!WF('triad'))miss.push('i Tre Giurati nel Chiostro a sud-ovest della Piana');
    const got=sealCount()==2
      ?`Due Sigilli sono già cenere. Cerca ${miss[0]}.`
      :`Un Sigillo è spezzato. Restano ancora ${miss.join(' e ')}.`;
    return [
      got,
      'Ogni custode che abbatti toglie un altro pezzo di memoria a queste terre. Eppure senza quel sangue il cancello non si aprirà mai.',
      night?'Fai attenzione di notte: quando la luce dell’Albero arretra, le ombre che il fuoco aveva scacciato tornano sui sentieri.':'Se il peso ti piega, cerca i Semi di Brace e le Pietre da Forgia. I caduti li hanno lasciati lungo la strada.'
    ]
  }
  return [
    'Tre Sigilli tengono chiusa la Rocca: la palude di Morgh a ovest, le rovine di Vael a est, e il Chiostro dei Tre Giurati lungo la via a sud-ovest della Piana.',
    night?'Di notte la cenere fa meno male agli occhi... ma le ombre ricordano ciò che il giorno nasconde.':'Se i cadaveri armati ti sbarrano la via, cerca le memorie d’argento fra le pietre: i morti hanno ancora qualcosa da dire.',
    'E non perdere il Cervo Pallido. Era l’unica creatura in questo regno che non aveva paura della neve.'
  ]
}

function neraBossLines(){
  const L=[];
  if(WF('triad'))L.push('I Tre Giurati tacciono finalmente nel loro Chiostro. Varen, Kael e Liora avevano giurato di non lasciarsi mai soli nella brace... e sono diventati la prigione l’uno dell’altro.');
  if(WF('veglia'))L.push('Il Cavaliere della Veglia ha finalmente posato l’alabarda. Aveva seppellito ventidue compagni nella piana, sperando che un giorno il Re uscisse vivo dalla Rocca.');
  if(WF('neride'))L.push('Hai fatto tacere Neride nel Lago delle Voci. Credeva che l’acqua avrebbe salvato il suo popolo dal fuoco... e invece ha soltanto cambiato il modo in cui morivano.');
  if(WF('vark'))L.push('Anche Vark è caduto fra il basalto. Forgiò le catene di Aldren piangendo, e si versò la scoria sulle spalle per non sentire più le sue urla.');
  if(WF('morwen'))L.push('Morwen non sussurra più alle sue sfere. Fu lei a dare ad Aldren l’eresia del Rogo... ma non fu lei ad accendere il fuoco.');
  if(WF('fenra'))L.push('Fenra ha raggiunto la sua padrona oltre il Bosco Muto. Era la lupa di Lira, la figlia del Re. Quando la bambina morì, il bosco non cantò più.');
  if(WF('gorm'))L.push('Gorm giace fra le sue pietre. Ha costruito la Rocca Cinerea pietra dopo pietra, e si è maledetto per ogni singolo blocco.');
  if(WF('oswin')||WF('iriel'))L.push('Sei sceso perfino sotto la terra, dove i morti pregano di dormire e il vetro trattiene le lacrime. Nessuno dei ventisei prima di te era arrivato tanto a fondo.');
  if(WF('malcor'))L.push('Hai raggiunto le Radici del Rogo e liberato Malcor. Quel poveretto ha custodito le radici finché non gli hanno mangiato il cuore.');
  if(WF('soren'))L.push('...hai spento anche Soren, nell’Ossario del Gelo. Era il nostro fratello maggiore. Il Gelo lo prese prima che potesse regnare, e Aldren non si è mai perdonato di averne preso la corona.');
  if(typeof BOSS!=='undefined'&&BOSS.salmar&&WF('salmar'))L.push('Sàlmar ha posato l’ancora fra le saline. Prometteva di portare via il regno per mare, ma l’Albero bevve le onde prima che salpasse.');
  if(typeof BOSS!=='undefined'&&BOSS.eidra&&WF('eidra'))L.push('Eidra tace sulle Alture dell’Aurora. Aveva supplicato Aldren di accettare l’inverno senza accendere il Rogo... aveva ragione lei, fin dal principio.');
  if(typeof BOSS!=='undefined'&&BOSS.nivara&&WF('nivara'))L.push('Hai spento anche Nivara, la custode dell’eclissi. Odiava la luce malata dell’Albero più di chiunque altro.');
  if(!L.length)L.push('I custodi di Vael non erano mostri, un tempo. Erano cavalieri, fabbri, madri e veggenti. Il Rogo ha semplicemente impedito loro di morire quando era il momento.');
  return L
}

function neraTruthLines(){
  if(S.f.st_nera_truth)return [
    'Te l’ho già confessato tutto, senza nome. Non ho più segreti dietro questo cappuccio.',
    'Io ero la sorella minore di Aldren. La notte in cui il Gelo uccise Lira, mio fratello si inginocchiò alle radici dell’Albero Bianco, pronto a bruciare per salvare il regno... ma non ebbe la forza di accendere la torcia.',
    'Fui io a raccoglierla. Fui io a dargli fuoco, convinta di fargli coraggio. E quando le sue urla squarciarono il cielo, fuggii qui come una ladra.',
    'Se raggiungerai il trono... pronuncia il nome di Lira davanti alla cenere. È l’unica parola che può spezzare il nostro giuramento.'
  ];
  return [
    '...chi ti ha parlato della torcia? Le pietre del castello? O quel disertore che ancora porta lo scudo di mio fratello?',
    'Sì. Ti ho mentito fin dal primo respiro, proprio come ho mentito ai ventisei che giacciono dietro questa cappella.',
    'Aldren non ha mai rifiutato di morire. Quando mia nipote Lira morì nel Gelo, lui offrì la propria vita alle radici dell’Albero per salvare Vael. Ma all’ultimo istante le sue mani tremarono.',
    'Fui io, sua sorella Nera, a raccogliere la torcia dalla polvere e a gettarla sulle radici. Ho acceso io questo inferno... e non ho mai avuto il coraggio di risalire a nord per guardarlo bruciare.',
    'Per questo ti ho tirato fuori dalla fossa. Per questo ti ho dato il Cervo Pallido di Lira. Quando sarai davanti al trono vuoto... pronuncia il nome di Lira. Spezza il giuramento che mi lega a lui, anche se dovessi ridurmi in polvere.'
  ]
}

function talkNera(){
  if(!S.f.elk){
    const intro=[
      'Ti sei alzato, dunque. Ventisei prima di te sono usciti da quelle fosse dietro la cappella. Nessuno è tornato.',
      'Guarda a nord: l’Albero brucia da quando Re Aldren ha rifiutato di morire, trascinando il regno di Vael nella cenere. Tre Sigilli tengono chiuso il cancello della sua Rocca.',
      'Uno marcisce con la Bestia nelle profondità della palude a ovest, uno è stretto fra le dita di Serin oltre le rovine a est, e il terzo è custodito dai Tre Giurati nel Chiostro a sud-ovest. Strappali tutti e tre, e metti fine al suo rogo.',
      'Prendi il Cervo Pallido. Chiamalo con {mount}, corre più veloce del rimorso... e apparteneva a qualcuno che non può più cavalcarlo.'
    ];
    return saySeq('Nera, custode delle braci',intro,()=>{
      S.f.elk=1;save();send({t:'elk'});closeMenu();
      snd('mount');tip('Ottenuto: Cervo Pallido. Premi {mount} per cavalcare.',5)
    })
  }
  const hub=()=>{
    const items=[
      {t:'Ascolta Nera',r:'La tua strada',f:()=>saySeq('Nera, custode delle braci',neraMainLines(),hub)},
      {t:'Chiedi dei caduti di Vael',r:`${bossFound()}/${bossTotal()}`,f:()=>saySeq('Nera, custode delle braci',neraBossLines(),hub)}
    ];
    if(hasTruth()||S.f.st_bran_truth||truthCount()>=2){
      items.push({
        t:S.f.st_nera_truth?'Ricorda la confessione di Nera':'Chiedi chi accese la torcia del Rogo',
        r:S.f.st_nera_truth?'Verità nota':'Segreto',
        f:()=>saySeq('Nera, custode delle braci',neraTruthLines(),()=>{
          if(!S.f.st_nera_truth){
            S.f.st_nera_truth=1;save();storyChime('dread');
            whisper('Hai scoperto la colpa di Nera. Ora conosci il nome di Lira.','Verità del Rogo svelata',7)
          }
          hub()
        })
      })
    }
    items.push(
      {t:'Apri la Cronaca delle Ceneri',r:'{book}',f:()=>openChronicle(hub)},
      {t:'Lascia',f:closeMenu}
    );
    menu('Nera, custode delle braci','Le sue mani sono coperte di fuliggine antica. Non alza mai lo sguardo verso nord.',items,{back:closeMenu})
  };
  hub()
}

/* ---------- dialoghi dei 3 Viandanti Tragici ---------- */
function talkStoryNpc(npc){
  if(npc.id=='taren'){
    const st=tarenStage();
    if(st==0){
      const lines=S.f.st_taren_0
        ?['Se attraversi le Rovine di Vael, guarda nelle case a sud della strada. Mia figlia portava un nastro azzurro... ma stai lontano da Serin. Quella donna danza solo con i morti.']
        :['Oh... passi vivi? O almeno qualcuno che non trascina la spada sul selciato.',
          'Mi chiamo Taren. Non ci vedo più da quando il cielo prese fuoco, ma conosco ancora la strada per Vael. Mia figlia è rimasta là dentro la sera in cui chiusero la Rocca.',
          'Non posso oltrepassare i veggenti da solo. Se passi fra quelle case, guarda se qualcuno canta ancora... prendi queste poche ceneri: a un cieco non servono più.'];
      return saySeq('Taren, pellegrino cieco',lines,()=>{
        if(!S.f.st_taren_0){S.f.st_taren_0=1;S.souls+=300;snd('item');toast('Taren ti affida 300 ceneri',3);save()}
        closeMenu()
      })
    }
    if(st==1){
      const lines=S.f.st_taren_1
        ?['Ah... ah ah... non preoccuparti per me, straniero. Almeno adesso posso smettere di camminare verso est.']
        :['Sei tornato... e la Lama della Luna tace. Ho sentito cadere il silenzio sulle rovine e mi sono trascinato fino alla porta.',
          'Ho frugato nella casa vicino alla piazza. C’era solo questo pezzo di stoffa bruciata... era il suo nastro. Lo riconosco dal nodo che le facevo io al mattino.',
          'Ah... ah ah... allora non ha più freddo, vero? Sì, dev’essere così. Andrò verso la Rocca, ora. Voglio vedere in faccia il re che ci ha tolto persino il diritto di seppellire i nostri figli.'];
      return saySeq('Taren, pellegrino cieco',lines,()=>{S.f.st_taren_1=1;save();closeMenu()})
    }
    const lines=S.f.st_taren_2
      ?['...il nastro... dove ho messo il nastro? Chi sei tu?... fa così freddo davanti a questo cancello...']
      :['...chi cammina? È... sei tu, piccola mia? No... hai le mani che sanno di ferro e di cenere.',
        'Avevo un motivo per venire fino a questo cancello... lo giuro. Qualcuno da maledire... o qualcuno da ritrovare. Ma la nebbia mi ha bevuto anche il suo nome.',
        'Prendi questa pietra, straniero. Non ricordo più perché la stringevo nel pugno... ma forse a te serve per spezzare la corona.'];
    return saySeq('Taren, pellegrino cieco',lines,()=>{
      if(!S.f.st_taren_2){S.f.st_taren_2=1;S.stone+=1;snd('item');toast('Ottenuta: Pietra da Forgia (dono di Taren)',3.5);save()}
      closeMenu()
    })
  }
  if(npc.id=='vaelia'){
    const st=vaeliaStage();
    if(st==0){
      const lines=S.f.st_vaelia_0
        ?['L’isola è oltre gli archi sommersi, a ovest. Spegni il canto di Neride, ti prego... così mia madre potrà smettere di chiamarmi dall’acqua.']
        :['Senti anche tu il lago? Tutti dicono che canta, ma non è un canto.',
          'Quando il cielo diventò rosso, Neride disse a mia madre che sott’acqua il fuoco del Re non sarebbe mai arrivato. Scesero insieme fra gli archi di pietra. Solo Neride è risalita.',
          'Da allora mia madre mi chiama da sotto le onde, giorno e notte. Se hai una lama abbastanza forte, attraversa il lago e metti fine alla Voce. Fa’ che mia madre possa finalmente riposare.'];
      return saySeq('Vaelia, penitente del lago',lines,()=>{S.f.st_vaelia_0=1;save();closeMenu()})
    }
    const lines=S.f.st_vaelia_1
      ?['Non c’è più una sola voce sul lago. Solo acqua nera... lasciami sola, ti prego.']
      :['...il lago tace.',
        'Neride è caduta, e le voci si sono spente tutte insieme. Non sento più il pianto sotto le onde...',
        '...ma non sento più nemmeno mia madre. Era l’ultima cosa viva che mi restava in questo mondo marcio. Perché... perché mi hai ascoltata?',
        'Prendi queste ceneri e vattene. Stanotte l’acqua è calma. Forse se scendo abbastanza in fondo riuscirò a sentirla di nuovo.'];
    return saySeq('Vaelia, penitente del lago',lines,()=>{
      if(!S.f.st_vaelia_1){S.f.st_vaelia_1=1;S.souls+=650;snd('item');toast('Vaelia lascia cadere 650 ceneri nella sabbia',3.5);save()}
      closeMenu()
    })
  }
  if(npc.id=='bran'){
    const st=branStage();
    if(st==0){
      const lines=S.f.st_bran_0
        ?['Se sali alle Falesie di Scoria, a est, incontrerai Vark il fabbro. Digli che Bran il vigliacco è ancora vivo... e che non dorme da un secolo.']
        :['Abbassa la spada, pellegrino. Io ho smesso di combattere per la corona la notte in cui l’Albero prese fuoco.',
          'Ero nella guardia del Re, con lo scudo che vedi. Quando Aldren ordinò a Vark di forgiare le catene per legarlo alle radici, io gettai la spada nel fango e scappai come un cane.',
          'Tutti maledicono il Re, ma io c’ero quella notte. Ho visto chi aveva davvero le mani sporche di fuliggine... ma non riesco a dirlo finché il martello di Vark risuona ancora sulle falesie.'];
      return saySeq('Bran, disertore della fornace',lines,()=>{S.f.st_bran_0=1;save();closeMenu()})
    }
    if(st==1){
      const lines=S.f.st_bran_1
        ?['Sento il suo maglio battere il basalto fin qui. Se lo liberi dal suo tormento, ti aspetterò nel cortile della Rocca... e ti dirò la verità sulla donna della Cappella.']
        :['Ce l’hai fatta fin qui, eh? Anche io sono tornato alle Falesie di Scoria per chiedere perdono a Vark.',
          'È lì oltre gli archi, tra le colonne nere. Ha fuso la scoria sulle proprie spalle pur di punirsi per le catene che forgiò per Aldren.',
          'Io non ho il fegato di varcare quella soglia. Se riesci a dargli la pace che cerca, raggiungimi poi dentro la Rocca Cinerea. Ho un debito di verità verso di te.'];
      return saySeq('Bran, disertore della fornace',lines,()=>{S.f.st_bran_1=1;save();closeMenu()})
    }
    const lines=S.f.st_bran_truth
      ?['Torna da Nera alla Cappella e guardala in faccia. Chiedile chi raccolse la torcia quando Aldren si inginocchiò. Io resto qui, a fare la guardia a un re che ormai è solo cenere.']
      :['Il martello sulle falesie ha smesso di battere... grazie, pellegrino. Ora posso finalmente sputare fuori ciò che mi marcisce in gola da secoli.',
        'La custode che ti ha risvegliato alla Cappella — Nera — ti ha detto che Aldren brucia per arroganza, vero? È una menzogna.',
        'Nera è la sorella minore del Re. La notte del Rogo, Aldren si inginocchiò davanti all’Albero Bianco piangendo per la piccola Lira, incapace di appiccare il fuoco. Fu Nera a raccogliere la torcia dalla polvere e a gettarla sulle radici.',
        'Lei è scappata a sud, e da allora risveglia morti come te per finire il lavoro che non ha il coraggio di guardare. Torna da lei e chiedile della torcia... oppure ricorda il nome di Lira quando sarai davanti al trono.'];
    return saySeq('Bran, disertore della fornace',lines,()=>{
      if(!S.f.st_bran_truth){
        S.f.st_bran_truth=1;S.stone+=1;save();storyChime('dread');
        toast('Pietra da Forgia ottenuta · Verità del Rogo scoperta',4);
        whisper('Bran ha svelato il segreto di Nera. Parla con lei alla Cappella.','Segreto svelato',7)
      }
      closeMenu()
    })
  }
  if(npc.id=='orin'){
    const st=orinStage();
    if(st==0){
      const lines=S.f.st_orin_0
        ?['Sàlmar è a nord-ovest del molo, fra i relitti più grandi. Non si è ancora accorto che sotto la sua nave c’è solo sale.']
        :['Ehi, camminatore... dimmi la verità, perché il sale mi ha bruciato gli occhi: vedi almeno un filo d’acqua laggiù a ovest?',
          'No, eh? Lo sapevo. La notte in cui l’Albero si accese, l’ammiraglio Sàlmar fece salire mezza costa sulle nostre navi e inchiodò i boccaporti per tenere fuori la cenere. Poi il mare si ritirò in un’ora sola.',
          'Da allora trascina la sua ancora fra le carcasse di legno chiamando la marea. Prendi queste ceneri di cambusa e fagli posare il ferro: merita di smettere di aspettare il vento.'];
      return saySeq('Orin, nostromo di sale',lines,()=>{
        if(!S.f.st_orin_0){S.f.st_orin_0=1;S.souls+=450;snd('item');toast('Orin ti affida 450 ceneri',3);save()}
        closeMenu()
      })
    }
    const lines=WF('eidra')
      ?(S.f.st_orin_1
        ?['Nessun mare a ovest, nessun cielo a nord. Almeno qui il vento non sa di fumo... resta pure, se hai freddo anche tu.']
        :['Sei arrivato fin quassù... e hai fatto tacere anche la Tessitrice dell’osservatorio.',
          'Sono salito sulle Alture sperando che dall’alto si vedesse un altro mare, oltre il sale. Invece c’è solo ghiaccio, e un cielo che non cambia mai stagione.',
          'Ah... ah ah... aveva ragione Eidra. Tieni questa pietra, marinaio della cenere: io non ho più nessun porto dove andare.'])
      :(S.f.st_orin_1
        ?['L’osservatorio è più a est lungo la cresta. Eidra sta ancora cucendo il cielo col gelo... almeno lei prova a ricordare com’era prima del Rogo.']
        :['Ce l’hai fatta... ho sentito l’ancora di Sàlmar cadere nel sale per l’ultima volta.',
          'Mi sono arrampicato fino alle Alture dell’Aurora perché volevo guardare l’orizzonte da lassù, lontano dagli scafi vuoti. Ma quassù fa un freddo che spacca le ossa.',
          'Prendi questa pietra che tenevo nella tasca del cappotto. Più a est c’è Eidra: diceva che il fuoco del Re non avrebbe mai salvato nessuno. Guardati intorno, e dimmi se aveva torto.']);
    return saySeq('Orin, nostromo di sale',lines,()=>{
      if(!S.f.st_orin_1){S.f.st_orin_1=1;S.stone+=1;snd('item');toast('Ottenuta: Pietra da Forgia (dono di Orin)',3.5);save()}
      closeMenu()
    })
  }
}

/* ---------- Tre Finali Drammatici ---------- */
function playEnding(kind){
  // Conserva anche l'epilogo dei salvataggi precedenti alla galleria.
  if(endingFilms.includes(S.f.st_ending))S.f['film_'+S.f.st_ending]=1;
  S.f.st_ending=kind;S.f['film_'+kind]=1;save();
  if(!NET.on&&O.films!==0&&playFilm(kind,()=>{
    G.mode='story';endingPages(kind)
  })){
    cinEl.className='';STUI.mode=null;STUI.onDone=null;
    return
  }
  endingPages(kind)
}
function endingPages(kind){
  const m=Math.floor(S.time/60),stats=`Tempo ${Math.floor(m/60)} h ${m%60} min  ·  Morti ${S.deaths}  ·  Livello ${lvl()}  ·  Memorie ${memFound()}/${MEMS.length}`;
  const afterActions=[
    {t:'Continua a esplorare le Terre di Cenere',pri:1,f:finishCin},
    {t:'Nuovo ciclo (nemici più forti)',off:!!NET.on,f:()=>{
      finishCin();
      S.ng++;
      for(const k in BOSS)delete S.f[k];
      delete S.f.gate;
      for(const d of DEPTHS)delete S.f[d.gateKey];
      for(const k of['st_taren_0','st_taren_1','st_taren_2','st_vaelia_0','st_vaelia_1','st_bran_0','st_bran_1','st_orin_0','st_orin_1','st_ending'])delete S.f[k];
      S.fire='start';S.drop=null;begin()
    }}
  ];
  if(kind=='usurp'){
    openCinema([
      {k:'Finale I · L’Eredità della Cenere',h:'La Corona che Brucia',
       b:'Ti chini davanti al corpo fuso di Aldren e raccogli la corona dalla cenere calda.\n\nQuando ti siedi sul trono vuoto, le radici dell’Albero si destano sotto la pietra. Il fuoco risale lungo la tua spada, avvolge le tue braccia, ti divora il nome prima ancora della carne.'},
      {k:'Finale I · L’Eredità della Cenere',h:'Il Ciclo Continua',
       b:'L’Albero riprende ad ardere nel cielo grigio. Le terre di Vael non muoiono — e non guariscono.\n\nMolto lontano, a sud, dietro la Cappella del Risveglio, la terra di una ventottesima fossa comincia lentamente a tremare. Qualcuno sta già arrivando per uccidere anche te.',
       meta:stats,actions:afterActions}
    ],{theme:'ash',chime:'end'})
  }else if(kind=='winter'){
    openCinema([
      {k:'Finale II · L’Ultimo Inverno',h:'Il Silenzio della Brace',
       b:'Lasci cadere la lama nella polvere e volti le spalle al trono.\n\nSenza più un cuore che lo nutra, il grande Albero a nord emette un solo gemito profondo — poi ogni fiamma muore. Per la prima volta dopo secoli, dal cielo scende neve vera, grigia e gelida.'},
      {k:'Finale II · L’Ultimo Inverno',h:'Nessuna Alba',
       b:'Nella Cappella del Risveglio, il primo falò si spegne con un soffio. Nera poggia le mani sporche di fuliggine sul petto, chiude gli occhi e si dissolve in cenere soffice.\n\nNon c’è primavera, né redenzione: solo la misericordia crudele di un mondo che ha finalmente il permesso di morire.',
       meta:stats,actions:afterActions}
    ],{theme:'snow',chime:'end'})
  }else{
    openCinema([
      {k:'Finale III · Il Giuramento Spezzato',h:'Il Nome di Lira',
       b:'Non afferri la corona e non fuggi dal fuoco. Ti inginocchi nella cenere accanto a Re Aldren e sussurri il solo nome che la maledizione non è riuscita a bruciare: «Lira».\n\nLe catene forgiate da Vark si spezzano con un suono di vetro. Il fuoco dell’Albero si piega, perde la sua furia e si adagia sul trono come un sudario.'},
      {k:'Finale III · Il Giuramento Spezzato',h:'Cenere nella Cenere',
       b:'Quando scendi nuovamente verso sud, la Cappella del Risveglio è vuota. Accanto al falò spento resta soltanto il mantello di Nera, ripiegato con cura sopra una manciata di cenere fredda — finalmente ricongiunta al fratello che aveva condannato.\n\nTu resti solo fra ventisei lapidi senza nome, libero da ogni giuramento, sotto un cielo che non brucia più.',
       meta:stats,actions:afterActions}
    ],{theme:'snow',chime:'end'})
  }
}

/* ---------- wrapper puliti sulle funzioni globali ---------- */
const origMenu=menu;
menu=function(title,sub,items,o={}){
  origMenu(title,sub,items,o);
  if(MI){MI.sub=sub;MI.ext=o.ext}
};

const origTitleMenu=titleMenu;
titleMenu=function(){
  origTitleMenu();
  if(!MI)return;
  const sub='Ventisei sono caduti prima di te. Un regno che brucia. Un re che non può morire.';
  const items=MI.items.map(it=>{
    if(it.t=='Nuova partita'){
      return{...it,f:()=>{
        const startNew=()=>{
          S=newS();
          openCinema(PROLOGUE,{theme:'ash',chime:'dread',onDone:()=>{
            begin();
            const welcome=()=>whisper('Ti risvegli fra ventisei fosse senza nome. Nera ti attende presso il falò.','Cappella del Risveglio',7);
            if(visitFilm('wake'))film.done=welcome;else welcome()
          }})
        };
        if(hasSave())menu('Ricominciare?','La partita salvata verrà cancellata.',[{t:'No, torna indietro',f:titleMenu},{t:'Sì, nuova partita',f:startNew}],{cls:'title'});
        else startNew()
      }}
    }
    return it
  });
  menu(MI.title,sub,items,{back:MI.back,cls:MI.cls})
};

const origFireMenu=fireMenu;
fireMenu=function(f){
  origFireMenu(f);
  if(!MI)return;
  const items=MI.items.slice();
  const idx=items.findIndex(it=>it.t=='Alzati');
  const entry={t:'Cronaca delle Ceneri',r:storyProgressLabel(),f:()=>openChronicle(()=>fireMenu(f))};
  if(idx>=0)items.splice(idx,0,entry);else items.push(entry);
  menu(MI.title,MI.sub,items,{back:MI.back,cls:MI.cls})
};

const origPause=pause;
pause=function(){
  origPause();
  if(!MI||MI.title!='Pausa')return;
  const items=MI.items.slice();
  const idx=items.findIndex(it=>it.t=='Opzioni');
  const entry={t:'Cronaca delle Ceneri',r:'{book} · '+memFound()+'/'+MEMS.length,f:()=>openChronicle(pauseM)};
  if(idx>=0)items.splice(idx,0,entry);else items.splice(1,0,entry);
  if(!NET.on)items.splice(items.indexOf(entry)+1,0,{t:'Scene',off:PL.state=='dead',f:filmGallery});
  menu(MI.title,MI.sub,items,{back:MI.back,cls:MI.cls})
};

const origWeapM=weapM;
weapM=function(b){
  origWeapM(b);
  if(!MI)return;
  const items=MI.items.slice();
  const idx=items.findIndex(it=>it.t=='Indietro');
  const entry={t:'Leggi le storie delle armi',r:'Cronaca',f:()=>{STUI.bookTab='gear';STUI.bookIdx=0;openChronicle(()=>weapM(b))}};
  if(idx>=0)items.splice(idx,0,entry);else items.push(entry);
  menu(MI.title,MI.sub,items,{back:MI.back,cls:MI.cls})
};

talk=talkNera;

ending=function(){
  if(G.mode!='play')return;
  const truth=hasTruth();
  const actions=[
    {t:'Rivendica la Corona di Cenere',pri:1,f:()=>playEnding('usurp')},
    {t:'Lascia che il Fuoco si Spenga',f:()=>playEnding('winter')}
  ];
  if(truth)actions.push({t:'Pronuncia il nome di Lira',pri:1,f:()=>playEnding('oath')});
  openCinema([{
    k:'Sala del Trono · Rocca Cinerea',
    h:'La Cenere si Posa',
    b:'Re Aldren è caduto ai piedi del trono vuoto. La sua spada scotta ancora nella polvere.\n\nPer la prima volta da secoli, il ruggito dell’Albero si affievolisce fino a diventare un sospiro. Le braci attendono la tua mano: alimentare ancora il rogo, spegnerlo per sempre'+(truth?', oppure pronunciare il nome che Nera ti ha affidato.':'.'),
    meta:truth?'Conosci la Verità del Rogo: una terza scelta è davanti a te.':'Scegli il destino delle Terre di Cenere.',
    actions
  }],{theme:'ash',chime:'end'})
};

const origReward=reward;
reward=function(e){
  origReward(e);
  if(e&&e.bid&&BOSS_LORE[e.bid]&&(e.bid!='triad'||e.type=='triad')){
    S.f['mem_boss_'+e.bid]=1;save();
    const d=BOSS_LORE[e.bid].death;
    setTimeout(()=>whisper(d[0],d[1],7),650)
  }
};

const origDieP=dieP;
dieP=function(){
  origDieP();
  const line=DEATH_WHISPERS[(S.deaths-1)%DEATH_WHISPERS.length];
  whisper(line,'La cenere non dimentica',4.2)
};

const origGateFx=gateFx;
gateFx=function(){
  origGateFx();G.gateFilm=1;
  setTimeout(()=>whisper('I tre Sigilli si spezzano. Oltre le mura, il fuoco non ha mai smesso di piangere.','Rocca Cinerea',7),1600)
};

const origZoneT=zoneT;
zoneT=function(t){
  if(bigT>0)return;
  origZoneT(t);
  const ep=ZONE_EPITAPHS[t];
  if(ep){
    const sm=document.createElement('span');
    sm.id='st-epi';sm.textContent=ep;
    zoneEl.append(sm)
  }
};

const origUpdEnv=updEnv;
updEnv=function(dt,snap){
  origUpdEnv(dt,snap);
  const room=depthAt(PL.x);
  if(room?.theme=='roots'){
    E.fog=[.155,.058,.038];E.glow=E.fog.slice();E.top=E.fog.slice();
    E.sun=[.16,.07,.04];E.sky=[.42,.26,.22];E.gnd=[.24,.12,.1]
  }else if(room?.theme=='ossuary'){
    E.fog=[.065,.115,.175];E.glow=E.fog.slice();E.top=E.fog.slice();
    E.sun=[.12,.16,.22];E.sky=[.38,.48,.62];E.gnd=[.18,.24,.32]
  }
};

/* ---------- interazioni: Viandanti ed Echi ---------- */
const origFindNear=findNear;
findNear=function(){
  const base=origFindNear();
  if(base)return base;
  const p=PL;
  if(p.state!='move'||p.swim)return null;
  for(const npc of Object.values(SNPC)){
    if(!npc.active||depthAt(npc.x)!==depthAt(p.x))continue;
    if(hyp(p.x-npc.x,p.z-npc.z)<2.7&&abs(p.y-npc.y)<2.2)return{k:'storyNpc',npc,t:'Parla con '+npc.name.split(',')[0]}
  }
  if(vaeliaStage()==2&&!depthAt(p.x)&&hyp(p.x-VAELIA_ECHO.x,p.z-VAELIA_ECHO.z)<2.5&&abs(p.y-VAELIA_ECHO.y)<2.2){
    return{k:'vaeliaEcho',t:'Ascolta l’eco sulla riva'}
  }
  if(neraGone()&&!depthAt(p.x)&&hyp(p.x-NPC.x,p.z-NPC.z)<2.7&&abs(p.y-NPC.y)<2.2){
    return{k:'neraRemains',t:S.f.st_ending=='oath'?'Esamina il mantello di Nera':'Esamina la cenere di Nera'}
  }
  if(WF('king')&&!depthAt(p.x)&&hyp(p.x,p.z+199.5)<4.5){
    return{k:'throne',t:'Avvicinati al Trono di Cenere'}
  }
  for(const m of MEMS){
    if(depthAt(m.x)!==depthAt(p.x))continue;
    if(hyp(p.x-m.x,p.z-m.z)<2.4&&abs(p.y-m.y)<2.2)return{k:'storyMem',m,t:(S.f[m.id]?'Rileggi: ':'Ascolta l’eco: ')+m.title}
  }
  return null
};

const origInteract=interact;
interact=function(){
  const n=G.near;
  if(n&&n.k=='storyNpc'){
    if(inFight())return toast('Non mentre combatti',1.5);
    dismount();return talkStoryNpc(n.npc)
  }
  if(n&&n.k=='vaeliaEcho'){
    if(inFight())return toast('Non mentre combatti',1.5);
    S.f.st_vaelia_echo=1;save();
    return openCard('Eco della Riva','Lamento di Vaelia','«Mamma... torno io da te. Qui sopra fa troppo silenzio.»','Sulla sabbia bagnata restano solo due impronte che entrano nell’acqua ferma e non tornano indietro.\n\nVaelia ha seguito le voci che aveva chiesto di spegnere.')
  }
  if(n&&n.k=='neraRemains'){
    if(inFight())return toast('Non mentre combatti',1.5);
    if(S.f.st_ending=='oath')
      return openCard('Cappella del Risveglio','Il mantello di Nera','«Finalmente il freddo sembra gentile.»','Il mantello di Nera è ripiegato con cura sopra una manciata di cenere fredda.\n\nLe sue mani non portano più fuliggine: spezzato il giuramento col nome di Lira, ha finalmente raggiunto il fratello che aveva condannato.');
    return openCard('Cappella del Risveglio','Cenere fredda','«Resta pure quanto vuoi... ma non voltarti quando non mi sentirai più rispondere.»','Dove Nera attendeva accanto al primo falò resta soltanto un pugno di cenere spenta.\n\nCon l’ultima brace dell’Albero si è dissolta anche la custode che ti aveva risvegliato.')
  }
  if(n&&n.k=='throne'){
    if(inFight())return toast('Non mentre combatti',1.5);
    dismount();return ending()
  }
  if(n&&n.k=='storyMem'){
    if(inFight())return toast('Non mentre combatti',1.5);
    const m=n.m,first=!S.f[m.id];
    S.f[m.id]=1;save();
    return openCard('Memoria di Cenere · '+m.zone,m.title,m.quote,m.text,()=>{
      closeMenu();
      if(first&&m.clue&&truthCount()>=2&&!S.f.st_nera_truth){
        whisper('Le parole nella cenere smentiscono Nera. Torna a parlarle alla Cappella.','Un dubbio prende forma',7)
      }
    })
  }
  return origInteract()
};

/* ---------- update: animazione NPC e sussurri dei boss ---------- */
const seenBossIntro=new Set(),seenBossPh2=new Set(),seenBossPh3=new Set();
const origUpdate=update;
update=function(dt){
  origUpdate(dt);
  if(whT>0&&(whT-=dt)<=0)whEl.classList.remove('on');
  syncNpcs();
  for(const npc of Object.values(SNPC)){
    if(!npc.active||depthAt(npc.x)!==depthAt(PL.x))continue;
    npc.time+=dt;
    const d=hyp(PL.x-npc.x,PL.z-npc.z);
    if(d<58){
      if(npc.sitting){npc.clip=CL.sit;npc.ct=.65}
      if(d<8)npc.yaw=turnTo(npc.yaw,Math.atan2(PL.x-npc.x,PL.z-npc.z),2*dt);
      else if(npc.id=='vaelia')npc.yaw=-PI/2;
      animate(npc,dt)
    }
  }
  const b=G.boss;
  if(b&&b.act&&b.state!='dead'&&BOSS_LORE[b.bid]&&(b.bid!='triad'||inFight())){
    if(!seenBossIntro.has(b.bid)){
      seenBossIntro.add(b.bid);
      const q=BOSS_LORE[b.bid].intro;
      whisper(q[0],q[1],6.5)
    }else if(b.ph3&&BOSS_LORE[b.bid].ph3&&!seenBossPh3.has(b.bid)){
      seenBossPh3.add(b.bid);seenBossPh2.add(b.bid);
      const q=BOSS_LORE[b.bid].ph3;
      whisper(q[0],q[1],6.5)
    }else if(b.ph2&&!seenBossPh2.has(b.bid)){
      seenBossPh2.add(b.bid);
      const q=BOSS_LORE[b.bid].ph2;
      whisper(q[0],q[1],6)
    }
  }
};

/* ---------- ambientFx e render 3D per NPC ed Echi ---------- */
const origAmbientFx=ambientFx;
ambientFx=function(dt){
  origAmbientFx(dt);
  const room=depthAt(PL.x);
  for(const m of MEMS){
    if(depthAt(m.x)!==room)continue;
    if(hyp(m.x-PL.x,m.z-PL.z)<42&&rnd()<dt*(S.f[m.id]?4:11)){
      const found=!!S.f[m.id];
      emit(m.x+rnd(-.18,.18),m.y+.25,m.z+rnd(-.18,.18),rnd(-.1,.1),rnd(.45,1.2),rnd(-.1,.1),rnd(.8,1.5),found?.2:.32,found?.62:.82,found?.72:.92,found?.85:1)
    }
  }
  if(vaeliaStage()==2&&!room&&hyp(VAELIA_ECHO.x-PL.x,VAELIA_ECHO.z-PL.z)<42&&rnd()<dt*12){
    emit(VAELIA_ECHO.x+rnd(-.2,.2),VAELIA_ECHO.y+.25,VAELIA_ECHO.z+rnd(-.2,.2),0,rnd(.4,1.1),0,1.2,.32,.45,.88,1)
  }
  if(neraGone()&&!room&&hyp(NPC.x-PL.x,NPC.z-PL.z)<42&&rnd()<dt*7){
    emit(NPC.x+rnd(-.32,.32),NPC.y+.14,NPC.z+rnd(-.32,.32),rnd(-.08,.08),rnd(.25,.65),rnd(-.08,.08),1.4,.22,.74,.72,.76)
  }
};

const NERA_MANTLE=(()=>{const e=mkE({scale:1,r:.4,w:1},NPC.x,NPC.z,0);e.mesh='mantle';aff(e.B,0,AI,0,NPC.x,hAt(NPC.x,NPC.z),NPC.z,0,0,0,1);return e})();
const origRender=render;
render=function(dt){
  origRender(dt);
  if(G.mode=='film')return;
  const room=depthAt(PL.x),q=QL[O.q],far=room?94:q.dist*RS.dm;
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.enable(gl.CULL_FACE);
  let u=useP(PK,far);
  if(!room&&S.f.st_ending=='oath'&&hyp(NPC.x-CAM.x,NPC.z-CAM.z)<min(far,60)){
    if(!MESH.mantle&&typeof endingMesh=='function')MESH.mantle=endingMesh('mantle');
    if(MESH.mantle)drawEnt(u,NERA_MANTLE)
  }
  for(const npc of Object.values(SNPC)){
    if(!npc.active||depthAt(npc.x)!==room)continue;
    if(hyp(npc.x-CAM.x,npc.z-CAM.z)<min(far,70)&&sphVis(npc.x,npc.y+1.1,npc.z,2.2))drawEnt(u,npc)
  }
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
  useP(PC,far);
  if(!room&&S.f.st_ending=='oath'&&hyp(NPC.x-CAM.x,NPC.z-CAM.z)<50)blob(NPC.x,NPC.z,.45,.36);
  for(const npc of Object.values(SNPC)){
    if(!npc.active||depthAt(npc.x)!==room)continue;
    if(hyp(npc.x-CAM.x,npc.z-CAM.z)<50)blob(npc.x,npc.z,.5,.48)
  }
  const drawEcho=(x,y,z,col,bright)=>{
    const d=hyp(x-CAM.x,z-CAM.z);if(d>58)return;
    const a=(bright?.26:.13)+.06*sin(G.t*2.6+x),w=.14,rx=CAMR[0]*w,rz=CAMR[2]*w;
    for(const v of[[-1,0,0],[0,0,1],[0,2.1,0],[0,0,1],[1,0,0],[0,2.1,0]])
      dv(x+rx*v[0],y+v[1],z+rz*v[0],col[0]*a*v[2]*2,col[1]*a*v[2]*2,col[2]*a*v[2]*2,0);
    disc(x,z,.65,col,bright?.22:.12,bright?.45:.2)
  };
  for(const m of MEMS){
    if(depthAt(m.x)!==room)continue;
    drawEcho(m.x,m.y,m.z,S.f[m.id]?[.55,.65,.78]:[.78,.88,1],!S.f[m.id])
  }
  if(vaeliaStage()==2&&!room)drawEcho(VAELIA_ECHO.x,VAELIA_ECHO.y,VAELIA_ECHO.z,[.45,.9,1],true);
  dyFlush();
  gl.disable(gl.BLEND);gl.depthMask(true)
};

/* ---------- Comandi della storia e della Cronaca ---------- */
function storyInput({back,accept,step=0,tab=0,replay=false}){
  if(STUI.mode=='cin'){
    const s=STUI.slides[STUI.idx];
    if(s.actions?.length){
      if(step||tab)selectEnding(step||tab);
      if(accept)cinEl.querySelector('.bar button.pri')?.click()
    }else if(back&&!s.noSkip)finishCin();
    else if(accept||tab>0)nextCin()
  }else if(STUI.mode=='card'){
    if(accept||back)closeCard()
  }else if(STUI.mode=='book'){
    if(back)return closeChronicle();
    if(replay)return bookEl.querySelector('[data-st="prologue"]').click();
    if(tab){
      const tabs=['story','mem','boss','gear'];
      if(gearChronicleList().length)tabs.push('build');
      STUI.bookTab=tabs[(tabs.indexOf(STUI.bookTab)+tabs.length+tab)%tabs.length];STUI.bookIdx=0
    }else if(step)STUI.bookIdx+=step;
    else return;
    snd('ui');renderBook()
  }
}
function storyPad(down,step,ry,dt){
  if(!STUI.mode)return false;
  if(STUI.mode=='book'&&ry)bookEl.querySelector('.view').scrollTop+=ry*dt*450;
  storyInput({
    back:down('back'),accept:down('accept'),step,replay:down('heal'),
    tab:down('guard')||down('left')?-1:down('light')||down('right')?1:0
  });
  return true
}
addEventListener('keydown',e=>{
  if(STUI.mode){
    e.preventDefault();e.stopImmediatePropagation();
    const c=e.code;
    storyInput({
      back:c=='Escape'||c=='Backspace'||STUI.mode=='book'&&c=='KeyH',
      accept:c=='Space'||c=='Enter'||c=='KeyE',
      step:c=='ArrowUp'||c=='KeyW'?-1:c=='ArrowDown'||c=='KeyS'?1:0,
      tab:c=='ArrowLeft'||c=='KeyA'?-1:c=='ArrowRight'||c=='KeyD'?1:0
    });
    return
  }
  if(G.mode=='play'&&!MI&&!(typeof CHT!=='undefined'&&CHT.open)&&!/INPUT|TEXTAREA/.test(e.target.tagName||'')&&e.code=='KeyH'){
    e.preventDefault();e.stopImmediatePropagation();
    snd('ui');openChronicle()
  }
},true);

/* ---------- aggiorna la schermata del titolo già aperta ---------- */
window.STORY={pad:storyPad,openChronicle,openCinema,playEnding,MEMS,SNPC,BOSS_LORE,hasTruth,memFound,bossFound,PROLOGUE,syncNpcs};
if(G.mode=='title')titleMenu();
})();
