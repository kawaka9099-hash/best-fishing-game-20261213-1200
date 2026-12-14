// Game state and rules: casting, the bite, the fight, and what a catch pays.
// Rendering lives in art.js; this file only decides what happens, so the
// whole loop can be simulated headlessly in tests.
import { SPECIES, SPOTS, TIMES, DEPTHS, GEAR, QUESTS, speciesWeights } from "./species.js";

export const PHASE = {
  READY: "ready",      // aim and charge
  FLYING: "flying",    // bobber in the air
  WAITING: "waiting",  // bobber down, fish deciding
  BITE: "bite",        // the real bite: hook now
  FIGHT: "fight",      // reeling against tension and surges
  CAUGHT: "caught",    // catch card up
  LOST: "lost",        // brief message, then ready again
};

export function newGame(rng) {
  return {
    rng,
    phase: PHASE.READY,
    day: 1,
    spot: "pier",
    depth: "mid",
    timeIdx: 0,
    aim: 0.62,               // 0..1 across the lake
    charge: 0,
    charging: false,
    bobber: null,            // {x,y,vx,vy,landedX}
    waitT: 0, biteAt: 0, nibbleAt: 0, nibbles: 0,
    biteWindow: 0,
    fish: null,              // hooked fish instance
    fight: null,             // {dist, tension, stamina, surge, surgeT, slackT, strainT}
    lastCatch: null,
    message: "Aim, hold Space to charge, release to cast.",
    messageT: 0,
    coins: 40,
    score: 0,
    casts: 0,
    caught: 0,
    gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
    log: {},                 // speciesId -> {count, bestKg}
    today: { caught: 0, rare: 0, heavy: 0, earned: 0, species: {} },
    questsDone: {},
    panel: null,             // null | "shop" | "log" | "help"
    paused: false,
    events: [],              // sound / toast cues drained by main.js
  };
}

export const timeOf = (g) => TIMES[g.timeIdx].id;
export const spotOf = (g) => SPOTS.find((s) => s.id === g.spot);
const emit = (g, name, data) => g.events.push({ name, data });
function say(g, text, secs = 3.2) { g.message = text; g.messageT = secs; }

// Roll the fish that will eventually bite this cast.
export function rollFish(g, castQuality) {
  const weights = speciesWeights({
    spot: g.spot, depth: g.depth, time: timeOf(g),
    lureTier: g.gear.lure, lanternTier: g.gear.lantern,
  });
  // A cast that lands in the sweet ring (mid-lake) fishes a little better.
  if (castQuality > 0.8) for (const w of weights) if (w.sp.rarity >= 3) w.w *= 1.35;
  const { sp } = g.rng.weighted(weights);
  const t = Math.pow(g.rng.next(), 1.6); // most fish are modest, a few are whoppers
  const kg = sp.kg[0] + (sp.kg[1] - sp.kg[0]) * t;
  const lengthCm = Math.round(9 + Math.cbrt(kg) * 34 + g.rng.range(-2, 2));
  return { sp, kg, lengthCm, sizeT: t };
}

export function startCharge(g) {
  if (g.phase !== PHASE.READY || g.panel || g.paused) return false;
  g.charging = true; g.charge = 0;
  return true;
}

// Release: the bobber flies from the rod tip toward the aimed water.
export function releaseCast(g, rodTip, waterY, lakeRight) {
  if (!g.charging) return false;
  g.charging = false;
  const power = 0.25 + g.charge * 0.75;
  const reach = (0.35 + g.gear.rod * 0.07) * power;
  const targetX = rodTip.x + 120 + g.aim * (lakeRight - rodTip.x - 160) * (0.45 + reach * 0.62);
  const flight = 0.85 + power * 0.45;
  g.bobber = {
    x: rodTip.x, y: rodTip.y,
    vx: (targetX - rodTip.x) / flight,
    vy: (waterY - rodTip.y) / flight - 0.5 * 900 * flight,
    landedX: targetX,
  };
  g.phase = PHASE.FLYING;
  g.casts += 1;
  emit(g, "cast");
  return true;
}

function landBobber(g, waterY) {
  const b = g.bobber;
  b.y = waterY; b.vx = 0; b.vy = 0;
  g.phase = PHASE.WAITING;
  const sweet = 1 - Math.min(1, Math.abs(b.landedX - 880) / 420);
  g.pendingFish = rollFish(g, sweet);
  // Better lure + lantern at night: the wait shrinks. Rare fish take longer.
  let wait = g.rng.range(2.2, 5.2) + g.pendingFish.sp.rarity * 0.55;
  wait *= 1 - g.gear.lure * 0.1;
  if (timeOf(g) === "night") wait *= 1 - g.gear.lantern * 0.12;
  g.waitT = 0;
  g.biteAt = Math.max(1.4, wait);
  g.nibbles = g.rng.int(0, 3);
  g.nibbleAt = g.biteAt * g.rng.range(0.3, 0.7);
  emit(g, "splash");
  say(g, "Bobber down. Watch it — nibbles lie, the real bite dunks it.", 4);
}

