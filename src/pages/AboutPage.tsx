import { ArrowRight, Phone, MapPin, Wrench, Home } from 'lucide-react';
import { ServiceImage } from '../components/ServiceImage';
import { BUSINESS_INFO, GENERATED_IMAGES, type AppRoute } from '../types';

interface AboutPageProps {
  onBookService: () => void;
  onNavigate: (route: AppRoute) => void;
}

export function AboutPage({ onBookService, onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white">
      <section className="bg-[#F8FAFC] border-b border-slate-200 py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#EA580C]">About MR ENGINEER</p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0B1D3A] mt-2 leading-tight">
                {BUSINESS_INFO.tagline}
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed">
                Based in Tiruppur, Tamil Nadu, MR ENGINEER brings together two essential everyday services under one roof: precision Mobile Care and dependable Home Care.
              </p>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Instead of coordinating separate workshops for a cracked smartphone display and a household AC or electrical issue, Tiruppur residents can schedule verified service visits online through a single, transparent booking system.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onBookService}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book a Service
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1D3A] bg-white border border-slate-300 hover:border-[#0B1D3A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Contact Us
                </button>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 min-h-[280px]">
              <ServiceImage
                src={GENERATED_IMAGES.hero}
                alt="MR ENGINEER technician working on a smartphone diagnostic bench"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-slate-200 rounded-xl p-7 bg-white">
              <Wrench className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#0B1D3A] mt-4">
                Mobile Care Division
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Focused on day-to-day smartphone reliability: screen replacements, battery swaps, charging port cleaning and repairs, speaker/microphone troubleshooting, camera fixes, and software recovery.
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-7 bg-white">
              <Home className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
              <h2 className="text-xl font-bold text-[#0B1D3A] mt-4">
                Home Care Division
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Focused on keeping Tiruppur households running smoothly: electrical troubleshooting, plumbing repairs, split and window AC servicing, washing machine and refrigerator repair, carpentry, painting, and general upkeep.
              </p>
            </div>
          </div>

          <div className="mt-10 bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-xs font-medium text-slate-500">Service City</p>
              <p className="mt-1 text-sm font-semibold text-[#0B1D3A] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                {BUSINESS_INFO.city}
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Workshop Address</p>
              <p className="mt-1 text-sm text-slate-700">{BUSINESS_INFO.addressPlaceholder}</p>
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Phone &amp; WhatsApp</p>
              <a
                href={`tel:${BUSINESS_INFO.phoneTel}`}
                className="mt-1 text-sm font-mono tabular-nums font-semibold text-[#0B1D3A] hover:text-[#EA580C] inline-flex items-center gap-2"
              >
                <Phone className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                {BUSINESS_INFO.phoneDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
