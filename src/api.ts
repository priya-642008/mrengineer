import type { BookingRecord, BookingStatus, MaskedBookingLookup, ServiceCategory, ServiceItem } from './types';

export interface CatalogResponse {
  categories: ServiceCategory[];
  services: ServiceItem[];
  timeSlots: string[];
}

export interface CreateBookingPayload {
  customerName: string;
  mobileNumber: string;
  categoryId: string;
  serviceId: string;
  address: string;
  areaPincode: string;
  preferredDate: string;
  preferredSlot: string;
  problemDescription: string;
}

export interface LookupResponse {
  verified: boolean;
  booking: BookingRecord | MaskedBookingLookup;
  history: BookingRecord[];
}

export interface AdminAuthStatus {
  authenticated: boolean;
  setupRequired: boolean;
  envPasscodeActive: boolean;
}

export interface AdminBookingsResponse {
  bookings: BookingRecord[];
  total: number;
  counts: Record<BookingStatus, number>;
}

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : `Request failed with status ${res.status}`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchPublicCatalog(): Promise<CatalogResponse> {
  const res = await fetch('/api/catalog');
  return parseJson<CatalogResponse>(res);
}

export async function createBooking(payload: CreateBookingPayload): Promise<BookingRecord> {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ booking: BookingRecord }>(res);
  return data.booking;
}

export async function lookupBooking(
  bookingId: string,
  mobileNumber?: string
): Promise<LookupResponse> {
  const res = await fetch('/api/bookings/lookup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingId, mobileNumber }),
  });
  return parseJson<LookupResponse>(res);
}

export async function fetchAdminAuthStatus(token: string | null): Promise<AdminAuthStatus> {
  const headers: Record<string, string> = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch('/api/admin/auth/status', { headers });
  return parseJson<AdminAuthStatus>(res);
}

export async function setupAdminPassword(
  password: string
): Promise<{ token: string; expiresAt: number }> {
  const res = await fetch('/api/admin/auth/setup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJson<{ token: string; expiresAt: number }>(res);
}

export async function loginAdmin(
  password: string
): Promise<{ token: string; expiresAt: number }> {
  const res = await fetch('/api/admin/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  return parseJson<{ token: string; expiresAt: number }>(res);
}

export async function logoutAdmin(token: string): Promise<void> {
  await fetch('/api/admin/auth/logout', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
  }).catch(() => {});
}

export async function fetchAdminBookings(
  token: string,
  params?: { status?: string; categoryId?: string; search?: string }
): Promise<AdminBookingsResponse> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  if (params?.categoryId) query.set('categoryId', params.categoryId);
  if (params?.search) query.set('search', params.search);
  const qs = query.toString();
  const res = await fetch(`/api/admin/bookings${qs ? `?${qs}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<AdminBookingsResponse>(res);
}

export async function updateAdminBooking(
  token: string,
  id: string,
  patch: Partial<
    Pick<
      BookingRecord,
      | 'status'
      | 'adminNotes'
      | 'preferredDate'
      | 'preferredSlot'
      | 'address'
      | 'areaPincode'
      | 'problemDescription'
    >
  >
): Promise<BookingRecord> {
  const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ booking: BookingRecord }>(res);
  return data.booking;
}

export async function deleteAdminBooking(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/bookings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ ok: boolean }>(res);
}

export async function fetchAdminCatalog(token: string): Promise<{
  categories: ServiceCategory[];
  services: ServiceItem[];
}> {
  const res = await fetch('/api/admin/catalog', {
    headers: { Authorization: `Bearer ${token}` },
  });
  return parseJson<{ categories: ServiceCategory[]; services: ServiceItem[] }>(res);
}

export async function createAdminCategory(
  token: string,
  payload: { name: string; description: string }
): Promise<ServiceCategory> {
  const res = await fetch('/api/admin/categories', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ category: ServiceCategory }>(res);
  return data.category;
}

export async function updateAdminCategory(
  token: string,
  id: string,
  patch: Partial<Pick<ServiceCategory, 'name' | 'description' | 'active'>>
): Promise<ServiceCategory> {
  const res = await fetch(`/api/admin/categories/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ category: ServiceCategory }>(res);
  return data.category;
}

export async function createAdminService(
  token: string,
  payload: {
    categoryId: string;
    name: string;
    description: string;
    estimatedTime: string;
    doorstepAvailable: boolean;
  }
): Promise<ServiceItem> {
  const res = await fetch('/api/admin/services', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  const data = await parseJson<{ service: ServiceItem }>(res);
  return data.service;
}

export async function updateAdminService(
  token: string,
  id: string,
  patch: Partial<
    Pick<
      ServiceItem,
      'categoryId' | 'name' | 'description' | 'estimatedTime' | 'doorstepAvailable' | 'active'
    >
  >
): Promise<ServiceItem> {
  const res = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(patch),
  });
  const data = await parseJson<{ service: ServiceItem }>(res);
  return data.service;
}

export async function deleteAdminService(token: string, id: string): Promise<void> {
  const res = await fetch(`/api/admin/services/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  await parseJson<{ ok: boolean }>(res);
}
