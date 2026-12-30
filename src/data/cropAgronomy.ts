import type { LanguageCode } from "../i18n/translations";
import type { CropInput, CropModelData, CropPredictionItem } from "../lib/cropModel";
import { predictCrop } from "../lib/cropModel";

export type SoilTypeId =
  | "loamy"
  | "black"
  | "alluvial"
  | "red"
  | "laterite"
  | "sandy"
  | "clay";

export type AreaUnit = "acre" | "hectare";

export interface SoilTypeOption {
  id: SoilTypeId;
  swatch: string;
  label: Record<LanguageCode, string>;
  trait: Record<LanguageCode, string>;
  defaults: { N: number; P: number; K: number; ph: number };
  suitedCrops: string[];
}

export const SOIL_TYPES: SoilTypeOption[] = [
  {
    id: "black",
    swatch: "#3b3532",
    label: {
      en: "Black Cotton (Regur)",
      hi: "काली कपास मिट्टी (रेगुर)",
      mr: "काळी कसदार माती (रेगूर)",
    },
    trait: {
      en: "High moisture retention, rich in lime & clay",
      hi: "उच्च नमी धारण, चूना व चिकनी मिट्टी से भरपूर",
      mr: "जास्त ओलावा टिकवणारी, सुपीक व भारी माती",
    },
    defaults: { N: 45, P: 40, K: 60, ph: 7.4 },
    suitedCrops: ["cotton", "pigeonpeas", "chickpea", "maize", "grapes", "pomegranate", "orange", "banana"],
  },
  {
    id: "alluvial",
    swatch: "#9c8262",
    label: {
      en: "Alluvial Soil",
      hi: "जलोढ़ मिट्टी",
      mr: "गाळाची माती",
    },
    trait: {
      en: "Very fertile, balanced drainage & potash rich",
      hi: "अत्यधिक उपजाऊ, संतुलित जल निकासी व पोटाश युक्त",
      mr: "अतिशय सुपीक, उत्तम निचरा व पालाशयुक्त",
    },
    defaults: { N: 65, P: 45, K: 55, ph: 6.8 },
    suitedCrops: ["rice", "maize", "jute", "banana", "papaya", "lentil", "chickpea", "mungbean", "blackgram", "mango"],
  },
  {
    id: "loamy",
    swatch: "#7c5a3d",
    label: {
      en: "Loamy Soil",
      hi: "दोमट मिट्टी",
      mr: "दुमट माती",
    },
    trait: {
      en: "Ideal sand-silt-clay balance for most crops",
      hi: "अधिकांश फसलों के लिए सर्वोत्तम संतुलित मिट्टी",
      mr: "बहुतेक पिकांसाठी सर्वोत्तम संतुलित माती",
    },
    defaults: { N: 60, P: 48, K: 50, ph: 6.5 },
    suitedCrops: ["maize", "rice", "banana", "papaya", "grapes", "pomegranate", "apple", "mango", "cotton", "kidneybeans", "watermelon", "muskmelon"],
  },
  {
    id: "red",
    swatch: "#b24d36",
    label: {
      en: "Red Soil",
      hi: "लाल मिट्टी",
      mr: "तांबडी माती",
    },
    trait: {
      en: "Iron-rich, porous; responds well to compost",
      hi: "आयरन युक्त, भुरभुरी; खाद से अच्छी उपज",
      mr: "लोहयुक्त व सच्छिद्र; सेंद्रिय खतांना उत्तम प्रतिसाद",
    },
    defaults: { N: 35, P: 30, K: 40, ph: 6.0 },
    suitedCrops: ["pigeonpeas", "mungbean", "blackgram", "mothbeans", "pomegranate", "mango", "coffee", "cotton", "maize", "orange"],
  },
  {
    id: "laterite",
    swatch: "#9e3f2f",
    label: {
      en: "Laterite Soil",
      hi: "लैटेराइट मिट्टी",
      mr: "जांभी माती",
    },
    trait: {
      en: "Slightly acidic, well drained; suits plantations",
      hi: "हल्की अम्लीय, अच्छा जल निकासी; बागवानी हेतु उपयुक्त",
      mr: "किंचित आम्लधर्मी, उत्तम निचरा; फळबागांसाठी योग्य",
    },
    defaults: { N: 40, P: 28, K: 35, ph: 5.5 },
    suitedCrops: ["coffee", "coconut", "mango", "banana", "papaya", "orange", "rice", "apple"],
  },
  {
    id: "sandy",
    swatch: "#c7a976",
    label: {
      en: "Sandy Loam",
      hi: "रेतीली दोमट मिट्टी",
      mr: "वाळूमिश्रित दुमट माती",
    },
    trait: {
      en: "Fast draining, warms early; needs split NPK",
      hi: "तेज़ जल निकासी; किश्तों में उर्वरक आवश्यक",
      mr: "पाण्याचा वेगवान निचरा; खते टप्प्याटप्प्याने द्यावीत",
    },
    defaults: { N: 30, P: 28, K: 32, ph: 6.6 },
    suitedCrops: ["watermelon", "muskmelon", "mothbeans", "mungbean", "chickpea", "pomegranate", "coconut", "grapes"],
  },
  {
    id: "clay",
    swatch: "#635a50",
    label: {
      en: "Clay / Heavy Loam",
      hi: "चिकनी मिट्टी",
      mr: "चिकणमाती",
    },
    trait: {
      en: "Dense, holds water well for paddy & jute",
      hi: "घनी व अधिक जल धारण क्षमता; धान व जूट हेतु श्रेष्ठ",
      mr: "पाणी धरून ठेवणारी; भात व ताग पिकांसाठी उत्तम",
    },
    defaults: { N: 55, P: 42, K: 48, ph: 6.7 },
    suitedCrops: ["rice", "jute", "lentil", "blackgram", "chickpea", "cotton", "banana"],
  },
];

export interface CropFertilizerProfile {
  /** Display names in EN/HI/MR */
  name: Record<LanguageCode, string>;
  /** Recommended nutrient dose in kg per acre (ICAR baseline) */
  targetN: number;
  targetP: number;
  targetK: number;
  /** Organic FYM / compost baseline in tonnes per acre */
  fymTonnes: number;
  /** Soil IDs where the crop thrives best */
  preferredSoils: SoilTypeId[];
  /** Practical split application guidance */
  schedule: Record<LanguageCode, string>;
  /** Preferred season label */
  season: Record<LanguageCode, string>;
}

