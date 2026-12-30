import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  ChevronRight,
  Info,
  Menu,
  Plus,
  RotateCcw,
  Search,
  Sprout,
  Table2,
  X,
} from "lucide-react";
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CROP_LIBRARY } from "../data/cropLibrary";
import type { MarketPriceRecord } from "../data/storage";
import {
  CATEGORY_TRANSLATIONS,
  CROP_TRANSLATIONS,
  getLocalizedDataType,
  getLocalizedMarket,
} from "../i18n/cropTranslations";
import type { LanguageCode, Translations } from "../i18n/translations";
import { DEMO_MANDI_PROVIDER } from "../lib/mandiDataProvider";

interface MandiPricesPageProps {
  t: Translations;
  language: LanguageCode;
  records: MarketPriceRecord[];
  onAddRecord: (input: {
    crop: string;
    market: string;
    price: number;
    date: string;
    state: string;
  }) => void;
}

type DashboardTab = "overview" | "saved" | "table";

const DONUT_COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ea580c", "#6366f1"];
const BAR_STAGE_COLORS = ["#2563eb", "#3b82f6", "#f59e0b", "#ea580c", "#10b981"];

function getTodayIso(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function translateCropName(name: string, language: LanguageCode): string {
  if (language === "en") return name;
  return CROP_TRANSLATIONS[language][name]?.crop ?? name;
}

function translateCategoryName(category: string, language: LanguageCode): string {
  if (language === "en") return category;
  return CATEGORY_TRANSLATIONS[language][category] ?? category;
}

function getDashboardCopy(language: LanguageCode) {
  if (language === "hi") {
    return {
      sidebarTitle: "सभी फसलें",
      sidebarSub: "डेमो मंडी विश्लेषण",
      allCropsLabel: "सभी फसलें",
      searchCropsPlaceholder: "फसल खोजें...",
      overviewTab: "ओवरव्यू",
      savedTab: "सहेजे गए रिकॉर्ड",
      tableTab: "डेमो मूल्य सूची",
      addPriceBtn: "नया मूल्य जोड़ें",
      resetFilters: "रीसेट करें",
      marketLabel: "मंडी",
      avgPriceLabel: "औसत मूल्य (₹/क्विंटल)",
      highPriceLabel: "उच्चतम मूल्य",
      lowPriceLabel: "न्यूनतम मूल्य",
      recordsCountLabel: "कुल मूल्य प्रविष्टियां",
      vsAllAvg: "कुल औसत की तुलना में",
      marketsTracked: "मंडियां शामिल",
      areaChartTitleCrop: "मंडी अनुसार मूल्य रुझान बनाम औसत",
      areaChartTitleAll: "प्रमुख फसलों का औसत मूल्य रुझान",
      areaChartSub: "डेमो डेटा — वास्तविक लाइव मंडी भाव नहीं",
      avgLineLabel: "औसत बेंचमार्क",
      donutTitleAll: "श्रेणी अनुसार मूल्य वितरण",
      donutTitleCrop: "मूल्य सीमा वितरण (लो / मिड / हाई)",
      donutCenterLabel: "औसत ₹",
      barStageTitle: "बाज़ार मूल्य तुलना",
      topRankingTitleAll: "शीर्ष 10 उच्चतम मूल्य वाली फसलें",
      topRankingTitleCrop: "शीर्ष 10 उच्चतम मूल्य वाली मंडियां",
      lowBand: "कम मूल्य",
      midBand: "मध्यम मूल्य",
      highBand: "उच्च मूल्य",
      demoBanner:
        "नीचे दिखाए गए मंडी भाव केवल डेमो / सिम्युलेटेड डेटा हैं। इन्हें वास्तविक लाइव सरकारी मंडी भाव न मानें। भविष्य में आधिकारिक API यहाँ जोड़ा जा सकता है।",
      openCropList: "फसल सूची खोलें",
      closeCropList: "फसल सूची बंद करें",
      perQuintal: "₹/क्विंटल",
      noData: "चयनित फ़िल्टर के लिए कोई डेटा उपलब्ध नहीं है।",
      showCropsSuffix: "फसलें",
      cropColumn: "फसल",
      quotesSuffix: "प्रविष्टियां",
    };
  }
  if (language === "mr") {
    return {
      sidebarTitle: "सर्व पिके",
      sidebarSub: "डेमो बाजार विश्लेषण",
      allCropsLabel: "सर्व पिके",
      searchCropsPlaceholder: "पीक शोधा...",
      overviewTab: "आढावा",
      savedTab: "जतन केलेल्या नोंदी",
      tableTab: "डेमो दर यादी",
      addPriceBtn: "नवीन दर जोडा",
      resetFilters: "रीसेट करा",
      marketLabel: "बाजारपेठ",
      avgPriceLabel: "सरासरी दर (₹/क्विंटल)",
      highPriceLabel: "कमाल दर",
      lowPriceLabel: "किमान दर",
      recordsCountLabel: "एकूण दर नोंदी",
      vsAllAvg: "एकूण सरासरीच्या तुलनेत",
      marketsTracked: "बाजारपेठा समाविष्ट",
      areaChartTitleCrop: "बाजारानुसार दर तुलना व सरासरी",
      areaChartTitleAll: "प्रमुख पिकांचा सरासरी दर आलेख",
      areaChartSub: "डेमो डेटा — हे थेट सरकारी बाजारभाव नाहीत",
      avgLineLabel: "सरासरी रेषा",
      donutTitleAll: "वर्गानुसार दर विभागणी",
      donutTitleCrop: "दर गट विभागणी (कमी / मध्यम / जास्त)",
      donutCenterLabel: "सरासरी ₹",
      barStageTitle: "बाजार दर तुलना",
      topRankingTitleAll: "शीर्ष 10 सर्वाधिक दराची पिके",
      topRankingTitleCrop: "शीर्ष 10 सर्वाधिक दराच्या बाजारपेठा",
      lowBand: "कमी दर",
      midBand: "मध्यम दर",
      highBand: "जास्त दर",
      demoBanner:
        "येथे दाखवलेले बाजारभाव केवळ डेमो / नमुना डेटा आहेत. ते थेट सरकारी बाजारभाव नाहीत. भविष्यात अधिकृत API येथे जोडता येईल.",
      openCropList: "पिकांची यादी उघडा",
      closeCropList: "पिकांची यादी बंद करा",
      perQuintal: "₹/क्विंटल",
      noData: "निवडलेल्या फिल्टरसाठी कोणताही डेटा उपलब्ध नाही.",
      showCropsSuffix: "पिके",
      cropColumn: "पीक",
      quotesSuffix: "नोंदी",
    };
  }
  return {
    sidebarTitle: "All Crops",
    sidebarSub: "Demo Mandi Analytics",
    allCropsLabel: "All Crops",
    searchCropsPlaceholder: "Search crops...",
    overviewTab: "Overview",
    savedTab: "Saved Records",
    tableTab: "All Demo Prices",
    addPriceBtn: "Add Price",
    resetFilters: "Reset filters",
    marketLabel: "Market",
    avgPriceLabel: "Average Price (₹/qtl)",
    highPriceLabel: "Highest Price",
    lowPriceLabel: "Lowest Price",
    recordsCountLabel: "Price Quotes",
    vsAllAvg: "vs overall avg",
    marketsTracked: "markets tracked",
    areaChartTitleCrop: "Price across markets vs average",
    areaChartTitleAll: "Average price across major crops",
    areaChartSub: "Simulated demo prices — not live mandi feeds",
    avgLineLabel: "Avg benchmark",
    donutTitleAll: "Quotes by crop category",
    donutTitleCrop: "Price band share (Low / Mid / High)",
    donutCenterLabel: "Avg ₹",
    barStageTitle: "Market price comparison",
    topRankingTitleAll: "Top 10 crops by average price",
    topRankingTitleCrop: "Top 10 markets by price",
    lowBand: "Lower range",
    midBand: "Mid range",
    highBand: "Upper range",
    demoBanner:
      "All sample market prices below are simulated demo records for display and planning practice — not live official mandi prices. The data layer is ready for an official government API later.",
    openCropList: "Open crop list",
    closeCropList: "Close crop list",
    perQuintal: "₹/qtl",
    noData: "No price quotes match the current filters.",
    showCropsSuffix: "crops",
    cropColumn: "Crop",
    quotesSuffix: "quotes",
  };
}

export function MandiPricesPage({
  t,
  language,
  records,
  onAddRecord,
}: MandiPricesPageProps) {
  const copy = getDashboardCopy(language);

  const [selectedCrop, setSelectedCrop] = useState<string>("All");
  const [selectedMarket, setSelectedMarket] = useState<string>("All");
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [topSearch, setTopSearch] = useState("");
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [mobileListOpen, setMobileListOpen] = useState(false);

  // Add price modal state
  const [formOpen, setFormOpen] = useState(false);
  const [cropName, setCropName] = useState("");
  const [marketName, setMarketName] = useState("");
  const [stateName, setStateName] = useState("Maharashtra");
  const [price, setPrice] = useState("2500");
  const [priceDate, setPriceDate] = useState(() => getTodayIso());
  const [formMessage, setFormMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  // Load quotes through replaceable MandiDataProvider interface (demo only)
  const sampleQuotes = useMemo(() => DEMO_MANDI_PROVIDER.loadSampleQuotes(), []);
  const savedQuotes = useMemo(
    () => DEMO_MANDI_PROVIDER.normalizeSavedRecords(records),
    [records]
  );

  // Category lookup from the 119-crop library
  const cropCategoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of CROP_LIBRARY) {
      map.set(c.crop.toLowerCase(), c.category);
    }
    return map;
  }, []);

  // Combined demo quotes for the analytics dashboard (unique crop+market with saved overriding demo label)
  const allAnalyticsQuotes = useMemo(() => {
    const list = [...sampleQuotes];
    for (const s of savedQuotes) {
      list.push(s);
    }
    return list;
  }, [sampleQuotes, savedQuotes]);

  // All crops list for the left blue bar
  const cropList = useMemo(() => {
    const stats = new Map<string, { sum: number; count: number }>();
    for (const row of allAnalyticsQuotes) {
      const cur = stats.get(row.crop) || { sum: 0, count: 0 };
      cur.sum += row.price;
      cur.count += 1;
      stats.set(row.crop, cur);
    }
    return Array.from(stats.entries())
      .map(([crop, stat]) => ({
        crop,
        displayName: translateCropName(crop, language),
        category: cropCategoryMap.get(crop.toLowerCase()) ?? "Cereal",
        count: stat.count,
        avgPrice: Math.round(stat.sum / stat.count),
      }))
      .sort((a, b) => a.crop.localeCompare(b.crop));
  }, [allAnalyticsQuotes, language, cropCategoryMap]);

  const filteredSidebarCrops = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return cropList;
    return cropList.filter((c) => {
      const locCat = translateCategoryName(c.category, language).toLowerCase();
      return (
        c.crop.toLowerCase().includes(q) ||
        c.displayName.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        locCat.includes(q)
      );
    });
  }, [cropList, sidebarSearch, language]);

  const marketOptions = useMemo(
    () => Array.from(new Set(allAnalyticsQuotes.map((r) => r.market))).sort(),
    [allAnalyticsQuotes]
  );

  // Active dataset filtered by left-bar crop + market dropdown + top search
  const activeQuotes = useMemo(() => {
    const q = topSearch.trim().toLowerCase();
    return allAnalyticsQuotes.filter((row) => {
      if (selectedCrop !== "All" && row.crop !== selectedCrop) return false;
      if (selectedMarket !== "All" && row.market !== selectedMarket) return false;
      if (q) {
        const locCrop = translateCropName(row.crop, language).toLowerCase();
        const locMarket = getLocalizedMarket(row.market, language).toLowerCase();
        return (
          row.crop.toLowerCase().includes(q) ||
          locCrop.includes(q) ||
          row.market.toLowerCase().includes(q) ||
          locMarket.includes(q)
        );
      }
      return true;
    });
  }, [allAnalyticsQuotes, selectedCrop, selectedMarket, topSearch, language]);

  const overallAvg = useMemo(() => {
    if (allAnalyticsQuotes.length === 0) return 0;
    const sum = allAnalyticsQuotes.reduce((acc, r) => acc + r.price, 0);
    return Math.round(sum / allAnalyticsQuotes.length);
  }, [allAnalyticsQuotes]);

  // 4 KPI Cards
  const kpis = useMemo(() => {
    if (activeQuotes.length === 0) {
      return {
        avg: 0,
        high: 0,
        highMarket: "—",
        low: 0,
        lowMarket: "—",
        count: 0,
        markets: 0,
        deltaPct: 0,
      };
    }
    let sum = 0;
    let high = activeQuotes[0];
    let low = activeQuotes[0];
    const markets = new Set<string>();
    for (const r of activeQuotes) {
      sum += r.price;
      markets.add(r.market);
      if (r.price > high.price) high = r;
      if (r.price < low.price) low = r;
    }
    const avg = Math.round(sum / activeQuotes.length);
    const deltaPct =
      overallAvg > 0 ? Math.round(((avg - overallAvg) / overallAvg) * 1000) / 10 : 0;
    return {
      avg,
      high: high.price,
      highMarket: high.market,
      low: low.price,
      lowMarket: low.market,
      count: activeQuotes.length,
      markets: markets.size,
      deltaPct,
    };
  }, [activeQuotes, overallAvg]);

  // Wide Area / Line chart data
  const areaChartData = useMemo(() => {
    if (selectedCrop === "All") {
      const byCrop = new Map<string, { sum: number; count: number }>();
      for (const r of activeQuotes) {
        const cur = byCrop.get(r.crop) || { sum: 0, count: 0 };
        cur.sum += r.price;
        cur.count += 1;
        byCrop.set(r.crop, cur);
      }
      return Array.from(byCrop.entries())
        .map(([crop, stat]) => ({
          name: translateCropName(crop, language),
          price: Math.round(stat.sum / stat.count),
          benchmark: overallAvg,
        }))
        .slice(0, 12);
    }
    return activeQuotes.map((r) => ({
      name: getLocalizedMarket(r.market, language),
      price: r.price,
      benchmark: kpis.avg,
    }));
  }, [activeQuotes, selectedCrop, overallAvg, kpis.avg, language]);

  // Donut chart data
  const donutData = useMemo(() => {
    if (activeQuotes.length === 0) return [];
    if (selectedCrop === "All") {
      const byCat = new Map<string, number>();
      for (const r of activeQuotes) {
        const cat = cropCategoryMap.get(r.crop.toLowerCase()) ?? "Cereal";
        byCat.set(cat, (byCat.get(cat) || 0) + 1);
      }
      const sorted = Array.from(byCat.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);
      return sorted.map(([cat, value], i) => ({
        name: translateCategoryName(cat, language),
        value,
        color: DONUT_COLORS[i % DONUT_COLORS.length],
      }));
    }

    // Selected crop: Low / Mid / High price bands
    const span = Math.max(1, kpis.high - kpis.low);
    const t1 = kpis.low + span / 3;
    const t2 = kpis.low + (span * 2) / 3;
    let low = 0;
    let mid = 0;
    let high = 0;
    for (const r of activeQuotes) {
      if (r.price <= t1) low += 1;
      else if (r.price <= t2) mid += 1;
      else high += 1;
    }
    return [
      { name: copy.lowBand, value: low, color: "#10b981" },
      { name: copy.midBand, value: mid, color: "#2563eb" },
      { name: copy.highBand, value: high, color: "#f59e0b" },
    ].filter((d) => d.value > 0);
  }, [activeQuotes, selectedCrop, cropCategoryMap, kpis.high, kpis.low, language, copy]);

  // Bottom-left bar chart (markets comparison)
  const stageBarData = useMemo(() => {
    const byMarket = new Map<string, { sum: number; count: number }>();
    for (const r of activeQuotes) {
      const cur = byMarket.get(r.market) || { sum: 0, count: 0 };
      cur.sum += r.price;
      cur.count += 1;
      byMarket.set(r.market, cur);
    }
    return Array.from(byMarket.entries())
      .map(([market, stat]) => ({
        market: getLocalizedMarket(market, language),
        avgPrice: Math.round(stat.sum / stat.count),
      }))
      .sort((a, b) => b.avgPrice - a.avgPrice)
      .slice(0, 6);
  }, [activeQuotes, language]);

  // Bottom-right horizontal Top 10 ranking bar chart
  const topRankingData = useMemo(() => {
    if (selectedCrop === "All") {
      const byCrop = new Map<string, { sum: number; count: number }>();
      for (const r of activeQuotes) {
        const cur = byCrop.get(r.crop) || { sum: 0, count: 0 };
        cur.sum += r.price;
        cur.count += 1;
        byCrop.set(r.crop, cur);
      }
      return Array.from(byCrop.entries())
        .map(([crop, stat]) => ({
          name: translateCropName(crop, language),
          rawCrop: crop,
          value: Math.round(stat.sum / stat.count),
        }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 8);
    }
    return [...activeQuotes]
      .sort((a, b) => b.price - a.price)
      .slice(0, 8)
      .map((r) => ({
        name: getLocalizedMarket(r.market, language),
        rawCrop: r.crop,
        value: r.price,
      }));
  }, [activeQuotes, selectedCrop, language]);

  // Saved records filtered by crop & market
  const filteredSavedRecords = useMemo(() => {
    return records.filter((r) => {
      const okCrop = selectedCrop === "All" || r.crop === selectedCrop;
      const okMarket = selectedMarket === "All" || r.market === selectedMarket;
      return okCrop && okMarket;
    });
  }, [records, selectedCrop, selectedMarket]);

  function handleSelectCrop(crop: string) {
    setSelectedCrop(crop);
    setMobileListOpen(false);
  }

  function handleResetFilters() {
    setSelectedCrop("All");
    setSelectedMarket("All");
    setTopSearch("");
    setSidebarSearch("");
  }

  function handleAddSubmit(e: FormEvent) {
    e.preventDefault();
    setFormMessage(null);
    if (!cropName.trim() || !marketName.trim()) {
      setFormMessage({ type: "error", text: t.mandi.errFieldsRequired });
      return;
    }
    const numericPrice = parseFloat(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormMessage({ type: "error", text: t.mandi.errInvalidPrice });
      return;
    }
    const trimmedCrop = cropName.trim();
    onAddRecord({
      crop: trimmedCrop,
      market: marketName.trim(),
      price: numericPrice,
      date: priceDate || getTodayIso(),
      state: stateName.trim() || "Maharashtra",
    });
    setSelectedCrop(trimmedCrop);
    setCropName("");
    setMarketName("");
    setPrice("2500");
    setFormMessage({ type: "success", text: t.mandi.savedSuccess });
  }

  const activeTitle =
    selectedCrop === "All"
      ? `${t.mandi.title} — ${copy.allCropsLabel}`
      : `${translateCropName(selectedCrop, language)} — ${t.mandi.title}`;

  const cropRailContent = (
    <div className="flex flex-col h-full">
      {/* Rail Header */}
      <div className="px-4 py-4 border-b border-blue-200/15 bg-[#123059] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#ea7c2d] text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sprout className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">
                {copy.sidebarTitle}
              </p>
              <p className="text-[11px] text-blue-200 truncate">
                {copy.sidebarSub}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMobileListOpen(false)}
            aria-label={copy.closeCropList}
            className="md:hidden w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search input inside blue bar */}
        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-blue-300 absolute left-2.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder={copy.searchCropsPlaceholder}
            aria-label={copy.searchCropsPlaceholder}
            className="w-full h-9 pl-8 pr-2.5 rounded-lg bg-[#0d2444] border border-blue-300/20 text-xs text-white placeholder:text-blue-200/70 focus:outline-none focus:border-[#ea7c2d]"
          />
        </div>
      </div>

      {/* Scrollable All Crops Navigation List */}
      <nav
        aria-label={copy.sidebarTitle}
        className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1"
      >
        <button
          type="button"
          onClick={() => handleSelectCrop("All")}
          aria-current={selectedCrop === "All" ? "true" : undefined}
          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-xs font-semibold transition-colors cursor-pointer ${
            selectedCrop === "All"
              ? "bg-[#ea7c2d] text-white shadow-sm"
              : "text-blue-50 hover:bg-white/10"
          }`}
        >
          <span className="truncate">{copy.allCropsLabel}</span>
          <span
            className={`text-[11px] tabular-nums shrink-0 ${
              selectedCrop === "All" ? "text-white/95" : "text-blue-200"
            }`}
          >
            {cropList.length}
          </span>
        </button>

        <div className="pt-2 pb-1 px-2 flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200/80">
            {filteredSidebarCrops.length} / {cropList.length} {copy.showCropsSuffix}
          </p>
        </div>

        {filteredSidebarCrops.map((item) => {
          const isSelected = selectedCrop === item.crop;
          return (
            <button
              key={item.crop}
              type="button"
              onClick={() => handleSelectCrop(item.crop)}
              aria-current={isSelected ? "true" : undefined}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[#ea7c2d] text-white font-semibold shadow-sm"
                  : "text-blue-50 hover:bg-white/10"
              }`}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate">{item.displayName}</span>
                <span
                  className={`block text-[10px] truncate ${
                    isSelected ? "text-white/85" : "text-blue-200/75"
                  }`}
                >
                  {translateCategoryName(item.category, language)}
                </span>
              </span>
              <span
                className={`inline-flex items-center gap-0.5 text-[11px] tabular-nums shrink-0 ${
                  isSelected ? "text-white/95" : "text-blue-200"
                }`}
              >
                ₹{item.avgPrice.toLocaleString("en-IN")}
                {isSelected && <ChevronRight className="w-3 h-3" aria-hidden="true" />}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="rounded-2xl overflow-hidden border border-[#b6c8dc] bg-[#f4f7fa] shadow-[0_14px_34px_-14px_rgba(15,23,42,0.22)] flex flex-col md:flex-row min-h-[760px]">
      {/* Mobile Crop Drawer Overlay */}
      {mobileListOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-slate-950/60 backdrop-blur-[1px] flex"
          onClick={() => setMobileListOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] bg-[#163a6b] h-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {cropRailContent}
          </aside>
        </div>
      )}

      {/* Left Blue Bar — All Crops List (sticky alongside dashboard on md+) */}
      <aside className="hidden md:flex md:w-56 lg:w-60 xl:w-64 shrink-0 bg-[#163a6b] flex-col border-r border-[#0f294d] md:sticky md:top-20 md:self-start md:h-[calc(100vh-6.5rem)] md:max-h-[860px]">
        {cropRailContent}
      </aside>

      {/* Right Analytics Dashboard Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Accent Header Bar (warm coral-orange matching dashboard theme) */}
        <div className="bg-gradient-to-r from-[#e86a3a] via-[#ed7842] to-[#f08b49] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-white">
          <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
            <button
              type="button"
              onClick={() => setMobileListOpen(true)}
              aria-label={copy.openCropList}
              className="md:hidden w-9 h-9 rounded-lg bg-white/15 hover:bg-white/25 flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-white/80 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                value={topSearch}
                onChange={(e) => setTopSearch(e.target.value)}
                placeholder={t.mandi.sampleSearchPlaceholder}
                aria-label={t.mandi.sampleSearchPlaceholder}
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-white/20 hover:bg-white/25 focus:bg-white/30 text-sm text-white placeholder:text-white/85 border border-white/25 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <span className="text-[11px] font-semibold uppercase tracking-wide bg-white/20 border border-white/30 px-2.5 py-1 rounded-md">
              {t.common.demoDataBadge}
            </span>
            <button
              type="button"
              onClick={() => setFormOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white text-[#c2410c] hover:bg-[#fff7ed] text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.addPriceBtn}</span>
            </button>
          </div>
        </div>

        {/* Main White/Light Dashboard Body */}
        <div className="p-4 sm:p-5 space-y-4 flex-1">
          {/* Sub-header & Filters */}
          <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#2563eb] flex items-center justify-center shrink-0">
                  <BarChart3 className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#1e293b] truncate">
                    {activeTitle}
                  </h2>
                  <p className="text-xs text-[#64748b] truncate">
                    {copy.areaChartSub}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <label className="flex items-center gap-1.5 text-xs text-[#475569]">
                  <span className="font-medium">{copy.marketLabel}</span>
                  <select
                    value={selectedMarket}
                    onChange={(e) => setSelectedMarket(e.target.value)}
                    className="h-9 px-2.5 rounded-lg border border-[#cbd5e1] bg-white text-xs text-[#1e293b]"
                  >
                    <option value="All">{t.common.all}</option>
                    {marketOptions.map((m) => (
                      <option key={m} value={m}>
                        {getLocalizedMarket(m, language)}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1 h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white hover:bg-[#f8fafc] text-xs font-medium text-[#475569] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{copy.resetFilters}</span>
                </button>
              </div>
            </div>

            {/* Tabs (Overview | Saved Records | All Demo Prices) */}
            <div className="flex flex-wrap items-center gap-5 border-t border-[#e2e8f0] pt-3 text-xs font-semibold">
              {[
                { id: "overview" as const, label: copy.overviewTab },
                {
                  id: "saved" as const,
                  label: `${copy.savedTab} (${filteredSavedRecords.length})`,
                },
                {
                  id: "table" as const,
                  label: `${copy.tableTab} (${activeQuotes.length})`,
                },
              ].map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative pb-1.5 transition-colors cursor-pointer ${
                      isActive
                        ? "text-[#2563eb]"
                        : "text-[#64748b] hover:text-[#1e293b]"
                    }`}
                  >
                    {tab.label}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-0.5 bg-[#2563eb] rounded-full"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Demo Data Notice */}
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950">
            <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p>{copy.demoBanner}</p>
          </div>

          {/* Inline Collapsible Add Price Form */}
          {formOpen && (
            <form
              onSubmit={handleAddSubmit}
              className="bg-white border border-[#cbd5e1] rounded-xl p-4 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1e293b]">
                  {t.mandi.addToggleOpen}
                </h3>
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Close form"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label
                    htmlFor="mandi-crop"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    {t.mandi.cropName}
                  </label>
                  <input
                    id="mandi-crop"
                    type="text"
                    value={cropName}
                    onChange={(e) => setCropName(e.target.value)}
                    placeholder={t.mandi.cropPlaceholder}
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mandi-market"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    {t.mandi.marketName}
                  </label>
                  <input
                    id="mandi-market"
                    type="text"
                    value={marketName}
                    onChange={(e) => setMarketName(e.target.value)}
                    placeholder={t.mandi.marketPlaceholder}
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mandi-state"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    {t.mandi.stateName}
                  </label>
                  <input
                    id="mandi-state"
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mandi-price"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    {t.mandi.priceLabel}
                  </label>
                  <input
                    id="mandi-price"
                    type="number"
                    min={1}
                    step={50}
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mandi-date"
                    className="block text-xs font-medium text-[#334155] mb-1"
                  >
                    {t.mandi.priceDate}
                  </label>
                  <input
                    id="mandi-date"
                    type="date"
                    value={priceDate}
                    onChange={(e) => setPriceDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full h-10 px-5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold cursor-pointer"
                  >
                    {t.mandi.savePriceButton}
                  </button>
                </div>
              </div>
              {formMessage && (
                <p
                  role="alert"
                  className={`text-xs rounded-lg px-3 py-2 border ${
                    formMessage.type === "error"
                      ? "bg-red-50 border-red-200 text-red-800"
                      : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}
                >
                  {formMessage.text}
                </p>
              )}
            </form>
          )}

          {/* ================= TAB 1: OVERVIEW DASHBOARD ================= */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* 4 KPI Cards Row */}
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3.5">
                <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-1 shadow-xs">
                  <p className="text-xs font-medium text-[#64748b]">
                    {copy.avgPriceLabel}
                  </p>
                  <p className="text-2xl font-bold text-[#0f172a] tabular-nums">
                    ₹{kpis.avg.toLocaleString("en-IN")}
                  </p>
                  <p
                    className={`inline-flex items-center gap-0.5 text-[11px] font-semibold tabular-nums ${
                      kpis.deltaPct >= 0 ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    {kpis.deltaPct >= 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {kpis.deltaPct >= 0 ? `+${kpis.deltaPct}%` : `${kpis.deltaPct}%`}{" "}
                    <span className="font-normal text-[#64748b] ml-0.5">
                      {copy.vsAllAvg}
                    </span>
                  </p>
                </div>

                <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-1 shadow-xs">
                  <p className="text-xs font-medium text-[#64748b]">
                    {copy.highPriceLabel}
                  </p>
                  <p className="text-2xl font-bold text-[#0f172a] tabular-nums">
                    ₹{kpis.high.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] font-medium text-emerald-700 truncate">
                    {getLocalizedMarket(kpis.highMarket, language)}
                  </p>
                </div>

                <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-1 shadow-xs">
                  <p className="text-xs font-medium text-[#64748b]">
                    {copy.lowPriceLabel}
                  </p>
                  <p className="text-2xl font-bold text-[#0f172a] tabular-nums">
                    ₹{kpis.low.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] font-medium text-rose-700 truncate">
                    {getLocalizedMarket(kpis.lowMarket, language)}
                  </p>
                </div>

                <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-1 shadow-xs">
                  <p className="text-xs font-medium text-[#64748b]">
                    {copy.recordsCountLabel}
                  </p>
                  <p className="text-2xl font-bold text-[#0f172a] tabular-nums">
                    {kpis.count.toLocaleString("en-IN")}
                  </p>
                  <p className="text-[11px] text-[#64748b] tabular-nums">
                    {kpis.markets} {copy.marketsTracked}
                  </p>
                </div>
              </div>

              {activeQuotes.length === 0 ? (
                <div className="bg-white border border-[#e2e8f0] rounded-xl p-8 text-center text-sm text-[#64748b]">
                  {copy.noData}
                </div>
              ) : (
                <>
                  {/* Charts Row 1: Wide Area Chart + Donut Chart */}
                  <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
                    <div className="xl:col-span-2 bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-2 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-[#1e293b]">
                            {selectedCrop === "All"
                              ? copy.areaChartTitleAll
                              : copy.areaChartTitleCrop}
                          </h3>
                          <p className="text-[11px] text-[#64748b]">
                            {copy.areaChartSub}
                          </p>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-[#475569]">
                          <span className="inline-flex items-center gap-1">
                            <span className="w-3 h-0.5 bg-[#2563eb]" aria-hidden="true" />
                            {copy.perQuintal}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span
                              className="w-3 h-0 border-t-2 border-dotted border-[#64748b]"
                              aria-hidden="true"
                            />
                            {copy.avgLineLabel}
                          </span>
                        </div>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <ComposedChart
                            data={areaChartData}
                            margin={{ top: 12, right: 14, left: 0, bottom: 4 }}
                          >
                            <defs>
                              <linearGradient id="mandiAreaFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.28} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.02} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis
                              dataKey="name"
                              tick={{ fill: "#64748b", fontSize: 11 }}
                              interval={0}
                              angle={-18}
                              textAnchor="end"
                              height={48}
                            />
                            <YAxis
                              tick={{ fill: "#64748b", fontSize: 11 }}
                              tickFormatter={(v) => `₹${v}`}
                            />
                            <Tooltip
                              formatter={(val: unknown, name: unknown) => [
                                `₹${Number(val).toLocaleString("en-IN")}`,
                                name === "benchmark"
                                  ? copy.avgLineLabel
                                  : copy.perQuintal,
                              ]}
                            />
                            <Area
                              type="monotone"
                              dataKey="price"
                              stroke="#2563eb"
                              strokeWidth={2.2}
                              fill="url(#mandiAreaFill)"
                              activeDot={{ r: 5 }}
                            />
                            <Line
                              type="monotone"
                              dataKey="benchmark"
                              stroke="#64748b"
                              strokeDasharray="4 4"
                              strokeWidth={1.6}
                              dot={false}
                            />
                          </ComposedChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Donut Chart Card */}
                    <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 flex flex-col justify-between gap-3 shadow-xs">
                      <h3 className="text-sm font-bold text-[#1e293b]">
                        {selectedCrop === "All"
                          ? copy.donutTitleAll
                          : copy.donutTitleCrop}
                      </h3>

                      <div className="flex flex-col sm:flex-row xl:flex-col items-center gap-4">
                        <div className="relative h-44 w-44 shrink-0">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={donutData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={50}
                                outerRadius={74}
                                paddingAngle={2}
                              >
                                {donutData.map((entry) => (
                                  <Cell key={entry.name} fill={entry.color} />
                                ))}
                              </Pie>
                              <Tooltip />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-[10px] font-medium text-[#64748b]">
                              {copy.donutCenterLabel}
                            </span>
                            <span className="text-base font-bold text-[#0f172a] tabular-nums">
                              {kpis.avg.toLocaleString("en-IN")}
                            </span>
                          </div>
                        </div>

                        <ul className="w-full space-y-1.5 text-xs">
                          {donutData.map((entry) => (
                            <li
                              key={entry.name}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="inline-flex items-center gap-2 min-w-0">
                                <span
                                  className="w-2.5 h-2.5 rounded-full shrink-0"
                                  style={{ backgroundColor: entry.color }}
                                  aria-hidden="true"
                                />
                                <span className="truncate text-[#334155]">
                                  {entry.name}
                                </span>
                              </span>
                              <span className="font-semibold text-[#0f172a] tabular-nums shrink-0">
                                {entry.value} {copy.quotesSuffix}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Charts Row 2: Market Bar Chart + Top 10 Horizontal Ranking */}
                  <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                    <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-2 shadow-xs">
                      <h3 className="text-sm font-bold text-[#1e293b]">
                        {copy.barStageTitle}
                      </h3>
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={stageBarData}
                            margin={{ top: 10, right: 10, left: 0, bottom: 16 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                            <XAxis
                              dataKey="market"
                              tick={{ fill: "#64748b", fontSize: 11 }}
                              interval={0}
                            />
                            <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                            <Tooltip
                              formatter={(val: unknown) => [
                                `₹${Number(val).toLocaleString("en-IN")}`,
                                copy.avgPriceLabel,
                              ]}
                            />
                            <Bar dataKey="avgPrice" radius={[6, 6, 0, 0]} maxBarSize={44}>
                              {stageBarData.map((entry, idx) => (
                                <Cell
                                  key={entry.market}
                                  fill={BAR_STAGE_COLORS[idx % BAR_STAGE_COLORS.length]}
                                />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-2 shadow-xs">
                      <h3 className="text-sm font-bold text-[#1e293b]">
                        {selectedCrop === "All"
                          ? copy.topRankingTitleAll
                          : copy.topRankingTitleCrop}
                      </h3>
                      <div className="h-56 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={topRankingData}
                            layout="vertical"
                            margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                          >
                            <CartesianGrid
                              strokeDasharray="3 3"
                              horizontal={false}
                              stroke="#e2e8f0"
                            />
                            <XAxis
                              type="number"
                              tick={{ fill: "#64748b", fontSize: 11 }}
                            />
                            <YAxis
                              type="category"
                              dataKey="name"
                              width={92}
                              tick={{ fill: "#334155", fontSize: 11 }}
                            />
                            <Tooltip
                              formatter={(val: unknown) => [
                                `₹${Number(val).toLocaleString("en-IN")}`,
                                copy.perQuintal,
                              ]}
                            />
                            <Bar
                              dataKey="value"
                              fill="#2563eb"
                              radius={[0, 6, 6, 0]}
                              barSize={16}
                            />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {/* ================= TAB 2: SAVED RECORDS ================= */}
          {activeTab === "saved" && (
            <div className="space-y-4">
              {filteredSavedRecords.length === 0 ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-4 text-sm text-amber-900">
                  {t.mandi.noRecords}
                </div>
              ) : (
                <div className="bg-white border border-[#e2e8f0] rounded-xl overflow-x-auto shadow-xs">
                  <table className="w-full text-sm">
                    <thead className="bg-[#f8fafc] border-b border-[#e2e8f0] text-left text-[#334155]">
                      <tr>
                        <th className="px-4 py-3 font-semibold whitespace-nowrap">
                          {t.mandi.colCrop}
                        </th>
                        <th className="px-4 py-3 font-semibold whitespace-nowrap">
                          {t.mandi.colMarket}
                        </th>
                        <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                          {t.mandi.colPrice}
                        </th>
                        <th className="px-4 py-3 font-semibold whitespace-nowrap">
                          {t.mandi.colDate}
                        </th>
                        <th className="px-4 py-3 font-semibold whitespace-nowrap">
                          {t.mandi.colState}
                        </th>
                        <th className="px-4 py-3 font-semibold whitespace-nowrap">
                          {t.mandi.colSource}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eef2f6]">
                      {filteredSavedRecords.map((row) => (
                        <tr key={row.id} className="hover:bg-[#f8fafc]">
                          <td className="px-4 py-2.5 font-medium text-[#1e293b] whitespace-nowrap">
                            {translateCropName(row.crop, language)}
                          </td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            {getLocalizedMarket(row.market, language)}
                          </td>
                          <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-[#1d4ed8]">
                            ₹{row.price.toLocaleString("en-IN")}
                          </td>
                          <td className="px-4 py-2.5 tabular-nums whitespace-nowrap">
                            {row.date}
                          </td>
                          <td className="px-4 py-2.5 whitespace-nowrap">
                            {row.state}
                          </td>
                          <td className="px-4 py-2.5 text-xs text-[#64748b] whitespace-nowrap">
                            {getLocalizedDataType(row.source, language)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: FULL DEMO PRICE TABLE ================= */}
          {activeTab === "table" && (
            <div className="bg-white border border-[#e2e8f0] rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-[#e2e8f0] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1e293b]">
                  <Table2 className="w-4 h-4 text-[#2563eb]" aria-hidden="true" />
                  {t.mandi.sampleHeading}
                </span>
                <span className="text-[11px] font-medium text-amber-800">
                  {t.common.demoDataBadge}
                </span>
              </div>
              <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="sticky top-0 bg-[#f8fafc] border-b border-[#e2e8f0] text-left text-[#334155]">
                    <tr>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                        {copy.cropColumn}
                      </th>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                        {t.mandi.colMarket}
                      </th>
                      <th className="px-4 py-2.5 font-semibold text-right whitespace-nowrap">
                        {t.mandi.samplePriceCol}
                      </th>
                      <th className="px-4 py-2.5 font-semibold whitespace-nowrap">
                        {t.mandi.sampleTypeCol}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f6]">
                    {activeQuotes.slice(0, 120).map((row) => (
                      <tr key={row.id} className="hover:bg-[#f8fafc]">
                        <td className="px-4 py-2 font-medium text-[#1e293b] whitespace-nowrap">
                          {translateCropName(row.crop, language)}
                        </td>
                        <td className="px-4 py-2 whitespace-nowrap">
                          {getLocalizedMarket(row.market, language)}
                        </td>
                        <td className="px-4 py-2 text-right tabular-nums font-semibold">
                          ₹{row.price.toLocaleString("en-IN")}
                        </td>
                        <td className="px-4 py-2 text-xs text-[#64748b] whitespace-nowrap">
                          {getLocalizedDataType(row.dataType, language)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
