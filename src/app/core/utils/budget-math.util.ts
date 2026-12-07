import { BudgetItem } from '../interfaces/budget';

export function roundCents(value: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

export function calculateBudgetItemSubtotal(
  quantity: number,
  billingFactor: number,
  unitPrice: number
): number {
  const q = Number(quantity) || 0;
  const f = Number(billingFactor) || 0;
  const p = Number(unitPrice) || 0;
  return roundCents(q * f * p);
}

export function calculateBudgetTotals(
  items: BudgetItem[],
  deposit: number
): { total: number; deposit: number; balance: number } {
  const rawTotal = (items || []).reduce(
    (sum, item) => sum + (Number(item.budi_subtotal) || 0),
    0
  );
  const total = roundCents(rawTotal);
  const safeDeposit = roundCents(Math.max(0, Math.min(Number(deposit) || 0, total)));
  const balance = roundCents(Math.max(0, total - safeDeposit));

  return {
    total,
    deposit: safeDeposit,
    balance
  };
}

export function formatCurrencyARS(value: number): string {
  const num = roundCents(Number(value) || 0);
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
}
