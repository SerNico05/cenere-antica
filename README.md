# Cenere Antica

Un soulslike 3D open world in un solo file HTML. Niente da installare, nessuna libreria esterna, pensato per girare anche su PC poco potenti.

![Gorm, Titano di Pietra](wiki/img/gorm.jpg)

## Giocare

1. Scarica [`cenere-antica.html`](cenere-antica.html).
2. Aprilo con Edge o Chrome.

La partita si salva nel browser. Per ritrovarla, usa sempre lo stesso browser e non spostare né rinominare il file.

Per posizioni di armi, boss e oggetti c'è la wiki: scarica [`wiki-cenere-antica.html`](wiki-cenere-antica.html) e aprila allo stesso modo.

## Cosa c'è

- 9 zone in superficie, 4 sotterranei, 21 falò, 26 nemici comuni, 13 boss, 4 miniboss e 10 armi
- 6 completi da scoprire, 18 pezzi di armatura, 8 rune e 3 build salvabili
- Nuoto, immersioni e un tesoro sul fondale
- Combo, colpi caricati, schivata, parata perfetta, colpo critico, magia
- Livelli, forgia, talismani, cavalcatura, nuovo ciclo più difficile
- Gioco in gruppo da 2 a 4 persone, con chat scritta e vocale
- Diciannove brani strumentali originali, suoni del meteo ed effetti sincronizzati con le scene
- Ombre che seguono il sole e la luna, foschia nelle valli e luci che reagiscono agli attacchi

## Audio

In **Opzioni** puoi regolare separatamente il volume generale, gli effetti, l’ambiente e la musica. Il volume generale conserva il valore salvato nelle versioni precedenti.

Ogni regione ha il suo tema di esplorazione. Quando attraversi il confine i brani si sovrappongono per 1,8 secondi. Il passaggio dal giorno alla notte lascia proseguire il brano. Il vecchio tema diurno accompagna la Piana dei Caduti e quello notturno il Lago delle Voci. Le Catacombe del Vespro, le Grotte di Vetro, le Radici del Rogo e l’Ossario del Gelo condividono un unico tema.

| Esplorazione | Tema | Durata |
| --- | --- | --- |
| Piana dei Caduti | [Il risveglio](src/audio/fields.mp3) | 43 s |
| Palude di Morgh | [Il respiro del fango](src/audio/morgh.mp3) | 56 s |
| Rovine di Vael | [Le case vuote](src/audio/vael.mp3) | 1 min 20 s |
| Rocca Cinerea | [La guardia del trono](src/audio/rocca.mp3) | 1 min |
| Bosco Muto | [Fra i rami](src/audio/bosco.mp3) | 1 min |
| Lago delle Voci | [Riflessi di luna](src/audio/moon.mp3) | 35 s |
| Falesie di Scoria | [Ferro e brace](src/audio/scoria.mp3) | 1 min |
| Saline di Mirra | [Dov’era il mare](src/audio/mirra.mp3) | 1 min |
| Alture dell’Aurora | [Il crinale di vetro](src/audio/aurora.mp3) | 48 s |
| Sotterranei | [Sotto la pietra](src/audio/abissi.mp3) | 1 min |

| Boss | Tema | Durata |
| --- | --- | --- |
| Ulmarg, Bestia del Muschio | [Il battito delle radici](src/audio/ulmarg.mp3) | 1 min |
| Serin, Lama della Luna | [Valzer della luna spezzata](src/audio/serin.mp3) | 1 min 12 s |
| Tre Giurati | [Tre lame, un giuramento](src/audio/giurati.mp3) | 1 min 12 s |
| Aldren, Re di Cenere | [L’ultima corona](src/audio/aldren.mp3) | 1 min 15 s |

Quando finisce la scena introduttiva, parte il tema del boss. Il volume cresce a ogni cambio di fase e il brano continua senza ripartire. In cooperativa ascolti la battaglia solo se partecipi allo scontro nell’arena. Gli altri boss mantengono il tema di battaglia comune. Ognuno dei tre finali ha un brano dedicato.

