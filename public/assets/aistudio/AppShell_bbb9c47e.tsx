import { useState, type ReactNode } from "react";
import {
  BarChart3,
  BookOpen,
  CloudSun,
  FlaskConical,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  ShieldCheck,
  ShoppingCart,
  Sprout,
  TrendingUp,
  X,
} from "lucide-react";
import type { LanguageCode, Translations } from "../i18n/translations";
import { LanguageSelect } from "./LanguageSelect";
import { AgroMaxxBrandMark } from "./ServiceLogos";

export type AppPage =
  | "home"
  | "crop-recommendation"
  | "crop-library"
  | "weather"
  | "mandi-prices"
  | "market-comparison"
  | "fertilizer-guide"
  | "farming-assistant"
  | "cart-transactions"
  | "admin-dashboard";

const PAGE_BACKGROUNDS: Record<AppPage, { src: string; position: string }> = {
  home: {
    src: "/src/assets/images/farm_home_meadow_1798522135169.jpg",
    position: "object-center",
  },
  "crop-recommendation": {
    src: "/src/assets/images/farm_crops_paddy_1798522137734.jpg",
    position: "object-center",
  },
  "crop-library": {
    src: "/src/assets/images/farm_welcome_sunrise_1798522136031.jpg",
    position: "object-bottom",
  },
  weather: {
    src: "/src/assets/images/farm_weather_hills_1798522137069.jpg",
    position: "object-top",
  },
  "mandi-prices": {
    src: "/src/assets/images/farm_market_harvest_1798522137595.jpg",
    position: "object-center",
  },
  "market-comparison": {
    src: "/src/assets/images/farm_auth_canopy_1798522135059.jpg",
    position: "object-center",
  },
  "fertilizer-guide": {
    src: "/src/assets/images/farm_market_harvest_1798522137595.jpg",
    position: "object-bottom",
  },
  "farming-assistant": {
    src: "/src/assets/images/farm_welcome_sunrise_1798522136031.jpg",
    position: "object-center",
  },
  "cart-transactions": {
    src: "/src/assets/images/farm_home_meadow_1798522135169.jpg",
    position: "object-left",
  },
  "admin-dashboard": {
    src: "/src/assets/images/farm_auth_canopy_1798522135059.jpg",
    position: "object-bottom",
  },
};

interface AppShellProps {
  t: Translations;
  language: LanguageCode;
  onLanguageChange: (code: LanguageCode) => void;
  username: string;
  role: "user" | "admin";
  activePage: AppPage;
  cartCount: number;
  onNavigate: (page: AppPage) => void;
  onLogout: () => void;
  children: ReactNode;
}

