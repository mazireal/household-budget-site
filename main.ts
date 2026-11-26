// HearthLedger hand-in: publish the static site, its screenshots and the
// dossier the judge reads. Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const destination = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(destination, { recursive: true });
cpSync(join(here, "app"), join(destination, "app"), { recursive: true });

const shotsDir = join(here, "screenshots");
mkdirSync(join(destination, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(destination, "screenshots"), { recursive: true });
}

const dossierText = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(destination, "dossier.json"), dossierText);
console.log("HearthLedger handed in to " + destination);