export const MODEL_CROP_PROFILES: Record<string, CropFertilizerProfile> = {
  rice: {
    name: { en: "Rice (Paddy)", hi: "धान (चावल)", mr: "भात (तांदूळ)" },
    targetN: 48,
    targetP: 24,
    targetK: 24,
    fymTonnes: 4,
    preferredSoils: ["alluvial", "clay", "loamy", "laterite"],
    season: { en: "Kharif", hi: "खरीफ", mr: "खरीप" },
    schedule: {
      en: "Apply full DAP + MOP and 50% Urea as basal at transplanting. Top-dress 25% Urea at active tillering (25 DAT) and 25% at panicle initiation (50 DAT).",
      hi: "रोपाई के समय पूरा डीएपी + एमओपी और 50% यूरिया दें। 25% यूरिया कल्ले निकलते समय (25 दिन) और 25% बाली बनते समय (50 दिन) दें।",
      mr: "लागवडीच्या वेळी संपूर्ण डीएपी + एमओपी व 50% युरिया द्या. 25% युरिया फुटवे येताना (25 दिवस) आणि 25% ओंबी धरताना (50 दिवस) द्या.",
    },
  },
  maize: {
    name: { en: "Maize (Corn)", hi: "मक्का", mr: "मका" },
    targetN: 50,
    targetP: 24,
    targetK: 16,
    fymTonnes: 4,
    preferredSoils: ["loamy", "alluvial", "black", "red"],
    season: { en: "Kharif / Rabi", hi: "खरीफ / रबी", mr: "खरीप / रब्बी" },
    schedule: {
      en: "Apply full DAP + MOP and 1/3 Urea at sowing. Split remaining Urea equally at knee-high stage (30 DAS) and tasseling stage (55 DAS).",
      hi: "बुवाई पर पूरा डीएपी + एमओपी और 1/3 यूरिया दें। शेष यूरिया को घुटने की ऊँचाई (30 दिन) और मंजर आने (55 दिन) पर बराबर बाँटकर दें।",
      mr: "पेरणीच्या वेळी संपूर्ण डीएपी + एमओपी आणि 1/3 युरिया द्या. उरलेला युरिया गुडघ्याइतकी उंची (30 दिवस) व तुरा येताना (55 दिवस) समप्रमाणात द्या.",
    },
  },
  chickpea: {
    name: { en: "Chickpea (Gram)", hi: "चना", mr: "हरभरा" },
    targetN: 10,
    targetP: 20,
    targetK: 10,
    fymTonnes: 2,
    preferredSoils: ["black", "alluvial", "clay", "sandy"],
    season: { en: "Rabi", hi: "रबी", mr: "रब्बी" },
    schedule: {
      en: "Apply the entire recommended dose as basal in furrows at sowing. Being a legume, avoid excess Nitrogen; inoculate seed with Rhizobium.",
      hi: "बुवाई के समय पूरी मात्रा आधार खाद के रूप में दें। दलहनी फसल होने से अधिक यूरिया से बचें; बीज को राइजोबियम से उपचारित करें।",
      mr: "पेरणीच्या वेळी संपूर्ण खतमात्रा बेसल म्हणून द्या. कडधान्य पीक असल्याने जास्त युरिया टाळा; बियाण्यास रायझोबियम बीजप्रक्रिया करा.",
    },
  },
  kidneybeans: {
    name: { en: "Kidney Beans (Rajma)", hi: "राजमा", mr: "राजमा" },
    targetN: 40,
    targetP: 24,
    targetK: 16,
    fymTonnes: 3,
    preferredSoils: ["loamy", "alluvial", "red"],
    season: { en: "Rabi / Cool season", hi: "रबी / शीत मौसम", mr: "रब्बी / थंड हंगाम" },
    schedule: {
      en: "Apply full DAP + MOP and 50% Urea as basal. Apply the remaining 50% Urea at 30–35 DAS after first irrigation.",
      hi: "पूरा डीएपी + एमओपी व 50% यूरिया बुवाई पर दें। शेष 50% यूरिया पहली सिंचाई के बाद 30–35 दिन पर दें।",
      mr: "संपूर्ण डीएपी + एमओपी व 50% युरिया लागवडीवेळी द्या. उरलेला 50% युरिया 30–35 दिवसांनी पहिल्या पाण्यानंतर द्या.",
    },
  },
  pigeonpeas: {
    name: { en: "Pigeon Pea (Tur / Arhar)", hi: "अरहर (तूर)", mr: "तूर" },
    targetN: 10,
    targetP: 20,
    targetK: 10,
    fymTonnes: 2.5,
    preferredSoils: ["black", "red", "loamy"],
    season: { en: "Kharif", hi: "खरीफ", mr: "खरीप" },
    schedule: {
      en: "Apply entire fertilizer dose as basal at sowing along with Rhizobium + PSB seed treatment for strong root nodulation.",
      hi: "बुवाई पर संपूर्ण मात्रा आधार खाद में दें तथा राइजोबियम व पीएसबी से बीज उपचार करें।",
      mr: "पेरणीच्या वेळी संपूर्ण खतमात्रा बेसल द्या व रायझोबियम तसेच पीएसबी बीजप्रक्रिया करा.",
    },
  },
  mothbeans: {
    name: { en: "Moth Bean (Matki)", hi: "मोठ", mr: "मटकी" },
    targetN: 8,
    targetP: 16,
    targetK: 8,
    fymTonnes: 2,
    preferredSoils: ["sandy", "red", "loamy"],
    season: { en: "Kharif", hi: "खरीफ", mr: "खरीप" },
    schedule: {
      en: "Low-input dryland pulse. Mix full basal dose into the soil before sowing; no top-dressing is usually required.",
      hi: "कम खर्च वाली बारानी दलहन। बुवाई से पहले पूरी मात्रा मिट्टी में मिला दें; सामान्यतः टॉप ड्रेसिंग की जरूरत नहीं होती।",
      mr: "कमी खर्चाचे जिरायत कडधान्य. पेरणीपूर्वी संपूर्ण खतमात्रा जमिनीत मिसळून द्या.",
    },
  },
  mungbean: {
    name: { en: "Mung Bean (Moong)", hi: "मूंग", mr: "मूग" },
    targetN: 10,
    targetP: 20,
    targetK: 10,
    fymTonnes: 2,
    preferredSoils: ["alluvial", "loamy", "red", "sandy"],
    season: { en: "Kharif / Summer", hi: "खरीफ / जायद", mr: "खरीप / उन्हाळी" },
    schedule: {
      en: "Apply full dose as basal at sowing. Optional 2% DAP foliar spray at flowering improves pod setting.",
      hi: "बुवाई पर पूरी मात्रा आधार खाद के रूप में दें। फूल आने पर 2% डीएपी का छिड़काव फली भराव बढ़ाता है।",
      mr: "पेरणीवेळी संपूर्ण मात्रा बेसल द्या. फुलोरा अवस्थेत 2% डीएपी फवारणी केल्यास शेंगा चांगल्या भरतात.",
    },
  },
  blackgram: {
    name: { en: "Black Gram (Urad)", hi: "उड़द", mr: "उडीद" },
    targetN: 10,
    targetP: 20,
    targetK: 10,
    fymTonnes: 2,
    preferredSoils: ["alluvial", "black", "clay", "red"],
    season: { en: "Kharif / Rabi", hi: "खरीफ / रबी", mr: "खरीप / रब्बी" },
    schedule: {
      en: "Drill entire recommended dose below seed depth at sowing. Pair with well-decomposed compost for moisture retention.",
      hi: "बुवाई पर पूरी मात्रा बीज से थोड़ा नीचे दें। नमी बनाए रखने हेतु सड़ी गोबर खाद मिलाएँ।",
      mr: "पेरणीवेळी संपूर्ण मात्रा बियाण्याखालील थरात द्या व चांगले कुजलेले शेणखत वापरा.",
    },
  },
  lentil: {
    name: { en: "Lentil (Masoor)", hi: "मसूर", mr: "मसूर" },
    targetN: 10,
    targetP: 18,
    targetK: 8,
    fymTonnes: 2,
    preferredSoils: ["alluvial", "clay", "loamy"],
    season: { en: "Rabi", hi: "रबी", mr: "रब्बी" },
    schedule: {
      en: "Apply full dose as basal at sowing. Avoid late nitrogen application to prevent excessive leafy growth.",
      hi: "बुवाई पर पूरी मात्रा आधार खाद के रूप में दें। देर से यूरिया देने से बचें ताकि केवल वानस्पतिक बढ़वार न हो।",
      mr: "पेरणीवेळी संपूर्ण खतमात्रा बेसल द्या. उशिरा नत्र देणे टाळा.",
    },
  },
  pomegranate: {
    name: { en: "Pomegranate", hi: "अनार", mr: "डाळिंब" },
    targetN: 60,
    targetP: 30,
    targetK: 60,
    fymTonnes: 8,
    preferredSoils: ["black", "red", "loamy", "sandy"],
    season: { en: "Perennial (Bahar)", hi: "बहुवर्षीय (बहार)", mr: "बहुवार्षिक (बहार)" },
    schedule: {
      en: "Apply FYM and full P + 50% K at bahar pruning. Split N and remaining K across flowering and fruit development stages.",
      hi: "बहार छँटाई के समय गोबर खाद, पूरा पी और 50% के दें। एन और शेष के फूल व फल विकास के दौरान बाँटकर दें।",
      mr: "बहार छाटणीच्या वेळी शेणखत, संपूर्ण स्फुरद व 50% पालाश द्या. नत्र व उर्वरित पालाश फुलोरा व फळवाढीच्या काळात विभागून द्या.",
    },
  },
  banana: {
    name: { en: "Banana", hi: "केला", mr: "केळी" },
    targetN: 80,
    targetP: 24,
    targetK: 80,
    fymTonnes: 10,
    preferredSoils: ["alluvial", "loamy", "black", "clay"],
    season: { en: "Year-round", hi: "वर्षभर", mr: "बारमाही" },
    schedule: {
      en: "Apply full P as basal. Split Urea and MOP into 3–4 doses at 2nd, 4th, 6th month and bunch initiation for high bunch weight.",
      hi: "पूरा फास्फोरस आधार खाद में दें। यूरिया व एमओपी को 2, 4, 6 माह और घार निकलने के समय 3–4 किश्तों में दें।",
      mr: "संपूर्ण स्फुरद लागवडीवेळी द्या. युरिया व एमओपी 2, 4, 6 व्या महिन्यात व घड बाहेर पडताना 3–4 हप्त्यांत द्या.",
    },
  },
  mango: {
    name: { en: "Mango", hi: "आम", mr: "आंबा" },
    targetN: 45,
    targetP: 25,
    targetK: 45,
    fymTonnes: 8,
    preferredSoils: ["alluvial", "loamy", "laterite", "red"],
    season: { en: "Perennial", hi: "बहुवर्षीय", mr: "बहुवार्षिक" },
    schedule: {
      en: "For bearing orchards, apply full FYM + P + K and 50% N in June–July after harvest. Give remaining 50% N in September–October.",
      hi: "फलदार बागों में तुड़ाई के बाद जून–जुलाई में गोबर खाद, पूरा पी + के व 50% एन दें। शेष 50% एन सितंबर–अक्टूबर में दें।",
      mr: "फळधारक बागांमध्ये काढणीनंतर जून–जुलैमध्ये शेणखत, संपूर्ण पी + के व 50% नत्र द्या. उरलेले 50% नत्र सप्टेंबर–ऑक्टोबरमध्ये द्या.",
    },
  },
  grapes: {
    name: { en: "Grapes", hi: "अंगूर", mr: "द्राक्षे" },
    targetN: 55,
    targetP: 32,
    targetK: 65,
    fymTonnes: 8,
    preferredSoils: ["black", "loamy", "sandy"],
    season: { en: "Perennial (Pruning)", hi: "बहुवर्षीय (छँटाई)", mr: "बहुवार्षिक (छाटणी)" },
    schedule: {
      en: "Apply higher N after April (foundation) pruning and shift to higher K + balanced P after October (fruit) pruning.",
      hi: "अप्रैल (नींव) छँटाई के बाद अधिक एन दें और अक्टूबर (फल) छँटाई के बाद पोटाश व फास्फोरस बढ़ाएँ।",
      mr: "एप्रिल छाटणीनंतर नत्राचे प्रमाण जास्त ठेवा आणि ऑक्टोबर (फळ) छाटणीनंतर पालाश व स्फुरदचे प्रमाण वाढवा.",
    },
  },
  watermelon: {
    name: { en: "Watermelon", hi: "तरबूज", mr: "कलिंगड" },
    targetN: 40,
    targetP: 20,
    targetK: 24,
    fymTonnes: 6,
    preferredSoils: ["sandy", "loamy", "alluvial"],
    season: { en: "Summer / Zaid", hi: "जायद / गर्मी", mr: "उन्हाळी" },
    schedule: {
      en: "Apply full DAP + MOP and 50% Urea before sowing. Top-dress remaining Urea at vine running (25 DAS) and flowering (40 DAS).",
      hi: "बुवाई से पहले पूरा डीएपी + एमओपी व 50% यूरिया दें। शेष यूरिया बेल चलने (25 दिन) व फूल आने (40 दिन) पर दें।",
      mr: "लागवडीपूर्वी संपूर्ण डीएपी + एमओपी व 50% युरिया द्या. उरलेला युरिया वेल सुटताना (25 दिवस) व फुलोऱ्यात (40 दिवस) द्या.",
    },
  },
  muskmelon: {
    name: { en: "Muskmelon", hi: "खरबूजा", mr: "खरबूज" },
    targetN: 36,
    targetP: 20,
    targetK: 20,
    fymTonnes: 6,
    preferredSoils: ["sandy", "loamy", "alluvial"],
    season: { en: "Summer / Zaid", hi: "जायद / गर्मी", mr: "उन्हाळी" },
    schedule: {
      en: "Apply full P + K and half N as basal. Apply the other half N at flowering/fruit set; stop heavy watering near ripening for sweetness.",
      hi: "पूरा पी + के व आधा एन बुवाई पर दें। शेष आधा एन फूल/फल बनते समय दें; मिठास के लिए पकने पर अधिक पानी रोक दें।",
      mr: "संपूर्ण पी + के व अर्धे नत्र लागवडीवेळी द्या. उरलेले नत्र फुलोऱ्यावेळी द्या; गोडीसाठी पक्वतेपूर्वी पाणी कमी करा.",
    },
  },
  apple: {
    name: { en: "Apple", hi: "सेब", mr: "सफरचंद" },
    targetN: 45,
    targetP: 22,
    targetK: 45,
    fymTonnes: 8,
    preferredSoils: ["loamy", "laterite"],
    season: { en: "Temperate Perennial", hi: "शीतोष्ण बहुवर्षीय", mr: "थंड हवामान बहुवार्षिक" },
    schedule: {
      en: "Apply FYM, full P and K in late winter before bud break. Split N before flowering and 3–4 weeks after fruit set.",
      hi: "कलियाँ फूटने से पहले सर्दियों के अंत में गोबर खाद, पूरा पी व के दें। एन को फूल से पहले और फल बनने के 3–4 सप्ताह बाद बाँटकर दें।",
      mr: "कळ्या फुटण्यापूर्वी हिवाळ्याच्या शेवटी शेणखत, संपूर्ण पी व के द्या. नत्र फुलोऱ्यापूर्वी व फळधारणेनंतर 3–4 आठवड्यांनी विभागून द्या.",
    },
  },
  orange: {
    name: { en: "Orange (Citrus)", hi: "संतरा", mr: "संत्रा" },
    targetN: 50,
    targetP: 25,
    targetK: 40,
    fymTonnes: 8,
    preferredSoils: ["black", "loamy", "red", "laterite"],
    season: { en: "Perennial", hi: "बहुवर्षीय", mr: "बहुवार्षिक" },
    schedule: {
      en: "Apply fertilizers in 2 splits (January–February and June–July) in a ring around the tree drip line, followed by light irrigation.",
      hi: "उर्वरकों को पेड़ की छाया के घेरे में दो बार (जनवरी–फरवरी और जून–जुलाई) देकर हल्की सिंचाई करें।",
      mr: "झाडाच्या पसरटीनुसार आळ्यामध्ये दोन हप्त्यांत (जानेवारी–फेब्रुवारी व जून–जुलै) खते देऊन हलके पाणी द्या.",
    },
  },
  papaya: {
    name: { en: "Papaya", hi: "पपीता", mr: "पपई" },
    targetN: 60,
    targetP: 40,
    targetK: 60,
    fymTonnes: 8,
    preferredSoils: ["loamy", "alluvial", "laterite"],
    season: { en: "Year-round", hi: "वर्षभर", mr: "बारमाही" },
    schedule: {
      en: "Split annual NPK evenly into 4–6 bimonthly applications in the root zone after establishment; avoid waterlogging.",
      hi: "पौधा जमने के बाद वार्षिक एनपीके को 4–6 बराबर किश्तों में हर दो माह में जड़ों के पास दें; जलभराव से बचाएँ।",
      mr: "रोपे स्थिर झाल्यावर वार्षिक एनपीके 4–6 समप्रमाणात दर दोन महिन्यांनी द्या; पाणी साचू देऊ नका.",
    },
  },
  coconut: {
    name: { en: "Coconut", hi: "नारियल", mr: "नारळ" },
    targetN: 40,
    targetP: 20,
    targetK: 65,
    fymTonnes: 6,
    preferredSoils: ["laterite", "sandy", "alluvial"],
    season: { en: "Perennial", hi: "बहुवर्षीय", mr: "बहुवार्षिक" },
    schedule: {
      en: "Apply 1/3 dose in May–June and 2/3 dose in September–October in circular basins 1.8 m around palms.",
      hi: "1/3 मात्रा मई–जून में और 2/3 मात्रा सितंबर–अक्टूबर में तने से 1.8 मीटर के गोलाकार थाले में दें।",
      mr: "1/3 मात्रा मे–जूनमध्ये आणि 2/3 मात्रा सप्टेंबर–ऑक्टोबरमध्ये झाडापासून 1.8 मीटर गोलाकार आळ्यात द्या.",
    },
  },
  cotton: {
    name: { en: "Cotton", hi: "कपास", mr: "कापूस" },
    targetN: 40,
    targetP: 20,
    targetK: 20,
    fymTonnes: 4,
    preferredSoils: ["black", "loamy", "red", "clay"],
    season: { en: "Kharif", hi: "खरीफ", mr: "खरीप" },
    schedule: {
      en: "Apply full DAP + MOP and 25% Urea as basal. Top-dress remaining Urea in 2–3 splits at squaring (35 DAS) and flowering (60 DAS).",
      hi: "बुवाई पर पूरा डीएपी + एमओपी व 25% यूरिया दें। शेष यूरिया को कली बनने (35 दिन) व फूल आने (60 दिन) पर 2–3 बार में दें।",
      mr: "लागवडीवेळी संपूर्ण डीएपी + एमओपी व 25% युरिया द्या. उरलेला युरिया पाते लागताना (35 दिवस) व फुलोऱ्यात (60 दिवस) 2–3 हप्त्यांत द्या.",
    },
  },
  jute: {
    name: { en: "Jute", hi: "जूट (पटसन)", mr: "ताग (जूट)" },
    targetN: 28,
    targetP: 14,
    targetK: 14,
    fymTonnes: 3,
    preferredSoils: ["alluvial", "clay"],
    season: { en: "Kharif", hi: "खरीफ", mr: "खरीप" },
    schedule: {
      en: "Apply full DAP + MOP as basal before sowing. Split Urea equally at 21 DAS and 42 DAS after weeding.",
      hi: "बुवाई से पहले पूरा डीएपी + एमओपी दें। यूरिया को निराई के बाद 21 व 42 दिन पर बराबर बाँटकर दें।",
      mr: "पेरणीपूर्वी संपूर्ण डीएपी + एमओपी द्या. युरिया खुरपणीनंतर 21 व 42 दिवसांनी समप्रमाणात द्या.",
    },
  },
  coffee: {
    name: { en: "Coffee", hi: "कॉफी", mr: "कॉफी" },
    targetN: 45,
    targetP: 30,
    targetK: 45,
    fymTonnes: 6,
    preferredSoils: ["laterite", "red", "loamy"],
    season: { en: "Perennial", hi: "बहुवर्षीय", mr: "बहुवार्षिक" },
    schedule: {
      en: "Apply in 3 splits: pre-blossom (March–April), post-blossom (May–June), and post-monsoon (September–October) under shade.",
      hi: "छाया के नीचे 3 किश्तों में दें: फूल से पहले (मार्च–अप्रैल), फूल के बाद (मई–जून) और मानसून बाद (सितंबर–अक्टूबर)।",
      mr: "सावलीखाली 3 हप्त्यांत द्या: फुलोऱ्यापूर्वी (मार्च–एप्रिल), फुलोऱ्यानंतर (मे–जून) व पावसानंतर (सप्टेंबर–ऑक्टोबर).",
    },
  },
};

