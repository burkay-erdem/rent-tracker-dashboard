import 'server-only';
import { redirect } from 'next/navigation';
import { buildDemoPortfolio, demoDashboard, demoIncomeExpense, demoOverdue } from './demo-data';
import { apiBaseUrl, getToken, isDemoMode } from './session';
import type {
  DashboardSummary,
  IncomeExpenseReport,
  Installment,
  InstallmentStatus,
  Lease,
  OverdueItem,
} from './types';

/**
 * Single data access layer for server components. In demo mode it serves a
 * generated portfolio; otherwise it calls rental-management-api with the
 * user's JWT from an httpOnly cookie.
 */

async function api<T>(path: string): Promise<T> {
  const token = await getToken();
  if (!token) redirect('/login');

  const res = await fetch(`${apiBaseUrl()}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });
  if (res.status === 401) redirect('/login');
  if (!res.ok) throw new Error(`API ${path} failed with ${res.status}`);
  return (await res.json()) as T;
}

function demo() {
  const today = new Date();
  return { today, portfolio: buildDemoPortfolio(today) };
}

export async function getDashboard(): Promise<DashboardSummary> {
  if (isDemoMode()) {
    const { today, portfolio } = demo();
    return demoDashboard(portfolio, today);
  }
  return api('/reports/dashboard');
}

export async function getIncomeExpense(year: number): Promise<IncomeExpenseReport> {
  if (isDemoMode()) return demoIncomeExpense(demo().portfolio, year);
  return api(`/reports/income-expense?year=${year}`);
}

export async function getOverdue(): Promise<OverdueItem[]> {
  if (isDemoMode()) {
    const { today, portfolio } = demo();
    return demoOverdue(portfolio, today);
  }
  return api('/installments/overdue');
}

export async function getInstallments(status?: InstallmentStatus): Promise<Installment[]> {
  if (isDemoMode()) {
    const all = demo().portfolio.installments;
    return status ? all.filter((i) => i.status === status) : all;
  }
  return api(`/installments${status ? `?status=${status}` : ''}`);
}

export async function getLeases(): Promise<Lease[]> {
  if (isDemoMode()) return demo().portfolio.leases;
  return api('/leases');
}
