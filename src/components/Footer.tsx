import { Phone, MessageSquare, MapPin } from 'lucide-react';
import { BUSINESS_INFO, type AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  function go(e: React.MouseEvent, route: AppRoute) {
    e.preventDefault();
    onNavigate(route);
  }

  return (
    <footer className="bg-[#0B1D3A] text-slate-200 border-t border-[#132C54]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <p className="text-xl font-extrabold tracking-tight text-white">
              {BUSINESS_INFO.name}
            </p>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
              {BUSINESS_INFO.tagline}. Dedicated smartphone diagnostics and dependable home maintenance across Tiruppur.
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <MapPin className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
              <span>{BUSINESS_INFO.city}</span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Services</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href="/mobile-repair"
                  onClick={(e) => go(e, '/mobile-repair')}
                  className="hover:text-white transition-colors"
                >
                  Mobile Repair Services
                </a>
              </li>
              <li>
                <a
                  href="/home-repair"
                  onClick={(e) => go(e, '/home-repair')}
                  className="hover:text-white transition-colors"
                >
                  Home Repair Services
                </a>
              </li>
              <li>
                <a
                  href="/doorstep"
                  onClick={(e) => go(e, '/doorstep')}
                  className="hover:text-white transition-colors"
                >
                  Doorstep Services
                </a>
              </li>
              <li>
                <a
                  href="/book"
                  onClick={(e) => go(e, '/book')}
                  className="hover:text-white transition-colors"
                >
                  Book a Service Online
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href="/"
                  onClick={(e) => go(e, '/')}
                  className="hover:text-white transition-colors"
                >
                  Home
                </a>
              </li>
              <li>
                <a
                  href="/about"
                  onClick={(e) => go(e, '/about')}
                  className="hover:text-white transition-colors"
                >
                  About Us
                </a>
              </li>
              <li>
                <a
                  href="/contact"
                  onClick={(e) => go(e, '/contact')}
                  className="hover:text-white transition-colors"
                >
                  Contact Us
                </a>
              </li>
              <li>
                <a
                  href="/admin"
                  onClick={(e) => go(e, '/admin')}
                  className="hover:text-white transition-colors"
                >
                  Admin Portal
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-white">Direct Contact</h3>
            <div className="space-y-2 text-sm text-slate-300">
              <p className="font-mono tabular-nums text-white font-medium">
                {BUSINESS_INFO.phoneDisplay}
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {BUSINESS_INFO.addressPlaceholder}
              </p>
              <p className="text-xs text-slate-400">
                {BUSINESS_INFO.hoursPlaceholder}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 pt-1">
              <a
                href={`tel:${BUSINESS_INFO.phoneTel}`}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#EA580C] hover:bg-[#C2410C] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                Call Now
              </a>
              <a
                href={`https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${encodeURIComponent(
                  'Hello MR ENGINEER, I need assistance with a service booking in Tiruppur.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white border border-white/25 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {BUSINESS_INFO.name}. Tiruppur, Tamil Nadu, India.
          </p>
          <p>Mobile Care &amp; Home Maintenance Services</p>
        </div>
      </div>
    </footer>
  );
}
