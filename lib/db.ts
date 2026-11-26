type Row = Record<string, unknown>
type Query = (text: string, params?: unknown[]) => Promise<Row[]>

const SCHEMA = `
CREATE TABLE IF NOT EXISTS polls (
  id serial PRIMARY KEY,
  code text UNIQUE NOT NULL,
  manage_key text UNIQUE NOT NULL,
  question text NOT NULL,
  options text[] NOT NULL,
  is_open boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_activity_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS votes (
  poll_id int NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
  voter_id text NOT NULL,
  option_idx smallint NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (poll_id, voter_id)
)`

// Neon (serverless Postgres) in production; PGlite (Postgres in WASM, stored in ./.pglite) locally.
async function connect(): Promise<Query> {
  let q: Query
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL // names the Vercel ↔ Neon integration sets
  if (url) {
    const { neon } = await import('@neondatabase/serverless')
    const sql = neon(url)
    q = (text, params = []) => sql.query(text, params) as Promise<Row[]>
  } else if (process.env.VERCEL) {
    throw new Error('No database: connect Neon in Vercel → Storage so DATABASE_URL is set, then redeploy.')
  } else {
    const { PGlite } = await import('@electric-sql/pglite')
    const db = new PGlite('./.pglite')
    q = async (text, params = []) => (await db.query<Row>(text, params)).rows
  }
  // ponytail: idempotent DDL on cold start instead of a migration tool; add one when the schema changes.
  for (const stmt of SCHEMA.split(';')) await q(stmt)
  return q
}

// Cached on globalThis so dev hot-reload doesn't open a second PGlite on the same folder.
const g = globalThis as { __db?: Promise<Query> }

export async function sql<T = Row>(text: string, params?: unknown[]): Promise<T[]> {
  g.__db ??= connect()
  return (await (await g.__db)(text, params)) as T[]
}
