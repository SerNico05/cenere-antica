/* ===== BENCHMARK BOT PER CENERE ANTICA =====
   Esempi:
     node test/benchmark.mjs                        (confronto veloce sui boss principali)
     node test/benchmark.mjs --compare              (vecchio T.fight vs nuovo BOT.fight)
     node test/benchmark.mjs --all                  (tutti i 17 boss e miniboss)
     node test/benchmark.mjs --boss=triad,king,serin --profile=maestro --runs=5
     node test/benchmark.mjs --boss=vark,gorm --wp=kat --armor=frost,frost,frost --runes=fang,wind
*/
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import { pathToFileURL, fileURLToPath } from 'node:url';

const exe = [
  process.env.CENERE_BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe'
].find(p => p && fs.existsSync(p));
if (!exe) { console.error('Browser Edge/Chrome non trovato'); process.exit(1); }

const args = process.argv.slice(2);
const flag = k => args.includes('--' + k);
const opt = (k, def) => {
  const a = args.find(x => x.startsWith('--' + k + '='));
  return a ? a.slice(k.length + 3) : def;
};

const ALL_BOSSES = [
  'veglia', 'oswin', 'beast', 'iriel', 'serin', 'neride', 'morwen',
  'fenra', 'vark', 'gorm', 'malcor', 'triad', 'salmar', 'eidra',
  'nivara', 'soren', 'king'
];
const CORE_BOSSES = ['veglia', 'beast', 'serin', 'gorm', 'triad', 'eidra', 'king'];
const COMPARE_BOSSES = ['veglia', 'beast', 'serin', 'gorm', 'king'];

const compare = flag('compare');
const bosses = opt('boss')
  ? opt('boss').split(',').map(s => s.trim()).filter(Boolean)
  : flag('all') ? ALL_BOSSES : compare ? COMPARE_BOSSES : CORE_BOSSES;
const profiles = opt('profile')
  ? opt('profile').split(',').map(s => s.trim()).filter(Boolean)
  : compare ? ['maestro'] : ['maestro'];
const runs = Math.max(1, parseInt(opt('runs', compare ? '5' : '3'), 10) || 3);
const customWp = opt('wp', null);
const customArmor = opt('armor', null)?.split(',').map(s => s.trim());
const customRunes = opt('runes', null)?.split(',').map(s => s.trim());
const customLv = opt('lv', null)?.split(',').map(Number);
const customUp = opt('up', null) !== null ? Number(opt('up')) : undefined;
const ng = Number(opt('ng', '0')) || 0;
const port = Number(opt('port', '9367')) || 9367;

const html = fileURLToPath(new URL('../cenere-antica.html', import.meta.url));
const aiutiSrc = fs.readFileSync(new URL('./aiuti.js', import.meta.url), 'utf8');
const botSrc = fs.readFileSync(new URL('./bot.js', import.meta.url), 'utf8');
const tmp = fs.mkdtempSync(os.tmpdir() + '/cenere-bench-').replaceAll('\\', '/');
const url = pathToFileURL(html).href;
const W = ms => new Promise(r => setTimeout(r, ms));

const proc = spawn(exe, [
  '--headless=new', '--remote-debugging-port=' + port,
  '--user-data-dir=' + tmp + '/prof', '--window-size=1024,600', '--no-first-run', url
], { stdio: 'ignore' });

