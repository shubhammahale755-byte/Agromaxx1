import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  CloudSun,
  Compass,
  Droplets,
  FlaskConical,
  Layers,
  Loader2,
  MapPin,
  Package,
  Search,
  Sprout,
  Thermometer,
  Upload,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  calculateFertilizerPlan,
  detectAgroRegion,
  estimateSeasonalRainfallMm,
  getModelCropName,
  getSoilTypeOption,
  MODEL_CROP_PROFILES,
  QUICK_CITY_META,
  QUICK_REC_CITIES,
  rankCropsWithSoil,
  SOIL_TYPES,
  type AgroRegion,
  type AreaUnit,
  type RankedCropItem,
  type SoilTypeId,
} from "../data/cropAgronomy";
import { getLocalizedMarket } from "../i18n/cropTranslations";
import type { LanguageCode, Translations } from "../i18n/translations";
import {
  validateCropModelJson,
  type CropInput,
  type CropModelData,
} from "../lib/cropModel";
import {
  fetchLiveWeatherByCoords,
  fetchLiveWeatherFromOpenMeteo,
  WeatherFetchError,
} from "../lib/weatherApi";

interface CropRecommendationPageProps {
  t: Translations;
  language: LanguageCode;
  model: CropModelData | null;
  modelLoading: boolean;
  modelError: string | null;
  onModelLoaded: (model: CropModelData) => void;
}

interface LocationWeatherMeta {
  label: string;
  temperature: number;
  humidity: number;
  currentRainMm: number;
  sevenDayRainMm: number;
  estimatedSeasonalRainMm: number;
  condition: string;
  fetchedAt: string;
  isLive: boolean;
  region: AgroRegion;
}

const BAR_COLORS = ["#176236", "#2d9354", "#66bd83"];

