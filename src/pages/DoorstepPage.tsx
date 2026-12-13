import { ArrowRight, MapPin, ShieldCheck, Wrench, Clock, Phone } from 'lucide-react';
import { ServiceImage } from '../components/ServiceImage';
import { BUSINESS_INFO, GENERATED_IMAGES } from '../types';

interface DoorstepPageProps {
  onBookService: (categoryId?: string, serviceId?: string) => void;
}

const DOORSTEP_ZONES = [
  { area: 'Central Tiruppur & Town Hall', pincode: '641601' },
  { area: 'Avinashi Road & Pushpa Theatre', pincode: '641602' },
  { area: 'PN Road & Angeripalayam', pincode: '641603' },
  { area: 'Kangeyam Road & Nallur', pincode: '641604' },
  { area: 'Palladam Road & Veerapandi', pincode: '641605' },
  { area: 'Tiruppur North & Velampalayam', pincode: '641652' },
  { area: 'Dharapuram Road & Kovilvazhi', pincode: '641608' },
  { area: 'Perumanallur & Surrounding Limits', pincode: '641666' },
];

export function DoorstepPage({ onBookService }: DoorstepPageProps) {
  return (
    <div className="bg-white">
      <section className="bg-[#0B1D3A] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#EA580C]">
                Tiruppur Doorstep Dispatch
              </p>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white mt-2 leading-tight">
                Doorstep Mobile &amp; Home Repairs Across Tiruppur
              </h1>
              <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-xl">
                Avoid traffic and queues. Schedule a technician to visit your residence, apartment, or office in Tiruppur within your chosen two-hour appointment slot.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onBookService()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Schedule Doorstep Visit
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={`tel:${BUSINESS_INFO.phoneTel}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-white/15 min-h-[280px]">
              <ServiceImage
                src={GENERATED_IMAGES.doorstep}
                alt="MR ENGINEER technician arriving at a home in Tiruppur for doorstep service"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1D3A]">
              What Happens During a Doorstep Visit
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Every doorstep service follows a clear, transparent workflow from online booking to completion.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6">
              <Clock className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#0B1D3A] mt-4">
                1. Two-Hour Arrival Windows
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Choose from five daily time windows between 09:00 AM and 08:00 PM when submitting your online booking form.
              </p>
            </div>
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6">
              <Wrench className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#0B1D3A] mt-4">
                2. On-Site Inspection &amp; Repair
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Most screen replacements, batteries, AC cleaning, electrical, and plumbing jobs are completed right at your location.
              </p>
            </div>
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6">
              <ShieldCheck className="w-6 h-6 text-[#EA580C]" aria-hidden="true" />
              <h3 className="text-lg font-bold text-[#0B1D3A] mt-4">
                3. Tracked Booking Status
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Your Booking ID tracks every stage from Pending and Confirmed to In Progress and Completed.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Serviceable Pincodes</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1D3A] mt-1.5">
                Tiruppur Areas We Cover
              </h2>
            </div>
            <p className="text-sm text-slate-600">
              Outside these pincodes? Call{' '}
              <a
                href={`tel:${BUSINESS_INFO.phoneTel}`}
                className="font-mono font-semibold text-[#0B1D3A] underline"
              >
                {BUSINESS_INFO.phoneDisplay}
              </a>{' '}
              to confirm availability.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {DOORSTEP_ZONES.map((zone) => (
              <div
                key={zone.pincode}
                className="bg-white border border-slate-200 rounded-xl p-5 flex items-center justify-between gap-3"
              >
                <span className="text-sm font-medium text-[#0B1D3A]">{zone.area}</span>
                <span className="text-xs font-mono tabular-nums font-semibold text-[#EA580C] shrink-0">
                  {zone.pincode}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
