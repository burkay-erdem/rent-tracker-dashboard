import type { Metadata } from 'next';
import { getLeases } from '@/lib/data';
import { formatDate, formatTRY } from '@/lib/format';
import type { LeaseStatus } from '@/lib/types';

export const metadata: Metadata = { title: 'Sözleşmeler' };
export const dynamic = 'force-dynamic';

const STATUS: Record<LeaseStatus, { label: string; className: string }> = {
  active: { label: 'Aktif', className: 'bg-emerald-50 text-emerald-700' },
  ended: { label: 'Sona erdi', className: 'bg-slate-100 text-slate-600' },
  terminated: { label: 'Feshedildi', className: 'bg-rose-50 text-rose-700' },
};

export default async function LeasesPage() {
  const leases = await getLeases();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Sözleşmeler</h1>
        <p className="mt-1 text-sm text-slate-500">{leases.length} kira sözleşmesi</p>
      </header>

      <ul className="grid gap-4 md:grid-cols-2">
        {leases.map((l) => (
          <li key={l._id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">{l.propertyId.title}</p>
                <p className="text-sm text-slate-500">
                  {[l.propertyId.district, l.propertyId.city].filter(Boolean).join(', ')}
                </p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS[l.status].className}`}>
                {STATUS[l.status].label}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-400">Kiracı</dt>
                <dd className="font-medium">{l.tenantId.fullName}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Aylık kira</dt>
                <dd className="font-medium tabular-nums">{formatTRY(l.monthlyRent)}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Dönem</dt>
                <dd className="tabular-nums">
                  {formatDate(l.startDate)} – {formatDate(l.endDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-400">Ödeme günü · Artış</dt>
                <dd className="tabular-nums">
                  Her ayın {l.dueDay}. günü · %{l.annualIncreasePercent}
                </dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>
    </div>
  );
}
