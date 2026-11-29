import { AlertTriangle, Building2, CalendarCheck, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { IncomeExpenseChart } from '@/components/income-expense-chart';
import { KpiCard } from '@/components/kpi-card';
import { getDashboard, getIncomeExpense, getOverdue } from '@/lib/data';
import { formatDate, formatMonthLong, formatPercent, formatTRY } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const year = new Date().getUTCFullYear();
  const [summary, report, overdue] = await Promise.all([getDashboard(), getIncomeExpense(year), getOverdue()]);
  const monthProgress = summary.thisMonth.expected === 0 ? 1 : summary.thisMonth.collected / summary.thisMonth.expected;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">Genel Bakış</h1>
        <p className="mt-1 text-sm text-slate-500">Portföyünüzün {year} yılı kira tahsilatı ve gelir-gider durumu.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Özet göstergeler">
        <KpiCard
          label="Doluluk"
          value={formatPercent(summary.occupancyRate)}
          hint={`${summary.activeLeases} / ${summary.properties} mülk kirada`}
          icon={Building2}
          progress={summary.occupancyRate}
        />
        <KpiCard
          label={`${formatMonthLong(summary.thisMonth.period)} tahsilatı`}
          value={formatTRY(summary.thisMonth.collected)}
          hint={`Beklenen ${formatTRY(summary.thisMonth.expected)}`}
          icon={CalendarCheck}
          tone={monthProgress >= 0.9 ? 'good' : 'warn'}
          progress={monthProgress}
        />
        <KpiCard
          label="Geciken kira"
          value={formatTRY(summary.overdue.amount)}
          hint={`${summary.overdue.count} ödeme gecikmede`}
          icon={AlertTriangle}
          tone={summary.overdue.count > 0 ? 'bad' : 'good'}
        />
        <KpiCard
          label="Yıllık tahsilat oranı"
          value={formatPercent(summary.collectionRateYtd)}
          hint="Vadesi gelmiş kiraların tahsil edilen kısmı"
          icon={TrendingUp}
          tone={summary.collectionRateYtd >= 0.9 ? 'good' : 'warn'}
          progress={summary.collectionRateYtd}
        />
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-base font-semibold">Gelir / Gider · {year}</h2>
            <p className="text-sm text-slate-500">
              Net <span className="font-semibold text-slate-900 tabular-nums">{formatTRY(report.totals.net)}</span>
            </p>
          </div>
          <IncomeExpenseChart months={report.months} />
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-base font-semibold">Yıllık toplam</h2>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex justify-between">
              <dt className="text-slate-500">Gelir</dt>
              <dd className="font-medium tabular-nums">{formatTRY(report.totals.income)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-slate-500">Gider</dt>
              <dd className="font-medium tabular-nums">{formatTRY(report.totals.expense)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-100 pt-3">
              <dt className="font-medium">Net</dt>
              <dd className="font-semibold tabular-nums">{formatTRY(report.totals.net)}</dd>
            </div>
          </dl>
          <h3 className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-400">Gider dağılımı</h3>
          <ul className="mt-3 space-y-2 text-sm">
            {Object.entries(report.expensesByCategory)
              .sort((a, b) => b[1] - a[1])
              .map(([cat, amount]) => (
                <li key={cat} className="flex justify-between">
                  <span className="text-slate-600">{CATEGORY_LABELS[cat] ?? cat}</span>
                  <span className="tabular-nums">{formatTRY(amount)}</span>
                </li>
              ))}
          </ul>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="text-base font-semibold">Geciken ödemeler</h2>
          <Link href="/installments?status=overdue" className="text-sm font-medium text-brand-600 hover:text-brand-700">
            Tümünü gör →
          </Link>
        </div>
        {overdue.length === 0 ? (
          <p className="px-5 py-8 text-center text-sm text-slate-500">Geciken ödeme yok. 🎉</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="text-left text-xs uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-medium">Kiracı</th>
                  <th className="px-5 py-3 font-medium">Mülk</th>
                  <th className="px-5 py-3 font-medium">Vade</th>
                  <th className="px-5 py-3 text-right font-medium">Gecikme</th>
                  <th className="px-5 py-3 text-right font-medium">Kalan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overdue.slice(0, 6).map((o) => (
                  <tr key={o.installmentId}>
                    <td className="px-5 py-3">
                      <div className="font-medium">{o.tenant.fullName}</div>
                      <div className="text-xs text-slate-500">{o.tenant.phone}</div>
                    </td>
                    <td className="px-5 py-3 text-slate-600">{o.property.title}</td>
                    <td className="whitespace-nowrap px-5 py-3 text-slate-600">{formatDate(o.dueDate)}</td>
                    <td className="px-5 py-3 text-right">
                      <span className="font-medium text-rose-600 tabular-nums">{o.daysLate} gün</span>
                    </td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">{formatTRY(o.outstanding)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const CATEGORY_LABELS: Record<string, string> = {
  maintenance: 'Bakım / onarım',
  property_tax: 'Emlak vergisi',
  dues: 'Aidat',
  insurance: 'DASK / sigorta',
  utilities: 'Faturalar',
  commission: 'Komisyon',
  other: 'Diğer',
};
