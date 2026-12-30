import { useEffect, useState } from "react";
import { AppShell, type AppPage } from "./components/AppShell";
import { AuthPage, type AuthTab } from "./components/AuthPage";
import { WelcomePage } from "./components/WelcomePage";
import {
  addMarketPrice,
  clearCart,
  getAllTransactions,
  getCart,
  getMarketPrices,
  getPublicUsers,
  getSavedLanguage,
  getUserCount,
  getUserTransactions,
  saveCart,
  saveCartAsTransactions,
  saveLanguage,
  type CartItem,
  type MarketPriceRecord,
} from "./data/storage";
import {
  TRANSLATIONS,
  type LanguageCode,
} from "./i18n/translations";
import {
  loadCropModelFromServer,
  type CropModelData,
} from "./lib/cropModel";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { CartTransactionsPage } from "./pages/CartTransactionsPage";
import { CropLibraryPage } from "./pages/CropLibraryPage";
import { CropRecommendationPage } from "./pages/CropRecommendationPage";
import { FarmingAssistantPage } from "./pages/FarmingAssistantPage";
import { FertilizerGuidePage } from "./pages/FertilizerGuidePage";
import { HomePage } from "./pages/HomePage";
import { MandiPricesPage } from "./pages/MandiPricesPage";
import { MarketComparisonPage } from "./pages/MarketComparisonPage";
import { WeatherPage } from "./pages/WeatherPage";

interface SessionState {
  loggedIn: boolean;
  username: string;
  role: "user" | "admin";
  // Admin Bearer token is kept strictly in memory (never localStorage/sessionStorage)
  adminToken?: string;
}

function getInitialLanguage(): LanguageCode {
  const saved = getSavedLanguage();
  if (saved === "hi" || saved === "mr" || saved === "en") {
    return saved;
  }
  return "en";
}

