import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  History,
  MapPin,
  Phone,
  Search,
  Wrench,
} from 'lucide-react';
import { createBooking, lookupBooking, type LookupResponse } from '../api';
import {
  BUSINESS_INFO,
  type BookingRecord,
  type BookingStatus,
  type ServiceCategory,
  type ServiceItem,
} from '../types';

interface BookingPageProps {
  categories: ServiceCategory[];
  services: ServiceItem[];
  timeSlots: string[];
  initialCategoryId?: string;
  initialServiceId?: string;
  recentSessionBookings: BookingRecord[];
  onBookingCreated: (booking: BookingRecord) => void;
}

interface FormErrors {
  customerName?: string;
  mobileNumber?: string;
  categoryId?: string;
  serviceId?: string;
  address?: string;
  areaPincode?: string;
  preferredDate?: string;
  preferredSlot?: string;
  problemDescription?: string;
}

function getTodayDateString(): string {
  const now = new Date();
  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
}

function getStatusTextStyle(status: BookingStatus): string {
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

export function BookingPage({
  categories,
  services,
  timeSlots,
  initialCategoryId,
  initialServiceId,
  recentSessionBookings,
  onBookingCreated,
}: BookingPageProps) {
  const [activeTab, setActiveTab] = useState<'book' | 'track'>('book');
  const [confirmedBooking, setConfirmedBooking] = useState<BookingRecord | null>(null);
  const [copiedId, setCopiedId] = useState(false);

  const defaultCatId =
    initialCategoryId && categories.some((c) => c.id === initialCategoryId)
      ? initialCategoryId
      : categories[0]?.id ?? '';

  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [categoryId, setCategoryId] = useState(defaultCatId);
  const [serviceId, setServiceId] = useState('');
  const [address, setAddress] = useState('');
  const [areaPincode, setAreaPincode] = useState('');
  const [preferredDate, setPreferredDate] = useState(getTodayDateString());
  const [preferredSlot, setPreferredSlot] = useState(timeSlots[0] ?? '');
  const [problemDescription, setProblemDescription] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Track / History state
  const [trackBookingId, setTrackBookingId] = useState('');
  const [trackMobile, setTrackMobile] = useState('');
  const [lookupResult, setLookupResult] = useState<LookupResponse | null>(null);
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  const availableServices = useMemo(
    () => services.filter((s) => s.categoryId === categoryId),
    [services, categoryId]
  );

  useEffect(() => {
    if (initialCategoryId && categories.some((c) => c.id === initialCategoryId)) {
      setCategoryId(initialCategoryId);
    } else if (!categoryId && categories[0]) {
      setCategoryId(categories[0].id);
    }
  }, [initialCategoryId, categories, categoryId]);

  useEffect(() => {
    if (initialServiceId && availableServices.some((s) => s.id === initialServiceId)) {
      setServiceId(initialServiceId);
      return;
    }
    if (!availableServices.some((s) => s.id === serviceId)) {
      setServiceId(availableServices[0]?.id ?? '');
    }
  }, [initialServiceId, availableServices, serviceId]);

  useEffect(() => {
    if (!preferredSlot && timeSlots[0]) {
      setPreferredSlot(timeSlots[0]);
    }
  }, [timeSlots, preferredSlot]);

  function validateForm(): FormErrors {
    const errors: FormErrors = {};
    const cleanPhone = mobileNumber.replace(/\s+/g, '').replace(/^\+91/, '');
    if (customerName.trim().length < 2) {
      errors.customerName = 'Enter your full name (at least 2 characters).';
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.mobileNumber = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!categoryId) {
      errors.categoryId = 'Select a service category.';
    }
    if (!serviceId) {
      errors.serviceId = 'Select a specific service.';
    }
    if (address.trim().length < 8) {
      errors.address = 'Enter your complete house/flat number and street address.';
    }
    if (areaPincode.trim().length < 3) {
      errors.areaPincode = 'Enter your Tiruppur locality and 6-digit pincode.';
    }
    if (!preferredDate || preferredDate < getTodayDateString()) {
      errors.preferredDate = 'Select today or a future date.';
    }
    if (!preferredSlot) {
      errors.preferredSlot = 'Choose a preferred time slot.';
    }
    if (problemDescription.trim().length < 5) {
      errors.problemDescription = 'Describe the issue briefly (at least 5 characters).';
    }
    return errors;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitError('');
    const errors = validateForm();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const cleanPhone = mobileNumber.replace(/\s+/g, '').replace(/^\+91/, '');
      const booking = await createBooking({
        customerName: customerName.trim(),
        mobileNumber: cleanPhone,
        categoryId,
        serviceId,
        address: address.trim(),
        areaPincode: areaPincode.trim(),
        preferredDate,
        preferredSlot,
        problemDescription: problemDescription.trim(),
      });
      setConfirmedBooking(booking);
      onBookingCreated(booking);
      setTrackBookingId(booking.id);
      setTrackMobile(booking.mobileNumber);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to submit booking. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLookup(e?: React.FormEvent, overrideId?: string, overridePhone?: string) {
    if (e) e.preventDefault();
    const idToSearch = (overrideId ?? trackBookingId).trim().toUpperCase();
    const phoneToSearch = (overridePhone ?? trackMobile).replace(/\s+/g, '').replace(/^\+91/, '');
    if (!idToSearch) {
      setLookupError('Please enter your Booking ID (e.g., MRE-2026-XXXXXX).');
      return;
    }
    setLookupError('');
    setLookingUp(true);
    try {
      const result = await lookupBooking(idToSearch, phoneToSearch || undefined);
      setLookupResult(result);
    } catch (err) {
      setLookupResult(null);
      setLookupError(err instanceof Error ? err.message : 'Booking lookup failed.');
    } finally {
      setLookingUp(false);
    }
  }

  async function copyBookingId(id: string) {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  function resetForAnotherBooking() {
    setConfirmedBooking(null);
    setProblemDescription('');
    setFieldErrors({});
    setSubmitError('');
  }

  const workflowStages: BookingStatus[] = ['Pending', 'Confirmed', 'In Progress', 'Completed'];

  return (
    <div className="bg-[#F8FAFC] min-h-[75vh] py-12 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Segmented Switch */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-semibold text-[#EA580C]">
              Online Appointment Scheduler
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1D3A] mt-1.5">
              Book a Service or Track Status
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Schedule Mobile Care or Home Care in Tiruppur and receive a unique Booking ID immediately.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Booking modes"
            className="inline-flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg self-start md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'book'}
              onClick={() => setActiveTab('book')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'book'
                  ? 'bg-white text-[#0B1D3A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1D3A]'
              }`}
            >
              Schedule a Service
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'track'}
              onClick={() => setActiveTab('track')}
              className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'track'
                  ? 'bg-white text-[#0B1D3A] shadow-sm'
                  : 'text-slate-600 hover:text-[#0B1D3A]'
              }`}
            >
              Track &amp; History
            </button>
          </div>
        </div>

        {/* BOOKING CONFIRMATION VIEW */}
        {activeTab === 'book' && confirmedBooking && (
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div className="flex items-start gap-3.5">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-emerald-700">
                    Appointment Request Saved
                  </p>
                  <h2 className="text-2xl font-bold text-[#0B1D3A] mt-0.5">
                    Booking Confirmed in Queue
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Save your Booking ID below to track technician assignment and service updates.
                  </p>
                </div>
              </div>

              <div className="bg-[#0B1D3A] text-white rounded-lg px-4 py-3 flex items-center justify-between gap-4 shrink-0">
                <div>
                  <p className="text-[11px] text-slate-300">Booking ID</p>
                  <p className="text-lg font-mono tabular-nums font-bold tracking-wide text-white">
                    {confirmedBooking.id}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyBookingId(confirmedBooking.id)}
                  className="p-2 rounded-md bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                  aria-label="Copy Booking ID"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
            </div>

            {copiedId && (
              <p className="mt-3 text-xs font-medium text-emerald-700">
                Booking ID copied to clipboard.
              </p>
            )}

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-3 bg-[#F8FAFC] border border-slate-200 rounded-lg p-5">
                <h3 className="text-xs font-semibold text-slate-500">Customer &amp; Location</h3>
                <div>
                  <p className="text-xs text-slate-500">Customer Name</p>
                  <p className="font-semibold text-[#0B1D3A]">{confirmedBooking.customerName}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Mobile Number</p>
                  <p className="font-mono tabular-nums font-semibold text-[#0B1D3A]">
                    {confirmedBooking.mobileNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Service Address</p>
                  <p className="text-slate-800">{confirmedBooking.address}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Area / Pincode</p>
                  <p className="text-slate-800">{confirmedBooking.areaPincode}</p>
                </div>
              </div>

              <div className="space-y-3 bg-[#F8FAFC] border border-slate-200 rounded-lg p-5">
                <h3 className="text-xs font-semibold text-slate-500">Service &amp; Schedule</h3>
                <div>
                  <p className="text-xs text-slate-500">Category &amp; Service</p>
                  <p className="font-semibold text-[#0B1D3A]">
                    {confirmedBooking.categoryName} · {confirmedBooking.serviceName}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <p className="text-xs text-slate-500">Preferred Date</p>
                    <p className="font-mono tabular-nums font-semibold text-[#0B1D3A]">
                      {confirmedBooking.preferredDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Time Slot</p>
                    <p className="font-medium text-[#0B1D3A]">{confirmedBooking.preferredSlot}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Current Status</p>
                  <span
                    className={`inline-block mt-1 px-2.5 py-0.5 text-xs font-semibold border rounded ${getStatusTextStyle(
                      confirmedBooking.status
                    )}`}
                  >
                    {confirmedBooking.status}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Problem Description</p>
                  <p className="text-slate-800">{confirmedBooking.problemDescription}</p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('track');
                    void handleLookup(undefined, confirmedBooking.id, confirmedBooking.mobileNumber);
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors cursor-pointer"
                >
                  View in Track &amp; History
                </button>
                <button
                  type="button"
                  onClick={resetForAnotherBooking}
                  className="px-5 py-2.5 text-sm font-semibold text-[#0B1D3A] border border-slate-300 hover:border-[#0B1D3A] rounded-lg transition-colors cursor-pointer"
                >
                  Book Another Service
                </button>
              </div>

              <a
                href={`tel:${BUSINESS_INFO.phoneTel}`}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#EA580C] hover:text-[#C2410C]"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Need urgent update? Call {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        )}

        {/* BOOKING FORM VIEW */}
        {activeTab === 'book' && !confirmedBooking && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
            >
              {submitError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{submitError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="customerName"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Customer Name
                  </label>
                  <input
                    id="customerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g., Karthik Sundaram"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  />
                  {fieldErrors.customerName && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.customerName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="mobileNumber"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Mobile Number (10 digits)
                  </label>
                  <input
                    id="mobileNumber"
                    type="tel"
                    inputMode="numeric"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g., 9876543210"
                    maxLength={14}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  />
                  {fieldErrors.mobileNumber && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.mobileNumber}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label
                    htmlFor="categoryId"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Service Category
                  </label>
                  <select
                    id="categoryId"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.categoryId && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.categoryId}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="serviceId"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Specific Service
                  </label>
                  <select
                    id="serviceId"
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  >
                    {availableServices.map((srv) => (
                      <option key={srv.id} value={srv.id}>
                        {srv.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.serviceId && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.serviceId}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="address"
                  className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                >
                  Complete Service Address
                </label>
                <input
                  id="address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Door No., Street Name, Landmark, Tiruppur"
                  maxLength={250}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                />
                {fieldErrors.address && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.address}</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label
                    htmlFor="areaPincode"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Area / Pincode
                  </label>
                  <input
                    id="areaPincode"
                    type="text"
                    value={areaPincode}
                    onChange={(e) => setAreaPincode(e.target.value)}
                    placeholder="e.g., Avinashi Rd, 641602"
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  />
                  {fieldErrors.areaPincode && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.areaPincode}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="preferredDate"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Preferred Date
                  </label>
                  <input
                    id="preferredDate"
                    type="date"
                    min={getTodayDateString()}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  />
                  {fieldErrors.preferredDate && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.preferredDate}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="preferredSlot"
                    className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Preferred Time Slot
                  </label>
                  <select
                    id="preferredSlot"
                    value={preferredSlot}
                    onChange={(e) => setPreferredSlot(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                  >
                    {timeSlots.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.preferredSlot && (
                    <p className="mt-1 text-xs text-red-600">{fieldErrors.preferredSlot}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="problemDescription"
                  className="block text-sm font-semibold text-[#0B1D3A] mb-1.5"
                >
                  Problem Description
                </label>
                <textarea
                  id="problemDescription"
                  rows={4}
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  placeholder="Include mobile brand/model or home appliance issue details so our technician brings the right tools."
                  maxLength={600}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C] focus:ring-1 focus:ring-[#EA580C]"
                />
                {fieldErrors.problemDescription && (
                  <p className="mt-1 text-xs text-red-600">{fieldErrors.problemDescription}</p>
                )}
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {submitting ? 'Submitting Booking...' : 'Confirm & Generate Booking ID'}
                </button>
                <p className="text-xs text-slate-500">
                  No advance payment required online.
                </p>
              </div>
            </form>

            {/* Right Sidebar Info */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="bg-[#0B1D3A] text-white rounded-xl p-6 space-y-4">
                <h2 className="text-lg font-bold">What Happens Next</h2>
                <div className="space-y-3 text-sm text-slate-300">
                  <p className="flex items-start gap-2.5">
                    <FileText className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>A unique Booking ID is created and saved immediately.</span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Calendar className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Our Tiruppur team confirms your appointment slot via phone.</span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Wrench className="w-4 h-4 text-[#EA580C] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>Track progress anytime from Pending to Completed.</span>
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
                <h3 className="text-sm font-bold text-[#0B1D3A]">Need Help Booking?</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Speak directly with MR ENGINEER in Tiruppur for urgent repairs or special appliance enquiries.
                </p>
                <div className="pt-1 flex flex-col gap-2">
                  <a
                    href={`tel:${BUSINESS_INFO.phoneTel}`}
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#EA580C]" aria-hidden="true" />
                    Call {BUSINESS_INFO.phoneDisplay}
                  </a>
                  <a
                    href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
                      'Hello MR ENGINEER, I need help scheduling a service booking.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-[#0B1D3A] border border-slate-300 hover:border-[#0B1D3A] rounded-lg transition-colors"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </aside>
          </div>
        )}

        {/* TRACK & BOOKING HISTORY TAB */}
        {activeTab === 'track' && (
          <div className="space-y-6">
            <form
              onSubmit={(e) => void handleLookup(e)}
              className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
            >
              <h2 className="text-lg font-bold text-[#0B1D3A]">
                Check Booking Status &amp; Customer History
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Enter your Booking ID to check live status. Include your 10-digit mobile number to verify ownership and view your full booking history.
              </p>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="trackBookingId"
                    className="block text-xs font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Booking ID
                  </label>
                  <input
                    id="trackBookingId"
                    type="text"
                    value={trackBookingId}
                    onChange={(e) => setTrackBookingId(e.target.value)}
                    placeholder="e.g., MRE-2026-XXXXXX"
                    className="w-full px-3.5 py-2.5 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div className="sm:col-span-4">
                  <label
                    htmlFor="trackMobile"
                    className="block text-xs font-semibold text-[#0B1D3A] mb-1.5"
                  >
                    Mobile Number (for full history)
                  </label>
                  <input
                    id="trackMobile"
                    type="tel"
                    inputMode="numeric"
                    value={trackMobile}
                    onChange={(e) => setTrackMobile(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full px-3.5 py-2.5 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-[#EA580C]"
                  />
                </div>
                <div className="sm:col-span-3">
                  <button
                    type="submit"
                    disabled={lookingUp}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] disabled:opacity-60 rounded-lg transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4" aria-hidden="true" />
                    {lookingUp ? 'Searching...' : 'Look Up'}
                  </button>
                </div>
              </div>

              {lookupError && (
                <div
                  role="alert"
                  className="mt-4 flex items-center gap-2 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{lookupError}</span>
                </div>
              )}

              {recentSessionBookings.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <p className="text-xs font-medium text-slate-500 mb-2">
                    Recent bookings from this session:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {recentSessionBookings.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setTrackBookingId(b.id);
                          setTrackMobile(b.mobileNumber);
                          void handleLookup(undefined, b.id, b.mobileNumber);
                        }}
                        className="px-3 py-1.5 text-xs font-mono font-semibold text-[#0B1D3A] bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
                      >
                        {b.id} · {b.serviceName}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </form>

            {lookupResult && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-mono text-slate-500">
                      {lookupResult.booking.id}
                    </p>
                    <h3 className="text-xl font-bold text-[#0B1D3A] mt-0.5">
                      {lookupResult.booking.categoryName} · {lookupResult.booking.serviceName}
                    </h3>
                  </div>
                  <span
                    className={`self-start sm:self-auto px-3 py-1 text-xs font-semibold border rounded ${getStatusTextStyle(
                      lookupResult.booking.status
                    )}`}
                  >
                    {lookupResult.booking.status}
                  </span>
                </div>

                {/* Progress Track */}
                {lookupResult.booking.status !== 'Cancelled' ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {workflowStages.map((stage, idx) => {
                      const currentIdx = workflowStages.indexOf(lookupResult.booking.status);
                      const reached = idx <= currentIdx;
                      return (
                        <div
                          key={stage}
                          className={`border rounded-lg p-3 ${
                            reached
                              ? 'border-[#0B1D3A] bg-[#0B1D3A] text-white'
                              : 'border-slate-200 bg-[#F8FAFC] text-slate-500'
                          }`}
                        >
                          <p className="text-[11px] font-mono opacity-80">
                            Step {idx + 1}
                          </p>
                          <p className="text-sm font-semibold mt-0.5">{stage}</p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-800">
                    This booking has been marked as Cancelled. Contact {BUSINESS_INFO.phoneDisplay} if you would like to reschedule.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm bg-[#F8FAFC] border border-slate-200 rounded-lg p-5">
                  <div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      Scheduled Slot
                    </p>
                    <p className="font-mono tabular-nums font-semibold text-[#0B1D3A] mt-1">
                      {lookupResult.booking.preferredDate}
                    </p>
                    <p className="text-xs text-slate-700 mt-0.5">
                      {lookupResult.booking.preferredSlot}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      Tiruppur Area
                    </p>
                    <p className="font-semibold text-[#0B1D3A] mt-1">
                      {lookupResult.booking.areaPincode}
                    </p>
                    {'address' in lookupResult.booking && (
                      <p className="text-xs text-slate-600 mt-0.5">
                        {lookupResult.booking.address}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">Customer</p>
                    <p className="font-semibold text-[#0B1D3A] mt-1">
                      {lookupResult.booking.customerName}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-600 mt-0.5">
                      {lookupResult.booking.mobileNumber}
                    </p>
                  </div>
                </div>

                {lookupResult.booking.adminNotes && (
                  <div className="border border-slate-200 rounded-lg p-4 bg-white">
                    <p className="text-xs font-semibold text-slate-500">Service Coordinator Note</p>
                    <p className="mt-1 text-sm text-[#0B1D3A]">
                      {lookupResult.booking.adminNotes}
                    </p>
                  </div>
                )}

                {lookupResult.verified && lookupResult.history.length > 0 && (
                  <div className="pt-4 border-t border-slate-200">
                    <div className="flex items-center gap-2 mb-3">
                      <History className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                      <h4 className="text-sm font-bold text-[#0B1D3A]">
                        Verified Customer Booking History ({lookupResult.history.length})
                      </h4>
                    </div>
                    <div className="overflow-x-auto border border-slate-200 rounded-lg">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-[#F8FAFC] border-b border-slate-200 text-xs text-slate-600">
                          <tr>
                            <th className="py-2.5 px-4 font-semibold">Booking ID</th>
                            <th className="py-2.5 px-4 font-semibold">Service</th>
                            <th className="py-2.5 px-4 font-semibold">Date &amp; Slot</th>
                            <th className="py-2.5 px-4 font-semibold">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {lookupResult.history.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50">
                              <td className="py-2.5 px-4 font-mono tabular-nums font-semibold text-[#0B1D3A]">
                                {item.id}
                              </td>
                              <td className="py-2.5 px-4 text-slate-700">
                                {item.categoryName} · {item.serviceName}
                              </td>
                              <td className="py-2.5 px-4 font-mono tabular-nums text-slate-600 text-xs">
                                {item.preferredDate} · {item.preferredSlot}
                              </td>
                              <td className="py-2.5 px-4">
                                <span
                                  className={`inline-block px-2 py-0.5 text-xs font-semibold border rounded ${getStatusTextStyle(
                                    item.status
                                  )}`}
                                >
                                  {item.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