export function getModelCropName(cropKey: string, language: LanguageCode): string {
  const key = cropKey.trim().toLowerCase();
  const profile = MODEL_CROP_PROFILES[key];
  if (profile) return profile.name[language];
  return key
    .split(/[\s_-]+/)
    .map((part) =>
      part ? part.charAt(0).toUpperCase() + part.slice(1).toLowerCase() : ""
    )
    .join(" ");
}

export function getSoilTypeOption(id: SoilTypeId): SoilTypeOption {
  return SOIL_TYPES.find((s) => s.id === id) ?? SOIL_TYPES[0];
}

/**
 * Estimates a practical seasonal rainfall (mm) for the crop ML model
 * when live daily precipitation is near 0 on a dry day.
 * The ML model expects ~20–300 mm seasonal/monthly rainfall rather than 0 mm today.
 */
export function estimateSeasonalRainfallMm(
  sevenDayRainfallMm: number,
  latitude: number,
  longitude: number
): number {
  // Coastal Konkan / Western Ghats / Kerala / NE India receive heavy seasonal rain
  const isHeavyRainBelt =
    (longitude < 74.5 && latitude < 20.5) || // West Coast / Konkan
    (longitude > 88 && latitude > 22); // Eastern / NE India
  // Semi-arid Deccan / Marathwada / Rajasthan
  const isDryBelt =
    (latitude >= 16 && latitude <= 21.5 && longitude >= 74.5 && longitude <= 77.5) ||
    (latitude >= 24 && latitude <= 30 && longitude <= 75.5);

  const regionalBaseline = isHeavyRainBelt ? 210 : isDryBelt ? 75 : 125;
  const projectedFromForecast = sevenDayRainfallMm * 4;
  return Math.round(Math.max(regionalBaseline, Math.min(300, projectedFromForecast)));
}

