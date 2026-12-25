# CENERE ANTICA — Story Bible (Narrative Design Document)

> **Nota di produzione (come si fa nel game dev reale):**
> Nei team di sviluppo, la storia di un gioco non resta "nascosta nel codice", ma vive in una **Story Bible** (o *Narrative Design Document / NDD*) tenuta nel repository sotto `docs/`. Serve come **unica fonte di verità** per verificare cronologia, coerenza del mondo (*worldbuilding*), buchi di trama, relazioni tra personaggi e agganci futuri (nuovi nemici, boss, DLC o riscritture), prima che i testi finiscano in codice (`src/7_story.js`, `src/9*_*.js`) o nella wiki (`wiki/wiki.src.html`).

---

## 1. Premessa, Tono e Temi

- **Logline**: In un regno che brucia per impedire l'inverno, un cadavere senza nome risvegliato da una fossa deve strappare tre Sigilli di quarantena, aprire la Rocca Cinerea e decidere il destino di un Re incatenato a un Albero in fiamme — scoprendo lungo la strada che la donna che lo ha mandato a ucciderlo è la vera colpevole del Rogo.
- **Tono**: Dark fantasy malinconico e tragico (*Souls-like*). Nessun "cattivo da fumetto": quasi ogni boss era un protettore, un artista, un padre o un amante spezzato dallo stesso lutto e dalla stessa maledizione.
- **Temi portanti**:
  1. **Il rifiuto del lutto che diventa condanna**: voler fermare la morte e le stagioni ha tolto al mondo il diritto di riposare.
  2. **La menzogna pietosa**: Nera manda i morti a nord raccontando una mezza verità per espiare una colpa che non ha il coraggio di affrontare di persona.
  3. **Il fallimento del Rogo (Fuoco vs. Gelo)**: il sacrificio del Re **non ha mai sconfitto l'inverno** — lo ha solo respinto dal centro del regno mentre l'Albero aveva forza. Ora il fuoco si affievolisce e il Gelo Senza Nome sta già scendendo di nuovo dalle creste a nord (*Alture dell'Aurora*, *Tana delle Zanne*), alle spalle della stessa Rocca.

---

## 2. Cronologia del Regno di Vael (Timeline)

### Era I · L'Albero Bianco (Prima della Cenere)
- Il regno si chiamava **Vael**. A nord sorgeva l'**Albero Bianco**, le cui radici assorbivano i morti e li restituivano al mondo come memoria, pioggia e alternanza naturale delle stagioni.
- La famiglia reale era composta da tre fratelli — **Soren** (il primogenito), **Aldren** e **Nera** (la sorella minore).
- **Gorm**, ultimo dei giganti muratori, costruì la **Rocca Cinerea** (allora reggia bianca) insieme ai suoi scalpellini, pagato da Aldren con rispetto fraterno.
- **Vark** era il maestro della fornace reale; **Ulmarg** il Guardiano delle Radici e amico d'infanzia di Aldren; **Serin** la prima lama del regno e sposa promessa del Re; **Varen, Kael e Liora** i Tre Testimoni della Corona; **Nivara** l'astronoma di corte; **Eidra** la guida dei veggenti boreali sull'osservatorio delle Alture.

### Era II · Il Gelo Senza Nome
- Dal nord scese il **Gelo Senza Nome**: una glaciazione innaturale che spense raccolti e culle.
- **Prima vittima regale — Soren**: il primogenito morì giovane del primo soffio del Gelo prima di poter regnare. Venne sepolto in segreto nell'**Ossario del Gelo** a nord-est perché il popolo non vedesse il ghiaccio sulle sue labbra. Aldren ereditò una corona che non si sentì mai degno di portare.
- **Eidra avverte la corte**: dall'osservatorio delle Alture inviò una lettera sigillata alla Rocca, scongiurando Aldren di accettare il ciclo dell'inverno e di non ascoltare l'eresia di Morwen. Nessuno a corte ebbe il coraggio di consegnarla al Re.
- **La morte della principessa Lira**: la figlia di Aldren, che cavalcava il **Cervo Pallido** nel Bosco Muto insieme alla lupa bianca **Fenra**, morì nel Gelo. Dopo il funerale Aldren vietò canti e passi nel bosco (da allora *Bosco Muto*).

### Era III · La Notte del Rogo (Il Peccato Nascosto)
- Distrutto dal lutto, Aldren ascoltò **Morwen**, la strega delle sfere, che decifrò l'**Eresia del Rogo**: inchiodare l'anima del Re alle radici dell'Albero Bianco e darle fuoco per fermare l'inverno per sempre.
- **Vark** forgiò la **Spada di Cenere** (fusa direttamente sulle dita del Re) e le catene incandescenti che legarono Aldren alle radici.
- **Malcor**, il giardiniere dell'Albero, scese sotto le falesie per sorvegliare le radici sotterranee e assicurarsi che il Rogo non si spegnesse.
- **I Tre Testimoni (Varen, Kael e Liora)** furono i primi a tendere i polsi al fuoco per dimostrare al popolo che il rito non uccideva: la brace non li incenerì, ma saldò le loro tre anime in un solo battito.
- **Il colpo di scena**: giunto alle radici in lacrime, **Aldren non riuscì ad accendere la torcia**. Le sue mani tremavano troppo. Fu **Nera**, sua sorella minore, a raccogliere la torcia dalla polvere e a gettarla sulle radici — convinta di dargli coraggio. Il disertore **Bran**, allora guardia reale, assistette alla scena e fuggì gettando la spada nel fango.
- **Le conseguenze immediate del Rogo**:
  - Un uomo solo non bastava a nutrire l'Albero: ogni suddito legato alla corona venne vincolato al fuoco, condannato a **rialzarsi dopo la morte** perdendo via via memoria e senno.
  - Il cielo si riempì di fuliggine; i morti nelle **Catacombe del Vespro** smisero di dormire nonostante la campana di **Oswin**.
  - A ovest il calore fece bollire e ritirare il mare in una sola notte: la flotta dell'ammiraglio **Sàlmar**, carica di famiglie in fuga, si arenò nelle **Saline di Mirra**.
  - Al **Lago delle Voci**, la sacerdotessa **Neride** convinse il proprio villaggio a immergersi tra gli archi sommersi per sfuggire al fuoco: tutti annegarono, mentre la maledizione rigettò solo lei a riva.
  - Ventidue cavalieri della guardia tentarono di forzare la Rocca per salvare Aldren dalle fiamme: caddero tutti nella piana, dove il loro capitano (il **Cavaliere della Veglia**) li seppellì piantandone le spade in cerchio.

### Era IV · La Quarantena dei Tre Sigilli
- Capendo che il Re era diventato una fornace impazzita che divorava il regno, **Serin** impugnò la Lama Lunare per porre fine alla sua agonia — ma la mano le tremò davanti all'uomo che amava.
- Insieme a **Ulmarg** e ai **Tre Giurati**, scelse la quarantena: sigillò dall'esterno il cancello della Rocca Cinerea con **tre Sigilli** — non per difendere il Re, ma per seppellirlo vivo nel fuoco e impedire che il Rogo divorasse il resto del mondo.
  - **Ulmarg** fuggì nelle profondità della Palude di Morgh (*Santuario delle Radici Marce*) per soffocare nel fango il bruciore del giuramento.
  - **Serin** si ritirò nella *Cattedrale Spezzata della Luna*, oltre Vael, attendendo uno straniero più spietato di lei.
  - **Varen, Kael e Liora** si chiusero nell'*Abbazia del Giuramento* a sud-ovest, terrorizzati che uno di loro potesse impazzire e aprire il cancello.
- **La fuga di Nera**: schiacciata dal rimorso, Nera fuggì a sud alla **Cappella del Risveglio** con il Cervo Pallido della nipote Lira. Da secoli risveglia cadaveri dalle fosse dietro la cappella — **ventisei pellegrini** prima del giocatore — mentendo sulla colpa di Aldren perché qualcuno abbia la forza di uccidere suo fratello e spegnere il fuoco. Nessuno dei ventisei è mai tornato.

### Era V · Il Presente (Il Gioco)
- Il giocatore si risveglia dalla **ventisettesima fossa** dietro la Cappella del Risveglio: senza nome, con una spada anonima e una menzogna da smascherare.
- Intanto il Rogo sta cedendo: a nord, oltre le mura della Rocca, le **Alture dell'Aurora** e la **Tana delle Zanne** sono già tornate nel ghiaccio, difese da **Eidra** e vegliate da **Fenra**, mentre sottoterra **Soren** si è rialzato nella sua cripta gelato e svegliato a forza dalla cenere del fratello.

---

## 3. Relazioni Chiave e Famiglia Reale

```text
                [CASA REALE DI VAEL]
   Soren (Primogenito) ── Aldren (Re di Cenere) ── Nera (Custode delle Braci)
   [Ossario del Gelo]       │         │             [Cappella del Risveglio]
                            │         │             (Accese lei la torcia)
                   Sposa promessa   Figlia
                            │         │
                          Serin      Lira († nel Gelo)
                     [2° Sigillo]     ├── Cervo Pallido (ora affidato al giocatore)
                                      └── Fenra, Lupa d'Inverno [Tana delle Zanne]

   Corte & Artefici del Rogo:
   - Morwen (Strega delle Sfere)  → Sussurrò l'Eresia del Rogo ad Aldren; si accecò per rimorso.
   - Vark (Fabbro di Scoria)      → Forgiò la Spada di Cenere e le catene di Aldren.
   - Ulmarg (1° Sigillo)          → Amico d'infanzia di Aldren, ex Guardiano delle Radici.
   - I Tre Giurati (3° Sigillo)   → Varen, Kael, Liora: i Tre Testimoni legati in un solo cuore.
   - Gorm (Titano di Pietra)      → Costruì la Rocca Cinerea per Aldren.
   - Malcor (Radici del Rogo)     → Giardiniere mandato da Aldren sotto l'Albero.
   - Nivara (Eclissi)             → Astronoma di corte.
   - Eidra (Alture dell'Aurora)   → Guida dei veggenti boreali; avvertì invano Aldren.
   - Bran (Viandante)             → Guardia reale disertore, testimone oculare della notte del Rogo.
```

---

## 4. Struttura in 5 Atti e Segreto della «Verità del Rogo»

Nella **Cronaca delle Ceneri** (`H`), la campagna è scandita in **5 Atti**:

1. **Atto I · Il Risveglio nella Cappella**: risveglio dalla 27ª fossa, incontro con Nera, ottenimento del Cervo Pallido, prima menzogna ("Aldren ha rifiutato di morire").
2. **Atto II · I Tre Sigilli della Quarantena**: caccia a **Ulmarg** (*Sigillo del Muschio*), **Serin** (*Sigillo della Luna*) e **I Tre Giurati** (*Sigillo del Giuramento*). Scoperta graduale che i custodi non difendevano il Re, ma lo tenevano rinchiuso.
3. **Atto III · La Verità del Rogo** *(filone investigativo opzionale ma decisivo)*:
   - Si sblocca scoprendo la colpa di Nera tramite **Bran** nel Cortile del Re (`st_bran_truth`), oppure raccogliendo **almeno 3 dei 4 indizi chiave (`clue: 1`)** nelle Memorie (`mem_morwen`, `mem_gate`, `mem_triad_choir`, `mem_throne`).
   - Parlare poi con Nera alla Cappella sblocca la sua **confessione completa** (`st_nera_truth`) e rivela la parola che spezza il giuramento davanti al trono: **«Lira»**.
4. **Atto IV · I Viandanti della Cenere**: le 4 storie parallele dei sopravvissuti (Taren, Vaelia, Bran, Orin) che mostrano l'impatto umano del Rogo.
5. **Atto V · La Fine della Cenere**: apertura del Cancello dei Tre Sigilli, duello con Re Aldren nella Sala del Trono e scelta fra i **3 Finali**.

---

## 5. Schede dei 17 Boss e Custodi

### Boss Finale
| Boss | Luogo | Storia e tragedia |
|---|---|---|
| **Aldren, Re di Cenere** (`king`) | Sala del Trono · Rocca Cinerea | Sovrano giusto impazzito dal dolore dopo la morte di Lira. Si offrì all'Albero per fermare il Gelo ma esitò; incatenato al fuoco da secoli, combatte contro la propria volontà mentre implora la sorella di smettere di mandargli i morti. |

### I 3 Detentori dei Sigilli (Obbligatori)
| Boss | Luogo | Sigillo | Storia e tragedia |
|---|---|---|---|
| **Ulmarg, Bestia del Muschio** (`beast`) | Santuario delle Radici Marce (Palude profonda) | **1° · Sigillo del Muschio** | Ex Guardiano delle Radici e amico di Aldren. Si seppellì vivo nel fango per soffocare la brace nel petto finché la palude non cancellò l'uomo. |
| **Serin, Lama della Luna** (`serin`) | Cattedrale Spezzata della Luna (oltre Vael) | **2° · Sigillo della Luna** | Prima lama di Vael e promessa sposa di Aldren. Non ebbe il coraggio di ucciderlo per pietà e lo murò vivo; danza sola aspettando uno straniero più crudele di lei. |
| **I Tre Giurati** — Varen, Kael e Liora (`triad`) | Abbazia del Giuramento (Sud-Ovest) | **3° · Sigillo del Giuramento** | I Tre Testimoni della Corona. Tesero i polsi al Rogo e furono fusi in un solo battito; in combattimento (3→2→1) l'anima di chi cade si riversa nei superstiti fino alla fusione nel *Giurato Unico*. |

### I 9 Boss Facoltativi di Superficie
| Boss | Luogo | Storia e tragedia |
|---|---|---|
| **Cavaliere della Veglia** (`veglia`) | Memoriale delle Ventidue Spade (Piana) | Capitano dei 22 cavalieri caduti cercando di salvare il Re; svuotato dalla maledizione, uccide chiunque si avvicini alle loro tombe. |
| **Fenra, Lupa d'Inverno** (`fenra`) | Tana delle Zanne (oltre il Bosco Muto) | Lupa compagna di Lira. Bruciato il suo branco dal Rogo, raccoglie ossa nella neve per non restare sola. |
| **Gorm, Titano di Pietra** (`gorm`) | Cava del Titano (Nord-Est) | Ultimo gigante muratore. Scoprendo di aver costruito la fornace del Re, spacca la montagna sperando che un macigno lo schiacci. |
| **Morwen, Strega delle Sfere** (`morwen`) | Cerchio delle Sfere (Sud-Est) | Suggerì ad Aldren l'Eresia del Rogo. Si accecò per rimorso, ma le sfere viola continuano a mostrarle il futuro che ha ucciso. |
| **Neride, Voce del Lago** (`neride`) | Isola del Lago delle Voci | Sacerdotessa che guidò il suo villaggio sott'acqua per sfuggire al fuoco; tutti annegarono tranne lei, rimasta a chiamare "canti" i loro ultimi respiri. |
| **Vark, Fabbro di Scoria** (`vark`) | Falesie di Scoria | Fabbro reale che forgiò le catene di Aldren. Si versò metallo fuso sulle spalle per punirsi e batte il basalto cercando una lega per spezzarle. |
| **Nivara, Custode dell'Eclissi** (`nivara`) | Cerchio dell'Eclissi *(solo di notte, 20–06)* | Astronoma di corte. Odiando il giorno malato imposto dall'Albero, esce solo di notte sperando di evocare un'eclissi eterna. |
| **Sàlmar, Ammiraglio dei Relitti** (`salmar`) | Saline di Mirra (Ovest) | Radunò i profughi sulle navi per fuggire, ma il Rogo prosciugò il mare in una notte. Trascina l'ancora aspettando una marea che non tornerà mai. |
| **Eidra, Tessitrice del Gelo** (`eidra`) | Alture dell'Aurora (Nord) | Guida dei veggenti boreali. Aveva implorato Aldren di accettare l'inverno; ora tesse brina sul monte per proteggere le ultime notti pulite dalla cenere. |

### I 4 Custodi dei Sotterranei
| Boss | Sotterraneo | Storia e tragedia |
|---|---|---|
| **Oswin, Campanaro del Vespro** (`oswin`) | Catacombe del Vespro | Custode funerario che suona incessantemente la campana di bronzo sperando che un rintocco riesca finalmente a far dormire i morti. |
| **Iriel, Scheggia Vivente** (`iriel`) | Grotte di Vetro | Novizia di Vael rimasta sola nel Gelo; pregò di diventare insensibile come il ghiaccio e il calore sotterraneo la fuse in vetro vivente. |
| **Malcor, Cuore delle Radici** (`malcor`) | Radici del Rogo | Giardiniere scelto da Aldren per sorvegliare le radici sotto terra; le radici ardenti gli hanno avvolto le costole fino a sostituirgli il cuore. |
| **Soren, Principe del Gelo** (`soren`) | Ossario del Gelo | Fratello maggiore di Aldren e Nera, morto nel primo Gelo prima di regnare. Risvegliato controvoglia dalla cenere del fratello, odia sia il ghiaccio che il fuoco. |

---

## 6. Nera e i 4 Viandanti Tragici (Questline)

1. **Nera, custode delle braci** *(Cappella del Risveglio)*
   - Consegna il Cervo Pallido e assegna la missione dei Tre Sigilli.
   - Commenta ogni boss sconfitto e cambia dialogo di notte.
   - Se affrontata con gli indizi della *Verità del Rogo*, crolla e confessa di aver acceso lei la torcia, rivelando il nome di **Lira**.

2. **Taren, il pellegrino cieco** *(3 tappe)*
   - **Tappa 0** *(Crocevia delle Braci)*: cieco dalla notte del Rogo, cerca notizie della figlia rimasta a Vael (dona `300` ceneri).
   - **Tappa 1** *(Porta di Vael, dopo aver battuto Serin)*: ha trovato solo il nastro azzurro bruciato della figlia; ride disperato e parte verso la Rocca.
   - **Tappa 2** *(Soglia della Rocca, dopo 2+ Sigilli o Cancello)*: la nebbia gli ha cancellato persino il nome della figlia; ti scambia per lei e ti dona `1 Pietra da Forgia`.

3. **Vaelia, la penitente del lago** *(3 tappe)*
   - **Tappa 0** *(Riva dei Sussurri)*: sua madre annegò seguendo Neride; ti supplica di uccidere Neride perché la madre possa smettere di chiamarla dall'acqua.
   - **Tappa 1** *(Riva dei Sussurri, dopo Neride)*: il lago tace — ma con le voci è sparita anche sua madre, l'ultima cosa viva che le restava. Ti lascia `650` ceneri e annuncia che scenderà nell'acqua calma.
   - **Tappa 2** *(dopo un Sigillo o il Cancello)*: Vaelia scompare; resta solo il suo **Eco sulla riva** (*«Mamma... torno io da te. Qui sopra fa troppo silenzio.»*).

4. **Bran, il disertore della fornace** *(3 tappe)*
   - **Tappa 0** *(Primo bivio della Piana)*: ex guardia reale fuggita la notte del Rogo; sa chi aveva la fuliggine sulle mani ma non riesce a parlare finché Vark soffre.
   - **Tappa 1** *(Fornace Spenta, dopo aver parlato a Tappa 0)*: è tornato alle falesie per chiedere perdono a Vark ma non ha il coraggio di entrare.
   - **Tappa 2** *(Cortile del Re, dopo Vark e Cancello aperto)*: rivela l'intera verità su **Nera** sorella del Re e sulla torcia, donandoti `1 Pietra da Forgia` e sbloccando la *Verità del Rogo*.

5. **Orin, il nostromo di sale** *(2 tappe)*
   - **Tappa 0** *(Molo Bianco · Saline di Mirra)*: marinaio accecato dal sale, racconta di come il mare si ritirò in un'ora; chiede di far posare l'ancora a Sàlmar (dona `450` ceneri).
   - **Tappa 1** *(Scala del Cielo · Alture dell'Aurora, dopo Sàlmar)*: salito sul monte per cercare un altro mare all'orizzonte, scopre solo ghiaccio eterno; ti dona `1 Pietra da Forgia` e commenta Eidra (con dialogo diverso se l'hai già sconfitta).

---

## 7. Le 24 Memorie di Cenere

| # | ID | Titolo | Zona | Indizio Verità (`clue`) |
|---|---|---|---|---|
| 1 | `mem_chapel` | Lapide dei Ventisei | Cappella del Risveglio | — |
| 2 | `mem_camp` | Ordine di Marcia Bruciato | Piana dei Caduti | — |
| 3 | `mem_veglia` | Giuramento delle Ventidue Spade | Piana dei Caduti | — |
| 4 | `mem_swamp` | Corteccia che Sanguina | Palude di Morgh (verso Ulmarg) | — |
| 5 | `mem_vael` | Lettera Senza Destinatario | Viale della Luna (verso Serin) | — |
| 6 | `mem_forest` | Il Nastro di Lira | Bosco Muto | — |
| 7 | `mem_fenra` | Ossa nella Brina | Pietre del Gelo (verso Fenra) | — |
| 8 | `mem_gorm` | Incisione dello Scalpellino | Passo del Titano (verso Gorm) | — |
| 9 | `mem_morwen` | Appunti della Cieca | Soglia del Cerchio (verso Morwen) | **Sì (1/4)** — *"Non fu il Re ad accendere la torcia."* |
| 10 | `mem_lake` | L'Ultimo Respiro del Coro | Lago delle Voci (Isola) | — |
| 11 | `mem_vark` | Marchio delle Catene | Falesie di Scoria | — |
| 12 | `mem_gate` | Editto dei Tre Sigilli | Soglia della Rocca | **Sì (2/4)** — *"La sorella del Re è fuggita a sud con la fuliggine sulle dita."* |
| 13 | `mem_triad_pact` | Patto dei Tre Polsi | Abbazia del Giuramento (soglia) | — |
| 14 | `mem_triad_choir` | Lamento del Coro Spezzato | Abbazia del Giuramento (sud) | **Sì (3/4)** — *"Sentiamo ancora sua sorella piangere presso la Cappella."* |
| 15 | `mem_throne` | Preghiera del Re Solo | Cortile del Re (Rocca Cinerea) | **Sì (4/4)** — *"Nera, smetti di mandarmi i morti."* |
| 16 | `mem_eclipse` | Astrolabio Spezzato | Cerchio dell'Eclissi | — |
| 17 | `mem_salt_wreck` | Diario di Bordo di Mirra | Saline di Mirra | — |
| 18 | `mem_salt_anchor` | Giuramento della Marea | Saline di Mirra | — |
| 19 | `mem_dawn_lens` | Lettera dell'Osservatorio | Alture dell'Aurora | — |
| 20 | `mem_dawn_sky` | Epitaffio del Primo Inverno | Alture dell'Aurora | — |
| 21 | `mem_vesper` | Registro del Campanaro | Catacombe del Vespro (ingresso) | — |
| 22 | `mem_glass` | Supplica di Vetro | Grotte di Vetro (ingresso) | — |
| 23 | `mem_roots` | Giuramento del Giardiniere | Radici del Rogo (ingresso) | — |
| 24 | `mem_ossuary` | Corona del Primogenito | Ossario del Gelo (ingresso) | — |

---

## 8. I 3 Finali (e le loro Cutscene 3D)

Dopo aver sconfitto **Aldren, Re di Cenere**, il giocatore si avvicina al trono vuoto e sceglie:

1. **Finale I · *L'Eredità della Cenere*** (`usurp` — sempre disponibile)
   - **Azione**: Raccogli la Corona di Cenere e siedi sul trono al posto di Aldren.
   - **Esito**: Il fuoco risale lungo la tua lama, bruciandoti il nome e la carne. Il ciclo ricomincia: lontano a sud, dietro la Cappella, la terra di una **ventottesima fossa** comincia a tremare. Qualcuno sta già arrivando per uccidere anche te.

2. **Finale II · *L'Ultimo Inverno*** (`winter` — sempre disponibile)
   - **Azione**: Lasci cadere la spada nella polvere e volti le spalle al trono.
   - **Esito**: L'Albero emette un ultimo gemito e si spegne. Scende la prima neve vera. Alla Cappella del Risveglio il primo falò muore e **Nera si dissolve in cenere** (*«Finalmente il freddo sembra gentile»*). Nessuna primavera, solo la misericordia crudele di poter finalmente morire.

3. **Finale III · *Il Giuramento Spezzato*** (`oath` — **Finale segreto**, richiede `hasTruth()`: confessione di Nera, Bran o ≥ 3 indizi `clue`)
   - **Azione**: Ti inginocchi davanti ad Aldren e sussurri l'unico nome che il fuoco non ha consumato: **«Lira»**.
   - **Esito**: Le catene forgiate da Vark si spezzano con un suono di vetro; il fuoco si placa sul trono come un sudario. Alla Cappella resta solo il mantello di Nera piegato con cura sopra cenere fredda — finalmente ricongiunta al fratello. Il pellegrino resta vivo e libero sotto un cielo che non brucia più.

---

## 9. Bestiario dei Domini e dei Sotterranei (Nuovi Archetipi · Fase 4)

Oltre alle milizie comuni di Vael (`Soldato Vuoto`, `Arciere Vuoto`, `Guardia Cinerea`, `Cavaliere di Brace`, `Veggente di Vael`, `Lupo Grigio`, `Gigante Ramingo`, `Lanciere Annegato`, `Accolito della Fornace`, `Salinaro`, `Veggente Boreale`, `Arso delle Radici`, `Spettro di Brina`, `Segugio d'Ombra`, `Araldo della Notte`), ciascuna delle **7 vie dei boss** e dei **4 sotterranei** è presidiata da un archetipo dedicato (totale **26 nemici comuni**):

| Archetipo (`id`) | Dominio / Sotterraneo | Armamento e stile |
|---|---|---|
| **Spada Votiva** (`votive`) | Memoriale delle Ventidue Spade | Spada e scudo votivo cremisi; affondo coperto e contrattacco dopo parata. |
| **Verro del Muschio** (`bogtusk`) | Santuario delle Radici Marce (Ulmarg) | Quadrupede corazzato di muschio con grandi zanne d'avorio; carica rettilinea travolgente. |
| **Arciera del Rosone** (`moonbow`) | Cattedrale Spezzata della Luna (Serin) | Arco d'argento e diadema lunare; doppio tiro mirato e balzo all'indietro. |
| **Penitente dei Giurati** (`penitent`) | Abbazia del Giuramento (Tre Giurati) | Alabarda e gogna di ferro incatenata; falciata ritardata seguita da affondo. |
| **Zanna di Brina** (`rimefang`) | Tana delle Zanne (Fenra) | Lupo pallido con cresta di ghiaccio; balzo, morso e schivata all'indietro. |
| **Spaccaroccia** (`hewer`) | Cava del Titano (Gorm) | Maglio di roccia fessurata e spallacci di pietra; postura altissima e fratture in linea. |
| **Astrolatra** (`orrery`) | Cerchio delle Sfere (Morwen) | Astrolabio di bronzo e bastone; evoca tre sigilli viola disposti a triangolo. |
| **Portatore del Vespro** (`knell`) | Catacombe del Vespro (Oswin) | Maglio-campana in bronzo; scatena un'onda circolare da saltare con `F`. |
| **Scheggia Speculare** (`facet`) | Grotte di Vetro (Iriel) | Doppie lame di cristallo e schegge riflettenti; fendente incrociato e ritirata fulminea. |
| **Seminatore di Brace** (`tinder`) | Radici del Rogo (Malcor) | Braciere a gabbia sulle spalle e turibolo; lascia a terra pozze di brace persistenti. |
| **Custode dei Feretri** (`pall`) | Ossario del Gelo (Soren) | Lancia di brina, corona gelata e scudo funebre; doppio affondo e colonna di gelo ritardata. |

---

## 10. Note di Coerenza (QA Narrativo)

- **Fuoco del Rogo vs. Gelo alle spalle della Rocca**: reso esplicito anche in gioco nell'epitaffio delle *Alture dell'Aurora* in [7_story.js](file:///C:/Users/Ezechiele/Desktop/cenere-antica/src/7_story.js) (*«Oltre la Rocca il fuoco del Re non arriva più: il Gelo Senza Nome sta già tornando sulle creste.»*).
- **Nomi luoghi Atto II**: allineati in [7_story.js](file:///C:/Users/Ezechiele/Desktop/cenere-antica/src/7_story.js) (*Santuario delle Radici Marce*, *Cattedrale Spezzata della Luna*, *Abbazia del Giuramento a sud-ovest*).
