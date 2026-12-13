import { ArrowRight, Phone, MessageSquare, ShieldCheck, Clock, MapPin } from 'lucide-react';
import { motion } from 'motion/react';
import { ServiceImage } from '../components/ServiceImage';
import {
  BUSINESS_INFO,
  GENERATED_IMAGES,
  type AppRoute,
  type ServiceCategory,
  type ServiceItem,
} from '../types';

interface HomePageProps {
  categories: ServiceCategory[];
  services: ServiceItem[];
  onNavigate: (route: AppRoute) => void;
  onBookService: (categoryId?: string, serviceId?: string) => void;
}

const TIRUPPUR_AREAS = [
  'Avinashi Road (641602)',
  'Kumaran Road & Town Hall (641601)',
  'Kangeyam Road (641604)',
  'Palladam Road (641605)',
  'Velampalayam (641652)',
  'PN Road & Angeripalayam (641603)',
  'Dharapuram Road (641608)',
  '15 Velampalayam & Veerapandi',
];

export function HomePage({
  categories,
  services,
  onNavigate,
  onBookService,
}: HomePageProps) {
  const mobileCategory = categories.find((c) => c.id === 'mobile-care') ?? categories[0];
  const homeCategory = categories.find((c) => c.id === 'home-care') ?? categories[1];
  const mobileServices = services.filter((s) => s.categoryId === mobileCategory?.id);
  const homeServices = services.filter((s) => s.categoryId === homeCategory?.id);
  const extraCategories = categories.filter(
    (c) => c.id !== mobileCategory?.id && c.id !== homeCategory?.id
  );

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 mb-4">
                <span>Tiruppur, Tamil Nadu</span>
                <span aria-hidden="true">·</span>
                <span>Doorstep Service</span>
                <span aria-hidden="true">·</span>
                <span>Mobile &amp; Home Care</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight text-[#0B1D3A] leading-[1.08] max-w-2xl">
                Dependable Mobile Repair &amp; Home Maintenance at Your Doorstep.
              </h1>

              <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                {BUSINESS_INFO.tagline}. Book skilled technicians in Tiruppur for smartphone repairs, AC servicing, electrical work, plumbing, and home appliances through our online scheduler.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onBookService()}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1D3A]"
                >
                  Book a Service Online
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={`tel:${BUSINESS_INFO.phoneTel}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#0B1D3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{BUSINESS_INFO.phoneDisplay}</span>
                </a>

                <a
                  href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
                    'Hello MR ENGINEER, I would like to book a doorstep service in Tiruppur.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-sm font-semibold text-[#0B1D3A] border border-slate-300 hover:border-[#0B1D3A] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <MessageSquare className="w-4 h-4 text-[#0B1D3A]" aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 relative rounded-xl overflow-hidden border border-slate-200 min-h-[280px] sm:min-h-[360px]"
            >
              <ServiceImage
                src={GENERATED_IMAGES.hero}
                alt="MR ENGINEER technician inspecting a smartphone at a clean precision repair workbench"
                fallbackTitle="MR ENGINEER Precision Workbench"
                className="w-full h-full lg:h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B1D3A]/80 via-[#0B1D3A]/15 to-transparent"
              />
              <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-6 text-white">
                <p className="text-xs font-medium text-slate-200">
                  Direct Online Dispatch · Tiruppur Service Zones
                </p>
                <p className="text-base sm:text-lg font-bold tracking-tight mt-1">
                  Instant Booking ID &amp; Scheduled Technician Arrival
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Full-Width 4-Column Service Highlights Strip */}
      <section className="bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">01 · Online Scheduling</p>
              <p className="text-base font-bold text-[#0B1D3A] mt-1.5">
                Instant Booking ID
              </p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Pick your service, date, and time window directly on our site and track status anytime.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">02 · Convenience</p>
              <p className="text-base font-bold text-[#0B1D3A] mt-1.5">
                Tiruppur Doorstep Visits
              </p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                On-site diagnostics and repairs at your home or workplace across Tiruppur pincodes.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">03 · Two Divisions</p>
              <p className="text-base font-bold text-[#0B1D3A] mt-1.5">
                Mobile &amp; Home Care
              </p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Smartphone hardware and software repairs alongside AC, electrical, plumbing, and appliance care.
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-5">
              <p className="text-xs font-medium text-slate-500">04 · Direct Line</p>
              <p className="text-base font-bold text-[#0B1D3A] font-mono tabular-nums mt-1.5">
                {BUSINESS_INFO.phoneDisplay}
              </p>
              <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                Reach our Tiruppur service desk directly by phone call or WhatsApp message.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Asymmetric Service Divisions Showcase */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#EA580C]">Core Service Divisions</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0B1D3A] mt-2">
                Specialized Care for Your Devices and Your Home
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onBookService()}
              className="self-start md:self-auto inline-flex items-center gap-2 text-sm font-semibold text-[#0B1D3A] hover:text-[#EA580C] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Schedule an appointment
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Mobile Care Marquee Card */}
            {mobileCategory && (
              <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200">
                  <ServiceImage
                    src={GENERATED_IMAGES.mobileScreen}
                    alt="Mobile screen and component repair workbench"
                    fallbackTitle="Mobile Care Services"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-2xl font-bold text-[#0B1D3A]">
                        {mobileCategory.name}
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {mobileServices.length} Services
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {mobileCategory.description}
                    </p>
                    <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-200 pt-5">
                      {mobileServices.map((srv, idx) => (
                        <li key={srv.id}>
                          <button
                            type="button"
                            onClick={() => onBookService(mobileCategory.id, srv.id)}
                            className="w-full text-left flex items-center justify-between gap-2 text-sm text-slate-700 hover:text-[#EA580C] transition-colors py-1 cursor-pointer group"
                          >
                            <span className="truncate">
                              <span className="font-mono text-xs text-slate-400 mr-2">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              {srv.name}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#EA580C] shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('/mobile-repair')}
                      className="text-sm font-semibold text-[#0B1D3A] hover:text-[#EA580C] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Explore Mobile Care
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookService(mobileCategory.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Book Mobile Repair
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Home Care Marquee Card */}
            {homeCategory && (
              <div className="lg:col-span-6 bg-[#F8FAFC] border border-slate-200 rounded-xl overflow-hidden flex flex-col">
                <div className="aspect-[16/10] w-full overflow-hidden border-b border-slate-200">
                  <ServiceImage
                    src={GENERATED_IMAGES.homeAc}
                    alt="Technician performing split air conditioner servicing at a Tiruppur residence"
                    fallbackTitle="Home Care Services"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="text-2xl font-bold text-[#0B1D3A]">
                        {homeCategory.name}
                      </h3>
                      <span className="text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                        {homeServices.length} Services
                      </span>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {homeCategory.description}
                    </p>
                    <ul className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2.5 border-t border-slate-200 pt-5">
                      {homeServices.map((srv, idx) => (
                        <li key={srv.id}>
                          <button
                            type="button"
                            onClick={() => onBookService(homeCategory.id, srv.id)}
                            className="w-full text-left flex items-center justify-between gap-2 text-sm text-slate-700 hover:text-[#EA580C] transition-colors py-1 cursor-pointer group"
                          >
                            <span className="truncate">
                              <span className="font-mono text-xs text-slate-400 mr-2">
                                {String(idx + 1).padStart(2, '0')}
                              </span>
                              {srv.name}
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#EA580C] shrink-0" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onNavigate('/home-repair')}
                      className="text-sm font-semibold text-[#0B1D3A] hover:text-[#EA580C] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Explore Home Care
                    </button>
                    <button
                      type="button"
                      onClick={() => onBookService(homeCategory.id)}
                      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Book Home Service
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Any additional admin-added categories */}
          {extraCategories.length > 0 && (
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              {extraCategories.map((cat) => {
                const catServices = services.filter((s) => s.categoryId === cat.id);
                return (
                  <div
                    key={cat.id}
                    className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-xl font-bold text-[#0B1D3A]">{cat.name}</h3>
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          {catServices.length} Services
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-600">{cat.description}</p>
                    </div>
                    <div className="mt-5 pt-4 border-t border-slate-200 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onBookService(cat.id)}
                        className="px-4 py-2 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors cursor-pointer"
                      >
                        Book {cat.name}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Doorstep Process Section */}
      <section className="bg-[#0B1D3A] text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 rounded-xl overflow-hidden border border-white/15 min-h-[280px]">
              <ServiceImage
                src={GENERATED_IMAGES.doorstep}
                alt="MR ENGINEER technician arriving at a Tiruppur doorstep with organized repair toolkit"
                fallbackTitle="Doorstep Visit in Tiruppur"
                className="w-full h-full lg:h-full object-cover"
              />
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-semibold text-[#EA580C]">Doorstep Workflow</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white mt-2">
                How Doorstep Service Works in Tiruppur
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                Skip waiting rooms and multiple shop visits. Our booking system connects your request directly to our local dispatch team.
              </p>

              <div className="mt-8 space-y-6 border-t border-white/15 pt-6">
                <div className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#EA580C] shrink-0 pt-0.5">
                    01.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Book Online &amp; Receive Your Unique Booking ID
                    </h3>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                      Select Mobile Care or Home Care, specify your issue, and pick your preferred date and time slot.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#EA580C] shrink-0 pt-0.5">
                    02.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Confirmation &amp; Doorstep Technician Dispatch
                    </h3>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                      Our Tiruppur coordinator confirms your slot and assigns a technician equipped with diagnostic tools.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="font-mono text-sm font-semibold text-[#EA580C] shrink-0 pt-0.5">
                    03.
                  </span>
                  <div>
                    <h3 className="text-base font-semibold text-white">
                      Clear Estimate, Repair &amp; Post-Service Verification
                    </h3>
                    <p className="mt-1 text-sm text-slate-300 leading-relaxed">
                      Inspect the fault assessment before repair begins and test your device or appliance together on completion.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/doorstep')}
                  className="px-5 py-3 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  View Doorstep Coverage
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/book')}
                  className="px-5 py-3 text-sm font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  Track Existing Booking
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tiruppur Service Zones & Direct Booking CTA */}
      <section className="py-16 lg:py-20 bg-[#F8FAFC] border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
                <MapPin className="w-4 h-4" aria-hidden="true" />
                <span>Tiruppur Local Coverage</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1D3A] mt-2">
                Serving Homes &amp; Offices Across Tiruppur
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
                Enter your area and pincode when booking online so we can route the nearest technician to your neighbourhood.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {TIRUPPUR_AREAS.map((area) => (
                  <div
                    key={area}
                    className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-sm text-slate-700"
                  >
                    <Clock className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <ShieldCheck className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                <span>Direct Service Desk</span>
              </div>
              <h3 className="text-xl font-bold text-[#0B1D3A] mt-2">
                Ready to Schedule a Technician?
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Submit your request online in under a minute to get an instant Booking ID, or speak with our Tiruppur team directly.
              </p>

              <div className="mt-6 space-y-3">
                <button
                  type="button"
                  onClick={() => onBookService()}
                  className="w-full py-3 px-5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors cursor-pointer"
                >
                  Book Online Now
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href={`tel:${BUSINESS_INFO.phoneTel}`}
                    className="flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-[#0B1D3A] bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    <Phone className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                    Call Now
                  </a>
                  <a
                    href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
                      'Hello MR ENGINEER, I have a question about service availability in Tiruppur.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-[#0B1D3A] hover:bg-[#132C54] rounded-lg transition-colors"
                  >
                    <MessageSquare className="w-4 h-4" aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
