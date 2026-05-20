/**
 * Sensors Demo — Battery, Network, Orientation, Vibration
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('sensors-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>🔋 Battery Status</h3>
            <p>${'getBattery' in navigator ? 'Real-time battery information from the Battery Status API.' : '⚠️ Battery API not available in this browser.'}</p>
            <div id="battery-info" class="demo-output">
                <em>Loading battery info...</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>🌐 Network Information</h3>
            <p>${'connection' in navigator ? 'Network type and connection quality via the Network Information API.' : '⚠️ Network Information API not available.'}</p>
            <div id="network-info" class="demo-output">
                <em>Checking network...</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>📱 Device Orientation</h3>
            <p>Tilt your device to see gyroscope data (mobile/tablet only).</p>
            <div id="orientation-info" class="demo-output">
                <em>Waiting for device orientation data...</em>
            </div>
            <div class="demo-canvas-wrap" style="aspect-ratio:2/1;">
                <canvas id="orientation-canvas"></canvas>
            </div>
        </div>

        <div class="demo-card">
            <h3>📳 Vibration API</h3>
            <p>${'vibrate' in navigator ? 'Trigger device vibration patterns (mobile only).' : '⚠️ Vibration API not available.'}</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="vib-short">Short Buzz</button>
                <button class="btn btn-sm btn-secondary" id="vib-pattern">Pattern</button>
                <button class="btn btn-sm btn-secondary" id="vib-sos">SOS</button>
                <button class="btn btn-sm btn-secondary" id="vib-stop">Stop</button>
            </div>
        </div>

        <div class="demo-card">
            <h3>🖥️ Screen & Display</h3>
            <p>Information about screen, viewport, and device pixel ratio.</p>
            <div id="screen-info" class="demo-output"></div>
        </div>

        <div class="demo-card">
            <h3>👁️ Page Visibility</h3>
            <p>Detects when you switch tabs or minimize the window.</p>
            <div id="visibility-log" class="demo-output" style="max-height:200px;">
                <em>Switch tabs to see visibility changes logged here.</em>
            </div>
        </div>
    `;

    initBattery();
    initNetwork();
    initOrientation();
    initVibration();
    initScreen();
    initVisibility();
}

async function initBattery() {
    const el = document.getElementById('battery-info');
    if (!el || !('getBattery' in navigator)) {
        if (el) el.innerHTML = '<span style="color:var(--neon-tertiary)">Battery API not supported.</span>';
        return;
    }

    try {
        const battery = await navigator.getBattery();

        function update() {
            const level = Math.round(battery.level * 100);
            const charging = battery.charging;
            const chargeTime = battery.chargingTime === Infinity ? 'N/A' : `${Math.round(battery.chargingTime / 60)} min`;
            const dischargeTime = battery.dischargingTime === Infinity ? 'N/A' : `${Math.round(battery.dischargingTime / 60)} min`;

            el.innerHTML = `
                <div style="display:grid;grid-template-columns:auto 1fr;gap:var(--space-md);align-items:center;">
                    <div class="gauge" style="--value:${level}"><span>${level}%</span></div>
                    <div>
                        <div><strong>Status:</strong> ${charging ? '⚡ Charging' : '🔋 Discharging'}</div>
                        <div><strong>Level:</strong> ${level}%</div>
                        <div><strong>Time to charge:</strong> ${chargeTime}</div>
                        <div><strong>Time to discharge:</strong> ${dischargeTime}</div>
                    </div>
                </div>
            `;
        }

        update();
        battery.addEventListener('chargingchange', update);
        battery.addEventListener('levelchange', update);
        battery.addEventListener('chargingtimechange', update);
        battery.addEventListener('dischargingtimechange', update);
    } catch (err) {
        el.innerHTML = '<span style="color:var(--neon-tertiary)">Could not access battery.</span>';
    }
}

function initNetwork() {
    const el = document.getElementById('network-info');
    if (!el) return;

    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!conn) {
        el.innerHTML = `
            <div><strong>Online:</strong> ${navigator.onLine ? '✅ Yes' : '❌ No'}</div>
            <div><em>Detailed network info not available in this browser.</em></div>
        `;
        return;
    }

    function update() {
        el.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-sm);">
                <div><strong>Online:</strong> ${navigator.onLine ? '✅ Yes' : '❌ No'}</div>
                <div><strong>Type:</strong> ${conn.type || 'unknown'}</div>
                <div><strong>Effective Type:</strong> ${conn.effectiveType || 'unknown'}</div>
                <div><strong>Downlink:</strong> ${conn.downlink || '?'} Mbps</div>
                <div><strong>RTT:</strong> ${conn.rtt || '?'} ms</div>
                <div><strong>Data Saver:</strong> ${conn.saveData ? 'On' : 'Off'}</div>
            </div>
        `;
    }

    update();
    conn.addEventListener('change', update);
}

function initOrientation() {
    const el = document.getElementById('orientation-info');
    const canvas = document.getElementById('orientation-canvas');
    if (!el || !canvas) return;

    const ctx = canvas.getContext('2d');
    let alpha = 0, beta = 0, gamma = 0;

    function resize() {
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
    }
    resize();

    function handleOrientation(e) {
        alpha = e.alpha || 0;
        beta = e.beta || 0;
        gamma = e.gamma || 0;

        el.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:var(--space-md);text-align:center;">
                <div><strong>Alpha (Z):</strong><br>${alpha.toFixed(1)}°</div>
                <div><strong>Beta (X):</strong><br>${beta.toFixed(1)}°</div>
                <div><strong>Gamma (Y):</strong><br>${gamma.toFixed(1)}°</div>
            </div>
        `;
    }

    // Request permission on iOS
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        el.innerHTML = '<button class="btn btn-sm btn-primary" id="orient-perm">Enable Orientation</button>';
        document.getElementById('orient-perm')?.addEventListener('click', async () => {
            const perm = await DeviceOrientationEvent.requestPermission();
            if (perm === 'granted') {
                window.addEventListener('deviceorientation', handleOrientation);
            }
        });
    } else {
        window.addEventListener('deviceorientation', handleOrientation);
    }

    // Visual indicator
    function drawCompass() {
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.save();
        ctx.scale(2, 2);

        const cx = w / 2;
        const cy = h / 2;
        const r = Math.min(w, h) * 0.35;

        // Compass ring
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.3)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Needle
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate((-alpha * Math.PI) / 180);

        ctx.beginPath();
        ctx.moveTo(0, -r * 0.8);
        ctx.lineTo(-6, 10);
        ctx.lineTo(6, 10);
        ctx.closePath();
        ctx.fillStyle = '#ff006a';
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(0, r * 0.8);
        ctx.lineTo(-6, -10);
        ctx.lineTo(6, -10);
        ctx.closePath();
        ctx.fillStyle = '#00f5ff';
        ctx.fill();

        ctx.restore();

        // Beta/Gamma indicator (tilt ball)
        const bx = cx + (gamma / 90) * r * 0.6;
        const by = cy + (beta / 90) * r * 0.6;
        ctx.beginPath();
        ctx.arc(bx, by, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#00ff88';
        ctx.fill();

        ctx.restore();
        requestAnimationFrame(drawCompass);
    }
    drawCompass();
}

function initVibration() {
    const shortBtn = document.getElementById('vib-short');
    const patternBtn = document.getElementById('vib-pattern');
    const sosBtn = document.getElementById('vib-sos');
    const stopBtn = document.getElementById('vib-stop');

    if (!('vibrate' in navigator)) return;

    shortBtn?.addEventListener('click', () => {
        navigator.vibrate(200);
        window.showToast('Vibrated (200ms)');
    });
    patternBtn?.addEventListener('click', () => {
        navigator.vibrate([100, 50, 100, 50, 200]);
        window.showToast('Pattern vibration');
    });
    sosBtn?.addEventListener('click', () => {
        // SOS: ...---...
        navigator.vibrate([100, 50, 100, 50, 100, 150, 300, 50, 300, 50, 300, 150, 100, 50, 100, 50, 100]);
        window.showToast('SOS vibration');
    });
    stopBtn?.addEventListener('click', () => {
        navigator.vibrate(0);
    });
}

function initScreen() {
    const el = document.getElementById('screen-info');
    if (!el) return;

    function update() {
        el.innerHTML = `
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-sm);">
                <div><strong>Screen:</strong> ${screen.width}×${screen.height}</div>
                <div><strong>Available:</strong> ${screen.availWidth}×${screen.availHeight}</div>
                <div><strong>Viewport:</strong> ${window.innerWidth}×${window.innerHeight}</div>
                <div><strong>DPR:</strong> ${window.devicePixelRatio}</div>
                <div><strong>Color Depth:</strong> ${screen.colorDepth} bit</div>
                <div><strong>Orientation:</strong> ${screen.orientation?.type || 'N/A'}</div>
                <div><strong>Touch Points:</strong> ${navigator.maxTouchPoints}</div>
                <div><strong>Dark Mode:</strong> ${window.matchMedia('(prefers-color-scheme: dark)').matches ? 'Yes' : 'No'}</div>
            </div>
        `;
    }
    update();
    window.addEventListener('resize', update);
}

function initVisibility() {
    const log = document.getElementById('visibility-log');
    if (!log) return;

    document.addEventListener('visibilitychange', () => {
        const state = document.visibilityState;
        const time = new Date().toLocaleTimeString();
        const color = state === 'visible' ? 'var(--neon-green)' : 'var(--neon-tertiary)';
        log.innerHTML += `<div style="color:${color}">[${time}] Page is now: ${state}</div>`;
        log.scrollTop = log.scrollHeight;
    });
}
