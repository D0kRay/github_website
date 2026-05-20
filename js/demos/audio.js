/**
 * Web Audio API Demo — Synthesizer + Visualizer
 */

let audioCtx = null;
let analyser = null;
let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('audio-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>🎹 Synthesizer</h3>
            <p>Click the piano keys or use keyboard keys (A-K for white, W-E-T-Y-U for black) to play notes.</p>
            <div class="demo-controls">
                <label>Waveform:
                    <select id="wave-type">
                        <option value="sine">Sine</option>
                        <option value="square">Square</option>
                        <option value="sawtooth">Sawtooth</option>
                        <option value="triangle">Triangle</option>
                    </select>
                </label>
                <label>Volume:
                    <input type="range" id="volume" min="0" max="1" step="0.01" value="0.5">
                </label>
                <label>Attack:
                    <input type="range" id="attack" min="0" max="1" step="0.01" value="0.05">
                </label>
                <label>Release:
                    <input type="range" id="release" min="0" max="2" step="0.01" value="0.3">
                </label>
            </div>
            <div class="piano-keys" id="piano">
                <div class="piano-key" data-note="C4" data-key="a"></div>
                <div class="piano-key black" data-note="C#4" data-key="w"></div>
                <div class="piano-key" data-note="D4" data-key="s"></div>
                <div class="piano-key black" data-note="D#4" data-key="e"></div>
                <div class="piano-key" data-note="E4" data-key="d"></div>
                <div class="piano-key" data-note="F4" data-key="f"></div>
                <div class="piano-key black" data-note="F#4" data-key="t"></div>
                <div class="piano-key" data-note="G4" data-key="g"></div>
                <div class="piano-key black" data-note="G#4" data-key="y"></div>
                <div class="piano-key" data-note="A4" data-key="h"></div>
                <div class="piano-key black" data-note="A#4" data-key="u"></div>
                <div class="piano-key" data-note="B4" data-key="j"></div>
                <div class="piano-key" data-note="C5" data-key="k"></div>
            </div>
        </div>

        <div class="demo-card">
            <h3>📊 Audio Visualizer</h3>
            <p>Play notes above or click "Start Microphone" to visualize audio input in real-time.</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-secondary" id="mic-btn">Start Microphone</button>
                <label>Style:
                    <select id="viz-style">
                        <option value="bars">Frequency Bars</option>
                        <option value="wave">Waveform</option>
                        <option value="circular">Circular</option>
                    </select>
                </label>
            </div>
            <div class="demo-canvas-wrap">
                <canvas id="viz-canvas"></canvas>
            </div>
        </div>

        <div class="demo-card">
            <h3>🎵 Tone Generator</h3>
            <p>Generate continuous tones at specific frequencies.</p>
            <div class="demo-controls">
                <label>Frequency: <span id="freq-display">440</span> Hz
                    <input type="range" id="freq-slider" min="20" max="2000" value="440">
                </label>
                <button class="btn btn-sm btn-primary" id="tone-start">Start Tone</button>
                <button class="btn btn-sm btn-secondary" id="tone-stop">Stop</button>
            </div>
        </div>
    `;

    initAudio();
}

const NOTE_FREQS = {
    'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13,
    'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
    'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
    'C5': 523.25
};

function initAudio() {
    const piano = document.getElementById('piano');
    const vizCanvas = document.getElementById('viz-canvas');
    const micBtn = document.getElementById('mic-btn');
    const toneStart = document.getElementById('tone-start');
    const toneStop = document.getElementById('tone-stop');
    const freqSlider = document.getElementById('freq-slider');
    const freqDisplay = document.getElementById('freq-display');

    let toneOsc = null;
    let activeNotes = new Map();

    function getAudioCtx() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            analyser = audioCtx.createAnalyser();
            analyser.fftSize = 2048;
            analyser.connect(audioCtx.destination);
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return audioCtx;
    }

    function playNote(note) {
        if (activeNotes.has(note)) return;
        const ctx = getAudioCtx();
        const freq = NOTE_FREQS[note];
        if (!freq) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const waveType = document.getElementById('wave-type').value;
        const volume = parseFloat(document.getElementById('volume').value);
        const attack = parseFloat(document.getElementById('attack').value);

        osc.type = waveType;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(volume, ctx.currentTime + attack);

        osc.connect(gain);
        gain.connect(analyser);
        osc.start();

        activeNotes.set(note, { osc, gain });
    }

    function stopNote(note) {
        const active = activeNotes.get(note);
        if (!active) return;
        const ctx = getAudioCtx();
        const release = parseFloat(document.getElementById('release').value);

        active.gain.gain.linearRampToValueAtTime(0, ctx.currentTime + release);
        setTimeout(() => {
            active.osc.stop();
            active.osc.disconnect();
            active.gain.disconnect();
        }, release * 1000 + 50);

        activeNotes.delete(note);
    }

    // Piano mouse events
    piano.addEventListener('pointerdown', (e) => {
        const key = e.target.closest('.piano-key');
        if (key) {
            key.classList.add('active');
            playNote(key.dataset.note);
        }
    });
    piano.addEventListener('pointerup', (e) => {
        const key = e.target.closest('.piano-key');
        if (key) {
            key.classList.remove('active');
            stopNote(key.dataset.note);
        }
    });
    piano.addEventListener('pointerleave', () => {
        document.querySelectorAll('.piano-key.active').forEach(k => {
            k.classList.remove('active');
            stopNote(k.dataset.note);
        });
    });

    // Keyboard events
    const keyMap = {};
    document.querySelectorAll('.piano-key').forEach(k => {
        keyMap[k.dataset.key] = k.dataset.note;
    });

    document.addEventListener('keydown', (e) => {
        if (e.repeat) return;
        const note = keyMap[e.key.toLowerCase()];
        if (note) {
            document.querySelector(`.piano-key[data-note="${note}"]`)?.classList.add('active');
            playNote(note);
        }
    });
    document.addEventListener('keyup', (e) => {
        const note = keyMap[e.key.toLowerCase()];
        if (note) {
            document.querySelector(`.piano-key[data-note="${note}"]`)?.classList.remove('active');
            stopNote(note);
        }
    });

    // Microphone
    micBtn.addEventListener('click', async () => {
        try {
            const ctx = getAudioCtx();
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const source = ctx.createMediaStreamSource(stream);
            source.connect(analyser);
            micBtn.textContent = '🔴 Listening...';
            micBtn.disabled = true;
            window.showToast('Microphone connected!');
        } catch (err) {
            window.showToast('Microphone access denied');
        }
    });

    // Tone generator
    freqSlider.addEventListener('input', () => {
        freqDisplay.textContent = freqSlider.value;
        if (toneOsc) {
            toneOsc.frequency.setValueAtTime(parseFloat(freqSlider.value), audioCtx.currentTime);
        }
    });

    toneStart.addEventListener('click', () => {
        const ctx = getAudioCtx();
        if (toneOsc) { toneOsc.stop(); toneOsc.disconnect(); }
        toneOsc = ctx.createOscillator();
        const gain = ctx.createGain();
        gain.gain.value = parseFloat(document.getElementById('volume').value);
        toneOsc.type = document.getElementById('wave-type').value;
        toneOsc.frequency.setValueAtTime(parseFloat(freqSlider.value), ctx.currentTime);
        toneOsc.connect(gain);
        gain.connect(analyser);
        toneOsc.start();
    });

    toneStop.addEventListener('click', () => {
        if (toneOsc) {
            toneOsc.stop();
            toneOsc.disconnect();
            toneOsc = null;
        }
    });

    // Visualizer
    initVisualizer(vizCanvas);
}

function initVisualizer(canvas) {
    const ctx = canvas.getContext('2d');
    let animId;

    function resize() {
        canvas.width = canvas.offsetWidth * window.devicePixelRatio;
        canvas.height = canvas.offsetHeight * window.devicePixelRatio;
        ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;
        ctx.clearRect(0, 0, w, h);

        if (!analyser) {
            ctx.fillStyle = '#6a6a82';
            ctx.font = '14px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('Play a note or start mic to see visualization', w / 2, h / 2);
            animId = requestAnimationFrame(draw);
            return;
        }

        const style = document.getElementById('viz-style')?.value || 'bars';
        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        if (style === 'wave') {
            analyser.getByteTimeDomainData(dataArray);
            ctx.lineWidth = 2;
            ctx.strokeStyle = '#00f5ff';
            ctx.beginPath();
            const sliceWidth = w / bufferLength;
            let x = 0;
            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = (v * h) / 2;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
                x += sliceWidth;
            }
            ctx.lineTo(w, h / 2);
            ctx.stroke();
        } else if (style === 'circular') {
            analyser.getByteFrequencyData(dataArray);
            const centerX = w / 2;
            const centerY = h / 2;
            const radius = Math.min(w, h) * 0.3;
            const bars = 64;
            for (let i = 0; i < bars; i++) {
                const angle = (i / bars) * Math.PI * 2;
                const value = dataArray[Math.floor(i * bufferLength / bars)] / 255;
                const barH = value * radius * 0.8;
                const x1 = centerX + Math.cos(angle) * radius;
                const y1 = centerY + Math.sin(angle) * radius;
                const x2 = centerX + Math.cos(angle) * (radius + barH);
                const y2 = centerY + Math.sin(angle) * (radius + barH);
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = `hsl(${(i / bars) * 360}, 100%, 60%)`;
                ctx.lineWidth = 3;
                ctx.stroke();
            }
        } else {
            // Bars (default)
            analyser.getByteFrequencyData(dataArray);
            const barWidth = w / 64;
            for (let i = 0; i < 64; i++) {
                const value = dataArray[Math.floor(i * bufferLength / 64)] / 255;
                const barH = value * h;
                const hue = (i / 64) * 180 + 180;
                ctx.fillStyle = `hsla(${hue}, 100%, 60%, 0.8)`;
                ctx.fillRect(i * barWidth, h - barH, barWidth - 1, barH);
            }
        }

        animId = requestAnimationFrame(draw);
    }

    draw();
}
