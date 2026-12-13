import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { BUSINESS_INFO, type AppRoute } from '../types';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'Mobile Care', route: '/mobile-repair' },
  { label: 'Home Care', route: '/home-repair' },
  { label: 'Doorstep', route: '/doorstep' },
  { label: 'About', route: '/about' },
  { label: 'Contact', route: '/contact' },
];

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  function handleNav(route: AppRoute) {
    setMobileOpen(false);
    onNavigate(route);
  }

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-[#0B1D3A] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C]"
        >
          {BUSINESS_INFO.name}
        </a>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.route);
                }}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#EA580C] ${
                  active
                    ? 'text-[#0B1D3A] font-semibold'
                    : 'hover:text-[#0B1D3A]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#EA580C] transition-transform duration-150 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('/book')}
            className="hidden md:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B1D3A]"
          >
            Book Service
          </button>

          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-[#0B1D3A] hover:bg-slate-50 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
              currentRoute === '/'
                ? 'bg-slate-100 text-[#0B1D3A] font-semibold'
                : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Home
          </a>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.route}
              href={item.route}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.route);
              }}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentRoute === item.route
                  ? 'bg-slate-100 text-[#0B1D3A] font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-3 border-t border-slate-100 grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => handleNav('/book')}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors"
            >
              Book a Service Online
            </button>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={`tel:${BUSINESS_INFO.phoneTel}`}
                className="flex items-center justify-center py-2.5 px-3 text-sm font-medium text-[#0B1D3A] border border-slate-200 rounded-lg hover:bg-slate-50"
              >
                Call {BUSINESS_INFO.phoneDisplay}
              </a>
              <a
                href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'Hello MR ENGINEER, I would like to enquire about a repair service in Tiruppur.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center py-2.5 px-3 text-sm font-medium text-white bg-[#0B1D3A] rounded-lg hover:bg-[#132C54]"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
