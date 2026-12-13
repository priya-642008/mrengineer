import { Phone, MessageSquare, MapPin, Clock, Mail, ArrowRight } from 'lucide-react';
import { BUSINESS_INFO } from '../types';

interface ContactPageProps {
  onBookService: () => void;
}

export function ContactPage({ onBookService }: ContactPageProps) {
  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-semibold text-[#EA580C]">Contact MR ENGINEER</p>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0B1D3A] mt-2">
            Speak With Our Tiruppur Service Desk
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Call or message us on WhatsApp for quick enquiries, or use our independent online booking system to schedule a confirmed doorstep visit.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <Phone className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0B1D3A] mt-4">Call Us Directly</h2>
                <p className="mt-2 font-mono tabular-nums text-xl font-bold text-[#0B1D3A]">
                  {BUSINESS_INFO.phoneDisplay}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Direct phone support for urgent mobile and home repair enquiries in Tiruppur.
                </p>
              </div>
              <a
                href={`tel:${BUSINESS_INFO.phoneTel}`}
                className="mt-6 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden="true" />
                Call {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>

            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <MessageSquare className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0B1D3A] mt-4">WhatsApp Support</h2>
                <p className="mt-2 font-mono tabular-nums text-xl font-bold text-[#0B1D3A]">
                  +91 {BUSINESS_INFO.phoneDisplay}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  Share photos of your device or appliance issue for quick guidance before booking.
                </p>
              </div>
              <a
                href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'Hello MR ENGINEER, I would like to enquire about a service in Tiruppur.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors"
              >
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
                Message on WhatsApp
              </a>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6 sm:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <MapPin className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span>Location</span>
                </div>
                <p className="mt-2 text-sm text-[#0B1D3A] font-medium">
                  {BUSINESS_INFO.city}
                </p>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  {BUSINESS_INFO.addressPlaceholder}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Clock className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span>Operating Hours</span>
                </div>
                <p className="mt-2 text-sm text-[#0B1D3A] font-medium">
                  {BUSINESS_INFO.hoursPlaceholder}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <Mail className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span>Email (Placeholder)</span>
                </div>
                <p className="mt-2 text-sm text-slate-700 break-all">
                  {BUSINESS_INFO.emailPlaceholder}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#0B1D3A] text-white rounded-xl p-7 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#EA580C]">Online Appointment System</p>
              <h2 className="text-2xl font-bold text-white mt-2">
                Book a Service Directly Online
              </h2>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                Prefer to schedule your visit right away? Use our independent online booking system to select your service category, specific repair, Tiruppur address, and preferred time slot.
              </p>
              <ul className="mt-6 space-y-2.5 text-sm text-slate-200 border-t border-white/15 pt-5">
                <li>· Instant unique Booking ID generated on submission</li>
                <li>· Real-time booking status tracking anytime</li>
                <li>· Both Mobile Care &amp; Home Care available</li>
              </ul>
            </div>

            <button
              type="button"
              onClick={onBookService}
              className="mt-8 w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
            >
              Open Booking Form
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
