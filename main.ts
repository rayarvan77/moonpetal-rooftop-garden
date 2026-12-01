// Moonpetal Rooftop — the program that hands the game in (Node 22, standard
// library only). It copies game/ and screenshots/ from beside this file to
// /output and writes /output/dossier.json with buildDossier from the
// vendored make.fun library, exactly as the kit's starter does. Outside the
// grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// The program runs twice and both runs must write the same bytes, so it
// writes nothing with a timestamp and never reads the clock.

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps the scorer itself enforces (from the kit's gate): 160 KiB of
// dossier text, at most 4 screenshots of 256 KiB each, at most 993 files and
// 48 MiB under game/, every game/ path at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  for (const line of listRefusals(out)) console.error(`  ${line}`);
  process.exitCode = 1;
}

// A plain-English list of everything buildDossier would refuse about the
// output tree, so a local run names every problem at once instead of
// stopping at the first.
function listRefusals(dir: string): string[] {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let bytes = 0;
  const walk = (path: string, rel: string) => {
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      entries += 1;
      const child = join(path, entry.name);
      if (entry.isDirectory()) walk(child, childRel);
      else if (entry.isFile()) {
        bytes += lstatSync(child).size;
        if (Buffer.byteLength(childRel) > 1000) found.push(`game/${childRel}: path over 1000 bytes`);
      } else found.push(`game/${childRel}: not a plain file`);
    }
  };
  if (!existsSync(gameDir)) found.push('game/ is missing');
  else walk(gameDir, '');
  if (entries > 993) found.push(`game/ has ${entries} entries (max 993)`);
  if (bytes > 50331648) found.push(`game/ files total ${bytes} bytes (max 50331648)`);
  if (!existsSync(join(gameDir, 'index.html'))) found.push('game/index.html is missing');
  const shotsDir = join(dir, 'screenshots');
  if (!existsSync(shotsDir)) found.push('screenshots/ is missing');
  else {
    const shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
    if (shots.length === 0) found.push('screenshots/ holds no image');
    if (shots.length > 4) found.push(`screenshots/ has ${shots.length} files (max 4)`);
    for (const name of shots) {
      const path = join(shotsDir, name);
      if (lstatSync(path).size > 262144) found.push(`screenshots/${name} is over 256 KiB`);
      const head = readFileSync(path).subarray(0, 8);
      const png = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
      const jpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff;
      if (!png && !jpg) found.push(`screenshots/${name} is neither PNG nor JPEG`);
    }
  }
  return found;
}
