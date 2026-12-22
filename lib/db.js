import 'server-only';
import pg from 'pg';

export const hasDatabase = () => Boolean(process.env.DATABASE_URL);

const g = globalThis;

function pool() {
  g._pool ??= new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 3, idleTimeoutMillis: 10000 });
  return g._pool;
}

// Tables are created the first time the site talks to the database.
// Postgres runs this as one transaction. The advisory lock stops two fresh servers from creating them at once.
const SCHEMA = `
  SELECT pg_advisory_xact_lock(740211);
  CREATE TABLE IF NOT EXISTS products (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    category text NOT NULL,
    price integer NOT NULL CHECK (price > 0),
    sizes text[] NOT NULL DEFAULT '{}',
    sold_out boolean NOT NULL DEFAULT false,
    hidden boolean NOT NULL DEFAULT false,
    photo_version integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS product_photos (
    product_id uuid PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    mime text NOT NULL,
    data bytea NOT NULL
  );
  -- The price before the discount. Empty when there is no discount.
  ALTER TABLE products ADD COLUMN IF NOT EXISTS mrp integer;
  CREATE TABLE IF NOT EXISTS reviews (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL DEFAULT '',
    body text NOT NULL DEFAULT '',
    mime text,
    data bytea,
    created_at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS login_attempts (
    ip text NOT NULL,
    at timestamptz NOT NULL DEFAULT now()
  );
  CREATE TABLE IF NOT EXISTS storage_alerts (
    level integer NOT NULL,
    at timestamptz NOT NULL DEFAULT now()
  );
`;

async function ready() {
  g._ready ??= pool().query(SCHEMA).catch((e) => { g._ready = undefined; throw e; });
  return g._ready;
}

export async function query(text, values) {
  await ready();
  return (await pool().query(text, values)).rows;
}

export async function transaction(work) {
  await ready();
  const client = await pool().connect();
  try {
    await client.query('BEGIN');
    const result = await work((t, v) => client.query(t, v).then((r) => r.rows));
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

const toProduct = (r) => ({
  id: r.id, name: r.name, category: r.category, price: r.price, mrp: r.mrp, sizes: r.sizes,
  soldOut: r.sold_out, hidden: r.hidden, photo: `/img/${r.id}?v=${r.photo_version}`,
});

export async function listProducts({ includeHidden = false } = {}) {
  const rows = await query(
    `SELECT * FROM products WHERE $1 OR NOT hidden ORDER BY created_at DESC`, [includeHidden]);
  return rows.map(toProduct);
}

export async function listReviews() {
  const rows = await query(`SELECT id, name, body, data IS NOT NULL AS has_photo FROM reviews ORDER BY created_at DESC`);
  return rows.map((r) => ({ id: r.id, name: r.name, body: r.body, photo: r.has_photo ? `/img/review/${r.id}` : null }));
}
