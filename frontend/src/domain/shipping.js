// Stryker disable all: The demo enables one intentional mutant per business risk.
export const FREE_SHIPPING_THRESHOLD = 50_000;
export const PRIORITY_SHIPPING_THRESHOLD = 100_000;

// Stryker restore next-line LogicalOperator
export const isInvalidOrderTotal = (orderTotal) => !Number.isFinite(orderTotal) || orderTotal < 0;

// Stryker restore next-line EqualityOperator
export const qualifiesForFreeShipping = (orderTotal) => orderTotal >= FREE_SHIPPING_THRESHOLD;

// Stryker restore next-line LogicalOperator
export const qualifiesForPriorityShipping = (isVip, orderTotal) => isVip || orderTotal >= PRIORITY_SHIPPING_THRESHOLD;

// Stryker restore next-line LogicalOperator
export const canConfirmOrder = (paymentCompleted, stockAvailable) => paymentCompleted && stockAvailable;

export const getShippingQuote = (orderTotal) => {
  if (isInvalidOrderTotal(orderTotal)) {
    return {
      status: "error",
      code: "INVALID_ORDER_TOTAL",
      qualifies: false,
      remaining: null,
      fee: null,
    };
  }

  const qualifies = qualifiesForFreeShipping(orderTotal);
  const remaining = Math.max(FREE_SHIPPING_THRESHOLD - orderTotal, 0);

  return {
    status: qualifies ? "free" : "paid",
    code: null,
    qualifies,
    remaining,
    fee: qualifies ? 0 : 3_000,
  };
};
