import { useEffect, useRef, useState } from "react";
import { ArrowRight, Info } from "lucide-react";
import type { AppPage } from "../components/AppShell";
import { SERVICE_LOGOS, ServiceLogo3D } from "../components/ServiceLogos";
import { CROP_LIBRARY } from "../data/cropLibrary";
import type { Translations } from "../i18n/translations";

interface HomePageProps {
  t: Translations;
  username: string;
  marketRecordCount: number;
  userCount: number;
  transactionCount: number;
  onNavigate: (page: AppPage) => void;
}

export function HomePage({
  t,
  username,
  marketRecordCount,
  userCount,
  transactionCount,
  onNavigate,
}: HomePageProps) {
  const [clickingPage, setClickingPage] = useState<AppPage | null>(null);
  const navTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
      }
    };
  }, []);

  const metrics = [
    {
      label: t.home.cropLibraryLabel,
      value: String(CROP_LIBRARY.length),
      sub: t.home.cropLibrarySub,
    },
    {
      label: t.home.marketRecordsLabel,
      value: String(marketRecordCount),
      sub: t.home.marketRecordsSub,
    },
    {
      label: t.home.registeredUsersLabel,
      value: String(userCount),
      sub: t.home.registeredUsersSub,
    },
    {
      label: t.home.myTransactionsLabel,
      value: String(transactionCount),
      sub: t.home.myTransactionsSub,
    },
  ];

  const cards: Array<{
    page:
      | "crop-recommendation"
      | "weather"
      | "fertilizer-guide"
      | "crop-library"
      | "mandi-prices"
      | "cart-transactions";
    title: string;
    desc: string;
  }> = [
    {
      page: "crop-recommendation",
      title: t.home.cardCropTitle,
      desc: t.home.cardCropDesc,
    },
    {
      page: "weather",
      title: t.home.cardWeatherTitle,
      desc: t.home.cardWeatherDesc,
    },
    {
      page: "fertilizer-guide",
      title: t.home.cardFertilizerTitle,
      desc: t.home.cardFertilizerDesc,
    },
    {
      page: "crop-library",
      title: t.home.cardLibraryTitle,
      desc: t.home.cardLibraryDesc,
    },
    {
      page: "mandi-prices",
      title: t.home.cardMandiTitle,
      desc: t.home.cardMandiDesc,
    },
    {
      page: "cart-transactions",
      title: t.home.cardCartTitle,
      desc: t.home.cardCartDesc,
    },
  ];

  function handleCardClick(page: AppPage) {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
    }
    setClickingPage(page);
    navTimerRef.current = window.setTimeout(() => {
      navTimerRef.current = null;
      onNavigate(page);
    }, 140);
  }

  return (
    <div className="space-y-8">
      {/* Hero Banner with green farmland photo */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#123d25] to-[#237a43] text-white px-6 py-9 sm:px-9 sm:py-12 shadow-sm">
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
        <div className="relative z-10">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight drop-shadow-sm">
            {t.home.heroTitle}
          </h2>
          <p className="mt-2 text-base sm:text-lg text-[#e0f6e5] drop-shadow-sm">
            {t.home.heroSubtitle}
          </p>
          <p className="mt-1 text-sm text-white/90 drop-shadow-sm">
            {t.home.heroMotto}
          </p>
        </div>
      </section>

      {/* Greeting */}
      <div>
        <h3 className="text-xl font-semibold text-[#174d2b]">
          {t.common.welcomeUser}, {username}
        </h3>
      </div>

      {/* Summary Metric Cards with subtle tinted 3D surfaces */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, idx) => {
          const tints = [
            "bg-gradient-to-br from-[#ffffff] via-[#f2faf4] to-[#e0f3e5] border-[#c4e0cb] border-b-[#92c6a0]",
            "bg-gradient-to-br from-[#ffffff] via-[#f2f8ff] to-[#dfeeff] border-[#c4daf2] border-b-[#8db8e6]",
            "bg-gradient-to-br from-[#ffffff] via-[#fffaf2] to-[#fcedd5] border-[#ead3b2] border-b-[#dbb27d]",
            "bg-gradient-to-br from-[#ffffff] via-[#f2fbfa] to-[#dff3f0] border-[#c1e2dd] border-b-[#88c4bc]",
          ];
          const numColors = [
            "text-[#156433]",
            "text-[#0369a1]",
            "text-[#b45309]",
            "text-[#0f766e]",
          ];
          return (
            <div
              key={metric.label}
              className={`border border-b-[3px] ${tints[idx % tints.length]} rounded-xl p-5 text-center space-y-1 shadow-[0_8px_18px_-8px_rgba(20,58,34,0.16),inset_0_1px_0_rgba(255,255,255,0.9)]`}
            >
              <p className="text-xs font-medium text-[#4a6454]">{metric.label}</p>
              <p className={`text-3xl font-bold tabular-nums ${numColors[idx % numColors.length]}`}>
                {metric.value}
              </p>
              <p className="text-xs text-[#5d7466]">{metric.sub}</p>
            </div>
          );
        })}
      </section>

      {/* Explore Feature Grid with colorful logos & tap animation */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold text-[#174d2b]">
          {t.home.exploreHeading}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((card) => {
            const logo = SERVICE_LOGOS[card.page];
            const isClicking = clickingPage === card.page;

            return (
              <button
                key={card.page}
                type="button"
                onClick={() => handleCardClick(card.page)}
                className={`group relative overflow-hidden rounded-2xl p-5 text-left flex flex-col gap-3.5 transition-all duration-200 cursor-pointer border ${
                  logo.cardBottomRimClass
                } ${
                  isClicking
                    ? `${logo.accentBorderClass} scale-[0.98] shadow-[0_14px_26px_-10px_rgba(20,58,34,0.26)]`
                    : `${logo.cardBorderClass} shadow-[0_8px_18px_-8px_rgba(20,58,34,0.16),inset_0_1px_0_rgba(255,255,255,0.88)] hover:-translate-y-1.5 hover:shadow-[0_14px_28px_-10px_rgba(20,58,34,0.24)]`
                }`}
              >
                {/* Layered farm photo background */}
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
                    isClicking
                      ? logo.cardOverlaySelectedClass
                      : logo.cardOverlayClass
                  }`}
                />

                <div
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 h-1.5 z-10 origin-left transition-transform duration-300 ${
                    logo.accentBarClass
                  } ${
                    isClicking
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-100"
                  }`}
                />

                <div className="relative z-10">
                  <ServiceLogo3D logo={logo} size="sm" animate={isClicking} />
                </div>

                <div className="relative z-10 space-y-1 flex-1">
                  <h4 className="text-base font-semibold text-[#133b22] flex items-center justify-between gap-2">
                    <span>{card.title}</span>
                    <ArrowRight
                      className={`w-4 h-4 ${logo.accentTextClass} transition-transform duration-200 group-hover:translate-x-1 shrink-0`}
                      aria-hidden="true"
                    />
                  </h4>
                  <p className="text-sm text-[#3d5546] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl bg-white/90 border border-[#cfe2d4] px-4 py-3.5 text-sm text-[#2a4a36]">
        <Info
          className="w-5 h-5 text-[#176236] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p>{t.home.demoNote}</p>
      </div>
    </div>
  );
}
