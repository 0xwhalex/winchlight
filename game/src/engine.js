// WINCHLIGHT engine — pure flight/hoist rules, no DOM, testable in Node.
// You do not land on the mountain. You hold a hover while the winch cable swings
// below you: pendulum physics, gust fronts, rotor icing, fuel vs altitude,
// per-system damage, and a graded hoist (FEATHER/CLEAN/FIRM/ROUGH/ABORT).
import { PEAKS, RESCUES, STORMS, HELIS, REFITS } from './data.js';

export const PAD_X = 0;              // hospital pad at basecamp, metres along range
export const PAD_ALT = 1890;         // basecamp altitude
export const HOVER_ALT = 46;         // metres above the climber for a clean hoist
export const CABLE_MAX = 60;
export const GRADES = ['FEATHER', 'CLEAN', 'FIRM', 'ROUGH', 'ABORT'];

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function newCareer() {
  return { scrip: 120, refits: [], feats: [], done: [], bestGrade: {}, heli: 1 };
}

export function refitBonus(career, slot) {
  return career.refits.filter((id) => REFITS[id].slot === slot).length;
}

export function startRescue(rescueId, heliId = 1, career = newCareer(), seed = 7) {
  const rescue = RESCUES[rescueId];
  const peak = PEAKS[rescue.peak];
  const heli = HELIS[heliId];
  return {
    rescue, peak, heli, career, rng: makeRng(seed * 1000 + rescueId),
    t: 0, phase: 'outbound', // outbound -> hover -> lower -> attach -> lift -> inbound -> delivered/failed
    x: PAD_X, alt: PAD_ALT + 30, vx: 0, vy: 0, heading: 90, bank: 0, pitch: 0,
    collective: 0.55, yawRate: 0,
    cable: 0, cableVel: 0, swing: 0, swingVel: 0, attached: false, loadKg: 0,
    fuel: heli.fuel + refitBonus(career, 'engine') * 30,
    icing: 0, damage: { rotor: 0, engine: 0, hoist: 0, tail: 0 },
    wind: STORMS[rescue.storm].wind, gustPhase: 0, gustNow: 0,
    hoverDrift: 0, hoverTime: 0, patience: rescue.patience,
    grade: null, score: 0, events: [], over: false, won: false,
  };
}

// Gust front: a travelling sine stack, deterministic in (t, x) so tests can pin it.
export function gustAt(storm, t, x) {
  const front = Math.sin(t * 0.23 + x * 0.00035) + 0.6 * Math.sin(t * 0.71 + x * 0.0011);
  return storm.wind + storm.gust * front * 0.62;
}

// Cable pendulum: swing angle driven by heli acceleration + wind on the load.
export function stepPendulum(s, dt, heliAccel, windPush) {
  const L = Math.max(6, s.cable);
  const damp = 0.12 + refitBonus(s.career, 'hoist') * 0.05;
  const acc = -(9.81 / L) * Math.sin(s.swing) - (heliAccel / L) * Math.cos(s.swing)
    + windPush * 0.004 - damp * s.swingVel;
  s.swingVel += acc * dt;
  s.swing += s.swingVel * dt;
  return s.swing;
}

export function cableTip(s) {
  return {
    x: s.x + Math.sin(s.swing) * s.cable,
    alt: s.alt - Math.cos(s.swing) * s.cable,
  };
}

export function hoverQuality(s) {
  const dx = Math.abs(s.x - s.peak.x);
  const dAlt = Math.abs((s.alt - s.peak.alt) - HOVER_ALT);
  const drift = Math.hypot(s.vx, s.vy);
  return Math.max(0, 1 - dx / 90 - dAlt / 70 - drift / 14);
}

// Grade the hoist on cable swing + hover drift + sink at the moment of lift-off.
export function gradeHoist(swingDeg, drift, sink) {
  const bad = Math.abs(swingDeg) * 1.6 + drift * 2.2 + Math.max(0, sink) * 6;
  if (bad < 4) return 'FEATHER';
  if (bad < 10) return 'CLEAN';
  if (bad < 18) return 'FIRM';
  if (bad < 30) return 'ROUGH';
  return 'ABORT';
}
export const GRADE_SCORE = { FEATHER: 1000, CLEAN: 800, FIRM: 550, ROUGH: 300, ABORT: 0 };