La pioggia segue l’intensità del temporale. Il tuono arriva dopo il lampo, dalla direzione del fulmine. Nella neve si alza il vento, sott’acqua i suoni esterni si attutiscono e vicino ai falò accesi si sente la legna crepitare.

I nuovi brani e campioni sono stati creati con Sound, tagliati e bilanciati per il gioco. Sono inclusi nell’HTML e funzionano offline.

## Scene in 3D

Dopo il prologo si apre **Il risveglio**. Al primo incontro di ogni ciclo vedrai le scene di Ulmarg, Serin, dei Tre Giurati e di Aldren. Quando apri la Rocca, i tre Sigilli si spezzano davanti al cancello.

Dopo la scelta al trono, ciascuno dei tre finali ha una scena dedicata. I finali che hai raggiunto restano in galleria anche nei cicli successivi. Rivederli lascia invariata la scelta della partita in corso.

Premi **Invio** o **Spazio** per saltare la scena. Sul controller usa **A** o **✕**. In **Opzioni → Scene automatiche** puoi disattivare la riproduzione. Puoi sempre rivedere le scene sbloccate in **Pausa → Scene** durante una partita in solitaria. In cooperativa si sbloccano senza interrompere gli scontri.

## Grafica

I mantelli reagiscono al vento, alle svolte e alla corsa. Sulle pendenze gli stivali seguono l’inclinazione del terreno. In seconda fase ai guardiani crescono nuove forme, come le corna ramificate di Ulmarg e le ali di cristallo di Eidra. Le trasformazioni sono visive e lasciano invariati la portata e i tempi dei colpi.

Il meteo dipende dalla zona e dall’ora della partita condivisa. Nella Piana dei Caduti puoi vedere il temporale a mezzogiorno. Quando la pioggia si ferma, le pozzanghere si asciugano gradualmente. Nelle Alture dell’Aurora la neve si accumula sui pendii e sulle rocce. Per vedere le increspature, entra nel Lago delle Voci e nuota verso l’isola.

Dalla Cappella del Risveglio, segui la strada verso est per raggiungere il **Borgo del Mulino** o quella verso il Lago delle Voci per **Riva delle Reti**. Puoi entrare nelle case e attraversare il mulino. Apri la mappa con **M** e ingrandisci almeno al 155% per vedere i simboli dei due villaggi e usarli come mete. Il filtro dei nomi delle zone nasconde anche questi simboli.

Alla Rocca Cinerea cerca il rosone sopra la saracinesca e gli stendardi sulle torri. A Vael, le arcate spezzate seguono il viale tra i palazzi in rovina.

Scegli il profilo in **Opzioni → Grafica**. Per vedere come cambia la luce, prova ad attendere al primo falò fino al tramonto e poi alla notte.

| Profilo | Cosa cambia |
|---|---|
| Patata | Risoluzione ridotta, ombre semplici ai piedi dei personaggi e nessun effetto a schermo intero |
| Bassa | Bagliori su falò, cristalli e magie, colori per zona, luci di combattimento e pozzanghere |
| Media | Ombre dinamiche di sole e luna fino a 1024 × 1024, raggi fra gli alberi, foschia nelle valli e riflessi del paesaggio sull’acqua |
| Alta | Ombre più estese e morbide fino a 2048 × 2048, raggi più precisi e occlusione ambientale sui punti di contatto |

**Adatta da sola per restare fluida** riduce la risoluzione, il dettaglio delle ombre e la distanza di disegno quando il gioco rallenta. I sotterranei mantengono le luci locali e le ombre di contatto. Se WebGL non permette di leggere la profondità, restano la nebbia di base e i raggi calcolati dalla luminosità del cielo. Se manca l’alta precisione, il gioco usa le ombre semplici.

## Comandi

Quando il browser rileva un controller, il gioco mostra i suoi pulsanti anche nei tutorial, sulla carta e nella Cronaca. Se serve, premi un pulsante per farlo riconoscere. I suggerimenti seguono l’ultimo dispositivo usato. Se il browser mostra il pad come generico, scegli **Opzioni → Simboli controller → Xbox** o **PlayStation**. La scelta resta salvata.

