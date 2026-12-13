import { useCallback, useEffect, useState } from 'react';
import { fetchPublicCatalog } from './api';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { BookingPage } from './pages/BookingPage';
import { ContactPage } from './pages/ContactPage';
import { DoorstepPage } from './pages/DoorstepPage';
import { HomePage } from './pages/HomePage';
import { ServicesPage } from './pages/ServicesPage';
import type { AppRoute, BookingRecord, ServiceCategory, ServiceItem } from './types';

const VALID_ROUTES: readonly AppRoute[] = [
  '/',
  '/about',
  '/mobile-repair',
  '/home-repair',
  '/doorstep',
  '/book',
  '/contact',
  '/admin',
];

function parseRouteFromPathname(pathname: string): AppRoute {
  const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
  return (VALID_ROUTES.includes(normalized as AppRoute)
    ? normalized
    : '/') as AppRoute;
}

const PAGE_TITLES: Record<AppRoute, string> = {
  '/': 'MR ENGINEER – Mobile Repair & Home Maintenance in Tiruppur',
  '/about': 'About Us | MR ENGINEER Tiruppur',
  '/mobile-repair': 'Mobile Repair Services in Tiruppur | MR ENGINEER',
  '/home-repair': 'Home Repair & Maintenance Services in Tiruppur | MR ENGINEER',
  '/doorstep': 'Doorstep Services in Tiruppur | MR ENGINEER',
  '/book': 'Book a Service Online | MR ENGINEER Tiruppur',
  '/contact': 'Contact Us | MR ENGINEER Tiruppur',
  '/admin': 'Admin Portal | MR ENGINEER',
};

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() =>
    parseRouteFromPathname(window.location.pathname)
  );
  const [categories, setCategories] = useState<ServiceCategory[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [timeSlots, setTimeSlots] = useState<string[]>([
    '09:00 AM – 11:00 AM',
    '11:00 AM – 01:00 PM',
    '02:00 PM – 04:00 PM',
    '04:00 PM – 06:00 PM',
    '06:00 PM – 08:00 PM',
  ]);
  const [catalogError, setCatalogError] = useState('');

  const [preselectedCategory, setPreselectedCategory] = useState<string | undefined>();
  const [preselectedService, setPreselectedService] = useState<string | undefined>();
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const loadCatalog = useCallback(async () => {
    try {
      const data = await fetchPublicCatalog();
      setCategories(data.categories);
      setServices(data.services);
      if (data.timeSlots.length > 0) {
        setTimeSlots(data.timeSlots);
      }
      setCatalogError('');
    } catch {
      setCatalogError('Unable to load the latest service catalog from the server.');
    }
  }, []);

  useEffect(() => {
    void loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    document.title = PAGE_TITLES[route];
  }, [route]);

  useEffect(() => {
    function handlePopState() {
      setRoute(parseRouteFromPathname(window.location.pathname));
    }
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    if (window.location.pathname !== nextRoute) {
      window.history.pushState(null, '', nextRoute);
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleBookService = useCallback(
    (categoryId?: string, serviceId?: string) => {
      setPreselectedCategory(categoryId);
      setPreselectedService(serviceId);
      navigate('/book');
    },
    [navigate]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar currentRoute={route} onNavigate={navigate} />

      {catalogError && (
        <div
          role="alert"
          className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs text-amber-900"
        >
          {catalogError}
        </div>
      )}

      <main className="flex-1">
        {route === '/' && (
          <HomePage
            categories={categories}
            services={services}
            onNavigate={navigate}
            onBookService={handleBookService}
          />
        )}

        {route === '/mobile-repair' && (
          <ServicesPage
            mode="mobile"
            categories={categories}
            services={services}
            onBookService={handleBookService}
            onNavigate={navigate}
          />
        )}

        {route === '/home-repair' && (
          <ServicesPage
            mode="home"
            categories={categories}
            services={services}
            onBookService={handleBookService}
            onNavigate={navigate}
          />
        )}

        {route === '/doorstep' && (
          <DoorstepPage onBookService={handleBookService} />
        )}

        {route === '/about' && (
          <AboutPage
            onBookService={() => handleBookService()}
            onNavigate={navigate}
          />
        )}

        {route === '/book' && (
          <BookingPage
            categories={categories}
            services={services}
            timeSlots={timeSlots}
            initialCategoryId={preselectedCategory}
            initialServiceId={preselectedService}
            recentSessionBookings={recentBookings}
            onBookingCreated={(booking) =>
              setRecentBookings((prev) => [booking, ...prev.slice(0, 4)])
            }
          />
        )}

        {route === '/contact' && (
          <ContactPage onBookService={() => handleBookService()} />
        )}

        {route === '/admin' && (
          <AdminDashboardPage
            adminToken={adminToken}
            timeSlots={timeSlots}
            onSetAdminToken={setAdminToken}
            onCatalogUpdated={loadCatalog}
          />
        )}
      </main>

      <Footer onNavigate={navigate} />
    </div>
  );
}