// One physics step. input: {collective:-1..1, cyclic:-1..1, yaw:-1..1, hoist:-1..1, assist:bool}
export function step(s, input, dt) {
  if (s.over) return s;
  const storm = STORMS[s.rescue.storm];
  const heli = s.heli;
  s.t += dt;
  s.patience -= dt * (s.phase === 'outbound' ? 0.35 : 1);
  s.gustNow = gustAt(storm, s.t, s.x);
  s.wind = s.gustNow;

  // Rotor icing builds in storm air, sheds when you descend into warmer air / work the collective.
  const iceRate = storm.icing * 0.009 / heli.iceTol * (s.alt > 2600 ? 1.35 : 0.8);
  const shed = 0.011 * s.icing + (s.alt < 2450 ? 0.02 : 0) + refitBonus(s.career, 'rotor') * 0.004;
  s.icing = Math.max(0, Math.min(1, s.icing + (iceRate - shed) * dt));
  const liftLoss = 1 - s.icing * 0.34 - s.damage.rotor * 0.25 - s.damage.engine * 0.2;

  // Collective / cyclic / yaw flight model.
  s.collective = Math.max(0, Math.min(1, s.collective + (input.collective || 0) * dt * 0.9));
  const loadFactor = 1 + s.loadKg / 900;
  const hoverCollective = 0.55 * loadFactor / (heli.power * liftLoss);
  const vyTarget = (s.collective - hoverCollective) * 34;
  const prevVx = s.vx;
  s.vy += (vyTarget - s.vy) * Math.min(1, dt * 1.6);
  const cyclic = (input.cyclic || 0) * heli.agility * (1 - s.damage.tail * 0.4);
  s.bank += ((cyclic * 26) - s.bank) * Math.min(1, dt * 3);
  const accel = cyclic * 13 - s.vx * 0.045 + (s.gustNow - storm.wind) * 0.055;
  s.vx += accel * dt;
  s.vx = Math.max(-66, Math.min(66, s.vx));
  s.yawRate = (input.yaw || 0) * 38 * (1 - s.damage.tail * 0.55);
  s.heading = ((s.heading + s.yawRate * dt) % 360 + 360) % 360;
  s.pitch = Math.max(-18, Math.min(14, -s.vx * 0.32 + s.vy * 0.4));
  s.x += s.vx * dt;
  s.alt += s.vy * dt;

  // Fuel burn rises with altitude, load and icing drag.
  const burn = (0.19 + Math.max(0, s.alt - 2000) * 0.00011 + s.loadKg * 0.0011
    + s.icing * 0.16) * (1 - refitBonus(s.career, 'engine') * 0.03);
  s.fuel = Math.max(0, s.fuel - burn * dt);

  // Winch: lower/raise cable, pendulum swings under heli acceleration + wind.
  const hoistRate = 7.5 * heli.hoist * (1 - s.damage.hoist * 0.5);
  s.cableVel = (input.hoist || 0) * hoistRate;
  s.cable = Math.max(0, Math.min(CABLE_MAX, s.cable + s.cableVel * dt));
  stepPendulum(s, dt, (s.vx - prevVx) / Math.max(dt, 1e-6), s.gustNow - 6);

  // Damage: hard sink near terrain, cable snatch at big swing, icing overload.
  const groundAlt = terrainAlt(s.x);
  if (s.alt < groundAlt + 4) {
    if (s.vy < -6) { s.damage.rotor = Math.min(1, s.damage.rotor + 0.3); s.damage.tail = Math.min(1, s.damage.tail + 0.2); s.events.push('hard-contact'); }
    s.alt = groundAlt + 4; s.vy = Math.max(0, s.vy);
  }
  if (Math.abs(s.swing) > 0.62 && s.attached) s.damage.hoist = Math.min(1, s.damage.hoist + dt * 0.05);
  if (s.icing > 0.97) s.damage.engine = Math.min(1, s.damage.engine + dt * 0.008);

  updatePhase(s, dt);
  if (s.fuel <= 0 && s.phase !== 'delivered') fail(s, 'fuel');
  if (s.patience <= 0 && !s.attached) fail(s, 'patience');
  if (s.damage.rotor >= 1 || s.damage.engine >= 1) fail(s, 'damage');
  return s;
}

export function terrainAlt(x) {
  let alt = PAD_ALT - 60 + Math.sin(x * 0.0004) * 120;
  for (const p of PEAKS) {
    const d = Math.abs(x - p.x);
    if (d < 950) alt = Math.max(alt, PAD_ALT + (p.alt - PAD_ALT) * Math.pow(1 - d / 950, 1.6));
  }
  return alt;
}

function fail(s, why) { if (!s.over) { s.over = true; s.won = false; s.events.push('failed:' + why); } }

