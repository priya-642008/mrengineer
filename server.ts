import crypto from 'node:crypto';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  BOOKING_STATUSES,
  PREFERRED_TIME_SLOTS,
  createSlugId,
  generateUniqueBookingId,
  mutateStore,
  readStore,
} from './server/store.ts';
import type { BookingRecord, BookingStatus } from './server/store.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface LoginAttemptBucket {
  count: number;
  resetAt: number;
}

const loginAttempts = new Map<string, LoginAttemptBucket>();
const revokedTokens = new Set<string>();

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

function checkLoginRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const bucket = loginAttempts.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (bucket.count >= 10) {
    return { allowed: false, retryAfterSec: Math.ceil((bucket.resetAt - now) / 1000) };
  }
  return { allowed: true, retryAfterSec: 0 };
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || now >= existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + 15 * 60 * 1000 });
  } else {
    existing.count += 1;
  }
}

function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

function signAdminToken(): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(
    JSON.stringify({
      sub: 'admin',
      jti: crypto.randomBytes(12).toString('hex'),
      exp: expiresAt,
    })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${signature}`, expiresAt };
}

function verifyAdminToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub?: string;
      exp?: number;
    };
    return decoded.sub === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return null;
  }
  return header.slice(7).trim() || null;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

function hashPasswordScrypt(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function safeCompareStrings(a: string, b: string): boolean {
  const digestA = crypto.createHash('sha256').update(a).digest();
  const digestB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(digestA, digestB);
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().slice(0, maxLen);
}

function maskName(name: string): string {
  const trimmed = name.trim();
  if (trimmed.length <= 2) return `${trimmed[0] ?? '*'}*`;
  return `${trimmed.slice(0, 2)}${'*'.repeat(Math.min(trimmed.length - 2, 6))}`;
}

function maskMobile(mobile: string): string {
  if (mobile.length < 4) return '******';
  return `******${mobile.slice(-4)}`;
}

function isValidFutureOrTodayDate(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return false;
  }
  const now = new Date();
  const todayStr = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  return dateStr >= todayStr;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '64kb' }));

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'MR ENGINEER' });
  });

  // Public service catalog
  app.get('/api/catalog', async (_req, res) => {
    try {
      const store = await readStore();
      const categories = store.categories
        .filter((c) => c.active)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const activeCategoryIds = new Set(categories.map((c) => c.id));
      const services = store.services.filter(
        (s) => s.active && activeCategoryIds.has(s.categoryId)
      );
      res.json({
        categories,
        services,
        timeSlots: PREFERRED_TIME_SLOTS,
      });
    } catch {
      res.status(500).json({ error: 'Unable to load service catalog.' });
    }
  });

  // Public booking submission
  app.post('/api/bookings', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const customerName = sanitizeString(body.customerName, 80);
      const mobileRaw = sanitizeString(body.mobileNumber, 20).replace(/\s+/g, '');
      const mobileNumber = mobileRaw.replace(/^\+91/, '');
      const categoryId = sanitizeString(body.categoryId, 64);
      const serviceId = sanitizeString(body.serviceId, 64);
      const address = sanitizeString(body.address, 260);
      const areaPincode = sanitizeString(body.areaPincode, 80);
      const preferredDate = sanitizeString(body.preferredDate, 20);
      const preferredSlot = sanitizeString(body.preferredSlot, 40);
      const problemDescription = sanitizeString(body.problemDescription, 600);

      if (customerName.length < 2) {
        res.status(400).json({ error: 'Please enter your full name (at least 2 characters).' });
        return;
      }
      if (!/^[6-9]\d{9}$/.test(mobileNumber)) {
        res.status(400).json({ error: 'Please enter a valid 10-digit Indian mobile number.' });
        return;
      }
      if (address.length < 8) {
        res.status(400).json({ error: 'Please enter your complete service address in Tiruppur.' });
        return;
      }
      if (areaPincode.length < 3) {
        res.status(400).json({ error: 'Please enter your area or 6-digit pincode.' });
        return;
      }
      if (!isValidFutureOrTodayDate(preferredDate)) {
        res.status(400).json({ error: 'Please choose today or an upcoming appointment date.' });
        return;
      }
      if (!PREFERRED_TIME_SLOTS.includes(preferredSlot)) {
        res.status(400).json({ error: 'Please select a valid appointment time slot.' });
        return;
      }
      if (problemDescription.length < 5) {
        res.status(400).json({ error: 'Please briefly describe the issue (at least 5 characters).' });
        return;
      }

      const created = await mutateStore((store) => {
        const category = store.categories.find((c) => c.id === categoryId && c.active);
        if (!category) {
          throw new Error('INVALID_CATEGORY');
        }
        const service = store.services.find(
          (s) => s.id === serviceId && s.categoryId === category.id && s.active
        );
        if (!service) {
          throw new Error('INVALID_SERVICE');
        }

        const existingIds = new Set(store.bookings.map((b) => b.id));
        const nowIso = new Date().toISOString();
        const booking: BookingRecord = {
          id: generateUniqueBookingId(existingIds),
          customerName,
          mobileNumber,
          categoryId: category.id,
          categoryName: category.name,
          serviceId: service.id,
          serviceName: service.name,
          address,
          areaPincode,
          preferredDate,
          preferredSlot,
          problemDescription,
          status: 'Pending',
          adminNotes: '',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        store.bookings.unshift(booking);
        return booking;
      });

      res.status(201).json({ booking: created });
    } catch (err) {
      if (err instanceof Error && err.message === 'INVALID_CATEGORY') {
        res.status(400).json({ error: 'Selected service category is unavailable.' });
        return;
      }
      if (err instanceof Error && err.message === 'INVALID_SERVICE') {
        res.status(400).json({ error: 'Selected service is unavailable in this category.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create booking. Please try again.' });
    }
  });

  // Customer booking lookup & verified booking history
  app.post('/api/bookings/lookup', async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const bookingId = sanitizeString(body.bookingId, 32).toUpperCase();
      const mobileRaw = sanitizeString(body.mobileNumber, 20).replace(/\s+/g, '');
      const mobileNumber = mobileRaw.replace(/^\+91/, '');

      if (!bookingId) {
        res.status(400).json({ error: 'Enter your Booking ID (e.g., MRE-2026-XXXXXX) to look up your booking.' });
        return;
      }

      const store = await readStore();
      const primary = store.bookings.find((b) => b.id.toUpperCase() === bookingId);
      if (!primary) {
        res.status(404).json({ error: 'No booking found with that Booking ID.' });
        return;
      }

      const verifiedOwner =
        mobileNumber.length > 0 && primary.mobileNumber === mobileNumber;

      if (verifiedOwner) {
        const history = store.bookings
          .filter((b) => b.mobileNumber === mobileNumber)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        res.json({
          verified: true,
          booking: primary,
          history,
        });
        return;
      }

      // Single booking ID receipt check without full phone verification masks street/phone PII
      res.json({
        verified: false,
        booking: {
          id: primary.id,
          customerName: maskName(primary.customerName),
          mobileNumber: maskMobile(primary.mobileNumber),
          categoryName: primary.categoryName,
          serviceName: primary.serviceName,
          areaPincode: primary.areaPincode,
          preferredDate: primary.preferredDate,
          preferredSlot: primary.preferredSlot,
          status: primary.status,
          adminNotes: primary.adminNotes,
          createdAt: primary.createdAt,
          updatedAt: primary.updatedAt,
        },
        history: [],
      });
    } catch {
      res.status(500).json({ error: 'Unable to look up booking right now.' });
    }
  });

  // Admin Auth Status
  app.get('/api/admin/auth/status', async (req, res) => {
    try {
      const envPasscodeActive = Boolean(process.env.ADMIN_PASSCODE?.trim());
      const store = await readStore();
      const setupRequired = !envPasscodeActive && !store.adminAuth;
      const token = extractBearerToken(req);
      const authenticated = Boolean(token && verifyAdminToken(token));
      res.json({ authenticated, setupRequired, envPasscodeActive });
    } catch {
      res.status(500).json({ error: 'Unable to verify admin auth status.' });
    }
  });

  // First-run Admin Setup (only active when ADMIN_PASSCODE env is unset and no hash is stored)
  app.post('/api/admin/auth/setup', async (req, res) => {
    try {
      if (process.env.ADMIN_PASSCODE?.trim()) {
        res.status(403).json({
          error: 'Admin passcode is managed via server environment configuration.',
        });
        return;
      }
      const body = req.body as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      if (password.length < 8 || password.length > 128) {
        res.status(400).json({
          error: 'Admin password must be between 8 and 128 characters.',
        });
        return;
      }

      await mutateStore((store) => {
        if (store.adminAuth) {
          throw new Error('ALREADY_CLAIMED');
        }
        const salt = crypto.randomBytes(16).toString('hex');
        const passwordHash = hashPasswordScrypt(password, salt);
        store.adminAuth = {
          salt,
          passwordHash,
          claimedAt: new Date().toISOString(),
        };
      });

      const session = signAdminToken();
      res.status(201).json({
        token: session.token,
        expiresAt: session.expiresAt,
      });
    } catch (err) {
      if (err instanceof Error && err.message === 'ALREADY_CLAIMED') {
        res.status(409).json({ error: 'Admin access has already been set up. Please log in.' });
        return;
      }
      res.status(500).json({ error: 'Failed to configure admin password.' });
    }
  });

  // Admin Login
  app.post('/api/admin/auth/login', async (req, res) => {
    const ip = getClientIp(req);
    const rate = checkLoginRateLimit(ip);
    if (!rate.allowed) {
      res.status(429).json({
        error: `Too many login attempts. Please try again in ${rate.retryAfterSec} seconds.`,
      });
      return;
    }

    try {
      const body = req.body as Record<string, unknown>;
      const password = typeof body.password === 'string' ? body.password : '';
      if (!password) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const envPasscode = process.env.ADMIN_PASSCODE?.trim();
      const store = await readStore();

      let valid = false;
      if (envPasscode) {
        valid = safeCompareStrings(password, envPasscode);
      } else if (store.adminAuth) {
        const candidateHash = hashPasswordScrypt(password, store.adminAuth.salt);
        const a = Buffer.from(candidateHash, 'hex');
        const b = Buffer.from(store.adminAuth.passwordHash, 'hex');
        valid = a.length === b.length && crypto.timingSafeEqual(a, b);
      } else {
        res.status(409).json({ error: 'Admin password is not configured yet. Complete first-run setup.' });
        return;
      }

      if (!valid) {
        recordFailedLogin(ip);
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }

      clearLoginAttempts(ip);
      const session = signAdminToken();
      res.json({ token: session.token, expiresAt: session.expiresAt });
    } catch {
      res.status(500).json({ error: 'Login failed.' });
    }
  });

  // Admin Logout
  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // Admin: List all bookings + summary counts
  app.get('/api/admin/bookings', requireAdmin, async (req, res) => {
    try {
      const store = await readStore();
      const statusFilter = sanitizeString(req.query.status, 30);
      const categoryFilter = sanitizeString(req.query.categoryId, 64);
      const search = sanitizeString(req.query.search, 80).toLowerCase();

      const counts: Record<BookingStatus, number> = {
        Pending: 0,
        Confirmed: 0,
        'In Progress': 0,
        Completed: 0,
        Cancelled: 0,
      };
      for (const b of store.bookings) {
        if (b.status in counts) {
          counts[b.status] += 1;
        }
      }

      let filtered = [...store.bookings].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      );

      if (statusFilter && statusFilter !== 'All') {
        filtered = filtered.filter((b) => b.status === statusFilter);
      }
      if (categoryFilter && categoryFilter !== 'All') {
        filtered = filtered.filter((b) => b.categoryId === categoryFilter);
      }
      if (search) {
        filtered = filtered.filter(
          (b) =>
            b.id.toLowerCase().includes(search) ||
            b.customerName.toLowerCase().includes(search) ||
            b.mobileNumber.includes(search) ||
            b.serviceName.toLowerCase().includes(search) ||
            b.areaPincode.toLowerCase().includes(search)
        );
      }

      res.json({
        bookings: filtered,
        total: store.bookings.length,
        counts,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load bookings.' });
    }
  });

  // Admin: Update booking status or details
  app.patch('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    try {
      const bookingId = sanitizeString(req.params.id, 32);
      const body = req.body as Record<string, unknown>;

      const updated = await mutateStore((store) => {
        const target = store.bookings.find((b) => b.id === bookingId);
        if (!target) {
          throw new Error('NOT_FOUND');
        }

        if (body.status !== undefined) {
          const nextStatus = sanitizeString(body.status, 30) as BookingStatus;
          if (!BOOKING_STATUSES.includes(nextStatus)) {
            throw new Error('INVALID_STATUS');
          }
          target.status = nextStatus;
        }
        if (body.adminNotes !== undefined) {
          target.adminNotes = sanitizeString(body.adminNotes, 500);
        }
        if (body.preferredDate !== undefined) {
          const nextDate = sanitizeString(body.preferredDate, 20);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
            throw new Error('INVALID_DATE');
          }
          target.preferredDate = nextDate;
        }
        if (body.preferredSlot !== undefined) {
          const nextSlot = sanitizeString(body.preferredSlot, 40);
          if (!PREFERRED_TIME_SLOTS.includes(nextSlot)) {
            throw new Error('INVALID_SLOT');
          }
          target.preferredSlot = nextSlot;
        }
        if (body.address !== undefined) {
          const nextAddr = sanitizeString(body.address, 260);
          if (nextAddr.length < 5) {
            throw new Error('INVALID_ADDRESS');
          }
          target.address = nextAddr;
        }
        if (body.areaPincode !== undefined) {
          const nextArea = sanitizeString(body.areaPincode, 80);
          if (nextArea.length < 3) {
            throw new Error('INVALID_AREA');
          }
          target.areaPincode = nextArea;
        }
        if (body.problemDescription !== undefined) {
          const nextProblem = sanitizeString(body.problemDescription, 600);
          if (nextProblem.length < 3) {
            throw new Error('INVALID_PROBLEM');
          }
          target.problemDescription = nextProblem;
        }

        target.updatedAt = new Date().toISOString();
        return target;
      });

      res.json({ booking: updated });
    } catch (err) {
      if (err instanceof Error) {
        if (err.message === 'NOT_FOUND') {
          res.status(404).json({ error: 'Booking not found.' });
          return;
        }
        if (err.message.startsWith('INVALID_')) {
          res.status(400).json({ error: 'Invalid booking field value provided.' });
          return;
        }
      }
      res.status(500).json({ error: 'Failed to update booking.' });
    }
  });

  // Admin: Delete booking
  app.delete('/api/admin/bookings/:id', requireAdmin, async (req, res) => {
    try {
      const bookingId = sanitizeString(req.params.id, 32);
      await mutateStore((store) => {
        const index = store.bookings.findIndex((b) => b.id === bookingId);
        if (index === -1) {
          throw new Error('NOT_FOUND');
        }
        store.bookings.splice(index, 1);
      });
      res.json({ ok: true });
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Booking not found.' });
        return;
      }
      res.status(500).json({ error: 'Failed to delete booking.' });
    }
  });

  // Admin: Full catalog (including inactive items)
  app.get('/api/admin/catalog', requireAdmin, async (_req, res) => {
    try {
      const store = await readStore();
      res.json({
        categories: [...store.categories].sort((a, b) => a.sortOrder - b.sortOrder),
        services: store.services,
      });
    } catch {
      res.status(500).json({ error: 'Failed to load catalog.' });
    }
  });

  // Admin: Create category
  app.post('/api/admin/categories', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const name = sanitizeString(body.name, 60);
      const description = sanitizeString(body.description, 260);
      if (name.length < 2) {
        res.status(400).json({ error: 'Category name must be at least 2 characters.' });
        return;
      }

      const category = await mutateStore((store) => {
        const existingIds = new Set(store.categories.map((c) => c.id));
        const id = createSlugId(name, existingIds);
        const created = {
          id,
          name,
          slug: id,
          description: description || `${name} services in Tiruppur.`,
          active: true,
          sortOrder: store.categories.length + 1,
        };
        store.categories.push(created);
        return created;
      });
      res.status(201).json({ category });
    } catch {
      res.status(500).json({ error: 'Failed to create category.' });
    }
  });

  // Admin: Update category
  app.patch('/api/admin/categories/:id', requireAdmin, async (req, res) => {
    try {
      const id = sanitizeString(req.params.id, 64);
      const body = req.body as Record<string, unknown>;
      const updated = await mutateStore((store) => {
        const cat = store.categories.find((c) => c.id === id);
        if (!cat) {
          throw new Error('NOT_FOUND');
        }
        if (body.name !== undefined) {
          const nextName = sanitizeString(body.name, 60);
          if (nextName.length < 2) throw new Error('INVALID_NAME');
          cat.name = nextName;
        }
        if (body.description !== undefined) {
          cat.description = sanitizeString(body.description, 260);
        }
        if (typeof body.active === 'boolean') {
          cat.active = body.active;
        }
        return cat;
      });
      res.json({ category: updated });
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Category not found.' });
        return;
      }
      if (err instanceof Error && err.message === 'INVALID_NAME') {
        res.status(400).json({ error: 'Category name must be at least 2 characters.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update category.' });
    }
  });

  // Admin: Create service
  app.post('/api/admin/services', requireAdmin, async (req, res) => {
    try {
      const body = req.body as Record<string, unknown>;
      const categoryId = sanitizeString(body.categoryId, 64);
      const name = sanitizeString(body.name, 80);
      const description = sanitizeString(body.description, 300);
      const estimatedTime = sanitizeString(body.estimatedTime, 40) || '45–90 mins';
      const doorstepAvailable =
        typeof body.doorstepAvailable === 'boolean' ? body.doorstepAvailable : true;

      if (name.length < 2) {
        res.status(400).json({ error: 'Service name must be at least 2 characters.' });
        return;
      }

      const service = await mutateStore((store) => {
        const category = store.categories.find((c) => c.id === categoryId);
        if (!category) {
          throw new Error('INVALID_CATEGORY');
        }
        const existingIds = new Set(store.services.map((s) => s.id));
        const created = {
          id: createSlugId(name, existingIds),
          categoryId,
          name,
          description: description || `${name} in Tiruppur by MR ENGINEER.`,
          estimatedTime,
          doorstepAvailable,
          active: true,
        };
        store.services.push(created);
        return created;
      });

      res.status(201).json({ service });
    } catch (err) {
      if (err instanceof Error && err.message === 'INVALID_CATEGORY') {
        res.status(400).json({ error: 'Valid categoryId is required.' });
        return;
      }
      res.status(500).json({ error: 'Failed to create service.' });
    }
  });

  // Admin: Update service
  app.patch('/api/admin/services/:id', requireAdmin, async (req, res) => {
    try {
      const id = sanitizeString(req.params.id, 64);
      const body = req.body as Record<string, unknown>;
      const updated = await mutateStore((store) => {
        const srv = store.services.find((s) => s.id === id);
        if (!srv) {
          throw new Error('NOT_FOUND');
        }
        if (body.name !== undefined) {
          const nextName = sanitizeString(body.name, 80);
          if (nextName.length < 2) throw new Error('INVALID_NAME');
          srv.name = nextName;
        }
        if (body.description !== undefined) {
          srv.description = sanitizeString(body.description, 300);
        }
        if (body.estimatedTime !== undefined) {
          srv.estimatedTime = sanitizeString(body.estimatedTime, 40) || srv.estimatedTime;
        }
        if (body.categoryId !== undefined) {
          const nextCatId = sanitizeString(body.categoryId, 64);
          if (!store.categories.some((c) => c.id === nextCatId)) {
            throw new Error('INVALID_CATEGORY');
          }
          srv.categoryId = nextCatId;
        }
        if (typeof body.doorstepAvailable === 'boolean') {
          srv.doorstepAvailable = body.doorstepAvailable;
        }
        if (typeof body.active === 'boolean') {
          srv.active = body.active;
        }
        return srv;
      });
      res.json({ service: updated });
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Service not found.' });
        return;
      }
      if (err instanceof Error && err.message.startsWith('INVALID_')) {
        res.status(400).json({ error: 'Invalid service update field.' });
        return;
      }
      res.status(500).json({ error: 'Failed to update service.' });
    }
  });

  // Admin: Delete service
  app.delete('/api/admin/services/:id', requireAdmin, async (req, res) => {
    try {
      const id = sanitizeString(req.params.id, 64);
      await mutateStore((store) => {
        const index = store.services.findIndex((s) => s.id === id);
        if (index === -1) {
          throw new Error('NOT_FOUND');
        }
        store.services.splice(index, 1);
      });
      res.json({ ok: true });
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_FOUND') {
        res.status(404).json({ error: 'Service not found.' });
        return;
      }
      res.status(500).json({ error: 'Failed to delete service.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MR ENGINEER server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
