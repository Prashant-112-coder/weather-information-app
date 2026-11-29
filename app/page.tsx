"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

type Place = { name: string; country?: string; admin1?: string; latitude: number; longitude: number; timezone?: string };
type Current = { temperature_2m: number; apparent_temperature: number; relative_humidity_2m: number; wind_speed_10m: number; weather_code: number; is_day: number };
type Daily = { time: string[]; weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[]; precipitation_probability_max: number[] };
type Weather = { current: Current; daily: Daily; timezone: string };

const quickCities = ["Bengaluru", "Mumbai", "Delhi", "Chennai"];
const weatherInfo = (code: number) => {
  if (code === 0) return ["Clear sky", "☀️"];
  if ([1, 2].includes(code)) return ["Mainly clear", "🌤️"];
  if (code === 3) return ["Overcast", "☁️"];
  if ([45, 48].includes(code)) return ["Foggy", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Drizzle", "🌦️"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["Rain", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Snow", "❄️"];
  if ([95, 96, 99].includes(code)) return ["Thunderstorm", "⛈️"];
  return ["Changing conditions", "🌡️"];
};
const dayName = (date: string, index: number) => index === 0 ? "Today" : new Date(date + "T12:00:00").toLocaleDateString("en", { weekday: "short" });

export default function Home() {
  const [query, setQuery] = useState("Bengaluru");
  const [place, setPlace] = useState<Place | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadWeather = useCallback(async (city: string) => {
    if (!city.trim()) { setError("Please enter a city name."); return; }
    setLoading(true); setError("");
    try {
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city.trim())}&count=1&language=en&format=json`);
      if (!geoRes.ok) throw new Error("Location service is unavailable. Please try again.");
      const geo = await geoRes.json();
      const found: Place | undefined = geo.results?.[0];
      if (!found) throw new Error("City not found. Check the spelling and try again.");
      const params = new URLSearchParams({
        latitude: String(found.latitude), longitude: String(found.longitude),
        current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
        daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
        timezone: "auto", forecast_days: "5"
      });
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if (!weatherRes.ok) throw new Error("Weather service is unavailable. Please try again.");
      const data: Weather = await weatherRes.json();
      setPlace(found); setWeather(data); setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      setQuery(found.name);
    } catch (e) { setError(e instanceof Error ? e.message : "Something went wrong. Please try again."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { void loadWeather("Bengaluru"); }, [loadWeather]);

  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void loadWeather(query); };
  const useMyLocation = () => {
    if (!navigator.geolocation) { setError("Your browser does not support location access."); return; }
    setLoading(true); setError("");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      try {
        const params = new URLSearchParams({
          latitude: String(coords.latitude), longitude: String(coords.longitude),
          current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
          daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
          timezone: "auto", forecast_days: "5"
        });
        const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
        if (!res.ok) throw new Error("Could not retrieve weather for your location.");
        const data: Weather = await res.json();
        setPlace({ name: "Your location", latitude: coords.latitude, longitude: coords.longitude });
        setWeather(data);
        setQuery("Your location");
        setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
      } catch (e) { setError(e instanceof Error ? e.message : "Could not detect your location."); }
      finally { setLoading(false); }
    }, () => { setError("Location permission was denied. You can search for a city instead."); setLoading(false); });
  };

  const current = weather?.current;
  const [condition, emoji] = current ? weatherInfo(current.weather_code) : ["Loading weather", "🌤️"];

  return (
    <main className="app-shell">
      <div className="topbar"><a className="brand" href="#"><span className="brand-icon">☀</span> sky<span>cast</span></a><span className="top-note">WEATHER, MADE SIMPLE</span></div>
      <section className="hero">
        <div className="eyebrow"><span className="live-dot" /> LIVE WEATHER</div>
        <h1>Weather, wherever<br /><span>life takes you.</span></h1>
        <p className="intro">A little sunshine, a little rain — stay one step ahead with your local forecast.</p>
        <form className="searchbar" onSubmit={submit}>
          <span className="search-icon">⌕</span>
          <input aria-label="Search city" value={query} onChange={e => setQuery(e.target.value)} placeholder="Search a city..." />
          <button type="submit" disabled={loading}>{loading ? "Loading…" : "Search"} <span>→</span></button>
        </form>
        <button className="location-button" onClick={useMyLocation} type="button">◎ Use my current location</button>
        <div className="quick-cities"><span>QUICK SEARCH</span>{quickCities.map(city => <button key={city} onClick={() => { setQuery(city); void loadWeather(city); }}>{city}</button>)}</div>
      </section>

      {error && <div className="error-banner" role="alert">⚠ {error}</div>}
      <section className="weather-section" aria-live="polite">
        {loading && !weather ? <div className="loading-card"> <span className="loader" /> Getting your forecast…</div> : weather && place ? <>
          <div className="section-heading"><div><span className="section-kicker">RIGHT NOW</span><h2>Your weather</h2></div><span className="updated">Updated {lastUpdated}</span></div>
          <article className="current-card">
            <div className="current-main"><div className="place-line">📍 {place.name}{place.admin1 ? `, ${place.admin1}` : ""}{place.country ? `, ${place.country}` : ""}</div><div className="temperature">{Math.round(current!.temperature_2m)}<span>°C</span></div><div className="condition">{emoji} {condition}</div><div className="feels">Feels like {Math.round(current!.apparent_temperature)}°</div></div>
            <div className="weather-art" aria-hidden="true">{emoji}</div>
            <div className="metrics">
              <div className="metric"><span>💧</span><div><small>HUMIDITY</small><strong>{current!.relative_humidity_2m}%</strong></div></div>
              <div className="metric"><span>💨</span><div><small>WIND SPEED</small><strong>{Math.round(current!.wind_speed_10m)} <i>km/h</i></strong></div></div>
              <div className="metric"><span>🌡️</span><div><small>FEELS LIKE</small><strong>{Math.round(current!.apparent_temperature)}°C</strong></div></div>
            </div>
          </article>
          <div className="forecast-heading"><div><span className="section-kicker">PLAN AHEAD</span><h2>5-day forecast</h2></div><span className="forecast-unit">TEMPERATURE · °C</span></div>
          <div className="forecast-grid">{weather.daily.time.map((date, i) => { const [label, icon] = weatherInfo(weather.daily.weather_code[i]); return <article className={i === 0 ? "forecast-day today" : "forecast-day"} key={date}><span className="forecast-name">{dayName(date, i)}</span><span className="forecast-icon">{icon}</span><span className="forecast-condition">{label}</span><strong>{Math.round(weather.daily.temperature_2m_max[i])}° <span>{Math.round(weather.daily.temperature_2m_min[i])}°</span></strong><small>☂ {weather.daily.precipitation_probability_max[i] ?? 0}% rain</small></article>; })}</div>
        </> : null}
      </section>
      <footer><span>☀ skycast</span><span>Weather data by Open-Meteo · Built with Next.js</span></footer>
    </main>
  );
}
