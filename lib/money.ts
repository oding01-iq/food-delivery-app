import type { Minor } from './api/types';

/** Renders integer minor units. Never pass a float in. */
export function formatMinor(amountMinor: Minor, currency = 'IDR', exponent = 0): string {
  if (!Number.isInteger(amountMinor)) {
    throw new Error(`Money must be an integer in minor units, got ${amountMinor}`);
  }
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amountMinor / 10 ** exponent);
}
