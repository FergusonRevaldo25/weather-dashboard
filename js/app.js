// ==================== CONFIGURATION ====================
const REFRESH_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
let currentLat = 40.7128;
let currentLon = -74.006;
let currentCity = "New York";
let updateTimer = null;

// DOM elements
const regionDropdown = document.getElementById("regionDropdown");
const loadRegionBtn = document.getElementById("loadRegionBtn");
const citySearchInput = document.getElementById("citySearch");
const searchCityBtn = document.getElementById("searchCityBtn");
const manualRefreshBtn = document.getElementById("manualRefreshBtn");
const lastUpdateSpan = document.getElementById("lastUpdate");
const loadingDiv = document.getElementById("loadingMsg");
const errorDiv = document.getElementById("errorMsg");
const currentWeatherDiv = document.getElementById("currentWeatherContent");
const forecastContainer = document.getElementById("forecastContainer");
const extraContentDiv = document.getElementById("extraContent");

// Helper: show/hide loading & error
function showLoading(show) {
  loadingDiv.style.display = show ? "block" : "none";
}
function showError(msg) {
  if (msg) {
    errorDiv.textContent = msg;
    errorDiv.style.display = "block";
  } else {
    errorDiv.style.display = "none";
  }
}
function updateLastUpdateTime() {
  const now = new Date();
  lastUpdateSpan.textContent = `Last update: ${now.toLocaleTimeString()}`;
}

// Weather icon mapping based on WMO codes (Open-Meteo)
function getWeatherIcon(wmoCode) {
  const code = Number(wmoCode);
  if (code === 0) return "☀️";
  if (code === 1 || code === 2) return "⛅";
  if (code === 3) return "☁️";
  if (code >= 45 && code <= 48) return "🌫️";
  if (code >= 51 && code <= 55) return "🌦️";
  if (code >= 61 && code <= 65) return "🌧️";
  if (code >= 71 && code <= 75) return "❄️";
  if (code === 77) return "🌨️";
  if (code >= 80 && code <= 82) return "🌦️";
  if (code >= 95 && code <= 99) return "⛈️";
  return "🌈";
}

// Fetch weather data from Open-Meteo
async function fetchWeather(lat, lon, cityName) {
  showLoading(true);
  showError("");
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=temperature_2m,relative_humidity_2m,windspeed_10m&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    // Update dashboard
    updateCurrentWeather(data, cityName);
    updateForecast(data);
    updateExtraInfo(data);
    updateLastUpdateTime();
    showLoading(false);
  } catch (err) {
    showLoading(false);
    showError(
      `Failed to load weather for ${cityName}: ${err.message}. Check network or try again.`,
    );
    console.error(err);
  }
}

// Current weather section
function updateCurrentWeather(data, cityName) {
  const current = data.current_weather;
  const temperature = current.temperature;
  const windspeed = current.windspeed;
  const weatherCode = current.weathercode;
  const icon = getWeatherIcon(weatherCode);

  let description = "";
  if (weatherCode === 0) description = "Clear sky";
  else if (weatherCode === 1 || weatherCode === 2)
    description = "Partly cloudy";
  else if (weatherCode === 3) description = "Overcast";
  else if (weatherCode >= 45 && weatherCode <= 48) description = "Fog";
  else if (weatherCode >= 51 && weatherCode <= 55) description = "Drizzle";
  else if (weatherCode >= 61 && weatherCode <= 65) description = "Rain";
  else if (weatherCode >= 71 && weatherCode <= 75) description = "Snow";
  else if (weatherCode === 77) description = "Snow grains";
  else if (weatherCode >= 80 && weatherCode <= 82) description = "Rain showers";
  else if (weatherCode >= 95 && weatherCode <= 99) description = "Thunderstorm";
  else description = "Variable";

  currentWeatherDiv.innerHTML = `
        <div class="weather-main">
            <div>
                <div class="temp-big">${Math.round(temperature)}<span style="font-size:1.8rem;">°C</span></div>
                <div class="weather-desc">${description}</div>
                <div style="margin-top: 8px;">🌬️ Wind: ${windspeed} km/h</div>
            </div>
            <div class="weather-icon">${icon}</div>
        </div>
        <div style="margin-top: 12px; font-weight: 500;">📍 ${cityName}</div>
        <div style="font-size: 0.85rem; color: #2c3e66;">Coordinates: ${currentLat.toFixed(2)}, ${currentLon.toFixed(2)}</div>
    `;
}

