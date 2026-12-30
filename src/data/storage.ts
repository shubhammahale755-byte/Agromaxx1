export interface StoredUserRecord {
  id: number;
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}

export interface PublicUserRecord {
  id: number;
  username: string;
  createdAt: string;
}

export interface MarketPriceRecord {
  id: number;
  crop: string;
  market: string;
  price: number;
  date: string;
  state: string;
  source: string;
}

export interface CartItem {
  id: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface TransactionRecord {
  id: number;
  username: string;
  itemName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  transactionDate: string;
  status: string;
}

export interface WeatherState {
  city: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
  uvIndex: number;
  condition: string;
  sunrise: string;
  sunset: string;
}

export interface WeatherMeta {
  source: "live" | "demo";
  resolvedLocation: string;
  fetchedAt: string;
}

export interface ForecastDay {
  dateLabel: string;
  dayName: string;
  condition: string;
  temperature: number;
  tempMin?: number;
  tempMax?: number;
  humidity: number;
  rainfall: number;
}

const KEYS = {
  users: "agromaxx_users_v1",
  marketPrices: "agromaxx_market_prices_v1",
  cart: "agromaxx_cart_v1",
  transactions: "agromaxx_transactions_v1",
  weather: "agromaxx_weather_v1",
  weatherMeta: "agromaxx_weather_meta_v1",
  forecast: "agromaxx_forecast_v1",
  language: "agromaxx_language_v1",
  rememberedUser: "agromaxx_remembered_user_v1",
};

export const DEFAULT_WEATHER: WeatherState = {
  city: "Nashik",
  temperature: 30,
  feelsLike: 32,
  humidity: 65,
  rainfall: 5,
  windSpeed: 10,
  uvIndex: 5,
  condition: "Partly Cloudy",
  sunrise: "06:15",
  sunset: "18:30",
};

const SEED_MARKET_PRICES: MarketPriceRecord[] = [
  { id: 1, crop: "Wheat", market: "Nashik", price: 2500, date: "2026-11-26", state: "Maharashtra", source: "Sample Seed" },
  { id: 2, crop: "Wheat", market: "Pune", price: 2450, date: "2026-11-26", state: "Maharashtra", source: "Sample Seed" },
  { id: 3, crop: "Onion", market: "Nashik", price: 1800, date: "2026-11-26", state: "Maharashtra", source: "Sample Seed" },
  { id: 4, crop: "Onion", market: "Pune", price: 1950, date: "2026-11-26", state: "Maharashtra", source: "Sample Seed" },
  { id: 5, crop: "Soybean", market: "Latur", price: 4650, date: "2026-11-26", state: "Maharashtra", source: "Sample Seed" },
  { id: 6, crop: "Cotton", market: "Nagpur", price: 6850, date: "2026-11-26", state: "Maharashtra", source: "Sample Seed" },
];

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted frames
  }
}

function formatNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
}

// --- Password Hashing via Web Crypto PBKDF2 (fallback to SHA-256 hex in non-secure contexts) ---
function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function randomSaltHex(): string {
  const arr = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(arr);
  } else {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
  }
  return bytesToHex(arr);
}

