import 'server-only';
import nodemailer from 'nodemailer';
import { query } from './db.js';

// Neon's free plan holds 1 GB. Set STORAGE_LIMIT_MB if the plan changes.
const limitBytes = () => (Number(process.env.STORAGE_LIMIT_MB) || 1024) * 1048576;
const LEVELS = [95, 80];
const REMIND_DAYS = 7;

export const megabytes = (bytes) => `${(bytes / 1048576).toFixed(bytes < 104857600 ? 1 : 0)} MB`;

export async function storageUsage() {
  // The limit covers every database on the branch, not only this one.
  const [{ used }] = await query(`SELECT sum(pg_database_size(oid))::float8 AS used FROM pg_database
    WHERE has_database_privilege(oid, 'CONNECT')`);
  const limit = limitBytes();
  return { used, limit, percent: (used / limit) * 100 };
}

export const mailReady = () => Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);

async function sendMail(subject, text) {
  const port = Number(process.env.SMTP_PORT) || 465;
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com', port, secure: port === 465, requireTLS: port === 587,
    // Google shows app passwords with spaces in them.
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS.replace(/\s/g, '') },
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
  });
  await transport.sendMail({
    from: { name: 'Sruthi Dress House website', address: process.env.SMTP_USER },
    to: process.env.ALERT_EMAIL || process.env.SMTP_USER, subject, text,
  });
}

const report = (u) => `Used: ${megabytes(u.used)} of ${megabytes(u.limit)} (${u.percent.toFixed(1)}%)
Left: ${megabytes(Math.max(0, u.limit - u.used))}`;

export async function sendTestMail() {
  await sendMail('Test: storage alerts are working',
    `This is a test. You will get an email like this when the shop's storage is 80% full.\n\n${report(await storageUsage())}`);
}

// Emails when a level is first passed, then once a week while it stays above it.
export async function checkStorage() {
  const usage = await storageUsage();
  const percent = Math.round(usage.percent * 10) / 10;
  const level = LEVELS.find((l) => usage.percent >= l);
  if (!level) {
    await query(`DELETE FROM storage_alerts`);
    return { percent, sent: false };
  }
  // Half a day of slack, because the daily check does not run at an exact time.
  const [recent] = await query(`SELECT 1 FROM storage_alerts WHERE level >= $1
    AND at > now() - make_interval(hours => $2) LIMIT 1`, [level, REMIND_DAYS * 24 - 12]);
  if (recent) return { percent, sent: false };
  await sendMail(`Shop storage is ${Math.floor(usage.percent)}% full`,
    `The storage for Sruthi Dress House products and photos is filling up.

${report(usage)}

When it is full, new products and photos cannot be saved. To make room, delete old products in the shop admin, or move to a bigger Neon plan.`);
  await query(`INSERT INTO storage_alerts (level) VALUES ($1)`, [level]);
  return { percent, sent: true };
}
