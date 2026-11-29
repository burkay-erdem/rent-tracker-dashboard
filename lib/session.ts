import 'server-only';
import { cookies } from 'next/headers';

export const SESSION_COOKIE = 'rt_session';

export function apiBaseUrl(): string | undefined {
  return process.env.RENTAL_API_URL?.replace(/\/$/, '') || undefined;
}

export function isDemoMode(): boolean {
  return !apiBaseUrl();
}

export async function getToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}
