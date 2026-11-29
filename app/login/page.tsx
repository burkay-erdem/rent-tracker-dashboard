import { Building2 } from 'lucide-react';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isDemoMode } from '@/lib/session';
import { LoginForm } from './login-form';

export const metadata: Metadata = { title: 'Giriş' };

export default function LoginPage() {
  if (isDemoMode()) redirect('/');

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Building2 className="h-5 w-5" aria-hidden />
          </div>
          <span className="text-lg font-semibold">Kira Takip</span>
        </div>
        <h1 className="text-xl font-semibold">Hesabınıza giriş yapın</h1>
        <p className="mb-6 mt-1 text-sm text-slate-500">Mülklerinizi ve kira tahsilatlarınızı tek yerden yönetin.</p>
        <LoginForm />
      </div>
    </div>
  );
}