function updatePhase(s, dt) {
  const tip = cableTip(s);
  if (s.phase === 'outbound' && Math.abs(s.x - s.peak.x) < 120 && s.alt > s.peak.alt + 18) {
    s.phase = 'hover'; s.events.push('on-station');
  }
  if (s.phase === 'hover' || s.phase === 'lower') {
    s.hoverDrift = Math.hypot(s.vx, s.vy);
    if (hoverQuality(s) > 0.45) s.hoverTime += dt;
    if (s.cable > 4) s.phase = 'lower';
    // Attach: cable tip reaches the climber inside the ring, swing survivable.
    if (!s.attached && s.cable > 20 && Math.abs(tip.x - s.peak.x) < 22
        && Math.abs(tip.alt - s.peak.alt) < 9 && Math.abs(s.swing) < 0.5) {
      s.attached = true; s.loadKg = s.rescue.load; s.phase = 'lift';
      s.grade = gradeHoist(s.swing * 57.3, s.hoverDrift, -s.vy);
      s.events.push('attached:' + s.grade);
      if (s.grade === 'ABORT') { s.attached = false; s.loadKg = 0; s.phase = 'hover'; s.damage.hoist = Math.min(1, s.damage.hoist + 0.15); }
    }
  }
  if (s.phase === 'lift' && s.cable < 7) { s.phase = 'inbound'; s.events.push('load-aboard'); }
  if (s.phase === 'inbound' && Math.abs(s.x - PAD_X) < 70 && s.alt < PAD_ALT + 90) {
    s.phase = 'delivered'; s.over = true; s.won = true;
    s.score = GRADE_SCORE[s.grade || 'FIRM'] + Math.round(s.fuel) + Math.round(Math.max(0, s.patience));
    s.events.push('delivered');
  }
}

// Hover-hold autopilot / test pilot: PD on position+altitude, feeds the same
// input channels a player uses. Proves every rescue is completable; in game it
// is the purchasable hover-hold assist (hold H).
export function autopilotInput(s) {
  const atPeak = s.phase === 'outbound' || s.phase === 'hover' || s.phase === 'lower' || s.phase === 'lift';
  const tx = atPeak ? s.peak.x : PAD_X;
  const dx = tx - s.x;
  let tAlt = atPeak ? s.peak.alt + HOVER_ALT : PAD_ALT + 55;
  if (Math.abs(dx) > 650) tAlt = Math.max(tAlt, 3580); // cruise above the whole range, descend on station
  let wantVx = Math.max(-60, Math.min(60, dx * 0.09));
  const aheadAlt = terrainAlt(s.x + Math.sign(dx || 1) * 500);
  const climbNeed = aheadAlt + 70 - s.alt;
  if (climbNeed > 30 && Math.abs(dx) > 200 && Math.abs(dx) < 900) wantVx *= Math.max(0.25, 1 - climbNeed / 300);
  const cyclic = Math.max(-1, Math.min(1, (wantVx - s.vx) * 0.14));
  if (!atPeak && !(s.phase === 'inbound' && Math.abs(dx) < 130)) tAlt = Math.max(tAlt, terrainAlt(s.x) + 72);
  const wantVy = Math.max(-14, Math.min(14, (tAlt - s.alt) * 0.24));
  const collective = Math.max(-1, Math.min(1, (wantVy - s.vy) * 0.22));
  let hoist = 0;
  const settled = Math.abs(dx) < 26 && Math.abs(s.vx) < 4.5 && Math.abs(s.alt - tAlt) < 16;
  if ((s.phase === 'hover' || s.phase === 'lower') && settled && !s.attached) hoist = 1;
  if (s.phase === 'lift') hoist = -1;
  if (s.phase === 'inbound' && s.cable > 1) hoist = -1;
  return { collective, cyclic, yaw: 0, hoist };
}

export function flyRescue(rescueId, heliId = 1, career = newCareer(), seed = 7, maxSeconds = 900) {
  const s = startRescue(rescueId, heliId, career, seed);
  const dt = 1 / 30;
  for (let i = 0; i < maxSeconds / dt && !s.over; i++) step(s, autopilotInput(s), dt);
  return s;
}

export function lamps(s) {
  return {
    ROTOR: s.damage.rotor > 0.05, ENGINE: s.damage.engine > 0.05,
    HOIST: s.damage.hoist > 0.05, TAIL: s.damage.tail > 0.05,
    ICE: s.icing > 0.35, FUEL: s.fuel < 90, CABLE: Math.abs(s.swing) > 0.3,
  };
}
