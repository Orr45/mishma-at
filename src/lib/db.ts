import 'server-only';
import { neon } from '@neondatabase/serverless';

type Row = Record<string, unknown>;
type Runner = (text: string, params: unknown[]) => Promise<Row[]>;

// Created automatically on first use, so a fresh database needs no manual setup.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS soldiers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    full_name TEXT NOT NULL UNIQUE,
    notes TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  // position = the order in Or's own list; pending = wants to attach, not approved yet
  `ALTER TABLE soldiers ADD COLUMN IF NOT EXISTS position BIGSERIAL`,
  `ALTER TABLE soldiers ADD COLUMN IF NOT EXISTS pending BOOLEAN NOT NULL DEFAULT false`,
  `ALTER TABLE soldiers ADD COLUMN IF NOT EXISTS talked BOOLEAN NOT NULL DEFAULT false`,
  // After a talk: what Or still waits for from the soldier ('' = nothing), and whether they asked to be released
  `ALTER TABLE soldiers ADD COLUMN IF NOT EXISTS waiting TEXT NOT NULL DEFAULT '' CHECK (waiting IN ('', 'terms', 'letter'))`,
  `ALTER TABLE soldiers ADD COLUMN IF NOT EXISTS wants_release BOOLEAN NOT NULL DEFAULT false`,
  `CREATE TABLE IF NOT EXISTS callups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    CHECK (end_date >= start_date))`,
  // NULL from/to = follows the call-up's own start/end
  `CREATE TABLE IF NOT EXISTS callup_soldiers (
    callup_id UUID NOT NULL REFERENCES callups(id) ON DELETE CASCADE,
    soldier_id UUID NOT NULL REFERENCES soldiers(id) ON DELETE CASCADE,
    from_date DATE,
    to_date DATE,
    PRIMARY KEY (callup_id, soldier_id))`,
  `CREATE TABLE IF NOT EXISTS constraints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    soldier_id UUID NOT NULL REFERENCES soldiers(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL DEFAULT '',
    CHECK (end_date >= start_date))`,
  // weekday 0-6 (Sunday first) = only that day of every week in the range; NULL = the whole range
  `ALTER TABLE constraints ADD COLUMN IF NOT EXISTS weekday SMALLINT CHECK (weekday BETWEEN 0 AND 6)`,
  // soldier_id NULL = general document
  `CREATE TABLE IF NOT EXISTS documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    soldier_id UUID REFERENCES soldiers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    mime TEXT NOT NULL,
    size INTEGER NOT NULL,
    data BYTEA NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  `CREATE TABLE IF NOT EXISTS forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  // A row means the soldier filled the form; no row means not yet.
  `CREATE TABLE IF NOT EXISTS form_filled (
    form_id UUID NOT NULL REFERENCES forms(id) ON DELETE CASCADE,
    soldier_id UUID NOT NULL REFERENCES soldiers(id) ON DELETE CASCADE,
    PRIMARY KEY (form_id, soldier_id))`,
  `CREATE TABLE IF NOT EXISTS login_attempts (
    ip TEXT NOT NULL,
    at TIMESTAMPTZ NOT NULL DEFAULT now())`,
  // Neon also offers a public Data API. With RLS on and no policies, only the
  // owner role used by this app can read or write.
  ...['soldiers', 'callups', 'callup_soldiers', 'constraints', 'documents', 'forms', 'form_filled', 'login_attempts'].map(
    (t) => `ALTER TABLE ${t} ENABLE ROW LEVEL SECURITY`
  ),
];

async function connect(): Promise<Runner> {
  let run: Runner;
  if (process.env.DATABASE_URL) {
    const sql = neon(process.env.DATABASE_URL);
    run = (text, params) => sql.query(text, params) as Promise<Row[]>;
  } else if (process.env.NODE_ENV === 'development') {
    // Local development without a cloud database: a private file-based Postgres.
    const { PGlite } = await import('@electric-sql/pglite');
    const pg = new PGlite('.pglite');
    run = async (text, params) => (await pg.query<Row>(text, params)).rows;
  } else {
    throw new Error('DATABASE_URL is not set');
  }
  for (const statement of SCHEMA) {
    // Two cold starts can race on CREATE TABLE; the second try then finds it.
    await run(statement, []).catch(() => run(statement, []));
  }
  return run;
}

const store = globalThis as unknown as { __db?: Promise<Runner> };

export async function query<T>(text: string, params: unknown[] = []): Promise<T[]> {
  store.__db ??= connect().catch((e) => {
    store.__db = undefined;
    throw e;
  });
  return (await (await store.__db)(text, params)) as T[];
}
