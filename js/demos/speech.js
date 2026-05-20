/**
 * Speech APIs Demo — Recognition + Synthesis
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('speech-content');
    if (!container) return;

    const hasRecognition = 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window;
    const hasSynthesis = 'speechSynthesis' in window;

    container.innerHTML = `
        <div class="demo-card">
            <h3>🎤 Speech Recognition (Voice → Text)</h3>
            <p>${hasRecognition ? 'Click the button and speak — your words will appear below in real-time.' : '⚠️ Speech Recognition is not supported in this browser. Try Chrome or Edge.'}</p>
            ${hasRecognition ? `
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="rec-start">🎤 Start Listening</button>
                <button class="btn btn-sm btn-secondary" id="rec-stop" disabled>Stop</button>
                <label>Language:
                    <select id="rec-lang">
                        <option value="en-US">English (US)</option>
                        <option value="en-GB">English (UK)</option>
                        <option value="de-DE">German</option>
                        <option value="fr-FR">French</option>
                        <option value="es-ES">Spanish</option>
                        <option value="ja-JP">Japanese</option>
                        <option value="zh-CN">Chinese</option>
                    </select>
                </label>
                <label><input type="checkbox" id="rec-continuous" checked> Continuous</label>
            </div>
            <div class="demo-output" id="rec-output">
                <em>Waiting for speech...</em>
            </div>
            ` : ''}
        </div>

        <div class="demo-card">
            <h3>🔊 Speech Synthesis (Text → Voice)</h3>
            <p>${hasSynthesis ? 'Type text and hear the browser read it aloud with different voices.' : '⚠️ Speech Synthesis not supported.'}</p>
            ${hasSynthesis ? `
            <div class="demo-controls">
                <select id="tts-voice" style="max-width:200px;"></select>
                <label>Rate: <input type="range" id="tts-rate" min="0.1" max="3" step="0.1" value="1"></label>
                <label>Pitch: <input type="range" id="tts-pitch" min="0" max="2" step="0.1" value="1"></label>
            </div>
            <textarea id="tts-text" rows="3" style="width:100%;margin-bottom:var(--space-md);" placeholder="Type something to speak...">Hello! I am a website running entirely on GitHub Pages with zero server-side code.</textarea>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="tts-speak">Speak</button>
                <button class="btn btn-sm btn-secondary" id="tts-pause">Pause</button>
                <button class="btn btn-sm btn-secondary" id="tts-stop">Stop</button>
            </div>
            ` : ''}
        </div>

        <div class="demo-card">
            <h3>🗣️ Voice Commands</h3>
            <p>${hasRecognition ? 'Say commands like "change theme", "go to audio", "change color to red".' : '⚠️ Requires Speech Recognition support.'}</p>
            ${hasRecognition ? `
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="cmd-start">Start Voice Commands</button>
            </div>
            <div class="demo-output" id="cmd-output">
                <em>Available commands: "change theme", "go to [section]", "say hello"</em>
            </div>
            ` : ''}
        </div>
    `;

    if (hasRecognition) initRecognition();
    if (hasSynthesis) initSynthesis();
    if (hasRecognition) initVoiceCommands();
}

function initRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    const output = document.getElementById('rec-output');
    const startBtn = document.getElementById('rec-start');
    const stopBtn = document.getElementById('rec-stop');

    let transcript = '';

    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    startBtn.addEventListener('click', () => {
        recognition.lang = document.getElementById('rec-lang').value;
        recognition.continuous = document.getElementById('rec-continuous').checked;
        recognition.start();
        startBtn.disabled = true;
        stopBtn.disabled = false;
        output.innerHTML = '<em>Listening...</em>';
        transcript = '';
    });

    stopBtn.addEventListener('click', () => {
        recognition.stop();
        startBtn.disabled = false;
        stopBtn.disabled = true;
    });

    recognition.onresult = (event) => {
        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            if (result.isFinal) {
                final += result[0].transcript + ' ';
            } else {
                interim += result[0].transcript;
            }
        }
        transcript += final;
        output.innerHTML = `<span style="color:var(--text-primary)">${transcript}</span><span style="color:var(--text-muted);font-style:italic">${interim}</span>`;
    };

    recognition.onerror = (event) => {
        output.innerHTML = `<span style="color:var(--neon-tertiary)">Error: ${event.error}</span>`;
        startBtn.disabled = false;
        stopBtn.disabled = true;
    };

    recognition.onend = () => {
        startBtn.disabled = false;
        stopBtn.disabled = true;
    };
}

function initSynthesis() {
    const voiceSelect = document.getElementById('tts-voice');
    const speakBtn = document.getElementById('tts-speak');
    const pauseBtn = document.getElementById('tts-pause');
    const stopBtn = document.getElementById('tts-stop');

    function loadVoices() {
        const voices = speechSynthesis.getVoices();
        voiceSelect.innerHTML = voices.map((v, i) =>
            `<option value="${i}">${v.name} (${v.lang})</option>`
        ).join('');
    }

    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;

    speakBtn.addEventListener('click', () => {
        const text = document.getElementById('tts-text').value;
        if (!text) return;

        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        const voices = speechSynthesis.getVoices();
        const voiceIdx = parseInt(voiceSelect.value) || 0;
        utterance.voice = voices[voiceIdx];
        utterance.rate = parseFloat(document.getElementById('tts-rate').value);
        utterance.pitch = parseFloat(document.getElementById('tts-pitch').value);
        speechSynthesis.speak(utterance);
    });

    pauseBtn.addEventListener('click', () => {
        if (speechSynthesis.paused) {
            speechSynthesis.resume();
            pauseBtn.textContent = 'Pause';
        } else {
            speechSynthesis.pause();
            pauseBtn.textContent = 'Resume';
        }
    });

    stopBtn.addEventListener('click', () => {
        speechSynthesis.cancel();
    });
}

function initVoiceCommands() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    const output = document.getElementById('cmd-output');
    const startBtn = document.getElementById('cmd-start');

    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    let active = false;

    startBtn.addEventListener('click', () => {
        if (active) {
            recognition.stop();
            active = false;
            startBtn.textContent = 'Start Voice Commands';
        } else {
            recognition.start();
            active = true;
            startBtn.textContent = '🔴 Listening...';
        }
    });

    recognition.onresult = (event) => {
        const last = event.results[event.results.length - 1];
        const command = last[0].transcript.toLowerCase().trim();
        output.innerHTML += `<div style="color:var(--neon-primary)">» "${command}"</div>`;

        // Process commands
        if (command.includes('change theme') || command.includes('toggle theme')) {
            document.getElementById('theme-toggle')?.click();
            output.innerHTML += `<div style="color:var(--neon-green)">✓ Theme toggled</div>`;
        } else if (command.includes('say hello')) {
            if ('speechSynthesis' in window) {
                speechSynthesis.speak(new SpeechSynthesisUtterance('Hello! Welcome to D0kRay dot io!'));
            }
            output.innerHTML += `<div style="color:var(--neon-green)">✓ Said hello</div>`;
        } else if (command.includes('go to')) {
            const section = command.replace(/.*go to\s*/, '').trim();
            const link = document.querySelector(`[data-section="${section}"]`);
            if (link) {
                link.click();
                output.innerHTML += `<div style="color:var(--neon-green)">✓ Navigated to ${section}</div>`;
            } else {
                output.innerHTML += `<div style="color:var(--neon-tertiary)">✗ Section "${section}" not found</div>`;
            }
        } else {
            output.innerHTML += `<div style="color:var(--text-muted)">Unknown command</div>`;
        }

        output.scrollTop = output.scrollHeight;
    };

    recognition.onend = () => {
        if (active) recognition.start(); // Restart if should be continuous
    };
}