function getRecCopy(language: LanguageCode) {
  if (language === "hi") {
    return {
      locationTitle: "स्थान और लाइव मौसम",
      locationSub:
        "अपना शहर चुनें या GPS से वर्तमान स्थान का मौसम लेकर तापमान, नमी और वर्षा स्वतः भरें।",
      cityPlaceholder: "शहर या गाँव खोजें (जैसे नाशिक, पुणे, नागपुर)...",
      fetchBtn: "मौसम लाएँ",
      useGps: "मेरा स्थान (GPS)",
      fetching: "मौसम प्राप्त हो रहा है...",
      gpsNotSupported: "इस ब्राउज़र में लोकेशन सेवा उपलब्ध नहीं है।",
      gpsDenied: "लोकेशन अनुमति नहीं मिली। कृपया ऊपर शहर का नाम लिखकर खोजें।",
      weatherNotFound: "यह स्थान नहीं मिला। कोई अन्य शहर नाम प्रयास करें।",
      weatherFailed: "अभी लाइव मौसम नहीं मिल सका। मान मैनुअल भी दर्ज किए जा सकते हैं।",
      liveBadge: "लाइव मौसम लागू",
      rain7d: "7-दिन वर्षा",
      seasonalEst: "मौसमी अनुमान",
      rainAutoNote:
        "मॉडल मौसमी वर्षा (मिमी) पर आधारित है; तापमान व नमी लाइव हैं और वर्षा आपके क्षेत्र के मौसमी अनुमान से भरी गई है।",
      soilTypeTitle: "मिट्टी का प्रकार चुनें",
      soilTypeSub:
        "मिट्टी चुनने पर सामान्य N, P, K और pH मान स्वतः भरते हैं और सिफारिश उसी के अनुसार होती है।",
      farmAreaLabel: "खेत का क्षेत्रफल",
      acre: "एकड़",
      hectare: "हेक्टेयर",
      soilIdeal: "मिट्टी के लिए सर्वोत्तम",
      soilModerate: "मध्यम अनुकूलता",
      soilAmend: "खाद/सुधार आवश्यक",
      modelScore: "मॉडल स्कोर",
      overallMatch: "संयुक्त अनुकूलता",
      fertPlanTitle: "उर्वरक मात्रा योजना",
      fertPlanSub:
        "नीचे से कोई भी अनुशंसित फसल चुनकर उसकी सटीक यूरिया, डीएपी, एमओपी व जैविक खाद मात्रा देखें।",
      pureNpkLabel: "शुद्ध पोषक तत्व लक्ष्य",
      ureaName: "यूरिया (46% N)",
      dapName: "डीएपी (18% N, 46% P)",
      mopName: "एमओपी पोटाश (60% K)",
      fymName: "गोबर खाद / कम्पोस्ट",
      bagsUnit: "बोरी (50 किग्रा)",
      kgUnit: "किग्रा",
      tonnesUnit: "टन",
      totalFor: "कुल मात्रा:",
      scheduleHeading: "उर्वरक देने का समय (स्प्लिट योजना)",
      soilNoteLow: "आपकी मिट्टी में NPK कम है — मानक खुराक थोड़ी बढ़ाई गई है।",
      soilNoteBalanced: "आपकी मिट्टी संतुलित है — मानक ICAR खुराक लागू की गई है।",
      soilNoteRich: "आपकी मिट्टी उपजाऊ है — अनावश्यक खर्च बचाने हेतु खुराक थोड़ी कम की गई है।",
      seasonPrefix: "मौसम",
      clickToViewFert: "खाद मात्रा देखने के लिए क्लिक करें",
      regionLabel: "कृषि-जलवायु क्षेत्र",
      regionalCropsLabel: "प्रमुख स्थानीय फसलें",
      applyRegionSoil: "क्षेत्रीय मिट्टी लागू करें",
      regionIdeal: "क्षेत्र के लिए श्रेष्ठ",
      regionOff: "इस क्षेत्र हेतु कम उपयुक्त",
      fallbackRegionBadge: "क्षेत्रीय मौसम अनुमान",
    };
  }
  if (language === "mr") {
    return {
      locationTitle: "ठिकाण व थेट हवामान",
      locationSub:
        "तुमचे शहर निवडा किंवा GPS द्वारे हवामान मिळवून तापमान, आर्द्रता व पर्जन्यमान आपोआप भरा.",
      cityPlaceholder: "शहर किंवा गाव शोधा (उदा. नाशिक, पुणे, नागपूर)...",
      fetchBtn: "हवामान घ्या",
      useGps: "माझे ठिकाण (GPS)",
      fetching: "हवामान मिळवत आहे...",
      gpsNotSupported: "या ब्राउझरमध्ये लोकेशन सुविधा उपलब्ध नाही.",
      gpsDenied: "लोकेशन परवानगी नाकारली. कृपया वर शहराचे नाव टाकून शोधा.",
      weatherNotFound: "हे ठिकाण सापडले नाही. कृपया दुसरे शहर नाव वापरा.",
      weatherFailed: "सध्या थेट हवामान मिळाले नाही. तुम्ही आकडे स्वतः भरू शकता.",
      liveBadge: "थेट हवामान लागू",
      rain7d: "7-दिवस पाऊस",
      seasonalEst: "हंगामी अंदाज",
      rainAutoNote:
        "मॉडेल हंगामी पर्जन्यमानावर आधारित आहे; तापमान व आर्द्रता थेट आहेत आणि पाऊस परिसराच्या हंगामी अंदाजानुसार भरला आहे.",
      soilTypeTitle: "मातीचा प्रकार निवडा",
      soilTypeSub:
        "माती निवडल्यावर सरासरी N, P, K व pH मूल्ये आपोआप भरतात व शिफारस त्यानुसार बदलते.",
      farmAreaLabel: "शेत क्षेत्रफळ",
      acre: "एकर",
      hectare: "हेक्टर",
      soilIdeal: "मातीसाठी सर्वोत्तम",
      soilModerate: "मध्यम अनुकूल",
      soilAmend: "माती सुधारणा आवश्यक",
      modelScore: "मॉडेल गुण",
      overallMatch: "एकूण अनुकूलता",
      fertPlanTitle: "खत मात्रा नियोजन",
      fertPlanSub:
        "खालील कोणत्याही शिफारस केलेल्या पिकावर क्लिक करून युरिया, डीएपी, एमओपी व शेणखताची अचूक मात्रा पहा.",
      pureNpkLabel: "शुद्ध अन्नद्रव्य लक्ष्य",
      ureaName: "युरिया (46% N)",
      dapName: "डीएपी (18% N, 46% P)",
      mopName: "एमओपी पालाश (60% K)",
      fymName: "शेणखत / कंपोस्ट",
      bagsUnit: "गोण्या (50 किलो)",
      kgUnit: "किलो",
      tonnesUnit: "टन",
      totalFor: "एकूण मात्रा:",
      scheduleHeading: "खत देण्याचे वेळापत्रक (हप्ते)",
      soilNoteLow: "तुमच्या मातीत NPK कमी आहे — मानक मात्रा थोडी वाढवली आहे.",
      soilNoteBalanced: "तुमची माती संतुलित आहे — मानक ICAR मात्रा दिली आहे.",
      soilNoteRich: "तुमची माती सुपीक आहे — अतिरिक्त खर्च टाळण्यासाठी मात्रा थोडी कमी केली आहे.",
      seasonPrefix: "हंगाम",
      clickToViewFert: "खत मात्रा पाहण्यासाठी क्लिक करा",
      regionLabel: "कृषी-हवामान विभाग",
      regionalCropsLabel: "प्रमुख स्थानिक पिके",
      applyRegionSoil: "विभागीय माती लागू करा",
      regionIdeal: "परिसरासाठी उत्तम",
      regionOff: "या भागासाठी कमी योग्य",
      fallbackRegionBadge: "विभागीय हवामान अंदाज",
    };
  }
  return {
    locationTitle: "Location & Live Weather",
    locationSub:
      "Search your city or use GPS to auto-fill temperature, humidity, and regional rainfall.",
    cityPlaceholder: "Search city or district (e.g. Nashik, Pune, Nagpur)...",
    fetchBtn: "Fetch Weather",
    useGps: "Use My Location",
    fetching: "Fetching weather...",
    gpsNotSupported: "Geolocation is not supported in this browser.",
    gpsDenied: "Location permission was denied. Please search a city name above.",
    weatherNotFound: "Location not found. Try another city or district name.",
    weatherFailed: "Could not fetch live weather right now. You can enter values manually.",
    liveBadge: "Live weather applied",
    rain7d: "7-day rain",
    seasonalEst: "Seasonal est.",
    rainAutoNote:
      "Temperature & humidity are live; rainfall uses your region's seasonal estimate so sunny days don't skew crop predictions.",
    soilTypeTitle: "Select Soil Type",
    soilTypeSub:
      "Picking a soil type loads typical N, P, K & pH baselines and factors soil compatibility into your top crop picks.",
    farmAreaLabel: "Farm Area",
    acre: "Acre",
    hectare: "Hectare",
    soilIdeal: "Ideal Soil Match",
    soilModerate: "Moderate Match",
    soilAmend: "Needs Soil Care",
    modelScore: "Model score",
    overallMatch: "Combined match",
    fertPlanTitle: "Fertilizer Quantity Plan",
    fertPlanSub:
      "Select any recommended crop below to see exact Urea, DAP, MOP, and compost quantities for your field.",
    pureNpkLabel: "Target Pure NPK",
    ureaName: "Urea (46% N)",
    dapName: "DAP (18% N, 46% P)",
    mopName: "MOP Potash (60% K)",
    fymName: "FYM / Compost",
    bagsUnit: "bags (50 kg)",
    kgUnit: "kg",
    tonnesUnit: "tonnes",
    totalFor: "Total for",
    scheduleHeading: "Split Application Schedule",
    soilNoteLow: "Your soil NPK is low — standard dose has been nudged upward slightly.",
    soilNoteBalanced: "Your soil NPK is balanced — standard ICAR baseline dose applied.",
    soilNoteRich: "Your soil NPK is rich — dose trimmed slightly to avoid over-application.",
    seasonPrefix: "Season",
    clickToViewFert: "Click to view fertilizer plan",
    regionLabel: "Agro-Climatic Region",
    regionalCropsLabel: "Popular local crops",
    applyRegionSoil: "Apply regional soil",
    regionIdeal: "Great for Location",
    regionOff: "Off-Region Crop",
    fallbackRegionBadge: "Regional estimate",
  };
}

