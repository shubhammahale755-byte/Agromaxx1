import { useEffect } from "react";
import { createPortal } from "react-dom";
import { Calendar, Droplets, FlaskConical, Info, Layers, X } from "lucide-react";
import { getCropCardStyle } from "../data/cropCardStyles";
import type { CropEntry } from "../data/cropLibrary";
import { CROP_POPUP_LABELS, getCropCareGuide } from "../i18n/cropCareGuides";
import { getLocalizedCrop } from "../i18n/cropTranslations";
import type { LanguageCode } from "../i18n/translations";

interface CropInfoModalProps {
  crop: CropEntry | null;
  language: LanguageCode;
  onClose: () => void;
}

export function CropInfoModal({ crop, language, onClose }: CropInfoModalProps) {
  useEffect(() => {
    if (!crop) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [crop, onClose]);

  if (!crop) return null;

  const style = getCropCardStyle(crop);
  const loc = getLocalizedCrop(crop, language);
  const care = getCropCareGuide(crop.category, language);
  const labels = CROP_POPUP_LABELS[language];

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-[#0b2315]/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-modal-title"
      onClick={onClose}
    >
      <div
        className={`animate-panel-enter relative flex flex-col w-full max-w-lg max-h-[calc(100dvh-2rem)] sm:max-h-[calc(100dvh-3rem)] rounded-2xl bg-white border ${style.borderClass} border-b-[4px] ${style.bottomRimClass} shadow-[0_24px_56px_-16px_rgba(10,36,20,0.45)] overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative h-48 sm:h-52 shrink-0 bg-gradient-to-br from-[#174d2b] to-[#267a44] overflow-hidden">
          {style.image && (
            <img
              src={style.image}
              alt={loc.crop}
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
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
          )}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0b2615]/85 via-[#0b2615]/28 to-transparent"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label={labels.closeLabel}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#174d2b] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>

          <div className="absolute inset-x-0 bottom-0 p-5 text-white space-y-1">
            <h3
              id="crop-modal-title"
              className="text-2xl font-bold tracking-tight drop-shadow-sm"
            >
              {loc.crop}
            </h3>
            <p className="text-xs sm:text-sm text-[#e1f5e6] font-medium flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{loc.category}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                {labels.seasonLabel}: {loc.season}
              </span>
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 space-y-4 flex-1 min-h-0 overflow-y-auto">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#55705f]">
              {labels.descriptionLabel}
            </p>
            <p className="text-sm sm:text-base text-[#1c3224] leading-relaxed">
              {loc.description}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3">
            <div className="flex items-start gap-3 rounded-xl bg-[#eff8ff] border border-[#cde3f6] p-3.5">
              <Droplets
                className="w-5 h-5 text-[#0284c7] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#0c4a6e]">
                  {labels.waterLabel}
                </p>
                <p className="text-sm text-[#1e425e] leading-snug">
                  {care.waterNeed}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#f7f4ec] border border-[#e3dac2] p-3.5">
              <Layers
                className="w-5 h-5 text-[#9a6316] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#6b440e]">
                  {labels.soilLabel}
                </p>
                <p className="text-sm text-[#4a3519] leading-snug">
                  {care.soilType}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl bg-[#edf9f4] border border-[#c2e4d6] p-3.5">
              <FlaskConical
                className="w-5 h-5 text-[#0f766e] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#115e59]">
                  {labels.nutrientLabel}
                </p>
                <p className="text-sm text-[#1f4a46] leading-snug">
                  {care.nutrientTip}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#f5f9f6] border border-[#dce9df] px-3.5 py-2.5 text-xs text-[#4b6354]">
            <Info className="w-4 h-4 text-[#176236] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">{labels.educationalNote}</p>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
