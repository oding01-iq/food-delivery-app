export type Role = 'customer' | 'merchant' | 'driver';

/** Money is ALWAYS an integer in minor units. Never a float. */
export type Minor = number;

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'INTERNAL'
  | 'NETWORK_ERROR'
  | 'TIMEOUT';

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string; details?: unknown };
}

export interface ApiEnvelope<T> {
  data: T;
}

export interface SessionUser {
  id: string;
  /** Comes from the server only — the client never decides this. */
  role: Role;
  name: string;
  phone: string;
}

export interface AuthSession {
  accessToken: string;
  refreshToken?: string;
  user: SessionUser;
}

export interface RestaurantSummary {
  id: string;
  name: string;
  imageUrl: string | null;
  rating: number;
  etaMinutes: number;
  deliveryFeeMinor: Minor;
  minOrderMinor: Minor;
  isOpen: boolean;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string | null;
  priceMinor: Minor;
  imageUrl: string | null;
  isAvailable: boolean;
}

export interface Order {
  id: string;
  code: string;
  status: string;
  createdAt: string;
  subtotalMinor: Minor;
  deliveryFeeMinor: Minor;
  totalMinor: Minor;
  paymentMethod: string;
}

export interface CreateOrderInput {
  restaurantId: string;
  items: { itemId: string; quantity: number }[];
  paymentAdapter: string;
}

export interface MerchantOrder {
  id: string;
  code: string;
  status: string;
  createdAt: string;
  totalMinor: Minor;
  itemCount: number;
  customerName: string;
}

export interface DriverJob {
  id: string;
  orderId: string;
  restaurantName: string;
  dropoffAddress: string;
  deliveryFeeMinor: Minor;
  distanceKm: number;
  status: string;
}
