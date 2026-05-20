/**
 * Geolocation Demo — Map with user location
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('location-content');
    if (!container) return;

    const hasGeo = 'geolocation' in navigator;

    container.innerHTML = `
        <div class="demo-card">
            <h3>📍 Your Location</h3>
            <p>${hasGeo ? 'Click to get your current location and display it on an interactive map.' : '⚠️ Geolocation not available.'}</p>
            ${hasGeo ? `
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="geo-get">Get Location</button>
                <button class="btn btn-sm btn-secondary" id="geo-watch">Watch Position</button>
                <button class="btn btn-sm btn-secondary" id="geo-stop" disabled>Stop Watching</button>
            </div>
            <div class="demo-output" id="geo-info">
                <em>Click "Get Location" to see your coordinates.</em>
            </div>
            <div class="map-container" id="geo-map"></div>
            ` : ''}
        </div>

        <div class="demo-card">
            <h3>🌤️ Weather at Your Location</h3>
            <p>Combines Geolocation API with a free weather API (Open-Meteo, no key needed).</p>
            <div id="weather-widget" class="demo-output">
                <em>Get your location first to see weather data.</em>
            </div>
        </div>
    `;

    if (hasGeo) initGeo();
}

function initGeo() {
    const getBtn = document.getElementById('geo-get');
    const watchBtn = document.getElementById('geo-watch');
    const stopBtn = document.getElementById('geo-stop');
    const info = document.getElementById('geo-info');
    const mapEl = document.getElementById('geo-map');

    let map = null;
    let marker = null;
    let watchId = null;

    function initMap(lat, lng) {
        if (!window.L) {
            info.innerHTML += '<br><span style="color:var(--neon-tertiary)">Leaflet not loaded yet — map unavailable.</span>';
            return;
        }
        if (map) {
            map.setView([lat, lng], 15);
        } else {
            map = L.map(mapEl).setView([lat, lng], 15);
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap contributors',
                maxZoom: 19
            }).addTo(map);
        }

        if (marker) {
            marker.setLatLng([lat, lng]);
        } else {
            marker = L.marker([lat, lng]).addTo(map);
            marker.bindPopup('You are here!').openPopup();
        }

        // Accuracy circle
        L.circle([lat, lng], { radius: 50, color: '#00f5ff', fillOpacity: 0.1 }).addTo(map);
    }

    function showPosition(position) {
        const { latitude, longitude, accuracy, altitude, speed, heading } = position.coords;
        const timestamp = new Date(position.timestamp).toLocaleString();

        info.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-sm);">
                <div><strong>Latitude:</strong> ${latitude.toFixed(6)}</div>
                <div><strong>Longitude:</strong> ${longitude.toFixed(6)}</div>
                <div><strong>Accuracy:</strong> ${accuracy.toFixed(1)}m</div>
                <div><strong>Altitude:</strong> ${altitude ? altitude.toFixed(1) + 'm' : 'N/A'}</div>
                <div><strong>Speed:</strong> ${speed ? speed.toFixed(1) + ' m/s' : 'N/A'}</div>
                <div><strong>Heading:</strong> ${heading ? heading.toFixed(1) + '°' : 'N/A'}</div>
                <div><strong>Timestamp:</strong> ${timestamp}</div>
            </div>
        `;

        initMap(latitude, longitude);
        fetchWeather(latitude, longitude);
    }

    function showError(error) {
        const messages = {
            1: 'Permission denied',
            2: 'Position unavailable',
            3: 'Timeout'
        };
        info.innerHTML = `<span style="color:var(--neon-tertiary)">Error: ${messages[error.code] || 'Unknown'}</span>`;
    }

    getBtn.addEventListener('click', () => {
        info.innerHTML = '<em>Getting location...</em>';
        navigator.geolocation.getCurrentPosition(showPosition, showError, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        });
    });

    watchBtn.addEventListener('click', () => {
        watchId = navigator.geolocation.watchPosition(showPosition, showError, {
            enableHighAccuracy: true
        });
        watchBtn.disabled = true;
        stopBtn.disabled = false;
        window.showToast('Watching position changes...');
    });

    stopBtn.addEventListener('click', () => {
        if (watchId !== null) {
            navigator.geolocation.clearWatch(watchId);
            watchId = null;
        }
        watchBtn.disabled = false;
        stopBtn.disabled = true;
    });
}

async function fetchWeather(lat, lng) {
    const widget = document.getElementById('weather-widget');
    if (!widget) return;

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,windspeed_10m`;
        const res = await fetch(url);
        const data = await res.json();
        const w = data.current_weather;

        const weatherCodes = {
            0: '☀️ Clear', 1: '🌤️ Mainly clear', 2: '⛅ Partly cloudy', 3: '☁️ Overcast',
            45: '🌫️ Foggy', 48: '🌫️ Icy fog', 51: '🌧️ Light drizzle', 53: '🌧️ Drizzle',
            55: '🌧️ Heavy drizzle', 61: '🌧️ Light rain', 63: '🌧️ Rain', 65: '🌧️ Heavy rain',
            71: '🌨️ Light snow', 73: '🌨️ Snow', 75: '🌨️ Heavy snow', 80: '🌦️ Showers',
            95: '⛈️ Thunderstorm'
        };

        widget.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--space-md);text-align:center;">
                <div>
                    <div style="font-size:2rem;">${weatherCodes[w.weathercode] || '🌡️'}</div>
                    <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--neon-primary);">${w.temperature}°C</div>
                </div>
                <div>
                    <div><strong>Wind:</strong> ${w.windspeed} km/h</div>
                    <div><strong>Direction:</strong> ${w.winddirection}°</div>
                    <div><strong>Updated:</strong> ${new Date(w.time).toLocaleTimeString()}</div>
                </div>
            </div>
        `;
    } catch (err) {
        widget.innerHTML = `<span style="color:var(--neon-tertiary)">Could not fetch weather data.</span>`;
    }
}
