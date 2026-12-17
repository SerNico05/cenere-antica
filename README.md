# Cenere Antica

Un soulslike 3D open world in un solo file HTML. Niente da installare, nessuna libreria esterna, pensato per girare anche su PC poco potenti.

![Gorm, Titano di Pietra](wiki/img/gorm.jpg)

## Giocare

1. Scarica [`cenere-antica.html`](cenere-antica.html).
2. Aprilo con Edge o Chrome.

La partita si salva nel browser. Per ritrovarla, usa sempre lo stesso browser e non spostare né rinominare il file.

Per posizioni di armi, boss e oggetti c'è la wiki: scarica [`wiki-cenere-antica.html`](wiki-cenere-antica.html) e aprila allo stesso modo.

## Cosa c'è

- 5 zone collegate, 9 falò, 7 boss, 10 armi
- Combo, colpi caricati, schivata, parata perfetta, colpo critico, magia
- Livelli, forgia, talismani, cavalcatura, nuovo ciclo più difficile
- Gioco in gruppo da 2 a 4 persone, con chat scritta e vocale
- Musica ed effetti sonori generati dal codice
- Qualità grafica che si adatta da sola al PC

## Comandi

| Tasto | Azione |
|---|---|
| WASD e mouse | Muoversi e guardarsi intorno |
| Click sinistro | Attacco |
| Shift + click | Attacco pesante, da tenere premuto per caricare |
| Click destro | Parata |
| Spazio | Tocco per schivare, premuto per correre |
| F | Salto |
| Q | Aggancia il nemico, la rotella cambia bersaglio |
| R / C | Fiaschetta / Palla di brace |
| E | Interagisci, colpo critico |
| G | Cambia fra le ultime due armi |
| X / M / Esc | Cervo / mappa / pausa |
| Invio / V | Chat scritta / microfono, in gruppo |

Il codice prevede anche i controller Xbox e PlayStation, ma non sono stati provati con un pad vero.

## Giocare in gruppo

Tutti devono avere la stessa versione del file.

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
| `3_actors.js` | Corpi, armi, animazioni |
| `4a_state.js` | Armi, nemici, boss, oggetti, salvataggio |
| `4b_play.js` | Giocatore, intelligenza dei nemici, telecamera |
| `4c_net.js` | Gioco in gruppo |
| `4d_chat.js` | Chat scritta e vocale |
| `5_render.js` | Disegno e qualità automatica |
| `6_ui.js` | Audio, menu, mappa, comandi |

Se cambi i messaggi di rete, le armi o i boss, aumenta `NVER` in `4c_net.js`: impedisce a versioni diverse di collegarsi fra loro.

## Prove automatiche

Aprono Edge senza finestra e giocano da sole. Servono Windows, Edge e Node.js 22 o più recente:

```
node test/solo.mjs
node test/due.mjs
node test/quattro.mjs
node test/voce.mjs
```