| Azione | Tastiera e mouse | Xbox | PlayStation |
|---|---|---|---|
| Muoviti e guarda intorno | WASD e mouse | LS e RS | Levetta sinistra e destra |
| Attacca | Clic sinistro | RB | R1 |
| Colpo pesante, tieni premuto per caricarlo | Shift + clic | RT | R2 |
| Para | Clic destro | LB | L1 |
| Schiva, tieni premuto per correre | Spazio | B | ○ |
| Salta o risali in acqua | F | A | ✕ |
| Immergiti | Shift | LT | L2 |
| Aggancia e cambia bersaglio | Q e rotella | Premi e sposta RS | R3 e levetta destra |
| Fiaschetta e Palla di brace | R e C | X e LT | □ e L2 |
| Interagisci o esegui il colpo critico | E | Y | △ |
| Cambia fra le ultime due armi | G | → | → |
| Cervo Pallido | X | ↓ | ↓ |
| Cronaca delle Ceneri | H | ↑ | ↑ |
| Mappa | M | View | Share o Create |
| Pausa | Esc | Menu | Options |
| Chat scritta e microfono in gruppo | Invio e V | Premi LS e usa ← | L3 e ← |

Le frecce indicano la croce direzionale. Nei menu scorri con la levetta sinistra o con ↑ e ↓, conferma con **A / ✕** e torna indietro con **B / ○**. Nella Cronaca i dorsali cambiano sezione e la levetta destra scorre il testo. La chat scritta richiede una tastiera per digitare.

In acqua alta nuoti automaticamente. Tieni premuto **Shift** per scendere e **F** per risalire. Se finisci il fiato, risali da solo. Dal primo bivio vai a ovest per il Lago delle Voci, oppure a est e poi a nord per le Falesie di Scoria. Sono entrambe zone facoltative.

![Lago delle Voci visto dalla riva](wiki/img/lago.jpg)

## Combattimento

Ogni colpo, anche in combo, e ogni schivata richiedono tutto il vigore previsto. La barra lampeggia in arancione se manca vigore. La schivata ti protegge per i primi 0,33 secondi in peso leggero, 0,28 in medio e 0,24 in pesante. Per una parata perfetta premi la guardia negli ultimi 0,16 secondi prima dell’impatto. Rilascia il comando prima di riprovare.

In gruppo i nemici da mischia provano ad aggirarti. Anche in solitaria, dopo una breve interruzione possono reagire ai colpi successivi. Spezzare la postura li stordisce e apre la strada al colpo critico.

I boss passano alla seconda fase sotto il 60% della vita. I Tre Giurati conservano le due transizioni al 65% e al 30% e si alternano più rapidamente.

### Alterazioni

Apri **Equipaggiamento → Alterazioni** per consultare le tue resistenze. A sinistra vedi l’accumulo sul personaggio, a destra quello del bersaglio. La freccia ↓ segnala una resistenza, ↑ una debolezza. Al 100% parte l’effetto e la barra mostra i secondi residui.

| Effetto | Conseguenza | Come infliggerlo | Armatura protettiva |
| --- | --- | --- | --- |
| Veleno | Perdita di vita per 8 s | Lancia del Guado, Arco del Cacciatore | Sentinella del Guado, Cacciatore di Spine |
| Gelo | Movimento rallentato del 25% per 5 s. Recuperi il 35% di vigore in meno. I nemici gelati sferrano i nuovi attacchi più lentamente | Lama Lunare | Cantore di Brina |
| Sanguinamento | Danno immediato, poi 3 s di immunità al sanguinamento | Zanne Gemelle, Alabarda della Veglia | Bastione |
| Bruciatura | Perdita di vita rapida per 4 s | Palla di brace, Spada di Cenere | Cavaliere del Rogo |
| Corruzione | I colpi subiti infliggono il 20% di danni in più per 7 s | Bastone di Morwen | Astrologo Lunare |

Ogni pezzo indicato riduce l’accumulo del 15%, fino al 45%. Dopo 3 secondi senza nuova esposizione perdi 10 punti di accumulo al secondo. Una fiaschetta azzera le barre ancora in riempimento. Riposare al falò elimina anche gli effetti attivi. In cooperativa tutti contribuiscono alle barre dei nemici. I Tre Giurati condividono le alterazioni e la vita.

