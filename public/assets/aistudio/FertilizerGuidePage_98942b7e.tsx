import { useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Droplets,
  Info,
  Leaf,
  RotateCcw,
  Sprout,
} from "lucide-react";
import type { Translations } from "../i18n/translations";

interface FertilizerGuidePageProps {
  t: Translations;
}

type NutrientKey = "N" | "P" | "K";
type Level = "low" | "mid" | "high";

interface AnalysisSnapshot {
  n: number;
  p: number;
  k: number;
  stageIndex: number;
  cropGroupIndex: number;
}

function classify(val: number): Level {
  if (val < 30) return "low";
  if (val <= 80) return "mid";
  return "high";
}

function meterPercent(val: number): number {
  const clamped = Math.max(0, Math.min(120, val));
  return Math.round((clamped / 120) * 100);
}

export function FertilizerGuidePage({ t }: FertilizerGuidePageProps) {
  const [soilN, setSoilN] = useState(50);
  const [soilP, setSoilP] = useState(50);
  const [soilK, setSoilK] = useState(50);
  const [stageIndex, setStageIndex] = useState(0);
  const [cropGroupIndex, setCropGroupIndex] = useState(0);
  const [snapshot, setSnapshot] = useState<AnalysisSnapshot | null>(null);

  function applyPreset(n: number, p: number, k: number, stage?: number) {
    setSoilN(n);
    setSoilP(p);
    setSoilK(k);
    const nextStage = stage ?? stageIndex;
    if (stage !== undefined) {
      setStageIndex(stage);
    }
    setSnapshot({
      n,
      p,
      k,
      stageIndex: nextStage,
      cropGroupIndex,
    });
  }

  function handleReset() {
    setSoilN(50);
    setSoilP(50);
    setSoilK(50);
    setStageIndex(0);
    setCropGroupIndex(0);
    setSnapshot(null);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSnapshot({
      n: soilN,
      p: soilP,
      k: soilK,
      stageIndex,
      cropGroupIndex,
    });
  }

  function getNutrientAdvice(key: NutrientKey, level: Level) {
    if (key === "N") {
      if (level === "low") {
        return {
          title: t.fertilizer.nTitle,
          bandText: t.fertilizer.bandLow,
          levelText: t.fertilizer.levelLow,
          conventional: t.fertilizer.nSuggestLowConv,
          organic: t.fertilizer.nSuggestLowOrg,
        };
      }
      if (level === "mid") {
        return {
          title: t.fertilizer.nTitle,
          bandText: t.fertilizer.bandMid,
          levelText: t.fertilizer.levelMid,
          conventional: t.fertilizer.nSuggestMidConv,
          organic: t.fertilizer.nSuggestMidOrg,
        };
      }
      return {
        title: t.fertilizer.nTitle,
        bandText: t.fertilizer.bandHigh,
        levelText: t.fertilizer.levelHigh,
        conventional: t.fertilizer.nSuggestHighConv,
        organic: t.fertilizer.nSuggestHighOrg,
      };
    }

    if (key === "P") {
      if (level === "low") {
        return {
          title: t.fertilizer.pTitle,
          bandText: t.fertilizer.bandLow,
          levelText: t.fertilizer.levelLow,
          conventional: t.fertilizer.pSuggestLowConv,
          organic: t.fertilizer.pSuggestLowOrg,
        };
      }
      if (level === "mid") {
        return {
          title: t.fertilizer.pTitle,
          bandText: t.fertilizer.bandMid,
          levelText: t.fertilizer.levelMid,
          conventional: t.fertilizer.pSuggestMidConv,
          organic: t.fertilizer.pSuggestMidOrg,
        };
      }
      return {
        title: t.fertilizer.pTitle,
        bandText: t.fertilizer.bandHigh,
        levelText: t.fertilizer.levelHigh,
        conventional: t.fertilizer.pSuggestHighConv,
        organic: t.fertilizer.pSuggestHighOrg,
      };
    }

    if (level === "low") {
      return {
        title: t.fertilizer.kTitle,
        bandText: t.fertilizer.bandLow,
        levelText: t.fertilizer.levelLow,
        conventional: t.fertilizer.kSuggestLowConv,
        organic: t.fertilizer.kSuggestLowOrg,
      };
    }
    if (level === "mid") {
      return {
        title: t.fertilizer.kTitle,
        bandText: t.fertilizer.bandMid,
        levelText: t.fertilizer.levelMid,
        conventional: t.fertilizer.kSuggestMidConv,
        organic: t.fertilizer.kSuggestMidOrg,
      };
    }
    return {
      title: t.fertilizer.kTitle,
      bandText: t.fertilizer.bandHigh,
      levelText: t.fertilizer.levelHigh,
      conventional: t.fertilizer.kSuggestHighConv,
      organic: t.fertilizer.kSuggestHighOrg,
    };
  }

  const nutrientCards = [
    {
      title: t.fertilizer.nTitle,
      desc: t.fertilizer.nDesc,
      source: t.fertilizer.nSource,
      icon: Leaf,
    },
    {
      title: t.fertilizer.pTitle,
      desc: t.fertilizer.pDesc,
      source: t.fertilizer.pSource,
      icon: Sprout,
    },
    {
      title: t.fertilizer.kTitle,
      desc: t.fertilizer.kDesc,
      source: t.fertilizer.kSource,
      icon: Droplets,
    },
  ];

  const analysedItems = snapshot
    ? ([
        { key: "N" as NutrientKey, value: snapshot.n, level: classify(snapshot.n) },
        { key: "P" as NutrientKey, value: snapshot.p, level: classify(snapshot.p) },
        { key: "K" as NutrientKey, value: snapshot.k, level: classify(snapshot.k) },
      ].map((item) => ({
        ...item,
        advice: getNutrientAdvice(item.key, item.level),
      })))
    : [];

  return (
    <div className="space-y-7">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#174d2b]">
          {t.fertilizer.title}
        </h2>
        <p className="text-sm text-[#546b5c]">{t.fertilizer.subtitle}</p>
      </div>

      <div className="flex items-start gap-3 rounded-xl bg-[#eef6f0] border border-[#cfe2d4] px-4 py-3.5 text-sm text-[#2a4a36]">
        <Info
          className="w-5 h-5 text-[#176236] shrink-0 mt-0.5"
          aria-hidden="true"
        />
        <p>{t.fertilizer.infoBanner}</p>
      </div>

      {/* Educational NPK Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {nutrientCards.map((card) => {
          const Icon = card.icon;
          return (
            <article
              key={card.title}
              className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-2.5"
            >
              <div className="w-9 h-9 rounded-lg bg-[#e8f5ec] text-[#176236] flex items-center justify-center">
                <Icon className="w-4 h-4" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-[#174d2b]">
                {card.title}
              </h3>
              <p className="text-sm text-[#516859] leading-relaxed">
                {card.desc}
              </p>
              <p className="text-xs text-[#3b5746]">
                <strong>{t.fertilizer.commonSource}:</strong> {card.source}
              </p>
            </article>
          );
        })}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#dce9df] rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h3 className="text-base font-semibold text-[#174d2b]">
              {t.fertilizer.formTitle}
            </h3>
            <p className="text-xs text-[#617869]">{t.fertilizer.rangeHint}</p>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4a6353] hover:text-[#174d2b] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.fertilizer.resetButton}</span>
          </button>
        </div>

        {/* Friendly Quick Examples */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[#5d7566]">
            {t.fertilizer.presetsLabel}
          </span>
          <button
            type="button"
            onClick={() => applyPreset(18, 52, 58, 2)}
            className="px-3 py-1.5 rounded-lg bg-[#f2f8f3] hover:bg-[#e3f2e7] text-[#175731] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.fertilizer.presetLowN}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(54, 15, 55, 0)}
            className="px-3 py-1.5 rounded-lg bg-[#f2f8f3] hover:bg-[#e3f2e7] text-[#175731] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.fertilizer.presetLowP}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(58, 48, 20, 3)}
            className="px-3 py-1.5 rounded-lg bg-[#f2f8f3] hover:bg-[#e3f2e7] text-[#175731] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.fertilizer.presetLowK}
          </button>
          <button
            type="button"
            onClick={() => applyPreset(55, 45, 50, 1)}
            className="px-3 py-1.5 rounded-lg bg-[#f2f8f3] hover:bg-[#e3f2e7] text-[#175731] text-xs font-medium transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.fertilizer.presetBalanced}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="fert-n"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.fertilizer.nTitle}
            </label>
            <input
              id="fert-n"
              type="number"
              min={0}
              max={300}
              value={soilN}
              onChange={(e) => setSoilN(parseFloat(e.target.value) || 0)}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="fert-p"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.fertilizer.pTitle}
            </label>
            <input
              id="fert-p"
              type="number"
              min={0}
              max={300}
              value={soilP}
              onChange={(e) => setSoilP(parseFloat(e.target.value) || 0)}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="fert-k"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.fertilizer.kTitle}
            </label>
            <input
              id="fert-k"
              type="number"
              min={0}
              max={300}
              value={soilK}
              onChange={(e) => setSoilK(parseFloat(e.target.value) || 0)}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] text-sm tabular-nums"
            />
          </div>

          <div>
            <label
              htmlFor="fert-crop-group"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.fertilizer.cropGroupLabel}
            </label>
            <select
              id="fert-crop-group"
              value={cropGroupIndex}
              onChange={(e) => setCropGroupIndex(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-sm"
            >
              {t.fertilizer.cropGroups.map((group, idx) => (
                <option key={group} value={idx}>
                  {group}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 lg:col-span-2">
            <label
              htmlFor="fert-stage"
              className="block text-sm font-medium text-[#2b4234] mb-1.5"
            >
              {t.fertilizer.stageLabel}
            </label>
            <select
              id="fert-stage"
              value={stageIndex}
              onChange={(e) => setStageIndex(Number(e.target.value))}
              className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-sm"
            >
              {t.fertilizer.stages.map((stage, idx) => (
                <option key={stage} value={idx}>
                  {stage}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-6 h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] text-white text-sm font-semibold cursor-pointer"
        >
          {t.fertilizer.analyzeButton}
        </button>
      </form>

      {/* Screening Analysis & Practical Suggestions */}
      {snapshot && (
        <section className="space-y-6">
          {/* Nutrient Level Meters */}
          <div className="bg-white border border-[#dce9df] rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="text-lg font-semibold text-[#174d2b]">
                {t.fertilizer.analysisTitle}
              </h3>
              <p className="text-xs text-[#5d7566]">
                {t.fertilizer.selectedStage}:{" "}
                <strong className="text-[#174d2b]">
                  {t.fertilizer.stages[snapshot.stageIndex] ||
                    t.fertilizer.stages[0]}
                </strong>
              </p>
            </div>

            <div className="space-y-4">
              {analysedItems.map((item) => {
                const barColor =
                  item.level === "low"
                    ? "bg-amber-500"
                    : item.level === "mid"
                    ? "bg-[#269650]"
                    : "bg-[#14552e]";
                const textTone =
                  item.level === "low"
                    ? "text-amber-900"
                    : item.level === "mid"
                    ? "text-[#1e6a3d]"
                    : "text-[#124427]";

                return (
                  <div key={item.key} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-[#1e3828]">
                        {item.advice.title}
                      </span>
                      <span className="text-xs flex items-center gap-2 tabular-nums">
                        <strong className="text-sm text-[#174d2b]">
                          {item.value}
                        </strong>
                        <span className={`font-semibold ${textTone}`}>
                          {item.advice.levelText}
                        </span>
                      </span>
                    </div>
                    <div
                      className="h-2.5 w-full rounded-full bg-[#e8f0ea] overflow-hidden"
                      role="progressbar"
                      aria-valuenow={item.value}
                      aria-valuemin={0}
                      aria-valuemax={120}
                      aria-label={item.advice.title}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                        style={{ width: `${meterPercent(item.value)}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#597062]">
                      {item.advice.bandText}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Personalized Fertilizer Suggestions */}
          <div className="space-y-4">
            <div className="space-y-1">
              <h3 className="text-lg font-semibold text-[#174d2b]">
                {t.fertilizer.suggestionsHeading}
              </h3>
              <p className="text-sm text-[#546b5c]">
                {t.fertilizer.suggestionsSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {analysedItems.map((item) => {
                const Icon =
                  item.level === "low"
                    ? AlertTriangle
                    : item.level === "mid"
                    ? Info
                    : CheckCircle2;
                const iconColor =
                  item.level === "low"
                    ? "text-amber-700"
                    : "text-[#176236]";

                return (
                  <article
                    key={item.key}
                    className="bg-white border border-[#dce9df] rounded-xl p-5 flex flex-col gap-3.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="text-base font-semibold text-[#174d2b]">
                          {item.advice.title}
                        </h4>
                        <p className="text-xs text-[#5d7566] tabular-nums">
                          {item.value} · {item.advice.levelText}
                        </p>
                      </div>
                      <Icon
                        className={`w-5 h-5 shrink-0 ${iconColor}`}
                        aria-hidden="true"
                      />
                    </div>

                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#2d4a38]">
                        {t.fertilizer.conventionalLabel}
                      </p>
                      <p className="text-sm text-[#4c6455] leading-relaxed">
                        {item.advice.conventional}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#ebf2ed] space-y-1">
                      <p className="text-xs font-semibold text-[#176236]">
                        {t.fertilizer.organicLabel}
                      </p>
                      <p className="text-sm text-[#4c6455] leading-relaxed">
                        {item.advice.organic}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Timing & Crop Context */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <article className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-[#174d2b]">
                <CalendarClock
                  className="w-5 h-5 text-[#176236] shrink-0"
                  aria-hidden="true"
                />
                <h4 className="text-base font-semibold">
                  {t.fertilizer.timingHeading}
                </h4>
              </div>
              <p className="text-sm text-[#425b4b] leading-relaxed">
                {t.fertilizer.stageTips[snapshot.stageIndex] ||
                  t.fertilizer.stageTips[0]}
              </p>
              <p className="pt-2 border-t border-[#ebf2ed] text-sm text-[#4c6455] leading-relaxed">
                <strong className="text-[#174d2b]">
                  {t.fertilizer.cropGroups[snapshot.cropGroupIndex] ||
                    t.fertilizer.cropGroups[0]}
                  :
                </strong>{" "}
                {t.fertilizer.cropGroupNotes[snapshot.cropGroupIndex] ||
                  t.fertilizer.cropGroupNotes[0]}
              </p>
            </article>

            <article className="bg-white border border-[#dce9df] rounded-xl p-5 space-y-2.5">
              <h4 className="text-base font-semibold text-[#174d2b]">
                {t.fertilizer.fieldTipsHeading}
              </h4>
              <ul className="space-y-2 text-sm text-[#425b4b] leading-relaxed list-disc pl-5">
                {t.fertilizer.fieldTips.map((tip) => (
                  <li key={tip}>{tip}</li>
                ))}
              </ul>
            </article>
          </div>

          <div className="flex items-start gap-3 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-sm text-amber-950">
            <AlertTriangle
              className="w-5 h-5 text-amber-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <p>{t.fertilizer.warningText}</p>
          </div>
        </section>
      )}
    </div>
  );
}
