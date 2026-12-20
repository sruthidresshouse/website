import Manager from '@/components/Manager';
import SignIn from '@/components/SignIn';
import { isAdmin, MIN_PASSWORD, passwordReady } from '@/lib/auth';
import { hasDatabase, listProducts } from '@/lib/db';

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
  return <Manager products={await listProducts({ includeHidden: true })} />;
}
