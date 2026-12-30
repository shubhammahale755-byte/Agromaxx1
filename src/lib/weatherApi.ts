import type { ForecastDay, WeatherState } from "../data/storage";

export class WeatherFetchError extends Error {
  code: "not_found" | "network";

  constructor(code: "not_found" | "network", message: string) {
    super(message);
    this.name = "WeatherFetchError";
    this.code = code;
  }
}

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

function mapWmoCodeToCondition(code: number): string {
  if (code === 0 || code === 1) return "Sunny";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Cloudy";
  if (code === 45 || code === 48) return "Foggy";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "Rainy";
  if (code >= 95 && code <= 99) return "Thunderstorm";
  return "Partly Cloudy";
}

function formatIsoTimeHHMM(iso: string | undefined, fallback: string): string {
  if (!iso || typeof iso !== "string") return fallback;
  const idx = iso.indexOf("T");
  if (idx === -1) return fallback;
  const timePart = iso.slice(idx + 1, idx + 6);
  return /^\d{2}:\d{2}$/.test(timePart) ? timePart : fallback;
}

function formatDateLabel(dateStr: string): { dateLabel: string; dayName: string } {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return { dateLabel: dateStr, dayName: "Monday" };
  }
  return {
    dateLabel: `${String(parsed.getDate()).padStart(2, "0")} ${MONTH_NAMES[parsed.getMonth()]}`,
    dayName: DAY_NAMES[parsed.getDay()],
  };
}

function formatFetchedNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

async function fetchOpenMeteoByCoords(
  latitude: number,
  longitude: number,
  cityName: string,
  resolvedLocation: string
): Promise<{
  weather: WeatherState;
  forecast: ForecastDay[];
  resolvedLocation: string;
  fetchedAt: string;
}> {
  let wxRes: Response;
  try {
    const params = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current:
        "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset,uv_index_max,relative_humidity_2m_mean",
      timezone: "auto",
      forecast_days: "7",
    });
    wxRes = await fetch(`https://api.open-meteo.com/v1/forecast?${params.toString()}`);
  } catch {
    throw new WeatherFetchError("network", "Could not reach Open-Meteo forecast API.");
  }

  if (!wxRes.ok) {
    throw new WeatherFetchError("network", `Weather request failed (${wxRes.status}).`);
  }

  const wxData = (await wxRes.json()) as {
    current?: {
      temperature_2m?: number;
      apparent_temperature?: number;
      relative_humidity_2m?: number;
      precipitation?: number;
      weather_code?: number;
      wind_speed_10m?: number;
    };
    daily?: {
      time?: string[];
      weather_code?: number[];
      temperature_2m_max?: number[];
      temperature_2m_min?: number[];
      precipitation_sum?: number[];
      sunrise?: string[];
      sunset?: string[];
      uv_index_max?: number[];
      relative_humidity_2m_mean?: number[];
    };
  };

  const current = wxData.current ?? {};
  const daily = wxData.daily ?? {};

  const weather: WeatherState = {
    city: cityName,
    temperature: Math.round((current.temperature_2m ?? 28) * 10) / 10,
    feelsLike:
      Math.round((current.apparent_temperature ?? current.temperature_2m ?? 29) * 10) / 10,
    humidity: Math.max(0, Math.min(100, Math.round(current.relative_humidity_2m ?? 60))),
    rainfall: Math.round(Math.max(0, current.precipitation ?? 0) * 10) / 10,
    windSpeed: Math.round((current.wind_speed_10m ?? 10) * 10) / 10,
    uvIndex: Math.round(Math.max(0, Math.min(11, daily.uv_index_max?.[0] ?? 5))),
    condition: mapWmoCodeToCondition(current.weather_code ?? 2),
    sunrise: formatIsoTimeHHMM(daily.sunrise?.[0], "06:15"),
    sunset: formatIsoTimeHHMM(daily.sunset?.[0], "18:30"),
  };

  const times = daily.time ?? [];
  const forecast: ForecastDay[] = times.map((dateStr, i) => {
    const { dateLabel, dayName } = formatDateLabel(dateStr);
    const tMax = daily.temperature_2m_max?.[i] ?? weather.temperature + 2;
    const tMin = daily.temperature_2m_min?.[i] ?? weather.temperature - 5;
    const avgTemp = Math.round(((tMax + tMin) / 2) * 10) / 10;
    return {
      dateLabel,
      dayName,
      condition: mapWmoCodeToCondition(daily.weather_code?.[i] ?? 2),
      temperature: avgTemp,
      tempMin: Math.round(tMin * 10) / 10,
      tempMax: Math.round(tMax * 10) / 10,
      humidity: Math.max(
        0,
        Math.min(100, Math.round(daily.relative_humidity_2m_mean?.[i] ?? weather.humidity))
      ),
      rainfall: Math.round(Math.max(0, daily.precipitation_sum?.[i] ?? 0) * 10) / 10,
    };
  });

  return {
    weather,
    forecast,
    resolvedLocation,
    fetchedAt: formatFetchedNow(),
  };
}

