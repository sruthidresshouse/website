'use server';
import { revalidatePath } from 'next/cache';
import { isAdmin, logIn, logOut } from '@/lib/auth';
import { query, transaction } from '@/lib/db';
import { CATEGORIES, SIZES } from '@/lib/shop';

const SIGNED_OUT = { error: 'You are signed out. Reload the page and sign in again.' };
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

const refresh = () => { revalidatePath('/'); revalidatePath('/admin'); };

// Trust the bytes, not the file name: only real JPEG, PNG and WebP are accepted.
function imageType(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))) return 'image/png';
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

// Reads an optional uploaded photo. Returns { photo } or { error }.
async function readPhoto(form) {
  const file = form.get('photo');
  if (!file || typeof file !== 'object' || !file.size) return { photo: null };
  if (file.size > 3e6) return { error: 'That photo is too large. Try another one.' };
  const data = Buffer.from(await file.arrayBuffer());
  const mime = imageType(data);
  if (!mime) return { error: 'Use a JPG, PNG or WebP photo.' };
  return { photo: { data, mime } };
}

export async function signIn(_prev, form) {
  const error = await logIn(String(form.get('password') ?? ''));
  if (error) return { error };
  revalidatePath('/admin');
  return {};
}

export async function signOut() {
  await logOut();
  revalidatePath('/admin');
}

export async function saveProduct(form) {
  if (!(await isAdmin())) return SIGNED_OUT;
  const id = String(form.get('id') ?? '');
  if (id && !UUID.test(id)) return { error: 'That product could not be found.' };

  const name = String(form.get('name') ?? '').trim();
  if (!name || name.length > 80) return { error: 'Give the product a name of up to 80 letters.' };
  const category = String(form.get('category'));
  if (!CATEGORIES.some((c) => c.id === category)) return { error: 'Choose a category.' };
  const price = Number(form.get('price'));
  if (!Number.isInteger(price) || price < 1 || price > 1000000) return { error: 'Enter the price in whole rupees.' };
  const mrpText = String(form.get('mrp') ?? '').trim();
  const mrp = mrpText ? Number(mrpText) : null;
  if (mrp !== null && (!Number.isInteger(mrp) || mrp > 1000000)) return { error: 'Enter the MRP in whole rupees, or leave it empty.' };
  if (mrp !== null && mrp <= price) return { error: 'The MRP must be more than the selling price. Leave it empty if there is no discount.' };
  const picked = form.getAll('sizes');
  const sizes = SIZES.filter((s) => picked.includes(s));
  const soldOut = form.get('soldOut') === 'on';
  const hidden = form.get('hidden') === 'on';

  const { photo, error } = await readPhoto(form);
  if (error) return { error };
  if (!id && !photo) return { error: 'Add a photo of the product.' };

  const found = await transaction(async (q) => {
    const values = [name, category, price, sizes, soldOut, hidden, mrp];
    const [row] = id
      ? await q(`UPDATE products SET name=$1, category=$2, price=$3, sizes=$4, sold_out=$5, hidden=$6, mrp=$7,
                 photo_version = photo_version + $8 WHERE id=$9 RETURNING id`, [...values, photo ? 1 : 0, id])
      : await q(`INSERT INTO products (name, category, price, sizes, sold_out, hidden, mrp)
                 VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`, values);
    if (row && photo) {
      await q(`INSERT INTO product_photos (product_id, mime, data) VALUES ($1,$2,$3)
               ON CONFLICT (product_id) DO UPDATE SET mime = $2, data = $3`, [row.id, photo.mime, photo.data]);
    }
    return Boolean(row);
  });
  if (!found) return { error: 'That product was already deleted.' };
  refresh();
  return { ok: true };
}

export async function deleteProduct(id) {
  if (!(await isAdmin())) return SIGNED_OUT;
  if (!UUID.test(String(id))) return { error: 'That product could not be found.' };
  await query(`DELETE FROM products WHERE id = $1`, [id]);
  refresh();
  return { ok: true };
}

export async function saveReview(form) {
  if (!(await isAdmin())) return SIGNED_OUT;
  const name = String(form.get('name') ?? '').trim();
  if (name.length > 60) return { error: 'Keep the customer name to 60 letters.' };
  const body = String(form.get('body') ?? '').trim();
  if (body.length > 1000) return { error: 'Keep the review to 1000 letters.' };
  const { photo, error } = await readPhoto(form);
  if (error) return { error };
  if (!photo && !body) return { error: 'Add a screenshot or photo of the review, or type what the customer said.' };
  await query(`INSERT INTO reviews (name, body, mime, data) VALUES ($1,$2,$3,$4)`,
    [name, body, photo?.mime ?? null, photo?.data ?? null]);
  refresh();
  return { ok: true };
}

export async function deleteReview(id) {
  if (!(await isAdmin())) return SIGNED_OUT;
  if (!UUID.test(String(id))) return { error: 'That review could not be found.' };
  await query(`DELETE FROM reviews WHERE id = $1`, [id]);
  refresh();
  return { ok: true };
}
