export interface PrimeCheckoutIntent {
  directCheckout: boolean;
  prefillCode?: string;
}

let pendingIntent: PrimeCheckoutIntent | null = null;

/**
 * Marks that the global PrimeModal should open directly on the
 * coupon-validation checkout step when `setActiveModal('prime')` is triggered.
 */
export function requestPrimeCouponCheckout(prefillCode?: string): void {
  pendingIntent = {
    directCheckout: true,
    prefillCode,
  };
}

export function consumePrimeCheckoutIntent(): PrimeCheckoutIntent | null {
  const current = pendingIntent;
  pendingIntent = null;
  return current;
}