## Equipaggiamento e build

Nella pausa apri **Equipaggiamento** per provare un completo sul modello 3D, confrontare i valori e scegliere **Segna meta** sugli oggetti che ti mancano. Al falò puoi anche indossarli. Per iniziare cerca il forziere nel cimitero a ovest della Cappella del Risveglio e la runa viola poco a nord del falò.

Ogni completo sblocca tre pezzi combinabili per testa, busto e gambe. Due pezzi della stessa scuola attivano un bonus e il terzo ne aggiunge un altro. I pezzi del Pellegrino sono la dotazione di partenza. Incidi due rune diverse e cambiale liberamente al falò. Le vecchie reliquie restano attive. Nella **Cronaca delle Ceneri** trovi la storia degli oggetti raccolti.

| Completo | Dove si ottiene | Due pezzi | Terzo pezzo |
|---|---|---|---|
| Sentinella del Guado | Cappella del Risveglio | +14 vigore fisico | +20% recupero vigore |
| Bastione | Cavaliere della Veglia | +36 vita | −30% vigore speso parando |
| Astrologo Lunare | Porta di Vael | +18 mana | +16% danni magici |
| Cacciatore di Spine | Vicino all’Arco del Cacciatore | +12% danni con arco e Zanne Gemelle | +25% danno critico |
| Cavaliere del Rogo | Vark | +10% danno fisico | +25% danni alla postura in mischia |
| Cantore di Brina | Pietre del Gelo | La fiaschetta cura un ulteriore 10% della vita massima | +12 mana con una parata perfetta |

Il peso leggero (fino a 7) allunga la schivata del 10% e costa il 15% di vigore in meno. Il peso pesante (oltre 17) la accorcia del 16% e costa il 25% in più. Ogni tre punti di Tempra alzano di uno il limite del peso medio.

In **Build salvate** scegli uno dei tre spazi per conservare le due armi, i pezzi indossati, le rune e gli attributi. Quando richiami una build di livello inferiore, assegna i punti guadagnati nel frattempo. Con **Ridistribuisci punti** puoi ripartire da zero senza perdere livelli o spendere ceneri. Indietro annulla la ridistribuzione.

I salvataggi precedenti conservano progressi e bonus. Se hai già sconfitto Veglia, Vark o Fenra, trovi i rispettivi premi nell’equipaggiamento. In cooperativa ognuno conserva le proprie build. Per entrare nella stessa partita serve lo stesso HTML aggiornato.

## Giorno e notte

Il ciclo dura 18 minuti di gioco. L’ora compare sotto la bussola e sulla carta. Per saltare a una fase precisa, riposa a un falò acceso e scegli **Attendi al falò**. Puoi aspettare l’alba, mezzogiorno, il tramonto o la notte.

Tra le **20:00 e le 06:00** i Segugi d’Ombra e gli Araldi della Notte si aggirano in superficie. A nord-ovest della Porta di Vael, cerca sulla mappa il cerchio viola di **Nivara, Custode dell’Eclissi**. Uno scontro già iniziato può continuare anche dopo l’alba. Nivara lascia la Lacrima di Luna, che di notte aggiunge 20 mana alla cura della Fiaschetta.

![Il Lago delle Voci al chiaro di luna](wiki/img/notte.jpg)

In gruppo vale l’ora di chi ospita. Solo chi ospita può far avanzare il tempo al falò, mentre nessun boss è in combattimento. Quando lasci il gruppo, ritrovi l’ora del tuo mondo.

## Le strade dei Sigilli

La superficie misura **1024 × 1024 metri**. Le 19 strade collegano 17 falò di superficie e gli ingressi dei quattro sotterranei. Ogni sotterraneo ha un falò interno.

| Sigillo | Percorso | Ultimo falò |
|---|---|---|
| Muschio | Da Riva Marcia attraversa la palude e segui la strada verso nord-ovest, oltre il portale verde. | Ultimo Guado |
| Luna | Dalla Porta di Vael attraversa le rovine verso est. Al bivio segui il viale sotto gli stendardi azzurri. | Viale della Luna |
| Giuramento | Dalla Cappella vai verso il lago. Al primo bivio a ovest prendi la Via dei Pellegrini verso sud. | Veglia dei Pellegrini |

