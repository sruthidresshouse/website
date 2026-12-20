import 'server-only';
import { createHash, createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { query } from './db.js';

const COOKIE = 'sdh_admin';
const DAYS = 14;
const MAX_FAILS = 8;
export const MIN_PASSWORD = 12;

export const passwordReady = () => (process.env.ADMIN_PASSWORD ?? '').length >= MIN_PASSWORD;

// The signing key comes from the password, so changing the password signs everyone out.
let cached;
function key() {
  const pw = process.env.ADMIN_PASSWORD;
  if (cached?.pw !== pw) cached = { pw, key: scryptSync(pw, 'sruthi-dress-house/session', 32) };
  return cached.key;
}
const sign = (body) => createHmac('sha256', key()).update(body).digest('base64url');
const same = (a, b) => {
  const h = (s) => createHash('sha256').update(s).digest();
  return timingSafeEqual(h(a), h(b));
};

export async function isAdmin() {
  if (!passwordReady()) return false;
  const value = (await cookies()).get(COOKIE)?.value ?? '';
  const [expires, nonce, mac] = value.split('.');
  if (!expires || !nonce || !mac) return false;
  return same(mac, sign(`${expires}.${nonce}`)) && Number(expires) > Date.now();
}

export async function logIn(password) {
  if (!passwordReady()) return 'The admin password is not set up yet.';
  const ip = ((await headers()).get('x-forwarded-for') ?? 'local').split(',')[0].trim();
  await query(`DELETE FROM login_attempts WHERE at < now() - interval '15 minutes'`);
  const [{ n }] = await query(`SELECT count(*)::int AS n FROM login_attempts WHERE ip = $1`, [ip]);
  if (n >= MAX_FAILS) return 'Too many wrong tries. Wait 15 minutes, then try again.';
  if (!same(password, process.env.ADMIN_PASSWORD)) {
    await query(`INSERT INTO login_attempts (ip) VALUES ($1)`, [ip]);
    return 'That password is not right.';
  }
  await query(`DELETE FROM login_attempts WHERE ip = $1`, [ip]);
  const expires = Date.now() + DAYS * 864e5;
  const body = `${expires}.${randomBytes(12).toString('base64url')}`;
  (await cookies()).set(COOKIE, `${body}.${sign(body)}`, {
    httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production',
    path: '/', expires: new Date(expires),
  });
  return null;
}

export async function logOut() {
  (await cookies()).delete(COOKIE);
}