// Pressing during WAITING/BITE: hook, or scare the fish off.
export function pressHook(g) {
  if (g.phase === PHASE.BITE) {
    g.fish = g.pendingFish;
    const fightPower = g.fish.sp.fight * (0.75 + g.fish.sizeT * 0.7);
    g.fight = {
      dist: 1,                       // 1 = far out, 0 = at the pier
      tension: 0.35,
      stamina: 0.55 + fightPower * 0.55,
      power: fightPower,
      surge: 0, surgeT: g.rng.range(1.2, 2.4), telegraph: 0,
      slackT: 0, strainT: 0, reelHeld: false,
    };
    g.phase = PHASE.FIGHT;
    emit(g, "hook");
    say(g, `Hooked! Something ${g.fish.kg > 3 ? "heavy" : "lively"} — hold to reel, ease off on surges.`, 4);
    return true;
  }
  if (g.phase === PHASE.WAITING) {
    g.phase = PHASE.LOST;
    g.lostT = 1.4;
    emit(g, "escape");
    say(g, "Too soon — that was only a nibble. The fish is gone.", 3);
    return true;
  }
  return false;
}

function loseFish(g, why) {
  g.phase = PHASE.LOST;
  g.lostT = 1.6;
  g.fish = null; g.fight = null; g.bobber = null;
  emit(g, why === "snap" ? "snap" : "escape");
  say(g, why === "snap"
    ? "The line snapped! Reel in bursts and let surges run."
    : why === "slack"
      ? "Slack line — it shook the hook free. Keep some tension on."
      : "It ran to the reeds and was gone.", 3.4);
}

function landFish(g) {
  const f = g.fish;
  const isNew = !g.log[f.sp.id];
  const prevBest = g.log[f.sp.id]?.bestKg || 0;
  const isRecord = f.kg > prevBest;
  const sizeBonus = Math.round(f.sp.coins * f.sizeT * 0.9);
  const coins = f.sp.coins + sizeBonus + (isNew ? 25 : 0);
  g.coins += coins;
  g.score += coins + f.sp.rarity * 20;
  g.caught += 1;
  g.log[f.sp.id] = { count: (g.log[f.sp.id]?.count || 0) + 1, bestKg: Math.max(prevBest, f.kg) };
  g.today.caught += 1;
  g.today.earned += coins;
  if (f.sp.rarity >= 3) g.today.rare += 1;
  if (f.kg > 4) g.today.heavy += 1;
  g.today.species[f.sp.id] = true;
  g.lastCatch = { ...f, coins, isNew, isRecord, number: g.caught };
  g.phase = PHASE.CAUGHT;
  g.fight = null;
  emit(g, "catch", { rare: f.sp.rarity >= 4 });
  checkQuests(g);
}

export function questProgress(g, quest) {
  const t = g.today;
  if (quest.metric === "variety") return Object.keys(t.species).length;
  return t[quest.metric] || 0;
}

function checkQuests(g) {
  for (const q of QUESTS) {
    if (g.questsDone[q.id]) continue;
    if (questProgress(g, q) >= q.goal) {
      g.questsDone[q.id] = true;
      g.coins += q.reward;
      g.score += q.reward;
      emit(g, "quest", { text: q.text, reward: q.reward });
      say(g, `Quest done: ${q.text} (+${q.reward} coins)`, 4.5);
    }
  }
}

export function dismissCatch(g) {
  if (g.phase !== PHASE.CAUGHT) return;
  g.phase = PHASE.READY;
  g.fish = null; g.bobber = null; g.lastCatch = null;
  advanceClock(g, 0.34); // a landed fish takes a slice of the day
  say(g, "Cast again — or press B for the tackle shop, L for the log.", 3.4);
}

// The day turns: dawn -> midday -> dusk -> night -> next dawn.
export function advanceClock(g, steps = 1) {
  g.clockFrac = (g.clockFrac || 0) + steps;
  const whole = Math.floor(g.clockFrac);
  g.clockFrac -= whole;
  g.timeIdx += whole;
  while (g.timeIdx >= TIMES.length) {
    g.timeIdx -= TIMES.length;
    g.day += 1;
    g.today = { caught: 0, rare: 0, heavy: 0, earned: 0, species: {} };
    g.questsDone = {};
    emit(g, "newday", { day: g.day });
    say(g, `Day ${g.day} on the pier. New quests, same lantern.`, 4);
  }
}

export function cycleSpot(g) {
  const i = SPOTS.findIndex((s) => s.id === g.spot);
  g.spot = SPOTS[(i + 1) % SPOTS.length].id;
  say(g, `${spotOf(g).name} — ${spotOf(g).blurb}`, 4);
  emit(g, "splash");
}