A sud puoi passare dal Molo Bianco alla Via dei Pellegrini e poi alla Soglia del Cerchio. A est un valico collega Vael alla salita verso Gorm. Cerca le Pietre da Forgia alla torre di guardia, alle tende e alla statua del valico.

I salvataggi precedenti conservano progressi e falò accesi. Il Passo del Titano e la Soglia del Cerchio si trovano ora vicino a Gorm e Morwen. Sulla via di Fenra puoi riposare alle Pietre del Gelo.

## Le sette arene

Quando ti avvicini a un’arena, il nome del luogo compare con il suo epitaffio. Puoi ritrovarlo sulla mappa passando sul simbolo del boss.

- **Santuario delle Radici Marce**. Oltre i bracieri verdi, le radici stringono i pilastri attorno a Ulmarg. Tra i due tronchi pende un seme luminoso.
- **Cattedrale Spezzata della Luna**. Attraversa la navata tra le due torri. Serin ti aspetta davanti al rosone, sulla mezzaluna d’argento.
- **Abbazia del Giuramento**. Segui il portico fino alle tre campane. Gli stendardi dei campanili riprendono i colori dei Giurati.

Nella piana le lame votive segnano il **Memoriale delle Ventidue Spade**. Sulle Alture, le costole della **Tana delle Zanne** indicano il rifugio di Fenra, mentre le gru e il volto scolpito nella **Cava del Titano** annunciano Gorm. A sud-est, cerca l’astrolabio del **Cerchio delle Sfere** per trovare Morwen.

## Le pattuglie delle sette vie

Sul sentiero della Veglia, una **Spada Votiva** risponde ai colpi leggeri bloccati con lo scudo. Aggirala oppure spezzale la guardia con un attacco pesante.

| Verso | Nemico | Come reagire |
|---|---|---|
| Ulmarg | Verro del Muschio | Aspetta che parta e schiva la carica di lato. |
| Serin | Arciera del Rosone | Cambia direzione fra la prima e la seconda freccia. |
| Tre Giurati | Penitente dei Giurati | Aspetta la falciata ritardata e schiva anche l’affondo. |
| Fenra | Zanna di Brina | Dopo il balzo, para il morso prima che si ritiri. |
| Gorm | Spaccaroccia | Evita la fila di fratture che parte dal maglio. |
| Morwen | Astrolatra | Esci dal triangolo di sigilli viola prima che esplodano. |

Nella sezione **Nemici** della wiki puoi cercare i 26 avversari per nome o luogo. Seleziona un ritratto per ingrandirlo.

## Le regioni facoltative a ovest e a nord

Il sentiero sul crinale permette di passare dalle Saline alle Alture senza attraversare la Rocca.

### Saline di Mirra

Da **Riva Marcia** segui la strada che costeggia a sud la palude. Accendi il falò del **Molo Bianco** e prosegui verso le navi arenate. Contro **Sàlmar, Ammiraglio dei Relitti**, guarda dove si formano le prime tre pozze di luce. Spostati lungo la fila per uscirne prima che le esplosioni ti raggiungano. Nella seconda fase arriva una seconda bordata dal lato opposto. Il **Nodo del Marinaio** riduce del 20% il costo delle schivate e si combina con il Talismano del Branco.

![Sàlmar tra i velieri in secca](wiki/img/salmar.jpg)

### Alture dell’Aurora

Dalla **Radura Muta** prendi il varco a nord fra le pietre. Segui i bracieri azzurri fino alla **Scala del Cielo**. Puoi salire anche da est, lungo la diramazione che precede il Passo del Titano. Di notte sopra l’osservatorio compare l’aurora.

**Eidra, Tessitrice del Gelo** tende due fili incrociati. Allontanati dall’incrocio e cerca lo spazio fra i raggi. Nella seconda fase i quattro fili si accendono a coppie. Con il **Filo dell’Aurora** la Palla di brace costa 12 mana anziché 15.

![Eidra davanti all’osservatorio boreale](wiki/img/eidra.jpg)

