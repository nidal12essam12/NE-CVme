// Runs every test file. Exit code is non-zero if any fails.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
const d = path.dirname(fileURLToPath(import.meta.url));
let bad = 0;
for (const f of ["unit.mjs", "security.mjs", "features.mjs", "pdf-templates.mjs", "pdf-bidi.mjs", "import-unit.mjs", "import.mjs"]) {
  console.log(`\n=== ${f} ===`);
  const r = spawnSync("node", [path.join(d, f)], { stdio: "inherit" });
  if (r.status !== 0) { bad++; console.log(`>>> ${f} FAILED`); }
}
console.log(bad ? `\n${bad} test file(s) failed` : "\nALL TEST FILES PASSED");
process.exit(bad ? 1 : 0);
