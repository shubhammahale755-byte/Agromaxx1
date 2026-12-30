import { useMemo, useState } from "react";
import { Info, Search } from "lucide-react";
import { CropInfoModal } from "../components/CropInfoModal";
import { getCropCardStyle } from "../data/cropCardStyles";
import { CROP_CATEGORIES, CROP_LIBRARY, type CropEntry } from "../data/cropLibrary";
import { CROP_POPUP_LABELS, getCropCareGuide } from "../i18n/cropCareGuides";
import { getLocalizedCategory, getLocalizedCrop } from "../i18n/cropTranslations";
import type { LanguageCode, Translations } from "../i18n/translations";

interface CropLibraryPageProps {
  t: Translations;
  language: LanguageCode;
}

export function CropLibraryPage({ t, language }: CropLibraryPageProps) {
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedCrop, setSelectedCrop] = useState<CropEntry | null>(null);
  const popupLabels = CROP_POPUP_LABELS[language];

  const filtered = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return CROP_LIBRARY.filter((item) => {
      const matchesCategory =
        selectedCategory === "All" || item.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!query) return true;
      const loc = getLocalizedCrop(item, language);
      return (
        item.crop.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.season.toLowerCase().includes(query) ||
        loc.crop.toLowerCase().includes(query) ||
        loc.category.toLowerCase().includes(query) ||
        loc.season.toLowerCase().includes(query) ||
        loc.description.toLowerCase().includes(query)
      );
    });
  }, [searchText, selectedCategory, language]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold text-[#174d2b]">{t.library.title}</h2>
        <p className="text-sm text-[#496152]">
          {t.library.subtitlePrefix}{" "}
          <span className="font-semibold tabular-nums">
            {CROP_LIBRARY.length}
          </span>{" "}
          {t.library.subtitleSuffix}
        </p>
      </div>

      <div className="bg-white/95 border border-[#dce9df] rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-4 shadow-sm">
        <div className="md:col-span-2">
          <label
            htmlFor="library-search"
            className="block text-sm font-medium text-[#2b4234] mb-1.5"
          >
            {t.library.searchLabel}
          </label>
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#6d8476] absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              id="library-search"
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={t.library.searchPlaceholder}
              className="w-full h-11 pl-9 pr-3 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="library-category"
            className="block text-sm font-medium text-[#2b4234] mb-1.5"
          >
            {t.library.categoryLabel}
          </label>
          <select
            id="library-category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full h-11 px-3 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] text-sm"
          >
            <option value="All">{t.common.all}</option>
            {CROP_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {getLocalizedCategory(category, language)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-4 text-sm text-amber-900">
          {t.library.noMatches}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="text-xs font-medium text-[#4d6656]">
            {t.library.showingPrefix}{" "}
            <span className="tabular-nums font-semibold">
              {filtered.length}
            </span>{" "}
            {t.library.showingSuffix}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((crop) => {
              const style = getCropCardStyle(crop);
              const loc = getLocalizedCrop(crop, language);
              const care = getCropCareGuide(crop.category, language);
              return (
                <div key={crop.crop} className="relative group hover:z-30 focus-within:z-30">
                  <div
                    role="tooltip"
                    className="pointer-events-none hidden sm:block absolute left-2 right-2 bottom-full mb-2.5 z-40 rounded-xl bg-[#103821]/96 text-white px-4 py-3 shadow-[0_14px_28px_-8px_rgba(10,36,20,0.45)] border border-[#2d7a49] opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-200"
                  >
                    <p className="text-xs font-bold text-[#a7f3c1] flex items-center justify-between gap-2">
                      <span className="truncate">{loc.crop}</span>
                      <span className="text-[11px] font-medium text-[#d7f5e2] shrink-0">
                        {loc.season}
                      </span>
                    </p>
                    <p className="text-[11px] leading-snug text-white/92 mt-1">
                      <strong className="text-[#bae6fd]">{popupLabels.waterLabel}:</strong>{" "}
                      {care.waterNeed}
                    </p>
                    <p className="text-[11px] leading-snug text-white/92 mt-0.5">
                      <strong className="text-[#fde68a]">{popupLabels.soilLabel}:</strong>{" "}
                      {care.soilType}
                    </p>
                    <p className="text-[10px] font-medium text-[#86efac] mt-1.5">
                      {popupLabels.hoverHint} →
                    </p>
                    <span
                      aria-hidden="true"
                      className="absolute left-6 -bottom-1.5 w-3 h-3 rotate-45 bg-[#103821] border-r border-b border-[#2d7a49]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedCrop(crop)}
                    className={`w-full h-full text-left relative overflow-hidden border ${style.borderClass} ${style.bottomRimClass} rounded-2xl p-5 shadow-[0_8px_18px_-8px_rgba(20,58,34,0.16),inset_0_1px_0_rgba(255,255,255,0.88)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_26px_-10px_rgba(20,58,34,0.26)] cursor-pointer flex flex-col justify-between gap-2`}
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
                      className={`pointer-events-none absolute inset-0 transition-colors duration-300 ${style.overlayClass}`}
                    />

                    <div className="relative z-10 space-y-1.5">
                      <h3 className={`text-base font-bold drop-shadow-[0_1px_0_rgba(255,255,255,0.7)] ${style.titleClass}`}>
                        {loc.crop}
                      </h3>
                      <p className={`text-xs font-medium ${style.metaClass}`}>
                        <span>{loc.category}</span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>
                          {t.library.seasonLabel}: {loc.season}
                        </span>
                      </p>
                      <p className={`text-sm leading-relaxed ${style.descClass}`}>
                        {loc.description}
                      </p>
                    </div>

                    <div className="relative z-10 flex items-center gap-1 text-[11px] font-semibold text-[#175c32]/90 opacity-80 group-hover:opacity-100 transition-opacity pt-0.5">
                      <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{popupLabels.hoverHint}</span>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl bg-white/90 border border-[#cfe2d4] px-4 py-3.5 text-sm text-[#2a4a36]">
        <Info className="w-5 h-5 text-[#176236] shrink-0 mt-0.5" aria-hidden="true" />
        <p>{t.library.infoNote}</p>
      </div>

      <CropInfoModal
        crop={selectedCrop}
        language={language}
        onClose={() => setSelectedCrop(null)}
      />
    </div>
  );
}
