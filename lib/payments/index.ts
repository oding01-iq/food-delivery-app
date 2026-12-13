import type { Minor } from '@/lib/api/types';

/**
 * Payment provider adapter. Phase 1 ships COD only.
 *
 * Adding Midtrans/Xendit later means registering another adapter in
 * PAYMENT_ADAPTERS and letting the backend decide which one is allowed — no
 * checkout screen change and no gateway SDK in the client.
 */
export interface PaymentIntent {
  /** Value sent to the backend as `paymentAdapter` when creating the order. */
  adapter: string;
  label: string;
  description: string;
  /** Whether the customer pays at the door instead of online. */
  payOnDelivery: boolean;
}

export interface PaymentAdapter {
  id: string;
  label: string;
  description: string;
  payOnDelivery: boolean;
  /** False for COD; a gateway adapter returns true and needs a redirect/UI. */
  requiresClientConfirmation: boolean;
  buildIntent(totalMinor: Minor): PaymentIntent;
}

const cod: PaymentAdapter = {
  id: 'cod',
  label: 'Cash on delivery',
  description: 'Pay the driver in cash when your order arrives.',
  payOnDelivery: true,
  requiresClientConfirmation: false,
  buildIntent: (totalMinor: Minor) => ({
    adapter: 'cod',
    label: cod.label,
    description: `${cod.description} Total due ${totalMinor} minor units.`,
    payOnDelivery: true,
  }),
};

const PAYMENT_ADAPTERS: Record<string, PaymentAdapter> = { cod };

/** Adapters the app can offer today. The backend still validates the choice. */
export function availableAdapters(): PaymentAdapter[] {
  return Object.values(PAYMENT_ADAPTERS);
}

export function getAdapter(id: string): PaymentAdapter {
  const adapter = PAYMENT_ADAPTERS[id];
  if (!adapter) {
    throw new Error(`Payment adapter "${id}" is not enabled in this build.`);
  }
  return adapter;
}

export const DEFAULT_ADAPTER_ID = 'cod';
