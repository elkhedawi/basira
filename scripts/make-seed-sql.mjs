import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
const db = new DatabaseSync("data/basira.db");
const TABLES = ["awareness","challenges","lessons","sources","islam_items","settings"];
const lit = (v) => (v === null || v === undefined ? "NULL" : typeof v === "number" ? String(v) : "'" + String(v).replace(/'/g, "''") + "'");
let out = "-- BASIRA seed for D1 (idempotent)\n";
for (const t of TABLES) {
  let rows = [];
  try { rows = db.prepare(`SELECT * FROM ${t}`).all(); } catch { continue; }
  if (!rows.length) continue;
  const cols = Object.keys(rows[0]);
  out += `\n-- ${t}: ${rows.length} rows\n`;
  for (const r of rows) out += `INSERT OR IGNORE INTO ${t} (${cols.join(",")}) VALUES (${cols.map((c) => lit(r[c])).join(",")});\n`;
}
fs.writeFileSync("db/seed.sql", out);
console.log("wrote db/seed.sql bytes=", out.length);
