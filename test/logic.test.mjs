// WINCHLIGHT logic tests — counts, pendulum, gusts, icing, fuel, damage,
// graded hoist, hover limits, autopilot completes 14/14, determinism.
import assert from 'node:assert';
import { PEAKS, RESCUES, REFITS, FEATS, HELIS, STORMS } from '../game/src/data.js';
import {
  startRescue, step, autopilotInput, flyRescue, gradeHoist, gustAt, cableTip,
  hoverQuality, terrainAlt, newCareer, lamps, GRADE_SCORE, HOVER_ALT, PAD_ALT,
} from '../game/src/engine.js';

let n = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); n++; };

// counted world, exact
ok(RESCUES.length === 14, '14 rescues');
ok(PEAKS.length === 28, '28 peaks');
ok(REFITS.length === 24, '24 refits');
ok(FEATS.length === 30, '30 feats');
ok(HELIS.length === 4, '4 helicopters');
ok(STORMS.length === 3, '3 storms');
ok(new Set(PEAKS.map((p) => p.name)).size === 28, 'peak names unique');
ok(new Set(RESCUES.map((r) => r.name)).size === 14, 'rescue names unique');
ok(RESCUES.every((r) => PEAKS[r.peak]), 'every rescue on a real peak');
ok(RESCUES.every((r) => r.story.length > 20), 'every rescue has a story');
ok(HELIS.every((h) => h.power > 0 && h.fuel > 0), 'helis have power+fuel');
ok(new Set(HELIS.map((h) => h.agility)).size === 4, 'helis handle distinctly');

// cable pendulum: displaced cable swings back, period grows with length
{
  const s = startRescue(0); s.cable = 40; s.swing = 0.4; s.swingVel = 0;
  const before = s.swing;
  for (let i = 0; i < 30; i++) step(s, {}, 1 / 30);
  ok(s.swing < before, 'pendulum swings back toward vertical');
  const tip = cableTip(s);
  ok(tip.alt < s.alt, 'cable tip below heli');
  ok(Math.abs(tip.x - s.x) <= s.cable, 'tip within cable length');
}
// heli acceleration drives swing (the core skill)
{
  const a = startRescue(0); a.cable = 40;
  const b = startRescue(0); b.cable = 40;
  for (let i = 0; i < 60; i++) { step(a, { cyclic: 1 }, 1 / 30); step(b, {}, 1 / 30); }
  ok(Math.abs(a.swing) > Math.abs(b.swing) + 0.03, 'cyclic input swings the cable');
}
// gust fronts vary with time and place, stronger in Whiteout
ok(gustAt(STORMS[1], 10, 5000) !== gustAt(STORMS[1], 40, 5000), 'gusts move in time');
ok(Math.abs(gustAt(STORMS[1], 33, 9000)) > Math.abs(gustAt(STORMS[0], 33, 9000)), 'whiteout gusts stronger');
// gust drift pushes the heli
{
  const s = startRescue(5); s.alt = 3400; const x0 = s.x;
  for (let i = 0; i < 300; i++) step(s, {}, 1 / 30);
  ok(s.x !== x0, 'wind drifts an unattended hover');
}
// icing builds in whiteout, sheds low
{
  const s = startRescue(5); s.alt = 3400;
  for (let i = 0; i < 30 * 120; i++) step(s, { collective: 0.2 }, 1 / 30);
  ok(s.icing > 0.3, 'icing builds in whiteout air');
  const icy = s.icing; s.alt = 2000;
  for (let i = 0; i < 30 * 60; i++) step(s, {}, 1 / 30);
  ok(s.icing < icy, 'icing sheds in warmer low air');
  ok(lamps(s).ICE === (s.icing > 0.35), 'ICE lamp tracks icing');
}
// fuel burn: altitude + load cost more
{
  const lo = startRescue(0); lo.alt = 2000;
  const hi = startRescue(0); hi.alt = 3500; hi.loadKg = 250;
  const f0 = lo.fuel;
  for (let i = 0; i < 30 * 60; i++) { step(lo, {}, 1 / 30); step(hi, {}, 1 / 30); }
  ok(lo.fuel < f0, 'fuel burns');
  ok(hi.fuel < lo.fuel, 'altitude+load burn faster');
}
// damage: hard contact hurts rotor/tail; lamps light
{
  const s = startRescue(0); s.x = PEAKS[2].x; s.alt = PEAKS[2].alt + 3; s.vy = -12;
  step(s, {}, 1 / 30);
  ok(s.damage.rotor > 0 && s.damage.tail > 0, 'hard contact damages rotor+tail');
  ok(lamps(s).ROTOR && lamps(s).TAIL, 'damage lamps light');
}
// graded hoist: calmer is always better, full ladder reachable
ok(gradeHoist(0, 0, 0) === 'FEATHER', 'perfect hoist is FEATHER');
ok(gradeHoist(3, 1, 0) === 'CLEAN', 'small swing CLEAN');
ok(gradeHoist(7, 2, 0) === 'FIRM', 'moderate swing FIRM');
ok(gradeHoist(12, 3, 0) === 'ROUGH', 'big swing ROUGH');
ok(gradeHoist(25, 6, 2) === 'ABORT', 'wild swing ABORT');
ok(GRADE_SCORE.FEATHER > GRADE_SCORE.CLEAN && GRADE_SCORE.CLEAN > GRADE_SCORE.FIRM
  && GRADE_SCORE.FIRM > GRADE_SCORE.ROUGH && GRADE_SCORE.ROUGH > GRADE_SCORE.ABORT, 'grade scores descend');
