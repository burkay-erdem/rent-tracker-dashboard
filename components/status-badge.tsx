import type { InstallmentStatus } from '@/lib/types';

const STYLES: Record<InstallmentStatus, { label: string; className: string }> = {
  paid: { label: 'Ödendi', className: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20' },
  partial: { label: 'Kısmi', className: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
  pending: { label: 'Bekliyor', className: 'bg-slate-100 text-slate-600 ring-slate-500/20' },
  overdue: { label: 'Gecikmiş', className: 'bg-rose-50 text-rose-700 ring-rose-600/20' },
};

export function StatusBadge({ status }: { status: InstallmentStatus }) {
  const s = STYLES[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${s.className}`}>
      {s.label}
    </span>
  );
}

export const STATUS_LABELS = Object.fromEntries(Object.entries(STYLES).map(([k, v]) => [k, v.label])) as Record<
  InstallmentStatus,
  string
>;
