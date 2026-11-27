// Gobble Dash — The Great Turkey Escape (turkey-run-game-01).
// Entry program (Node 22, standard library only): the game is this directory's game/
// folder, plain static files a desktop browser loads offline (game/index.html and its
// ES modules, no library and no network request), and the program hands it in. It copies
// game/ and screenshots/ from beside this file to /output and writes /output/dossier.json,
// the summary the judge reads, with the vendored make.fun library. Deterministic: two
// runs write byte-identical output. Never deletes /output itself (the grader's sandbox
// owns that directory); only clears its contents. Never chmods /output itself either.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { chmodSync, cpSync, existsSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Clear only the contents of the output directory, never the directory itself:
// in the grader's sandbox /output belongs to another user.
mkdirSync(out, { recursive: true });
for (const entry of readdirSync(out)) {
  rmSync(join(out, entry), { recursive: true, force: true });
}

cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// make.fun collects /output as another user than the one this program runs as,
// so every output must be readable by everyone before the program exits.
function makeReadable(dir) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    try {
      if (lstatSync(p).isDirectory()) {
        chmodSync(p, 0o755);
        makeReadable(p);
      } else {
        chmodSync(p, 0o644);
      }
    } catch { /* a file we cannot chmod stays as the OS made it */ }
  }
}
// The scorer's own caps (reference/gate.json): only text_max_bytes shapes the bytes; the others refuse an entry the
// scorer would refuse (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or 48 MiB of game
// files, in all, or a path under game/ over 1000 bytes: game/ counts beside /output's own 1000-entry cap, its
// screenshots/ and dossier.json).
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);

// Last: make every file this program wrote readable by everyone (see
// makeReadable above). The output directory itself is never chmodded — in the
// grader's sandbox it belongs to another user.
makeReadable(out);