export function setDepth(g, id) {
  if (!DEPTHS.some((d) => d.id === id)) return;
  g.depth = id;
  say(g, `Fishing the ${DEPTHS.find((d) => d.id === id).label.toLowerCase()}.`, 2.2);
}

export function buyGear(g, gearId) {
  const track = GEAR.find((t) => t.id === gearId);
  const tier = g.gear[gearId];
  if (!track || tier >= track.tiers.length - 1) return { ok: false, why: "max" };
  const next = track.tiers[tier + 1];
  if (g.coins < next.price) { emit(g, "denied"); return { ok: false, why: "coins" }; }
  g.coins -= next.price;
  g.gear[gearId] = tier + 1;
  emit(g, "buy");
  say(g, `${next.name} fitted. ${track.blurb}`, 3.6);
  return { ok: true, name: next.name };
}

// One simulation step. input: {reelHeld}. geom: {waterY}.
export function step(g, dt, input, geom) {
  if (g.paused || g.panel) return;
  if (g.messageT > 0) g.messageT -= dt;

  if (g.charging) g.charge = Math.min(1, g.charge + dt * 0.85);

  if (g.phase === PHASE.FLYING && g.bobber) {
    const b = g.bobber;
    b.vy += 900 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.y >= geom.waterY && b.vy > 0) landBobber(g, geom.waterY);
  } else if (g.phase === PHASE.WAITING) {
    g.waitT += dt;
    if (g.nibbles > 0 && g.waitT >= g.nibbleAt) {
      g.nibbles -= 1;
      g.nibbleAt = g.waitT + g.rng.range(0.7, 1.6);
      emit(g, "nibble");
      g.nibbleDip = 1;
    }
    if (g.waitT >= g.biteAt) {
      g.phase = PHASE.BITE;
      g.biteWindow = 0.95 + g.gear.rod * 0.16; // better rods forgive slower hands
      emit(g, "bite");
    }
  } else if (g.phase === PHASE.BITE) {
    g.biteWindow -= dt;
    if (g.biteWindow <= 0) loseFish(g, "missed");
  } else if (g.phase === PHASE.FIGHT && g.fight) {
    stepFight(g, dt, input);
  } else if (g.phase === PHASE.LOST) {
    g.lostT -= dt;
    if (g.lostT <= 0) { g.phase = PHASE.READY; g.bobber = null; }
  }
  if (g.nibbleDip > 0) g.nibbleDip = Math.max(0, g.nibbleDip - dt * 3);
}

function stepFight(g, dt, input) {
  const f = g.fight;
  f.reelHeld = !!input.reelHeld;

  // Surges: telegraphed, then the fish runs. Reeling through one spikes tension.
  f.surgeT -= dt;
  if (f.surgeT <= 0 && f.surge <= 0 && f.telegraph <= 0) {
    f.telegraph = 0.55;
    emit(g, "telegraph");
  } else if (f.telegraph > 0) {
    f.telegraph -= dt;
    if (f.telegraph <= 0) { f.surge = g.rng.range(0.7, 1.25); emit(g, "surge"); }
  } else if (f.surge > 0) {
    f.surge -= dt;
    if (f.surge <= 0) f.surgeT = g.rng.range(1.4, 2.8) / (0.6 + f.power * 0.4);
  }
  const surging = f.surge > 0;

  const lineBonus = g.gear.line * 0.09;
  if (f.reelHeld) {
    f.tension += dt * (surging ? 1.0 : 0.42) * (0.7 + f.power * 0.35);
    f.dist -= dt * (0.27 + g.gear.rod * 0.03) * (surging ? 0.25 : 1) * (1.15 - f.stamina * 0.35);
    f.stamina = Math.max(0, f.stamina - dt * 0.085);
    if (g.rng.chance(dt * 9)) emit(g, "reelClick");
  } else {
    f.tension -= dt * (surging ? 0.55 : 0.8);
    f.dist += dt * (surging ? 0.14 * f.power : 0.012);
    f.stamina = Math.min(1.4, f.stamina + dt * 0.02);
  }
  f.tension = Math.max(0, Math.min(1.25, f.tension));
  f.dist = Math.max(0, Math.min(1.12, f.dist));

  if (f.tension > 1 + lineBonus) {
    f.strainT += dt;
    if (f.strainT > 0.45 + g.gear.line * 0.12) return loseFish(g, "snap");
  } else f.strainT = Math.max(0, f.strainT - dt * 2);

  if (f.tension < 0.06 && !f.reelHeld) {
    f.slackT += dt;
    if (f.slackT > 2.6) return loseFish(g, "slack");
  } else f.slackT = Math.max(0, f.slackT - dt * 2);

  if (f.dist >= 1.12) return loseFish(g, "ran");
  if (f.dist <= 0.02) return landFish(g);
}

export { SPECIES, SPOTS, TIMES, DEPTHS, GEAR, QUESTS };