// 3-day forecast
function updateForecast(data) {
  const daily = data.daily;
  if (!daily || !daily.time) {
    forecastContainer.innerHTML =
      '<div class="placeholder">Forecast data unavailable</div>';
    return;
  }

  const days = daily.time.slice(0, 3); // next 3 days
  const maxTemps = daily.temperature_2m_max.slice(0, 3);
  const minTemps = daily.temperature_2m_min.slice(0, 3);
  const weatherCodes = daily.weathercode.slice(0, 3);

  const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  let html = "";
  for (let i = 0; i < days.length; i++) {
    const date = new Date(days[i]);
    const weekday = weekdayNames[date.getDay()];
    const icon = getWeatherIcon(weatherCodes[i]);
    html += `
            <div class="forecast-day">
                <div class="day">${weekday}</div>
                <div style="font-size: 2rem;">${icon}</div>
                <div class="forecast-temp">${Math.round(maxTemps[i])}° / ${Math.round(minTemps[i])}°</div>
                <div style="font-size:0.75rem;">${date.toLocaleDateString(undefined, { month: "short", day: "numeric" })}</div>
            </div>
        `;
  }
  forecastContainer.innerHTML = html;
}

// Extra info: humidity, pressure (if available)
function updateExtraInfo(data) {
  // Open-Meteo hourly gives humidity – we'll take first hour's humidity as current estimate
  let humidity = "N/A";
  let pressure = "N/A";
  if (
    data.hourly &&
    data.hourly.relative_humidity_2m &&
    data.hourly.relative_humidity_2m.length > 0
  ) {
    humidity = data.hourly.relative_humidity_2m[0] + "%";
  }
  // No pressure in free tier by default, but we can show something else
  const wind = data.current_weather?.windspeed
    ? `${data.current_weather.windspeed} km/h`
    : "N/A";
  const temp = data.current_weather?.temperature
    ? `${Math.round(data.current_weather.temperature)}°C`
    : "N/A";

  extraContentDiv.innerHTML = `
        <div class="extra-detail-row"><span>💧 Humidity (approx.)</span><span>${humidity}</span></div>
        <div class="extra-detail-row"><span>🌬️ Wind speed</span><span>${wind}</span></div>
        <div class="extra-detail-row"><span>🌡️ Current temp</span><span>${temp}</span></div>
        <div class="extra-detail-row"><span>🗺️ Timezone</span><span>${data.timezone || "Auto"}</span></div>
        <div class="extra-detail-row"><span>🔄 Auto-refresh</span><span>Every 5 minutes</span></div>
    `;
}

// Geocoding using OpenStreetMap Nominatim (free, no key)
async function searchCityByName(cityName) {
  showLoading(true);
  showError("");
  try {
    const encoded = encodeURIComponent(cityName);
    const url = `https://nominatim.openstreetmap.org/search?q=${encoded}&format=json&limit=1`;
    const response = await fetch(url, {
      headers: { "User-Agent": "WeatherDashboard/1.0" },
    });
    if (!response.ok) throw new Error("Geocoding failed");
    const data = await response.json();
    if (!data || data.length === 0)
      throw new Error(`City "${cityName}" not found`);
    const { lat, lon, display_name } = data[0];
    currentLat = parseFloat(lat);
    currentLon = parseFloat(lon);
    currentCity = display_name.split(",")[0]; // shorter name
    // Update dropdown's selected value to show preset (optional)
    await fetchWeather(currentLat, currentLon, currentCity);
    // Optionally update a hidden state
  } catch (err) {
    showLoading(false);
    showError(`Search error: ${err.message}. Try a different city name.`);
    console.error(err);
  }
}

// Load from dropdown preset
function loadPresetRegion() {
  const selectedVal = regionDropdown.value;
  const [lat, lon, city] = selectedVal.split(",");
  if (lat && lon && city) {
    currentLat = parseFloat(lat);
    currentLon = parseFloat(lon);
    currentCity = city;
    fetchWeather(currentLat, currentLon, currentCity);
  }
}

// manual refresh
function manualRefresh() {
  if (currentLat && currentLon) {
    fetchWeather(currentLat, currentLon, currentCity);
  } else {
    loadPresetRegion();
  }
}

// Set auto-refresh timer
function startAutoRefresh() {
  if (updateTimer) clearInterval(updateTimer);
  updateTimer = setInterval(() => {
    if (currentLat && currentLon) {
      fetchWeather(currentLat, currentLon, currentCity);
    }
  }, REFRESH_INTERVAL_MS);
}

// Event listeners
loadRegionBtn.addEventListener("click", loadPresetRegion);
manualRefreshBtn.addEventListener("click", manualRefresh);
searchCityBtn.addEventListener("click", () => {
  const city = citySearchInput.value.trim();
  if (city) searchCityByName(city);
  else showError("Please enter a city name");
});
citySearchInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") searchCityBtn.click();
});

// Initial load (default New York)
loadPresetRegion();
startAutoRefresh();
