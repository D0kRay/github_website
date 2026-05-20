/**
 * More APIs Demo — Clipboard, Notifications, Drag&Drop, Share, PiP, Gamepad, Fullscreen
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('more-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>📋 Clipboard API</h3>
            <p>Read from and write to the system clipboard programmatically.</p>
            <div class="demo-controls">
                <input type="text" id="clip-text" value="Hello from D0kRay.io!" style="width:250px;">
                <button class="btn btn-sm btn-primary" id="clip-copy">Copy</button>
                <button class="btn btn-sm btn-secondary" id="clip-paste">Paste</button>
            </div>
            <div class="demo-output" id="clip-output"><em>Clipboard content will appear here.</em></div>
        </div>

        <div class="demo-card">
            <h3>🔔 Notifications API</h3>
            <p>${'Notification' in window ? 'Send desktop notifications from the browser.' : '⚠️ Notifications not supported.'}</p>
            <div class="demo-controls">
                <input type="text" id="notif-title" value="Hello!" placeholder="Title" style="width:120px;">
                <input type="text" id="notif-body" value="This is a notification from D0kRay.io" placeholder="Body" style="width:250px;">
                <button class="btn btn-sm btn-primary" id="notif-send">Send Notification</button>
                <span id="notif-perm" style="color:var(--text-muted);font-size:var(--font-size-sm);"></span>
            </div>
        </div>

        <div class="demo-card">
            <h3>🎯 Drag & Drop</h3>
            <p>Drag files into the zone below or reorder the list items.</p>
            <div class="drop-zone" id="drop-zone">
                <p>📁 Drop files here</p>
                <p style="font-size:var(--font-size-sm);color:var(--text-muted);">Files are processed locally — nothing is uploaded.</p>
            </div>
            <div id="drop-result" style="margin-top:var(--space-md);"></div>
            <h4 style="margin-top:var(--space-lg);margin-bottom:var(--space-sm);">Sortable List</h4>
            <ul class="sortable-list" id="sortable-list">
                <li class="sortable-item" draggable="true">🎵 Audio API</li>
                <li class="sortable-item" draggable="true">🎨 Canvas 2D</li>
                <li class="sortable-item" draggable="true">🧊 WebGL</li>
                <li class="sortable-item" draggable="true">🗣️ Speech API</li>
                <li class="sortable-item" draggable="true">📷 Camera</li>
                <li class="sortable-item" draggable="true">📍 Geolocation</li>
            </ul>
        </div>

        <div class="demo-card">
            <h3>📤 Web Share API</h3>
            <p>${'share' in navigator ? 'Share content using the native OS share dialog.' : '⚠️ Web Share not available (requires HTTPS + supported browser).'}</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="share-btn">Share this page</button>
            </div>
        </div>

        <div class="demo-card">
            <h3>🖼️ Picture-in-Picture</h3>
            <p>${'pictureInPictureEnabled' in document ? 'Play a video in a floating mini-player.' : '⚠️ PiP not supported.'}</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="pip-start">Start PiP</button>
                <button class="btn btn-sm btn-secondary" id="pip-stop">Exit PiP</button>
            </div>
            <video id="pip-video" width="320" loop muted style="border-radius:var(--radius-md);margin-top:var(--space-sm);">
                <source src="https://www.w3schools.com/html/mov_bbb.mp4" type="video/mp4">
            </video>
        </div>

        <div class="demo-card">
            <h3>🎮 Gamepad API</h3>
            <p>${'getGamepads' in navigator ? 'Connect a gamepad/controller to see its inputs.' : '⚠️ Gamepad API not available.'}</p>
            <div id="gamepad-info" class="demo-output">
                <em>Connect a gamepad and press any button...</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>🎨 EyeDropper API</h3>
            <p>${'EyeDropper' in window ? 'Pick any color from your screen.' : '⚠️ EyeDropper not available (Chrome 95+).'}</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="eyedrop-btn">Pick Color</button>
                <span id="eyedrop-result" style="display:inline-flex;align-items:center;gap:var(--space-sm);"></span>
            </div>
        </div>

        <div class="demo-card">
            <h3>☕ Screen Wake Lock</h3>
            <p>${'wakeLock' in navigator ? 'Prevent the screen from dimming/sleeping.' : '⚠️ Wake Lock not available.'}</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="wake-lock-btn">Enable Wake Lock</button>
                <span id="wake-lock-status" style="color:var(--text-muted);font-size:var(--font-size-sm);">Inactive</span>
            </div>
        </div>
    `;

    initClipboard();
    initNotifications();
    initDragDrop();
    initShare();
    initPiP();
    initGamepad();
    initEyeDropper();
    initWakeLock();
}

function initClipboard() {
    const copyBtn = document.getElementById('clip-copy');
    const pasteBtn = document.getElementById('clip-paste');
    const input = document.getElementById('clip-text');
    const output = document.getElementById('clip-output');

    copyBtn?.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(input.value);
            window.showToast('Copied to clipboard!');
        } catch {
            window.showToast('Clipboard write denied');
        }
    });

    pasteBtn?.addEventListener('click', async () => {
        try {
            const text = await navigator.clipboard.readText();
            output.innerHTML = `<strong>Pasted:</strong> ${escapeHtml(text)}`;
        } catch {
            window.showToast('Clipboard read denied');
        }
    });
}

function initNotifications() {
    const sendBtn = document.getElementById('notif-send');
    const permEl = document.getElementById('notif-perm');

    if (!('Notification' in window)) return;

    permEl.textContent = `Permission: ${Notification.permission}`;

    sendBtn?.addEventListener('click', async () => {
        if (Notification.permission === 'default') {
            const perm = await Notification.requestPermission();
            permEl.textContent = `Permission: ${perm}`;
            if (perm !== 'granted') return;
        } else if (Notification.permission === 'denied') {
            window.showToast('Notifications blocked by user');
            return;
        }

        const title = document.getElementById('notif-title').value || 'D0kRay.io';
        const body = document.getElementById('notif-body').value || 'Notification test';

        new Notification(title, {
            body,
            icon: '/assets/icons/favicon.svg',
            badge: '/assets/icons/favicon.svg'
        });
    });
}

function initDragDrop() {
    const zone = document.getElementById('drop-zone');
    const result = document.getElementById('drop-result');
    const list = document.getElementById('sortable-list');

    // File drop
    zone?.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.classList.add('dragover');
    });
    zone?.addEventListener('dragleave', () => {
        zone.classList.remove('dragover');
    });
    zone?.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.classList.remove('dragover');
        const files = Array.from(e.dataTransfer.files);
        if (files.length === 0) return;

        let html = '<div style="display:grid;gap:var(--space-sm);">';
        files.forEach(file => {
            html += `<div style="padding:var(--space-sm);background:var(--bg-tertiary);border-radius:var(--radius-sm);">
                <strong>${escapeHtml(file.name)}</strong> — ${(file.size / 1024).toFixed(1)} KB — ${file.type || 'unknown type'}
            </div>`;

            // Preview images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (ev) => {
                    const img = document.createElement('img');
                    img.src = ev.target.result;
                    img.style.cssText = 'max-width:200px;border-radius:8px;margin-top:8px;';
                    result.appendChild(img);
                };
                reader.readAsDataURL(file);
            }
        });
        html += '</div>';
        result.innerHTML = html;
        window.showToast(`${files.length} file(s) dropped`);
    });

    // Sortable list
    let dragItem = null;
    list?.querySelectorAll('.sortable-item').forEach(item => {
        item.addEventListener('dragstart', () => {
            dragItem = item;
            setTimeout(() => item.classList.add('dragging'), 0);
        });
        item.addEventListener('dragend', () => {
            item.classList.remove('dragging');
            dragItem = null;
        });
        item.addEventListener('dragover', (e) => {
            e.preventDefault();
            if (item === dragItem) return;
            const rect = item.getBoundingClientRect();
            const mid = rect.top + rect.height / 2;
            if (e.clientY < mid) {
                list.insertBefore(dragItem, item);
            } else {
                list.insertBefore(dragItem, item.nextSibling);
            }
        });
    });
}

function initShare() {
    document.getElementById('share-btn')?.addEventListener('click', async () => {
        if (!navigator.share) { window.showToast('Share not supported'); return; }
        try {
            await navigator.share({
                title: 'D0kRay.io — Web API Showcase',
                text: 'Check out this demo of every possible browser API on a free GitHub Pages site!',
                url: window.location.href
            });
        } catch (err) {
            if (err.name !== 'AbortError') {
                window.showToast('Share cancelled');
            }
        }
    });
}

function initPiP() {
    const video = document.getElementById('pip-video');
    const startBtn = document.getElementById('pip-start');
    const stopBtn = document.getElementById('pip-stop');

    startBtn?.addEventListener('click', async () => {
        if (!document.pictureInPictureEnabled) { window.showToast('PiP not supported'); return; }
        try {
            video.play();
            await video.requestPictureInPicture();
            window.showToast('Picture-in-Picture active!');
        } catch (err) {
            window.showToast(`PiP error: ${err.message}`);
        }
    });

    stopBtn?.addEventListener('click', async () => {
        if (document.pictureInPictureElement) {
            await document.exitPictureInPicture();
        }
    });
}

function initGamepad() {
    const info = document.getElementById('gamepad-info');
    if (!info || !('getGamepads' in navigator)) return;

    let animId;
    function poll() {
        const gamepads = navigator.getGamepads();
        let html = '';
        for (const gp of gamepads) {
            if (!gp) continue;
            html += `<div style="margin-bottom:var(--space-sm);">
                <strong>${gp.id}</strong><br>
                Buttons: ${gp.buttons.map((b, i) => b.pressed ? `<span style="color:var(--neon-primary)">[${i}]</span>` : `${i}`).join(' ')}
                <br>Axes: ${gp.axes.map((a, i) => `${i}:${a.toFixed(2)}`).join(' | ')}
            </div>`;
        }
        if (html) info.innerHTML = html;
        animId = requestAnimationFrame(poll);
    }

    window.addEventListener('gamepadconnected', (e) => {
        window.showToast(`Gamepad connected: ${e.gamepad.id}`);
        poll();
    });
    window.addEventListener('gamepaddisconnected', () => {
        cancelAnimationFrame(animId);
        info.innerHTML = '<em>Gamepad disconnected.</em>';
    });
}

function initEyeDropper() {
    document.getElementById('eyedrop-btn')?.addEventListener('click', async () => {
        if (!('EyeDropper' in window)) return;
        try {
            const dropper = new EyeDropper();
            const result = await dropper.open();
            const el = document.getElementById('eyedrop-result');
            el.innerHTML = `<span style="display:inline-block;width:24px;height:24px;border-radius:50%;background:${result.sRGBHex};border:2px solid var(--border-color);"></span> ${result.sRGBHex}`;
            window.showToast(`Color: ${result.sRGBHex}`);
        } catch {
            // User cancelled
        }
    });
}

function initWakeLock() {
    const btn = document.getElementById('wake-lock-btn');
    const status = document.getElementById('wake-lock-status');
    let wakeLock = null;

    btn?.addEventListener('click', async () => {
        if (!('wakeLock' in navigator)) return;
        try {
            if (wakeLock) {
                wakeLock.release();
                wakeLock = null;
                btn.textContent = 'Enable Wake Lock';
                status.textContent = 'Inactive';
                status.style.color = 'var(--text-muted)';
            } else {
                wakeLock = await navigator.wakeLock.request('screen');
                btn.textContent = 'Release Wake Lock';
                status.textContent = '🟢 Active — screen won\'t sleep';
                status.style.color = 'var(--neon-green)';
                wakeLock.addEventListener('release', () => {
                    wakeLock = null;
                    btn.textContent = 'Enable Wake Lock';
                    status.textContent = 'Released';
                    status.style.color = 'var(--text-muted)';
                });
            }
        } catch (err) {
            window.showToast(`Wake Lock error: ${err.message}`);
        }
    });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
