import { useId } from "react";
import {
  BookOpen,
  CloudSun,
  FlaskConical,
  MessageSquare,
  ShoppingCart,
  Sprout,
  TrendingUp,
} from "lucide-react";
import type { AppPage } from "./AppShell";

export interface ServiceLogoConfig {
  page: AppPage;
  icon: typeof Sprout;
  gradientClass: string;
  bottomBevelClass: string;
  softBgClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentBarClass: string;
  shadowClass: string;
  iconTintClass: string;
  /** Subtle themed card photo background */
  bgImage: string;
  bgPosition: string;
  /** Light translucent gradient wash so text always stays high-contrast */
  cardOverlayClass: string;
  cardOverlaySelectedClass: string;
  cardBorderClass: string;
  cardBottomRimClass: string;
  panelTintClass: string;
}

export type ServiceLogoId =
  | "crop-recommendation"
  | "weather"
  | "mandi-prices"
  | "crop-library"
  | "fertilizer-guide"
  | "farming-assistant"
  | "cart-transactions";

export const SERVICE_LOGOS: Record<ServiceLogoId, ServiceLogoConfig> = {
  "crop-recommendation": {
    page: "crop-recommendation",
    icon: Sprout,
    gradientClass: "from-[#16a34a] via-[#15803d] to-[#14532d]",
    bottomBevelClass: "border-b-[#0c351c]",
    softBgClass: "bg-[#eef9f0]",
    accentTextClass: "text-[#14652f]",
    accentBorderClass: "border-[#16a34a]",
    accentBarClass: "bg-gradient-to-r from-[#15803d] via-[#22c55e] to-[#65a30d]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(21,128,61,0.42),0_4px_6px_-2px_rgba(12,53,28,0.28),inset_0_1.5px_0_rgba(255,255,255,0.48)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Sunflower_seedlings.jpg/960px-Sunflower_seedlings.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#effaf1]/84 to-[#daf2df]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#eaf8ec]/76 group-hover:to-[#d2efd8]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#e4f7e8]/76 to-[#c9ebd1]/70",
    cardBorderClass: "border-[#c7e2cc]",
    cardBottomRimClass: "border-b-[3px] border-b-[#98cca3]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#f5fbf6] to-[#e9f7ec]",
  },
  weather: {
    page: "weather",
    icon: CloudSun,
    gradientClass: "from-[#38bdf8] via-[#0284c7] to-[#0369a1]",
    bottomBevelClass: "border-b-[#074469]",
    softBgClass: "bg-[#eff8ff]",
    accentTextClass: "text-[#0369a1]",
    accentBorderClass: "border-[#0284c7]",
    accentBarClass: "bg-gradient-to-r from-[#0284c7] via-[#38bdf8] to-[#f59e0b]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(2,132,199,0.42),0_4px_6px_-2px_rgba(7,68,105,0.28),inset_0_1.5px_0_rgba(255,255,255,0.52)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Monsoon_clouds_near_Nagercoil.jpg/960px-Monsoon_clouds_near_Nagercoil.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#eef8ff]/84 to-[#d6ecfd]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#e6f4ff]/76 group-hover:to-[#cae5fb]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#e2f2ff]/76 to-[#c1e1fa]/70",
    cardBorderClass: "border-[#c2dcf2]",
    cardBottomRimClass: "border-b-[3px] border-b-[#8cc0e8]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#f3f9ff] to-[#e6f3fd]",
  },
  "mandi-prices": {
    page: "mandi-prices",
    icon: TrendingUp,
    gradientClass: "from-[#fbbf24] via-[#ea580c] to-[#c2410c]",
    bottomBevelClass: "border-b-[#7c2d12]",
    softBgClass: "bg-[#fff6ec]",
    accentTextClass: "text-[#b83f0b]",
    accentBorderClass: "border-[#ea580c]",
    accentBarClass: "bg-gradient-to-r from-[#f59e0b] via-[#ea580c] to-[#dc2626]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(234,88,12,0.40),0_4px_6px_-2px_rgba(124,45,18,0.28),inset_0_1.5px_0_rgba(255,255,255,0.52)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Koyambedu_Market.jpg/960px-Koyambedu_Market.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#fff7ed]/85 to-[#fde7cc]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#fff2e3]/76 group-hover:to-[#fbdeba]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#ffefd9]/76 to-[#f9d7b0]/70",
    cardBorderClass: "border-[#ecd3b4]",
    cardBottomRimClass: "border-b-[3px] border-b-[#e0b27d]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#fffaf3] to-[#feefe0]",
  },
  "crop-library": {
    page: "crop-library",
    icon: BookOpen,
    gradientClass: "from-[#f59e0b] via-[#b45309] to-[#15803d]",
    bottomBevelClass: "border-b-[#5c3008]",
    softBgClass: "bg-[#fef7ec]",
    accentTextClass: "text-[#8c410b]",
    accentBorderClass: "border-[#d97706]",
    accentBarClass: "bg-gradient-to-r from-[#d97706] via-[#f59e0b] to-[#15803d]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(180,83,9,0.38),0_4px_6px_-2px_rgba(92,48,8,0.28),inset_0_1.5px_0_rgba(255,255,255,0.48)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Dhaniyangal.jpg/960px-Dhaniyangal.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#fdf8ee]/85 to-[#f3ecd2]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#fbf3e1]/76 group-hover:to-[#ebe2be]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#faf0d9]/76 to-[#e6dab0]/70",
    cardBorderClass: "border-[#e6d7b5]",
    cardBottomRimClass: "border-b-[3px] border-b-[#cfb885]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#fdfaf1] to-[#f6efd9]",
  },
  "fertilizer-guide": {
    page: "fertilizer-guide",
    icon: FlaskConical,
    gradientClass: "from-[#2dd4bf] via-[#0d9488] to-[#0f766e]",
    bottomBevelClass: "border-b-[#0a4a45]",
    softBgClass: "bg-[#edf9f8]",
    accentTextClass: "text-[#0f766e]",
    accentBorderClass: "border-[#0d9488]",
    accentBarClass: "bg-gradient-to-r from-[#0f766e] via-[#14b8a6] to-[#0284c7]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(13,148,136,0.40),0_4px_6px_-2px_rgba(10,74,69,0.28),inset_0_1.5px_0_rgba(255,255,255,0.52)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Compound_fertiliser.jpg/960px-Compound_fertiliser.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#ecfaf8]/84 to-[#d0f0ec]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#e4f7f5]/76 group-hover:to-[#c2ebe6]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#ddf5f2]/76 to-[#b8e5df]/70",
    cardBorderClass: "border-[#bce2dd]",
    cardBottomRimClass: "border-b-[3px] border-b-[#82c7be]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#f2fbfa] to-[#e4f5f3]",
  },
  "farming-assistant": {
    page: "farming-assistant",
    icon: MessageSquare,
    gradientClass: "from-[#60a5fa] via-[#2563eb] to-[#1e3a8a]",
    bottomBevelClass: "border-b-[#172554]",
    softBgClass: "bg-[#eff4ff]",
    accentTextClass: "text-[#1d4ed8]",
    accentBorderClass: "border-[#2563eb]",
    accentBarClass: "bg-gradient-to-r from-[#1d4ed8] via-[#3b82f6] to-[#06b6d4]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(37,99,235,0.40),0_4px_6px_-2px_rgba(23,37,84,0.28),inset_0_1.5px_0_rgba(255,255,255,0.52)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Bartlett_-_Extension_Meeting_-_Nepal_2002.jpg/960px-Bartlett_-_Extension_Meeting_-_Nepal_2002.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#eff4ff]/84 to-[#d8e6fe]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#e7efff]/76 group-hover:to-[#caddfd]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#e0ebff]/76 to-[#c2d8fc]/70",
    cardBorderClass: "border-[#c4d6f5]",
    cardBottomRimClass: "border-b-[3px] border-b-[#8db0ea]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#f4f8ff] to-[#e6efff]",
  },
  "cart-transactions": {
    page: "cart-transactions",
    icon: ShoppingCart,
    gradientClass: "from-[#34d399] via-[#059669] to-[#065f46]",
    bottomBevelClass: "border-b-[#064e3b]",
    softBgClass: "bg-[#ecfdf5]",
    accentTextClass: "text-[#047857]",
    accentBorderClass: "border-[#059669]",
    accentBarClass: "bg-gradient-to-r from-[#047857] via-[#10b981] to-[#d97706]",
    shadowClass:
      "shadow-[0_10px_20px_-4px_rgba(5,150,105,0.40),0_4px_6px_-2px_rgba(6,78,59,0.28),inset_0_1.5px_0_rgba(255,255,255,0.5)]",
    iconTintClass: "text-white",
    bgImage:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Byward_Market_Fruit_Stand.jpg/960px-Byward_Market_Fruit_Stand.jpg",
    bgPosition: "object-center",
    cardOverlayClass:
      "bg-gradient-to-br from-[#ffffff]/90 via-[#edfbf4]/84 to-[#d1f3e3]/80 group-hover:from-[#ffffff]/84 group-hover:via-[#e4f9ef]/76 group-hover:to-[#c4eed9]/72",
    cardOverlaySelectedClass:
      "bg-gradient-to-br from-[#ffffff]/84 via-[#ddf6e9]/76 to-[#bce8d2]/70",
    cardBorderClass: "border-[#bce2cf]",
    cardBottomRimClass: "border-b-[3px] border-b-[#82c7a5]",
    panelTintClass: "bg-gradient-to-br from-[#ffffff] via-[#f2fbf6] to-[#e3f5ec]",
  },
};