export function AppShell({
  t,
  language,
  onLanguageChange,
  username,
  role,
  activePage,
  cartCount,
  onNavigate,
  onLogout,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: Array<{
    id: AppPage;
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: "home", label: t.nav.home, icon: Home },
    {
      id: "crop-recommendation",
      label: t.nav.cropRecommendation,
      icon: Sprout,
    },
    { id: "crop-library", label: t.nav.cropLibrary, icon: BookOpen },
    { id: "weather", label: t.nav.weather, icon: CloudSun },
    { id: "mandi-prices", label: t.nav.mandiPrices, icon: TrendingUp },
    {
      id: "market-comparison",
      label: t.nav.marketComparison,
      icon: BarChart3,
    },
    {
      id: "fertilizer-guide",
      label: t.nav.fertilizerGuide,
      icon: FlaskConical,
    },
    {
      id: "farming-assistant",
      label: t.nav.farmingAssistant,
      icon: MessageSquare,
    },
    {
      id: "cart-transactions",
      label: t.nav.cartTransactions,
      icon: ShoppingCart,
      badge: cartCount > 0 ? cartCount : undefined,
    },
  ];

  if (role === "admin") {
    navItems.push({
      id: "admin-dashboard",
      label: t.nav.adminDashboard,
      icon: ShieldCheck,
    });
  }

  const activeItem = navItems.find((item) => item.id === activePage);
  const activeBg = PAGE_BACKGROUNDS[activePage];
  const mobileQuickItems = navItems.slice(0, 4);

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex bg-[#f4f8f5] text-[#14231a]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-[#dce9df] sticky top-0 h-screen">
        <div className="h-16 px-5 border-b border-[#e5efe7] flex items-center gap-2.5">
          <AgroMaxxBrandMark size={36} />
          <span className="text-lg font-bold tracking-tight text-[#174d2b] whitespace-nowrap">
            {t.common.appName}
          </span>
        </div>

        <nav
          aria-label="Main navigation"
          className="flex-1 overflow-y-auto px-3 py-4 space-y-1"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activePage;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between gap-2.5 px-3 h-10 rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                  isActive
                    ? "bg-[#e7f4ea] text-[#14552e] font-semibold"
                    : "text-[#405849] hover:bg-[#f2f8f3] hover:text-[#174d2b]"
                }`}
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      isActive ? "text-[#176236]" : "text-[#637d6d]"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.badge !== undefined && (
                  <span className="text-xs font-semibold tabular-nums text-[#176236]">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#e5efe7] space-y-3">
          <div className="px-1">
            <p className="text-sm font-semibold text-[#174d2b] truncate">
              {username}
            </p>
            <p className="text-xs text-[#5d7465]">
              {role === "admin" ? t.common.adminAccount : t.common.userAccount}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="w-full inline-flex items-center justify-center gap-2 h-10 rounded-lg bg-[#176236] hover:bg-[#124d2b] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>{t.common.logout}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] bg-white h-full flex flex-col shadow-xl">
            <div className="h-14 px-4 border-b border-[#e5efe7] flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-base font-bold text-[#174d2b]">
                <AgroMaxxBrandMark size={26} />
                {t.common.appName}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="w-10 h-10 flex items-center justify-center rounded-lg text-[#405849] hover:bg-[#f2f8f3] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activePage;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors cursor-pointer text-left ${
                      isActive
                        ? "bg-[#e7f4ea] text-[#14552e] font-semibold"
                        : "text-[#405849] hover:bg-[#f2f8f3]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span className="text-xs font-semibold tabular-nums text-[#176236]">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-[#e5efe7] space-y-3">
              <div>
                <p className="text-sm font-semibold text-[#174d2b] truncate">
                  {username}
                </p>
                <p className="text-xs text-[#5d7465]">
                  {role === "admin"
                    ? t.common.adminAccount
                    : t.common.userAccount}
                </p>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-[#176236] text-white text-sm font-semibold cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>{t.common.logout}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area with distinct green farm background per page */}
      <div className="relative flex-1 flex flex-col min-w-0 bg-gradient-to-br from-[#eef6f0] via-[#f4f8f5] to-[#e5f1e8]">
        {/* Full-area page background photo */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 lg:left-64 z-0 overflow-hidden"
        >
          <img
            key={activePage}
            src={activeBg.src}
            alt=""
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
            className={`w-full h-full object-cover transition-opacity duration-300 ${activeBg.position}`}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f4f9f5]/80 via-[#f2f8f3]/72 to-[#e7f2ea]/82 backdrop-blur-[1px]" />
        </div>

        {/* Compact Top Header */}
        <header className="sticky top-0 z-20 h-14 lg:h-16 bg-white/90 backdrop-blur border-b border-[#dce9df] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 -ml-1.5 flex items-center justify-center rounded-lg text-[#174d2b] hover:bg-[#eef6f0] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#627a6b] whitespace-nowrap">
                {t.common.appName}
              </span>
              <span className="hidden sm:inline text-[#b7cabd]" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-[#174d2b] truncate">
                {activeItem?.label ?? t.nav.home}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <LanguageSelect
              value={language}
              onChange={onLanguageChange}
              label={t.common.language}
            />
            <button
              type="button"
              onClick={onLogout}
              className="hidden sm:inline-flex lg:hidden items-center gap-1.5 px-3 h-10 rounded-lg border border-[#d6e4d9] bg-white hover:bg-[#f2f8f3] text-[#174d2b] text-sm font-medium cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>{t.common.logout}</span>
            </button>
          </div>
        </header>

        <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-24 lg:pb-8">
          {children}
        </main>

        <footer className="relative z-10 hidden lg:block border-t border-[#e1ece3] bg-white/90 backdrop-blur py-5 px-6 text-center text-xs text-[#5d7265] space-y-0.5">
          <p className="font-semibold text-[#174d2b]">{t.common.appName}</p>
          <p>{t.common.tagline}</p>
          <p>{t.common.educationalNote}</p>
        </footer>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Quick navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white border-t border-[#dce9df] grid grid-cols-5 h-16"
      >
        {mobileQuickItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.id === activePage;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium cursor-pointer min-w-0 ${
                isActive ? "text-[#176236] font-semibold" : "text-[#587061]"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 px-1 text-[10px] font-medium text-[#587061] cursor-pointer"
        >
          <Menu className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span className="truncate max-w-full">
            {language === "en" ? "More" : "अधिक"}
          </span>
        </button>
      </nav>
    </div>
  );
}