## Sotterranei

Sulla carta **M** cerca i quattro archi turchesi. Avvicinati al portale tra i bracieri e premi **E** per scendere. Il Cervo resta fuori. Accendi il falò dell’atrio per poter tornare con il viaggio rapido.

- **Catacombe del Vespro**. Dalla Cappella del Risveglio vai a nord-ovest. Cerca il mausoleo con i bracieri dorati.
- **Grotte di Vetro**. Dalla Porta di Vael vai a sud-est fino ai due fuochi azzurri.
- **Radici del Rogo**. Al bivio a sud della Fornace Spenta prendi la strada verso est. Oltre le radici incandescenti ti attende Malcor.
- **Ossario del Gelo**. Sali dal sentiero del Titano verso le Alture. Cerca il portale fra le due statue, prima della svolta a ovest verso l’osservatorio. Soren sorveglia l’arena.

Ogni sotterraneo è un labirinto di **21 × 21 caselle** con due Pietre da Forgia, una reliquia nascosta e un miniboss. Premi **M** per vedere i corridoi, le trappole, la leva e lo stato della grata. Aziona la leva con **E** per aprire un passaggio più breve dal falò all’arena. La scorciatoia rimane aperta dopo la morte e il riposo, fino al nuovo ciclo. In cooperativa chiunque può tirare la leva e il passaggio resta aperto nel mondo di chi ospita.

- **Punte**. Salta con **F** quando la grata si illumina oppure aspetta che le punte rientrino.
- **Pendoli**. Passa subito dopo che la lama ha attraversato il centro del corridoio.
- **Dardi**. Costeggia la pedana o saltala. Se scatta, schiva o para rivolto verso le bocchette sul muro.
- **Getti**. Aspetta che si spengano prima di attraversare la fascia luminosa.

Nelle Catacombe salta l’onda del **Portatore del Vespro**. Nelle Grotte, la **Scheggia Speculare** incrocia le lame prima dello scatto. Nelle Radici, allontanati dai cerchi del **Seminatore di Brace**. Nell’Ossario, il **Custode dei Feretri** fa spuntare una colonna di gelo poco dopo il primo affondo.

Il sigillo a terra annuncia un’imboscata di due nemici. Dopo il riposo al falò possono tornare. Fuori dal combattimento con il miniboss puoi risalire dal portale d’ingresso. Dopo la vittoria compare una seconda uscita al centro dell’arena.

## I Tre Giurati e il terzo Sigillo

Per aprire la Rocca Cinerea servono i Sigilli di Ulmarg, di Serin e dei Tre Giurati. Cerca il **Sigillo del Giuramento** nel **Chiostro del Giuramento**, a sud-ovest della Cappella. Dal falò **Veglia dei Pellegrini** prosegui verso ovest fino all’ingresso del Chiostro.

**Varen** (alabarda), **Kael** (katana e pugnale) e **Liora** (scettro-campana) condividono un’unica barra vita. Prima si alternano in prima linea (*Il Coro dei Tre*), poi Liora si sacrifica potenziando i due compagni (*Il Primo Sacrificio*), infine Kael si fonde in Varen dando vita a un’unica entità che combina gli attacchi di tutti e tre (*Il Giurato Unico*).

Se avevi già aperto la Rocca in un vecchio salvataggio, il cancello resta aperto. Puoi comunque affrontare i Giurati. Per giocare in gruppo, tutti devono usare la versione aggiornata del gioco.

![I Tre Giurati nel Chiostro del Giuramento](wiki/img/triad.jpg)

## Mappa del mondo

![La carta con i tre Sigilli e le arene facoltative](wiki/img/mappa-gioco.jpg)

Premi **M** per aprire la carta. Con la rotella ingrandisci fino a 8× in superficie e 5× nei sotterranei. Trascina per spostare la vista. **Panoramica** torna alla carta intera. I filtri mostrano o nascondono obiettivi, boss facoltativi, falò accesi, nomi delle zone e sotterranei.

Passa su un simbolo per leggerne il nome e la distanza. Fai clic su un luogo per segnare una meta personale, visibile anche sulla bussola in turchese. Il clic destro la cancella. In gruppo le posizioni dei compagni si aggiornano a mappa aperta.

