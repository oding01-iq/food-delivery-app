import { useSyncExternalStore } from 'react';
import type { MenuItem, Minor } from '../api/types';

export type CartLine = {
  itemId: string;
  name: string;
  priceMinor: Minor;
  quantity: number;
};

export type CartState = {
  restaurantId: string | null;
  restaurantName: string | null;
  lines: CartLine[];
};

export type AddResult = 'added' | 'different_restaurant';

const EMPTY: CartState = { restaurantId: null, restaurantName: null, lines: [] };

let state: CartState = EMPTY;
const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot(): CartState {
  return state;
}

/**
 * One cart per restaurant, on purpose: an order is created against a single
 * restaurantId, so mixing restaurants would produce an order the backend must
 * reject. Callers check canAddFrom() before offering "add to cart".
 */
export function canAddFrom(restaurantId: string): boolean {
  return state.restaurantId === null || state.restaurantId === restaurantId;
}

export function addItem(restaurantId: string, restaurantName: string, item: MenuItem): AddResult {
  if (!canAddFrom(restaurantId)) return 'different_restaurant';
  const existing = state.lines.find((line) => line.itemId === item.id);
  const lines = existing
    ? state.lines.map((line) =>
        line.itemId === item.id ? { ...line, quantity: line.quantity + 1 } : line,
      )
    : [...state.lines, { itemId: item.id, name: item.name, priceMinor: item.priceMinor, quantity: 1 }];
  state = { restaurantId, restaurantName, lines };
  emit();
  return 'added';
}

export function setQuantity(itemId: string, quantity: number): void {
  const lines =
    quantity <= 0
      ? state.lines.filter((line) => line.itemId !== itemId)
      : state.lines.map((line) => (line.itemId === itemId ? { ...line, quantity } : line));
  state = lines.length === 0 ? EMPTY : { ...state, lines };
  emit();
}

export function clear(): void {
  state = EMPTY;
  emit();
}

/** Integer minor units only — never build a price here, only sum the API's prices. */
export function subtotalMinor(cart: CartState): Minor {
  return cart.lines.reduce((sum, line) => sum + line.priceMinor * line.quantity, 0);
}

export function itemCount(cart: CartState): number {
  return cart.lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function useCart(): CartState {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export { EMPTY as EMPTY_CART };
