import { describe, expect, it } from 'vitest';
import { formatMonth, formatPercent, formatTRY, niceMax } from '@/lib/format';

const normalize = (s: string) => s.replace(/ | /g, ' ');

describe('format', () => {
  it('formats kuruş as Turkish lira', () => {
    expect(normalize(formatTRY(1_500_050))).toBe('₺15.000,50');
    expect(normalize(formatTRY(250_000_000))).toBe('₺2.500.000');
  });

  it('puts the percent sign first, Turkish style', () => {
    expect(formatPercent(0.8734)).toBe('%87,3');
    expect(formatPercent(1)).toBe('%100');
  });

  it('formats month labels in Turkish', () => {
    expect(formatMonth('2026-03')).toBe('Mar');
    expect(formatMonth('2026-08')).toBe('Ağu');
  });

  it('rounds chart maxima up to friendly numbers', () => {
    expect(niceMax(1_234_000)).toBe(1_500_000);
    expect(niceMax(8_100)).toBe(10_000);
    expect(niceMax(0)).toBe(1);
  });
});
