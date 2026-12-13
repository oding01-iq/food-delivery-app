// Single place for every path. Paths marked TODO are NOT confirmed by the
// backend contract yet — do not ship a screen that depends on them before the
// exact path, payload and status enum names are confirmed with the backend.
export const endpoints = {
  auth: {
    requestOtp: '/auth/otp/request', // TODO confirm with backend
    verifyOtp: '/auth/otp/verify', // TODO confirm with backend
    me: '/auth/me',
  },
  customer: {
    restaurants: '/restaurants',
    restaurant: (id: string) => `/restaurants/${id}`,
    menu: (id: string) => `/restaurants/${id}/menu`,
    createOrder: '/orders',
    orders: '/orders',
    order: (id: string) => `/orders/${id}`,
  },
  merchant: {
    incomingOrders: '/merchant/orders',
    acceptOrder: (id: string) => `/merchant/orders/${id}/accept`,
    rejectOrder: (id: string) => `/merchant/orders/${id}/reject`,
  },
  driver: {
    availableJobs: '/driver/jobs',
    acceptJob: (id: string) => `/driver/jobs/${id}/accept`,
    updateStatus: (id: string) => `/driver/jobs/${id}/status`,
  },
} as const;

// Order status values are backend-owned. This map only renders labels; the
// truth always comes from the API payload.
export const statusLabel: Record<string, string> = {
  pending: 'Waiting for restaurant',
  accepted: 'Preparing',
  ready_for_pickup: 'Ready for pickup',
  picked_up: 'On the way',
  delivered: 'Delivered',
  rejected: 'Rejected',
  cancelled: 'Cancelled',
};

export function labelForStatus(status: string): string {
  return statusLabel[status] ?? status;
}
