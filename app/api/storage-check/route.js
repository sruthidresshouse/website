import { createHash, timingSafeEqual } from 'node:crypto';
import { checkStorage, mailReady, sendTestMail } from '@/lib/storage';

export const dynamic = 'force-dynamic';
export const maxDuration = 45;

const hash = (s) => createHash('sha256').update(s).digest();

// Vercel calls this once a day (see vercel.json) and sends CRON_SECRET. Add ?test=1 to send a test email.
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !timingSafeEqual(hash(req.headers.get('authorization') ?? ''), hash(`Bearer ${secret}`))) {
    return new Response('Not found', { status: 404 });
  }
  if (!mailReady()) return Response.json({ error: 'SMTP_USER and SMTP_PASS are not set.' }, { status: 503 });
  try {
    if (new URL(req.url).searchParams.has('test')) {
      await sendTestMail();
      return Response.json({ test: true, sent: true });
    }
    return Response.json(await checkStorage());
  } catch (e) {
    console.error('Storage check failed:', e.code ?? '', e.message);
    return Response.json({ error: 'The storage check failed.', code: e.code ?? null }, { status: 500 });
  }
}
