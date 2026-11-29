import type { Metadata } from 'next';
import Link from 'next/link';
import { StatusBadge, STATUS_LABELS } from '@/components/status-badge';
import { getInstallments, getLeases } from '@/lib/data';
import { formatDate, formatTRY } from '@/lib/format';
import type { InstallmentStatus } from '@/lib/types';

export const metadata: Metadata = { title: 'Kira Ödemeleri' };
export const dynamic = 'force-dynamic';

const FILTERS: (InstallmentStatus | undefined)[] = [undefined, 'overdue', 'partial', 'pending', 'paid'];

function isStatus(v: unknown): v is InstallmentStatus {
  return typeof v === 'string' && v in STATUS_LABELS;
}

export default async function InstallmentsPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status: raw } = await searchParams;
  const status = isStatus(raw) ? raw : undefined;
  const [installments, leases] = await Promise.all([getInstallments(status), getLeases()]);
  const leaseById = new Map(leases.map((l) => [l._id, l]));
  const rows = [...installments].sort((a, b) => b.dueDate.localeCompare(a.dueDate));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Kira Ödemeleri</h1>
        <p className="mt-1 text-sm text-slate-500">Tüm sözleşmelerin aylık kira planı ve ödeme durumu.</p>
      </header>

      <nav className="flex flex-wrap gap-2" aria-label="Duruma göre filtrele">
        {FILTERS.map((f) => {
          const active = f === status;
          return (
            <Link
              key={f ?? 'all'}
              href={f ? `/installments?status=${f}` : '/installments'}
              className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset transition-colors ${
                active ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {f ? STATUS_LABELS[f] : 'Tümü'}
            </Link>
          );
        })}
      </nav>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
            <tr>
              <th className="px-5 py-3 font-medium">Dönem</th>
              <th className="px-5 py-3 font-medium">Kiracı</th>
              <th className="px-5 py-3 font-medium">Mülk</th>
              <th className="px-5 py-3 font-medium">Vade</th>
              <th className="px-5 py-3 text-right font-medium">Tutar</th>
              <th className="px-5 py-3 text-right font-medium">Ödenen</th>
              <th className="px-5 py-3 font-medium">Durum</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((i) => {
              const lease = leaseById.get(i.leaseId);
              return (
                <tr key={i._id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3 font-medium tabular-nums">{i.period}</td>
                  <td className="px-5 py-3">{lease?.tenantId.fullName ?? '—'}</td>
                  <td className="px-5 py-3 text-slate-600">{lease?.propertyId.title ?? '—'}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(i.dueDate)}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatTRY(i.amount)}</td>
                  <td className="px-5 py-3 text-right tabular-nums">{formatTRY(i.paidAmount)}</td>
                  <td className="px-5 py-3">
                    <StatusBadge status={i.status} />
                  </td>
                </tr>
              );
            })}
            {rows.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                  Bu filtreye uyan ödeme yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
