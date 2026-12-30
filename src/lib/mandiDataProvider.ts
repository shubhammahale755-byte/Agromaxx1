import { CROP_LIBRARY } from "../data/cropLibrary";
import type { MarketPriceRecord } from "../data/storage";

export interface MandiQuote {
  id: string;
  crop: string;
  market: string;
  state: string;
  price: number;
  date: string;
  dataType: string;
}

export interface MandiDataProvider {
  loadSampleQuotes: () => MandiQuote[];
  normalizeSavedRecords: (records: MarketPriceRecord[]) => MandiQuote[];
}

// Hand-tuned reference base prices (₹/quintal, simulated demo values)
const BASE_PRICE_OVERRIDES: Record<string, number> = {
  Wheat: 2480,
  Rice: 3220,
  Maize: 2140,
  Jowar: 3180,
  Bajra: 2490,
  Ragi: 3650,
  Chickpea: 5450,
  "Pigeon Pea": 9200,
  "Green Gram": 7850,
  "Black Gram": 8100,
  Lentil: 6150,
  Soybean: 4680,
  Groundnut: 6420,
  Mustard: 5540,
  Sunflower: 6050,
  Cotton: 6950,
  Sugarcane: 3150,
  Onion: 1920,
  Potato: 1680,
  Tomato: 2150,
  Chilli: 14200,
  Turmeric: 12800,
  Garlic: 9800,
  Ginger: 8400,
  Coriander: 7200,
  Cumin: 24500,
  Banana: 1850,
  Mango: 6200,
  Pomegranate: 8900,
  Grapes: 5400,
};

// Category-level defaults (₹/quintal) for the remaining crops in CROP_LIBRARY
const CATEGORY_BASE_PRICES: Record<string, number> = {
  Cereal: 2650,
  Millet: 3450,
  Pulse: 6900,
  Oilseed: 5800,
  Plantation: 11200,
  "Cash Crop": 5200,
  Fibre: 5400,
  Spice: 12600,
  Vegetable: 2350,
  Fruit: 4950,
  Medicinal: 8600,
  Aromatic: 7400,
  Flower: 4200,
};

const SAMPLE_MARKETS: Array<{ market: string; state: string; factor: number }> = [
  { market: "Nashik", state: "Maharashtra", factor: 1.01 },
  { market: "Pune", state: "Maharashtra", factor: 1.04 },
  { market: "Mumbai", state: "Maharashtra", factor: 1.11 },
  { market: "Nagpur", state: "Maharashtra", factor: 0.98 },
  { market: "Latur", state: "Maharashtra", factor: 0.96 },
  { market: "Kolhapur", state: "Maharashtra", factor: 1.02 },
  { market: "Solapur", state: "Maharashtra", factor: 0.97 },
  { market: "Sangli", state: "Maharashtra", factor: 1.03 },
  { market: "Jalgaon", state: "Maharashtra", factor: 0.95 },
  { market: "Aurangabad", state: "Maharashtra", factor: 0.99 },
  { market: "Amravati", state: "Maharashtra", factor: 0.94 },
  { market: "Satara", state: "Maharashtra", factor: 1.0 },
  { market: "Ahmednagar", state: "Maharashtra", factor: 0.98 },
  { market: "Akola", state: "Maharashtra", factor: 0.95 },
  { market: "Nanded", state: "Maharashtra", factor: 0.93 },
];

function seededNoise(a: number, b: number): number {
  const x = Math.sin((a + 1) * 12.9898 + (b + 1) * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function getIsoDaysAgo(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function getDemoBasePrice(crop: string, category: string, idx: number): number {
  const explicit = BASE_PRICE_OVERRIDES[crop];
  if (explicit !== undefined) return explicit;
  const catBase = CATEGORY_BASE_PRICES[category] ?? 3500;
  const spread = 0.72 + seededNoise(idx, 99) * 0.75;
  return Math.round((catBase * spread) / 50) * 50;
}

export const DEMO_MANDI_PROVIDER: MandiDataProvider = {
  loadSampleQuotes(): MandiQuote[] {
    const quotes: MandiQuote[] = [];
    for (let c = 0; c < CROP_LIBRARY.length; c++) {
      const { crop, category } = CROP_LIBRARY[c];
      const basePrice = getDemoBasePrice(crop, category, c);
      // Deterministically sample 8–12 markets per crop for fast, varied analytics
      for (let m = 0; m < SAMPLE_MARKETS.length; m++) {
        if ((c + m) % 2 === 1 && m > 7) continue;
        const { market, state, factor } = SAMPLE_MARKETS[m];
        const variance = 0.91 + seededNoise(c, m) * 0.18;
        const raw = basePrice * factor * variance;
        const rounded = Math.round(raw / 10) * 10;
        quotes.push({
          id: `demo-${c}-${m}`,
          crop,
          market,
          state,
          price: rounded,
          date: getIsoDaysAgo((c + m) % 7),
          dataType: "Simulated Demo",
        });
      }
    }
    return quotes;
  },

  normalizeSavedRecords(records: MarketPriceRecord[]): MandiQuote[] {
    return records.map((r) => ({
      id: `saved-${r.id}`,
      crop: r.crop,
      market: r.market,
      state: r.state || "Maharashtra",
      price: r.price,
      date: r.date,
      dataType: r.source || "User Entered",
    }));
  },
};
