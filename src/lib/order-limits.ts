export const DEFAULT_MINIMUM_ORDER_AMOUNT = 100;
export const DEFAULT_MAXIMUM_ORDER_AMOUNT = 50_000;
export const MAXIMUM_CONFIGURABLE_ORDER_AMOUNT = 1_000_000;

export type OrderLimits = {
  minimumOrderAmount: number;
  maximumOrderAmount: number;
};

export type OrderLimitViolation = {
  code: 'ORDER_BELOW_MINIMUM' | 'ORDER_ABOVE_MAXIMUM';
  limit: number;
  difference: number;
};

export class OrderLimitError extends Error {
  constructor(readonly violation: OrderLimitViolation) {
    super(violation.code);
    this.name = 'OrderLimitError';
  }
}

function toCents(amount: number) {
  return Math.round(amount * 100);
}

export function getOrderLimitViolation(total: number, limits: OrderLimits): OrderLimitViolation | null {
  const totalCents = toCents(total);
  const minimumCents = toCents(limits.minimumOrderAmount);
  const maximumCents = toCents(limits.maximumOrderAmount);

  if (totalCents < minimumCents) {
    return {
      code: 'ORDER_BELOW_MINIMUM',
      limit: limits.minimumOrderAmount,
      difference: (minimumCents - totalCents) / 100,
    };
  }
  if (totalCents > maximumCents) {
    return {
      code: 'ORDER_ABOVE_MAXIMUM',
      limit: limits.maximumOrderAmount,
      difference: (totalCents - maximumCents) / 100,
    };
  }
  return null;
}
