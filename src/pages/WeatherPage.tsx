import { useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  CloudSun,
  Droplets,
  Info,
  Loader2,
  MapPin,
  Menu,
  RefreshCw,
  Search,
  Sunrise,
  Sunset,
  Thermometer,
  Wind,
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
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DEFAULT_WEATHER,
  getOrCreateForecast,
  getSavedWeather,
  getWeatherMeta,
  saveForecastForWeather,
  saveWeather,
  saveWeatherMeta,
  type ForecastDay,
  type WeatherMeta,
  type WeatherState,
} from "../data/storage";
import {
  getLocalizedDayName,
  getLocalizedMarket,
} from "../i18n/cropTranslations";
import type { LanguageCode, Translations } from "../i18n/translations";
import {
  WeatherFetchError,
  fetchLiveWeatherFromOpenMeteo,
} from "../lib/weatherApi";

interface WeatherPageProps {
  t: Translations;
  language: LanguageCode;
}

type WeatherTab = "overview" | "forecast" | "manual";

const WEATHER_CONDITIONS = [
  "Sunny",
  "Partly Cloudy",
  "Cloudy",
  "Rainy",
  "Thunderstorm",
  "Foggy",
];

const QUICK_CITIES = [
  "Nashik",
  "Pune",
  "Mumbai",
  "Nagpur",
  "Latur",
  "Kolhapur",
  "Solapur",
  "Sangli",
  "Jalgaon",
  "Aurangabad",
  "Amravati",
  "Satara",
  "Ahmednagar",
  "Akola",
  "Nanded",
];

const RAIN_BAR_COLORS = [
  "#2563eb",
  "#3b82f6",
  "#0ea5e9",
  "#10b981",
  "#f59e0b",
  "#ea580c",
  "#6366f1",
];

function getWeatherCopy(language: LanguageCode) {
  if (language === "hi") {
    return {
      sidebarTitle: "प्रमुख शहर",
      sidebarSub: "मौसम चयन सूची",
      searchCitiesPlaceholder: "शहर खोजें...",
      openCities: "शहर सूची खोलें",
      closeCities: "शहर सूची बंद करें",
      citiesSuffix: "शहर",
      overviewTab: "ओवरव्यू",
      forecastTab: "7-दिवसीय पूर्वानुमान",
      manualTab: "मैनुअल बदलाव",
      tempTrendTitle: "7-दिवसीय तापमान रुझान",
      tempTrendSub: "दैनिक अनुमानित तापमान (°C)",
      rainChartTitle: "आर्द्रता और वर्षा पूर्वानुमान",
      rainChartSub: "प्रतिशत आर्द्रता (%) व वर्षा (मिमी)",
      tempLabel: "तापमान (°C)",
      humidityLabel: "आर्द्रता (%)",
      rainfallLabel: "वर्षा (मिमी)",
      maharashtraLabel: "महाराष्ट्र",
    };
  }
  if (language === "mr") {
    return {
      sidebarTitle: "प्रमुख शहरे",
      sidebarSub: "हवामान निवड यादी",
      searchCitiesPlaceholder: "शहर शोधा...",
      openCities: "शहरांची यादी उघडा",
      closeCities: "शहरांची यादी बंद करा",
      citiesSuffix: "शहरे",
      overviewTab: "आढावा",
      forecastTab: "7-दिवसांचा अंदाज",
      manualTab: "मॅन्युअल बदल",
      tempTrendTitle: "7-दिवसांचा तापमान आलेख",
      tempTrendSub: "दैनंदिन अंदाजित तापमान (°C)",
      rainChartTitle: "आर्द्रता व पर्जन्यमान अंदाज",
      rainChartSub: "आर्द्रता (%) व पाऊस (मिमी)",
      tempLabel: "तापमान (°C)",
      humidityLabel: "आर्द्रता (%)",
      rainfallLabel: "पाऊस (मिमी)",
      maharashtraLabel: "महाराष्ट्र",
    };
  }
  return {
    sidebarTitle: "All Cities",
    sidebarSub: "Quick Weather Regions",
    searchCitiesPlaceholder: "Search cities...",
    openCities: "Open city list",
    closeCities: "Close city list",
    citiesSuffix: "cities",
    overviewTab: "Overview",
    forecastTab: "7-Day Forecast",
    manualTab: "Manual Input",
    tempTrendTitle: "7-Day Temperature Trend",
    tempTrendSub: "Daily temperature outlook (°C)",
    rainChartTitle: "Humidity & Rainfall Outlook",
    rainChartSub: "Humidity (%) and rainfall (mm)",
    tempLabel: "Temp (°C)",
    humidityLabel: "Humidity (%)",
    rainfallLabel: "Rainfall (mm)",
    maharashtraLabel: "Maharashtra",
  };
}

