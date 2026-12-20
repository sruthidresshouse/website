import { query } from '@/lib/db';

export async function GET(_req, { params }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response('Not found', { status: 404 });
  const [row] = await query(`SELECT mime, data FROM product_photos WHERE product_id::text = $1`, [id]);
  if (!row) return new Response('Not found', { status: 404 });
  // The address changes whenever the photo does, so it can be cached for good.
  return new Response(row.data, {
    headers: { 'Content-Type': row.mime, 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' },
  });
}
