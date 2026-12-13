import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Lock,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  createAdminCategory,
  createAdminService,
  deleteAdminBooking,
  deleteAdminService,
  fetchAdminAuthStatus,
  fetchAdminBookings,
  fetchAdminCatalog,
  loginAdmin,
  logoutAdmin,
  setupAdminPassword,
  updateAdminBooking,
  updateAdminCategory,
  updateAdminService,
} from '../api';
import {
  BOOKING_STATUSES,
  type BookingRecord,
  type BookingStatus,
  type ServiceCategory,
  type ServiceItem,
} from '../types';

interface AdminDashboardPageProps {
  adminToken: string | null;
  timeSlots: string[];
  onSetAdminToken: (token: string | null) => void;
  onCatalogUpdated: () => Promise<void>;
}

function statusChipClass(status: BookingStatus): string {
  switch (status) {
    case 'Pending':
      return 'text-amber-700 bg-amber-50 border-amber-200';
    case 'Confirmed':
      return 'text-[#0B1D3A] bg-blue-50 border-blue-200';
    case 'In Progress':
      return 'text-[#EA580C] bg-orange-50 border-orange-200';
    case 'Completed':
      return 'text-emerald-700 bg-emerald-50 border-emerald-200';
    case 'Cancelled':
      return 'text-red-700 bg-red-50 border-red-200';
  }
}

