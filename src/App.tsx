import { useEffect, useState } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Hours from "./components/Hours";
import SpecialsBanner from "./components/SpecialsBanner";
import Menu from "./components/Menu";
import Delivery from "./components/Delivery";
import Location from "./components/Location";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Toast from "./components/Toast";
import WhatsAppFloat from "./components/WhatsAppFloat";
import Cart from "./components/Cart";
import LoginModal from "./components/LoginModal";
import SignupModal from "./components/SignupModal";
import AccountModal from "./components/AccountModal";
import AdminPanel from "./components/AdminPanel";
import Seo from "./components/Seo";
import PromoBanner from "./components/PromoBanner";
import LegalModal from "./components/LegalModal";
import { trackGrowthEvent } from "./lib/analytics";

function AppContent() {
  const { session, authLoading } = useApp();
  const canAdmin = session?.isOwner || session?.isAdmin || false;
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [showAccount, setShowAccount] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showCart, setShowCart] = useState(false);
  const [legalModal, setLegalModal] = useState<"privacy" | "terms" | null>(null);

  useEffect(() => {
    // Wait for auth to resolve so staff visits (admin/owner) never inflate
    // the cafe owner's real customer analytics.
    if (authLoading || canAdmin) return;
    const source = new URLSearchParams(window.location.search).get("source");
    trackGrowthEvent("site_visit", source ? { source } : {});
    if (source === "qr") trackGrowthEvent("qr_scan", { source: "qr" });
  }, [authLoading, canAdmin]);

  return (
    <div className="min-h-screen flex flex-col bg-kaffix-ink text-kaffix-cream">
      <Seo />
      <Navbar
        onShowLogin={() => setShowLogin(true)}
        onShowSignup={() => setShowSignup(true)}
        onShowAccount={() => setShowAccount(true)}
        onShowAdmin={() => setShowAdmin(true)}
        onShowCart={() => setShowCart(true)}
      />

      <main className="flex-1">
        <Hero />
        <Hours />
        <SpecialsBanner />
        <PromoBanner />
        <Menu />
        <Delivery />
        <Location />
        <Contact />
      </main>

      <Footer onShowPrivacy={() => setLegalModal("privacy")} onShowTerms={() => setLegalModal("terms")} />
      <WhatsAppFloat />
      <Toast />

      {showCart && <Cart onClose={() => setShowCart(false)} />}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSwitchToSignup={() => {
            setShowLogin(false);
            setShowSignup(true);
          }}
        />
      )}
      {showSignup && (
        <SignupModal
          onClose={() => setShowSignup(false)}
          onSwitchToLogin={() => {
            setShowSignup(false);
            setShowLogin(true);
          }}
        />
      )}
      {showAccount && <AccountModal onClose={() => setShowAccount(false)} />}
      {legalModal && <LegalModal type={legalModal} onClose={() => setLegalModal(null)} />}
      {showAdmin && canAdmin && <AdminPanel onClose={() => setShowAdmin(false)} />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