export default function App() {
  const [language, setLanguage] = useState<LanguageCode>(() =>
    getInitialLanguage()
  );
  const [showAuth, setShowAuth] = useState(false);
  const [authTab, setAuthTab] = useState<AuthTab>("login");
  const [pendingPage, setPendingPage] = useState<AppPage>("home");
  const [activePage, setActivePage] = useState<AppPage>("home");
  const [session, setSession] = useState<SessionState>({
    loggedIn: false,
    username: "",
    role: "user",
  });

  // Shared reactive state backed by src/data/storage.ts
  const [marketPrices, setMarketPrices] = useState<MarketPriceRecord[]>(() =>
    getMarketPrices()
  );
  const [cart, setCart] = useState<CartItem[]>(() => getCart());
  const [dataVersion, setDataVersion] = useState(0);

  // Random Forest model state (loaded from /crop_model.json or uploaded file)
  const [cropModel, setCropModel] = useState<CropModelData | null>(null);
  const [modelLoading, setModelLoading] = useState(true);
  const [modelError, setModelError] = useState<string | null>(null);

  const t = TRANSLATIONS[language];

  useEffect(() => {
    document.documentElement.lang = language;
    saveLanguage(language);
  }, [language]);

  useEffect(() => {
    let active = true;
    loadCropModelFromServer().then(({ model, error }) => {
      if (!active) return;
      setCropModel(model);
      setModelError(error);
      setModelLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  function handleLanguageChange(next: LanguageCode) {
    setLanguage(next);
  }

  function handleOpenAuth(tab: AuthTab = "login", targetPage: AppPage = "home") {
    setAuthTab(tab);
    setPendingPage(targetPage);
    setShowAuth(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleAuthSuccess(next: {
    username: string;
    role: "user" | "admin";
    adminToken?: string;
  }) {
    setSession({
      loggedIn: true,
      username: next.username,
      role: next.role,
      adminToken: next.adminToken,
    });
    const destination =
      pendingPage === "admin-dashboard" && next.role !== "admin"
        ? "home"
        : pendingPage;
    setActivePage(destination);
    setPendingPage("home");
    setShowAuth(false);
    setDataVersion((v) => v + 1);
  }

  function handleLogout() {
    if (session.adminToken) {
      fetch("/api/admin/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.adminToken}` },
      }).catch(() => {
        // Ignore network errors during logout cleanup
      });
    }
    clearCart();
    setCart([]);
    setSession({ loggedIn: false, username: "", role: "user" });
    setActivePage("home");
    setShowAuth(false);
  }

  function handleAddMarketPrice(input: {
    crop: string;
    market: string;
    price: number;
    date: string;
    state: string;
  }) {
    addMarketPrice(input);
    setMarketPrices(getMarketPrices());
  }

  function handleAddToCart(item: {
    itemName: string;
    quantity: number;
    unitPrice: number;
  }) {
    const newItem: CartItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      itemName: item.itemName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: item.quantity * item.unitPrice,
    };
    const next = [...cart, newItem];
    setCart(next);
    saveCart(next);
  }

  function handleRemoveFromCart(id: string) {
    const next = cart.filter((item) => item.id !== id);
    setCart(next);
    saveCart(next);
  }

  function handleClearCart() {
    clearCart();
    setCart([]);
  }

  function handleCompleteTransaction() {
    if (cart.length === 0) return;
    saveCartAsTransactions(session.username, cart);
    setCart([]);
    setDataVersion((v) => v + 1);
  }

  if (!session.loggedIn) {
    if (showAuth) {
      return (
        <AuthPage
          t={t}
          language={language}
          onLanguageChange={handleLanguageChange}
          initialTab={authTab}
          onBack={() => setShowAuth(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      );
    }
    return (
      <WelcomePage
        t={t}
        language={language}
        onLanguageChange={handleLanguageChange}
        onOpenAuth={handleOpenAuth}
      />
    );
  }

  // Read fresh snapshot from storage module (triggers cleanly via dataVersion)
  void dataVersion;
  const userTransactions = getUserTransactions(session.username);
  const allTransactions = session.role === "admin" ? getAllTransactions() : [];
  const publicUsers = session.role === "admin" ? getPublicUsers() : [];
  const userCount = getUserCount();

  return (
    <AppShell
      t={t}
      language={language}
      onLanguageChange={handleLanguageChange}
      username={session.username}
      role={session.role}
      activePage={activePage}
      cartCount={cart.length}
      onNavigate={setActivePage}
      onLogout={handleLogout}
    >
      {activePage === "home" && (
        <HomePage
          t={t}
          username={session.username}
          marketRecordCount={marketPrices.length}
          userCount={userCount}
          transactionCount={userTransactions.length}
          onNavigate={setActivePage}
        />
      )}

      {activePage === "crop-recommendation" && (
        <CropRecommendationPage
          t={t}
          language={language}
          model={cropModel}
          modelLoading={modelLoading}
          modelError={modelError}
          onModelLoaded={(loaded) => {
            setCropModel(loaded);
            setModelError(null);
          }}
        />
      )}

      {activePage === "crop-library" && (
        <CropLibraryPage t={t} language={language} />
      )}

      {activePage === "weather" && <WeatherPage t={t} language={language} />}

      {activePage === "mandi-prices" && (
        <MandiPricesPage
          t={t}
          language={language}
          records={marketPrices}
          onAddRecord={handleAddMarketPrice}
        />
      )}

      {activePage === "market-comparison" && (
        <MarketComparisonPage t={t} records={marketPrices} />
      )}

      {activePage === "fertilizer-guide" && <FertilizerGuidePage t={t} />}

      {activePage === "farming-assistant" && <FarmingAssistantPage t={t} />}

      {activePage === "cart-transactions" && (
        <CartTransactionsPage
          t={t}
          cart={cart}
          transactions={userTransactions}
          onAddToCart={handleAddToCart}
          onRemoveFromCart={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onCompleteTransaction={handleCompleteTransaction}
        />
      )}

      {activePage === "admin-dashboard" && (
        <AdminDashboardPage
          t={t}
          isAdmin={session.role === "admin"}
          users={publicUsers}
          transactions={allTransactions}
        />
      )}
    </AppShell>
  );
}