/**
 * Tactile 3D service icon badge with extruded bottom edge, inner specular gloss,
 * and floating icon depth.
 */
export function ServiceLogo3D({
  logo,
  size = "md",
  animate = false,
  className = "",
}: {
  logo: ServiceLogoConfig;
  size?: "sm" | "md" | "lg";
  animate?: boolean;
  className?: string;
}) {
  const Icon = logo.icon;
  const dims =
    size === "sm"
      ? { box: "w-11 h-11 rounded-[13px]", icon: "w-5 h-5" }
      : size === "lg"
      ? { box: "w-14 h-14 rounded-[16px]", icon: "w-7 h-7" }
      : { box: "w-[52px] h-[52px] rounded-[15px]", icon: "w-6 h-6" };

  return (
    <div
      className={`relative ${dims.box} bg-gradient-to-br ${logo.gradientClass} border-b-[4px] ${logo.bottomBevelClass} border-t border-t-white/40 border-x border-x-white/15 ${logo.shadowClass} text-white flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-3 group-active:translate-y-0.5 ${
        animate ? "animate-logo-pop" : ""
      } ${className}`}
    >
      {/* Top glossy glass reflection */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-2 -left-2 right-0 h-[58%] rounded-b-[100%] bg-gradient-to-b from-white/50 via-white/18 to-transparent"
      />
      {/* Subtle lower bounce highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 bottom-0.5 h-1 rounded-full bg-white/25 blur-[1px]"
      />
      {/* Floating inner icon */}
      <Icon
        className={`relative z-10 ${dims.icon} drop-shadow-[0_2px_3px_rgba(0,0,0,0.34)]`}
        strokeWidth={2.2}
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * Sculpted 3D AgroMaxx brand emblem with extruded rim, volumetric sun,
 * layered soil mound, shaded leaves, and specular glass highlight.
 */
export function AgroMaxxBrandMark({ size = 38 }: { size?: number }) {
  const uid = useId();
  const baseSideId = `amx-side-${uid}`;
  const faceId = `amx-face-${uid}`;
  const sunId = `amx-sun-${uid}`;
  const sunGlowId = `amx-glow-${uid}`;
  const soilId = `amx-soil-${uid}`;
  const leftLeafId = `amx-leaf-l-${uid}`;
  const rightLeafId = `amx-leaf-r-${uid}`;
  const glossId = `amx-gloss-${uid}`;
  const shadowId = `amx-shadow-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="shrink-0 drop-shadow-[0_6px_12px_rgba(16,66,36,0.34)]"
    >
      <defs>
        {/* 3D extruded tile side */}
        <linearGradient id={baseSideId} x1="4" y1="30" x2="44" y2="46" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#092c17" />
          <stop offset="50%" stopColor="#0d3d20" />
          <stop offset="100%" stopColor="#082413" />
        </linearGradient>

        {/* Main emerald face gradient */}
        <linearGradient id={faceId} x1="6" y1="3" x2="42" y2="41" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="32%" stopColor="#16a34a" />
          <stop offset="72%" stopColor="#15803d" />
          <stop offset="100%" stopColor="#0f4d28" />
        </linearGradient>

        {/* Volumetric morning sun */}
        <radialGradient id={sunId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="48%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ea580c" />
        </radialGradient>

        {/* Soft sun halo */}
        <radialGradient id={sunGlowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fde047" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#fde047" stopOpacity="0" />
        </radialGradient>

        {/* Shaded soil hill */}
        <linearGradient id={soilId} x1="24" y1="27" x2="24" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14532d" />
          <stop offset="100%" stopColor="#072212" />
        </linearGradient>

        {/* Left sculpted leaf */}
        <linearGradient id={leftLeafId} x1="10" y1="16" x2="24" y2="31" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ecfdf5" />
          <stop offset="48%" stopColor="#86efac" />
          <stop offset="100%" stopColor="#16a34a" />
        </linearGradient>

        {/* Right sculpted leaf */}
        <linearGradient id={rightLeafId} x1="26" y1="14" x2="36" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#dcfce7" />
          <stop offset="100%" stopColor="#4ade80" />
        </linearGradient>

        {/* Specular top glass curve */}
        <linearGradient id={glossId} x1="24" y1="3" x2="24" y2="23" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Leaf contact shadow filter */}
        <filter id={shadowId} x="4" y="10" width="40" height="30" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
          <feDropShadow dx="0" dy="2.2" stdDeviation="1.5" floodColor="#052010" floodOpacity="0.48" />
        </filter>
      </defs>

      {/* Bottom 3D extruded rim */}
      <rect x="3" y="6" width="42" height="39" rx="12" fill={`url(#${baseSideId})`} />

      {/* Main raised tile face */}
      <rect x="3" y="2.5" width="42" height="39" rx="12" fill={`url(#${faceId})`} />

      {/* Top crisp bevel highlight */}
      <rect
        x="3.75"
        y="3.25"
        width="40.5"
        height="37.5"
        rx="11.25"
        stroke="#ffffff"
        strokeOpacity="0.38"
        strokeWidth="1.2"
      />

      {/* Sun halo & 3D orb */}
      <circle cx="32.5" cy="14" r="10.5" fill={`url(#${sunGlowId})`} />
      <circle cx="32.5" cy="14" r="5.5" fill={`url(#${sunId})`} />
      <ellipse cx="30.8" cy="12" rx="1.8" ry="1.1" fill="#ffffff" opacity="0.65" transform="rotate(-24 30.8 12)" />

      {/* Soil mound */}
      <path
        d="M8.5 34.5C14.5 29.2 33.5 29.2 39.5 34.5C36.8 38.4 31 40.5 24 40.5C17 40.5 11.2 38.4 8.5 34.5Z"
        fill={`url(#${soilId})`}
      />
      <path
        d="M11 33.6C16.5 29.9 31.5 29.9 37 33.6"
        stroke="#4ade80"
        strokeOpacity="0.32"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Floating 3D sprout leaves with contact shadow */}
      <g filter={`url(#${shadowId})`}>
        {/* Left leaf */}
        <path
          d="M24 31.5C24 23.2 18.2 17.5 10.8 17.2C10.9 25 16.5 31.5 24 31.5Z"
          fill={`url(#${leftLeafId})`}
        />
        <path
          d="M13.5 19.6C17.4 22.6 20.6 26.2 22.8 29.8"
          stroke="#15803d"
          strokeOpacity="0.38"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Right leaf */}
        <path
          d="M24 31.5C24 22.5 29.4 16 37 15.8C36.8 24.4 31.4 31.5 24 31.5Z"
          fill={`url(#${rightLeafId})`}
        />
        <path
          d="M34.2 18.4C30.4 21.8 27.3 25.8 25.1 29.6"
          stroke="#15803d"
          strokeOpacity="0.32"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Stem */}
        <path
          d="M24 33.5V22.5"
          stroke="#14532d"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </g>

      {/* Glossy diagonal glass sheen over top half */}
      <path
        d="M15 3.5H33C39.2 3.5 44.2 8.2 44.2 14.3V17.2C36 22.4 13.5 22.8 3.8 17.8V14.3C3.8 8.2 8.8 3.5 15 3.5Z"
        fill={`url(#${glossId})`}
      />
    </svg>
  );
}