let ws;
try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    await W(300);
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      target = list.find(x => x.type == 'page' && x.url.startsWith('file'));
    } catch {}
  }
  if (!target) throw new Error('Connessione CDP fallita su porta ' + port);

  ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  let seq = 0;
  const pend = {};
  const errs = [];
  ws.onmessage = m => {
    const d = JSON.parse(m.data);
    if (d.id) pend[d.id](d.result || d.error);
    else if (d.method == 'Runtime.exceptionThrown') errs.push(d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text);
  };
  const cdp = (method, params = {}) => new Promise(r => { pend[++seq] = r; ws.send(JSON.stringify({ id: seq, method, params })); });
  const ev = async expr => {
    const r = await cdp('Runtime.evaluate', { expression: `(async()=>{${expr}})()`, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result?.value;
  };

  await cdp('Runtime.enable');
  await W(1200);
  await ev(aiutiSrc + '\n' + botSrc + '\nT.start(1); return 1');

  const pad = (s, n) => String(s).padEnd(n);
  const rpad = (s, n) => String(s).padStart(n);
  const avg = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0;

  if (compare) {
    console.log(`\nCONFRONTO VECCHIO T.fight (sk=0.65) vs NUOVO BOT.fight (maestro) — ${runs} run per boss\n`);
    console.log(
      pad('Boss', 10) +
      pad('Vecchio Win', 13) + pad('Vec. Colpi', 12) + pad('Vec. s', 9) + ' | ' +
      pad('Nuovo Win', 12) + pad('Nuo. Colpi', 12) + pad('Parate', 8) + pad('Crit', 6) + pad('NoHit', 7) + pad('Nuo. s', 8)
    );
    console.log('-'.repeat(98));

    let oldW = 0, newW = 0, tot = 0;
    for (const id of bosses) {
      const res = await ev(`
        const p = BOT.PRESET['${id}'] || { lv: [4,2,4,0], up: 2, wp: 'sword', seeds: 1 };
        const lv = ${JSON.stringify(customLv)} || p.lv;
        const up = ${customUp !== undefined ? customUp : 'p.up'};
        const wp = ${JSON.stringify(customWp)} || (['sword','gs','kat'].includes(p.wp) ? p.wp : 'sword');
        const oldR = [], newR = [];
        const rnd0 = Math.random, snd0 = snd;
        snd = () => {};
        try {
          for (let i = 0; i < ${runs}; i++) {
            Math.random = RNG(201 + i);
            IN.buf = null; IN.mx = IN.mz = G.hs = G.t = PL.stD = PL.time = PL.spd = PL.lvx = PL.lvz = 0;
            oldR.push(T.fight('${id}', T.L(...lv), up, wp, 0.65, p.seeds || 1));
            LIFE++;
          }
        } finally { Math.random = rnd0; snd = snd0; }
        for (let i = 0; i < ${runs}; i++) {
          newR.push(BOT.fight('${id}', {
            profile: 'maestro', seed: 201 + i, lv, up, wp, seeds: p.seeds || 1, ng: ${ng},
            armor: ${JSON.stringify(customArmor)}, runes: ${JSON.stringify(customRunes)}
          }));
        }
        return { oldR, newR };
      `);
      const ow = res.oldR.filter(r => r.w).length;
      const nw = res.newR.filter(r => r.win).length;
      const nh = res.newR.filter(r => r.noHit).length;
      oldW += ow; newW += nw; tot += runs;
      console.log(
        pad(id, 10) +
        pad(`${ow}/${runs} (${Math.round(ow / runs * 100)}%)`, 13) +
        pad(avg(res.oldR.map(r => r.hits)).toFixed(1), 12) +
        pad(avg(res.oldR.map(r => r.t)).toFixed(1) + 's', 9) + ' | ' +
        pad(`${nw}/${runs} (${Math.round(nw / runs * 100)}%)`, 12) +
        pad(avg(res.newR.map(r => r.hits)).toFixed(1), 12) +
        pad(avg(res.newR.map(r => r.parries)).toFixed(1), 8) +
        pad(avg(res.newR.map(r => r.crits)).toFixed(1), 6) +
        pad(`${nh}/${runs}`, 7) +
        pad(avg(res.newR.map(r => r.time)).toFixed(1) + 's', 8)
      );
    }
    console.log('-'.repeat(98));
    console.log(`TOTALE: Vecchio ${oldW}/${tot} (${Math.round(oldW / tot * 100)}%)  vs  Nuovo ${newW}/${tot} (${Math.round(newW / tot * 100)}%)`);
  } else {
    for (const profile of profiles) {
      console.log(`\nBENCHMARK BOT [${profile.toUpperCase()}] — ${runs} run/boss${customWp ? ' · arma=' + customWp : ''}${customArmor ? ' · armor=' + customArmor.join('/') : ''}${customRunes ? ' · rune=' + customRunes.join('/') : ''}${ng ? ' · NG+' + ng : ''}\n`);
      console.log(
        pad('Boss', 10) + pad('Arma', 7) + pad('Vittorie', 13) +
        rpad('Tempo', 8) + rpad('Colpi', 7) + rpad('Parate', 8) +
        rpad('Roll', 7) + rpad('Crit', 6) + rpad('Cure', 6) +
        rpad('NoHit', 7) + rpad('DPS', 6) + '  Esito'
      );
      console.log('-'.repeat(98));
      let totW = 0, totN = 0, totNH = 0;
      for (const id of bosses) {
        const res = await ev(`
          const out = [];
          for (let i = 0; i < ${runs}; i++) {
            out.push(BOT.fight('${id}', {
              profile: '${profile}', seed: 301 + i, ng: ${ng},
              wp: ${JSON.stringify(customWp)},
              lv: ${JSON.stringify(customLv)},
              up: ${customUp !== undefined ? customUp : 'undefined'},
              armor: ${JSON.stringify(customArmor)},
              runes: ${JSON.stringify(customRunes)}
            }));
          }
          return out;
        `);
        const w = res.filter(r => r.win).length;
        const nh = res.filter(r => r.noHit).length;
        totW += w; totN += runs; totNH += nh;
        const fails = res.filter(r => !r.win).map(r => `${r.cause}(${r.bossHp}%)`);
        console.log(
          pad(id, 10) +
          pad(res[0].wp, 7) +
          pad(`${w}/${runs} (${Math.round(w / runs * 100)}%)`, 13) +
          rpad(avg(res.map(r => r.time)).toFixed(1) + 's', 8) +
          rpad(avg(res.map(r => r.hits)).toFixed(1), 7) +
          rpad(avg(res.map(r => r.parries)).toFixed(1), 8) +
          rpad(avg(res.map(r => r.rolls)).toFixed(1), 7) +
          rpad(avg(res.map(r => r.crits)).toFixed(1), 6) +
          rpad(avg(res.map(r => r.heals)).toFixed(1), 6) +
          rpad(`${nh}/${runs}`, 7) +
          rpad(Math.round(avg(res.map(r => r.dps))), 6) +
          '  ' + (fails.length ? fails.join(', ') : 'OK')
        );
      }
      console.log('-'.repeat(98));
      console.log(`TOTALE [${profile}]: ${totW}/${totN} vittorie (${Math.round(totW / totN * 100)}%), ${totNH} no-hit`);
    }
  }
  if (errs.length) console.log('\nERRORI JS:', errs);
} finally {
  ws?.close();
  proc.kill();
  await W(250);
  try { fs.rmSync(tmp, { recursive: true, force: true }); } catch {}
}