export interface AgroRegion {
  id: string;
  name: Record<LanguageCode, string>;
  climateNote: Record<LanguageCode, string>;
  typicalSoil: SoilTypeId;
  regionalCrops: string[];
  avoidCrops: string[];
}

export const AGRO_REGIONS: Record<string, AgroRegion> = {
  nashik_deccan: {
    id: "nashik_deccan",
    name: {
      en: "North Maharashtra & Nashik Grape Belt",
      hi: "उत्तर महाराष्ट्र एवं नाशिक अंगूर पट्टी",
      mr: "उत्तर महाराष्ट्र व नाशिक द्राक्ष पट्टा",
    },
    climateNote: {
      en: "Semi-arid to moderate climate with cool winters — famous for grapes, pomegranate, maize & onion.",
      hi: "अर्ध-शुष्क व समशीतोष्ण जलवायु — अंगूर, अनार, मक्का व प्याज़ के लिए प्रसिद्ध।",
      mr: "निम-कोरडे व समशीतोष्ण हवामान — द्राक्षे, डाळिंब, मका व कांद्यासाठी प्रसिद्ध.",
    },
    typicalSoil: "black",
    regionalCrops: ["grapes", "pomegranate", "maize", "cotton", "chickpea", "pigeonpeas", "banana", "watermelon"],
    avoidCrops: ["apple", "jute", "coffee"],
  },
  pune_western: {
    id: "pune_western",
    name: {
      en: "Western Maharashtra Plateau",
      hi: "पश्चिमी महाराष्ट्र पठार",
      mr: "पश्चिम महाराष्ट्र पठार",
    },
    climateNote: {
      en: "Moderate rainfall and fertile plateau — suits pomegranate, grapes, maize, banana & pulses.",
      hi: "मध्यम वर्षा और उपजाऊ पठार — अनार, अंगूर, मक्का, केला व दलहन हेतु उपयुक्त।",
      mr: "मध्यम पाऊस व सुपीक पठार — डाळिंब, द्राक्षे, मका, केळी व कडधान्यांसाठी योग्य.",
    },
    typicalSoil: "black",
    regionalCrops: ["pomegranate", "grapes", "maize", "rice", "chickpea", "pigeonpeas", "banana", "cotton", "orange"],
    avoidCrops: ["apple", "jute", "coffee"],
  },
  vidarbha: {
    id: "vidarbha",
    name: {
      en: "Vidarbha Citrus & Cotton Belt",
      hi: "विदर्भ संतरा व कपास पट्टी",
      mr: "विदर्भ संत्रा व कापूस पट्टा",
    },
    climateNote: {
      en: "Warm summers with black cotton soil — renowned for Nagpur oranges, cotton, tur & gram.",
      hi: "गर्म जलवायु व काली मिट्टी — नागपुरी संतरा, कपास, अरहर व चना के लिए प्रसिद्ध।",
      mr: "उष्ण हवामान व काळी माती — नागपुरी संत्रा, कापूस, तूर व हरभऱ्यासाठी प्रसिद्ध.",
    },
    typicalSoil: "black",
    regionalCrops: ["orange", "cotton", "pigeonpeas", "chickpea", "mungbean", "blackgram", "maize", "pomegranate"],
    avoidCrops: ["apple", "jute", "coffee", "coconut"],
  },
  marathwada: {
    id: "marathwada",
    name: {
      en: "Marathwada Dryland Belt",
      hi: "मराठवाड़ा बारानी क्षेत्र",
      mr: "मराठवाडा जिरायत पट्टा",
    },
    climateNote: {
      en: "Low-to-moderate rainfall — ideal for drought-tolerant pulses, cotton, pomegranate & maize.",
      hi: "कम से मध्यम वर्षा — सूखा सहनशील दलहन, कपास, अनार व मक्का हेतु उपयुक्त।",
      mr: "कमी ते मध्यम पाऊस — दुष्काळसहिष्णू कडधान्ये, कापूस, डाळिंब व मक्यासाठी उत्तम.",
    },
    typicalSoil: "black",
    regionalCrops: ["pigeonpeas", "cotton", "chickpea", "mungbean", "blackgram", "pomegranate", "maize", "banana", "watermelon"],
    avoidCrops: ["apple", "jute", "coffee", "coconut"],
  },
  konkan_kolhapur: {
    id: "konkan_kolhapur",
    name: {
      en: "Konkan & Sahyadri High-Rainfall Belt",
      hi: "कोंकण व सह्याद्रि उच्च वर्षा क्षेत्र",
      mr: "कोकण व सह्याद्री अधिक पर्जन्य पट्टा",
    },
    climateNote: {
      en: "Humid coastal & heavy-monsoon belt — best for rice, mango, coconut, banana & papaya.",
      hi: "आर्द्र तटीय व भारी वर्षा क्षेत्र — धान, आम, नारियल, केला व पपीता हेतु सर्वोत्तम।",
      mr: "दमट किनारपट्टी व जोरदार पाऊस — भात, आंबा, नारळ, केळी व पपईसाठी सर्वोत्तम.",
    },
    typicalSoil: "laterite",
    regionalCrops: ["rice", "mango", "coconut", "banana", "papaya", "maize"],
    avoidCrops: ["apple", "mothbeans", "chickpea", "cotton"],
  },
  south_india_hills: {
    id: "south_india_hills",
    name: {
      en: "Southern Humid Coast & Hills",
      hi: "दक्षिण आर्द्र तट व पहाड़ी क्षेत्र",
      mr: "दक्षिण दमट किनारपट्टी व डोंगराळ प्रदेश",
    },
    climateNote: {
      en: "Tropical humid climate — thrives on coffee, coconut, banana, papaya & rice.",
      hi: "उष्णकटिबंधीय आर्द्र जलवायु — कॉफी, नारियल, केला, पपीता व धान के लिए श्रेष्ठ।",
      mr: "उष्णकटिबंधीय दमट हवामान — कॉफी, नारळ, केळी, पपई व भातासाठी उत्तम.",
    },
    typicalSoil: "red",
    regionalCrops: ["coffee", "coconut", "banana", "papaya", "rice", "mango", "maize"],
    avoidCrops: ["apple", "jute", "mothbeans"],
  },
  north_plains: {
    id: "north_plains",
    name: {
      en: "Indo-Gangetic Alluvial Plains",
      hi: "सिंधु-गंगा जलोढ़ मैदान",
      mr: "उत्तर भारतीय गाळाचे मैदान",
    },
    climateNote: {
      en: "Fertile alluvial plains with distinct winters & monsoon — suits rice, maize, pulses & melons.",
      hi: "उपजाऊ जलोढ़ मैदान — धान, मक्का, चना, मसूर, मूंग व तरबूज/खरबूजा हेतु उत्तम।",
      mr: "सुपीक गाळाचे मैदान — भात, मका, हरभरा, मसूर, मूग व कलिंगडासाठी उत्तम.",
    },
    typicalSoil: "alluvial",
    regionalCrops: ["rice", "maize", "chickpea", "lentil", "mungbean", "blackgram", "cotton", "muskmelon", "watermelon", "mango"],
    avoidCrops: ["coffee", "coconut", "apple"],
  },
  himalayan: {
    id: "himalayan",
    name: {
      en: "Himalayan Temperate Hills",
      hi: "हिमालयी शीतोष्ण पहाड़ी क्षेत्र",
      mr: "हिमालयीन थंड हवामान प्रदेश",
    },
    climateNote: {
      en: "Cool high-altitude valleys — renowned for apples, kidney beans (rajma) & maize.",
      hi: "ठंडी पर्वतीय घाटियाँ — सेब, राजमा व मक्का की खेती के लिए प्रसिद्ध।",
      mr: "थंड पर्वतीय खोरे — सफरचंद, राजमा व मक्यासाठी प्रसिद्ध.",
    },
    typicalSoil: "loamy",
    regionalCrops: ["apple", "kidneybeans", "maize", "rice"],
    avoidCrops: ["coconut", "cotton", "jute", "mango", "banana", "papaya"],
  },
  east_india: {
    id: "east_india",
    name: {
      en: "Eastern Humid & Deltaic Plains",
      hi: "पूर्वी आर्द्र एवं डेल्टा मैदान",
      mr: "पूर्व दमट व त्रिभुज मैदान",
    },
    climateNote: {
      en: "Warm humid alluvial region with abundant rain — ideal for jute, rice, banana & lentil.",
      hi: "गर्म व आर्द्र जलोढ़ क्षेत्र — जूट, धान, केला, पपीता व मसूर हेतु उपयुक्त।",
      mr: "उष्ण व दमट गाळाचे क्षेत्र — ताग (जूट), भात, केळी व मसुरासाठी योग्य.",
    },
    typicalSoil: "alluvial",
    regionalCrops: ["jute", "rice", "banana", "papaya", "lentil", "maize", "mango", "coconut"],
    avoidCrops: ["apple", "mothbeans"],
  },
  west_arid: {
    id: "west_arid",
    name: {
      en: "Western Arid & Semi-Arid Belt",
      hi: "पश्चिमी शुष्क व अर्ध-शुष्क क्षेत्र",
      mr: "पश्चिम कोरडा व निम-कोरडा प्रदेश",
    },
    climateNote: {
      en: "Dry warm climate — excels with moth bean, cotton, pomegranate, chickpea & melons.",
      hi: "शुष्क गर्म जलवायु — मोठ, कपास, अनार, चना व खरबूजा/तरबूज के लिए अनुकूल।",
      mr: "कोरडे उष्ण हवामान — मटकी, कापूस, डाळिंब, हरभरा व कलिंगडासाठी उत्तम.",
    },
    typicalSoil: "sandy",
    regionalCrops: ["mothbeans", "cotton", "pomegranate", "chickpea", "mungbean", "muskmelon", "watermelon", "maize"],
    avoidCrops: ["apple", "jute", "coffee", "coconut", "rice"],
  },
};

