import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { AlertTriangle, CheckCircle2, Sprout, Upload } from "lucide-react";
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
  predictCrop,
  validateCropModelJson,
  type CropInput,
  type CropModelData,
  type CropPredictionResult,
} from "../lib/cropModel";
import type { Translations } from "../i18n/translations";

interface CropRecommendationPageProps {
  t: Translations;
  model: CropModelData | null;
  modelLoading: boolean;
  modelError: string | null;
  onModelLoaded: (model: CropModelData) => void;
}

const BAR_COLORS = ["#176236", "#2d9354", "#66bd83"];

function formatCropName(name: string): string {
  return name
    .split(/[\s_-]+/)
    .map((part) =>
      part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ""
    )
    .join(" ");
}

export function CropRecommendationPage({
  t,
  model,
  modelLoading,
  modelError,
  onModelLoaded,
}: CropRecommendationPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Defaults matching streamlit_app.py exactly
  const [form, setForm] = useState<CropInput>({
    N: 50,
    P: 50,
    K: 50,
    temperature: 25,
    humidity: 70,
    ph: 6.5,
    rainfall: 100,
  });

  const [result, setResult] = useState<CropPredictionResult | null>(null);
  const [predictionError, setPredictionError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  function updateField(field: keyof CropInput, value: string) {
    const parsed = parseFloat(value);
    setForm((prev) => ({
      ...prev,
      [field]: Number.isFinite(parsed) ? parsed : 0,
    }));
  }

  function fillTestInput() {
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
    try {
      const prediction = predictCrop(model, form);
      setResult(prediction);
    } catch (err) {
      setResult(null);
      setPredictionError(
        err instanceof Error ? err.message : String(err)
      );
    }
  }

  const chartData =
    result?.top3.map((item) => ({
      crop: formatCropName(item.crop),
      percentage: item.percentage,
    })) ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#174d2b]">{t.cropRec.title}</h2>
        <p className="text-sm text-[#546b5c]">{t.cropRec.subtitle}</p>
      </div>

      {/* Model Status Banner */}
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

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border border-[#dce9df] rounded-2xl p-6 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-base font-semibold text-[#174d2b]">
            {t.cropRec.formTitle}
          </h3>
          <button
            type="button"
            onClick={fillTestInput}
            className="text-xs font-medium text-[#176236] hover:underline cursor-pointer"
          >
            {t.cropRec.loadSampleInputs}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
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
            id="crop-ph"
            label={t.cropRec.ph}
            min={0}
            max={14}
            step={0.1}
            value={form.ph}
            onChange={(v) => updateField("ph", v)}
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
        </div>

        {predictionError && (
          <p
            role="alert"
            className="text-sm rounded-lg bg-red-50 border border-red-200 text-red-800 px-3.5 py-2.5"
          >
            {t.cropRec.modelErrorPrefix}: {predictionError}
          </p>
        )}

        <button
          type="submit"
          disabled={!model}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-semibold transition-colors cursor-pointer"
        >
          <Sprout className="w-4 h-4" aria-hidden="true" />
          <span>{t.cropRec.submitButton}</span>
        </button>
      </form>

      {/* Prediction Output */}
      {result && (
        <section className="space-y-5">
          <div className="rounded-xl bg-[#e7f5ea] border border-[#b9dfc1] px-5 py-4 text-[#124d2b] flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#176236] shrink-0" aria-hidden="true" />
            <p className="text-base font-semibold">
              {t.cropRec.recommendedCrop}:{" "}
              <span className="text-[#0e3c21]">
                {formatCropName(result.topCrop)}
              </span>
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#174d2b]">
              {t.cropRec.top3Title}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {result.top3.map((item, idx) => (
                <div
                  key={item.crop}
                  className="bg-white border border-[#dce9df] rounded-xl p-5 text-center space-y-1"
                >
                  <p className="text-xs font-medium text-[#5c7465]">
                    {t.cropRec.rank} {idx + 1}
                  </p>
                  <p className="text-2xl font-bold text-[#176236]">
                    {formatCropName(item.crop)}
                  </p>
                  <p className="text-sm text-[#4a6353] tabular-nums">
                    {item.percentage.toFixed(2)}% {t.cropRec.probabilityLabel}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Probability Bar Chart */}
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
                      `${Number(val).toFixed(2)}%`,
                      t.cropRec.probabilityLabel,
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
                      formatter={(val: unknown) => `${Number(val).toFixed(2)}%`}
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
