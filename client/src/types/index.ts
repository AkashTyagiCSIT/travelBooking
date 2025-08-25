export interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
}

export interface Hotel {
  name: string;
  stars: number;
  city: string;
}

export interface Package {
  _id: string;
  title: string;
  slug: string;
  images: string[];
  description: string;
  destinations: string[];
  durationDays: number;
  hotels: Hotel[];
  mealsIncluded: boolean;
  transportOptions: ('bus' | 'train' | 'flight' | 'private-car')[];
  guideAvailable: boolean;
  basePrice: number;
  createdAt: string;
  updatedAt: string;
}

export interface PriceBreakdown {
  base: number;
  transport: number;
  guide: number;
  total: number;
}

export interface Booking {
  _id: string;
  user: User;
  pkg: Package;
  startDate: string;
  travelers: number;
  transport: 'bus' | 'train' | 'flight' | 'private-car';
  guide: boolean;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  priceBreakdown: PriceBreakdown;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  createdAt: string;
  updatedAt: string;
}

export interface Review {
  _id: string;
  user: User;
  pkg: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  booking: string;
  stripeSessionId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  message?: string;
  data?: T;
  error?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
}

export interface BookingFormData {
  packageId: string;
  startDate: string;
  travelers: number;
  transport: 'bus' | 'train' | 'flight' | 'private-car';
  guide: boolean;
}

export interface ReviewFormData {
  packageId: string;
  rating: number;
  comment: string;
}
