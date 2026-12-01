import { useCallback, useEffect, useRef, useState } from 'react';
import { Mail, MapPin, Menu, Phone, ShieldCheck, X } from 'lucide-react';
import Lenis from 'lenis';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { instituteContact, instituteName } from '../lib/config';
import { useDeviceCapability } from '../lib/useDeviceCapability';
import { useFocusTrap } from '../lib/useFocusTrap';
import { BrandLogo } from '../components/BrandLogo';
import { Preloader } from '../features/home/Preloader';
import { RouteTransition } from '../components/RouteTransition';
import { WhatsAppWidget } from '../components/WhatsAppWidget';
import { ScrollProgress } from '../components/animations/ScrollProgress';
import { routes } from '../routes/paths';

export interface PublicLayoutOutletContext {
  preloaderComplete: boolean;
}

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [preloaderComplete, setPreloaderComplete] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const isAuthRoute = ['/login', '/register', '/verify-email', '/forgot-password'].includes(location.pathname);
  const { isMobile, isLowPower, prefersReducedMotion: reducedMotion } = useDeviceCapability();
  const skipMotion = reducedMotion || isLowPower;
  const lenisRef = useRef<Lenis | null>(null);
  const handlePreloaderComplete = useCallback(() => setPreloaderComplete(true), []);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useFocusTrap(menuOpen, drawerRef, closeMenu);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!location.hash) return;
    const targetId = decodeURIComponent(location.hash.slice(1));
    const timeout = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (typeof target?.scrollIntoView !== 'function') return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(target, { offset: -88, duration: 1 });
        return;
      }
      target.scrollIntoView({ behavior: reducedMotion ? 'instant' : 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timeout);
  }, [location.pathname, location.hash, reducedMotion]);

  useEffect(() => {
    if (isAuthRoute || isMobile || skipMotion || typeof window.matchMedia !== 'function') return undefined;

    const lenis = new Lenis({ autoRaf: true, smoothWheel: true });
    lenisRef.current = lenis;
    return () => {
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isAuthRoute, isMobile, skipMotion]);

  useEffect(() => {
    const updateScrollState = () => setIsScrolled(window.scrollY > 50);
    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    return () => window.removeEventListener('scroll', updateScrollState);
  }, []);

  const navLinks = [
    { name: 'Home', path: routes.home, hash: '' },
    { name: 'About', path: '/#about', hash: 'about' },
    { name: 'Courses', path: '/#courses', hash: 'courses' },
    { name: 'Why us', path: '/#why-us', hash: 'why-us' },
    { name: 'Pricing', path: '/#pricing', hash: 'pricing' },
    { name: 'Contact', path: '/#contact', hash: 'contact' },
  ];
  const isNavLinkActive = (item: (typeof navLinks)[number]) => (
    item.hash
      ? location.pathname === '/' && location.hash === `#${item.hash}`
      : location.pathname === '/' && !location.hash
  );
  return (
    <div className={`public-layout min-h-screen${isAuthRoute ? ' auth-route' : ''}`}>
      {!isAuthRoute && <Preloader onComplete={handlePreloaderComplete} />}
      {!isAuthRoute && <ScrollProgress />}
      <header className={`public-header sticky top-0 z-40 w-full border-b border-slate-200/80 shadow-sm transition-all${
        !isAuthRoute && isScrolled ? ' is-scrolled glass-effect-dark' : ''
      }`}>
        <nav className="public-nav mx-auto flex h-16 max-w-[1240px] items-center justify-between px-3 sm:px-6 md:h-20 lg:px-8">
          <Link to={routes.home} className="public-brand flex items-center gap-2 min-w-0">
            <BrandLogo
              alt={instituteName}
              className="site-brand-lockup"
            />
          </Link>

          {/* Desktop links */}
          <div className="public-links public-desktop-links hidden items-center gap-5 md:flex">
            {navLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isNavLinkActive(item) ? 'page' : undefined}
                className={`relative py-2 text-sm font-semibold transition-colors duration-200 ${
                  isNavLinkActive(item) ? 'active' : ''
                }`}
              >
                <span>{item.name}</span>
                {isNavLinkActive(item) && (
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-brand-600"
                    transition={{ duration: isMobile ? 0.12 : 0.18 }}
                  />
                )}
              </Link>
            ))}
          </div>

          {/* Desktop Auth */}
          <div className="public-auth-actions public-desktop-actions hidden items-center gap-3 md:flex">
            <Link
              to={routes.login}
              className="public-register flex items-center gap-1.5 rounded-lg bg-brand-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 active:scale-95"
            >
              <span>Go to portal</span>
            </Link>
          </div>

          {/* Mobile actions (< 768px) */}
          <div className="public-mobile-actions flex items-center gap-2 md:hidden">
            <Link
              to={routes.login}
              className="rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-800 active:scale-95"
            >
              Go to portal
            </Link>
            <button
              type="button"
              className="public-menu-toggle flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-slide-drawer"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Slide-in Drawer with Backdrop under 768px */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-50 md:hidden" id="mobile-slide-drawer">
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: skipMotion ? 0.01 : 0.12 }}
              className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Slide-in Drawer from Right */}
            <motion.div
              id="mobile-navigation-drawer"
              ref={drawerRef}
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: skipMotion ? 0.01 : 0.16, ease: 'easeOut' }}
              className="public-mobile-drawer fixed inset-y-0 right-0 flex w-[280px] max-w-[85vw] flex-col border-l border-slate-200 bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-5 border-b border-slate-100">
                <BrandLogo
                  alt={instituteName}
                  className="site-brand-lockup"
                />
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="grid h-11 w-11 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Navigation Links inside Drawer */}
              <div className="flex flex-col gap-1.5 py-6">
                <span className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Navigation</span>
                {navLinks.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMenuOpen(false)}
                    aria-current={isNavLinkActive(item) ? 'page' : undefined}
                    className={`flex min-h-11 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      isNavLinkActive(item) ? 'active' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <span>{item.name}</span>
                    {isNavLinkActive(item) && <div className="h-2 w-2 rounded-full bg-brand-600" />}
                  </Link>
                ))}
              </div>

              {/* Mobile Auth actions in Drawer */}
              <div className="mt-auto flex flex-col gap-2.5 pt-6 border-t border-slate-100">
                <Link
                  to={routes.login}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-brand-700 py-3 text-center text-sm font-semibold text-white shadow-md transition hover:bg-brand-800 active:scale-98"
                >
                  <span>Go to portal</span>
                </Link>
                <Link
                  to={routes.register}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-98"
                >
                  <ShieldCheck size={16} />
                  <span>Student registration</span>
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <RouteTransition routeKey={location.pathname}>
        <Outlet context={{ preloaderComplete } satisfies PublicLayoutOutletContext} />
      </RouteTransition>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <div className="site-footer-brand">
            <div className="site-footer-brand-row">
              <BrandLogo alt={instituteName} className="site-footer-brand-row" />
            </div>
            <p>
              Practical technology training with 30% theory and 70% practical learning.
            </p>
          </div>

          <div className="site-footer-column">
            <h3>Explore</h3>
            <ul>
              <li><Link to={routes.home}>Home</Link></li>
              <li><Link to={routes.about}>About</Link></li>
              <li><Link to={routes.courses}>Courses</Link></li>
              <li><Link to={routes.contact}>Contact</Link></li>
              <li><Link to={routes.privacy}>Privacy Policy</Link></li>
              <li><Link to={routes.terms}>Terms of Use</Link></li>
              <li><Link to={routes.refunds}>Cancellation &amp; Refunds</Link></li>
            </ul>
          </div>

          <div className="site-footer-column">
            <h3>Portals</h3>
            <ul>
              <li><Link to={routes.login}>Student sign in</Link></li>
              <li><Link to={routes.login}>Staff sign in</Link></li>
              <li><Link to={routes.register}>New registration</Link></li>
            </ul>
          </div>

          <div className="site-footer-column site-footer-contact">
            <h3>Reach us</h3>
            <ul>
              <li>
                <MapPin size={15} aria-hidden="true" />
                <a href={instituteContact.mapsUrl} target="_blank" rel="noopener noreferrer">
                  {instituteContact.address}
                </a>
              </li>
              <li>
                <Phone size={15} aria-hidden="true" />
                <a href={`tel:${instituteContact.phone.replace(/\s/g, '')}`}>{instituteContact.phone}</a>
              </li>
              <li>
                <Mail size={15} aria-hidden="true" />
                <a href={`mailto:${instituteContact.email}`}>{instituteContact.email}</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="site-footer-bottom">© {new Date().getFullYear()} {instituteName}. All rights reserved.</div>
      </footer>
      {!isAuthRoute ? <WhatsAppWidget /> : null}
    </div>
  );
}
