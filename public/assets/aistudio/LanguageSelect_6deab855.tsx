import { Globe } from "lucide-react";
import { LANGUAGE_OPTIONS, type LanguageCode } from "../i18n/translations";

interface LanguageSelectProps {
  value: LanguageCode;
  onChange: (code: LanguageCode) => void;
  label: string;
  variant?: "light" | "glass";
}

export function LanguageSelect({
  value,
  onChange,
  label,
  variant = "light",
}: LanguageSelectProps) {
  const isGlass = variant === "glass";

  return (
    <label
      className={`inline-flex items-center gap-2 rounded-lg px-2.5 h-10 text-sm font-medium shrink-0 transition-colors ${
        isGlass
          ? "bg-white/15 border border-white/35 text-white hover:bg-white/25"
          : "bg-white border border-[#d6e4d9] text-[#174d2b] hover:border-[#269650]"
      }`}
    >
      <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as LanguageCode)}
        aria-label={label}
        className={`bg-transparent text-sm font-medium outline-none cursor-pointer pr-1 ${
          isGlass ? "text-white [&>option]:text-[#14231a]" : "text-[#174d2b]"
        }`}
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code}>
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
}
