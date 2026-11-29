/** Shapes returned by rental-management-api. All amounts are integers in kuruş. */

export type InstallmentStatus = 'pending' | 'partial' | 'paid' | 'overdue';
export type LeaseStatus = 'active' | 'ended' | 'terminated';

export interface PropertyRef {
  _id: string;
  title: string;
  city: string;
  district?: string;
}

export interface TenantRef {
  _id: string;
  fullName: string;
  phone: string;
  email?: string;
}

export interface Installment {
  _id: string;
  leaseId: string;
  propertyId: string;
  tenantId: string;
  period: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  status: InstallmentStatus;
}

export interface Lease {
  _id: string;
  propertyId: PropertyRef;
  tenantId: TenantRef;
  startDate: string;
  endDate: string;
  monthlyRent: number;
  dueDay: number;
  annualIncreasePercent: number;
  deposit: number;
  status: LeaseStatus;
}

export interface OverdueItem {
  installmentId: string;
  leaseId: string;
  tenant: TenantRef;
  property: PropertyRef;
  period: string;
  dueDate: string;
  outstanding: number;
  daysLate: number;
}

export interface DashboardSummary {
  properties: number;
  activeLeases: number;
  occupancyRate: number;
  thisMonth: { period: string; expected: number; collected: number };
  overdue: { count: number; amount: number };
  collectionRateYtd: number;
}

export interface MonthlyRow {
  month: string;
  income: number;
  expense: number;
  net: number;
}

export interface IncomeExpenseReport {
  year: number;
  months: MonthlyRow[];
  totals: { income: number; expense: number; net: number };
  expensesByCategory: Record<string, number>;
}
