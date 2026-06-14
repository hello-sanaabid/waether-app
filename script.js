const API_KEY = '0fa10f023b9794519987d8fd9e3a8f07';
let isCelsius = true;

async function getWeather(city) {
    const units = isCelsius ? "metric" : "imperial";
    const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${units}`);
    const data = await response.json();
    if (data.cod === "404") {
        throw new Error("City not found!");
    }
    return data;
}

async function getForecast(city) {
    const units = isCelsius ? "metric" : "imperial";
    const response = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${units}`);
    const data = await response.json();
    return data;
}

function getWeatherEmoji(main, icon) {
    const isNight = icon.includes("n");
    if (main === "Clear") return isNight ? "🌙" : "☀️";
    else if (main === "Clouds") return "☁️";
    else if (main === "Rain" || main === "Drizzle") return "🌧️";
    else if (main === "Thunderstorm") return "⛈️";
    else if (main === "Snow") return "❄️";
    else return "🌡️";
}

document.getElementById("search-btn").addEventListener("click", async () => {
    const city = document.getElementById("city-input").value;

    if (!city) {
        document.getElementById("weather-display").innerHTML = `
            <p style="color: #ff6b6b;">⚠️ Please enter a city name!</p>
        `;
        return;
    }

    document.getElementById("weather-display").innerHTML = `
        <p style="color: #b347d9;">🔄 Searching...</p>
    `;

    try {
        const data = await getWeather(city);
        const forecastData = await getForecast(city);
        const forecasts = [0, 8, 16, 24, 32].map(i => forecastData.list[i]);
        const unit = isCelsius ? "°C" : "°F";

        document.getElementById("nav-summary").innerHTML = 
            `🌤️ ${data.name}: ${data.weather[0].description}, ${Math.round(data.main.temp)}${unit}`;

        const weatherDisplay = document.getElementById("weather-display");
        weatherDisplay.innerHTML = `
            <div class="summary-card">
                <p>🌤️ Today in ${data.name}: ${data.weather[0].description} with a temperature of ${Math.round(data.main.temp)}${unit}. Humidity is ${data.main.humidity}% and wind speed is ${data.wind.speed} m/s.</p>
            </div>
            <div class="weather-main-card">
                <div style="font-size: 70px;">${getWeatherEmoji(data.weather[0].main, data.weather[0].icon)}</div>
                <h2 style="font-size: 28px; color: #ffffff; margin: 10px 0;">${data.name}, ${data.sys.country}</h2>
                <p style="font-size: 48px; color: #b347d9; font-weight: bold;">${Math.round(data.main.temp)}${unit}</p>
                <p style="color: #d9c2ff; text-transform: capitalize;">${data.weather[0].description}</p>
                <div class="weather-details-grid">
                    <div class="detail-item">
                        <div class="detail-label">Feels Like</div>
                        <div class="detail-value">${Math.round(data.main.feels_like)}${unit}</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Humidity</div>
                        <div class="detail-value">${data.main.humidity}%</div>
                    </div>
                    <div class="detail-item">
                        <div class="detail-label">Wind</div>
                        <div class="detail-value">${data.wind.speed} m/s</div>
                    </div>
                </div>
            </div>
            <div class="forecast">
                ${forecasts.map((day, index) => `
                    <div class="forecast-item" onclick="showDayDetail(${index})" style="cursor: pointer;">
                        <p>${new Date(day.dt * 1000).toLocaleDateString('en-US', {weekday: 'short'})}</p>
                        <p>${getWeatherEmoji(day.weather[0].main, day.weather[0].icon)}</p>
                        <p>${Math.round(day.main.temp)}${unit}</p>
                    </div>
                `).join('')}
            </div>
            <div id="day-detail" class="day-detail" style="display:none;"></div>
        `;

        window.forecastsData = forecasts;
        window.currentUnit = unit;

    } catch (error) {
        document.getElementById("weather-display").innerHTML = `
            <p style="color: #ff6b6b;">❌ ${error.message}</p>
        `;
    }
});

function showDayDetail(index) {
    const day = window.forecastsData[index];
    const unit = window.currentUnit;
    const detail = document.getElementById("day-detail");
    detail.style.display = "block";
    detail.innerHTML = `
        <h3>${new Date(day.dt * 1000).toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}</h3>
        <p>${getWeatherEmoji(day.weather[0].main, day.weather[0].icon)} ${day.weather[0].description}</p>
        <p>🌡️ Temp: ${Math.round(day.main.temp)}${unit}</p>
        <p>🤔 Feels Like: ${Math.round(day.main.feels_like)}${unit}</p>
        <p>💧 Humidity: ${day.main.humidity}%</p>
        <p>💨 Wind: ${day.wind.speed} m/s</p>
    `;
}

document.getElementById("location-btn").addEventListener("click", () => {
    if (navigator.geolocation) {
        document.getElementById("weather-display").innerHTML = `
            <p style="color: #b347d9;">📍 Getting your location...</p>
        `;
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            try {
                const units = isCelsius ? "metric" : "imperial";
                const response = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${units}`);
                const data = await response.json();
                document.getElementById("city-input").value = data.name;
                document.getElementById("search-btn").click();
            } catch (error) {
                document.getElementById("weather-display").innerHTML = `
                    <p style="color: #ff6b6b;">❌ Could not get weather for your location.</p>
                `;
            }
        });
    } else {
        document.getElementById("weather-display").innerHTML = `
            <p style="color: #ff6b6b;">❌ Geolocation is not supported by your browser.</p>
        `;
    }
});

function updateClock() {
    const now = new Date();
    document.getElementById("live-clock").textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}
setInterval(updateClock, 1000);
updateClock();

document.getElementById("unit-toggle").addEventListener("click", () => {
    isCelsius = !isCelsius;
    document.getElementById("unit-toggle").textContent = isCelsius ? "Switch to °F" : "Switch to °C";
    if (document.getElementById("city-input").value) {
        document.getElementById("search-btn").click();
    }
});

document.getElementById("city-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        document.getElementById("search-btn").click();
    }
});