import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowUp,
  Globe,
  Heart,
  Menu,
  Moon,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { ScrollProgressBar } from '../animations/MotionPrimitives';
import { CartDrawer } from '../components/layout/CartDrawer';
import { GlobalSearchDialog } from '../components/layout/GlobalSearchDialog';
import { CompareDrawer } from '../components/layout/CompareDrawer';
import { FeedbackWidget } from '../components/layout/FeedbackWidget';
import { ToastStack } from '../components/ui/ToastStack';

const NAV_LINKS = [
  { to: '/', labelEn: 'Home', labelHi: 'होम' },
  { to: '/shop', labelEn: 'Shop', labelHi: 'उत्पाद' },
  { to: '/ingredients', labelEn: 'Ingredients', labelHi: 'जड़ी-बूटियाँ' },
  { to: '/how-it-works', labelEn: 'How It Works', labelHi: 'बनाने की विधि' },
  { to: '/our-story', labelEn: 'Our Story', labelHi: 'हमारी कहानी' },
  { to: '/contact', labelEn: 'Contact', labelHi: 'संपर्क' },
];

export function PublicLayout() {
  const {
    user,
    settings,
    cart,
    wishlistIds,
    theme,
    lang,
    setCartDrawerOpen,
    setSearchOpen,
    toggleTheme,
    toggleLang,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setShowBackToTop(window.scrollY > 450);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <ScrollProgressBar />

      {/* Translucent Glass Navigation */}
      <header className="sticky top-0 z-[90] vf-glass-nav">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 shrink-0">
            <img
              src="/images/original/vitafit-logo.jpg"
              alt="VitaFit original crest logo"
              className="w-10 h-10 rounded-full object-cover border border-[#B99A56]"
            />
            <div>
              <span className="font-serif-editorial text-2xl font-bold tracking-tight">
                Vita<span className="text-[#B99A56]">Fit</span>
              </span>
              <span className="block text-[9px] font-semibold uppercase tracking-[0.26em] text-[var(--vf-muted)]">
                In Every Sip!
              </span>
            </div>
          </Link>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'border-[#B99A56] text-[#12382A] dark:text-[#F7F4EB]'
                      : 'border-transparent text-[var(--vf-muted)] hover:text-[var(--vf-charcoal)]'
                  }`
                }
              >
                {lang === 'hi' ? item.labelHi : item.labelEn}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Global search"
              className="p-2.5 rounded-full hover:bg-[#82977B]/15 transition"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={toggleLang}
              aria-label={`Switch language (current: ${lang === 'en' ? 'English' : 'Hindi'})`}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full border border-[var(--vf-border)] text-xs font-semibold hover:border-[#B99A56]"
            >
              <Globe className="w-3.5 h-3.5" aria-hidden="true" />
              {lang.toUpperCase()}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch theme (current: ${theme})`}
              className="p-2.5 rounded-full hover:bg-[#82977B]/15 transition"
            >
              {theme === 'botanical' ? <Moon className="w-4 h-4" aria-hidden="true" /> : <Sun className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />}
            </button>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-2.5 rounded-full hover:bg-[#82977B]/15 transition hidden sm:inline-flex"
            >
              <Heart className="w-4 h-4" aria-hidden="true" />
              {wishlistIds.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#B99A56] text-[#0F261A] text-[10px] font-bold flex items-center justify-center">
                  {wishlistIds.length}
                </span>
              )}
            </Link>
            <Link
              to={user ? (user.role === 'admin' ? '/admin' : '/account') : '/login'}
              aria-label={user ? 'Account dashboard' : 'Sign in'}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-[var(--vf-border)] text-xs font-semibold hover:border-[#B99A56] transition"
            >
              {user?.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
              ) : (
                <UserIcon className="w-4 h-4" aria-hidden="true" />
              )}
              <span className="hidden md:inline">
                {user ? (user.role === 'admin' ? 'Admin' : user.fullName.split(' ')[0]) : 'Sign In'}
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              aria-label="Open shopping cart"
              className="relative inline-flex items-center gap-1.5 rounded-full bg-[#12382A] text-[#F7F4EB] px-3.5 py-2 text-xs font-semibold hover:bg-[#0F261A] transition"
            >
              <ShoppingBag className="w-4 h-4 text-[#B99A56]" aria-hidden="true" />
              <span className="hidden sm:inline">Cart</span>
              <span className="rounded-full bg-[#B99A56] text-[#0F261A] px-1.5 py-0.2 text-[10px] font-bold">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              className="lg:hidden p-2.5 rounded-full hover:bg-[#82977B]/15"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[160] flex justify-end lg:hidden" role="dialog" aria-modal="true" aria-label="Mobile navigation">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0F261A]/60 backdrop-blur-xs"
            />
            <motion.nav
              aria-label="Mobile"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="relative z-10 w-72 h-full bg-[var(--vf-surface)] p-6 flex flex-col gap-4 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--vf-border)] pb-3">
                <span className="font-serif-editorial text-2xl font-bold">VitaFit</span>
                <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label="Close mobile menu" className="p-2">
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-col gap-2 overflow-y-auto">
                {NAV_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className="py-2.5 px-3 rounded-xl text-sm font-medium hover:bg-[#82977B]/15"
                  >
                    {lang === 'hi' ? item.labelHi : item.labelEn}
                  </Link>
                ))}
                <hr className="border-[var(--vf-border)] my-1" />
                <Link to="/comparison" className="py-2 px-3 text-sm">Product Comparison</Link>
                <Link to="/manufacturing" className="py-2 px-3 text-sm">Manufacturing & Quality</Link>
                <Link to="/quality-safety" className="py-2 px-3 text-sm">Quality & Safety</Link>
                <Link to="/feedback" className="py-2 px-3 text-sm">Customer Feedback</Link>
                <Link to="/journal" className="py-2 px-3 text-sm">Journal</Link>
                <Link to="/faq" className="py-2 px-3 text-sm">FAQ</Link>
                <Link to="/track-order" className="py-2 px-3 text-sm">Track Order</Link>
                <Link to="/wishlist" className="py-2 px-3 text-sm">Wishlist ({wishlistIds.length})</Link>
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>

      {/* Page Body */}
      <main id="main-content" tabIndex={-1} className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="relative z-20 bg-[#0F261A] text-[#F7F4EB] border-t border-[#B99A56]/30 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/images/original/vitafit-logo.jpg"
                alt="Original VitaFit crest"
                className="w-11 h-11 rounded-full object-cover border border-[#B99A56]"
              />
              <div>
                <div className="font-serif-editorial text-2xl font-bold">
                  Vita<span className="text-[#B99A56]">Fit</span>
                </div>
                <div className="text-[10px] tracking-[0.25em] uppercase text-[#82977B]">Est. 2023 • In Every Sip!</div>
              </div>
            </div>
            <p className="text-sm text-[#F7F4EB]/75 leading-relaxed">
              Wellness rooted in tradition, designed for today. A student-founded Indian herbal wellness brand exploring convenient ready-to-brew Kadha pouches.
            </p>
          </div>

          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-[#B99A56] mb-3">Explore</h3>
            <ul className="space-y-2 text-sm text-[#F7F4EB]/80">
              <li><Link to="/shop" className="hover:text-white">Shop & Formulations</Link></li>
              <li><Link to="/products/vitafit-shwas" className="hover:text-white">VitaFit Shwas</Link></li>
              <li><Link to="/products/vitafit-aarogya" className="hover:text-white">VitaFit Aarogya</Link></li>
              <li><Link to="/comparison" className="hover:text-white">Product Comparison</Link></li>
              <li><Link to="/ingredients" className="hover:text-white">Ingredient Library</Link></li>
              <li><Link to="/manufacturing" className="hover:text-white">Manufacturing Process</Link></li>
              <li><Link to="/quality-safety" className="hover:text-white">Quality & Safety</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-[#B99A56] mb-3">Connect & Enquiries</h3>
            <ul className="space-y-2 text-sm text-[#F7F4EB]/80">
              <li><Link to="/feedback" className="hover:text-white">Customer Feedback</Link></li>
              <li><Link to="/journal" className="hover:text-white">VitaFit Journal</Link></li>
              <li><Link to="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
              <li><Link to="/contact" className="hover:text-white">General & Support Contact</Link></li>
              <li><Link to="/enquiries/retailer" className="hover:text-white">Retailer Enquiries</Link></li>
              <li><Link to="/enquiries/distributor" className="hover:text-white">Distributor Enquiries</Link></li>
              <li><Link to="/enquiries/partnership" className="hover:text-white">Partnerships & Investors</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-serif-editorial text-xl font-semibold text-[#B99A56] mb-3">Policies & Account</h3>
            <ul className="space-y-2 text-sm text-[#F7F4EB]/80">
              <li><Link to="/track-order" className="hover:text-white">Track Order</Link></li>
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-white">Terms & Conditions</Link></li>
              <li><Link to="/shipping-policy" className="hover:text-white">Shipping Policy</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white">Cancellation & Refund Policy</Link></li>
              <li><Link to="/admin" className="text-[#B99A56] hover:underline">Administrator Portal</Link></li>
            </ul>
            {settings?.brandEmail && (
              <p className="mt-4 text-xs text-[#F7F4EB]/65">
                Contact: {settings.brandEmail}
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-white/10 py-6 px-4 text-center text-xs text-[#F7F4EB]/65 max-w-4xl mx-auto space-y-2">
          <p>
            VitaFit products are inspired by traditional herbal wellness practices and are not intended to diagnose, treat, cure or prevent any disease.
          </p>
          <p>© {new Date().getFullYear()} VitaFit. All rights reserved.</p>
        </div>
      </footer>

      {showBackToTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="fixed bottom-16 right-5 z-[110] p-3 rounded-full bg-[#12382A] text-[#F7F4EB] border border-[#B99A56]/50 shadow-lg hover:bg-[#0F261A] transition"
        >
          <ArrowUp className="w-4 h-4" aria-hidden="true" />
        </button>
      )}

      <CartDrawer />
      <GlobalSearchDialog />
      <CompareDrawer />
      <FeedbackWidget />
      <ToastStack />
    </div>
  );
}