Da tastiera usa **+** e **−** per lo zoom, le frecce per spostarti, **Spazio** per segnare il centro, **Canc** per rimuovere la meta e **0** per la panoramica.

Con il controller sposta il mirino con la levetta sinistra e regola lo zoom con i dorsali. Premi la levetta destra per tornare alla panoramica. **A / ✕** segna una meta, **X / □** la rimuove. Seleziona un filtro con ↑ e ↓, poi premi **Y / △** per attivarlo o disattivarlo.

## Giocare in gruppo

Tutti devono avere la stessa versione del file.

Per colpire un boss entra nella sua arena e aspetta che inizi lo scontro. Scendi automaticamente dal Cervo all’ingresso, anche alla Veglia. In gruppo i nemici hanno più vita, infliggono più danni e resistono meglio allo stordimento. Ogni volta che spezzi la postura, un solo giocatore può eseguire il critico.

1. Chi ospita sceglie **Gioca con altri → Ospita la partita** e manda l'invito a un collega.
2. Il collega sceglie **Unisciti al collega**, incolla l'invito e rimanda la risposta.
3. Chi ospita incolla la risposta. Per aggiungere altri: **Esc → Invita un altro**, con un invito diverso per ognuno.

I PC si collegano direttamente con WebRTC, senza un server di gioco. Per trovarsi su internet il gioco contatta i server STUN di Google e Cloudflare. I codici contengono l'indirizzo di rete di chi li crea: vanno mandati solo in privato.

Alcune reti aziendali e VPN bloccano i collegamenti diretti. Non c'è un server di riserva.

## Modificare il gioco

I sorgenti sono in `src/`. Serve solo Python 3, senza pacchetti aggiuntivi:

```
python build.py
```

Lo script ricrea `cenere-antica.html` e `wiki-cenere-antica.html`.

| File | Contenuto |
|---|---|
| `0_shell.html` | Pagina e stile |
| `1_core.js` | Motore WebGL, mesh, particelle |
| `2_world.js` | Terreno, zone, edifici, collisioni |
| `2f_sanctuaries.js` | Santuario di Ulmarg, quattro arene facoltative ed effetti ambientali |
| `2e_oath.js`, `4ad_oath.js` | Chiostro del Giuramento e scontro con i Tre Giurati |
| `2c_fortress.js`, `2d_hamlets.js` | Rocca, rovine, santuari, villaggi e accampamenti |
| `1c_frontier.js`, `4ac_frontier.js` | Paesaggi, nemici e attacchi delle Saline e delle Alture |
| `4ab_realms.js` | Avversari e reliquie delle Radici e dell’Ossario |
| `1b_depths.js`, `2b_depths.js`, `4e_depths.js` | Piante, geometria e interazioni dei sotterranei |
| `3_actors.js` | Corpi, armi, animazioni |
| `3b_motion.js` | Abiti, mantelli, appoggio dei piedi e finimenti del cervo |
| `3c_ascension.js` | Trasformazioni dei guardiani in seconda fase |
| `3d_bestiary.js`, `4ae_bestiary.js` | Modelli, mosse e attacchi delle pattuglie delle sette vie e dei quattro sotterranei |
| `3e_armor.js`, `4af_gear.js`, `6b_equipment.js` | Armature modulari, rune, inventario, anteprima e build |
| `4ag_status.js`, `6c_status.js` | Alterazioni, resistenze, indicatori e guida in gioco |
| `4a_state.js` | Armi, nemici, boss, oggetti, salvataggio |
| `4b_play.js` | Giocatore, intelligenza dei nemici, telecamera |
| `4c_net.js` | Gioco in gruppo |
| `4f_cycle.js` | Orologio, attesa ai falò e incontri notturni |
| `4g_weather.js` | Vento, precipitazioni, fulmini, onde e riflessi |
| `4d_chat.js` | Chat scritta e vocale |
| `5_render.js` | Disegno, luci locali e qualità automatica |
| `5a_shadows.js` | Proiezione e filtro delle ombre dinamiche |
| `5b_map.js` | Carta del mondo, filtri, zoom e meta personale |
| `5c_controls.js` | Controller e suggerimenti per il dispositivo in uso |
| `6_ui.js` | Effetti di gioco, menu, bussola e comandi |
| `6a_audio.js`, `audio/` | Mixer Web Audio e campioni MP3 incorporati da `build.py` |
| `7_story.js` | Cronaca, memorie, viandanti e finali |
| `8_cinema.js` | Bagliori, raggi, nebbia, occlusione ambientale e colori per zona |
| `9a_films.js`, `9b_boss_scenes.js` | Scene 3D, regia, pose, sottotitoli e galleria |
| `9c_endings.js`, `9d_winter.js` | Regia, effetti e oggetti di scena dei tre finali |
| `9e_cues.js` | Tempi e volumi degli effetti per ciascuna inquadratura |

