/**
 * Camera & Media Demo — getUserMedia with live filters
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('camera-content');
    if (!container) return;

    const hasMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

    container.innerHTML = `
        <div class="demo-card">
            <h3>📷 Live Camera Feed</h3>
            <p>${hasMedia ? 'Access your camera and apply real-time CSS filters and Canvas effects.' : '⚠️ Camera access not available (requires HTTPS).'}</p>
            ${hasMedia ? `
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="cam-start">Start Camera</button>
                <button class="btn btn-sm btn-secondary" id="cam-stop" disabled>Stop</button>
                <button class="btn btn-sm btn-secondary" id="cam-snap">📸 Snapshot</button>
                <button class="btn btn-sm btn-secondary" id="cam-flip">Flip Camera</button>
            </div>
            <div class="video-container" id="video-wrap">
                <video id="cam-video" autoplay playsinline muted></video>
            </div>
            <div class="filter-controls">
                <button class="filter-btn active" data-filter="none">None</button>
                <button class="filter-btn" data-filter="grayscale(100%)">Grayscale</button>
                <button class="filter-btn" data-filter="sepia(100%)">Sepia</button>
                <button class="filter-btn" data-filter="invert(100%)">Invert</button>
                <button class="filter-btn" data-filter="blur(3px)">Blur</button>
                <button class="filter-btn" data-filter="brightness(1.5)">Bright</button>
                <button class="filter-btn" data-filter="contrast(2)">Contrast</button>
                <button class="filter-btn" data-filter="hue-rotate(90deg)">Hue Rotate</button>
                <button class="filter-btn" data-filter="saturate(3)">Saturate</button>
                <button class="filter-btn" data-filter="drop-shadow(5px 5px 10px cyan)">Neon Shadow</button>
            </div>
            ` : ''}
        </div>

        ${hasMedia ? `
        <div class="demo-card">
            <h3>📸 Snapshots</h3>
            <p>Captured frames from your camera feed.</p>
            <div id="snapshots" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:var(--space-sm);"></div>
        </div>

        <div class="demo-card">
            <h3>🎬 Screen Recording</h3>
            <p>Record your screen using the MediaRecorder API.</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="rec-screen-start">Record Screen</button>
                <button class="btn btn-sm btn-secondary" id="rec-screen-stop" disabled>Stop Recording</button>
            </div>
            <div id="rec-output" class="demo-output">
                <em>Click "Record Screen" to capture your screen as a video file.</em>
            </div>
        </div>
        ` : ''}
    `;

    if (hasMedia) {
        initCamera();
        initScreenRecording();
    }
}

function initCamera() {
    const video = document.getElementById('cam-video');
    const startBtn = document.getElementById('cam-start');
    const stopBtn = document.getElementById('cam-stop');
    const snapBtn = document.getElementById('cam-snap');
    const flipBtn = document.getElementById('cam-flip');
    const snapshots = document.getElementById('snapshots');
    let stream = null;
    let facingMode = 'user';

    startBtn.addEventListener('click', async () => {
        try {
            stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
                audio: false
            });
            video.srcObject = stream;
            startBtn.disabled = true;
            stopBtn.disabled = false;
            window.showToast('Camera started!');
        } catch (err) {
            window.showToast(`Camera error: ${err.message}`);
        }
    });

    stopBtn.addEventListener('click', () => {
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            video.srcObject = null;
            stream = null;
        }
        startBtn.disabled = false;
        stopBtn.disabled = true;
    });

    flipBtn.addEventListener('click', async () => {
        facingMode = facingMode === 'user' ? 'environment' : 'user';
        if (stream) {
            stream.getTracks().forEach(t => t.stop());
            try {
                stream = await navigator.mediaDevices.getUserMedia({
                    video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
                    audio: false
                });
                video.srcObject = stream;
            } catch (err) {
                window.showToast('Could not flip camera');
            }
        }
    });

    snapBtn.addEventListener('click', () => {
        if (!stream) { window.showToast('Start camera first'); return; }
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext('2d');
        ctx.filter = video.style.filter || 'none';
        ctx.drawImage(video, 0, 0);
        const img = document.createElement('img');
        img.src = canvas.toDataURL('image/png');
        img.style.cssText = 'width:100%;border-radius:8px;cursor:pointer;';
        img.title = 'Click to download';
        img.addEventListener('click', () => {
            const a = document.createElement('a');
            a.href = img.src;
            a.download = `snapshot-${Date.now()}.png`;
            a.click();
        });
        snapshots.prepend(img);
        window.showToast('Snapshot captured!');
    });

    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const filter = btn.dataset.filter;
            video.style.filter = filter === 'none' ? '' : filter;
        });
    });
}

function initScreenRecording() {
    const startBtn = document.getElementById('rec-screen-start');
    const stopBtn = document.getElementById('rec-screen-stop');
    const output = document.getElementById('rec-output');
    let mediaRecorder = null;
    let chunks = [];

    startBtn.addEventListener('click', async () => {
        try {
            const stream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true
            });
            chunks = [];
            mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });

            mediaRecorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunks.push(e.data);
            };

            mediaRecorder.onstop = () => {
                const blob = new Blob(chunks, { type: 'video/webm' });
                const url = URL.createObjectURL(blob);
                output.innerHTML = `
                    <video src="${url}" controls style="width:100%;border-radius:8px;"></video>
                    <br><a href="${url}" download="recording-${Date.now()}.webm" class="btn btn-sm btn-secondary" style="margin-top:var(--space-sm);">Download Recording</a>
                `;
                stream.getTracks().forEach(t => t.stop());
            };

            mediaRecorder.start();
            startBtn.disabled = true;
            stopBtn.disabled = false;
            output.innerHTML = '<em>🔴 Recording...</em>';
            window.showToast('Screen recording started');
        } catch (err) {
            window.showToast(`Screen recording error: ${err.message}`);
        }
    });

    stopBtn.addEventListener('click', () => {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
        }
        startBtn.disabled = false;
        stopBtn.disabled = true;
    });
}