export function AdminDashboardPage({
  adminToken,
  timeSlots,
  onSetAdminToken,
  onCatalogUpdated,
}: AdminDashboardPageProps) {
  const [authChecking, setAuthChecking] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);

  // Login / First-run setup form
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard tabs
  const [section, setSection] = useState<'bookings' | 'catalog'>('bookings');

  // Bookings state
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [counts, setCounts] = useState<Record<BookingStatus, number>>({
    Pending: 0,
    Confirmed: 0,
    'In Progress': 0,
    Completed: 0,
    Cancelled: 0,
  });
  const [totalBookings, setTotalBookings] = useState(0);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Edit booking modal/panel state
  const [editingBooking, setEditingBooking] = useState<BookingRecord | null>(null);
  const [editStatus, setEditStatus] = useState<BookingStatus>('Pending');
  const [editDate, setEditDate] = useState('');
  const [editSlot, setEditSlot] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editArea, setEditArea] = useState('');
  const [editProblem, setEditProblem] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [savingBooking, setSavingBooking] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Catalog state
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loadingCatalog, setLoadingCatalog] = useState(false);

  // New category form
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  // New service form
  const [newSrvCatId, setNewSrvCatId] = useState('mobile-care');
  const [newSrvName, setNewSrvName] = useState('');
  const [newSrvDesc, setNewSrvDesc] = useState('');
  const [newSrvTime, setNewSrvTime] = useState('45–90 mins');
  const [newSrvDoorstep, setNewSrvDoorstep] = useState(true);
  const [creatingSrv, setCreatingSrv] = useState(false);

  // Editing service inline
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editSrvName, setEditSrvName] = useState('');
  const [editSrvDesc, setEditSrvDesc] = useState('');
  const [editSrvTime, setEditSrvTime] = useState('');

  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  function showToast(type: 'success' | 'error', text: string) {
    setToast({ type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3500);
  }

  const refreshAuthStatus = useCallback(async () => {
    setAuthChecking(true);
    try {
      const status = await fetchAdminAuthStatus(adminToken);
      setSetupRequired(status.setupRequired);
      setEnvPasscodeActive(status.envPasscodeActive);
      if (adminToken && !status.authenticated) {
        onSetAdminToken(null);
      }
    } catch {
      setAuthError('Unable to reach server authentication status.');
    } finally {
      setAuthChecking(false);
    }
  }, [adminToken, onSetAdminToken]);

  useEffect(() => {
    void refreshAuthStatus();
  }, [refreshAuthStatus]);

  const loadBookings = useCallback(async () => {
    if (!adminToken) return;
    setLoadingBookings(true);
    try {
      const data = await fetchAdminBookings(adminToken, {
        status: statusFilter,
        categoryId: categoryFilter,
        search: searchQuery.trim(),
      });
      setBookings(data.bookings);
      setTotalBookings(data.total);
      setCounts(data.counts);
    } catch (err) {
      if (err instanceof Error && err.message.includes('authentication')) {
        onSetAdminToken(null);
      } else {
        showToast('error', err instanceof Error ? err.message : 'Failed to load bookings.');
      }
    } finally {
      setLoadingBookings(false);
    }
  }, [adminToken, statusFilter, categoryFilter, searchQuery, onSetAdminToken]);

  const loadCatalog = useCallback(async () => {
    if (!adminToken) return;
    setLoadingCatalog(true);
    try {
      const data = await fetchAdminCatalog(adminToken);
      setCategories(data.categories);
      setServices(data.services);
      if (data.categories.length > 0 && !data.categories.some((c) => c.id === newSrvCatId)) {
        setNewSrvCatId(data.categories[0].id);
      }
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to load catalog.');
    } finally {
      setLoadingCatalog(false);
    }
  }, [adminToken, newSrvCatId]);

  useEffect(() => {
    if (adminToken) {
      void loadBookings();
      void loadCatalog();
    }
  }, [adminToken, loadBookings, loadCatalog]);

  async function handleSetupSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (passwordInput.length < 8) {
      setAuthError('Password must be at least 8 characters long.');
      return;
    }
    if (passwordInput !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await setupAdminPassword(passwordInput);
      onSetAdminToken(res.token);
      setPasswordInput('');
      setConfirmPassword('');
      setSetupRequired(false);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    if (!passwordInput) {
      setAuthError('Enter your admin password.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await loginAdmin(passwordInput);
      onSetAdminToken(res.token);
      setPasswordInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid password.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    if (adminToken) {
      await logoutAdmin(adminToken);
    }
    onSetAdminToken(null);
  }

  async function handleQuickStatusChange(bookingId: string, nextStatus: BookingStatus) {
    if (!adminToken) return;
    try {
      const updated = await updateAdminBooking(adminToken, bookingId, { status: nextStatus });
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)));
      void loadBookings();
      showToast('success', `${bookingId} updated to ${nextStatus}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update status.');
    }
  }

  function openEditModal(booking: BookingRecord) {
    setEditingBooking(booking);
    setEditStatus(booking.status);
    setEditDate(booking.preferredDate);
    setEditSlot(booking.preferredSlot);
    setEditAddress(booking.address);
    setEditArea(booking.areaPincode);
    setEditProblem(booking.problemDescription);
    setEditNotes(booking.adminNotes);
  }

  async function handleSaveBookingEdits(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken || !editingBooking) return;
    setSavingBooking(true);
    try {
      await updateAdminBooking(adminToken, editingBooking.id, {
        status: editStatus,
        preferredDate: editDate,
        preferredSlot: editSlot,
        address: editAddress.trim(),
        areaPincode: editArea.trim(),
        problemDescription: editProblem.trim(),
        adminNotes: editNotes.trim(),
      });
      setEditingBooking(null);
      await loadBookings();
      showToast('success', `Booking ${editingBooking.id} updated.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Unable to save booking details.');
    } finally {
      setSavingBooking(false);
    }
  }

  async function handleDeleteBooking(id: string) {
    if (!adminToken) return;
    try {
      await deleteAdminBooking(adminToken, id);
      setConfirmDeleteId(null);
      await loadBookings();
      showToast('success', `Booking ${id} removed.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete booking.');
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken || newCatName.trim().length < 2) return;
    setCreatingCat(true);
    try {
      await createAdminCategory(adminToken, {
        name: newCatName.trim(),
        description: newCatDesc.trim(),
      });
      setNewCatName('');
      setNewCatDesc('');
      await Promise.all([loadCatalog(), onCatalogUpdated()]);
      showToast('success', 'Service category added.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add category.');
    } finally {
      setCreatingCat(false);
    }
  }

  async function handleToggleCategory(cat: ServiceCategory) {
    if (!adminToken) return;
    try {
      await updateAdminCategory(adminToken, cat.id, { active: !cat.active });
      await Promise.all([loadCatalog(), onCatalogUpdated()]);
      showToast('success', `${cat.name} ${cat.active ? 'hidden' : 'activated'}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update category.');
    }
  }

  async function handleCreateService(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken || newSrvName.trim().length < 2) return;
    setCreatingSrv(true);
    try {
      await createAdminService(adminToken, {
        categoryId: newSrvCatId,
        name: newSrvName.trim(),
        description: newSrvDesc.trim(),
        estimatedTime: newSrvTime.trim() || '45–90 mins',
        doorstepAvailable: newSrvDoorstep,
      });
      setNewSrvName('');
      setNewSrvDesc('');
      await Promise.all([loadCatalog(), onCatalogUpdated()]);
      showToast('success', 'Service added to catalog.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to add service.');
    } finally {
      setCreatingSrv(false);
    }
  }

  async function handleToggleServiceActive(srv: ServiceItem) {
    if (!adminToken) return;
    try {
      await updateAdminService(adminToken, srv.id, { active: !srv.active });
      await Promise.all([loadCatalog(), onCatalogUpdated()]);
      showToast('success', `${srv.name} ${srv.active ? 'paused' : 'activated'}.`);
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update service.');
    }
  }

  async function handleSaveServiceEdit(id: string) {
    if (!adminToken) return;
    try {
      await updateAdminService(adminToken, id, {
        name: editSrvName.trim(),
        description: editSrvDesc.trim(),
        estimatedTime: editSrvTime.trim(),
      });
      setEditingServiceId(null);
      await Promise.all([loadCatalog(), onCatalogUpdated()]);
      showToast('success', 'Service details saved.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to update service.');
    }
  }

  async function handleRemoveService(id: string) {
    if (!adminToken) return;
    try {
      await deleteAdminService(adminToken, id);
      await Promise.all([loadCatalog(), onCatalogUpdated()]);
      showToast('success', 'Service deleted.');
    } catch (err) {
      showToast('error', err instanceof Error ? err.message : 'Failed to delete service.');
    }
  }

  if (authChecking && !adminToken) {
    return (
      <div className="min-h-[70vh] bg-[#F8FAFC] flex items-center justify-center p-6">
        <p className="text-sm text-slate-600">Checking admin session...</p>
      </div>
    );
  }

  // AUTHENTICATION GATE (First-run claim OR standard Login)
  if (!adminToken) {
    return (
      <div className="min-h-[75vh] bg-[#F8FAFC] py-16 px-4 flex items-center justify-center">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-7 sm:p-8">
          <div className="w-11 h-11 rounded-lg bg-[#0B1D3A] text-white flex items-center justify-center mb-5">
            <Lock className="w-5 h-5 text-[#EA580C]" aria-hidden="true" />
          </div>

          {setupRequired ? (
            <>
              <p className="text-xs font-semibold text-[#EA580C]">First-Run Admin Setup</p>
              <h1 className="text-2xl font-extrabold text-[#0B1D3A] mt-1">
                Create Admin Password
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                No admin password has been set yet. Create a strong password (minimum 8 characters) to lock and access the MR ENGINEER Admin Dashboard.
              </p>

              <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="setupPassword"
                    className="block text-xs font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    New Admin Password
                  </label>
                  <input
                    id="setupPassword"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="block text-xs font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Confirm Admin Password
                  </label>
                  <input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Saving Password...' : 'Save Password & Enter Dashboard'}
                </button>
              </form>
            </>
          ) : (
            <>
              <p className="text-xs font-semibold text-[#EA580C]">Protected Staff Portal</p>
              <h1 className="text-2xl font-extrabold text-[#0B1D3A] mt-1">
                MR ENGINEER Admin Login
              </h1>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {envPasscodeActive
                  ? 'Enter the configured ADMIN_PASSCODE secret to manage bookings and service categories.'
                  : 'Sign in with your administrator password to manage bookings and service categories.'}
              </p>

              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                {authError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{authError}</span>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="adminPassword"
                    className="block text-xs font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Admin Password
                  </label>
                  <input
                    id="adminPassword"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                >
                  {authSubmitting ? 'Verifying...' : 'Sign In to Dashboard'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    );
  }

  // AUTHENTICATED ADMIN DASHBOARD
  return (
    <div className="min-h-[80vh] bg-[#F8FAFC] py-8 lg:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Control Bar */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              MR ENGINEER · Operations Console
            </p>
            <h1 className="text-2xl font-extrabold text-[#0B1D3A] mt-0.5">
              Service Bookings &amp; Catalog Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex p-1 bg-slate-100 rounded-lg">
              <button
                type="button"
                onClick={() => setSection('bookings')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  section === 'bookings'
                    ? 'bg-white text-[#0B1D3A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1D3A]'
                }`}
              >
                Bookings ({totalBookings})
              </button>
              <button
                type="button"
                onClick={() => setSection('catalog')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  section === 'catalog'
                    ? 'bg-white text-[#0B1D3A] shadow-sm'
                    : 'text-slate-600 hover:text-[#0B1D3A]'
                }`}
              >
                Categories &amp; Services
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                void loadBookings();
                void loadCatalog();
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B1D3A] border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              Refresh
            </button>

            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </div>

        {toast && (
          <div
            role="status"
            className={`flex items-center gap-2 p-3.5 rounded-lg border text-sm ${
              toast.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* BOOKINGS MANAGEMENT TAB */}
        {section === 'bookings' && (
          <div className="space-y-6">
            {/* Summary Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <p className="text-xs text-slate-500">All Bookings</p>
                <p className="text-2xl font-mono tabular-nums font-bold text-[#0B1D3A] mt-1">
                  {totalBookings}
                </p>
              </div>
              {BOOKING_STATUSES.map((st) => (
                <div key={st} className="bg-white border border-slate-200 rounded-xl p-4">
                  <p className="text-xs text-slate-500">{st}</p>
                  <p className="text-2xl font-mono tabular-nums font-bold text-[#0B1D3A] mt-1">
                    {counts[st]}
                  </p>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search ID, name, mobile, service, or area..."
                  className="w-full pl-9 pr-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="All">All Statuses</option>
                  {BOOKING_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                >
                  <option value="All">All Categories</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Bookings Table */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              {loadingBookings ? (
                <div className="p-8 space-y-3">
                  {[1, 2, 3].map((row) => (
                    <div
                      key={row}
                      className="h-10 bg-slate-100 rounded animate-pulse"
                    />
                  ))}
                </div>
              ) : bookings.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="text-base font-semibold text-[#0B1D3A]">
                    No bookings match your current view.
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    New customer appointments submitted through the website will appear here immediately.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Booking ID</th>
                        <th className="py-3 px-4 font-semibold">Customer</th>
                        <th className="py-3 px-4 font-semibold">Service</th>
                        <th className="py-3 px-4 font-semibold">Appointment</th>
                        <th className="py-3 px-4 font-semibold">Area / Pincode</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {bookings.map((booking) => (
                        <tr key={booking.id} className="hover:bg-slate-50/70 align-top">
                          <td className="py-3.5 px-4 font-mono tabular-nums text-xs font-semibold text-[#0B1D3A] whitespace-nowrap">
                            {booking.id}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-semibold text-[#0B1D3A]">
                              {booking.customerName}
                            </p>
                            <p className="text-xs font-mono tabular-nums text-slate-600 mt-0.5">
                              {booking.mobileNumber}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-[#0B1D3A]">
                              {booking.serviceName}
                            </p>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {booking.categoryName}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <p className="font-mono tabular-nums text-xs font-semibold text-[#0B1D3A]">
                              {booking.preferredDate}
                            </p>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {booking.preferredSlot}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-700 max-w-[200px]">
                            <p className="font-medium text-[#0B1D3A]">{booking.areaPincode}</p>
                            <p className="text-slate-500 truncate" title={booking.address}>
                              {booking.address}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label={`Update status for ${booking.id}`}
                              value={booking.status}
                              onChange={(e) =>
                                void handleQuickStatusChange(
                                  booking.id,
                                  e.target.value as BookingStatus
                                )
                              }
                              className={`px-2.5 py-1 text-xs font-semibold border rounded cursor-pointer focus:outline-none ${statusChipClass(
                                booking.status
                              )}`}
                            >
                              {BOOKING_STATUSES.map((st) => (
                                <option key={st} value={st} className="bg-white text-slate-900">
                                  {st}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(booking)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#0B1D3A] border border-slate-200 hover:bg-slate-100 rounded-md cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                                Details
                              </button>

                              {confirmDeleteId === booking.id ? (
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteBooking(booking.id)}
                                    className="px-2 py-1 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  aria-label={`Delete booking ${booking.id}`}
                                  onClick={() => setConfirmDeleteId(booking.id)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CATEGORIES & SERVICES MANAGEMENT TAB */}
        {section === 'catalog' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Categories Column */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-[#0B1D3A]">Service Categories</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Toggle visibility or add new service divisions.
                </p>

                {loadingCatalog ? (
                  <p className="mt-4 text-sm text-slate-500">Loading categories...</p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="border border-slate-200 rounded-lg p-4 flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-[#0B1D3A]">{cat.name}</p>
                            <span className="text-xs text-slate-500">
                              · {cat.active ? 'Active' : 'Hidden'}
                            </span>
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleToggleCategory(cat)}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-md border shrink-0 cursor-pointer ${
                            cat.active
                              ? 'border-slate-300 text-slate-700 hover:bg-slate-50'
                              : 'border-[#EA580C] text-[#EA580C] hover:bg-orange-50'
                          }`}
                        >
                          {cat.active ? 'Hide' : 'Enable'}
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form
                  onSubmit={handleCreateCategory}
                  className="mt-6 pt-5 border-t border-slate-200 space-y-3"
                >
                  <h3 className="text-sm font-bold text-[#0B1D3A]">Add Category</h3>
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Category name (e.g., Laptop Care)"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                  <input
                    type="text"
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    placeholder="Short category description"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                  <button
                    type="submit"
                    disabled={creatingCat || newCatName.trim().length < 2}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] disabled:opacity-50 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    {creatingCat ? 'Adding...' : 'Add Category'}
                  </button>
                </form>
              </div>
            </div>

            {/* Services Column */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-[#0B1D3A]">Add New Service</h2>
                <form
                  onSubmit={handleCreateService}
                  className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                      Category
                    </label>
                    <select
                      value={newSrvCatId}
                      onChange={(e) => setNewSrvCatId(e.target.value)}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                      Service Name
                    </label>
                    <input
                      type="text"
                      value={newSrvName}
                      onChange={(e) => setNewSrvName(e.target.value)}
                      placeholder="e.g., Inverter Installation"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                      Estimated Time
                    </label>
                    <input
                      type="text"
                      value={newSrvTime}
                      onChange={(e) => setNewSrvTime(e.target.value)}
                      placeholder="e.g., 45–90 mins"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                  <div className="flex items-end pb-2">
                    <label className="inline-flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={newSrvDoorstep}
                        onChange={(e) => setNewSrvDoorstep(e.target.checked)}
                        className="rounded border-slate-300 text-[#EA580C]"
                      />
                      Doorstep available
                    </label>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      value={newSrvDesc}
                      onChange={(e) => setNewSrvDesc(e.target.value)}
                      placeholder="Brief scope of service"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button
                      type="submit"
                      disabled={creatingSrv || newSrvName.trim().length < 2}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-50 rounded-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      {creatingSrv ? 'Adding...' : 'Add Service'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h2 className="text-lg font-bold text-[#0B1D3A] mb-4">
                  All Configured Services ({services.length})
                </h2>
                <div className="space-y-3">
                  {services.map((srv) => {
                    const catName =
                      categories.find((c) => c.id === srv.categoryId)?.name || srv.categoryId;
                    const isEditing = editingServiceId === srv.id;

                    return (
                      <div
                        key={srv.id}
                        className="border border-slate-200 rounded-lg p-4 space-y-3"
                      >
                        {isEditing ? (
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                value={editSrvName}
                                onChange={(e) => setEditSrvName(e.target.value)}
                                className="px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                              />
                              <input
                                type="text"
                                value={editSrvTime}
                                onChange={(e) => setEditSrvTime(e.target.value)}
                                className="px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                              />
                            </div>
                            <input
                              type="text"
                              value={editSrvDesc}
                              onChange={(e) => setEditSrvDesc(e.target.value)}
                              className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-md"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => void handleSaveServiceEdit(srv.id)}
                                className="px-3 py-1.5 text-xs font-semibold text-white bg-[#0B1D3A] rounded-md cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingServiceId(null)}
                                className="px-3 py-1.5 text-xs font-semibold text-slate-600 border border-slate-200 rounded-md cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                <span>{catName}</span>
                                <span aria-hidden="true">·</span>
                                <span>{srv.estimatedTime}</span>
                                <span aria-hidden="true">·</span>
                                <span>{srv.active ? 'Active' : 'Paused'}</span>
                              </div>
                              <p className="text-sm font-bold text-[#0B1D3A] mt-1">
                                {srv.name}
                              </p>
                              <p className="text-xs text-slate-600 mt-0.5">{srv.description}</p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingServiceId(srv.id);
                                  setEditSrvName(srv.name);
                                  setEditSrvDesc(srv.description);
                                  setEditSrvTime(srv.estimatedTime);
                                }}
                                className="px-2.5 py-1.5 text-xs font-semibold text-[#0B1D3A] border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleToggleServiceActive(srv)}
                                className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                              >
                                {srv.active ? 'Pause' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                aria-label={`Delete ${srv.name}`}
                                onClick={() => void handleRemoveService(srv.id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Edit Booking Modal */}
      {editingBooking && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Edit booking ${editingBooking.id}`}
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
        >
          <div className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs font-mono text-slate-500">{editingBooking.id}</p>
                <h2 className="text-xl font-bold text-[#0B1D3A]">
                  {editingBooking.customerName} · {editingBooking.serviceName}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close booking details"
                onClick={() => setEditingBooking(null)}
                className="p-2 text-slate-500 hover:text-[#0B1D3A] rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveBookingEdits} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                    Booking Status
                  </label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as BookingStatus)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {BOOKING_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                    Preferred Date
                  </label>
                  <input
                    type="date"
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                    Time Slot
                  </label>
                  <select
                    value={editSlot}
                    onChange={(e) => setEditSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                    Service Address
                  </label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                    Area / Pincode
                  </label>
                  <input
                    type="text"
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                  Problem Description
                </label>
                <textarea
                  rows={2}
                  value={editProblem}
                  onChange={(e) => setEditProblem(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0B1D3A] mb-1">
                  Coordinator / Technician Notes (visible on booking tracking)
                </label>
                <textarea
                  rows={2}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="e.g., Technician assigned for 2:30 PM arrival"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 border border-slate-300 rounded-lg cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingBooking}
                  className="px-5 py-2 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-lg cursor-pointer"
                >
                  {savingBooking ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
