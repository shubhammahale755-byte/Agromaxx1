import type { LanguageCode } from "./translations";

export interface CropPopupLabels {
  seasonLabel: string;
  descriptionLabel: string;
  waterLabel: string;
  soilLabel: string;
  nutrientLabel: string;
  hoverHint: string;
  closeLabel: string;
  educationalNote: string;
}

export interface CropCareGuide {
  waterNeed: string;
  soilType: string;
  nutrientTip: string;
}

export const CROP_POPUP_LABELS: Record<LanguageCode, CropPopupLabels> = {
  en: {
    seasonLabel: "Season",
    descriptionLabel: "Overview",
    waterLabel: "Water Need",
    soilLabel: "Suitable Soil",
    nutrientLabel: "Nutrition Tip",
    hoverHint: "Click for details",
    closeLabel: "Close crop details",
    educationalNote: "General category reference. Check local KVK guidance for variety-specific irrigation and fertilizer schedules.",
  },
  hi: {
    seasonLabel: "मौसम",
    descriptionLabel: "संक्षिप्त जानकारी",
    waterLabel: "पानी की आवश्यकता",
    soilLabel: "उपयुक्त मिट्टी",
    nutrientLabel: "पोषण टिप",
    hoverHint: "विवरण देखें",
    closeLabel: "बंद करें",
    educationalNote: "सामान्य श्रेणी जानकारी। सटीक सिंचाई व खाद के लिए स्थानीय KVK से सलाह लें।",
  },
  mr: {
    seasonLabel: "हंगाम",
    descriptionLabel: "थोडक्यात माहिती",
    waterLabel: "पाण्याची गरज",
    soilLabel: "योग्य माती",
    nutrientLabel: "पोषण टिप",
    hoverHint: "तपशील पहा",
    closeLabel: "बंद करा",
    educationalNote: "सामान्य वर्ग माहिती. अचूक सिंचन व खत मात्रेसाठी स्थानिक KVK सल्ला घ्या.",
  },
};

const GUIDES_EN: Record<string, CropCareGuide> = {
  Cereal: {
    waterNeed: "Moderate to high during flowering & grain filling",
    soilType: "Fertile loam or clay loam with good drainage",
    nutrientTip: "Split nitrogen doses; basal phosphorus & potassium",
  },
  Millet: {
    waterNeed: "Low to moderate; drought-tolerant once established",
    soilType: "Sandy loam to medium black dryland soils",
    nutrientTip: "Light NPK with farmyard manure keeps soils resilient",
  },
  Pulse: {
    waterNeed: "Low to moderate; avoid waterlogging",
    soilType: "Well-drained loamy or light black soils",
    nutrientTip: "Fixes nitrogen naturally; focus on phosphorus & starter N",
  },
  Oilseed: {
    waterNeed: "Moderate; critical at flowering and pod/seed fill",
    soilType: "Well-drained sandy loam to black soils",
    nutrientTip: "Balanced NPK plus sulphur improves oil content",
  },
  Vegetable: {
    waterNeed: "Regular light irrigation to maintain even moisture",
    soilType: "Rich, friable loam high in organic matter",
    nutrientTip: "Compost base with split N and potassium for quality",
  },
  Fruit: {
    waterNeed: "Steady deep irrigation via drip or basin",
    soilType: "Deep, well-drained loam free from waterlogging",
    nutrientTip: "Higher potassium and micronutrients support fruit set",
  },
  Spice: {
    waterNeed: "Moderate, consistent moisture with drainage",
    soilType: "Humus-rich sandy loam or red loamy soils",
    nutrientTip: "Organic manure and balanced potash enrich aroma",
  },
  Plantation: {
    waterNeed: "High rainfall or assured irrigation with slope drainage",
    soilType: "Deep, slightly acidic, humus-rich soils",
    nutrientTip: "Regular organic mulch and split NPK applications",
  },
  "Cash Crop": {
    waterNeed: "Moderate to high depending on stage",
    soilType: "Deep medium-to-heavy black or alluvial soils",
    nutrientTip: "Balanced NPK with timely pest scouting",
  },
  Fibre: {
    waterNeed: "Moderate; avoid late waterlogging",
    soilType: "Well-drained alluvial or black cotton soil",
    nutrientTip: "Split nitrogen and sufficient potassium strengthen fibres",
  },
  Medicinal: {
    waterNeed: "Low to moderate; avoid stagnant water",
    soilType: "Light sandy loam with good aeration",
    nutrientTip: "Prefer compost and vermicompost over heavy synthetics",
  },
  Aromatic: {
    waterNeed: "Light, regular watering",
    soilType: "Well-drained sandy loam or red loam",
    nutrientTip: "Balanced organic matter improves essential oil yield",
  },
  Flower: {
    waterNeed: "Regular moderate watering, avoid wet foliage late day",
    soilType: "Fertile, well-drained loamy soil (pH 6.0–7.5)",
    nutrientTip: "Phosphorus & potassium promote brighter, longer blooms",
  },
};

