// API pública Open-Meteo (sin clave). Ubicación: Cancún, Q. Roo.
const URL =
  'https://api.open-meteo.com/v1/forecast?latitude=21.16&longitude=-86.85' +
  '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
  '&timezone=auto&forecast_days=7';

export type WeatherDay = {
  date: string;
  code: number;
  max: number;
  min: number;
  rain: number; // % probabilidad de lluvia
};

export async function fetchWeather(): Promise<WeatherDay[]> {
  const res = await fetch(URL);
  if (!res.ok) throw new Error(`Open-Meteo respondió ${res.status}`);
  const d = (await res.json()).daily;
  return d.time.map((date: string, i: number) => ({
    date,
    code: d.weather_code[i],
    max: Math.round(d.temperature_2m_max[i]),
    min: Math.round(d.temperature_2m_min[i]),
    rain: d.precipitation_probability_max[i] ?? 0,
  }));
}

/** Códigos WMO -> emoji y texto */
export function describeCode(code: number): { icon: string; text: string } {
  if (code === 0) return { icon: '☀️', text: 'Despejado' };
  if (code <= 2) return { icon: '🌤️', text: 'Parcialmente nublado' };
  if (code === 3) return { icon: '☁️', text: 'Nublado' };
  if (code <= 48) return { icon: '🌫️', text: 'Niebla' };
  if (code <= 57) return { icon: '🌦️', text: 'Llovizna' };
  if (code <= 67) return { icon: '🌧️', text: 'Lluvia' };
  if (code <= 77) return { icon: '❄️', text: 'Nieve' };
  if (code <= 82) return { icon: '🌧️', text: 'Chubascos' };
  if (code <= 86) return { icon: '❄️', text: 'Nevadas' };
  return { icon: '⛈️', text: 'Tormenta' };
}
