// Writes public/version.json so the app can show which version is live (run before each commit).
import { writeFileSync } from "node:fs";
const d = new Date();
const p = (n) => String(n).padStart(2, "0");
const version = `${d.getUTCFullYear()}.${p(d.getUTCMonth() + 1)}.${p(d.getUTCDate())}-${p(d.getUTCHours())}${p(d.getUTCMinutes())}`;
writeFileSync(new URL("../public/version.json", import.meta.url), JSON.stringify({ version }) + "\n");
console.log(version);
