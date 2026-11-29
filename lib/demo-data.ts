import type {
  DashboardSummary,
  IncomeExpenseReport,
  Installment,
  InstallmentStatus,
  Lease,
  OverdueItem,
  PropertyRef,
  TenantRef,
} from './types';

/**
 * Deterministic sample portfolio so the dashboard can be explored without a
 * backend. The same seed and date always produce the same data.
 */

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PROPERTIES: Omit<PropertyRef, '_id'>[] = [
  { title: 'Moda 2+1 Daire', city: 'İstanbul', district: 'Kadıköy' },
  { title: 'Ataşehir 3+1 Rezidans', city: 'İstanbul', district: 'Ataşehir' },
  { title: 'Beşiktaş Stüdyo', city: 'İstanbul', district: 'Beşiktaş' },
  { title: 'Çankaya 3+1 Daire', city: 'Ankara', district: 'Çankaya' },
  { title: 'Bornova 2+1 Daire', city: 'İzmir', district: 'Bornova' },
  { title: 'Karşıyaka Dükkan', city: 'İzmir', district: 'Karşıyaka' },
  { title: 'Nilüfer 1+1 Daire', city: 'Bursa', district: 'Nilüfer' },
  { title: 'Konyaaltı 2+1 Daire', city: 'Antalya', district: 'Konyaaltı' },
];

const TENANTS: Omit<TenantRef, '_id'>[] = [
  { fullName: 'Mehmet Demir', phone: '+905551112233' },
  { fullName: 'Elif Kaya', phone: '+905322223344' },
  { fullName: 'Can Öztürk', phone: '+905433334455' },
  { fullName: 'Zeynep Arslan', phone: '+905064445566' },
  { fullName: 'Emre Şahin', phone: '+905375556677' },
  { fullName: 'Selin Yıldız', phone: '+905446667788' },
  { fullName: 'Burak Çelik', phone: '+905557778899' },
];

/** kuruş */
const RENTS = [2_800_000, 4_500_000, 2_200_000, 2_600_000, 2_100_000, 3_500_000, 1_600_000];

const GRACE_DAYS = 5;
const DAY = 86_400_000;

export interface DemoPortfolio {
  properties: PropertyRef[];
  leases: Lease[];
  installments: Installment[];
  payments: { date: Date; amount: number; leaseId: string }[];
  expenses: { date: Date; amount: number; category: string }[];
}

function statusOf(i: { amount: number; paidAmount: number; dueDate: Date }, today: Date): InstallmentStatus {
  if (i.paidAmount >= i.amount) return 'paid';
  if (today.getTime() > i.dueDate.getTime() + GRACE_DAYS * DAY) return 'overdue';
  return i.paidAmount > 0 ? 'partial' : 'pending';
}

export function buildDemoPortfolio(today: Date, seed = 42): DemoPortfolio {
  const rand = mulberry32(seed);
  const year = today.getUTCFullYear();

  const properties = PROPERTIES.map((p, i) => ({ _id: `p${i + 1}`, ...p }));
  const tenants = TENANTS.map((t, i) => ({ _id: `t${i + 1}`, ...t }));

  const leases: Lease[] = [];
  const installments: Installment[] = [];
  const payments: DemoPortfolio['payments'] = [];

  // Seven of eight properties are let; the last one is vacant.
  tenants.forEach((tenant, idx) => {
    const property = properties[idx]!;
    const leaseId = `l${idx + 1}`;
    const dueDay = [1, 5, 10, 5, 15, 1, 20][idx]!;
    const rent = RENTS[idx]!;
    const startDate = new Date(Date.UTC(year - 1, 6 + (idx % 6), 1));
    const endDate = new Date(Date.UTC(startDate.getUTCFullYear() + 2, startDate.getUTCMonth(), 0));

    leases.push({
      _id: leaseId,
      propertyId: property,
      tenantId: tenant,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      monthlyRent: rent,
      dueDay,
      annualIncreasePercent: 33,
      deposit: rent * 2,
      status: 'active',
    });

    // Tenants 3 and 6 are "difficult" payers in the demo.
    const reliability = idx === 2 ? 0.55 : idx === 5 ? 0.7 : 0.95;

    for (let m = 0; m < 12; m++) {
      const dueDate = new Date(Date.UTC(year, m, dueDay));
      // Rent goes up by the agreed rate on the first contract anniversary.
      const anniversary = new Date(Date.UTC(startDate.getUTCFullYear() + 1, startDate.getUTCMonth(), 1));
      const amount = dueDate >= anniversary ? Math.round((rent * 133) / 100) : rent;
      let paidAmount = 0;
      if (dueDate.getTime() <= today.getTime() + 3 * DAY) {
        const r = rand();
        if (r < reliability) paidAmount = amount;
        else if (r < reliability + 0.15) paidAmount = Math.round(amount * 0.5);
        // Older debts are usually settled eventually; keep only a few long-standing ones.
        const ageDays = (today.getTime() - dueDate.getTime()) / DAY;
        if (paidAmount < amount && ageDays > 75 && rand() < 0.65) paidAmount = amount;
        if (paidAmount > 0) {
          const lateDays = Math.floor(rand() * (r < reliability ? 4 : 20));
          const paidAt = new Date(Math.min(dueDate.getTime() + lateDays * DAY, today.getTime()));
          payments.push({ date: paidAt, amount: paidAmount, leaseId });
        }
      }
      const inst = {
        _id: `${leaseId}-${m + 1}`,
        leaseId,
        propertyId: property._id,
        tenantId: tenant._id,
        period: `${year}-${String(m + 1).padStart(2, '0')}`,
        dueDate: dueDate.toISOString(),
        amount,
        paidAmount,
        status: statusOf({ amount, paidAmount, dueDate }, today),
      } satisfies Installment;
      installments.push(inst);
    }
  });

  const expenses: DemoPortfolio['expenses'] = [];
  for (let m = 0; m < 12; m++) {
    const date = new Date(Date.UTC(year, m, 3));
    if (date > today) break;
    expenses.push({ date, amount: properties.length * 120_000, category: 'dues' });
    if (rand() < 0.45) {
      expenses.push({ date: new Date(Date.UTC(year, m, 18)), amount: Math.round((150_000 + rand() * 900_000) / 10_000) * 10_000, category: 'maintenance' });
    }
    if (m === 4 || m === 10) {
      expenses.push({ date: new Date(Date.UTC(year, m, 28)), amount: 1_850_000, category: 'property_tax' });
    }
    if (m === 1) {
      expenses.push({ date: new Date(Date.UTC(year, m, 12)), amount: 960_000, category: 'insurance' });
    }
  }

  return { properties, leases, installments, payments, expenses };
}

