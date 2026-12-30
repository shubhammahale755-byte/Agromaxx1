export type AssistantAnswerKey =
  | "greeting"
  | "crop"
  | "fertilizer"
  | "mandi"
  | "weather"
  | "soil"
  | "library"
  | "cart"
  | "default";

const KEYWORD_RULES: Array<{ key: AssistantAnswerKey; patterns: string[] }> = [
  {
    key: "greeting",
    patterns: [
      "hello",
      "hi ",
      "hey",
      "namaste",
      "namaskar",
      "नमस्ते",
      "नमस्कार",
      "हॅलो",
      "हेलो",
    ],
  },
  {
    key: "crop",
    patterns: [
      "crop",
      "recommend",
      "grow",
      "plant",
      "seed",
      "kharif",
      "rabi",
      "zaid",
      "rice",
      "wheat",
      "maize",
      "cotton",
      "soybean",
      "फसल",
      "बुवाई",
      "पीक",
      "लागवड",
      "खरीप",
      "रब्बी",
      "खरीफ",
      "रबी",
      "धान",
      "गेहूं",
      "गहू",
    ],
  },
  {
    key: "fertilizer",
    patterns: [
      "fertilizer",
      "fertiliser",
      "npk",
      "nitrogen",
      "phosphorus",
      "potassium",
      "urea",
      "dap",
      "compost",
      "manure",
      "organic",
      "खाद",
      "उर्वरक",
      "यूरिया",
      "खत",
      "सेंद्रिय",
      "जैविक",
      "नायट्रोजन",
      "नाइट्रोजन",
    ],
  },
  {
    key: "mandi",
    patterns: [
      "mandi",
      "price",
      "rate",
      "market",
      "sell",
      "compare",
      "quintal",
      "भाव",
      "मंडी",
      "बाजार",
      "दाम",
      "दर",
      "किंमत",
      "विक्री",
      "बाजारभाव",
    ],
  },
  {
    key: "weather",
    patterns: [
      "weather",
      "rain",
      "rainfall",
      "temperature",
      "humidity",
      "forecast",
      "monsoon",
      "wind",
      "uv",
      "मौसम",
      "बारिश",
      "वर्षा",
      "तापमान",
      "हवामान",
      "पाऊस",
      "आर्द्रता",
    ],
  },
  {
    key: "soil",
    patterns: [
      "soil",
      "ph",
      "testing",
      "alkaline",
      "acidic",
      "loam",
      "clay",
      "sandy",
      "मिट्टी",
      "मृदा",
      "माती",
      "पीएच",
      "परीक्षण",
    ],
  },
  {
    key: "library",
    patterns: [
      "library",
      "list",
      "catalog",
      "varieties",
      "information",
      "guide",
      "पुस्तकालय",
      "यादी",
      "सूची",
      "माहिती",
      "जानकारी",
    ],
  },
  {
    key: "cart",
    patterns: [
      "cart",
      "buy",
      "transaction",
      "record",
      "order",
      "bill",
      "कार्ट",
      "लेनदेन",
      "व्यवहार",
      "खरेदी",
      "खरीद",
    ],
  },
];

export function getAssistantAnswerKey(question: string): AssistantAnswerKey {
  const normalized = ` ${question.trim().toLowerCase()} `;
  if (normalized.trim() === "hi") return "greeting";

  for (const rule of KEYWORD_RULES) {
    for (const pattern of rule.patterns) {
      if (normalized.includes(pattern)) {
        return rule.key;
      }
    }
  }
  return "default";
}
