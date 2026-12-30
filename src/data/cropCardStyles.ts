import { CROP_IMAGE_URLS } from "./cropImageUrls";
import type { CropEntry } from "./cropLibrary";

export interface CropCardStyle {
  image: string;
  fallbackImage: string;
  position: string;
  overlayClass: string;
  borderClass: string;
  bottomRimClass: string;
  titleClass: string;
  metaClass: string;
  descClass: string;
}

const STYLE_BY_CATEGORY: Record<string, CropCardStyle> = {
  Cereal: {
    image: "/src/assets/images/crop_wheat_grains.jpg",
    fallbackImage: "/src/assets/images/crop_wheat_grains.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#fffbf0]/84 to-[#f7eccb]/78 group-hover:from-white/82 group-hover:via-[#fff8e3]/76 group-hover:to-[#f2e2b2]/70",
    borderClass: "border-[#e6d5a3]",
    bottomRimClass: "border-b-[3px] border-b-[#ccb16c]",
    titleClass: "text-[#543a0a]",
    metaClass: "text-[#7a5612]",
    descClass: "text-[#42371d]",
  },
  Millet: {
    image: "/src/assets/images/crop_millets_field.jpg",
    fallbackImage: "/src/assets/images/crop_millets_field.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#f8fbf0]/84 to-[#e4efd1]/78 group-hover:from-white/82 group-hover:via-[#f2f8e6]/76 group-hover:to-[#d8e8be]/70",
    borderClass: "border-[#ccdda9]",
    bottomRimClass: "border-b-[3px] border-b-[#a8c37a]",
    titleClass: "text-[#2c4714]",
    metaClass: "text-[#436820]",
    descClass: "text-[#2f3d21]",
  },
  Pulse: {
    image: "/src/assets/images/crop_pulses_pods.jpg",
    fallbackImage: "/src/assets/images/crop_pulses_pods.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#f2fbf4]/84 to-[#d6f0db]/78 group-hover:from-white/82 group-hover:via-[#e8f8ec]/76 group-hover:to-[#c7e9cd]/70",
    borderClass: "border-[#b8dfc0]",
    bottomRimClass: "border-b-[3px] border-b-[#8ac797]",
    titleClass: "text-[#144724]",
    metaClass: "text-[#1e6a37]",
    descClass: "text-[#27402e]",
  },
  Oilseed: {
    image: "/src/assets/images/crop_oilseeds_sunflower.jpg",
    fallbackImage: "/src/assets/images/crop_oilseeds_sunflower.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#fffdf0]/84 to-[#fbf1be]/78 group-hover:from-white/82 group-hover:via-[#fffae2]/76 group-hover:to-[#f8e9a3]/70",
    borderClass: "border-[#e6db9a]",
    bottomRimClass: "border-b-[3px] border-b-[#cbb95a]",
    titleClass: "text-[#574506]",
    metaClass: "text-[#7c640d]",
    descClass: "text-[#423a1d]",
  },
  Vegetable: {
    image: "/src/assets/images/crop_vegetables_fresh.jpg",
    fallbackImage: "/src/assets/images/crop_vegetables_fresh.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/92 via-[#f2faf4]/85 to-[#d7f1dd]/78 group-hover:from-white/84 group-hover:via-[#e8f6eb]/76 group-hover:to-[#c6e9ce]/70",
    borderClass: "border-[#badcc2]",
    bottomRimClass: "border-b-[3px] border-b-[#8bc098]",
    titleClass: "text-[#134625]",
    metaClass: "text-[#1e6637]",
    descClass: "text-[#263f2f]",
  },
  Fruit: {
    image: "/src/assets/images/crop_fruits_orchard.jpg",
    fallbackImage: "/src/assets/images/crop_fruits_orchard.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/92 via-[#fff7f0]/85 to-[#fce2cc]/78 group-hover:from-white/84 group-hover:via-[#fff0e3]/76 group-hover:to-[#f8d4b5]/70",
    borderClass: "border-[#ebcdb2]",
    bottomRimClass: "border-b-[3px] border-b-[#d9a77a]",
    titleClass: "text-[#632c0d]",
    metaClass: "text-[#924313]",
    descClass: "text-[#453123]",
  },
  Spice: {
    image: "/src/assets/images/crop_spices_harvest.jpg",
    fallbackImage: "/src/assets/images/crop_spices_harvest.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/92 via-[#fff6ee]/85 to-[#f9dfc2]/78 group-hover:from-white/84 group-hover:via-[#ffefe0]/76 group-hover:to-[#f4cea5]/70",
    borderClass: "border-[#e5c4a1]",
    bottomRimClass: "border-b-[3px] border-b-[#ce9964]",
    titleClass: "text-[#5e2f08]",
    metaClass: "text-[#8a470d]",
    descClass: "text-[#442f1f]",
  },
  Plantation: {
    image: "/src/assets/images/crop_plantation_tea.jpg",
    fallbackImage: "/src/assets/images/crop_plantation_tea.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#effaf6]/84 to-[#d0eee4]/78 group-hover:from-white/82 group-hover:via-[#e5f6ef]/76 group-hover:to-[#bde5d7]/70",
    borderClass: "border-[#b4dcd0]",
    bottomRimClass: "border-b-[3px] border-b-[#7dbfab]",
    titleClass: "text-[#0d4a3b]",
    metaClass: "text-[#146e57]",
    descClass: "text-[#223f38]",
  },
  "Cash Crop": {
    image: "/src/assets/images/crop_cash_cotton.jpg",
    fallbackImage: "/src/assets/images/crop_cash_cotton.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/92 via-[#f4faf7]/86 to-[#dceee6]/80 group-hover:from-white/85 group-hover:via-[#ebf6f1]/78 group-hover:to-[#cde6db]/72",
    borderClass: "border-[#c4dfd3]",
    bottomRimClass: "border-b-[3px] border-b-[#94c2ae]",
    titleClass: "text-[#184735]",
    metaClass: "text-[#25694e]",
    descClass: "text-[#283f36]",
  },
  Fibre: {
    image: "/src/assets/images/crop_cash_cotton.jpg",
    fallbackImage: "/src/assets/images/crop_cash_cotton.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/92 via-[#f6faf4]/86 to-[#dfeee0]/80 group-hover:from-white/85 group-hover:via-[#edf5ea]/78 group-hover:to-[#cfe4d0]/72",
    borderClass: "border-[#c7ddc8]",
    bottomRimClass: "border-b-[3px] border-b-[#99be9b]",
    titleClass: "text-[#1e4621]",
    metaClass: "text-[#2d6931]",
    descClass: "text-[#2b3f2c]",
  },
  Medicinal: {
    image: "/src/assets/images/crop_herbs_medicinal.jpg",
    fallbackImage: "/src/assets/images/crop_herbs_medicinal.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#effbf5]/84 to-[#d0f0e1]/78 group-hover:from-white/82 group-hover:via-[#e5f7ee]/76 group-hover:to-[#bce6d2]/70",
    borderClass: "border-[#b5dfd0]",
    bottomRimClass: "border-b-[3px] border-b-[#80c2ab]",
    titleClass: "text-[#0e4a34]",
    metaClass: "text-[#176e4f]",
    descClass: "text-[#224034]",
  },
  Aromatic: {
    image: "/src/assets/images/crop_herbs_medicinal.jpg",
    fallbackImage: "/src/assets/images/crop_herbs_medicinal.jpg",
    position: "object-right",
    overlayClass:
      "bg-gradient-to-br from-white/90 via-[#f2fbf7]/84 to-[#d4f0e7]/78 group-hover:from-white/82 group-hover:via-[#e8f7f1]/76 group-hover:to-[#c1e6da]/70",
    borderClass: "border-[#bae0d4]",
    bottomRimClass: "border-b-[3px] border-b-[#87c3b1]",
    titleClass: "text-[#104c3e]",
    metaClass: "text-[#19705c]",
    descClass: "text-[#25403a]",
  },
  Flower: {
    image: "/src/assets/images/crop_flowers_marigold.jpg",
    fallbackImage: "/src/assets/images/crop_flowers_marigold.jpg",
    position: "object-center",
    overlayClass:
      "bg-gradient-to-br from-white/92 via-[#fff5f2]/85 to-[#fce0d5]/78 group-hover:from-white/84 group-hover:via-[#ffede7]/76 group-hover:to-[#f8cfc0]/70",
    borderClass: "border-[#edc9bc]",
    bottomRimClass: "border-b-[3px] border-b-[#daa18d]",
    titleClass: "text-[#6a2614]",
    metaClass: "text-[#9c3a1f]",
    descClass: "text-[#472d26]",
  },
};

export function getCropCardStyle(crop: CropEntry): CropCardStyle {
  const base = STYLE_BY_CATEGORY[crop.category] ?? STYLE_BY_CATEGORY.Cereal;
  const uniqueUrl = CROP_IMAGE_URLS[crop.crop];
  if (uniqueUrl) {
    return {
      ...base,
      image: uniqueUrl,
      fallbackImage: base.fallbackImage,
    };
  }
  return base;
}
