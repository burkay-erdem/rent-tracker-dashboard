import { describe, expect, it } from 'vitest';
import { buildDemoPortfolio, demoDashboard, demoIncomeExpense, demoOverdue } from '@/lib/demo-data';

const today = new Date(Date.UTC(2026, 10, 29));

describe('demo portfolio', () => {
  const portfolio = buildDemoPortfolio(today);

  it('is deterministic for the same seed and date', () => {
    expect(buildDemoPortfolio(today)).toEqual(portfolio);
  });

  it('has one vacant property', () => {
    const summary = demoDashboard(portfolio, today);
    expect(summary.properties).toBe(8);
    expect(summary.activeLeases).toBe(7);
    expect(summary.occupancyRate).toBeCloseTo(7 / 8);
  });

  it('never reports more collected than expected', () => {
    const s = demoDashboard(portfolio, today);
    expect(s.thisMonth.collected).toBeLessThanOrEqual(s.thisMonth.expected);
    expect(s.collectionRateYtd).toBeGreaterThan(0);
    expect(s.collectionRateYtd).toBeLessThanOrEqual(1);
  });

  it('builds a 12-month report whose totals add up', () => {
    const r = demoIncomeExpense(portfolio, 2026);
    expect(r.months).toHaveLength(12);
    expect(r.totals.income).toBe(r.months.reduce((s, m) => s + m.income, 0));
    expect(r.totals.net).toBe(r.totals.income - r.totals.expense);
    expect(r.months[11]!.income).toBe(0); // December has not happened yet
  });

  it('lists overdue rent, most late first, matching the dashboard count', () => {
    const overdue = demoOverdue(portfolio, today);
    expect(overdue.length).toBe(demoDashboard(portfolio, today).overdue.count);
    for (let i = 1; i < overdue.length; i++) {
      expect(overdue[i - 1]!.daysLate).toBeGreaterThanOrEqual(overdue[i]!.daysLate);
    }
  });
});
