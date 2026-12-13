import { ArrowRight, CheckCircle2, Clock, Phone } from 'lucide-react';
import { ServiceImage } from '../components/ServiceImage';
import {
  BUSINESS_INFO,
  GENERATED_IMAGES,
  type AppRoute,
  type ServiceCategory,
  type ServiceItem,
} from '../types';

interface ServicesPageProps {
  mode: 'mobile' | 'home';
  categories: ServiceCategory[];
  services: ServiceItem[];
  onBookService: (categoryId?: string, serviceId?: string) => void;
  onNavigate: (route: AppRoute) => void;
}

export function ServicesPage({
  mode,
  categories,
  services,
  onBookService,
  onNavigate,
}: ServicesPageProps) {
  const targetCategoryId = mode === 'mobile' ? 'mobile-care' : 'home-care';
  const category =
    categories.find((c) => c.id === targetCategoryId) ??
    categories[mode === 'mobile' ? 0 : 1];

  const categoryServices = services.filter((s) => s.categoryId === category?.id);
  const primaryImage =
    mode === 'mobile' ? GENERATED_IMAGES.mobileScreen : GENERATED_IMAGES.homeAc;
  const secondaryImage =
    mode === 'mobile' ? GENERATED_IMAGES.mobileBattery : GENERATED_IMAGES.homeElectrical;

  const title =
    mode === 'mobile'
      ? 'Mobile Repair Services in Tiruppur'
      : 'Home Repair & Maintenance Services in Tiruppur';
  const subtitle =
    mode === 'mobile'
      ? 'Precision display replacements, battery care, charging port fixes, audio troubleshooting, and full smartphone checkups with doorstep inspection options.'
      : 'Electrical repairs, plumbing, split & window AC servicing, washing machine & refrigerator care, carpentry, painting, and general home maintenance.';

  const checklist =
    mode === 'mobile'
      ? [
          'Back up personal photos and contacts before hardware or software service whenever the display is responsive.',
          'Keep your device passcode ready only for post-repair touch, speaker, microphone, and camera testing.',
          'Complex motherboard micro-soldering may be collected for workshop bench service with a booking receipt.',
        ]
      : [
          'Ensure clear access to your electrical main board, AC unit, or appliance area prior to the scheduled slot.',
          'Keep water supply valves and power switches accessible for safe testing and troubleshooting.',
          'Material or spare part costs are discussed transparently on-site before replacement proceeds.',
        ];

  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-3">
                <span>{category?.name || (mode === 'mobile' ? 'Mobile Care' : 'Home Care')}</span>
                <span aria-hidden="true">·</span>
                <span>Tiruppur Doorstep &amp; Workshop</span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#0B1D3A] leading-tight">
                {title}
              </h1>
              <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl">
                {subtitle}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onBookService(category?.id)}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Book {category?.name || 'Service'}
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <a
                  href={`tel:${BUSINESS_INFO.phoneTel}`}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#0B1D3A] bg-white border border-slate-300 hover:border-[#0B1D3A] rounded-lg transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{BUSINESS_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] sm:aspect-auto sm:h-full">
                <ServiceImage
                  src={primaryImage}
                  alt={
                    mode === 'mobile'
                      ? 'Smartphone display screen repair in progress'
                      : 'Split air conditioner maintenance service'
                  }
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl overflow-hidden border border-slate-200 aspect-[4/3] sm:aspect-auto sm:h-full">
                <ServiceImage
                  src={secondaryImage}
                  alt={
                    mode === 'mobile'
                      ? 'Smartphone battery and charging diagnostics with multimeter'
                      : 'Residential electrical panel and plumbing fixture inspection'
                  }
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services List */}
      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#0B1D3A]">
                Available {category?.name || (mode === 'mobile' ? 'Mobile Care' : 'Home Care')} Services
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Select any service below to open the online booking form with that service pre-selected.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate(mode === 'mobile' ? '/home-repair' : '/mobile-repair')}
              className="text-sm font-semibold text-[#0B1D3A] hover:text-[#EA580C] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              Switch to {mode === 'mobile' ? 'Home Repair Services' : 'Mobile Repair Services'}
            </button>
          </div>

          {categoryServices.length === 0 ? (
            <div className="border border-slate-200 rounded-xl p-10 text-center bg-[#F8FAFC]">
              <p className="text-base font-semibold text-[#0B1D3A]">
                No active services are currently listed in this category.
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Call {BUSINESS_INFO.phoneDisplay} or book a general enquiry online.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {categoryServices.map((srv, index) => (
                <article
                  key={srv.id}
                  className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-[#EA580C]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        <span>{srv.estimatedTime}</span>
                        <span aria-hidden="true">·</span>
                        <span>{srv.doorstepAvailable ? 'Doorstep' : 'Workshop'}</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-[#0B1D3A] mt-3">
                      {srv.name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {srv.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onBookService(category?.id, srv.id)}
                      className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#EA580C] rounded-lg transition-colors duration-150 cursor-pointer"
                    >
                      Book This Service
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Pre-Visit Checklist */}
      <section className="bg-[#F8FAFC] border-t border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#EA580C]">Preparation Guide</p>
              <h2 className="text-2xl font-bold text-[#0B1D3A] mt-1.5">
                Before Your Technician Arrives
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                A few simple steps help our team complete diagnostics and testing faster during your visit.
              </p>
            </div>
            <div className="lg:col-span-7 space-y-3.5">
              {checklist.map((item) => (
                <div key={item} className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#EA580C] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <p className="text-sm text-slate-700 leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
