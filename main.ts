// WINCHLIGHT — hold the hover, lift the climber.
// best-flight-game-20261220-1200 entry (Node 22, stdlib). 14 rescues,
// 28 peaks, 24 refits, 30 feats, 4 helicopters, 3 storms — night rescue
// flying in the Vesper Range. You do not land on the mountain: you hold
// a hover while the winch cable swings below you, searchlight pinning a
// climber in a glowing target ring on a snow knife-ridge. Cable pendulum,
// gust fronts, rotor icing, fuel vs altitude, per-system damage and a
// graded hoist (FEATHER/CLEAN/FIRM/ROUGH/ABORT) are the game.
// The game is game/ — static files, no network: data.js the counted
// world, engine.js pure hover/hoist rules, art.js painted storm ridges
// and searchlight, heli.js the big rescue helicopter and dangling
// rescuer, render.js chase/cockpit/pad scenes and HUD, chart.js the
// painted Vesper Range chart, audio.js synthesized rotor/wind/radio,
// main.js modes and input.
// Screenshots: cover chase view, heli banking in a hover, searchlight
// cone through blowing snow to tent + climber in the target ring, cable
// and rescuer swinging between, ALT/SPD/HDG/HOVER/WIND/CABLE HUD and
// the counted world along the bottom; lit 7-gauge cockpit with the
// peak through the windshield; the painted range chart with 28 peaks
// and 14 rescue routes; dawn arrival at St. Anselm hospital pad with
// the graded-hoist panel and stretcher team unloading.
// This program copies game/ + screenshots/ to /output and writes the
// dossier with the vendored make.fun library. Locally:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true }); // never remove /output itself (grader mount)
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  if (!readFileSync(join(out, 'dossier.json')).equals(Buffer.from(dossier))) {
    console.error('main.ts: dossier read-back mismatch');
    process.exit(1);
  }
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) {
    console.error(`main.ts: expected 3-4 screenshots, found ${shots.length}`);
    process.exit(1);
  }
  for (const shot of shots) {
    const bytes = statSync(join(out, 'screenshots', shot)).size;
    if (bytes > caps.screenshots.max_bytes) {
      console.error(`main.ts: screenshot ${shot} is ${bytes} bytes, over the 256 KiB cap`);
      process.exit(1);
    }
  }
  console.log(`main.ts: dossier ${Buffer.byteLength(dossier)} bytes, ${shots.length} screenshots (${shots.join(', ')})`);
} catch (err) {
  if (err instanceof DossierError) console.error(`main.ts: ${err.message}`);
  else throw err;
  process.exit(1);
}