async function hashPassword(password: string, salt: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      enc.encode(password),
      { name: "PBKDF2" },
      false,
      ["deriveBits"]
    );
    const derived = await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt: enc.encode(salt),
        iterations: 50000,
        hash: "SHA-256",
      },
      keyMaterial,
      256
    );
    return bytesToHex(new Uint8Array(derived));
  }
  // Simple deterministic fallback if subtle crypto is unavailable
  const combined = `${salt}:${password}`;
  let h = 2166136261;
  for (let i = 0; i < combined.length; i++) {
    h ^= combined.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fb-${(h >>> 0).toString(16).padStart(8, "0")}`;
}

// --- Users ---
function getStoredUsers(): StoredUserRecord[] {
  return safeReadJson<StoredUserRecord[]>(KEYS.users, []);
}

export function getPublicUsers(): PublicUserRecord[] {
  return getStoredUsers()
    .map(({ id, username, createdAt }) => ({ id, username, createdAt }))
    .sort((a, b) => b.id - a.id);
}

export function getUserCount(): number {
  return getStoredUsers().length;
}

export async function createUser(
  rawUsername: string,
  password: string
): Promise<{ ok: boolean; messageKey: string }> {
  const username = rawUsername.trim();
  if (!username || !password) {
    return { ok: false, messageKey: "auth.errRequired" };
  }
  if (username.length < 3) {
    return { ok: false, messageKey: "auth.errUsernameShort" };
  }
  if (password.length < 6) {
    return { ok: false, messageKey: "auth.errPasswordShort" };
  }

  const users = getStoredUsers();
  if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) {
    return { ok: false, messageKey: "auth.errUsernameExists" };
  }

  const salt = randomSaltHex();
  const passwordHash = await hashPassword(password, salt);
  const nextId = users.reduce((max, u) => Math.max(max, u.id), 0) + 1;

  users.push({
    id: nextId,
    username,
    salt,
    passwordHash,
    createdAt: formatNow(),
  });
  safeWriteJson(KEYS.users, users);
  return { ok: true, messageKey: "auth.signupSuccess" };
}

export async function authenticateUser(
  rawUsername: string,
  password: string
): Promise<{ ok: boolean; username: string }> {
  const username = rawUsername.trim();
  if (!username || !password) return { ok: false, username: "" };
  const users = getStoredUsers();
  const user = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  if (!user) return { ok: false, username: "" };
  const computed = await hashPassword(password, user.salt);
  if (computed !== user.passwordHash) return { ok: false, username: "" };
  return { ok: true, username: user.username };
}

export function getRememberedUsername(): string {
  try {
    return localStorage.getItem(KEYS.rememberedUser) || "";
  } catch {
    return "";
  }
}

export function setRememberedUsername(username: string | null): void {
  try {
    if (username) {
      localStorage.setItem(KEYS.rememberedUser, username);
    } else {
      localStorage.removeItem(KEYS.rememberedUser);
    }
  } catch {
    // Ignore storage errors
  }
}

// --- Language ---
export function getSavedLanguage(): string {
  try {
    return localStorage.getItem(KEYS.language) || "en";
  } catch {
    return "en";
  }
}

export function saveLanguage(code: string): void {
  try {
    localStorage.setItem(KEYS.language, code);
  } catch {
    // Ignore storage errors
  }
}

// --- Market Prices ---
export function getMarketPrices(): MarketPriceRecord[] {
  const existing = safeReadJson<MarketPriceRecord[] | null>(KEYS.marketPrices, null);
  if (existing === null) {
    safeWriteJson(KEYS.marketPrices, SEED_MARKET_PRICES);
    return SEED_MARKET_PRICES;
  }
  return existing;
}

export function addMarketPrice(input: {
  crop: string;
  market: string;
  price: number;
  date: string;
  state: string;
}): MarketPriceRecord {
  const list = getMarketPrices();
  const nextId = list.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  const record: MarketPriceRecord = {
    id: nextId,
    crop: input.crop,
    market: input.market,
    price: input.price,
    date: input.date,
    state: input.state || "Maharashtra",
    source: "User Entered",
  };
  safeWriteJson(KEYS.marketPrices, [record, ...list]);
  return record;
}

// --- Cart & Transactions ---
export function getCart(): CartItem[] {
  return safeReadJson<CartItem[]>(KEYS.cart, []);
}

export function saveCart(items: CartItem[]): void {
  safeWriteJson(KEYS.cart, items);
}

export function clearCart(): void {
  safeWriteJson(KEYS.cart, []);
}

export function getAllTransactions(): TransactionRecord[] {
  return safeReadJson<TransactionRecord[]>(KEYS.transactions, []).sort((a, b) => b.id - a.id);
}

export function getUserTransactions(username: string): TransactionRecord[] {
  return getAllTransactions().filter((t) => t.username === username);
}

export function saveCartAsTransactions(username: string, cart: CartItem[]): void {
  const existing = getAllTransactions();
  let nextId = existing.reduce((max, t) => Math.max(max, t.id), 0);
  const nowStr = formatNow();
  const added: TransactionRecord[] = cart.map((item) => {
    nextId += 1;
    return {
      id: nextId,
      username,
      itemName: item.itemName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      totalAmount: item.quantity * item.unitPrice,
      transactionDate: nowStr,
      status: "Completed",
    };
  });
  safeWriteJson(KEYS.transactions, [...added, ...existing]);
  clearCart();
}

// --- Weather ---
export function getSavedWeather(): WeatherState {
  return safeReadJson<WeatherState>(KEYS.weather, DEFAULT_WEATHER);
}

export function saveWeather(state: WeatherState): void {
  safeWriteJson(KEYS.weather, state);
}

export function getWeatherMeta(): WeatherMeta {
  return safeReadJson<WeatherMeta>(KEYS.weatherMeta, {
    source: "demo",
    resolvedLocation: DEFAULT_WEATHER.city,
    fetchedAt: "",
  });
}

export function saveWeatherMeta(meta: WeatherMeta): void {
  safeWriteJson(KEYS.weatherMeta, meta);
}

const FORECAST_CONDITIONS = [
  "Sunny",
  "Partly Cloudy",
  "Cloudy",
  "Rainy",
  "Sunny",
  "Partly Cloudy",
  "Cloudy",
];
const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function deterministicOffset(seed: number, range: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  const frac = x - Math.floor(x);
  return (frac * 2 - 1) * range;
}

export function buildDemoForecast(base: WeatherState): ForecastDay[] {
  const today = new Date();
  const rows: ForecastDay[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const seed = base.temperature + base.humidity + i * 17;
    rows.push({
      dateLabel: `${String(d.getDate()).padStart(2, "0")} ${MONTH_NAMES[d.getMonth()]}`,
      dayName: DAY_NAMES[d.getDay()],
      condition: FORECAST_CONDITIONS[i % FORECAST_CONDITIONS.length],
      temperature: Math.round((base.temperature + deterministicOffset(seed, 2)) * 10) / 10,
      humidity: Math.max(0, Math.min(100, Math.round(base.humidity + deterministicOffset(seed + 5, 8)))),
      rainfall: Math.round(Math.max(0, base.rainfall + deterministicOffset(seed + 11, 3)) * 10) / 10,
    });
  }
  return rows;
}

export function saveForecastForWeather(weather: WeatherState, forecast: ForecastDay[]): void {
  safeWriteJson(KEYS.forecast, {
    key: `${weather.city}-${weather.temperature}-${weather.humidity}-${weather.rainfall}`,
    rows: forecast,
  });
}

export function getOrCreateForecast(weather: WeatherState, forceDemo = false): ForecastDay[] {
  if (!forceDemo) {
    const stored = safeReadJson<{ key: string; rows: ForecastDay[] } | null>(KEYS.forecast, null);
    const expectedKey = `${weather.city}-${weather.temperature}-${weather.humidity}-${weather.rainfall}`;
    if (stored && stored.key === expectedKey && Array.isArray(stored.rows) && stored.rows.length > 0) {
      return stored.rows;
    }
  }
  const rows = buildDemoForecast(weather);
  saveForecastForWeather(weather, rows);
  return rows;
}
