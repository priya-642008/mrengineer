import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';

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

export const PREFERRED_TIME_SLOTS: readonly string[] = [
  '09:00 AM – 11:00 AM',
  '11:00 AM – 01:00 PM',
  '02:00 PM – 04:00 PM',
  '04:00 PM – 06:00 PM',
  '06:00 PM – 08:00 PM',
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

export interface AdminAuthRecord {
  salt: string;
  passwordHash: string;
  claimedAt: string;
}

export interface StoreData {
  categories: ServiceCategory[];
  services: ServiceItem[];
  bookings: BookingRecord[];
  adminAuth: AdminAuthRecord | null;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

function createInitialStore(): StoreData {
  return {
    categories: [
      {
        id: 'mobile-care',
        name: 'Mobile Care',
        slug: 'mobile-care',
        description:
          'Component-level smartphone diagnostics, display replacement, battery service, and software troubleshooting for major Android and iOS devices.',
        active: true,
        sortOrder: 1,
      },
      {
        id: 'home-care',
        name: 'Home Care',
        slug: 'home-care',
        description:
          'Reliable residential electrical, plumbing, appliance servicing, carpentry, painting, and general home maintenance across Tiruppur.',
        active: true,
        sortOrder: 2,
      },
    ],
    services: [
      {
        id: 'mobile-screen-repair',
        categoryId: 'mobile-care',
        name: 'Mobile screen repair',
        description:
          'Cracked glass, dead touch digitizer, vertical lines, or black display replacement with careful frame sealing and touch testing.',
        estimatedTime: '45–90 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'battery-replacement',
        categoryId: 'mobile-care',
        name: 'Battery replacement',
        description:
          'Swollen, fast-draining, or overheating smartphone battery replacement with voltage and charging-cycle verification.',
        estimatedTime: '30–60 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'charging-problems',
        categoryId: 'mobile-care',
        name: 'Charging problems',
        description:
          'Loose Type-C or Lightning port repair, charging IC diagnostics, slow-charging fixes, and connector cleaning.',
        estimatedTime: '45–90 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'speaker-mic-repair',
        categoryId: 'mobile-care',
        name: 'Speaker and microphone repair',
        description:
          'Low call volume, muffled voice pickup, distorted ringer audio, and acoustic mesh cleaning or module replacement.',
        estimatedTime: '45–75 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'camera-repair',
        categoryId: 'mobile-care',
        name: 'Camera repair',
        description:
          'Blurry focus, cracked camera lens glass, rear or front sensor module replacement, and stabilization checks.',
        estimatedTime: '45–90 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'software-issues',
        categoryId: 'mobile-care',
        name: 'Software issues',
        description:
          'Boot-loop recovery, OS updates, storage optimization, app crashes, and safe system troubleshooting.',
        estimatedTime: '30–60 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'complete-mobile-servicing',
        categoryId: 'mobile-care',
        name: 'Complete mobile servicing',
        description:
          'Full multi-point hardware check, internal dust and port cleaning, speaker mesh care, thermal check, and battery health report.',
        estimatedTime: '60–90 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'electrical-repairs',
        categoryId: 'home-care',
        name: 'Electrical repairs',
        description:
          'Switchboard replacement, MCB/RCCB tripping checks, ceiling fan installation, wiring fault tracing, and lighting setup.',
        estimatedTime: '45–120 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'plumbing',
        categoryId: 'home-care',
        name: 'Plumbing',
        description:
          'Tap and mixer repairs, concealed leak detection, drain unclogging, flush tank servicing, and water line fittings.',
        estimatedTime: '45–120 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'ac-servicing',
        categoryId: 'home-care',
        name: 'AC servicing',
        description:
          'Split and window AC foam-jet cleaning, filter wash, drain line flushing, cooling efficiency check, and gas pressure inspection.',
        estimatedTime: '60–90 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'washing-machine-repair',
        categoryId: 'home-care',
        name: 'Washing machine repair',
        description:
          'Front-load and top-load drum noise, water inlet/drain pump faults, spin failure, and control board inspection.',
        estimatedTime: '60–120 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'refrigerator-repair',
        categoryId: 'home-care',
        name: 'Refrigerator repair',
        description:
          'Single-door and double-door cooling loss, thermostat and relay replacement, door gasket checks, and frost build-up fixes.',
        estimatedTime: '60–120 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'carpentry',
        categoryId: 'home-care',
        name: 'Carpentry',
        description:
          'Door hinge alignment, lock and latch fitting, modular cabinet repair, drawer channel replacement, and wooden fixture fixes.',
        estimatedTime: '60–150 mins',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'painting',
        categoryId: 'home-care',
        name: 'Painting',
        description:
          'Interior room touch-ups, damp-patch wall preparation, exterior weather-coat work, and clean protective masking.',
        estimatedTime: 'Scheduled by area',
        doorstepAvailable: true,
        active: true,
      },
      {
        id: 'general-home-maintenance',
        categoryId: 'home-care',
        name: 'General home maintenance',
        description:
          'Curtain rod mounting, wall drilling, water purifier filter help, sealant work, and everyday household handyman tasks.',
        estimatedTime: '45–120 mins',
        doorstepAvailable: true,
        active: true,
      },
    ],
    bookings: [],
    adminAuth: null,
  };
}

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    const initial = createInitialStore();
    return {
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : initial.categories,
      services: Array.isArray(parsed.services) && parsed.services.length > 0 ? parsed.services : initial.services,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      adminAuth: parsed.adminAuth ?? null,
    };
  } catch {
    const initial = createInitialStore();
    await atomicWrite(initial);
    return initial;
  }
}

async function atomicWrite(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = path.resolve(DATA_DIR, `store.${crypto.randomBytes(6).toString('hex')}.tmp`);
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tempPath, STORE_PATH);
}

export async function readStore(): Promise<StoreData> {
  await writeQueue;
  return ensureStoreFile();
}

export async function mutateStore<T>(
  mutator: (draft: StoreData) => Promise<T> | T
): Promise<T> {
  let result!: T;
  const task = writeQueue.then(async () => {
    const current = await ensureStoreFile();
    result = await mutator(current);
    await atomicWrite(current);
  });
  writeQueue = task.catch(() => {});
  await task;
  return result;
}

export function generateUniqueBookingId(existingIds: Set<string>): string {
  const year = new Date().getFullYear();
  const alphabet = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  for (let attempt = 0; attempt < 20; attempt++) {
    const bytes = crypto.randomBytes(6);
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += alphabet[bytes[i] % alphabet.length];
    }
    const candidate = `MRE-${year}-${code}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  return `MRE-${year}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export function createSlugId(input: string, existingIds: Set<string>): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'item';
  if (!existingIds.has(base)) {
    return base;
  }
  return `${base}-${crypto.randomBytes(2).toString('hex')}`;
}
