import { existsSync, readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const { Pool } = pg;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

/** Plain Node does not load Next.js env files, so load them here before connecting. */
function loadEnvFile(file) {
  if (!existsSync(file)) return;

  for (const rawLine of readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const separator = line.indexOf("=");
    if (separator < 0) continue;

    const key = line.slice(0, separator).trim();
    let value = line.slice(separator + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    if (key && !(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile(path.join(root, ".env.local"));
loadEnvFile(path.join(root, ".env"));

if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is not set. Copy .env.example to .env.local, set DATABASE_URL, then run npm run db:migrate again.",
  );
  process.exit(1);
}

const version = process.argv[2] ?? "001_initial";
const file = path.join(root, "docs", "schema", `${version}.sql`);
const sql = await readFile(file, "utf8");

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const client = await pool.connect();

try {
  await client.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       version TEXT PRIMARY KEY,
       applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
     )`,
  );

  const existing = await client.query("SELECT 1 FROM schema_migrations WHERE version = $1", [version]);
  if (existing.rowCount) {
    console.log(`Migration ${version} already applied; skipping.`);
    process.exit(0);
  }

  await client.query("BEGIN");
  await client.query(sql);
  await client.query("INSERT INTO schema_migrations (version) VALUES ($1)", [version]);
  await client.query("COMMIT");
  console.log(`Applied migration ${version}.`);
} catch (error) {
  await client.query("ROLLBACK");
  console.error(`Migration ${version} failed:`, error);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
