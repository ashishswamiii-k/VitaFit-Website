import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { PublicLayout } from './layouts/PublicLayout';
import { OpeningIntroSplash, SkeletonCard } from './animations/MotionPrimitives';
import { HomePage } from './pages/public/HomePage';
import { ShopPage } from './pages/public/ShopPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { ComparisonPage } from './pages/public/ComparisonPage';
import { IngredientsPage } from './pages/public/IngredientsPage';
import { StoryPage } from './pages/public/StoryPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ManufacturingPage } from './pages/public/ManufacturingPage';
import { QualitySafetyPage } from './pages/public/QualitySafetyPage';
import { FeedbackPage } from './pages/public/FeedbackPage';
import { JournalPage } from './pages/public/JournalPage';
import { FaqPage } from './pages/public/FaqPage';
import { EnquiriesPage } from './pages/public/EnquiriesPage';
import { PolicyPage } from './pages/public/PolicyPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { LoginPage, RecoverPasswordPage, RegisterPage } from './pages/customer/AuthPages';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { OrderConfirmationPage } from './pages/customer/OrderConfirmationPage';
import { TrackOrderPage } from './pages/customer/TrackOrderPage';
import { AccountDashboardPage } from './pages/customer/AccountDashboardPage';

const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <OpeningIntroSplash />
        <Suspense
          fallback={
            <div className="max-w-5xl mx-auto p-10">
              <SkeletonCard />
            </div>
          }
        >
          <Routes>
            <Route element={<PublicLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/products/vitafit-shwas" element={<ProductDetailPage forcedSlug="vitafit-shwas" />} />
              <Route path="/products/vitafit-aarogya" element={<ProductDetailPage forcedSlug="vitafit-aarogya" />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/comparison" element={<ComparisonPage />} />
              <Route path="/ingredients" element={<IngredientsPage />} />
              <Route path="/our-story" element={<StoryPage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/manufacturing" element={<ManufacturingPage />} />
              <Route path="/quality-safety" element={<QualitySafetyPage />} />
              <Route path="/feedback" element={<FeedbackPage />} />
              <Route path="/journal" element={<JournalPage />} />
              <Route path="/journal/:slug" element={<JournalPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/contact" element={<EnquiriesPage defaultType="general" />} />
              <Route path="/support" element={<EnquiriesPage defaultType="support" />} />
              <Route path="/enquiries/retailer" element={<EnquiriesPage defaultType="retailer" />} />
              <Route path="/enquiries/distributor" element={<EnquiriesPage defaultType="distributor" />} />
              <Route path="/enquiries/partnership" element={<EnquiriesPage defaultType="partnership" />} />
              <Route path="/privacy-policy" element={<PolicyPage kind="privacy" />} />
              <Route path="/terms" element={<PolicyPage kind="terms" />} />
              <Route path="/shipping-policy" element={<PolicyPage kind="shipping" />} />
              <Route path="/refund-policy" element={<PolicyPage kind="refund" />} />

              {/* Customer Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/recover-password" element={<RecoverPasswordPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-confirmation/:orderNumber" element={<OrderConfirmationPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/account" element={<AccountDashboardPage initialTab="overview" />} />
              <Route path="/account/orders" element={<AccountDashboardPage initialTab="orders" />} />
              <Route path="/account/addresses" element={<AccountDashboardPage initialTab="addresses" />} />
              <Route path="/account/feedback" element={<AccountDashboardPage initialTab="feedback" />} />
              <Route path="/account/notifications" element={<AccountDashboardPage initialTab="notifications" />} />
              <Route path="/account/settings" element={<AccountDashboardPage initialTab="settings" />} />
              <Route path="/wishlist" element={<AccountDashboardPage initialTab="wishlist" />} />

              {/* Admin Portal */}
              <Route path="/admin/*" element={<AdminDashboardPage />} />

              {/* Friendly 404 */}
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
}
export default App;
