const tryFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', minimumFractionDigits: 2 });
const tryWholeFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 });
const compactFormatter = new Intl.NumberFormat('tr-TR', { notation: 'compact', maximumFractionDigits: 1 });
const dateFormatter = new Intl.DateTimeFormat('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
const monthFormatter = new Intl.DateTimeFormat('tr-TR', { month: 'short', timeZone: 'UTC' });

/** 1500050 (kuruş) -> "₺15.000,50"; whole amounts drop the decimals: 2500000 -> "₺25.000" */
export function formatTRY(kurus: number): string {
  return kurus % 100 === 0 ? tryWholeFormatter.format(kurus / 100) : tryFormatter.format(kurus / 100);
}

/** 1500050 (kuruş) -> "15 B" style short label for chart axes */
export function formatCompactTRY(kurus: number): string {
  return `₺${compactFormatter.format(kurus / 100)}`;
}

/** 0.8734 -> "%87,3" (Turkish puts the percent sign first) */
export function formatPercent(ratio: number): string {
  const value = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 }).format(ratio * 100);
  return `%${value}`;
}

export function formatDate(iso: string | Date): string {
  return dateFormatter.format(new Date(iso));
}

/** "2026-03" -> "Mar" */
export function formatMonth(period: string): string {
  const [y, m] = period.split('-').map(Number);
  return monthFormatter.format(new Date(Date.UTC(y!, m! - 1, 1)));
}

const longMonthFormatter = new Intl.DateTimeFormat('tr-TR', { month: 'long', timeZone: 'UTC' });

/** "2026-11" -> "Kasım" */
export function formatMonthLong(period: string): string {
  const [y, m] = period.split('-').map(Number);
  return longMonthFormatter.format(new Date(Date.UTC(y!, m! - 1, 1)));
}

/** Rounded-up "nice" maximum for chart scales: 1_234_000 -> 1_500_000 */
export function niceMax(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const step = steps.find((s) => s * magnitude >= value) ?? 10;
  return step * magnitude;
}
