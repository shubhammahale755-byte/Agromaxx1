import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CloudSun,
  Info,
  Loader2,
  RefreshCw,
  Sunrise,
  Sunset,
} from "lucide-react";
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
import { getLocalizedDayName } from "../i18n/cropTranslations";
import type { LanguageCode, Translations } from "../i18n/translations";
import {
  WeatherFetchError,
  fetchLiveWeatherFromOpenMeteo,
} from "../lib/weatherApi";

interface WeatherPageProps {
  t: Translations;
  language: LanguageCode;
}

const WEATHER_CONDITIONS = [
  "Sunny",
  "Partly Cloudy",
  "Cloudy",
  "Rainy",
  "Thunderstorm",
  "Foggy",
];

export function WeatherPage({ t, language }: WeatherPageProps) {
  const [savedWeather, setSavedWeather] = useState<WeatherState>(() =>
    getSavedWeather()
  );
  const [meta, setMeta] = useState<WeatherMeta>(() => getWeatherMeta());
  const [draft, setDraft] = useState<WeatherState>(() => getSavedWeather());
  const [cityQuery, setCityQuery] = useState<string>(() => getSavedWeather().city);
  const [forecast, setForecast] = useState<ForecastDay[]>(() =>
    getOrCreateForecast(getSavedWeather())
  );

  const [loading, setLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [manualOpen, setManualOpen] = useState(false);

  async function handleFetchLive(e: FormEvent) {
    e.preventDefault();
    setFetchError(null);

    const targetCity = cityQuery.trim();
    if (!targetCity) {
      setFetchError(t.weather.errCityEmpty);
      return;
    }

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

      // Fall back clearly to labelled demo data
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
  }

  const isLive = meta.source === "live";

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-2xl font-bold text-[#174d2b]">{t.weather.title}</h2>
        <span
          className={`text-xs font-semibold ${
            isLive ? "text-[#156433]" : "text-[#8a5d08]"
          }`}
        >
          {isLive ? t.weather.liveSourceBadge : t.common.demoDataBadge}
        </span>
      </div>

      {/* Live Open-Meteo Lookup Card */}
      <form
        onSubmit={handleFetchLive}
        className="bg-white/95 border border-[#cfe2d4] rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm"
      >
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1 min-w-0">
            <label
              htmlFor="weather-city-search"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.weather.cityLabel}
            </label>
            <input
              id="weather-city-search"
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder={t.weather.cityPlaceholder}
              disabled={loading}
              className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm disabled:opacity-60"
            />
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 h-11 rounded-lg bg-gradient-to-r from-[#0284c7] to-[#0369a1] hover:from-[#0369a1] hover:to-[#075985] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <CloudSun className="w-4 h-4" aria-hidden="true" />
              )}
              <span>
                {loading ? t.weather.fetching : t.weather.fetchLiveButton}
              </span>
            </button>

            <button
              type="button"
              onClick={handleUseDemo}
              disabled={loading}
              className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-4 h-11 rounded-lg border border-[#c9dacd] bg-white hover:bg-[#f2f8f3] disabled:opacity-60 text-[#2b4234] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>{t.weather.useDemoButton}</span>
            </button>
          </div>
        </div>

        {/* Loading status */}
        {loading && (
          <div
            role="status"
            aria-live="polite"
            className="flex items-center gap-2.5 rounded-xl bg-[#eff8ff] border border-[#c6e1f7] px-4 py-3 text-sm text-[#0c4a6e]"
          >
            <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
            <span>{t.weather.fetching}</span>
          </div>
        )}

        {/* Error + demo fallback banner */}
        {!loading && fetchError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-900"
          >
            <AlertTriangle
              className="w-5 h-5 text-red-600 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-0.5">
              <p className="font-medium">{fetchError}</p>
              <p className="text-xs text-red-800">{t.weather.fallbackNotice}</p>
            </div>
          </div>
        )}
      </form>

      {/* Active Data Source Banner */}
      {isLive ? (
        <div className="flex items-start gap-3 rounded-xl bg-[#e8f6ec] border border-[#b9dfc4] px-4 py-3.5 text-sm text-[#144729]">
          <CheckCircle2
            className="w-5 h-5 text-[#15803d] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p>
            {t.weather.liveBannerPrefix}{" "}
            <strong>{meta.resolvedLocation || savedWeather.city}</strong>
            {meta.fetchedAt ? (
              <span className="text-xs text-[#2d6241] ml-2 tabular-nums">
                ({t.weather.lastUpdatedLabel} {meta.fetchedAt})
              </span>
            ) : null}
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-sm text-amber-950">
          <AlertTriangle
            className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p>{t.weather.demoWarning}</p>
        </div>
      )}

      {/* Summary */}
      <section className="space-y-4">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {t.weather.summaryHeading} — {savedWeather.city}
        </h3>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          <MetricBox
            label={t.weather.temperature}
            value={`${savedWeather.temperature} °C`}
            sub={`${t.weather.feelsLike}: ${savedWeather.feelsLike} °C`}
          />
          <MetricBox
            label={t.weather.humidity}
            value={`${savedWeather.humidity}%`}
          />
          <MetricBox
            label={t.weather.rainfall}
            value={`${savedWeather.rainfall} mm`}
          />
          <MetricBox
            label={t.weather.windSpeed}
            value={`${savedWeather.windSpeed} km/h`}
          />
          <MetricBox
            label={t.weather.uvIndex}
            value={String(savedWeather.uvIndex)}
          />
          <MetricBox
            label={t.weather.condition}
            value={
              t.weather.conditions[savedWeather.condition] ||
              savedWeather.condition
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 rounded-xl bg-[#eef6f0]/95 border border-[#cfe2d4] px-4 py-3.5 text-sm text-[#1c4b2e]">
            <Sunrise
              className="w-5 h-5 text-[#176236] shrink-0"
              aria-hidden="true"
            />
            <span>
              {t.weather.sunrise}:{" "}
              <strong className="tabular-nums">{savedWeather.sunrise}</strong>
            </span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-[#eef6f0]/95 border border-[#cfe2d4] px-4 py-3.5 text-sm text-[#1c4b2e]">
            <Sunset
              className="w-5 h-5 text-[#176236] shrink-0"
              aria-hidden="true"
            />
            <span>
              {t.weather.sunset}:{" "}
              <strong className="tabular-nums">{savedWeather.sunset}</strong>
            </span>
          </div>
        </div>
      </section>

      {/* 7-Day Forecast (Live Open-Meteo or Demo Fallback) */}
      <section className="space-y-3">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {isLive ? t.weather.liveForecastHeading : t.weather.forecastHeading}
        </h3>
        <div className="bg-white/95 border border-[#dce9df] rounded-xl overflow-x-auto shadow-sm">
          <table className="w-full text-sm">
            <thead className="bg-[#f2f8f3] border-b border-[#dce9df] text-left text-[#2d4a38]">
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
            <tbody className="divide-y divide-[#ebf2ed]">
              {forecast.map((row) => (
                <tr key={row.dateLabel} className="hover:bg-[#f8fbf9]">
                  <td className="px-4 py-2.5 tabular-nums whitespace-nowrap">
                    {row.dateLabel}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {getLocalizedDayName(row.dayName, language)}
                  </td>
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    {t.weather.conditions[row.condition] || row.condition}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {row.temperature}
                  </td>
                  {isLive && (
                    <td className="px-4 py-2.5 text-right tabular-nums text-xs text-[#4b6656] whitespace-nowrap">
                      {row.tempMin !== undefined && row.tempMax !== undefined
                        ? `${row.tempMin}° / ${row.tempMax}°`
                        : "—"}
                    </td>
                  )}
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {row.humidity}%
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums">
                    {row.rainfall}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-[#4e6658]">
          {isLive ? t.weather.liveForecastCaption : t.weather.forecastCaption}
        </p>
      </section>

      {/* Farming Tips */}
      <section className="space-y-2">
        <h3 className="text-lg font-semibold text-[#174d2b]">
          {t.weather.tipsHeading}
        </h3>
        <div
          className={`flex items-start gap-3 rounded-xl px-4 py-3.5 text-sm border ${
            tipTone === "success"
              ? "bg-[#e7f5ea] border-[#c0e1c6] text-[#174d2b]"
              : "bg-[#eef6f0] border-[#cfe2d4] text-[#2a4a36]"
          }`}
        >
          <Info
            className="w-5 h-5 text-[#176236] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p>{tipText}</p>
        </div>
      </section>

      {/* Manual / Demo Override Section (keeps previous editing feature working) */}
      <section className="bg-white/95 border border-[#dce9df] rounded-2xl overflow-hidden shadow-sm">
        <button
          type="button"
          onClick={() => setManualOpen((prev) => !prev)}
          aria-expanded={manualOpen}
          className="w-full px-5 sm:px-6 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#f6faf7] transition-colors cursor-pointer"
        >
          <span className="text-base font-semibold text-[#174d2b]">
            {t.weather.manualHeading}
          </span>
          {manualOpen ? (
            <ChevronUp className="w-5 h-5 text-[#496353]" aria-hidden="true" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#496353]" aria-hidden="true" />
          )}
        </button>

        {manualOpen && (
          <form
            onSubmit={handleManualSubmit}
            className="px-5 sm:px-6 pb-6 pt-2 border-t border-[#e7f0e9] space-y-5"
          >
            <div className="max-w-sm">
              <label
                htmlFor="weather-city"
                className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="weather-temp"
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-feels"
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-humidity"
                  className="flex justify-between text-sm font-medium text-[#2b4234] mb-1.5"
                >
                  <span>{t.weather.humidity}</span>
                  <span className="tabular-nums font-semibold text-[#176236]">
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
                  className="w-full h-11 accent-[#176236]"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-rain"
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-wind"
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-uv"
                  className="flex justify-between text-sm font-medium text-[#2b4234] mb-1.5"
                >
                  <span>{t.weather.uvIndex}</span>
                  <span className="tabular-nums font-semibold text-[#176236]">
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
                  className="w-full h-11 accent-[#176236]"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-condition"
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
                >
                  {t.weather.condition}
                </label>
                <select
                  id="weather-condition"
                  value={draft.condition}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, condition: e.target.value }))
                  }
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-sm"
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
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
                />
              </div>

              <div>
                <label
                  htmlFor="weather-sunset"
                  className="block text-sm font-medium text-[#2b4234] mb-1.5"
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
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full sm:w-auto px-6 h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              {t.weather.updateButton}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

function MetricBox({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="bg-white/95 border border-[#dce9df] rounded-xl p-4 space-y-1 shadow-sm">
      <p className="text-xs font-medium text-[#5c7465]">{label}</p>
      <p className="text-2xl font-bold text-[#176236] tabular-nums">{value}</p>
      {sub && <p className="text-xs text-[#6c8274] tabular-nums">{sub}</p>}
    </div>
  );
}