export function WeatherPage({ t, language }: WeatherPageProps) {
  const copy = getWeatherCopy(language);

  const [savedWeather, setSavedWeather] = useState<WeatherState>(() =>
    getSavedWeather()
  );
  const [meta, setMeta] = useState<WeatherMeta>(() => getWeatherMeta());
  const [draft, setDraft] = useState<WeatherState>(() => getSavedWeather());
  const [cityQuery, setCityQuery] = useState<string>(() => getSavedWeather().city);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [forecast, setForecast] = useState<ForecastDay[]>(() =>
    getOrCreateForecast(getSavedWeather())
  );

  const [activeTab, setActiveTab] = useState<WeatherTab>("overview");
  const [mobileListOpen, setMobileListOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  const filteredCities = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return QUICK_CITIES;
    return QUICK_CITIES.filter((city) => {
      const loc = getLocalizedMarket(city, language).toLowerCase();
      return city.toLowerCase().includes(q) || loc.includes(q);
    });
  }, [sidebarSearch, language]);

  async function fetchCityWeather(targetCityRaw: string) {
    setFetchError(null);
    const targetCity = targetCityRaw.trim();
    if (!targetCity) {
      setFetchError(t.weather.errCityEmpty);
      return;
    }

    setCityQuery(targetCity);
    setMobileListOpen(false);
    setLoading(true);
    try {
      const result = await fetchLiveWeatherFromOpenMeteo(targetCity);
      const nextMeta: WeatherMeta = {
        source: "live",
        resolvedLocation: result.resolvedLocation,
        fetchedAt: result.fetchedAt,
      };
      saveWeather(result.weather);
      saveWeatherMeta(nextMeta);
      saveForecastForWeather(result.weather, result.forecast);

      setSavedWeather(result.weather);
      setDraft(result.weather);
      setCityQuery(result.weather.city);
      setForecast(result.forecast);
      setMeta(nextMeta);
    } catch (err) {
      const message =
        err instanceof WeatherFetchError && err.code === "not_found"
          ? t.weather.errCityNotFound
          : t.weather.errFetchFailed;
      setFetchError(message);

      const fallbackWeather: WeatherState = {
        ...DEFAULT_WEATHER,
        city: targetCity,
      };
      const fallbackMeta: WeatherMeta = {
        source: "demo",
        resolvedLocation: targetCity,
        fetchedAt: "",
      };
      const fallbackForecast = getOrCreateForecast(fallbackWeather, true);
      saveWeather(fallbackWeather);
      saveWeatherMeta(fallbackMeta);
      setSavedWeather(fallbackWeather);
      setDraft(fallbackWeather);
      setForecast(fallbackForecast);
      setMeta(fallbackMeta);
    } finally {
      setLoading(false);
    }
  }

  function handleFetchLive(e: FormEvent) {
    e.preventDefault();
    void fetchCityWeather(cityQuery);
  }

  function handleUseDemo() {
    setFetchError(null);
    const demoCity = cityQuery.trim() || "Nashik";
    const demoWeather: WeatherState = {
      ...DEFAULT_WEATHER,
      city: demoCity,
    };
    const demoMeta: WeatherMeta = {
      source: "demo",
      resolvedLocation: demoCity,
      fetchedAt: "",
    };
    const demoForecast = getOrCreateForecast(demoWeather, true);
    saveWeather(demoWeather);
    saveWeatherMeta(demoMeta);
    setSavedWeather(demoWeather);
    setDraft(demoWeather);
    setCityQuery(demoCity);
    setForecast(demoForecast);
    setMeta(demoMeta);
  }

  function handleManualSubmit(e: FormEvent) {
    e.preventDefault();
    setFetchError(null);
    const cleaned: WeatherState = {
      ...draft,
      city: draft.city.trim() || "Nashik",
    };
    const nextMeta: WeatherMeta = {
      source: "demo",
      resolvedLocation: cleaned.city,
      fetchedAt: "",
    };
    saveWeather(cleaned);
    saveWeatherMeta(nextMeta);
    setSavedWeather(cleaned);
    setCityQuery(cleaned.city);
    setMeta(nextMeta);
    setForecast(getOrCreateForecast(cleaned));
    setActiveTab("overview");
  }

  const isLive = meta.source === "live";

  const chartData = useMemo(
    () =>
      forecast.map((day) => ({
        day: getLocalizedDayName(day.dayName, language).slice(0, 3),
        fullDay: getLocalizedDayName(day.dayName, language),
        temp: day.temperature,
        humidity: day.humidity,
        rainfall: day.rainfall,
      })),
    [forecast, language]
  );

  let tipText = t.weather.tipNormal;
  let tipTone: "success" | "info" = "success";
  if (savedWeather.rainfall > 20) {
    tipText = t.weather.tipHighRain;
    tipTone = "info";
  } else if (savedWeather.temperature > 35) {
    tipText = t.weather.tipHighTemp;
    tipTone = "info";
  } else if (savedWeather.humidity > 80) {
    tipText = t.weather.tipHighHumidity;
    tipTone = "info";
  }

  const cityRailContent = (
    <div className="flex flex-col h-full">
      {/* Rail Header */}
      <div className="px-4 py-4 border-b border-blue-200/15 bg-[#123059] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#ea7c2d] text-white flex items-center justify-center shrink-0 shadow-sm">
              <CloudSun className="w-4 h-4" aria-hidden="true" />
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
            aria-label={copy.closeCities}
            className="md:hidden w-8 h-8 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative">
          <Search
            className="w-3.5 h-3.5 text-blue-300 absolute left-2.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            placeholder={copy.searchCitiesPlaceholder}
            aria-label={copy.searchCitiesPlaceholder}
            className="w-full h-9 pl-8 pr-2.5 rounded-lg bg-[#0d2444] border border-blue-300/20 text-xs text-white placeholder:text-blue-200/70 focus:outline-none focus:border-[#ea7c2d]"
          />
        </div>
      </div>

      {/* Scrollable Cities List */}
      <nav
        aria-label={copy.sidebarTitle}
        className="flex-1 overflow-y-auto px-2.5 py-2.5 space-y-1"
      >
        <div className="pt-1 pb-1 px-2">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-200/80">
            {filteredCities.length} / {QUICK_CITIES.length} {copy.citiesSuffix}
          </p>
        </div>

        {filteredCities.map((city) => {
          const isSelected =
            savedWeather.city.toLowerCase() === city.toLowerCase();
          return (
            <button
              key={city}
              type="button"
              onClick={() => void fetchCityWeather(city)}
              aria-current={isSelected ? "true" : undefined}
              disabled={loading}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-left text-xs transition-colors cursor-pointer disabled:opacity-60 ${
                isSelected
                  ? "bg-[#ea7c2d] text-white font-semibold shadow-sm"
                  : "text-blue-50 hover:bg-white/10"
              }`}
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <MapPin
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isSelected ? "text-white" : "text-blue-300"
                  }`}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block truncate">
                    {getLocalizedMarket(city, language)}
                  </span>
                  <span
                    className={`block text-[10px] truncate ${
                      isSelected ? "text-white/85" : "text-blue-200/75"
                    }`}
                  >
                    {copy.maharashtraLabel}
                  </span>
                </span>
              </span>
              {isSelected && (
                <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="rounded-2xl overflow-hidden border border-[#b6c8dc] bg-[#f4f7fa] shadow-[0_14px_34px_-14px_rgba(15,23,42,0.22)] flex flex-col md:flex-row min-h-[720px]">
      {/* Mobile City Drawer */}
      {mobileListOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden bg-slate-950/60 backdrop-blur-[1px] flex"
          onClick={() => setMobileListOpen(false)}
        >
          <aside
            className="w-72 max-w-[85vw] bg-[#163a6b] h-full shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {cityRailContent}
          </aside>
        </div>
      )}

      {/* Left Blue Bar — Quick Cities List */}
      <aside className="hidden md:flex md:w-56 lg:w-60 xl:w-64 shrink-0 bg-[#163a6b] flex-col border-r border-[#0f294d] md:sticky md:top-20 md:self-start md:h-[calc(100vh-6.5rem)] md:max-h-[820px]">
        {cityRailContent}
      </aside>

      {/* Right Weather Dashboard Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Coral-Orange Accent Header Bar (matching Mandi Prices) */}
        <form
          onSubmit={handleFetchLive}
          className="bg-gradient-to-r from-[#e86a3a] via-[#ed7842] to-[#f08b49] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3 text-white"
        >
          <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
            <button
              type="button"
              onClick={() => setMobileListOpen(true)}
              aria-label={copy.openCities}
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
                id="weather-city-search"
                type="text"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                placeholder={t.weather.cityPlaceholder}
                aria-label={t.weather.cityLabel}
                disabled={loading}
                className="w-full h-9 pl-9 pr-3 rounded-lg bg-white/20 hover:bg-white/25 focus:bg-white/30 text-sm text-white placeholder:text-white/85 border border-white/25 focus:outline-none disabled:opacity-60"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span className="text-[11px] font-semibold uppercase tracking-wide bg-white/20 border border-white/30 px-2.5 py-1 rounded-md">
              {isLive ? t.weather.liveSourceBadge : t.common.demoDataBadge}
            </span>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-white text-[#c2410c] hover:bg-[#fff7ed] disabled:opacity-60 text-xs font-semibold shadow-sm transition-colors cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <CloudSun className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {loading ? t.weather.fetching : t.weather.fetchLiveButton}
              </span>
            </button>
          </div>
        </form>

        {/* Main Light Dashboard Body */}
        <div className="p-4 sm:p-5 space-y-4 flex-1">
          {/* Sub-header & Tabs */}
          <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-3 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#eff6ff] border border-[#bfdbfe] text-[#2563eb] flex items-center justify-center shrink-0">
                  <CloudSun className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-bold text-[#1e293b] truncate">
                    {t.weather.summaryHeading} —{" "}
                    {getLocalizedMarket(savedWeather.city, language)}
                  </h2>
                  <p className="text-xs text-[#64748b] truncate">
                    {isLive
                      ? meta.resolvedLocation || savedWeather.city
                      : t.common.demoDataBadge}
                    {isLive && meta.fetchedAt
                      ? ` · ${t.weather.lastUpdatedLabel} ${meta.fetchedAt}`
                      : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleUseDemo}
                disabled={loading}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-[#cbd5e1] bg-white hover:bg-[#f8fafc] disabled:opacity-60 text-xs font-medium text-[#475569] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.weather.useDemoButton}</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-5 border-t border-[#e2e8f0] pt-3 text-xs font-semibold">
              {[
                { id: "overview" as const, label: copy.overviewTab },
                {
                  id: "forecast" as const,
                  label: `${copy.forecastTab} (${forecast.length})`,
                },
                { id: "manual" as const, label: copy.manualTab },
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

          {loading && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2.5 rounded-xl bg-[#eff6ff] border border-[#bfdbfe] px-4 py-3 text-sm text-[#1e3a8a]"
            >
              <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
              <span>{t.weather.fetching}</span>
            </div>
          )}

          {!loading && fetchError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900"
            >
              <AlertTriangle
                className="w-4 h-4 text-red-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">{fetchError}</p>
                <p className="text-red-800">{t.weather.fallbackNotice}</p>
              </div>
            </div>
          )}

          {/* Status Banner */}
          {isLive ? (
            <div className="flex items-start gap-2.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-950">
              <CheckCircle2
                className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p>
                {t.weather.liveBannerPrefix}{" "}
                <strong>{meta.resolvedLocation || savedWeather.city}</strong>
                {meta.fetchedAt ? (
                  <span className="ml-1.5 tabular-nums text-emerald-800">
                    ({t.weather.lastUpdatedLabel} {meta.fetchedAt})
                  </span>
                ) : null}
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2.5 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-950">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{t.weather.demoWarning}</p>
            </div>
          )}

          {/* ================= TAB 1: OVERVIEW ================= */}
          {activeTab === "overview" && (
            <div className="space-y-4">
              {/* 6 KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3.5">
                <MetricBox
                  icon={Thermometer}
                  label={t.weather.temperature}
                  value={`${savedWeather.temperature} °C`}
                  sub={`${t.weather.feelsLike}: ${savedWeather.feelsLike} °C`}
                  accent="text-[#ea580c]"
                />
                <MetricBox
                  icon={Droplets}
                  label={t.weather.humidity}
                  value={`${savedWeather.humidity}%`}
                  accent="text-[#2563eb]"
                />
                <MetricBox
                  icon={CloudSun}
                  label={t.weather.rainfall}
                  value={`${savedWeather.rainfall} mm`}
                  accent="text-[#0284c7]"
                />
                <MetricBox
                  icon={Wind}
                  label={t.weather.windSpeed}
                  value={`${savedWeather.windSpeed} km/h`}
                  accent="text-[#0f766e]"
                />
                <MetricBox
                  icon={Sunrise}
                  label={t.weather.uvIndex}
                  value={String(savedWeather.uvIndex)}
                  accent="text-[#d97706]"
                />
                <MetricBox
                  icon={Sunset}
                  label={t.weather.condition}
                  value={
                    t.weather.conditions[savedWeather.condition] ||
                    savedWeather.condition
                  }
                  accent="text-[#4f46e5]"
                />
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-2 shadow-xs">
                  <div>
                    <h3 className="text-sm font-bold text-[#1e293b]">
                      {copy.tempTrendTitle}
                    </h3>
                    <p className="text-[11px] text-[#64748b]">
                      {copy.tempTrendSub}
                    </p>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart
                        data={chartData}
                        margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                      >
                        <defs>
                          <linearGradient id="weatherTempFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ea7c2d" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#ea7c2d" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          dataKey="day"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                        />
                        <YAxis
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          tickFormatter={(v) => `${v}°`}
                        />
                        <Tooltip
                          formatter={(val: unknown) => [
                            `${Number(val)} °C`,
                            copy.tempLabel,
                          ]}
                        />
                        <Area
                          type="monotone"
                          dataKey="temp"
                          stroke="#ea7c2d"
                          strokeWidth={2.2}
                          fill="url(#weatherTempFill)"
                          activeDot={{ r: 5 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="temp"
                          stroke="#c2410c"
                          strokeWidth={1}
                          dot={{ r: 3, fill: "#ea7c2d" }}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 sm:p-5 space-y-2 shadow-xs">
                  <div>
                    <h3 className="text-sm font-bold text-[#1e293b]">
                      {copy.rainChartTitle}
                    </h3>
                    <p className="text-[11px] text-[#64748b]">
                      {copy.rainChartSub}
                    </p>
                  </div>
                  <div className="h-56 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chartData}
                        margin={{ top: 10, right: 12, left: 0, bottom: 4 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                        <XAxis
                          dataKey="day"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                        />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                        <Tooltip
                          formatter={(val: unknown, name: unknown) => [
                            name === "humidity"
                              ? `${Number(val)}%`
                              : `${Number(val)} mm`,
                            name === "humidity"
                              ? copy.humidityLabel
                              : copy.rainfallLabel,
                          ]}
                        />
                        <Bar
                          dataKey="humidity"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={28}
                        >
                          {chartData.map((entry, idx) => (
                            <Cell
                              key={entry.day}
                              fill={RAIN_BAR_COLORS[idx % RAIN_BAR_COLORS.length]}
                            />
                          ))}
                        </Bar>
                        <Bar
                          dataKey="rainfall"
                          fill="#0ea5e9"
                          radius={[6, 6, 0, 0]}
                          maxBarSize={18}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Sunrise / Sunset + Farming Tip */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
                <div className="flex items-center gap-3 rounded-xl bg-white border border-[#e2e8f0] px-4 py-3.5 text-sm text-[#1e293b] shadow-xs">
                  <Sunrise className="w-5 h-5 text-[#ea7c2d] shrink-0" aria-hidden="true" />
                  <span>
                    {t.weather.sunrise}:{" "}
                    <strong className="tabular-nums">{savedWeather.sunrise}</strong>
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-white border border-[#e2e8f0] px-4 py-3.5 text-sm text-[#1e293b] shadow-xs">
                  <Sunset className="w-5 h-5 text-[#2563eb] shrink-0" aria-hidden="true" />
                  <span>
                    {t.weather.sunset}:{" "}
                    <strong className="tabular-nums">{savedWeather.sunset}</strong>
                  </span>
                </div>
                <div
                  className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-xs border shadow-xs ${
                    tipTone === "success"
                      ? "bg-[#eff6ff] border-[#bfdbfe] text-[#1e3a8a]"
                      : "bg-amber-50 border-amber-200 text-amber-950"
                  }`}
                >
                  <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <p>
                    <strong className="font-semibold">{t.weather.tipsHeading}:</strong>{" "}
                    {tipText}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 2: 7-DAY FORECAST TABLE ================= */}
          {activeTab === "forecast" && (
            <div className="bg-white border border-[#e2e8f0] rounded-xl overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-[#e2e8f0] flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#1e293b]">
                  {isLive ? t.weather.liveForecastHeading : t.weather.forecastHeading}
                </h3>
                <span className="text-[11px] text-[#64748b]">
                  {isLive ? t.weather.liveSourceBadge : t.common.demoDataBadge}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#f8fafc] border-b border-[#e2e8f0] text-left text-[#334155]">
                    <tr>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        {t.weather.colDate}
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        {t.weather.colDay}
                      </th>
                      <th className="px-4 py-3 font-semibold whitespace-nowrap">
                        {t.weather.colCondition}
                      </th>
                      <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                        {t.weather.temperature}
                      </th>
                      {isLive && (
                        <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                          {t.weather.minMaxLabel}
                        </th>
                      )}
                      <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                        {t.weather.humidity}
                      </th>
                      <th className="px-4 py-3 font-semibold text-right whitespace-nowrap">
                        {t.weather.rainfall}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#eef2f6]">
                    {forecast.map((row) => (
                      <tr key={row.dateLabel} className="hover:bg-[#f8fafc]">
                        <td className="px-4 py-2.5 tabular-nums whitespace-nowrap">
                          {row.dateLabel}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap font-medium text-[#1e293b]">
                          {getLocalizedDayName(row.dayName, language)}
                        </td>
                        <td className="px-4 py-2.5 whitespace-nowrap">
                          {t.weather.conditions[row.condition] || row.condition}
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-[#1d4ed8]">
                          {row.temperature}°C
                        </td>
                        {isLive && (
                          <td className="px-4 py-2.5 text-right tabular-nums text-xs text-[#64748b] whitespace-nowrap">
                            {row.tempMin !== undefined && row.tempMax !== undefined
                              ? `${row.tempMin}° / ${row.tempMax}°`
                              : "—"}
                          </td>
                        )}
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {row.humidity}%
                        </td>
                        <td className="px-4 py-2.5 text-right tabular-nums">
                          {row.rainfall} mm
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="px-4 py-2.5 border-t border-[#e2e8f0] text-xs text-[#64748b]">
                {isLive ? t.weather.liveForecastCaption : t.weather.forecastCaption}
              </p>
            </div>
          )}

          {/* ================= TAB 3: MANUAL INPUT ================= */}
          {activeTab === "manual" && (
            <form
              onSubmit={handleManualSubmit}
              className="bg-white border border-[#e2e8f0] rounded-xl p-5 space-y-5 shadow-xs"
            >
              <h3 className="text-sm font-bold text-[#1e293b]">
                {t.weather.manualHeading}
              </h3>

              <div className="max-w-sm">
                <label
                  htmlFor="weather-city"
                  className="block text-xs font-medium text-[#334155] mb-1.5"
                >
                  {t.weather.cityLabel}
                </label>
                <input
                  id="weather-city"
                  type="text"
                  value={draft.city}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, city: e.target.value }))
                  }
                  className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] bg-white text-[#1e293b] text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="weather-temp"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.temperature}
                  </label>
                  <input
                    id="weather-temp"
                    type="number"
                    min={-10}
                    max={60}
                    step={0.5}
                    value={draft.temperature}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        temperature: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-feels"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.feelsLike}
                  </label>
                  <input
                    id="weather-feels"
                    type="number"
                    min={-10}
                    max={65}
                    step={0.5}
                    value={draft.feelsLike}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        feelsLike: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-humidity"
                    className="flex justify-between text-xs font-medium text-[#334155] mb-1.5"
                  >
                    <span>{t.weather.humidity}</span>
                    <span className="tabular-nums font-semibold text-[#2563eb]">
                      {draft.humidity}%
                    </span>
                  </label>
                  <input
                    id="weather-humidity"
                    type="range"
                    min={0}
                    max={100}
                    value={draft.humidity}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        humidity: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 accent-[#2563eb]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-rain"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.rainfall}
                  </label>
                  <input
                    id="weather-rain"
                    type="number"
                    min={0}
                    max={500}
                    step={1}
                    value={draft.rainfall}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        rainfall: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-wind"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.windSpeed}
                  </label>
                  <input
                    id="weather-wind"
                    type="number"
                    min={0}
                    max={200}
                    step={1}
                    value={draft.windSpeed}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        windSpeed: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-uv"
                    className="flex justify-between text-xs font-medium text-[#334155] mb-1.5"
                  >
                    <span>{t.weather.uvIndex}</span>
                    <span className="tabular-nums font-semibold text-[#ea7c2d]">
                      {draft.uvIndex}
                    </span>
                  </label>
                  <input
                    id="weather-uv"
                    type="range"
                    min={0}
                    max={11}
                    value={draft.uvIndex}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        uvIndex: Number(e.target.value),
                      }))
                    }
                    className="w-full h-10 accent-[#ea7c2d]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-condition"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.condition}
                  </label>
                  <select
                    id="weather-condition"
                    value={draft.condition}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, condition: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] bg-white text-sm"
                  >
                    {WEATHER_CONDITIONS.map((cond) => (
                      <option key={cond} value={cond}>
                        {t.weather.conditions[cond] || cond}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="weather-sunrise"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.sunrise}
                  </label>
                  <input
                    id="weather-sunrise"
                    type="time"
                    value={draft.sunrise}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, sunrise: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="weather-sunset"
                    className="block text-xs font-medium text-[#334155] mb-1.5"
                  >
                    {t.weather.sunset}
                  </label>
                  <input
                    id="weather-sunset"
                    type="time"
                    value={draft.sunset}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, sunset: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#cbd5e1] text-sm tabular-nums"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 h-10 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {t.weather.updateButton}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function MetricBox({
  icon: Icon,
  label,
  value,
  sub,
  accent,
}: {
  icon: typeof CloudSun;
  label: string;
  value: string;
  sub?: string;
  accent: string;
}) {
  return (
    <div className="bg-white border border-[#e2e8f0] rounded-xl p-4 space-y-1 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-[#64748b] truncate">{label}</p>
        <Icon className={`w-4 h-4 shrink-0 ${accent}`} aria-hidden="true" />
      </div>
      <p className="text-2xl font-bold text-[#0f172a] tabular-nums">{value}</p>
      {sub && <p className="text-[11px] text-[#64748b] tabular-nums">{sub}</p>}
    </div>
  );
}