Se cambi i messaggi di rete, le armi o i boss, aumenta `NVER` in `4c_net.js`: impedisce a versioni diverse di collegarsi fra loro.

## Prove automatiche

Le prove aprono Edge o Chrome senza finestra e giocano da sole. Servono Windows e Node.js 22 o più recente. Per scegliere l’eseguibile del browser puoi impostare la variabile `CENERE_BROWSER`.

```
node test/solo.mjs
node test/due.mjs
node test/quattro.mjs
node test/voce.mjs
```

Con `node test/solo.mjs --duelli` puoi confrontare il bilanciamento su otto combattimenti per ciascuno dei quattro boss di prova. Il bot usa armi e livelli prestabiliti, senza armatura. Il rapporto indica vittorie, colpi subiti e durata di ogni scontro.

La prova in solitaria decodifica i 29 file audio nel browser e verifica le nove zone, i quattro sotterranei e i cambi di tema ai confini. Controlla i quattro temi dei boss, la continuità fra le fasi e il ritorno a Vael dopo Serin. Verifica il ritardo del tuono e i 42 effetti delle scene anche quando salti una sequenza.

La prova in solitaria verifica le pose, le trasformazioni, il meteo, le onde, gli ingressi dei villaggi e i percorsi tra le rovine. Verifica anche le 36 inquadrature su due profili grafici, le scelte al trono e la galleria dei finali. Le opzioni `--scene`, `--pose`, `--meteo` e `--borghi` salvano immagini di queste scene in cartelle temporanee.

La prova delle alterazioni controlla l’accumulo, le resistenze, la durata, i danni e le ricompense. `node test/solo.mjs --alterazioni` salva anche un’immagine delle barre in combattimento in una cartella temporanea.

La prova dell’equipaggiamento controlla raccolta, premi retroattivi, statistiche, salvataggi, anteprime e ridistribuzione dei punti. `node test/solo.mjs --armature` salva le schermate dei completi e dei primi due oggetti in una cartella temporanea. Aggiungi `--wiki` per aggiornare la foto del Bastione e riesegui `python build.py`.

La prova del bestiario verifica posizioni, animazioni, attacchi e valori di vita e ceneri nella wiki. Con `node test/solo.mjs --bestiario` salva 26 ritratti e due viste della wiki in cartelle temporanee. Aggiungi `--wiki` per aggiornare i ritratti in `wiki/img` e riesegui `python build.py`.

La prova dei sotterranei verifica i percorsi a grata chiusa e aperta, trappole, imboscate, passaggi segreti e salvataggi. Con `node test/solo.mjs --sotterranei` salva quattro vedute e le relative mappe in una cartella temporanea. Aggiungi `--foto` per aggiornare le quattro vedute nella wiki e riesegui `python build.py`.

Il test delle sette arene verifica i dischi di combattimento, i nomi, gli epitaffi e l’accesso a piedi dai sei falò. Con `node test/solo.mjs --santuari` salva due vedute per arena in una cartella temporanea. Aggiungi `--wiki` per aggiornare le immagini dei sette boss nella wiki.

La prova controlla anche i quattro profili grafici e misura il contrasto dell’ombra del giocatore al mattino e al pomeriggio. Con `node test/solo.mjs --luci` salva anche sei immagini nella cartella temporanea indicata dal comando e simula due configurazioni WebGL con funzionalità ridotte.