export function CropRecommendationPage({
  t,
  language,
  model,
  modelLoading,
  modelError,
  onModelLoaded,
}: CropRecommendationPageProps) {
  const copy = getRecCopy(language);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cityQuery, setCityQuery] = useState("");
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [locationMeta, setLocationMeta] = useState<LocationWeatherMeta | null>(null);

  const [soilType, setSoilType] = useState<SoilTypeId>("black");
  const [farmArea, setFarmArea] = useState<number>(1);
  const [areaUnit, setAreaUnit] = useState<AreaUnit>("acre");

  const [form, setForm] = useState<CropInput>({
    N: 45,
    P: 40,
    K: 60,
    temperature: 25,
    humidity: 70,
    ph: 7.4,
    rainfall: 100,
  });

  const [result, setResult] = useState<{
    topCrop: string;
    top3: RankedCropItem[];
    soilType: SoilTypeId;
    snapshotInput: CropInput;
    locationLabel: string | null;
    region: AgroRegion | null;
  } | null>(null);
  const [selectedPlanCrop, setSelectedPlanCrop] = useState<string | null>(null);

  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const selectedSoil = getSoilTypeOption(soilType);

  function updateField(field: keyof CropInput, value: string) {
    const parsed = parseFloat(value);
    setForm((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    }));
  }

  function handleSoilSelect(nextId: SoilTypeId) {
    setSoilType(nextId);
    const opt = getSoilTypeOption(nextId);
    setForm((prev) => ({
      ...prev,
      N: opt.defaults.N,
      P: opt.defaults.P,
      K: opt.defaults.K,
      ph: opt.defaults.ph,
    }));
  }

  function fillTestInput() {
    setSoilType("alluvial");
    setForm({
      N: 90,
      P: 42,
      K: 43,
      temperature: 20.9,
      humidity: 82,
      ph: 6.5,
      rainfall: 203,
    });
  }

  function runRecommendation(
    inputOverride: CropInput,
    soilOverride: SoilTypeId,
    regionOverride: AgroRegion | null,
    locLabelOverride: string | null
  ) {
    if (!model) return;
    try {
      const ranked = rankCropsWithSoil(model, inputOverride, soilOverride, regionOverride);
      setResult({
        topCrop: ranked.topCrop,
        top3: ranked.top3,
        soilType: soilOverride,
        snapshotInput: { ...inputOverride },
        locationLabel: locLabelOverride,
        region: regionOverride,
      });
      setSelectedPlanCrop(ranked.topCrop);
      setPredictionError(null);
    } catch (err) {
      setResult(null);
      setSelectedPlanCrop(null);
      setPredictionError(err instanceof Error ? err.message : String(err));
    }
  }

  function applyLiveWeatherResult(data: {
    weather: { temperature: number; humidity: number; rainfall: number; condition: string; city: string };
    forecast: Array<{ rainfall: number }>;
    resolvedLocation: string;
    fetchedAt: string;
    latitude: number;
    longitude: number;
  }) {
    const sevenDayRainMm =
      Math.round(data.forecast.reduce((sum, d) => sum + (d.rainfall || 0), 0) * 10) / 10;
    const seasonalRain = estimateSeasonalRainfallMm(
      sevenDayRainMm,
      data.latitude,
      data.longitude
    );
    const label = data.resolvedLocation || data.weather.city;
    const region = detectAgroRegion(label, data.latitude, data.longitude);

    setLocationMeta({
      label,
      temperature: data.weather.temperature,
      humidity: data.weather.humidity,
      currentRainMm: data.weather.rainfall,
      sevenDayRainMm,
      estimatedSeasonalRainMm: seasonalRain,
      condition: data.weather.condition,
      fetchedAt: data.fetchedAt,
      isLive: true,
      region,
    });
    setCityQuery(data.weather.city);

    const nextForm: CropInput = {
      ...form,
      temperature: data.weather.temperature,
      humidity: data.weather.humidity,
      rainfall: seasonalRain,
    };
    setForm(nextForm);
    runRecommendation(nextForm, soilType, region, label);
  }

  function applyFallbackCityRegion(cityName: string) {
    const meta = QUICK_CITY_META[cityName];
    if (!meta) return false;
    const seasonalRain = estimateSeasonalRainfallMm(0, meta.lat, meta.lon);
    const region = detectAgroRegion(cityName, meta.lat, meta.lon);
    const label = `${cityName}, Maharashtra`;

    setLocationMeta({
      label,
      temperature: meta.temp,
      humidity: meta.humidity,
      currentRainMm: 0,
      sevenDayRainMm: 0,
      estimatedSeasonalRainMm: seasonalRain,
      condition: "Partly Cloudy",
      fetchedAt: "",
      isLive: false,
      region,
    });
    setCityQuery(cityName);

    const nextForm: CropInput = {
      ...form,
      temperature: meta.temp,
      humidity: meta.humidity,
      rainfall: seasonalRain,
    };
    setForm(nextForm);
    runRecommendation(nextForm, soilType, region, label);
    return true;
  }

  async function handleFetchCity(targetCity?: string) {
    const q = (targetCity ?? cityQuery).trim();
    if (!q) {
      setWeatherError(copy.weatherNotFound);
      return;
    }
    setWeatherError(null);
    setWeatherLoading(true);
    try {
      const data = await fetchLiveWeatherFromOpenMeteo(q);
      applyLiveWeatherResult(data);
    } catch (err) {
      const matchedQuick = QUICK_REC_CITIES.find(
        (c) => c.toLowerCase() === q.toLowerCase()
      );
      if (matchedQuick && applyFallbackCityRegion(matchedQuick)) {
        setWeatherError(null);
      } else {
        setWeatherError(
          err instanceof WeatherFetchError && err.code === "not_found"
            ? copy.weatherNotFound
            : copy.weatherFailed
        );
      }
    } finally {
      setWeatherLoading(false);
    }
  }

  function handleUseGps() {
    if (!navigator.geolocation) {
      setWeatherError(copy.gpsNotSupported);
      return;
    }
    setWeatherError(null);
    setWeatherLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const data = await fetchLiveWeatherByCoords(
            pos.coords.latitude,
            pos.coords.longitude
          );
          applyLiveWeatherResult(data);
        } catch {
          setWeatherError(copy.weatherFailed);
        } finally {
          setWeatherLoading(false);
        }
      },
      () => {
        setWeatherLoading(false);
        setWeatherError(copy.gpsDenied);
      },
      { timeout: 10000, maximumAge: 300000 }
    );
  }

  async function handleFileUpload(e: ChangeEvent<HTMLInputElement>) {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed: unknown = JSON.parse(text);
      const validated = validateCropModelJson(parsed);
      onModelLoaded(validated);
      setPredictionError(null);
      setResult(null);
      setSelectedPlanCrop(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not parse crop_model.json."
      );
    } finally {
      e.target.value = "";
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setPredictionError(null);
    if (!model) {
      setPredictionError(t.cropRec.modelMissingTitle);
      return;
    }
    runRecommendation(
      form,
      soilType,
      locationMeta?.region ?? null,
      locationMeta?.label ?? null
    );
  }

  const activePlanCropKey = selectedPlanCrop ?? result?.topCrop ?? null;
  const activePlanProfile = activePlanCropKey
    ? MODEL_CROP_PROFILES[activePlanCropKey.toLowerCase()]
    : undefined;
  const activeFertPlan =
    result && activePlanCropKey
      ? calculateFertilizerPlan(
          activePlanCropKey,
          {
            N: result.snapshotInput.N,
            P: result.snapshotInput.P,
            K: result.snapshotInput.K,
          },
          farmArea,
          areaUnit
        )
      : null;

  const chartData =
    result?.top3.map((item) => ({
      crop: getModelCropName(item.crop, language),
      percentage: item.percentage,
    })) ?? [];

  const resultSoilOpt = result ? getSoilTypeOption(result.soilType) : null;
  const unitText = areaUnit === "acre" ? copy.acre : copy.hectare;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#174d2b]">{t.cropRec.title}</h2>
        <p className="text-sm text-[#546b5c]">{t.cropRec.subtitle}</p>
      </div>

      {/* Model Status Bar */}
      {modelLoading ? (
        <div className="rounded-xl bg-white border border-[#dce9df] px-4 py-3 text-sm text-[#52685a]">
          Loading crop_model.json...
        </div>
      ) : model ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#eef7f0] border border-[#cde2d2] px-4 py-3 text-sm text-[#1c5231]">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#176236] shrink-0" aria-hidden="true" />
            <span>
              {t.cropRec.modelLoadedLabel} ·{" "}
              <span className="tabular-nums font-semibold">
                {model.trees.length} {t.cropRec.treesUnit}
              </span>{" "}
              ·{" "}
              <span className="tabular-nums font-semibold">
                {model.classes.length} {t.cropRec.cropsUnit}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="text-xs font-semibold text-[#176236] hover:underline cursor-pointer"
          >
            {t.cropRec.uploadModelButton}
          </button>
        </div>
      ) : (
        <div
          role="alert"
          className="rounded-xl bg-amber-50 border border-amber-200 p-5 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-amber-950">
                {t.cropRec.modelMissingTitle}
              </h3>
              <p className="text-sm text-amber-900 leading-relaxed">
                {t.cropRec.modelMissingBody}
              </p>
              {modelError && modelError !== "MISSING" && (
                <p className="text-xs text-red-700">{modelError}</p>
              )}
              {uploadError && (
                <p className="text-xs text-red-700 font-medium">{uploadError}</p>
              )}
            </div>
          </div>
          <div className="pl-8">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 h-10 rounded-lg bg-[#176236] hover:bg-[#124d2b] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" aria-hidden="true" />
              <span>{t.cropRec.uploadModelButton}</span>
            </button>
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* Step 1: Location & Live Weather Card */}
      <section className="bg-white border border-[#dce9df] rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#e8f4fc] border border-[#c6e1f7] text-[#0369a1] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="space-y-0.5">
            <h3 className="text-base font-semibold text-[#174d2b]">
              {copy.locationTitle}
            </h3>
            <p className="text-xs text-[#546b5c]">{copy.locationSub}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-[#6d8476] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleFetchCity();
                }
              }}
              placeholder={copy.cityPlaceholder}
              aria-label={copy.cityPlaceholder}
              disabled={weatherLoading}
              className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#c9dacd] bg-white text-sm text-[#14231a] placeholder:text-[#7c9284] focus:outline-none focus:border-[#176236] disabled:opacity-60"
            />
          </div>

          <button
            type="button"
            onClick={() => void handleFetchCity()}
            disabled={weatherLoading}
            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg bg-[#163a6b] hover:bg-[#102c52] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {weatherLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            ) : (
              <CloudSun className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{weatherLoading ? copy.fetching : copy.fetchBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleUseGps}
            disabled={weatherLoading}
            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-[#c9dacd] bg-[#f4f8f5] hover:bg-[#e7f2ea] disabled:opacity-60 text-[#174d2b] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>{copy.useGps}</span>
          </button>
        </div>

        {/* Quick Cities */}
        <div className="flex flex-wrap gap-2">
          {QUICK_REC_CITIES.map((city) => {
            const isActive =
              locationMeta?.label.toLowerCase().includes(city.toLowerCase()) ?? false;
            return (
              <button
                key={city}
                type="button"
                disabled={weatherLoading}
                onClick={() => void handleFetchCity(city)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-60 ${
                  isActive
                    ? "bg-[#176236] text-white border-[#176236]"
                    : "bg-[#f7faf8] text-[#2e4a38] border-[#d7e5da] hover:bg-[#e9f4ec]"
                }`}
              >
                {getLocalizedMarket(city, language)}
              </button>
            );
          })}
        </div>

        {weatherError && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-900"
          >
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{weatherError}</span>
          </div>
        )}

        {locationMeta && (
          <div className="rounded-xl bg-[#f1f8fd] border border-[#cde3f6] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#0c4a6e]">
                <CheckCircle2 className="w-4 h-4 text-[#0284c7] shrink-0" aria-hidden="true" />
                <span>{locationMeta.label}</span>
              </div>
              <span className="text-[11px] font-semibold text-[#0369a1] bg-white border border-[#bae0f7] px-2 py-0.5 rounded-md">
                {locationMeta.isLive
                  ? `${copy.liveBadge} · ${locationMeta.fetchedAt}`
                  : copy.fallbackRegionBadge}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#1e425e] tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Thermometer className="w-3.5 h-3.5 text-[#ea580c]" aria-hidden="true" />
                {t.cropRec.temperature}: <strong>{locationMeta.temperature}°C</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-[#0284c7]" aria-hidden="true" />
                {t.cropRec.humidity}: <strong>{locationMeta.humidity}%</strong>
              </span>
              {locationMeta.isLive && (
                <span>
                  {copy.rain7d}: <strong>{locationMeta.sevenDayRainMm} mm</strong>
                </span>
              )}
              <span>
                {copy.seasonalEst}:{" "}
                <strong>{locationMeta.estimatedSeasonalRainMm} mm</strong>
              </span>
            </div>

            {/* Detected Agro-Climatic Region & Local Flagship Crops */}
            <div className="rounded-lg bg-white/85 border border-[#cce4f7] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-[#0369a1]">
                    {copy.regionLabel}
                  </p>
                  <p className="text-sm font-bold text-[#0c4a6e]">
                    {locationMeta.region.name[language]}
                  </p>
                </div>
                {locationMeta.region.typicalSoil !== soilType && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextSoil = locationMeta.region.typicalSoil;
                      const opt = getSoilTypeOption(nextSoil);
                      const nextForm: CropInput = {
                        ...form,
                        N: opt.defaults.N,
                        P: opt.defaults.P,
                        K: opt.defaults.K,
                        ph: opt.defaults.ph,
                      };
                      setSoilType(nextSoil);
                      setForm(nextForm);
                      runRecommendation(
                        nextForm,
                        nextSoil,
                        locationMeta.region,
                        locationMeta.label
                      );
                    }}
                    className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[#163a6b] hover:bg-[#102c52] text-white cursor-pointer whitespace-nowrap"
                  >
                    {copy.applyRegionSoil}:{" "}
                    {getSoilTypeOption(locationMeta.region.typicalSoil).label[language]}
                  </button>
                )}
              </div>
              <p className="text-xs text-[#356280] leading-relaxed">
                {locationMeta.region.climateNote[language]}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-[#1e425e]">
                  {copy.regionalCropsLabel}:
                </span>
                {locationMeta.region.regionalCrops.slice(0, 6).map((cropKey) => (
                  <span
                    key={cropKey}
                    className="px-2 py-0.5 rounded-md bg-[#e7f5ea] text-[#14552e] border border-[#b9dfc1] font-medium"
                  >
                    {getModelCropName(cropKey, language)}
                  </span>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#356280] leading-relaxed">
              {copy.rainAutoNote}
            </p>
          </div>
        )}
      </section>

      {/* Step 2: Soil Type + Parameters Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#dce9df] rounded-2xl p-5 sm:p-6 space-y-6"
      >
        {/* Soil Type Selector */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <Layers className="w-5 h-5 text-[#9a6316] shrink-0 mt-0.5" aria-hidden="true" />
              <div className="space-y-0.5">
                <h3 className="text-base font-semibold text-[#174d2b]">
                  {copy.soilTypeTitle}
                </h3>
                <p className="text-xs text-[#546b5c]">{copy.soilTypeSub}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={fillTestInput}
              className="text-xs font-medium text-[#176236] hover:underline cursor-pointer"
            >
              {t.cropRec.loadSampleInputs}
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
            {SOIL_TYPES.map((soil) => {
              const active = soil.id === soilType;
              return (
                <button
                  key={soil.id}
                  type="button"
                  onClick={() => handleSoilSelect(soil.id)}
                  aria-pressed={active}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? "border-[#176236] bg-[#eef7f0] ring-1 ring-[#176236]/30 shadow-xs"
                      : "border-[#dce9df] bg-[#fafcfa] hover:bg-[#f2f8f3]"
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full shrink-0 mt-0.5 border border-black/15 shadow-inner"
                    style={{ backgroundColor: soil.swatch }}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="block text-xs font-semibold text-[#174d2b] leading-snug">
                      {soil.label[language]}
                    </span>
                    <span className="block text-[11px] text-[#5c7465] leading-snug">
                      {soil.trait[language]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Numeric Soil & Weather Inputs */}
        <div className="space-y-3 pt-2 border-t border-[#e7f0e9]">
          <h3 className="text-base font-semibold text-[#174d2b]">
            {t.cropRec.formTitle}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <NumberField
              id="crop-n"
              label={t.cropRec.nitrogen}
              min={0}
              max={200}
              step={1}
              value={form.N}
              onChange={(v) => updateField("N", v)}
            />
            <NumberField
              id="crop-p"
              label={t.cropRec.phosphorus}
              min={0}
              max={200}
              step={1}
              value={form.P}
              onChange={(v) => updateField("P", v)}
            />
            <NumberField
              id="crop-k"
              label={t.cropRec.potassium}
              min={0}
              max={250}
              step={1}
              value={form.K}
              onChange={(v) => updateField("K", v)}
            />
            <NumberField
              id="crop-ph"
              label={t.cropRec.ph}
              min={0}
              max={14}
              step={0.1}
              value={form.ph}
              onChange={(v) => updateField("ph", v)}
            />
            <NumberField
              id="crop-temp"
              label={t.cropRec.temperature}
              min={0}
              max={60}
              step={0.5}
              value={form.temperature}
              onChange={(v) => updateField("temperature", v)}
            />
            <NumberField
              id="crop-humidity"
              label={t.cropRec.humidity}
              min={0}
              max={100}
              step={1}
              value={form.humidity}
              onChange={(v) => updateField("humidity", v)}
            />
            <NumberField
              id="crop-rainfall"
              label={t.cropRec.rainfall}
              min={0}
              max={5000}
              step={5}
              value={form.rainfall}
              onChange={(v) => updateField("rainfall", v)}
            />

            {/* Farm Area & Unit */}
            <div>
              <label
                htmlFor="crop-area"
                className="flex items-center justify-between text-sm font-medium text-[#2b4234] mb-1.5"
              >
                <span>{copy.farmAreaLabel}</span>
                <span className="text-[11px] text-[#6d8476]">{unitText}</span>
              </label>
              <div className="flex gap-1.5">
                <input
                  id="crop-area"
                  type="number"
                  min={0.1}
                  max={500}
                  step={0.5}
                  value={Number.isNaN(farmArea) ? "" : farmArea}
                  onChange={(e) => {
                    const n = parseFloat(e.target.value);
                    setFarmArea(Number.isFinite(n) && n > 0 ? n : 1);
                  }}
                  className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] text-sm tabular-nums"
                />
                <div className="flex rounded-lg border border-[#c9dacd] overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => setAreaUnit("acre")}
                    className={`px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                      areaUnit === "acre"
                        ? "bg-[#176236] text-white"
                        : "bg-white text-[#3b5746] hover:bg-[#f2f8f3]"
                    }`}
                  >
                    {copy.acre}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAreaUnit("hectare")}
                    className={`px-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                      areaUnit === "hectare"
                        ? "bg-[#176236] text-white"
                        : "bg-white text-[#3b5746] hover:bg-[#f2f8f3]"
                    }`}
                  >
                    {copy.hectare}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {predictionError && (
          <p
            role="alert"
            className="text-sm rounded-lg bg-red-50 border border-red-200 text-red-800 px-3.5 py-2.5"
          >
            {t.cropRec.modelErrorPrefix}: {predictionError}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!model}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <Sprout className="w-4 h-4" aria-hidden="true" />
            <span>{t.cropRec.submitButton}</span>
          </button>
          <span className="text-xs text-[#5c7465]">
            {selectedSoil.label[language]}
            {locationMeta ? ` · ${locationMeta.label}` : ""}
          </span>
        </div>
      </form>

      {/* Results Section */}
      {result && activeFertPlan && (
        <section className="space-y-5">
          {/* Headline Recommendation Banner */}
          <div className="rounded-xl bg-[#e7f5ea] border border-[#b9dfc1] px-5 py-4 text-[#124d2b] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#176236] shrink-0" aria-hidden="true" />
              <div>
                <p className="text-base font-semibold">
                  {t.cropRec.recommendedCrop}:{" "}
                  <span className="text-[#0e3c21]">
                    {getModelCropName(result.topCrop, language)}
                  </span>
                </p>
                <p className="text-xs text-[#2d6241]">
                  {resultSoilOpt?.label[language]}
                  {result.locationLabel ? ` · ${result.locationLabel}` : ""}
                </p>
              </div>
            </div>
            <span className="text-xs font-semibold text-[#14552e] bg-white/80 border border-[#b9dfc1] px-2.5 py-1 rounded-md tabular-nums">
              {result.snapshotInput.temperature}°C · {result.snapshotInput.humidity}% ·{" "}
              {result.snapshotInput.rainfall} mm
            </span>
          </div>

          {/* Top 3 Crops — clickable to switch fertilizer quantity plan */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#174d2b]">
              {t.cropRec.top3Title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {result.top3.map((item, idx) => {
                const isSelected = activePlanCropKey === item.crop;
                const fitLabel =
                  item.soilFit === "ideal"
                    ? copy.soilIdeal
                    : item.soilFit === "moderate"
                    ? copy.soilModerate
                    : copy.soilAmend;
                const fitClass =
                  item.soilFit === "ideal"
                    ? "bg-[#e7f5ea] text-[#14552e] border-[#b9dfc1]"
                    : item.soilFit === "moderate"
                    ? "bg-[#eff6ff] text-[#1e40af] border-[#bfdbfe]"
                    : "bg-amber-50 text-amber-900 border-amber-200";
                return (
                  <button
                    key={item.crop}
                    type="button"
                    onClick={() => setSelectedPlanCrop(item.crop)}
                    className={`bg-white rounded-xl p-5 text-center space-y-2 border transition-all cursor-pointer ${
                      isSelected
                        ? "border-[#176236] ring-2 ring-[#176236]/20 shadow-sm"
                        : "border-[#dce9df] hover:border-[#8fbf9d]"
                    }`}
                  >
                    <p className="text-xs font-medium text-[#5c7465]">
                      {t.cropRec.rank} {idx + 1}
                    </p>
                    <p className="text-xl font-bold text-[#176236]">
                      {getModelCropName(item.crop, language)}
                    </p>
                    <p className="text-sm text-[#4a6353] tabular-nums font-medium">
                      {item.percentage.toFixed(1)}% {copy.overallMatch}
                    </p>
                    <p className="text-[11px] text-[#6d8476] tabular-nums">
                      {copy.modelScore}: {item.modelPercentage.toFixed(1)}%
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-1.5">
                      <span
                        className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border ${fitClass}`}
                      >
                        {fitLabel}
                      </span>
                      {result.region && item.regionFit === "ideal" && (
                        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border bg-[#eff6ff] text-[#1e40af] border-[#bfdbfe]">
                          {copy.regionIdeal}
                        </span>
                      )}
                      {result.region && item.regionFit === "unsuited" && (
                        <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border bg-rose-50 text-rose-800 border-rose-200">
                          {copy.regionOff}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] font-medium text-[#176236]">
                      {copy.clickToViewFert}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fertilizer Quantity Plan Card */}
          <div className="bg-white border border-[#dce9df] rounded-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#edf9f4] border border-[#c2e4d6] text-[#0f766e] flex items-center justify-center shrink-0">
                  <FlaskConical className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-lg font-bold text-[#174d2b]">
                    {copy.fertPlanTitle}:{" "}
                    <span className="text-[#0f766e]">
                      {getModelCropName(activeFertPlan.cropKey, language)}
                    </span>
                  </h4>
                  <p className="text-xs text-[#546b5c]">{copy.fertPlanSub}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs font-semibold text-[#1e3828] bg-[#f4f8f5] border border-[#d6e4d9] px-3 py-1.5 rounded-lg tabular-nums">
                <Package className="w-3.5 h-3.5 text-[#176236]" aria-hidden="true" />
                <span>
                  {copy.totalFor} {activeFertPlan.displayArea} {unitText}
                </span>
                {activePlanProfile && (
                  <>
                    <span className="text-[#a5bfb0]">·</span>
                    <span className="text-[#176236]">
                      {copy.seasonPrefix}: {activePlanProfile.season[language]}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* 4 Commercial Fertilizer Quantity Tiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              <FertQuantityCard
                label={copy.ureaName}
                amount={`${activeFertPlan.ureaKg} ${copy.kgUnit}`}
                bags={`${activeFertPlan.ureaBags} ${copy.bagsUnit}`}
                tone="blue"
              />
              <FertQuantityCard
                label={copy.dapName}
                amount={`${activeFertPlan.dapKg} ${copy.kgUnit}`}
                bags={`${activeFertPlan.dapBags} ${copy.bagsUnit}`}
                tone="amber"
              />
              <FertQuantityCard
                label={copy.mopName}
                amount={`${activeFertPlan.mopKg} ${copy.kgUnit}`}
                bags={`${activeFertPlan.mopBags} ${copy.bagsUnit}`}
                tone="emerald"
              />
              <FertQuantityCard
                label={copy.fymName}
                amount={`${activeFertPlan.fymTonnes} ${copy.tonnesUnit}`}
                bags={copy.seasonPrefix}
                tone="stone"
              />
            </div>

            {/* Pure NPK Target Summary */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f5f9f6] border border-[#dce9df] px-4 py-3 text-xs">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[#1e3828] tabular-nums">
                <span className="font-semibold text-[#174d2b]">{copy.pureNpkLabel}:</span>
                <span>
                  N: <strong>{activeFertPlan.reqN} {copy.kgUnit}</strong>
                </span>
                <span>
                  P: <strong>{activeFertPlan.reqP} {copy.kgUnit}</strong>
                </span>
                <span>
                  K: <strong>{activeFertPlan.reqK} {copy.kgUnit}</strong>
                </span>
              </div>
              <span className="text-[#4a6353]">
                {activeFertPlan.soilNote === "low"
                  ? copy.soilNoteLow
                  : activeFertPlan.soilNote === "rich"
                  ? copy.soilNoteRich
                  : copy.soilNoteBalanced}
              </span>
            </div>

            {/* Application Schedule */}
            {activePlanProfile && (
              <div className="flex items-start gap-3 rounded-xl bg-[#f0f7ff] border border-[#cde3f6] px-4 py-3.5 text-sm text-[#1e425e]">
                <CalendarClock
                  className="w-5 h-5 text-[#0284c7] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#0c4a6e]">
                    {copy.scheduleHeading}
                  </p>
                  <p className="leading-relaxed">
                    {activePlanProfile.schedule[language]}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Top 3 Suitability Chart */}
          <div className="bg-white border border-[#dce9df] rounded-2xl p-5 space-y-3">
            <h4 className="text-base font-semibold text-[#174d2b]">
              {t.cropRec.chartTitle}
            </h4>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 24, right: 16, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#e6efe8" />
                  <XAxis
                    dataKey="crop"
                    tick={{ fill: "#2e4a38", fontSize: 12 }}
                  />
                  <YAxis
                    domain={[0, 100]}
                    tick={{ fill: "#546e5d", fontSize: 12 }}
                    unit="%"
                  />
                  <Tooltip
                    formatter={(val: unknown) => [
                      `${Number(val).toFixed(1)}%`,
                      copy.overallMatch,
                    ]}
                  />
                  <Bar dataKey="percentage" radius={[8, 8, 0, 0]} maxBarSize={72}>
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={entry.crop}
                        fill={BAR_COLORS[idx % BAR_COLORS.length]}
                      />
                    ))}
                    <LabelList
                      dataKey="percentage"
                      position="top"
                      formatter={(val: unknown) => `${Number(val).toFixed(1)}%`}
                      style={{ fill: "#174d2b", fontSize: 12, fontWeight: 600 }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-sm text-amber-950">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p>{t.cropRec.warningText}</p>
          </div>
        </section>
      )}
    </div>
  );
}

interface NumberFieldProps {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: string) => void;
}

function NumberField({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
}: NumberFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="flex items-center justify-between text-sm font-medium text-[#2b4234] mb-1.5"
      >
        <span>{label}</span>
        <span className="text-[11px] text-[#6d8476] tabular-nums">
          {min}–{max}
        </span>
      </label>
      <input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={Number.isNaN(value) ? "" : value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] text-sm tabular-nums"
      />
    </div>
  );
}

function FertQuantityCard({
  label,
  amount,
  bags,
  tone,
}: {
  label: string;
  amount: string;
  bags: string;
  tone: "blue" | "amber" | "emerald" | "stone";
}) {
  const styles =
    tone === "blue"
      ? "bg-[#eff8ff] border-[#cde3f6] text-[#0c4a6e]"
      : tone === "amber"
      ? "bg-[#fff8ec] border-[#f2dcad] text-[#7c4a03]"
      : tone === "emerald"
      ? "bg-[#edf9f4] border-[#c2e4d6] text-[#115e59]"
      : "bg-[#f6f4ef] border-[#dfd9cc] text-[#4a3f2f]";

  return (
    <div className={`rounded-xl border p-4 space-y-1 ${styles}`}>
      <p className="text-xs font-semibold opacity-85">{label}</p>
      <p className="text-xl font-bold tabular-nums">{amount}</p>
      <p className="text-[11px] font-medium opacity-80 tabular-nums">{bags}</p>
    </div>
  );
}
