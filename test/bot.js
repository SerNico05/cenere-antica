/* ===== BOT DI COMBATTIMENTO E BENCHMARK PER CENERE ANTICA =====
   Caricato nel browser da test/benchmark.mjs (insieme a test/aiuti.js).
   Non modifica T.fight: aggiunge window.BOT con 3 profili (medio, esperto, maestro),
   parata perfetta, schivata direzionale, lettura di tutti i pericoli (HZ + PRJ),
   gestione postura/vigore/build/armi e supporto a tutti i 17 boss (inclusi i Tre Giurati). */
window.BOT = (() => {
  const PROFILES = {
    medio: {
      react: 0.78,       // probabilita' di reagire correttamente a una minaccia
      parry: 0.0,        // non usa parata perfetta
      block: 0.35,       // para normalmente quando resta senza vigore per schivare
      heavy: 0.25,       // usa poco i colpi pesanti
      cast: 0.3,         // usa poco la magia a distanza
      hazardSense: 0.72, // reattivita' a pilastri/fili/pozze
      healPct: 0.52,
      stReserve: 1.0,
      aggro: 0.72
    },
    esperto: {
      react: 0.94,
      parry: 0.48,
      block: 0.7,
      heavy: 0.62,
      cast: 0.75,
      hazardSense: 0.94,
      healPct: 0.56,
      stReserve: 1.15,
      aggro: 0.88
    },
    maestro: {
      react: 1.0,
      parry: 0.72,
      block: 0.95,
      heavy: 0.82,
      cast: 0.9,
      hazardSense: 1.0,
      healPct: 0.64,
      stReserve: 1.2,
      aggro: 0.98
    }
  };

  // Livelli e potenziamento consigliati di default per ogni boss in benchmark.
  const PRESET = {
    veglia:  { lv: [2, 1, 2, 0], up: 1, wp: 'sword', seeds: 1 },
    oswin:   { lv: [2, 2, 2, 0], up: 1, wp: 'sword', seeds: 1 },
    beast:   { lv: [3, 2, 3, 0], up: 2, wp: 'sword', seeds: 1 },
    iriel:   { lv: [4, 2, 4, 0], up: 2, wp: 'kat',   seeds: 2 },
    serin:   { lv: [4, 3, 5, 0], up: 3, wp: 'gs',    seeds: 2 },
    neride:  { lv: [5, 3, 5, 1], up: 3, wp: 'spear', seeds: 2 },
    morwen:  { lv: [5, 3, 5, 2], up: 3, wp: 'kat',   seeds: 2 },
    fenra:   { lv: [5, 3, 5, 0], up: 3, wp: 'sword', seeds: 2 },
    vark:    { lv: [6, 3, 6, 0], up: 4, wp: 'gs',    seeds: 3 },
    gorm:    { lv: [6, 3, 6, 0], up: 4, wp: 'kat',   seeds: 3 },
    malcor:  { lv: [6, 3, 6, 1], up: 4, wp: 'halb',  seeds: 3 },
    triad:   { lv: [7, 4, 7, 1], up: 5, wp: 'kat',   seeds: 3 },
    salmar:  { lv: [7, 4, 7, 1], up: 5, wp: 'sword', seeds: 3 },
    eidra:   { lv: [7, 4, 7, 2], up: 5, wp: 'kat',   seeds: 3 },
    nivara:  { lv: [7, 4, 7, 2], up: 5, wp: 'kat',   seeds: 3 },
    soren:   { lv: [7, 4, 7, 1], up: 5, wp: 'gs',    seeds: 3 },
    king:    { lv: [8, 5, 8, 2], up: 6, wp: 'kat',   seeds: 4 }
  };

  function worldToInput(wx, wz) {
    const l = hyp(wx, wz);
    if (l < 1e-4) return { mx: 0, mz: 0 };
    const nx = wx / l, nz = wz / l;
    const fx = sin(G.cy), fz = cos(G.cy);
    // In updP: wx = fx*mz - fz*mx, wz = fz*mz + fx*mx
    return {
      mz: clamp(nx * fx + nz * fz, -1, 1),
      mx: clamp(nz * fx - nx * fz, -1, 1)
    };
  }

  function safeSpawnPoint(a, b) {
    const dx = a.x - b.x, dz = a.z - b.z;
    const baseAng = hyp(dx, dz) > 0.5 ? Math.atan2(dx, dz) : 0;
    const dist = min(max(4.5, a.r - 4.2), 11);
    for (let k = 0; k < 16; k++) {
      const ang = baseAng + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.35;
      const x = a.x + sin(ang) * dist, z = a.z + cos(ang) * dist;
      const y = hAt(x, z);
      if (inside(a, { x, z }, -1.2) && !solidAt(x, y + 0.5, z, 0.55) && hyp(x - b.x, z - b.z) > 4) {
        return { x, z };
      }
    }
    return { x: a.x, z: a.z };
  }

  // Valuta la pericolosita' di una posizione candidata (per scegliere direzione schivata/movimento)
  function dangerAt(x, z, arena, foes) {
    let score = 0;
    const cd = hyp(x - arena.x, z - arena.z);
    if (cd > arena.r - 1.4) score += 80 + (cd - (arena.r - 1.4)) * 40;
    else if (cd > arena.r - 3.2) score += (cd - (arena.r - 3.2)) * 8;
    const y = hAt(x, z);
    if (solidAt(x, y + 0.5, z, 0.45)) score += 120;
    if (!depthAt(x) && y < WATER - 0.65) score += 90;

    for (const h of HZ) {
      if (h.end) continue;
      if (h.k == 'pillar' && !h.hit) {
        const d = hyp(x - h.x, z - h.z);
        if (d < h.R + 0.6) score += 45 * (1.2 - min(1, max(0, h.dl - h.t)));
      } else if (h.k == 'pool') {
        const d = hyp(x - h.x, z - h.z);
        if (d < h.R + 0.4) score += 35;
      } else if (h.k == 'thread' && !h.hit) {
        const dx = cos(h.angle), dz = sin(h.angle);
        const rx = x - h.x, rz = z - h.z;
        const along = abs(rx * dx + rz * dz), perp = abs(rx * dz - rz * dx);
        if (along < h.R + 0.5 && perp < h.width + 0.6) score += 50;
      } else if (h.k == 'ring' && !h.hit) {
        const r = max(0, h.t - (h.dl || 0)) * h.sp;
        const d = hyp(x - h.x, z - h.z);
        if (abs(d - r) < 1.3) score += 18;
      }
    }

    for (const pr of PRJ) {
      if (pr.own || pr.dl > 0) continue;
      const sx = pr.x + pr.vx * 0.22, sz = pr.z + pr.vz * 0.22;
      const d = hyp(x - sx, z - sz);
      if (d < pr.r + 1.2) score += 40;
    }

    for (const f of foes) {
      const d = hyp(x - f.x, z - f.z);
      if (d < f.T.r + 0.7) score += 20;
      if (f.state == 'atk' && f.clip?.hit && !f.hit) {
        const rch = f.clip.hit[2] * f.T.scale * (f.T.reach || 1) + 0.55;
        if (d < rch) {
          const angDiffTo = abs(angDiff(f.yaw, Math.atan2(x - f.x, z - f.z)));
          if (d < f.T.r + 0.6 || angDiffTo < f.clip.hit[3] + 0.25) score += 30;
        }
      }
    }
    return score;
  }

  // Sceglie la miglior direzione di schivata (8 candidati rispetto al bersaglio)
  function pickRollDir(target, arena, foes, preferClose) {
    const base = Math.atan2(target.x - PL.x, target.z - PL.z);
    const stepLen = 3.2 * bonuses().travel;
    // Per melee vogliamo restare vicini/fianco del boss; per ranged allontanarci
    const offsets = preferClose
      ? [PI * 0.45, -PI * 0.45, PI * 0.28, -PI * 0.28, PI * 0.72, -PI * 0.72, PI, 0]
      : [PI * 0.65, -PI * 0.65, PI, PI * 0.45, -PI * 0.45, PI * 0.85, -PI * 0.85, 0];
    let best = { x: sin(base + PI * 0.5), z: cos(base + PI * 0.5), sc: 1e9 };
    for (const off of offsets) {
      const a = base + off;
      const vx = sin(a), vz = cos(a);
      const tx = PL.x + vx * stepLen, tz = PL.z + vz * stepLen;
      let sc = dangerAt(tx, tz, arena, foes) + dangerAt(PL.x + vx * 1.4, PL.z + vz * 1.4, arena, foes) * 0.5;
      const distAfter = hyp(tx - target.x, tz - target.z);
      if (preferClose) sc += abs(distAfter - (target.T.r + 2.0)) * 2.2;
      else sc += abs(distAfter - 10.5) * 1.4;
      if (sc < best.sc) best = { x: vx, z: vz, sc };
    }
    return best;
  }

  // Calcola vettore repulsivo da pozze, pilastri, fili di brina, anelli e bordo arena
  function hazardRepulsion(arena) {
    let rx = 0, rz = 0, urgent = 0, needRoll = false, imminentNb = false;
    let minT = 99, ringThreat = null;
    for (const h of HZ) {
      if (h.end) continue;
      if (h.k == 'pillar' && !h.hit) {
        const dx = PL.x - h.x, dz = PL.z - h.z, d = hyp(dx, dz) || 0.01;
        const rem = h.dl - h.t;
        if (d < h.R + 1.25) {
          const w = (h.R + 1.25 - d) * (rem < 0.55 ? 4.0 : 1.8);
          rx += (dx / d) * w; rz += (dz / d) * w;
          if (d < h.R + 0.55 && rem > -0.05) minT = min(minT, max(0, rem));
          urgent = max(urgent, d < h.R + 0.65 ? 2 : 1);
          if (d < h.R + 0.45 && rem <= 0.24 && rem > -0.05) { needRoll = true; imminentNb = true; }
        }
      } else if (h.k == 'thread' && !h.hit) {
        const ux = cos(h.angle), uz = sin(h.angle);
        const ex = PL.x - h.x, ez = PL.z - h.z;
        const along = ex * ux + ez * uz;
        const perp = ex * uz - ez * ux;
        const rem = h.dl - h.t;
        if (abs(along) < h.R + 0.6 && abs(perp) < h.width + 1.05) {
          const sgn = perp >= 0 ? 1 : -1;
          const w = (h.width + 1.05 - abs(perp)) * (rem < 0.55 ? 4.2 : 2.1);
          rx += uz * sgn * w; rz += -ux * sgn * w;
          if (abs(perp) < h.width + 0.45 && rem > -0.05) minT = min(minT, max(0, rem));
          urgent = max(urgent, abs(perp) < h.width + 0.5 ? 2 : 1);
          if (abs(perp) < h.width + 0.38 && rem <= 0.24 && rem > -0.05) { needRoll = true; imminentNb = true; }
        }
      } else if (h.k == 'pool') {
        const dx = PL.x - h.x, dz = PL.z - h.z, d = hyp(dx, dz) || 0.01;
        if (d < h.R + 0.95) {
          const w = (h.R + 0.95 - d) * 2.6;
          rx += (dx / d) * w; rz += (dz / d) * w;
          if (d < h.R + 0.15) urgent = max(urgent, 1.5);
        }
      } else if (h.k == 'ring' && !h.hit) {
        const dx = PL.x - h.x, dz = PL.z - h.z, d = hyp(dx, dz) || 0.01;
        const dl = h.dl || 0;
        const r = max(0, h.t - dl) * h.sp;
        const edgeD = max(0, d - 0.76);
        const insideBand = h.t >= dl && abs(d - r) <= 0.85;
        const tHit = insideBand ? 0 : (h.t < dl ? (dl - h.t) + edgeD / h.sp : (edgeD - r) / h.sp);
        if (tHit > -0.06 && d <= h.R + 1.0 && (h.t < dl || r <= d + 0.85)) {
          minT = min(minT, max(0, tHit));
          if (tHit <= 0.19) {
            needRoll = true;
            urgent = max(urgent, 3);
            if (!ringThreat || tHit < ringThreat.tHit) ringThreat = { h, tHit, d };
          }
        }
      }
    }
    // Bordo arena: spinta morbida verso il centro
    const adx = arena.x - PL.x, adz = arena.z - PL.z, ad = hyp(adx, adz) || 0.01;
    if (ad > arena.r - 3.6) {
      const w = (ad - (arena.r - 3.6)) * 1.6;
      rx += (adx / ad) * w; rz += (adz / ad) * w;
    }
    return { rx, rz, urgent, needRoll, imminentNb, minT, ringThreat };
  }

  // Scansiona tutti i proiettili ostili in arrivo (tempo esatto al bordo della hitbox)
  function scanProjectiles() {
    let minT = 99, threat = null, rockSplash = false, activeCount = 0;
    for (const pr of PRJ) {
      if (pr.own) continue;
      activeCount++;
      if (pr.dl > 0) {
        const d = hyp(PL.x - pr.x, PL.z - pr.z);
        const est = pr.dl + max(0, d - pr.r - 0.45) / max(8, hyp(pr.vx, pr.vy, pr.vz));
        if (est < minT) minT = est;
        continue;
      }
      const dx = PL.x - pr.x, dz = PL.z - pr.z;
      const rvx = pr.vx - (PL.lvx || 0), rvz = pr.vz - (PL.lvz || 0);
      const v2 = rvx * rvx + rvz * rvz;
      if (v2 < 0.1) continue;
      const v = Math.sqrt(v2);
      const tClose = clamp((dx * rvx + dz * rvz) / v2, 0, 0.7);
      const px = pr.x + pr.vx * tClose, pz = pr.z + pr.vz * tClose;
      const mx = PL.x + (PL.lvx || 0) * tClose, mz = PL.z + (PL.lvz || 0) * tClose;
      const py = pr.y + pr.vy * tClose - 0.5 * (pr.g || 0) * tClose * tClose;
      const dist = hyp(mx - px, mz - pz);
      const hitRad = pr.k == 'rock' ? 3.2 : pr.r + 0.65;
      if (dist < hitRad && (pr.k == 'rock' || (py > PL.y - 0.6 && py < PL.y + 2.4))) {
        const tEdge = max(0, tClose - (pr.k == 'rock' ? 2.6 : pr.r + 0.48) / max(6, v));
        if (tEdge < minT) { minT = tEdge; threat = pr; rockSplash = pr.k == 'rock'; }
      }
    }
    return { minT, threat, rockSplash, activeCount };
  }

  // Scansiona TUTTI i nemici vivi nell'arena per colpi corpo a corpo o eventi (es. roar)
  function scanMeleeThreats(foes) {
    let best = null;
    for (const e of foes) {
      if (e.state != 'atk' || !e.atk) continue;
      const a = e.atk, c = e.clip, h = c?.hit;
      const dx = PL.x - e.x, dz = PL.z - e.z, d = hyp(dx, dz);
      // 1) Finestra hit corpo a corpo
      if (h && a.d && !e.hit) {
        const rch = h[2] * e.T.scale * (e.T.reach || 1) + PL.T.r;
        const lungePad = (a.g || 0) * (e.ct < h[0] ? 0.85 : 0.25) + (c.leap ? 3.2 : 0) + (c.run ? 3.5 : 0);
        const effReach = rch + lungePad + 0.45;
        if (d < effReach && e.ct <= h[1] + 0.02) {
          const tHit = (h[0] - e.ct) / (e.as || 1);
          const inArc = d < e.T.r + 1.1 || abs(angDiff(e.yaw, Math.atan2(dx, dz))) < h[3] + 0.45;
          if ((inArc || e.ct < h[0]) && tHit <= 0.45 && (!best || tHit < best.tHit)) {
            best = { e, a, tHit, nb: !!a.nb, d, rch, kind: 'melee', key: `${e.id}:${e.an}:${e.atk.c}` };
          }
        }
      }
      // 2) Evento roar ravvicinato (nb: 1 entro 7m)
      if (a.ev) {
        for (let i = e.evi || 0; i < a.ev.length; i++) {
          const [evT, evName] = a.ev[i];
          if (evName == 'roar' && d < 7.6) {
            const tHit = (evT - e.ct) / (e.as || 1);
            if (tHit <= 0.35 && (!best || tHit < best.tHit)) {
              best = { e, a, tHit, nb: true, d, rch: 7.4, kind: 'roar', key: `${e.id}:${e.an}:roar` };
            }
          }
        }
      }
    }
    return best;
  }

  function pickTarget(foes) {
    // Priorita': nemico stordito (critico!) > lupo evocato vicino > Giurato attivo/piu' vicino
    let best = foes[0], bs = 1e9;
    for (const e of foes) {
      const d = hyp(e.x - PL.x, e.z - PL.z);
      let s = d;
      if (e.state == 'stun' && !e.critD) s -= 40;
      if (e.add && d < 8) s -= 6;
      if (e.lit) s -= 3;
      if (s < bs) { bs = s; best = e; }
    }
    return best;
  }

  function setupEncounter(id, opts = {}) {
    const preset = PRESET[id] || { lv: [4, 2, 4, 0], up: 2, wp: 'sword', seeds: 2 };
    const lvArr = Array.isArray(opts.lv) ? opts.lv : preset.lv;
    const lv = Array.isArray(lvArr) ? { vig: lvArr[0], tem: lvArr[1], frz: lvArr[2], arc: lvArr[3] } : lvArr;
    const wp = opts.wp || preset.wp;
    const up = opts.up ?? preset.up;
    const seeds = opts.seeds ?? preset.seeds;

    S = newS();
    S.ng = opts.ng || 0;
    S.lv = { ...lv };
    S.up = up;
    S.seeds = seeds;
    S.wps = [...new Set(['sword', wp])];
    S.wp = wp;
    S.f.gate = 1;
    GATE.on = false;
    S.hour = ET[id]?.night ? 22 : 12;

    // Equipaggia armature / rune / talismani se richiesti
    if (opts.armor) {
      for (const a of opts.armor) if (a && a != 'plain') S.f[gearFlag(a)] = 1;
      S.gear.armor = opts.armor.slice(0, 3);
    }
    if (opts.runes) {
      for (const r of opts.runes) if (r) S.f[gearFlag(r)] = 1;
      S.gear.runes = [opts.runes[0] || '', opts.runes[1] || ''];
    }
    if (opts.talismans) {
      for (const t of opts.talismans) S.f[t] = 1;
    }

    // Disattiva eventuali cutscene automatiche del boss durante il benchmark
    S.f['film_' + id] = S.ng + 1;
    G.mode = 'play';
    setSt(PL, 'move');
    toFire('start');
    if (ET[id]?.night) { S.hour = 22; respawnAll(); }

    const bInfo = BOSS[id];
    const arena = ARENAS[bInfo.a];
    EN = EN.filter(e => e.bid == id);
    const boss = EN.find(e => e.type == id) || EN[0];
    if (!boss) throw new Error('Boss non trovato: ' + id);

    const sp = safeSpawnPoint(arena, boss);
    T.go(sp.x, sp.z, Math.atan2(boss.x - sp.x, boss.z - sp.z), 0.16);
    PL.hp = mHP(); PL.st = mST(); PL.fp = mFP(); PL.fl = mFL();
    PL.inv = 0; PL.stD = 0; PL.combo = 0; PL.gT = undefined;
    IN.buf = null; IN.mx = IN.mz = IN.guard = IN.sprint = IN.heavyHeld = 0;
    G.hs = 0; G.slow = 1;
    return { arena, boss };
  }

  function fight(id, opts = {}) {
    const profileName = opts.profile || 'maestro';
    const P = { ...(PROFILES[profileName] || PROFILES.maestro), ...(opts.overrides || {}) };
    const maxSec = opts.maxSec || 240;
    const dt = 0.025;

    const origRandom = Math.random, origSnd = snd;
    const deterministic = opts.seed !== undefined;
    if (deterministic) Math.random = RNG(opts.seed);
    if (opts.mute !== false) snd = () => {};

    try {
      const { arena, boss } = setupEncounter(id, opts);
      const w = WPN[S.wp];
      const isRanged = !!w.bow;
      const meleeReach = (CL[w.L[0]]?.hit?.[2] || 2.1) + (w.rb || 0);
      const rollCost = rollPrice(bonuses());
      const lightCost = attackPrice(false);
      const heavyCost = attackPrice(true);

      let t = 0, hits = 0, parries = 0, rolls = 0, crits = 0, heals = 0, casts = 0;
      let lastHp = PL.hp, dmgDealt = 0, lastBossHp = boss.hp;
      let parryHold = 0, lastGuard = 0;
      let decidedThreat = null, decidedRoll = false, decidedParry = false;
      let prevState = PL.state;
      let cause = 'ok';

      while (t < maxSec && PL.state != 'dead') {
        const foes = EN.filter(e => e.state != 'dead' && (e.bid == id || e.add));
        if (!foes.length || boss.state == 'dead') break;

        t += dt;
        if (G.hs > 0) G.hs = max(0, G.hs - dt);
        const tgt = pickTarget(foes);
        G.lock = tgt;
        const dx = tgt.x - PL.x, dz = tgt.z - PL.z, d = hyp(dx, dz) || 0.01;
        G.cy = Math.atan2(dx, dz);

        IN.sprint = 0;
        IN.heavyHeld = 0;
        let wantGuard = 0;
        let moveX = 0, moveZ = 0;

        const hz = hazardRepulsion(arena);
        const prj = scanProjectiles();
        const ml = scanMeleeThreats(foes);

        // Gestione decisione una volta per singolo attacco (coerente per profili < 1.0)
        if (ml && ml.key !== decidedThreat) {
          decidedThreat = ml.key;
          const canReact = rnd() < P.react;
          decidedParry = canReact && !ml.nb && ml.kind == 'melee' && rnd() < P.parry;
          decidedRoll = canReact && !decidedParry;
        } else if (!ml) {
          decidedThreat = null; decidedParry = false; decidedRoll = false;
        }

        // 1. PRIORITA' ASSOLUTA: DIFESA (parata perfetta / schivata)
        let acted = false;
        const canCancelToRoll = PL.state == 'move' || (PL.state == 'atk' && PL.clip && PL.ct >= PL.clip.cancel);
        const canRollNow = canCancelToRoll && PL.st >= rollCost && PL.y <= hAt(PL.x, PL.z) + 0.08;

        // 1a. Parata perfetta su attacco corpo a corpo parabile (0 danni, +20 st, +55 postura boss!)
        if (ml && decidedParry && !ml.nb && PL.state == 'move' && !hz.imminentNb && prj.minT > 0.22) {
          const angToAttacker = Math.atan2(ml.e.x - PL.x, ml.e.z - PL.z);
          if (ml.tHit <= 0.11 && ml.tHit >= -0.05 && abs(angDiff(PL.yaw, angToAttacker)) < 1.25 && PL.st > 2) {
            if (!lastGuard || PL.gT < 0.11) {
              wantGuard = 1;
              parryHold = 2;
              acted = true;
            }
          } else if (ml.tHit > 0.11 && ml.tHit <= 0.26) {
            // Resta pronto in move senza alzare la guardia troppo presto (cosi' gT parte da 0!)
            wantGuard = 0;
            acted = true;
          }
        }

        // Se ha appena alzato la parata, mantienila per 2 tick sull'impatto poi rilascia subito
        if (!acted && parryHold > 0) {
          parryHold--;
          if (ml && ml.tHit <= 0.06 && ml.tHit >= -0.06 && !ml.nb) { wantGuard = 1; acted = true; }
        }

        // 1b. Schivata su colpo corpo a corpo (non parabile o profilo sceglie roll o in animazione)
        if (!acted && ml && (decidedRoll || ml.nb || PL.state == 'atk')) {
          const rollWin = ml.nb ? 0.22 : 0.18;
          if (ml.tHit <= rollWin && ml.tHit >= -0.04) {
            if (canRollNow) {
              const dir = pickRollDir(tgt, arena, foes, !isRanged);
              const inp = worldToInput(dir.x, dir.z);
              IN.mx = inp.mx; IN.mz = inp.mz;
              press('roll');
              acted = true;
            } else if (!ml.nb && PL.state == 'move' && rnd() < P.block && PL.st > 15) {
              wantGuard = 1;
              acted = true;
            }
          }
        }

        // 1c. Parata perfetta o schivata su proiettile in arrivo (usa tEdge esatto al bordo!)
        if (!acted && prj.threat && prj.minT <= (prj.rockSplash ? 0.22 : 0.16) && rnd() < P.react) {
          const angFromPrj = Math.atan2(prj.threat.x - prj.threat.vx - PL.x, prj.threat.z - prj.threat.vz - PL.z);
          const canParryPrj = !prj.rockSplash && !hz.imminentNb && PL.state == 'move' && PL.st > 2
            && abs(angDiff(PL.yaw, angFromPrj)) < 1.25 && prj.minT <= 0.13 && rnd() < P.parry;
          if (canParryPrj && (!lastGuard || PL.gT < 0.11)) {
            wantGuard = 1;
            parryHold = 2;
            acted = true;
          } else if (canRollNow) {
            const pLen = hyp(prj.threat.vx, prj.threat.vz) || 1;
            const px = -prj.threat.vz / pLen, pz = prj.threat.vx / pLen;
            const d1 = dangerAt(PL.x + px * 2.8, PL.z + pz * 2.8, arena, foes);
            const d2 = dangerAt(PL.x - px * 2.8, PL.z - pz * 2.8, arena, foes);
            const sgn = d1 <= d2 ? 1 : -1;
            const inp = worldToInput(px * sgn, pz * sgn);
            IN.mx = inp.mx; IN.mz = inp.mz;
            press('roll');
            acted = true;
          } else if (!prj.rockSplash && PL.state == 'move' && PL.st > 12) {
            wantGuard = 1;
            acted = true;
          }
        }

        // 1d. Gestione anelli espansivi (salto o roll INWARD attraverso l'onda!), pilastri e fili di brina
        if (!acted && hz.needRoll && rnd() < P.hazardSense) {
          const rt = hz.ringThreat;
          const onGround = PL.y <= hAt(PL.x, PL.z) + 0.08;
          if (rt && !hz.imminentNb && onGround && PL.state == 'move' && PL.st >= 8 && (rt.d < 1.8 || !canRollNow) && rt.tHit <= 0.18 && rt.tHit >= 0.03) {
            // Salto netto sopra l'anello: 0.55s di immunita' (air > 0.45), solo 8 vigore!
            press('jump');
            acted = true;
          } else if (canRollNow) {
            let dir;
            if (rt && !hz.imminentNb && rt.d >= 1.2) {
              // Schiva VERSO il centro dell'anello per attraversare il fronte d'onda in 0.08s!
              dir = { x: rt.h.x - PL.x, z: rt.h.z - PL.z };
            } else if (hyp(hz.rx, hz.rz) > 0.1) {
              dir = { x: hz.rx, z: hz.rz };
            } else {
              dir = pickRollDir(tgt, arena, foes, !isRanged);
            }
            const inp = worldToInput(dir.x, dir.z);
            IN.mx = inp.mx; IN.mz = inp.mz;
            press('roll');
            acted = true;
          } else if (rt && !hz.imminentNb && PL.state == 'move' && PL.st >= 8 && onGround) {
            press('jump');
            acted = true;
          }
        }

        // 2. CRITICO IMMEDIATO se il nemico e' stordito!
        const crit = critT();
        if (!acted && crit && !hz.imminentNb && (!ml || ml.tHit > 0.22) && prj.minT > 0.22) {
          if (PL.state == 'move') {
            press('use');
            acted = true;
          }
        }

        // 3. SICUREZZA: valutazione se siamo in finestra sicura per curarsi o punire
        const nextThreatT = min(ml ? ml.tHit : 99, prj.minT, hz.minT);
        const lightLock = (CL[w.L[0]]?.cancel || 0.42) / w.sp + 0.07;
        const heavyLock = (CL[w.H]?.cancel || 0.68) / w.sp + 0.08;
        const anyAttackingClose = foes.some(e => e.state == 'atk' && hyp(e.x - PL.x, e.z - PL.z) < 7 + e.T.r);
        const lowHpUrgent = PL.hp < mHP() * 0.36;
        const safeToHeal = !ml && !hz.imminentNb && nextThreatT > (lowHpUrgent ? 0.56 : 0.72)
          && hz.urgent < (lowHpUrgent ? 2 : 1.5) && (!anyAttackingClose || d > tgt.T.r + 4.8);

        // 3a. Cura intelligente
        if (!acted && PL.state == 'move' && PL.hp < mHP() * P.healPct && PL.fl > 0 && safeToHeal) {
          press('heal');
          acted = true;
        }

        // 4. ATTACCO / PUNIZIONE (solo se nessuna minaccia nota colpisce prima del cancel!)
        if (!acted && PL.state == 'move' && hz.urgent < 2 && nextThreatT > lightLock) {
          const stKeep = rollCost * P.stReserve;
          const bossRecovering = tgt.state == 'wait' || tgt.state == 'stag' || tgt.state == 'stun'
            || (tgt.state == 'chase' && tgt.cd > 0.35)
            || (tgt.state == 'atk' && tgt.clip?.hit && tgt.ct > tgt.clip.hit[1] + 0.05)
            || (tgt.state == 'atk' && !tgt.clip?.hit && d < tgt.T.r + meleeReach + 0.6);

          if (isRanged) {
            const ideal = w.hex ? 11.5 : 13.5;
            if (d >= 5 && d <= 22 && nextThreatT > lightLock && PL.st >= lightCost + stKeep) {
              const wantHeavy = (w.hex ? PL.fp >= 16 : true) && nextThreatT > heavyLock && PL.st >= heavyCost + stKeep && bossRecovering && rnd() < P.heavy;
              press(wantHeavy ? 'heavy' : 'light');
              acted = true;
            }
            if (d < ideal - 2.5) { moveX -= dx / d; moveZ -= dz / d; }
            else if (d > ideal + 3) { moveX += dx / d; moveZ += dz / d; }
            else { moveX += -dz / d * 0.6; moveZ += dx / d * 0.6; }
          } else {
            const strikeDist = tgt.T.r + meleeReach - 0.15;
            if (d > strikeDist + 2.5 && d < 14 && S.wp == 'kat' && PL.fp >= 8 && nextThreatT > heavyLock && PL.st >= heavyCost + stKeep && bossRecovering && rnd() < P.heavy) {
              press('heavy');
              acted = true;
            } else if (d > strikeDist + 4.5 && d < 18 && PL.fp >= castCost() && nextThreatT > 0.68 && !anyAttackingClose && rnd() < P.cast) {
              press('cast');
              acted = true;
            } else if (d <= strikeDist + 0.35 && (bossRecovering || tgt.cd > 0.25 || (d < tgt.T.r + 2.4 && !anyAttackingClose))) {
              const bigWindow = tgt.state == 'stun' || (tgt.state == 'wait' && tgt.cd > 0.55) || (tgt.state == 'atk' && !tgt.clip?.hit);
              const wantHeavy = bigWindow && nextThreatT > heavyLock && PL.st >= heavyCost + stKeep && rnd() < P.heavy;
              if (wantHeavy) { press('heavy'); acted = true; }
              else if (PL.st >= lightCost + stKeep && rnd() < P.aggro) { press('light'); acted = true; }
            }
          }
        } else if (!acted && PL.state == 'atk' && !isRanged && PL.clip && PL.ct >= PL.clip.cancel - 0.05) {
          const stKeep = rollCost * P.stReserve;
          if (nextThreatT > lightLock && hz.urgent < 1.5 && d <= tgt.T.r + meleeReach && PL.combo < 2 && PL.st >= lightCost + stKeep && (tgt.cd > 0.3 || tgt.state == 'wait' || tgt.state == 'stag') && rnd() < P.aggro * 0.75) {
            press('light');
          }
        }

        // 5. MOVIMENTO E POSIZIONAMENTO TATTICO
        if (!acted) {
          if (hz.urgent >= 1 && hyp(hz.rx, hz.rz) > 0.05) {
            moveX += hz.rx * 2.4; moveZ += hz.rz * 2.4;
            IN.sprint = hz.urgent >= 2 && PL.st > rollCost * 1.4 ? 1 : 0;
          } else if (tgt.state == 'stun' && !tgt.critD) {
            moveX += dx / d; moveZ += dz / d;
            IN.sprint = d > 3.5 && PL.st > rollCost ? 1 : 0;
          } else if (PL.hp < mHP() * P.healPct && PL.fl > 0 && !safeToHeal) {
            moveX -= dx / d; moveZ -= dz / d;
            moveX += hz.rx; moveZ += hz.rz;
            IN.sprint = d < 6.5 && PL.st > rollCost * 1.3 ? 1 : 0;
          } else if (!isRanged) {
            const wantDist = ml ? tgt.T.r + meleeReach + 1.1 : tgt.T.r + meleeReach - 0.55;
            if (d > wantDist + 0.4) {
              moveX += dx / d; moveZ += dz / d;
              // Sprint deciso per accorciare su boss mobili/teleport (Morwen, Serin) o durante raffiche
              IN.sprint = (d > 6.5 || prj.activeCount > 0) && PL.st > mST() * 0.35 ? 1 : 0;
            } else if (d < wantDist - 0.7) {
              moveX -= dx / d * 0.6; moveZ -= dz / d * 0.6;
            }
            const strafe = (Math.floor(t / 3.2) % 2 ? 1 : -1) * (prj.activeCount > 0 ? 0.85 : 0.45);
            moveX += -dz / d * strafe + hz.rx * 0.9;
            moveZ += dx / d * strafe + hz.rz * 0.9;
          } else {
            moveX += hz.rx * 1.2; moveZ += hz.rz * 1.2;
          }
          const inp = worldToInput(moveX, moveZ);
          IN.mx = inp.mx; IN.mz = inp.mz;
        }

        IN.guard = wantGuard;
        lastGuard = wantGuard;

        // Traccia telemetria sugli stati del frame
        const hsBefore = G.hs;
        const stBefore = PL.st;
        update(dt);

        if (PL.state == 'roll' && prevState != 'roll') rolls++;
        if (PL.state == 'crit' && prevState != 'crit') crits++;
        if (PL.state == 'heal' && prevState != 'heal') heals++;
        if (PL.state == 'cast' && prevState != 'cast') casts++;
        if (wantGuard && G.hs >= 0.119 && hsBefore < 0.11 && PL.st > stBefore) parries++;
        prevState = PL.state;

        if (PL.hp < lastHp - 5) hits++;
        lastHp = PL.hp;
        if (boss.hp < lastBossHp) dmgDealt += lastBossHp - boss.hp;
        lastBossHp = boss.hp;

        if (!isFinite(PL.x + PL.y + PL.hp + boss.x + boss.y)) { cause = 'NaN'; break; }
      }

      const win = boss.state == 'dead' && PL.state != 'dead';
      if (!win && cause == 'ok') cause = PL.state == 'dead' ? 'morte' : 'timeout';
      return {
        id, profile: profileName, wp: S.wp, win,
        time: +t.toFixed(1),
        bossHp: Math.round(max(0, boss.hp) / boss.mhp * 100),
        hpLeft: Math.round(max(0, PL.hp) / mHP() * 100),
        hits, parries, rolls, crits, heals, casts,
        fl: PL.fl,
        noHit: win && hits === 0,
        dps: t > 0 ? Math.round(dmgDealt / t) : 0,
        cause
      };
    } finally {
      Math.random = origRandom;
      snd = origSnd;
      IN.buf = null; IN.mx = IN.mz = IN.guard = IN.sprint = IN.heavyHeld = 0;
      LIFE++;
    }
  }

  return { PROFILES, PRESET, fight };
})();