export function demoDashboard(p: DemoPortfolio, today: Date): DashboardSummary {
  const period = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, '0')}`;
  const thisMonth = p.installments.filter((i) => i.period === period);
  const overdue = p.installments.filter((i) => i.status === 'overdue');
  const dueSoFar = p.installments.filter((i) => new Date(i.dueDate) <= today);
  const expected = dueSoFar.reduce((s, i) => s + i.amount, 0);
  const collected = dueSoFar.reduce((s, i) => s + Math.min(i.paidAmount, i.amount), 0);
  const active = new Set(p.leases.filter((l) => l.status === 'active').map((l) => l.propertyId._id));

  return {
    properties: p.properties.length,
    activeLeases: active.size,
    occupancyRate: active.size / p.properties.length,
    thisMonth: {
      period,
      expected: thisMonth.reduce((s, i) => s + i.amount, 0),
      collected: thisMonth.reduce((s, i) => s + Math.min(i.paidAmount, i.amount), 0),
    },
    overdue: { count: overdue.length, amount: overdue.reduce((s, i) => s + i.amount - i.paidAmount, 0) },
    collectionRateYtd: expected === 0 ? 1 : collected / expected,
  };
}

export function demoIncomeExpense(p: DemoPortfolio, year: number): IncomeExpenseReport {
  const months = Array.from({ length: 12 }, (_, m) => {
    const key = `${year}-${String(m + 1).padStart(2, '0')}`;
    const inMonth = (d: Date) => d.getUTCFullYear() === year && d.getUTCMonth() === m;
    const income = p.payments.filter((x) => inMonth(x.date)).reduce((s, x) => s + x.amount, 0);
    const expense = p.expenses.filter((x) => inMonth(x.date)).reduce((s, x) => s + x.amount, 0);
    return { month: key, income, expense, net: income - expense };
  });
  const expensesByCategory: Record<string, number> = {};
  for (const e of p.expenses) {
    if (e.date.getUTCFullYear() === year) expensesByCategory[e.category] = (expensesByCategory[e.category] ?? 0) + e.amount;
  }
  const totals = months.reduce(
    (a, r) => ({ income: a.income + r.income, expense: a.expense + r.expense, net: a.net + r.net }),
    { income: 0, expense: 0, net: 0 },
  );
  return { year, months, totals, expensesByCategory };
}

export function demoOverdue(p: DemoPortfolio, today: Date): OverdueItem[] {
  const leaseById = new Map(p.leases.map((l) => [l._id, l]));
  return p.installments
    .filter((i) => i.status === 'overdue')
    .map((i) => {
      const lease = leaseById.get(i.leaseId)!;
      return {
        installmentId: i._id,
        leaseId: i.leaseId,
        tenant: lease.tenantId,
        property: lease.propertyId,
        period: i.period,
        dueDate: i.dueDate,
        outstanding: i.amount - i.paidAmount,
        daysLate: Math.max(0, Math.floor((today.getTime() - new Date(i.dueDate).getTime()) / DAY)),
      };
    })
    .sort((a, b) => b.daysLate - a.daysLate);
}
