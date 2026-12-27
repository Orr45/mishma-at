import { Shield } from 'lucide-react';
import { redirect } from 'next/navigation';
import ActionForm from '@/components/ActionForm';
import { Field } from '@/components/sections';
import { input } from '@/components/ui';
import { isSignedIn } from '@/lib/auth';
import { login } from '../actions';

export default async function LoginPage() {
  if (await isSignedIn()) redirect('/');
  return (
    <main className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold">משמעת</h1>
        </div>
        <div className="bg-card border border-border rounded-2xl p-6">
          <ActionForm action={login} submit="כניסה">
            <Field label="סיסמה"><input name="password" type="password" autoComplete="current-password" required className={input} /></Field>
          </ActionForm>
        </div>
      </div>
    </main>
  );
}
