import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Globe,
  Info,
  Layers,
  LogIn,
  MapPin,
  Menu,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import { getCropCardStyle } from "../data/cropCardStyles";
import { CROP_LIBRARY, type CropEntry } from "../data/cropLibrary";
import { getMarketPrices, getSavedWeather } from "../data/storage";
import { CROP_POPUP_LABELS, getCropCareGuide } from "../i18n/cropCareGuides";
import {
  CROP_TRANSLATIONS,
  getLocalizedCrop,
  getLocalizedMarket,
} from "../i18n/cropTranslations";
import type { LanguageCode, Translations } from "../i18n/translations";
import {
  getAssistantAnswerKey,
  type AssistantAnswerKey,
} from "../lib/assistant";
import { DEMO_MANDI_PROVIDER } from "../lib/mandiDataProvider";
import type { AppPage } from "./AppShell";
import { CropInfoModal } from "./CropInfoModal";
import { LanguageSelect } from "./LanguageSelect";
import { AgroMaxxBrandMark, SERVICE_LOGOS, ServiceLogo3D } from "./ServiceLogos";

interface WelcomePageProps {
  t: Translations;
  language: LanguageCode;
  onLanguageChange: (code: LanguageCode) => void;
  onOpenAuth: (tab?: "login" | "signup", targetPage?: AppPage) => void;
}

type PublicPageId = "home" | "about" | "services" | "contact";

type WelcomeServiceId =
  | "crop-recommendation"
  | "weather"
  | "mandi-prices"
  | "crop-library"
  | "fertilizer-guide"
  | "farming-assistant";