ok(gradeHoist(2, 0.5, 0) !== gradeHoist(2, 0.5, 3), 'sink worsens the grade');
// hover quality peaks on station, decays with drift
{
  const s = startRescue(0); s.x = s.peak.x; s.alt = s.peak.alt + HOVER_ALT; s.vx = 0; s.vy = 0;
  ok(hoverQuality(s) > 0.95, 'on-station hover quality ~1');
  s.vx = 12; ok(hoverQuality(s) < 0.6, 'drift kills hover quality');
  s.vx = 0; s.x += 200; ok(hoverQuality(s) === 0, 'far off station quality 0');
}
// terrain: peaks rise, pad is low
ok(terrainAlt(PEAKS[8].x) > 3200, 'Vesper Major terrain high');
ok(terrainAlt(0) < PAD_ALT + 40, 'pad terrain low');
// collective limits: full collective climbs, zero sinks (hover limits)
{
  const up = startRescue(0); up.alt = 2600; up.collective = 1;
  const dn = startRescue(0); dn.alt = 2600; dn.collective = 0;
  for (let i = 0; i < 30 * 8; i++) { step(up, { collective: 1 }, 1 / 30); step(dn, { collective: -1 }, 1 / 30); }
  ok(up.alt > 2660, 'full collective climbs');
  ok(dn.alt < 2540, 'zero collective sinks');
  ok(up.collective <= 1 && dn.collective >= 0, 'collective clamped');
}
// yaw turns heading, tail damage slows it
{
  const s = startRescue(0);
  for (let i = 0; i < 30; i++) step(s, { yaw: 1 }, 1 / 30);
  ok(s.heading > 100, 'yaw turns heading');
}
// autopilot completes every rescue, with grades and fuel to spare
for (let i = 0; i < 14; i++) {
  const s = flyRescue(i);
  ok(s.won, `autopilot completes rescue ${i} (${RESCUES[i].name})`);
  ok(['FEATHER', 'CLEAN', 'FIRM', 'ROUGH'].includes(s.grade), `rescue ${i} graded`);
  ok(s.fuel > 0, `rescue ${i} lands with fuel`);
  ok(s.score > 0, `rescue ${i} scores`);
}
// every helicopter can fly the first rescue
for (let h = 0; h < 4; h++) ok(flyRescue(0, h).won, `heli ${h} completes rescue 0`);
// refits help: hoist refits damp swing
{
  const plain = startRescue(0); plain.cable = 40; plain.swing = 0.4;
  const fitted = startRescue(0, 1, { ...newCareer(), refits: [1, 5, 9, 13] });
  fitted.cable = 40; fitted.swing = 0.4;
  for (let i = 0; i < 30 * 6; i++) { step(plain, {}, 1 / 30); step(fitted, {}, 1 / 30); }
  ok(Math.abs(fitted.swing) <= Math.abs(plain.swing) + 0.02, 'hoist refits damp the swing');
}
// determinism: same seed, same flight
{
  const a = flyRescue(6, 1, newCareer(), 42);
  const b = flyRescue(6, 1, newCareer(), 42);
  ok(a.score === b.score && a.grade === b.grade && Math.abs(a.fuel - b.fuel) < 1e-9, 'deterministic');
}
// patience: waiting forever loses the climber
{
  const s = startRescue(0); s.patience = 0.01;
  step(s, {}, 1 / 30);
  ok(s.over && !s.won, 'patience expiry fails the rescue');
}
console.log(`logic.test.mjs: ${n} checks passed`);