export function detectAgroRegion(
  cityLabel: string,
  latitude: number,
  longitude: number
): AgroRegion {
  const q = cityLabel.toLowerCase();

  // Named city overrides for exact agricultural belts in Maharashtra & India
  if (/(nashik|nasik|jalgaon|dhule|nandurbar|malegaon|niphad)/.test(q)) {
    return AGRO_REGIONS.nashik_deccan;
  }
  if (/(nagpur|amravati|akola|wardha|yavatmal|buldhana|washim|chandrapur|gondia|bhandara)/.test(q)) {
    return AGRO_REGIONS.vidarbha;
  }
  if (/(latur|nanded|aurangabad|chhatrapati|sambhajinagar|beed|osmanabad|dharashiv|parbhani|jalna|hingoli)/.test(q)) {
    return AGRO_REGIONS.marathwada;
  }
  if (/(mumbai|thane|ratnagiri|sindhudurg|raigad|palghar|alibaug|konkan|kolhapur|goa|mangaluru|mangalore|kochi)/.test(q)) {
    return AGRO_REGIONS.konkan_kolhapur;
  }
  if (/(pune|satara|sangli|solapur|ahmednagar|ahilyanagar|baramati)/.test(q)) {
    return AGRO_REGIONS.pune_western;
  }
  if (/(shimla|manali|srinagar|kullu|dehradun|almora|nainital|himachal|kashmir|uttarakhand)/.test(q)) {
    return AGRO_REGIONS.himalayan;
  }
  if (/(coorg|kodagu|chikmagalur|mysuru|mysore|bengaluru|bangalore|ooty|kerala|wayanad|coimbatore)/.test(q)) {
    return AGRO_REGIONS.south_india_hills;
  }
  if (/(kolkata|guwahati|patna|bhubaneswar|assam|bengal|odisha|bihar|tripura|meghalaya)/.test(q)) {
    return AGRO_REGIONS.east_india;
  }
  if (/(jaipur|jodhpur|bikaner|udaipur|ahmedabad|rajkot|bhuj|kutch|rajasthan|gujarat)/.test(q)) {
    return AGRO_REGIONS.west_arid;
  }

  // Coordinate-based fallback for any village/town or GPS coordinates
  if (latitude >= 29.8) return AGRO_REGIONS.himalayan;
  if (longitude >= 84.5 && latitude >= 20 && latitude <= 28.5) return AGRO_REGIONS.east_india;
  if (latitude <= 15.5) return AGRO_REGIONS.south_india_hills;
  if (longitude <= 74.0 && latitude >= 15.5 && latitude <= 20.6) return AGRO_REGIONS.konkan_kolhapur;
  if (latitude >= 24 && latitude <= 29.8 && longitude <= 74.8) return AGRO_REGIONS.west_arid;
  if (latitude >= 23 && latitude < 29.8 && longitude > 74.8 && longitude < 84.5) {
    return AGRO_REGIONS.north_plains;
  }
  if (latitude >= 19.5 && latitude <= 22.0 && longitude >= 77.2 && longitude <= 81.0) {
    return AGRO_REGIONS.vidarbha;
  }
  if (latitude >= 17.5 && latitude <= 20.5 && longitude >= 75.0 && longitude < 77.5) {
    return AGRO_REGIONS.marathwada;
  }
  if (latitude >= 19.5 && latitude <= 21.5 && longitude >= 73.5 && longitude <= 75.8) {
    return AGRO_REGIONS.nashik_deccan;
  }
  return AGRO_REGIONS.pune_western;
}