const GUIDES_HI: Record<string, CropCareGuide> = {
  Cereal: {
    waterNeed: "फूल व दाना भरते समय मध्यम से अधिक",
    soilType: "अच्छी जल निकासी वाली दोमट या चिकनी दोमट",
    nutrientTip: "नाइट्रोजन किस्तों में दें; बुवाई पर P व K",
  },
  Millet: {
    waterNeed: "कम से मध्यम; सूखा सहन करने में सक्षम",
    soilType: "बलुई दोमट से मध्यम काली मिट्टी",
    nutrientTip: "गोबर खाद व हल्का NPK पर्याप्त",
  },
  Pulse: {
    waterNeed: "कम से मध्यम; जलभराव से बचाएं",
    soilType: "अच्छी जल निकासी वाली दोमट मिट्टी",
    nutrientTip: "फास्फोरस और राइज़ोबियम पर ध्यान दें",
  },
  Oilseed: {
    waterNeed: "मध्यम; फूल व दाना अवस्था में आवश्यक",
    soilType: "बलुई दोमट से काली मिट्टी",
    nutrientTip: "संतुलित NPK के साथ सल्फर लाभदायक",
  },
  Vegetable: {
    waterNeed: "नियमित हल्की सिंचाई से नमी बनाए रखें",
    soilType: "जैविक पदार्थ से भरपूर भुरभुरी दोमट",
    nutrientTip: "कम्पोस्ट के साथ किस्तों में N व पोटाश",
  },
  Fruit: {
    waterNeed: "ड्रिप या थाला विधि से नियमित सिंचाई",
    soilType: "गहरी, जल निकासी वाली दोमट मिट्टी",
    nutrientTip: "अधिक पोटाश व सूक्ष्म पोषक तत्व दें",
  },
};

const GUIDES_MR: Record<string, CropCareGuide> = {
  Cereal: {
    waterNeed: "फुलोरा व दाणे भरताना मध्यम ते जास्त",
    soilType: "चांगला निचरा होणारी सुपीक पोयटा किंवा चिकणमाती",
    nutrientTip: "नायट्रोजन हप्त्यांनी द्या; पेरणीवेळी P व K",
  },
  Millet: {
    waterNeed: "कमी ते मध्यम; दुष्काळसहिष्णू",
    soilType: "हलकी ते मध्यम काळी कोरडवाहू माती",
    nutrientTip: "शेणखत व हलका NPK वापर फायदेशीर",
  },
  Pulse: {
    waterNeed: "कमी ते मध्यम; पाणी साचू देऊ नका",
    soilType: "चांगला निचरा होणारी पोयटा किंवा हलकी काळी माती",
    nutrientTip: "फॉस्फरस व जिवाणू संवर्धनावर भर द्या",
  },
  Oilseed: {
    waterNeed: "मध्यम; फुलोरा व दाण्यांच्या अवस्थेत महत्त्वाचे",
    soilType: "चांगला निचरा होणारी काळी किंवा पोयटा माती",
    nutrientTip: "संतुलित NPK सोबत सल्फर तेल प्रमाण वाढवतो",
  },
  Vegetable: {
    waterNeed: "नियमित हलक्या पाण्याने ओलावा टिकवा",
    soilType: "सेंद्रिय खताने समृद्ध भुसभुशीत माती",
    nutrientTip: "कंपोस्टसह संतुलित N व पोटाश द्या",
  },
  Fruit: {
    waterNeed: "ठिबक सिंचनाने नियमित व समतोल पाणी",
    soilType: "खोल, निचऱ्याची सुपीक माती",
    nutrientTip: "फळधारणेसाठी पोटॅशियम व सूक्ष्म अन्नद्रव्ये",
  },
};

export function getCropCareGuide(
  category: string,
  language: LanguageCode
): CropCareGuide {
  if (language === "hi") {
    return GUIDES_HI[category] ?? GUIDES_EN[category] ?? GUIDES_EN.Cereal;
  }
  if (language === "mr") {
    return GUIDES_MR[category] ?? GUIDES_EN[category] ?? GUIDES_EN.Cereal;
  }
  return GUIDES_EN[category] ?? GUIDES_EN.Cereal;
}
