import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { Gift } from 'lucide-react';
import { AccountModal } from './components/AccountModal';
import { CartDrawer } from './components/CartDrawer';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { SearchModal } from './components/SearchModal';
import { WelcomeModal } from './components/WelcomeModal';
import { WhatsAppButton } from './components/WhatsAppButton';
import { CatalogProvider } from './context/CatalogContext';
import { StoreProvider, useStore } from './context/StoreContext';
import { AdminPage } from './pages/admin/AdminPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { CollectionPage } from './pages/CollectionPage';
import { HomePage } from './pages/HomePage';
import { PolicyPage } from './pages/PolicyPage';
import { ProductDetailPage } from './pages/ProductDetailPage';

const StoreShell: React.FC = () => {
  const { toast, welcomeClaimedEmail, setIsWelcomeOpen } = useStore();

  return (
    <div className="flex min-h-screen flex-col bg-white text-[#2B2B2B]">
      <Header />

      <div className="flex-1">
        <Outlet />
      </div>

      <Footer />

      {/* Overlays & Conversion Triggers */}
      <CartDrawer />
      <SearchModal />
      <AccountModal />
      <WelcomeModal />
      <WhatsAppButton />

      {/* Discreet 10% OFF trigger pill on bottom-left */}
      {!welcomeClaimedEmail && (
        <button
          type="button"
          onClick={() => setIsWelcomeOpen(true)}
          className="fixed bottom-5 left-5 z-30 hidden items-center gap-2 rounded-full border border-[#C5A059]/60 bg-white/95 px-4 py-2.5 text-xs font-medium text-[#2B2B2B] shadow-[0_8px_24px_rgba(43,43,43,0.08)] backdrop-blur-sm transition-all hover:border-[#C5A059] hover:shadow-md sm:inline-flex cursor-pointer"
        >
          <Gift className="h-4 w-4 text-[#D91A1A]" />
          <span>10% OFF 1ª Compra</span>
        </button>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C5A059]/50 bg-[#2B2B2B] px-5 py-2.5 text-xs font-medium text-white shadow-lg animate-fade-up"
        >
          {toast}
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <CatalogProvider>
        <StoreProvider>
          <Routes>
            <Route path="/admin/*" element={<AdminPage />} />
            <Route element={<StoreShell />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/colecao" element={<CollectionPage />} />
              <Route path="/colecao/:slug" element={<CollectionPage />} />
              <Route path="/produto/:slug" element={<ProductDetailPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/politicas/:topic" element={<PolicyPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </StoreProvider>
      </CatalogProvider>
    </BrowserRouter>
  );
}

export default App;
