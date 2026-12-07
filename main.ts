// The Clockwork Lighthouse — main.ts
// The entrypoint: hands the game in. It copies game/ and screenshots/ from
// this repository to the output directory and writes dossier.json with the
// kit's buildDossier. Node 22, standard library only, no network, no build.
// Repo paths come from import.meta.url, never from process.cwd(), so the
// program works from any working directory. On refusal it prints the refusal
// and exits 1.

import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function fail(message: string): never {
  console.error(`main.ts: refusal: ${message}`);
  process.exit(1);
}

// A refusal is never silent: every DossierError carries its message and the
// cap it is past, and both are printed before the exit.
function reportRefusal(err: unknown): never {
  if (err instanceof DossierError) {
    fail(`buildDossier refused: ${err.message} (limit: ${err.limit ?? 'none'})`);
  }
  if (err instanceof Error) fail(`unexpected error: ${err.message}`);
  fail(`unexpected error: ${String(err)}`);
}

function main(): void {
  const gameSrc = join(repoRoot, 'game');
  const shotsSrc = join(repoRoot, 'screenshots');
  if (!existsSync(gameSrc)) fail(`game/ not found under the repository at ${gameSrc}`);
  if (!existsSync(shotsSrc)) fail(`screenshots/ not found under the repository at ${shotsSrc}`);

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(gameSrc, join(outDir, 'game'), { recursive: true });
  cpSync(shotsSrc, join(outDir, 'screenshots'), { recursive: true });

  let dossier: Uint8Array;
  try {
    dossier = buildDossier(outDir, caps);
  } catch (err) {
    reportRefusal(err);
  }
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`main.ts: wrote ${outDir}/dossier.json (${dossier.length} bytes), game/ and screenshots/ copied.`);
}

main();
