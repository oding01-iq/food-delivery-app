// Local fixtures used only when EXPO_PUBLIC_USE_MOCK=true. Every value here
// stands in for a backend payload; nothing in this file may be imported by a
// production code path other than through lib/mock/index.ts.
import type {
  AuthSession,
  DriverJob,
  MenuItem,
  MerchantOrder,
  RestaurantSummary,
} from '@/lib/api/types';

export const MOCK_OTP: Record<string, string> = {
  '081100000001': '111111', // customer
  '081100000002': '222222', // merchant
  '081100000003': '333333', // driver
};

export const MOCK_USERS: Record<string, AuthSession['user']> = {
  '081100000001': {
    id: 'usr_customer_1',
    role: 'customer',
    name: 'Ayu',
    phone: '081100000001',
  },
  '081100000002': {
    id: 'usr_merchant_1',
    role: 'merchant',
    name: 'Warung Bu Tini',
    phone: '081100000002',
  },
  '081100000003': {
    id: 'usr_driver_1',
    role: 'driver',
    name: 'Rudi',
    phone: '081100000003',
  },
};

export const MOCK_RESTAURANTS: RestaurantSummary[] = [
  {
    id: 'rst_1',
    name: 'Warung Bu Tini',
    imageUrl: null,
    rating: 4.8,
    etaMinutes: 20,
    deliveryFeeMinor: 8000,
    minOrderMinor: 25000,
    isOpen: true,
  },
  {
    id: 'rst_2',
    name: 'Ayam Geprek Pak Kumis',
    imageUrl: null,
    rating: 4.6,
    etaMinutes: 25,
    deliveryFeeMinor: 10000,
    minOrderMinor: 20000,
    isOpen: true,
  },
  {
    id: 'rst_3',
    name: 'Sate Madura Cak Nur',
    imageUrl: null,
    rating: 4.4,
    etaMinutes: 30,
    deliveryFeeMinor: 12000,
    minOrderMinor: 30000,
    isOpen: false,
  },
];

export const MOCK_MENU: Record<string, MenuItem[]> = {
  rst_1: [
    {
      id: 'itm_1',
      name: 'Nasi Campur Spesial',
      description: 'Rice, chicken, tempeh, vegetables and sambal.',
      priceMinor: 28000,
      imageUrl: null,
      isAvailable: true,
    },
    {
      id: 'itm_2',
      name: 'Ayam Bakar',
      description: 'Grilled chicken with sweet soy glaze.',
      priceMinor: 32000,
      imageUrl: null,
      isAvailable: true,
    },
    {
      id: 'itm_3',
      name: 'Es Teh Manis',
      description: 'Sweet iced tea, 500 ml.',
      priceMinor: 6000,
      imageUrl: null,
      isAvailable: false,
    },
  ],
  rst_2: [
    {
      id: 'itm_4',
      name: 'Geprek Sambal Bawang',
      description: 'Fried chicken smashed with garlic sambal.',
      priceMinor: 25000,
      imageUrl: null,
      isAvailable: true,
    },
  ],
  rst_3: [],
};

export const MOCK_MERCHANT_ORDERS: MerchantOrder[] = [
  {
    id: 'ord_1001',
    code: 'FD-1001',
    status: 'pending',
    createdAt: new Date().toISOString(),
    totalMinor: 66000,
    itemCount: 2,
    customerName: 'Ayu',
  },
  {
    id: 'ord_1002',
    code: 'FD-1002',
    status: 'pending',
    createdAt: new Date().toISOString(),
    totalMinor: 31000,
    itemCount: 1,
    customerName: 'Bima',
  },
];

export const MOCK_DRIVER_JOBS: DriverJob[] = [
  {
    id: 'job_501',
    orderId: 'ord_1001',
    restaurantName: 'Warung Bu Tini',
    dropoffAddress: 'Jl. Merdeka 12, Mataram',
    deliveryFeeMinor: 8000,
    distanceKm: 2.4,
    status: 'ready_for_pickup',
  },
  {
    id: 'job_502',
    orderId: 'ord_1002',
    restaurantName: 'Ayam Geprek Pak Kumis',
    dropoffAddress: 'Jl. Pejanggik 8, Mataram',
    deliveryFeeMinor: 10000,
    distanceKm: 3.1,
    status: 'ready_for_pickup',
  },
];
