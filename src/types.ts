export type BookingStatus =
  | 'Pending'
  | 'Confirmed'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export const BOOKING_STATUSES: readonly BookingStatus[] = [
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
  'Cancelled',
];

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  active: boolean;
  sortOrder: number;
}

export interface ServiceItem {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  estimatedTime: string;
  doorstepAvailable: boolean;
  active: boolean;
}

export interface BookingRecord {
  id: string;
  customerName: string;
  mobileNumber: string;
  categoryId: string;
  categoryName: string;
  serviceId: string;
  serviceName: string;
  address: string;
  areaPincode: string;
  preferredDate: string;
  preferredSlot: string;
  problemDescription: string;
  status: BookingStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MaskedBookingLookup {
  id: string;
  customerName: string;
  mobileNumber: string;
  categoryName: string;
  serviceName: string;
  areaPincode: string;
  preferredDate: string;
  preferredSlot: string;
  status: BookingStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export type AppRoute =
  | '/'
  | '/about'
  | '/mobile-repair'
  | '/home-repair'
  | '/doorstep'
  | '/book'
  | '/contact'
  | '/admin';

export const BUSINESS_INFO = {
  name: 'MR ENGINEER',
  tagline: 'Your Trusted Partner for Mobile & Home Care',
  city: 'Tiruppur, Tamil Nadu, India',
  phoneDisplay: '96294 22716',
  phoneTel: '9629422716',
  whatsappNumber: '919629422716',
  emailPlaceholder: 'support@mrengineer-tiruppur.example',
  addressPlaceholder: '[Workshop Street Address], Avinashi Road Area, Tiruppur – 641601, Tamil Nadu',
  hoursPlaceholder: 'Monday – Saturday, 09:00 AM – 08:00 PM (Placeholder Hours)',
} as const;

export const GENERATED_IMAGES = {
  hero: '/src/assets/images/hero_mr_engineer_1797174412009.jpg',
  mobileScreen: '/src/assets/images/mobile_screen_repair_1797174414138.jpg',
  mobileBattery: '/src/assets/images/mobile_battery_repair_1797174413913.jpg',
  homeAc: '/src/assets/images/home_ac_servicing_1797174414376.jpg',
  homeElectrical: '/src/assets/images/home_electrical_plumbing_1797174414474.jpg',
  doorstep: '/src/assets/images/doorstep_service_van_1797174415346.jpg',
} as const;