export async function fetchLiveWeatherByCoords(
  latitude: number,
  longitude: number
): Promise<{
  weather: WeatherState;
  forecast: ForecastDay[];
  resolvedLocation: string;
  fetchedAt: string;
  latitude: number;
  longitude: number;
}> {
  let cityName = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
  let resolvedLocation = `GPS (${latitude.toFixed(2)}°N, ${longitude.toFixed(2)}°E)`;

  try {
    const revRes = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${encodeURIComponent(
        String(latitude)
      )}&lon=${encodeURIComponent(String(longitude))}&zoom=10&accept-language=en`
    );
    if (revRes.ok) {
      const revData = (await revRes.json()) as {
        address?: {
          city?: string;
          town?: string;
          village?: string;
          county?: string;
          state_district?: string;
          state?: string;
          country?: string;
        };
      };
      const addr = revData.address ?? {};
      const locality =
        addr.city || addr.town || addr.village || addr.state_district || addr.county;
      if (locality) {
        cityName = locality;
        resolvedLocation = [locality, addr.state, addr.country].filter(Boolean).join(", ");
      }
    }
  } catch {
    // Keep coordinate fallback if reverse geocoding is unavailable
  }

  const res = await fetchOpenMeteoByCoords(latitude, longitude, cityName, resolvedLocation);
  return { ...res, latitude, longitude };
}

export async function fetchLiveWeatherFromOpenMeteo(cityQuery: string): Promise<{
  weather: WeatherState;
  forecast: ForecastDay[];
  resolvedLocation: string;
  fetchedAt: string;
  latitude: number;
  longitude: number;
}> {
  const q = cityQuery.trim();
  if (!q) {
    throw new WeatherFetchError("not_found", "City name is empty.");
  }

  let geoRes: Response;
  try {
    geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=en&format=json`
    );
  } catch {
    throw new WeatherFetchError("network", "Could not reach Open-Meteo geocoding API.");
  }

  if (!geoRes.ok) {
    throw new WeatherFetchError("network", `Geocoding request failed (${geoRes.status}).`);
  }

  const geoData = (await geoRes.json()) as {
    results?: Array<{
      name: string;
      latitude: number;
      longitude: number;
      admin1?: string;
      country?: string;
    }>;
  };

  const place = geoData.results?.[0];
  if (!place) {
    throw new WeatherFetchError("not_found", `Location "${q}" not found.`);
  }

  const resolvedLocation = [place.name, place.admin1, place.country]
    .filter(Boolean)
    .join(", ");

  const res = await fetchOpenMeteoByCoords(
    place.latitude,
    place.longitude,
    place.name,
    resolvedLocation
  );
  return { ...res, latitude: place.latitude, longitude: place.longitude };
}