export const QUICK_CITY_META: Record<
  string,
  { lat: number; lon: number; temp: number; humidity: number }
> = {
  Nashik: { lat: 19.9975, lon: 73.7898, temp: 27, humidity: 58 },
  Pune: { lat: 18.5204, lon: 73.8567, temp: 26, humidity: 60 },
  Nagpur: { lat: 21.1458, lon: 79.0882, temp: 31, humidity: 50 },
  Latur: { lat: 18.4088, lon: 76.5604, temp: 30, humidity: 48 },
  Kolhapur: { lat: 16.705, lon: 74.2433, temp: 27, humidity: 72 },
  Solapur: { lat: 17.6599, lon: 75.9064, temp: 31, humidity: 46 },
  Jalgaon: { lat: 21.0077, lon: 75.5626, temp: 32, humidity: 49 },
  Amravati: { lat: 20.9374, lon: 77.7796, temp: 31, humidity: 52 },
};

export interface RankedCropItem extends CropPredictionItem {
  modelPercentage: number;
  soilFit: "ideal" | "moderate" | "amend";
  regionFit: "ideal" | "moderate" | "unsuited";
  combinedScore: number;
}

export function rankCropsWithSoil(
  model: CropModelData,
  input: CropInput,
  soilType: SoilTypeId,
  region: AgroRegion | null = null
): {
  topCrop: string;
  top3: RankedCropItem[];
} {
  const base = predictCrop(model, input);
  const soil = getSoilTypeOption(soilType);

  const vec = [
    input.N,
    input.P,
    input.K,
    input.temperature,
    input.humidity,
    input.ph,
    input.rainfall,
  ];
  const totals = new Array<number>(model.classes.length).fill(0);
  const traverse = (node: unknown): number[] => {
    let curr = node as {
      leaf?: boolean;
      counts?: number[];
      f?: number;
      t?: number;
      l?: unknown;
      r?: unknown;
    };
    let guard = 0;
    while (!curr.leaf && guard < 128) {
      curr = (vec[curr.f ?? 0] <= (curr.t ?? 0) ? curr.l : curr.r) as typeof curr;
      guard += 1;
    }
    if (curr.leaf && curr.counts) {
      const sum = curr.counts.reduce((a, b) => a + b, 0);
      return sum > 0 ? curr.counts.map((c) => c / sum) : curr.counts.map(() => 0);
    }
    return [];
  };

  for (const tree of model.trees) {
    const probs = traverse(tree);
    for (let i = 0; i < model.classes.length; i++) {
      totals[i] += probs[i] || 0;
    }
  }

  const treeCount = model.trees.length || 1;
  const scored: RankedCropItem[] = model.classes.map((crop, idx) => {
    const key = crop.toLowerCase();
    const rawProb = totals[idx] / treeCount;
    const modelPct = Math.round(rawProb * 10000) / 100;
    const profile = MODEL_CROP_PROFILES[key];

    const isIdealSoil =
      soil.suitedCrops.includes(key) ||
      Boolean(profile?.preferredSoils.includes(soilType));
    const soilBoost = isIdealSoil ? 0.14 : 0;
    const soilFit: RankedCropItem["soilFit"] = isIdealSoil
      ? "ideal"
      : rawProb >= 0.08
      ? "moderate"
      : "amend";

    let regionBoost = 0;
    let regionFit: RankedCropItem["regionFit"] = "moderate";
    if (region) {
      const regIdx = region.regionalCrops.indexOf(key);
      if (regIdx !== -1) {
        // Earlier crops in the region list are flagship local crops
        regionBoost = 0.22 - Math.min(0.1, regIdx * 0.015);
        regionFit = "ideal";
      } else if (region.avoidCrops.includes(key)) {
        regionBoost = -0.25;
        regionFit = "unsuited";
      }
    }

    const baseLift = Math.max(0.2, rawProb + 0.15);
    const combined = Math.max(
      0.01,
      rawProb + soilBoost * baseLift + regionBoost * (regionFit === "unsuited" ? 1 : 0.85)
    );

    return {
      crop,
      probability: rawProb,
      percentage: modelPct,
      modelPercentage: modelPct,
      soilFit,
      regionFit,
      combinedScore: combined,
    };
  });

  scored.sort((a, b) => b.combinedScore - a.combinedScore);
  const top3Raw = scored.slice(0, 3);
  const scoreSum = top3Raw.reduce((acc, item) => acc + item.combinedScore, 0) || 1;

  const top3 = top3Raw.map((item) => ({
    ...item,
    percentage: Math.round((item.combinedScore / scoreSum) * 10000) / 100,
  }));

  return {
    topCrop: top3[0]?.crop ?? base.topCrop,
    top3,
  };
}

