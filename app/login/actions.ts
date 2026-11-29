'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiBaseUrl, SESSION_COOKIE } from '@/lib/session';

export interface LoginState {
  error?: string;
}

export async function login(_: LoginState, formData: FormData): Promise<LoginState> {
  const base = apiBaseUrl();
  if (!base) redirect('/');

  const res = await fetch(`${base}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: formData.get('email'), password: formData.get('password') }),
    cache: 'no-store',
  }).catch(() => null);

  if (!res) return { error: 'Sunucuya ulaşılamadı.' };
  if (res.status === 401) return { error: 'E-posta veya şifre hatalı.' };
  if (!res.ok) return { error: 'Giriş yapılamadı. Lütfen tekrar deneyin.' };

  const { accessToken } = (await res.json()) as { accessToken: string };
  (await cookies()).set(SESSION_COOKIE, accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });
  redirect('/');
}

export async function logout(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
  redirect('/login');
}
