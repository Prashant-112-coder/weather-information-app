# Skycast — Weather Information App

A responsive weather application built with **Next.js App Router, TypeScript, React and CSS** for WAF-II Experiential Learning – Unit 4.

## Features
- Search weather by city using Open-Meteo Geocoding.
- Current temperature, feels-like temperature, humidity, wind speed and condition.
- Five-day forecast with daily high/low temperatures and rain probability.
- Quick city shortcuts and browser geolocation.
- Loading, empty-input, city-not-found and network/API error states.
- Responsive layout for desktop and mobile.
- No API key or environment secrets required.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000.

## APIs
- Geocoding: https://geocoding-api.open-meteo.com/v1/search
- Forecast: https://api.open-meteo.com/v1/forecast

Weather data is provided by [Open-Meteo](https://open-meteo.com/).

## Core concepts
1. **Client Components and React state:** The page uses the `"use client"` directive and `useState` to manage search input, loading, errors and weather data. This is needed because the page responds to user interaction.
2. **REST API integration:** The app first calls the geocoding endpoint to convert a city name into latitude/longitude, then calls the forecast endpoint. This separates location lookup from weather retrieval.
3. **Asynchronous handling and validation:** `async/await`, HTTP status checks and `try/catch/finally` handle API success, invalid city names, network failures and loading feedback.

## Test evidence checklist
- [ ] Search a valid city (e.g. Bengaluru) and confirm current weather and five-day forecast.
- [ ] Search another valid city (e.g. Mumbai) and confirm the location/data updates.
- [ ] Submit an empty search and confirm the validation message.
- [ ] Search a deliberately invalid city and confirm the city-not-found message.
- [ ] Test the current-location button and allow browser location permission.
- [ ] Resize to mobile width and confirm the layout adapts.

## Deployment
Import this GitHub repository into Vercel and deploy with the default Next.js settings. No environment variables are required.
