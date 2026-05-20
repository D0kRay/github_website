/**
 * GitHub API Demo — Fetch repos, profile, and stats
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('github-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>👤 GitHub Profile</h3>
            <p>Fetched live from the GitHub REST API (no authentication needed for public data).</p>
            <div class="demo-controls">
                <input type="text" id="gh-username" value="D0kRay" placeholder="GitHub username" style="width:200px;">
                <button class="btn btn-sm btn-primary" id="gh-fetch">Fetch Profile</button>
            </div>
            <div id="gh-profile" class="demo-output">
                <em>Click "Fetch Profile" to load data.</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>📦 Repositories</h3>
            <p>Public repositories sorted by most recent activity.</p>
            <div id="gh-repos" class="demo-output" style="max-height:400px;">
                <em>Fetch a profile to see their repos.</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>📈 Language Statistics</h3>
            <p>Programming language breakdown across all public repos.</p>
            <div id="gh-langs" class="demo-output">
                <em>Fetch a profile to see language stats.</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>🌤️ Weather Widget</h3>
            <p>Bonus: A weather widget using the Open-Meteo API (no API key needed).</p>
            <div class="demo-controls">
                <input type="text" id="weather-city" placeholder="City name" value="Berlin" style="width:150px;">
                <button class="btn btn-sm btn-primary" id="weather-fetch">Get Weather</button>
            </div>
            <div id="weather-output" class="demo-output">
                <em>Enter a city and fetch weather data.</em>
            </div>
        </div>
    `;

    initGitHub();
    initWeather();
}

async function initGitHub() {
    const fetchBtn = document.getElementById('gh-fetch');
    const usernameInput = document.getElementById('gh-username');
    const profileEl = document.getElementById('gh-profile');
    const reposEl = document.getElementById('gh-repos');
    const langsEl = document.getElementById('gh-langs');

    fetchBtn?.addEventListener('click', () => fetchProfile());

    async function fetchProfile() {
        const username = usernameInput.value.trim();
        if (!username) { window.showToast('Enter a username'); return; }

        profileEl.innerHTML = '<em>Loading...</em>';
        reposEl.innerHTML = '<em>Loading repos...</em>';

        try {
            // Check cache
            const cacheKey = `gh-profile-${username}`;
            const cached = getCachedData(cacheKey);
            let user;

            if (cached) {
                user = cached;
            } else {
                const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}`);
                if (!res.ok) throw new Error(`User not found (${res.status})`);
                user = await res.json();
                setCachedData(cacheKey, user);
            }

            profileEl.innerHTML = `
                <div style="display:flex;gap:var(--space-lg);align-items:center;flex-wrap:wrap;">
                    <img src="${user.avatar_url}" alt="${user.login}" style="width:80px;height:80px;border-radius:50%;border:2px solid var(--border-glow);">
                    <div>
                        <div style="font-size:var(--font-size-lg);font-weight:700;color:var(--text-primary);">${escapeHtml(user.name || user.login)}</div>
                        <div style="color:var(--text-muted);">@${user.login}</div>
                        ${user.bio ? `<div style="margin-top:var(--space-xs);color:var(--text-secondary);">${escapeHtml(user.bio)}</div>` : ''}
                        <div style="margin-top:var(--space-sm);display:flex;gap:var(--space-lg);font-size:var(--font-size-sm);">
                            <span><strong>${user.public_repos}</strong> repos</span>
                            <span><strong>${user.followers}</strong> followers</span>
                            <span><strong>${user.following}</strong> following</span>
                        </div>
                        ${user.location ? `<div style="margin-top:var(--space-xs);font-size:var(--font-size-sm);color:var(--text-muted);">📍 ${escapeHtml(user.location)}</div>` : ''}
                    </div>
                </div>
            `;

            // Fetch repos
            fetchRepos(username);
        } catch (err) {
            profileEl.innerHTML = `<span style="color:var(--neon-tertiary)">Error: ${err.message}</span>`;
        }
    }

    async function fetchRepos(username) {
        try {
            const cacheKey = `gh-repos-${username}`;
            const cached = getCachedData(cacheKey);
            let repos;

            if (cached) {
                repos = cached;
            } else {
                const res = await fetch(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=30`);
                if (!res.ok) throw new Error('Failed to fetch repos');
                repos = await res.json();
                setCachedData(cacheKey, repos);
            }

            if (repos.length === 0) {
                reposEl.innerHTML = '<em>No public repos found.</em>';
                return;
            }

            reposEl.innerHTML = repos.map(repo => `
                <div style="padding:var(--space-sm) 0;border-bottom:1px solid var(--border-color);">
                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <a href="${repo.html_url}" target="_blank" rel="noopener" style="font-weight:600;">${escapeHtml(repo.name)}</a>
                        <span style="font-size:var(--font-size-xs);color:var(--text-muted);">⭐ ${repo.stargazers_count}</span>
                    </div>
                    ${repo.description ? `<div style="font-size:var(--font-size-sm);color:var(--text-secondary);margin-top:2px;">${escapeHtml(repo.description)}</div>` : ''}
                    <div style="font-size:var(--font-size-xs);color:var(--text-muted);margin-top:4px;">
                        ${repo.language ? `<span style="color:var(--neon-primary);">● ${repo.language}</span>` : ''}
                        Updated: ${new Date(repo.updated_at).toLocaleDateString()}
                    </div>
                </div>
            `).join('');

            // Language stats
            const langCounts = {};
            repos.forEach(repo => {
                if (repo.language) {
                    langCounts[repo.language] = (langCounts[repo.language] || 0) + 1;
                }
            });

            const sorted = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
            const total = sorted.reduce((sum, [, count]) => sum + count, 0);
            const colors = ['#00f5ff', '#b400ff', '#ff006a', '#00ff88', '#ffdd00', '#ff8800', '#8888ff'];

            langsEl.innerHTML = `
                <div style="display:flex;height:20px;border-radius:var(--radius-full);overflow:hidden;margin-bottom:var(--space-md);">
                    ${sorted.map(([lang, count], i) => `
                        <div style="width:${(count/total*100).toFixed(1)}%;background:${colors[i % colors.length]};transition:width 0.5s;" title="${lang}: ${(count/total*100).toFixed(1)}%"></div>
                    `).join('')}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:var(--space-sm);">
                    ${sorted.map(([lang, count], i) => `
                        <span style="font-size:var(--font-size-sm);">
                            <span style="color:${colors[i % colors.length]};">●</span> ${lang} (${(count/total*100).toFixed(0)}%)
                        </span>
                    `).join('')}
                </div>
            `;
        } catch (err) {
            reposEl.innerHTML = `<span style="color:var(--neon-tertiary)">Error: ${err.message}</span>`;
        }
    }
}

function initWeather() {
    const fetchBtn = document.getElementById('weather-fetch');
    const cityInput = document.getElementById('weather-city');
    const output = document.getElementById('weather-output');

    fetchBtn?.addEventListener('click', async () => {
        const city = cityInput.value.trim();
        if (!city) { window.showToast('Enter a city'); return; }

        output.innerHTML = '<em>Fetching weather...</em>';

        try {
            // Geocode city name
            const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
            const geoData = await geoRes.json();
            if (!geoData.results || geoData.results.length === 0) {
                output.innerHTML = '<span style="color:var(--neon-tertiary)">City not found.</span>';
                return;
            }

            const { latitude, longitude, name, country } = geoData.results[0];

            // Fetch weather
            const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=temperature_2m,relativehumidity_2m&timezone=auto`);
            const weatherData = await weatherRes.json();
            const w = weatherData.current_weather;

            const weatherCodes = {
                0: '☀️ Clear', 1: '🌤️ Mainly clear', 2: '⛅ Partly cloudy', 3: '☁️ Overcast',
                45: '🌫️ Foggy', 51: '🌧️ Light drizzle', 61: '🌧️ Light rain', 63: '🌧️ Rain',
                65: '🌧️ Heavy rain', 71: '🌨️ Snow', 80: '🌦️ Showers', 95: '⛈️ Thunderstorm'
            };

            output.innerHTML = `
                <div style="text-align:center;padding:var(--space-md);">
                    <div style="font-size:var(--font-size-sm);color:var(--text-muted);">${name}, ${country}</div>
                    <div style="font-size:3rem;margin:var(--space-sm) 0;">${weatherCodes[w.weathercode] || '🌡️'}</div>
                    <div style="font-size:var(--font-size-2xl);font-weight:800;color:var(--neon-primary);">${w.temperature}°C</div>
                    <div style="margin-top:var(--space-sm);font-size:var(--font-size-sm);color:var(--text-secondary);">
                        Wind: ${w.windspeed} km/h · Direction: ${w.winddirection}°
                    </div>
                </div>
            `;
        } catch (err) {
            output.innerHTML = `<span style="color:var(--neon-tertiary)">Error: ${err.message}</span>`;
        }
    });
}

// Cache helpers (LocalStorage with expiry)
function getCachedData(key) {
    try {
        const item = localStorage.getItem(key);
        if (!item) return null;
        const { data, expiry } = JSON.parse(item);
        if (Date.now() > expiry) {
            localStorage.removeItem(key);
            return null;
        }
        return data;
    } catch {
        return null;
    }
}

function setCachedData(key, data, ttlMs = 5 * 60 * 1000) {
    try {
        localStorage.setItem(key, JSON.stringify({ data, expiry: Date.now() + ttlMs }));
    } catch {
        // Storage full, ignore
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
