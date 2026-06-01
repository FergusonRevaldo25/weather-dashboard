# Weather & Region Monitor Dashboard

A live, auto-refreshing weather dashboard that tracks multiple regions. No API keys needed – uses free Open-Meteo and OpenStreetMap services.

## Features

- 🌍 Predefined regions (New York, London, Tokyo, Sydney, Paris, Moscow, Mumbai, São Paulo)
- 🔍 Search any city worldwide (geocoding via Nominatim)
- 🌡️ Current weather (temperature, wind, weather icon)
- 📅 3-day forecast (max/min temp, weather icons)
- 💨 Humidity & wind speed (approximated)
- 🔄 Auto-refresh every 5 minutes + manual refresh button
- 📱 Fully responsive design

## How to Run

1. Download all files preserving the folder structure.
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).
3. No build steps, no server required.

## Technologies

- HTML5 / CSS3 / JavaScript (ES6)
- Open-Meteo API (weather data)
- OpenStreetMap Nominatim (city search)
- Flexbox / CSS Grid

## Notes

- The dashboard uses your browser's timezone and auto-detects coordinates.
- Rate limits: Nominatim requests are limited; avoid excessive searches.
- For production, consider caching or reducing refresh frequency.

Enjoy monitoring weather across the globe! 🌎
