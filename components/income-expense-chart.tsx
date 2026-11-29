import { formatCompactTRY, formatMonth, formatTRY, niceMax } from '@/lib/format';
import type { MonthlyRow } from '@/lib/types';

const W = 720;
const H = 260;
const PAD = { top: 16, right: 12, bottom: 28, left: 56 };

/** Grouped bar chart rendered as static SVG on the server: no client JS needed. */
export function IncomeExpenseChart({ months }: { months: MonthlyRow[] }) {
  const max = niceMax(Math.max(...months.map((m) => Math.max(m.income, m.expense)), 0));
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / months.length;
  const barW = Math.min(18, slot / 3);
  const y = (v: number) => PAD.top + innerH - (v / max) * innerH;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Aylık gelir ve gider grafiği">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="stroke-slate-200" strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text x={PAD.left - 8} y={y(t)} dy="0.32em" textAnchor="end" className="fill-slate-400 text-[10px]">
              {formatCompactTRY(t)}
            </text>
          </g>
        ))}
        {months.map((m, i) => {
          const cx = PAD.left + slot * i + slot / 2;
          return (
            <g key={m.month}>
              <rect x={cx - barW - 1} y={y(m.income)} width={barW} height={Math.max(0, y(0) - y(m.income))} rx={3} className="fill-brand-500">
                <title>{`${formatMonth(m.month)} gelir: ${formatTRY(m.income)}`}</title>
              </rect>
              <rect x={cx + 1} y={y(m.expense)} width={barW} height={Math.max(0, y(0) - y(m.expense))} rx={3} className="fill-rose-400">
                <title>{`${formatMonth(m.month)} gider: ${formatTRY(m.expense)}`}</title>
              </rect>
              <text x={cx} y={H - 8} textAnchor="middle" className="fill-slate-500 text-[10px]">
                {formatMonth(m.month)}
              </text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex items-center gap-4 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-brand-500" /> Gelir
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-rose-400" /> Gider
        </span>
      </figcaption>
    </figure>
  );
}
