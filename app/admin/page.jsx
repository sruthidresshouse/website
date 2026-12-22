import Manager from '@/components/Manager';
import SignIn from '@/components/SignIn';
import { isAdmin, MIN_PASSWORD, passwordReady } from '@/lib/auth';
import { hasDatabase, listProducts, listReviews } from '@/lib/db';
import { megabytes, storageUsage } from '@/lib/storage';

export const metadata = { title: 'Shop admin', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

export default async function Admin() {
  if (!hasDatabase() || !passwordReady()) {
    return (
      <main className="pad admin narrow"><h1>Finish the setup</h1>
        <ul>
          {!hasDatabase() && <li>Connect a Neon Postgres database to this project in Vercel. It sets DATABASE_URL.</li>}
          {!passwordReady() && <li>Set ADMIN_PASSWORD to at least {MIN_PASSWORD} characters in the project’s environment variables.</li>}
        </ul>
        <p>Then redeploy and open this page again.</p>
      </main>
    );
  }
  if (!(await isAdmin())) return <SignIn />;
  const [products, reviews, storage] = await Promise.all([
    listProducts({ includeHidden: true }),
    listReviews(),
    // The storage bar is only a help, so a failure here must not block the admin page.
    storageUsage().then((u) => ({ percent: u.percent, text: `${megabytes(u.used)} of ${megabytes(u.limit)}` }), () => null),
  ]);
  return <Manager products={products} reviews={reviews} storage={storage} />;
}