function parseHashToPage(hash: string): PublicPageId {
  const clean = hash.replace(/^#/, "").toLowerCase();
  if (clean === "about") return "about";
  if (clean === "services") return "services";
  if (clean === "contact") return "contact";
  return "home";
}

export function WelcomePage({
  t,
  language,
  onLanguageChange,
  onOpenAuth,
}: WelcomePageProps) {
  const [activePublicPage, setActivePublicPage] = useState<PublicPageId>(() =>
    typeof window !== "undefined" ? parseHashToPage(window.location.hash) : "home"
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [selectedId, setSelectedId] = useState<WelcomeServiceId | null>(null);
  const [animNonce, setAnimNonce] = useState(0);
  const previewRef = useRef<HTMLDivElement | null>(null);

  const [quickCropQuery, setQuickCropQuery] = useState("");
  const [selectedCrop, setSelectedCrop] = useState<CropEntry | null>(null);
  const [miniQuestion, setMiniQuestion] = useState("");
  const [miniReplyKey, setMiniReplyKey] = useState<AssistantAnswerKey | null>(null);
  const [lastAsked, setLastAsked] = useState("");
  const popupLabels = CROP_POPUP_LABELS[language];

  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactSent, setContactSent] = useState(false);

  const [previewMandiCrop, setPreviewMandiCrop] = useState<string>("All");
  const [previewMandiQuery, setPreviewMandiQuery] = useState("");
  const sampleMarketRows = useMemo(() => getMarketPrices().slice(0, 4), []);
  const previewMandiQuotes = useMemo(() => {
    const demo = DEMO_MANDI_PROVIDER.loadSampleQuotes();
    const saved = DEMO_MANDI_PROVIDER.normalizeSavedRecords(getMarketPrices());
    return [...demo, ...saved];
  }, []);
  const previewMandiCrops = useMemo(() => {
    const stats = new Map<string, { sum: number; count: number }>();
    for (const row of previewMandiQuotes) {
      const cur = stats.get(row.crop) || { sum: 0, count: 0 };
      cur.sum += row.price;
      cur.count += 1;
      stats.set(row.crop, cur);
    }
    return Array.from(stats.entries())
      .map(([crop, stat]) => ({
        crop,
        displayName:
          language === "en"
            ? crop
            : CROP_TRANSLATIONS[language][crop]?.crop ?? crop,
        avgPrice: Math.round(stat.sum / stat.count),
      }))
      .sort((a, b) => a.crop.localeCompare(b.crop));
  }, [previewMandiQuotes, language]);
  const filteredPreviewMandiCrops = useMemo(() => {
    const q = previewMandiQuery.trim().toLowerCase();
    if (!q) return previewMandiCrops;
    return previewMandiCrops.filter(
      (c) =>
        c.crop.toLowerCase().includes(q) ||
        c.displayName.toLowerCase().includes(q)
    );
  }, [previewMandiCrops, previewMandiQuery]);
  const activePreviewMandiQuotes = useMemo(
    () =>
      previewMandiCrop === "All"
        ? previewMandiQuotes
        : previewMandiQuotes.filter((r) => r.crop === previewMandiCrop),
    [previewMandiQuotes, previewMandiCrop]
  );
  const previewMandiSummary = useMemo(() => {
    if (activePreviewMandiQuotes.length === 0) {
      return { avg: 0, high: 0, low: 0, topMarkets: [] as Array<{ market: string; price: number }> };
    }
    let sum = 0;
    let high = activePreviewMandiQuotes[0].price;
    let low = activePreviewMandiQuotes[0].price;
    const byMarket = new Map<string, { sum: number; count: number }>();
    for (const r of activePreviewMandiQuotes) {
      sum += r.price;
      if (r.price > high) high = r.price;
      if (r.price < low) low = r.price;
      const m = byMarket.get(r.market) || { sum: 0, count: 0 };
      m.sum += r.price;
      m.count += 1;
      byMarket.set(r.market, m);
    }
    const topMarkets = Array.from(byMarket.entries())
      .map(([market, stat]) => ({ market, price: Math.round(stat.sum / stat.count) }))
      .sort((a, b) => b.price - a.price)
      .slice(0, 5);
    return {
      avg: Math.round(sum / activePreviewMandiQuotes.length),
      high,
      low,
      topMarkets,
    };
  }, [activePreviewMandiQuotes]);
  const savedWeather = useMemo(() => getSavedWeather(), []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePublicPage(parseHashToPage(window.location.hash));
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  useEffect(() => {
    if (activePublicPage === "services" && selectedId && previewRef.current) {
      previewRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [activePublicPage, selectedId, animNonce]);

  const quickCropResults = useMemo(() => {
    const q = quickCropQuery.trim().toLowerCase();
    const list = q
      ? CROP_LIBRARY.filter((c) => {
          const loc = getLocalizedCrop(c, language);
          return (
            c.crop.toLowerCase().includes(q) ||
            c.category.toLowerCase().includes(q) ||
            c.season.toLowerCase().includes(q) ||
            loc.crop.toLowerCase().includes(q) ||
            loc.category.toLowerCase().includes(q) ||
            loc.season.toLowerCase().includes(q)
          );
        })
      : CROP_LIBRARY;
    return list.slice(0, 6);
  }, [quickCropQuery, language]);

  const navLinks: Array<{ id: PublicPageId; label: string }> = [
    { id: "home", label: t.nav.welcomeHome },
    { id: "about", label: t.nav.about },
    { id: "services", label: t.nav.services },
    { id: "contact", label: t.nav.contact },
  ];

  const services: Array<{
    id: WelcomeServiceId;
    title: string;
    desc: string;
    ctaLabel: string;
  }> = [
    {
      id: "crop-recommendation",
      title: t.welcome.serviceCropTitle,
      desc: t.welcome.serviceCropDesc,
      ctaLabel: t.nav.cropRecommendation,
    },
    {
      id: "weather",
      title: t.welcome.serviceWeatherTitle,
      desc: t.welcome.serviceWeatherDesc,
      ctaLabel: t.nav.weather,
    },
    {
      id: "mandi-prices",
      title: t.welcome.serviceMandiTitle,
      desc: t.welcome.serviceMandiDesc,
      ctaLabel: t.nav.mandiPrices,
    },
    {
      id: "crop-library",
      title: t.welcome.serviceLibraryTitle,
      desc: t.welcome.serviceLibraryDesc,
      ctaLabel: t.nav.cropLibrary,
    },
    {
      id: "fertilizer-guide",
      title: t.welcome.serviceFertilizerTitle,
      desc: t.welcome.serviceFertilizerDesc,
      ctaLabel: t.nav.fertilizerGuide,
    },
    {
      id: "farming-assistant",
      title: t.welcome.serviceAssistantTitle,
      desc: t.welcome.serviceAssistantDesc,
      ctaLabel: t.nav.farmingAssistant,
    },
  ];

  const selectedService = selectedId
    ? services.find((s) => s.id === selectedId) ?? null
    : null;
  const selectedLogo = selectedId ? SERVICE_LOGOS[selectedId] : null;

  function navigatePublic(page: PublicPageId, preselectService?: WelcomeServiceId) {
    setActivePublicPage(page);
    setMobileNavOpen(false);
    if (preselectService) {
      setSelectedId(preselectService);
      setAnimNonce((n) => n + 1);
    }
    if (typeof window !== "undefined") {
      const nextHash = page === "home" ? "#home" : `#${page}`;
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, "", nextHash);
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function handleSelectService(id: WelcomeServiceId) {
    setSelectedId(id);
    setAnimNonce((n) => n + 1);
  }

  function handleMiniAsk(e: FormEvent) {
    e.preventDefault();
    const trimmed = miniQuestion.trim();
    if (!trimmed) return;
    setLastAsked(trimmed);
    setMiniReplyKey(getAssistantAnswerKey(trimmed));
    setMiniQuestion("");
  }

  function handleContactSubmit(e: FormEvent) {
    e.preventDefault();
    setContactError(null);
    if (!contactName.trim() || !contactMessage.trim()) {
      setContactError(t.welcome.contactErrRequired);
      return;
    }
    setContactSent(true);
    setContactName("");
    setContactEmail("");
    setContactMessage("");
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#eef6f0] via-[#f4f8f5] to-[#e6f2e9] text-[#14231a]">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#d9e7dc]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => navigatePublic("home")}
            className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-[#174d2b] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <AgroMaxxBrandMark size={40} />
            <span>{t.common.appName}</span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-2 text-sm font-medium"
          >
            {navLinks.map((link) => {
              const isActive = activePublicPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => navigatePublic(link.id)}
                  className={`relative px-3.5 h-10 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? "text-[#14552e] font-semibold bg-[#e9f5ec]"
                      : "text-[#3c5746] hover:text-[#174d2b] hover:bg-[#f2f8f3]"
                  }`}
                >
                  <span>{link.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-[#16a34a]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth("login")}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-[#176236] hover:bg-[#124d2b] text-white text-sm font-semibold transition-all hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.welcome.ctaButton}</span>
              <span className="sm:hidden">{t.auth.loginTab}</span>
            </button>

            <button
              type="button"
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((prev) => !prev)}
              className="md:hidden w-10 h-10 rounded-lg border border-[#d4e4d8] text-[#174d2b] flex items-center justify-center cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <nav
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#e1ece3] bg-white px-4 py-3 space-y-1"
          >
            {navLinks.map((link) => {
              const isActive = activePublicPage === link.id;
              return (
                <button
                  key={link.id}
                  type="button"
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => navigatePublic(link.id)}
                  className={`w-full text-left px-3.5 h-11 rounded-lg text-sm font-medium cursor-pointer transition-colors ${
                    isActive
                      ? "bg-[#e9f5ec] text-[#14552e] font-semibold"
                      : "text-[#3c5746] hover:bg-[#f2f8f3]"
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {activePublicPage === "home" && (
          <div key="page-home" className="animate-panel-enter space-y-12">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#103821] via-[#176236] to-[#269650] text-white px-6 py-14 sm:px-12 sm:py-20 shadow-sm">
              <img
                src="/src/assets/images/farm_welcome_sunrise_1798522136031.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-b from-[#0a2917]/75 via-[#103b22]/55 to-[#0b2917]/80"
              />
              <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5">
                <div className="flex justify-center">
                  <LanguageSelect
                    value={language}
                    onChange={onLanguageChange}
                    label={t.common.language}
                    variant="glass"
                  />
                </div>

                <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-balance leading-tight drop-shadow-sm">
                  {t.welcome.heroTitle}
                </h1>
                <p className="text-lg sm:text-xl font-medium text-[#e2f8e7] drop-shadow-sm">
                  {t.welcome.heroSubtitle}
                </p>
                <p className="text-sm sm:text-base text-white/95 max-w-2xl mx-auto leading-relaxed drop-shadow-sm">
                  {t.welcome.heroDesc}
                </p>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenAuth("login")}
                    className="inline-flex items-center gap-2 px-6 h-12 rounded-lg bg-white text-[#124d2b] hover:bg-[#ecf8ef] font-semibold text-sm sm:text-base transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap shadow-sm"
                  >
                    <span>{t.welcome.ctaButton}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigatePublic("services")}
                    className="inline-flex items-center gap-2 px-6 h-12 rounded-lg bg-white/15 hover:bg-white/25 border border-white/40 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>{t.welcome.exploreServicesBtn}</span>
                  </button>
                </div>
              </div>
            </section>

            <section className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <button
                type="button"
                onClick={() => navigatePublic("about")}
                className="group bg-white border border-[#cfe1d3] border-b-[3px] border-b-[#98cca3] rounded-2xl p-6 text-left space-y-2.5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#16a34a] to-[#14532d] text-white flex items-center justify-center shadow-sm">
                  <Info className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-[#174d2b] flex items-center justify-between gap-2">
                  <span>{t.nav.about}</span>
                  <ArrowRight className="w-4 h-4 text-[#176236] group-hover:translate-x-1 transition-transform" />
                </h2>
                <p className="text-sm text-[#4a6254] leading-relaxed">
                  {t.welcome.aboutBody1}
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigatePublic("services")}
                className="group bg-white border border-[#c2dcf2] border-b-[3px] border-b-[#8cc0e8] rounded-2xl p-6 text-left space-y-2.5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0369a1] text-white flex items-center justify-center shadow-sm">
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-[#174d2b] flex items-center justify-between gap-2">
                  <span>{t.nav.services}</span>
                  <ArrowRight className="w-4 h-4 text-[#0369a1] group-hover:translate-x-1 transition-transform" />
                </h2>
                <p className="text-sm text-[#4a6254] leading-relaxed">
                  {t.welcome.servicesSubtitle}
                </p>
              </button>

              <button
                type="button"
                onClick={() => navigatePublic("contact")}
                className="group bg-white border border-[#ecd3b4] border-b-[3px] border-b-[#e0b27d] rounded-2xl p-6 text-left space-y-2.5 shadow-sm hover:-translate-y-1 hover:shadow-md transition-all cursor-pointer"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#fbbf24] to-[#c2410c] text-white flex items-center justify-center shadow-sm">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-[#174d2b] flex items-center justify-between gap-2">
                  <span>{t.nav.contact}</span>
                  <ArrowRight className="w-4 h-4 text-[#b45309] group-hover:translate-x-1 transition-transform" />
                </h2>
                <p className="text-sm text-[#4a6254] leading-relaxed">
                  {t.welcome.contactSubtitle}
                </p>
              </button>
            </section>

            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 className="text-2xl font-bold text-[#174d2b]">
                  {t.welcome.servicesTitle}
                </h2>
                <button
                  type="button"
                  onClick={() => navigatePublic("services")}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#176236] hover:underline underline-offset-4 cursor-pointer"
                >
                  <span>{t.welcome.exploreServicesBtn}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.map((service) => {
                  const logo = SERVICE_LOGOS[service.id];
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => navigatePublic("services", service.id)}
                      className={`group relative overflow-hidden rounded-2xl p-5 text-left flex items-center gap-4 transition-all duration-200 cursor-pointer border ${logo.cardBottomRimClass} ${logo.cardBorderClass} shadow-[0_8px_18px_-8px_rgba(20,58,34,0.14),inset_0_1px_0_rgba(255,255,255,0.88)] hover:-translate-y-1`}
                    >
                      <img
                        src={logo.bgImage}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                        className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${logo.bgPosition}`}
                      />
                      <div
                        aria-hidden="true"
                        className={`pointer-events-none absolute inset-0 ${logo.cardOverlayClass}`}
                      />
                      <div className="relative z-10">
                        <ServiceLogo3D logo={logo} size="sm" />
                      </div>
                      <div className="relative z-10 min-w-0 flex-1">
                        <h3 className="font-semibold text-[#133b22] truncate">
                          {service.title}
                        </h3>
                        <p className="text-xs text-[#3f5748] line-clamp-2 mt-0.5">
                          {service.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activePublicPage === "about" && (
          <div key="page-about" className="animate-panel-enter space-y-8">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#103821] to-[#1f7541] text-white px-6 py-10 sm:px-10 sm:py-14 shadow-sm">
              <img
                src="/src/assets/images/farm_crops_paddy_1798522137734.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0a2917]/82 via-[#114226]/66 to-[#0f3820]/50"
              />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-2xl space-y-2.5">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight drop-shadow-sm">
                    {t.welcome.aboutTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#e3f7e8] leading-relaxed">
                    {t.welcome.aboutSubtitle}
                  </p>
                </div>
                <LanguageSelect
                  value={language}
                  onChange={onLanguageChange}
                  label={t.common.language}
                  variant="glass"
                />
              </div>
            </section>

            <section className="bg-white border border-[#dce9df] border-b-[3px] border-b-[#98cca3] rounded-2xl p-6 sm:p-8 space-y-3 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#16a34a] to-[#14532d] text-white flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-[#174d2b]">
                  {t.welcome.aboutProblemTitle}
                </h2>
              </div>
              <p className="text-sm sm:text-base text-[#3c5244] leading-relaxed">
                {t.welcome.aboutProblemBody}
              </p>
              <p className="text-sm sm:text-base text-[#4f6758] leading-relaxed">
                {t.welcome.aboutBody2}
              </p>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <section className="bg-gradient-to-br from-white via-[#f4fbf5] to-[#e9f7ec] border border-[#c7e2cc] border-b-[3px] border-b-[#98cca3] rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#38bdf8] to-[#0369a1] text-white flex items-center justify-center shrink-0">
                    <Layers className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-bold text-[#174d2b]">
                    {t.welcome.aboutFeaturesTitle}
                  </h2>
                </div>
                <ul className="space-y-2.5 text-sm text-[#365040]">
                  {t.welcome.aboutFeaturesList.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-[#16a34a] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="bg-gradient-to-br from-white via-[#f3f9ff] to-[#e6f3fd] border border-[#c2dcf2] border-b-[3px] border-b-[#8cc0e8] rounded-2xl p-6 space-y-4 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#60a5fa] to-[#1e3a8a] text-white flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <h2 className="text-xl font-bold text-[#174d2b]">
                    {t.welcome.aboutTechTitle}
                  </h2>
                </div>
                <ul className="space-y-2.5 text-sm text-[#2c465e]">
                  {t.welcome.aboutTechList.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2
                        className="w-4 h-4 text-[#0284c7] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <section className="bg-amber-50 border border-amber-200 border-b-[3px] border-b-amber-300 rounded-2xl p-6 sm:p-7 space-y-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="text-xl font-bold text-amber-950">
                  {t.welcome.aboutLimitsTitle}
                </h2>
              </div>
              <ul className="space-y-2 text-sm text-amber-950 leading-relaxed list-disc pl-5">
                {t.welcome.aboutLimitsList.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => navigatePublic("services")}
                className="inline-flex items-center gap-2 px-6 h-11 rounded-lg border border-[#b9d6c0] bg-white hover:bg-[#f2f8f3] text-[#174d2b] font-semibold text-sm cursor-pointer"
              >
                <span>{t.welcome.exploreServicesBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth("login")}
                className="inline-flex items-center gap-2 px-6 h-11 rounded-lg bg-[#176236] hover:bg-[#124d2b] text-white font-semibold text-sm cursor-pointer"
              >
                <LogIn className="w-4 h-4" aria-hidden="true" />
                <span>{t.welcome.ctaButton}</span>
              </button>
            </div>
          </div>
        )}

        {activePublicPage === "services" && (
          <div key="page-services" className="animate-panel-enter space-y-8">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123d25] to-[#237a43] text-white px-6 py-10 sm:px-10 sm:py-12 shadow-sm">
              <img
                src="/src/assets/images/farm_home_meadow_1798522135169.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0c2d1b]/82 via-[#124227]/64 to-[#103821]/45"
              />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-2xl space-y-2">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight drop-shadow-sm">
                    {t.welcome.servicesTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#e3f7e8]">
                    {t.welcome.servicesSubtitle}
                  </p>
                </div>
                <LanguageSelect
                  value={language}
                  onChange={onLanguageChange}
                  label={t.common.language}
                  variant="glass"
                />
              </div>
            </section>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {services.map((service) => {
                const logo = SERVICE_LOGOS[service.id];
                const isSelected = selectedId === service.id;

                return (
                  <button
                    key={service.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelectService(service.id)}
                    className={`group relative overflow-hidden rounded-2xl p-6 text-left flex flex-col gap-3.5 transition-all duration-200 cursor-pointer border ${
                      logo.cardBottomRimClass
                    } ${
                      isSelected
                        ? `${logo.accentBorderClass} shadow-[0_16px_30px_-10px_rgba(20,58,34,0.28),inset_0_1px_0_rgba(255,255,255,0.92)] -translate-y-1.5 animate-card-tap`
                        : `${logo.cardBorderClass} shadow-[0_8px_20px_-8px_rgba(20,58,34,0.16),inset_0_1px_0_rgba(255,255,255,0.88)] hover:-translate-y-1.5 hover:shadow-[0_14px_28px_-10px_rgba(20,58,34,0.24)]`
                    }`}
                  >
                    <img
                      src={logo.bgImage}
                      alt=""
                      aria-hidden="true"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${logo.bgPosition}`}
                    />
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${
                        isSelected
                          ? logo.cardOverlaySelectedClass
                          : logo.cardOverlayClass
                      }`}
                    />

                    <div
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-1.5 z-10 origin-left transition-transform duration-300 ${
                        logo.accentBarClass
                      } ${
                        isSelected
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />

                    <div className="relative z-10 flex items-start justify-between gap-3">
                      <ServiceLogo3D
                        key={isSelected ? `${service.id}-${animNonce}` : service.id}
                        logo={logo}
                        size="md"
                        animate={isSelected}
                      />

                      <span
                        className={`text-xs font-medium transition-opacity duration-200 ${
                          isSelected
                            ? `${logo.accentTextClass} opacity-100`
                            : "text-[#6c8474] opacity-0 group-hover:opacity-100"
                        }`}
                      >
                        {isSelected
                          ? language === "hi"
                            ? "चयनित"
                            : language === "mr"
                            ? "निवडलेले"
                            : "Selected"
                          : language === "hi"
                          ? "खोलें"
                          : language === "mr"
                          ? "उघडा"
                          : "Preview"}
                      </span>
                    </div>

                    <div className="relative z-10 space-y-1.5 flex-1">
                      <h3 className="text-lg font-semibold text-[#133b22]">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[#3d5546] leading-relaxed">
                        {service.desc}
                      </p>
                    </div>

                    <div
                      className={`relative z-10 pt-1 inline-flex items-center gap-1.5 text-sm font-semibold ${logo.accentTextClass}`}
                    >
                      <span>
                        {language === "hi"
                          ? "विवरण देखें"
                          : language === "mr"
                          ? "तपशील पहा"
                          : "Try preview"}
                      </span>
                      <ArrowRight
                        className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedService && selectedLogo && (
              <div
                ref={previewRef}
                key={`${selectedService.id}-${animNonce}`}
                className={`animate-panel-enter scroll-mt-24 ${selectedLogo.panelTintClass} border ${selectedLogo.cardBorderClass} ${selectedLogo.cardBottomRimClass} rounded-2xl shadow-[0_14px_30px_-10px_rgba(20,58,34,0.2)] overflow-hidden`}
              >
                <div className={`h-1.5 w-full ${selectedLogo.accentBarClass}`} />
                <div className="p-6 sm:p-7 space-y-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <ServiceLogo3D logo={selectedLogo} size="sm" animate />
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-[#174d2b]">
                          {selectedService.title}
                        </h3>
                        <p className="text-sm text-[#52685a]">
                          {selectedService.desc}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedId(null)}
                      aria-label={
                        language === "hi"
                          ? "पूर्वावलोकन बंद करें"
                          : language === "mr"
                          ? "पूर्वावलोकन बंद करा"
                          : "Close preview"
                      }
                      className="w-9 h-9 rounded-lg border border-[#d9e7dc] text-[#4c6656] hover:bg-[#f2f8f3] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {selectedService.id === "crop-recommendation" && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      {[
                        { label: t.cropRec.nitrogen, val: "90" },
                        { label: t.cropRec.phosphorus, val: "42" },
                        { label: t.cropRec.potassium, val: "43" },
                        { label: t.cropRec.rainfall, val: "203 mm" },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl bg-[#f3f9f4] border border-[#dce9df] p-3.5"
                        >
                          <p className="text-xs text-[#597262]">{stat.label}</p>
                          <p className="text-lg font-bold text-[#174d2b] tabular-nums mt-0.5">
                            {stat.val}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  {selectedService.id === "weather" && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                      <div className="rounded-xl bg-[#eff8ff] border border-[#cfe5f8] p-3.5">
                        <p className="text-xs text-[#3c6a8f]">
                          {t.weather.locationHeading}
                        </p>
                        <p className="text-lg font-bold text-[#0c4a6e] mt-0.5">
                          {savedWeather.city}
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#eff8ff] border border-[#cfe5f8] p-3.5">
                        <p className="text-xs text-[#3c6a8f]">
                          {t.weather.temperature}
                        </p>
                        <p className="text-lg font-bold text-[#0c4a6e] tabular-nums mt-0.5">
                          {savedWeather.temperature} °C
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#eff8ff] border border-[#cfe5f8] p-3.5">
                        <p className="text-xs text-[#3c6a8f]">
                          {t.weather.humidity}
                        </p>
                        <p className="text-lg font-bold text-[#0c4a6e] tabular-nums mt-0.5">
                          {savedWeather.humidity}%
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#eff8ff] border border-[#cfe5f8] p-3.5">
                        <p className="text-xs text-[#3c6a8f]">
                          {t.weather.rainfall}
                        </p>
                        <p className="text-lg font-bold text-[#0c4a6e] tabular-nums mt-0.5">
                          {savedWeather.rainfall} mm
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedService.id === "mandi-prices" && (
                    <div className="rounded-xl overflow-hidden border border-[#b6c8dc] bg-[#f4f7fa] flex flex-col md:flex-row min-h-[380px]">
                      {/* Left Blue Bar — All Crops List */}
                      <aside className="w-full md:w-52 shrink-0 bg-[#163a6b] text-white flex flex-col border-b md:border-b-0 md:border-r border-[#0f294d]">
                        <div className="p-3 bg-[#123059] border-b border-blue-200/15 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold tracking-wide">
                              {language === "hi"
                                ? "सभी फसलें"
                                : language === "mr"
                                ? "सर्व पिके"
                                : "All Crops"}
                            </p>
                            <span className="text-[10px] font-semibold bg-white/15 px-1.5 py-0.5 rounded tabular-nums">
                              {previewMandiCrops.length}
                            </span>
                          </div>
                          <div className="relative">
                            <Search
                              className="w-3.5 h-3.5 text-blue-300 absolute left-2 top-1/2 -translate-y-1/2"
                              aria-hidden="true"
                            />
                            <input
                              type="search"
                              value={previewMandiQuery}
                              onChange={(e) => setPreviewMandiQuery(e.target.value)}
                              placeholder={t.library.searchPlaceholder}
                              className="w-full h-8 pl-7 pr-2 rounded-md bg-[#0d2444] border border-blue-300/20 text-[11px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-[#ea7c2d]"
                            />
                          </div>
                        </div>
                        <div className="overflow-y-auto max-h-48 md:max-h-[300px] p-1.5 space-y-0.5">
                          <button
                            type="button"
                            onClick={() => setPreviewMandiCrop("All")}
                            className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-xs font-semibold cursor-pointer ${
                              previewMandiCrop === "All"
                                ? "bg-[#ea7c2d] text-white"
                                : "text-blue-50 hover:bg-white/10"
                            }`}
                          >
                            <span>
                              {language === "hi"
                                ? "सभी फसलें"
                                : language === "mr"
                                ? "सर्व पिके"
                                : "All Crops"}
                            </span>
                            <span className="text-[10px] tabular-nums opacity-90">
                              {previewMandiCrops.length}
                            </span>
                          </button>
                          {filteredPreviewMandiCrops.map((item) => {
                            const active = previewMandiCrop === item.crop;
                            return (
                              <button
                                key={item.crop}
                                type="button"
                                onClick={() => setPreviewMandiCrop(item.crop)}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md text-left text-[11px] cursor-pointer ${
                                  active
                                    ? "bg-[#ea7c2d] text-white font-semibold"
                                    : "text-blue-50 hover:bg-white/10"
                                }`}
                              >
                                <span className="truncate">{item.displayName}</span>
                                <span className="tabular-nums opacity-90 shrink-0">
                                  ₹{item.avgPrice.toLocaleString("en-IN")}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </aside>

                      {/* Right Preview Dashboard */}
                      <div className="flex-1 min-w-0 flex flex-col">
                        <div className="bg-gradient-to-r from-[#e86a3a] to-[#f08b49] px-4 py-2.5 flex items-center justify-between gap-2 text-white">
                          <span className="text-xs font-bold truncate">
                            {previewMandiCrop === "All"
                              ? `${t.mandi.title} — ${
                                  language === "hi"
                                    ? "सभी फसलें"
                                    : language === "mr"
                                    ? "सर्व पिके"
                                    : "All Crops"
                                }`
                              : `${
                                  language === "en"
                                    ? previewMandiCrop
                                    : CROP_TRANSLATIONS[language][previewMandiCrop]?.crop ??
                                      previewMandiCrop
                                } — ${t.mandi.title}`}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wide bg-white/20 px-2 py-0.5 rounded shrink-0">
                            {t.common.demoDataBadge}
                          </span>
                        </div>
                        <div className="p-3.5 space-y-3">
                          <div className="grid grid-cols-3 gap-2.5">
                            <div className="rounded-lg bg-white border border-[#e2e8f0] p-2.5">
                              <p className="text-[10px] text-[#64748b]">
                                {language === "hi"
                                  ? "औसत ₹/क्विंटल"
                                  : language === "mr"
                                  ? "सरासरी ₹/क्विंटल"
                                  : "Avg ₹/qtl"}
                              </p>
                              <p className="text-sm sm:text-base font-bold text-[#0f172a] tabular-nums">
                                ₹{previewMandiSummary.avg.toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div className="rounded-lg bg-white border border-[#e2e8f0] p-2.5">
                              <p className="text-[10px] text-[#64748b]">
                                {language === "hi"
                                  ? "उच्चतम ₹/क्विंटल"
                                  : language === "mr"
                                  ? "कमाल ₹/क्विंटल"
                                  : "High ₹/qtl"}
                              </p>
                              <p className="text-sm sm:text-base font-bold text-emerald-700 tabular-nums">
                                ₹{previewMandiSummary.high.toLocaleString("en-IN")}
                              </p>
                            </div>
                            <div className="rounded-lg bg-white border border-[#e2e8f0] p-2.5">
                              <p className="text-[10px] text-[#64748b]">
                                {language === "hi"
                                  ? "न्यूनतम ₹/क्विंटल"
                                  : language === "mr"
                                  ? "किमान ₹/क्विंटल"
                                  : "Low ₹/qtl"}
                              </p>
                              <p className="text-sm sm:text-base font-bold text-rose-700 tabular-nums">
                                ₹{previewMandiSummary.low.toLocaleString("en-IN")}
                              </p>
                            </div>
                          </div>

                          <div className="rounded-lg bg-white border border-[#e2e8f0] p-3 space-y-2">
                            <p className="text-[11px] font-semibold text-[#1e293b]">
                              {language === "hi"
                                ? "प्रमुख मंडियों में औसत भाव (डेमो ₹/क्विंटल)"
                                : language === "mr"
                                ? "प्रमुख बाजारपेठांमधील सरासरी दर (डेमो ₹/क्विंटल)"
                                : "Top markets (simulated demo ₹/qtl)"}
                            </p>
                            <div className="space-y-1.5">
                              {previewMandiSummary.topMarkets.map((m) => {
                                const maxPrice = previewMandiSummary.topMarkets[0]?.price || 1;
                                const pct = Math.max(12, Math.round((m.price / maxPrice) * 100));
                                return (
                                  <div key={m.market} className="flex items-center gap-2 text-[11px]">
                                    <span className="w-24 truncate text-[#334155] shrink-0">
                                      {getLocalizedMarket(m.market, language)}
                                    </span>
                                    <div className="flex-1 h-2.5 bg-[#e2e8f0] rounded-full overflow-hidden">
                                      <div
                                        className="h-full bg-[#2563eb] rounded-full"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                    <span className="w-16 text-right font-semibold text-[#0f172a] tabular-nums shrink-0">
                                      ₹{m.price.toLocaleString("en-IN")}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <div className="overflow-x-auto rounded-lg border border-[#e2e8f0] bg-white">
                            <table className="w-full text-xs">
                              <thead className="bg-[#f8fafc] border-b border-[#e2e8f0] text-left text-[#334155]">
                                <tr>
                                  <th className="px-3 py-2 font-semibold">{t.mandi.colCrop}</th>
                                  <th className="px-3 py-2 font-semibold">{t.mandi.colMarket}</th>
                                  <th className="px-3 py-2 font-semibold text-right">{t.mandi.colPrice}</th>
                                  <th className="px-3 py-2 font-semibold">{t.mandi.colDate}</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[#eef2f6]">
                                {(previewMandiCrop === "All"
                                  ? sampleMarketRows
                                  : activePreviewMandiQuotes.slice(0, 4)
                                ).map((row) => (
                                  <tr key={row.id}>
                                    <td className="px-3 py-1.5 font-medium text-[#1e293b]">
                                      {language === "en"
                                        ? row.crop
                                        : CROP_TRANSLATIONS[language][row.crop]?.crop ??
                                          row.crop}
                                    </td>
                                    <td className="px-3 py-1.5">
                                      {getLocalizedMarket(row.market, language)}
                                    </td>
                                    <td className="px-3 py-1.5 text-right tabular-nums font-semibold">
                                      ₹{row.price.toLocaleString("en-IN")}
                                    </td>
                                    <td className="px-3 py-1.5 tabular-nums text-[11px] text-[#64748b]">
                                      {row.date}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {selectedService.id === "crop-library" && (
                    <div className="space-y-3">
                      <div className="relative max-w-sm">
                        <Search
                          className="w-4 h-4 text-[#6d8476] absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <input
                          type="search"
                          value={quickCropQuery}
                          onChange={(e) => setQuickCropQuery(e.target.value)}
                          placeholder={t.library.searchPlaceholder}
                          className="w-full h-10 pl-9 pr-3 rounded-lg border border-[#c9dacd] bg-white text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {quickCropResults.map((crop) => {
                          const style = getCropCardStyle(crop);
                          const loc = getLocalizedCrop(crop, language);
                          const care = getCropCareGuide(crop.category, language);
                          return (
                            <div
                              key={crop.crop}
                              className="relative group hover:z-30 focus-within:z-30"
                            >
                              <div
                                role="tooltip"
                                className="pointer-events-none hidden sm:block absolute left-1 right-1 bottom-full mb-2 z-40 rounded-xl bg-[#103821]/96 text-white px-3.5 py-2.5 shadow-lg border border-[#2d7a49] opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200"
                              >
                                <p className="text-xs font-bold text-[#a7f3c1]">
                                  {loc.crop}
                                </p>
                                <p className="text-[11px] text-white/90 mt-0.5 line-clamp-2">
                                  {loc.description}
                                </p>
                                <p className="text-[10px] text-[#bae6fd] mt-1 line-clamp-1">
                                  {care.waterNeed}
                                </p>
                                <p className="text-[10px] font-medium text-[#86efac] mt-1">
                                  {popupLabels.hoverHint} →
                                </p>
                              </div>

                              <button
                                type="button"
                                onClick={() => setSelectedCrop(crop)}
                                className={`w-full text-left relative overflow-hidden rounded-xl border ${style.borderClass} ${style.bottomRimClass} p-3.5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer`}
                              >
                                <img
                                  src={style.image}
                                  alt={loc.crop}
                                  aria-hidden="true"
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                  onError={(e) => {
                                    const img = e.currentTarget;
                                    if (img.dataset.fallbackApplied) {
                                      img.style.display = "none";
                                      return;
                                    }
                                    img.dataset.fallbackApplied = "1";
                                    img.src = style.fallbackImage;
                                  }}
                                  className={`pointer-events-none absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${style.position}`}
                                />
                                <div
                                  aria-hidden="true"
                                  className={`pointer-events-none absolute inset-0 ${style.overlayClass}`}
                                />
                                <div className="relative z-10 space-y-0.5">
                                  <p className={`font-bold text-sm ${style.titleClass}`}>
                                    {loc.crop}
                                  </p>
                                  <p className={`text-xs font-medium ${style.metaClass}`}>
                                    {loc.category} · {loc.season}
                                  </p>
                                </div>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {selectedService.id === "fertilizer-guide" && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                      <div className="rounded-xl bg-[#edf9f8] border border-[#c6e8e4] p-4 space-y-1">
                        <p className="font-semibold text-[#0f766e]">
                          {t.fertilizer.nTitle}
                        </p>
                        <p className="text-xs text-[#3b5c58]">
                          {t.fertilizer.nDesc} ({t.fertilizer.nSource})
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#edf9f8] border border-[#c6e8e4] p-4 space-y-1">
                        <p className="font-semibold text-[#0f766e]">
                          {t.fertilizer.pTitle}
                        </p>
                        <p className="text-xs text-[#3b5c58]">
                          {t.fertilizer.pDesc} ({t.fertilizer.pSource})
                        </p>
                      </div>
                      <div className="rounded-xl bg-[#edf9f8] border border-[#c6e8e4] p-4 space-y-1">
                        <p className="font-semibold text-[#0f766e]">
                          {t.fertilizer.kTitle}
                        </p>
                        <p className="text-xs text-[#3b5c58]">
                          {t.fertilizer.kDesc} ({t.fertilizer.kSource})
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedService.id === "farming-assistant" && (
                    <div className="space-y-3">
                      <form
                        onSubmit={handleMiniAsk}
                        className="flex flex-col sm:flex-row gap-2.5"
                      >
                        <input
                          type="text"
                          value={miniQuestion}
                          onChange={(e) => setMiniQuestion(e.target.value)}
                          placeholder={t.assistant.placeholder}
                          className="flex-1 h-10 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-sm"
                        />
                        <button
                          type="submit"
                          disabled={!miniQuestion.trim()}
                          className="inline-flex items-center justify-center gap-1.5 px-4 h-10 rounded-lg bg-[#1d4ed8] hover:bg-[#1e40af] disabled:opacity-50 text-white text-sm font-semibold cursor-pointer shrink-0"
                        >
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>{t.assistant.sendButton}</span>
                        </button>
                      </form>
                      {miniReplyKey && (
                        <div className="rounded-xl bg-[#eff4ff] border border-[#ccdcf9] px-4 py-3 text-sm space-y-1">
                          <p className="text-xs font-medium text-[#1e40af]">
                            {lastAsked}
                          </p>
                          <p className="text-[#1f3454]">
                            {t.assistant.answers[miniReplyKey]}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pt-2 border-t border-[#e8f0ea] flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-[#5d7566]">
                      {language === "hi"
                        ? "पूरी सुविधा उपयोग करने के लिए साइन इन करें।"
                        : language === "mr"
                        ? "संपूर्ण सुविधा वापरण्यासाठी साइन इन करा."
                        : "Sign in to open the full interactive tool and save your records."}
                    </p>
                    <button
                      type="button"
                      onClick={() => onOpenAuth("login", selectedLogo.page)}
                      className={`inline-flex items-center gap-2 px-5 h-10 rounded-lg bg-gradient-to-r ${selectedLogo.gradientClass} text-white text-sm font-semibold transition-transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer whitespace-nowrap shadow-sm`}
                    >
                      <span>
                        {language === "hi"
                          ? `${selectedService.ctaLabel} खोलें`
                          : language === "mr"
                          ? `${selectedService.ctaLabel} उघडा`
                          : `Open ${selectedService.ctaLabel}`}
                      </span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activePublicPage === "contact" && (
          <div key="page-contact" className="animate-panel-enter space-y-8">
            <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e3f27] to-[#1d6e43] text-white px-6 py-10 sm:px-10 sm:py-14 shadow-sm">
              <img
                src="/src/assets/images/farm_weather_hills_1798522137069.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-[#0b2a19]/82 via-[#104228]/64 to-[#0d3320]/48"
              />
              <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="max-w-2xl space-y-2">
                  <h1 className="text-3xl sm:text-4xl font-bold tracking-tight drop-shadow-sm">
                    {t.welcome.contactTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#e3f7e8]">
                    {t.welcome.contactSubtitle}
                  </p>
                </div>
                <LanguageSelect
                  value={language}
                  onChange={onLanguageChange}
                  label={t.common.language}
                  variant="glass"
                />
              </div>
            </section>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <section className="lg:col-span-2 bg-gradient-to-br from-white via-[#f3fbf5] to-[#e7f6ea] border border-[#c7e2cc] border-b-[3px] border-b-[#98cca3] rounded-2xl p-6 space-y-5 shadow-sm">
                <h2 className="text-xl font-bold text-[#174d2b]">
                  {t.welcome.contactPortalTitle}
                </h2>

                <div className="space-y-4 text-sm">
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="w-5 h-5 text-[#176236] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#174d2b]">
                        {t.welcome.contactLocationLabel}
                      </p>
                      <p className="text-[#4a6254]">
                        {t.welcome.contactLocationValue}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Layers
                      className="w-5 h-5 text-[#176236] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#174d2b]">
                        {t.welcome.contactProjectLabel}
                      </p>
                      <p className="text-[#4a6254]">
                        {t.welcome.contactProjectValue}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Globe
                      className="w-5 h-5 text-[#176236] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="font-semibold text-[#174d2b]">
                        {t.welcome.contactLanguagesLabel}
                      </p>
                      <p className="text-[#4a6254]">
                        {t.welcome.contactLanguagesValue}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#d8e9dc]">
                  <p className="text-xs text-[#556d5e] mb-3">
                    {t.welcome.contactText}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenAuth("login")}
                    className="w-full inline-flex items-center justify-center gap-2 h-11 rounded-lg bg-[#176236] hover:bg-[#124d2b] text-white font-semibold text-sm cursor-pointer"
                  >
                    <LogIn className="w-4 h-4" aria-hidden="true" />
                    <span>{t.welcome.ctaButton}</span>
                  </button>
                </div>
              </section>

              <section className="lg:col-span-3 bg-white border border-[#dce9df] border-b-[3px] border-b-[#b8d4be] rounded-2xl p-6 sm:p-7 space-y-5 shadow-sm">
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-[#174d2b]">
                    {t.welcome.contactFormTitle}
                  </h2>
                  <p className="text-xs text-[#5a7263]">
                    {t.welcome.contactFormNote}
                  </p>
                </div>

                {contactSent ? (
                  <div className="rounded-xl bg-[#e8f6ec] border border-[#b9dfc4] p-5 flex items-start gap-3 text-sm text-[#144729]">
                    <CheckCircle2
                      className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="space-y-1">
                      <p className="font-semibold">{t.welcome.contactSentTitle}</p>
                      <p>{t.welcome.contactSentBody}</p>
                      <button
                        type="button"
                        onClick={() => setContactSent(false)}
                        className="mt-2 inline-block text-xs font-semibold text-[#156433] underline underline-offset-4 cursor-pointer"
                      >
                        {t.welcome.contactSendBtn}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="contact-name"
                          className="block text-sm font-medium text-[#2b4234] mb-1.5"
                        >
                          {t.welcome.contactNameLabel}
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder={t.welcome.contactNamePlaceholder}
                          className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-sm"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-medium text-[#2b4234] mb-1.5"
                        >
                          {t.welcome.contactEmailLabel}
                        </label>
                        <input
                          id="contact-email"
                          type="text"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder={t.welcome.contactEmailPlaceholder}
                          className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="contact-message"
                        className="block text-sm font-medium text-[#2b4234] mb-1.5"
                      >
                        {t.welcome.contactMessageLabel}
                      </label>
                      <textarea
                        id="contact-message"
                        rows={4}
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder={t.welcome.contactMessagePlaceholder}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#c9dacd] bg-white text-sm resize-y"
                      />
                    </div>

                    {contactError && (
                      <p
                        role="alert"
                        className="text-sm rounded-lg px-3.5 py-2.5 border bg-red-50 border-red-200 text-red-800"
                      >
                        {contactError}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] text-white text-sm font-semibold cursor-pointer"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>{t.welcome.contactSendBtn}</span>
                    </button>
                  </form>
                )}
              </section>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-[#d9e7dc] bg-white py-6 px-4 text-center text-xs text-[#5d7265] space-y-1">
        <p>{t.common.copyright}</p>
        <p>{t.common.educationalNote}</p>
      </footer>

      <CropInfoModal
        crop={selectedCrop}
        language={language}
        onClose={() => setSelectedCrop(null)}
      />
    </div>
  );
}