export interface FertilizerPlanResult {
  cropKey: string;
  areaAcres: number;
  unit: AreaUnit;
  displayArea: number;
  // Required pure nutrient targets (total for entered area)
  reqN: number;
  reqP: number;
  reqK: number;
  // Recommended commercial product quantities (total for entered area)
  dapKg: number;
  ureaKg: number;
  mopKg: number;
  fymTonnes: number;
  // 50 kg bags equivalent
  dapBags: number;
  ureaBags: number;
  mopBags: number;
  // Nutrient status badge based on soil input vs 50 baseline
  soilNote: "low" | "balanced" | "rich";
}

/**
 * Computes practical commercial fertilizer quantities (Urea, DAP, MOP, FYM)
 * for a given crop, soil reading, farm area, and unit (acre or hectare).
 */
export function calculateFertilizerPlan(
  cropKey: string,
  soilInput: { N: number; P: number; K: number },
  areaValue: number,
  unit: AreaUnit
): FertilizerPlanResult {
  const key = cropKey.trim().toLowerCase();
  const profile = MODEL_CROP_PROFILES[key] ?? {
    targetN: 40,
    targetP: 20,
    targetK: 20,
    fymTonnes: 4,
  };

  const safeArea = Math.max(0.1, Number.isFinite(areaValue) ? areaValue : 1);
  // 1 hectare ≈ 2.471 acres
  const areaAcres = unit === "hectare" ? safeArea * 2.471 : safeArea;

  // Adjust ICAR nutrient dose gently (±25%) based on soil test reading vs 50 baseline
  const adjustFactor = (soilVal: number) => {
    const delta = (50 - Math.max(0, Math.min(120, soilVal))) / 200; // -0.35 to +0.25
    return Math.max(0.7, Math.min(1.25, 1 + delta));
  };

  const reqN = Math.round(profile.targetN * adjustFactor(soilInput.N) * areaAcres * 10) / 10;
  const reqP = Math.round(profile.targetP * adjustFactor(soilInput.P) * areaAcres * 10) / 10;
  const reqK = Math.round(profile.targetK * adjustFactor(soilInput.K) * areaAcres * 10) / 10;

  // 1) Meet P using DAP (46% P2O5, 18% N)
  const dapKg = Math.round((reqP / 0.46) * 10) / 10;
  const nFromDap = dapKg * 0.18;

  // 2) Meet remaining N using Urea (46% N)
  const remainingN = Math.max(0, reqN - nFromDap);
  const ureaKg = Math.round((remainingN / 0.46) * 10) / 10;

  // 3) Meet K using MOP (60% K2O)
  const mopKg = Math.round((reqK / 0.6) * 10) / 10;

  // 4) Organic FYM / Compost
  const fymTonnes = Math.round(profile.fymTonnes * areaAcres * 10) / 10;

  const avgSoil = (soilInput.N + soilInput.P + soilInput.K) / 3;
  const soilNote: FertilizerPlanResult["soilNote"] =
    avgSoil < 35 ? "low" : avgSoil > 75 ? "rich" : "balanced";

  return {
    cropKey: key,
    areaAcres,
    unit,
    displayArea: safeArea,
    reqN,
    reqP,
    reqK,
    dapKg,
    ureaKg,
    mopKg,
    fymTonnes,
    dapBags: Math.round((dapKg / 50) * 10) / 10,
    ureaBags: Math.round((ureaKg / 50) * 10) / 10,
    mopBags: Math.round((mopKg / 50) * 10) / 10,
    soilNote,
  };
}

export const QUICK_REC_CITIES = [
  "Nashik",
  "Pune",
  "Nagpur",
  "Latur",
  "Kolhapur",
  "Solapur",
  "Jalgaon",
  "Amravati",
];
