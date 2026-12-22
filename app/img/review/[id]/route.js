import { query } from '@/lib/db';

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response('Not found', { status: 404 });
  const [row] = await query(`SELECT mime, data FROM reviews WHERE id::text = $1 AND data IS NOT NULL`, [id]);
  if (!row) return new Response('Not found', { status: 404 });
  // A review's photo never changes; a new one gets a new address.
  return new Response(row.data, {
    headers: { 'Content-Type': row.mime, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  });
}
