'use client';
import { useActionState } from 'react';
import { signIn } from '@/app/admin/actions';

export default function SignIn() {
  const [state, action, busy] = useActionState(signIn, {});
  return (
    <main className="pad admin narrow">
      <img src="/logo.png" alt="Sruthi Dress House" className="logo" width="132" height="132" />
      <h1>Shop admin</h1>
      <form action={action} className="fields">
        <label>Password<input type="password" name="password" autoComplete="current-password" required /></label>
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </main>
  );
}
