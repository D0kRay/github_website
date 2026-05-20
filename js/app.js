/**
 * D0kRay.io — Main Application
 * SPA Router, Theme System, Feature Detection, Lazy Demo Loading
 */

// ============ Base Path ============
const BASE_PATH = '/github_website';

// ============ Feature List ============
const FEATURES = [
    { name: 'Service Worker (PWA)', api: 'serviceWorker' in navigator },
    { name: 'Web Audio API', api: 'AudioContext' in window || 'webkitAudioContext' in window },
    { name: 'Canvas 2D', api: !!document.createElement('canvas').getContext },
    { name: 'WebGL', api: !!document.createElement('canvas').getContext('webgl2') || !!document.createElement('canvas').getContext('webgl') },
    { name: 'Speech Recognition', api: 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window },
    { name: 'Speech Synthesis', api: 'speechSynthesis' in window },
    { name: 'getUserMedia (Camera)', api: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) },
    { name: 'Geolocation', api: 'geolocation' in navigator },
    { name: 'Notifications', api: 'Notification' in window },
    { name: 'Clipboard API', api: !!(navigator.clipboard) },
    { name: 'Drag & Drop', api: 'draggable' in document.createElement('div') },
    { name: 'Fullscreen API', api: document.fullscreenEnabled || document.webkitFullscreenEnabled },
    { name: 'Gamepad API', api: 'getGamepads' in navigator },
    { name: 'Battery API', api: 'getBattery' in navigator },
    { name: 'Network Info', api: 'connection' in navigator },
    { name: 'Vibration API', api: 'vibrate' in navigator },
    { name: 'DeviceOrientation', api: 'DeviceOrientationEvent' in window },
    { name: 'IndexedDB', api: 'indexedDB' in window },
    { name: 'LocalStorage', api: 'localStorage' in window },
    { name: 'Web Workers', api: 'Worker' in window },
    { name: 'WebRTC', api: 'RTCPeerConnection' in window },
    { name: 'Web Share API', api: 'share' in navigator },
    { name: 'Screen Wake Lock', api: 'wakeLock' in navigator },
    { name: 'EyeDropper API', api: 'EyeDropper' in window },
    { name: 'Picture-in-Picture', api: 'pictureInPictureEnabled' in document },
    { name: 'Web MIDI', api: 'requestMIDIAccess' in navigator },
    { name: 'Web Bluetooth', api: 'bluetooth' in navigator },
    { name: 'Performance API', api: 'performance' in window },
    { name: 'Intersection Observer', api: 'IntersectionObserver' in window },
    { name: 'Web Components', api: 'customElements' in window },
    { name: 'View Transitions', api: 'startViewTransition' in document },
    { name: 'Pointer Lock', api: 'pointerLockElement' in document || 'mozPointerLockElement' in document },
    { name: 'File API', api: 'File' in window && 'FileReader' in window },
    { name: 'Fetch API', api: 'fetch' in window },
    { name: 'ES Modules', api: true },
    { name: 'CSS Container Queries', api: CSS.supports('container-type', 'inline-size') },
    { name: 'CSS :has()', api: CSS.supports('selector(:has(*))') },
    { name: 'History API', api: 'pushState' in history },
    { name: 'Media Session', api: 'mediaSession' in navigator },
    { name: 'ResizeObserver', api: 'ResizeObserver' in window },
];

// ============ Router ============
class Router {
    constructor() {
        this.routes = new Map();
        this.currentSection = null;
        this.demoCache = new Map();
    }

    init() {
        window.addEventListener('popstate', () => this.navigate(location.pathname, false));
        document.addEventListener('click', (e) => {
            const link = e.target.closest('[data-section]');
            if (link) {
                e.preventDefault();
                const section = link.dataset.section;
                const href = section === 'home' ? `${BASE_PATH}/` : `${BASE_PATH}/${section}`;
                this.navigate(href);
            }
        });
        // Initial route
        this.navigate(location.pathname, false);
    }

    navigate(path, pushState = true) {
        const section = this.pathToSection(path);
        if (section === this.currentSection) return;

        if (pushState) {
            history.pushState(null, '', path);
        }

        this.showSection(section);
    }

    pathToSection(path) {
        // Strip the base path prefix
        let clean = path.replace(new RegExp(`^${BASE_PATH}`), '');
        clean = clean.replace(/^\/|\/$/g, '') || 'home';
        return clean;
    }

    showSection(sectionId) {
        // Hide current
        const current = document.querySelector('.section.active');
        if (current) {
            current.classList.remove('active');
            current.hidden = true;
        }

        // Show target
        const target = document.getElementById(`section-${sectionId}`);
        if (target) {
            target.hidden = false;
            target.classList.add('active');
            this.currentSection = sectionId;

            // Update nav
            document.querySelectorAll('.nav-link').forEach(link => {
                link.classList.toggle('active', link.dataset.section === sectionId);
            });

            // Lazy-load demo module
            this.loadDemo(sectionId);

            // Close mobile nav
            document.getElementById('nav-menu')?.classList.remove('open');
            document.getElementById('nav-toggle')?.setAttribute('aria-expanded', 'false');

            // Scroll to top
            window.scrollTo(0, 0);
        } else {
            // Fallback to home
            this.showSection('home');
        }
    }

    async loadDemo(sectionId) {
        if (sectionId === 'home' || this.demoCache.has(sectionId)) return;

        const demoMap = {
            'css-demos': `${BASE_PATH}/js/demos/css-demos.js`,
            'audio': `${BASE_PATH}/js/demos/audio.js`,
            'canvas': `${BASE_PATH}/js/demos/canvas.js`,
            'webgl': `${BASE_PATH}/js/demos/webgl.js`,
            'speech': `${BASE_PATH}/js/demos/speech.js`,
            'camera': `${BASE_PATH}/js/demos/camera.js`,
            'location': `${BASE_PATH}/js/demos/geolocation.js`,
            'sensors': `${BASE_PATH}/js/demos/sensors.js`,
            'storage': `${BASE_PATH}/js/demos/storage.js`,
            'workers': `${BASE_PATH}/js/demos/workers.js`,
            'webrtc': `${BASE_PATH}/js/demos/webrtc.js`,
            'components': `${BASE_PATH}/js/demos/webcomponents.js`,
            'more': `${BASE_PATH}/js/demos/more-apis.js`,
            'github': `${BASE_PATH}/js/demos/github-api.js`,
        };

        const modulePath = demoMap[sectionId];
        if (!modulePath) return;

        try {
            const module = await import(modulePath);
            if (module.init) {
                module.init();
            }
            this.demoCache.set(sectionId, module);
        } catch (err) {
            console.warn(`Failed to load demo: ${sectionId}`, err);
        }
    }
}

// ============ Theme System ============
class ThemeManager {
    constructor() {
        this.key = 'dokray-theme';
        this.init();
    }

    init() {
        const saved = localStorage.getItem(this.key);
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const theme = saved || (prefersDark ? 'dark' : 'light');
        this.set(theme);

        document.getElementById('theme-toggle')?.addEventListener('click', () => this.toggle());

        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem(this.key)) {
                this.set(e.matches ? 'dark' : 'light');
            }
        });
    }

    set(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0a0a0f' : '#f5f5fa');
    }

    toggle() {
        const current = document.documentElement.getAttribute('data-theme');
        const next = current === 'dark' ? 'light' : 'dark';
        this.set(next);
        localStorage.setItem(this.key, next);
        showToast(`Theme: ${next}`);
    }
}

// ============ PWA Install ============
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById('install-btn')?.classList.remove('hidden');
});

document.getElementById('install-btn')?.addEventListener('click', async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
        showToast('App installed!');
    }
    deferredPrompt = null;
    document.getElementById('install-btn')?.classList.add('hidden');
});

// ============ Service Worker Registration ============
async function registerSW() {
    if ('serviceWorker' in navigator) {
        try {
            const reg = await navigator.serviceWorker.register(`${BASE_PATH}/sw.js`);
            console.log('SW registered:', reg.scope);
            document.getElementById('footer-pwa-status').textContent = 'PWA: active';
        } catch (err) {
            console.warn('SW registration failed:', err);
            document.getElementById('footer-pwa-status').textContent = 'PWA: unavailable';
        }
    }
}

// ============ UI Helpers ============
function showToast(message, duration = 3000) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => { toast.hidden = true; }, 300);
    }, duration);
}

// Export for demos
window.showToast = showToast;

// ============ Visit Counter ============
function initVisitCounter() {
    // Local visits (per device)
    const localKey = 'dokray-visit-count';
    const localCount = (parseInt(localStorage.getItem(localKey)) || 0) + 1;
    localStorage.setItem(localKey, localCount);
    const footerEl = document.getElementById('footer-visits');
    if (footerEl) footerEl.textContent = `Your visits: ${localCount}`;

    // Global counter (free API, no signup, no cost)
    fetchGlobalVisitCount();
}

async function fetchGlobalVisitCount() {
    const el = document.getElementById('stat-visits');
    if (!el) return;

    try {
        const res = await fetch('https://api.counterapi.dev/v1/d0kray-github-io/visits/up');
        if (res.ok) {
            const data = await res.json();
            animateNumber('stat-visits', data.count);
        }
    } catch {
        // Fallback to local count if API is unreachable
        const localCount = parseInt(localStorage.getItem('dokray-visit-count')) || 1;
        el.textContent = localCount;
    }
}

// ============ Hero Section ============
function initHero() {
    // Animate stats
    const supported = FEATURES.filter(f => f.api).length;
    animateNumber('stat-apis', supported);
    animateNumber('stat-demos', 15);
    animateNumber('stat-lines', 4500);

    // Visit counter
    initVisitCounter();

    // Populate feature grid
    const grid = document.getElementById('feature-grid');
    if (grid) {
        grid.innerHTML = FEATURES.map(f => `
            <div class="feature-tag">
                <span class="dot ${f.api ? '' : 'unsupported'}"></span>
                ${f.name}
            </div>
        `).join('');
    }

    // Hero background particles
    initHeroCanvas();
}

function animateNumber(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    let current = 0;
    const step = Math.max(1, Math.floor(target / 40));
    const interval = setInterval(() => {
        current += step;
        if (current >= target) {
            current = target;
            clearInterval(interval);
        }
        el.textContent = current;
    }, 30);
}

function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animId;
    let w, h;

    function resize() {
        w = canvas.width = canvas.offsetWidth;
        h = canvas.height = canvas.offsetHeight;
    }

    function createParticles() {
        particles = [];
        const count = Math.min(80, Math.floor((w * h) / 15000));
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                r: Math.random() * 2 + 1,
            });
        }
    }

    function draw() {
        ctx.clearRect(0, 0, w, h);
        const neon = getComputedStyle(document.documentElement).getPropertyValue('--neon-primary').trim() || '#00f5ff';

        particles.forEach((p, i) => {
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fillStyle = neon;
            ctx.globalAlpha = 0.6;
            ctx.fill();

            // Draw connections
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dx = p.x - p2.x;
                const dy = p.y - p2.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist < 150) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = neon;
                    ctx.globalAlpha = (1 - dist / 150) * 0.2;
                    ctx.stroke();
                }
            }
        });
        ctx.globalAlpha = 1;
        animId = requestAnimationFrame(draw);
    }

    resize();
    createParticles();
    draw();

    window.addEventListener('resize', () => {
        resize();
        createParticles();
    });

    // Pause when not visible
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAnimationFrame(animId);
        } else {
            draw();
        }
    });
}

// ============ Header Behavior ============
function initHeader() {
    let lastScroll = 0;
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        const current = window.scrollY;
        if (current > lastScroll && current > 100) {
            header?.classList.add('hide');
        } else {
            header?.classList.remove('hide');
        }
        lastScroll = current;
    }, { passive: true });

    // Mobile nav toggle
    const toggle = document.getElementById('nav-toggle');
    const menu = document.getElementById('nav-menu');
    toggle?.addEventListener('click', () => {
        const open = menu.classList.toggle('open');
        toggle.setAttribute('aria-expanded', open);
    });

    // Fullscreen
    document.getElementById('fullscreen-btn')?.addEventListener('click', () => {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.();
        } else {
            document.exitFullscreen?.();
        }
    });
}

// ============ Online/Offline Status ============
function initNetworkStatus() {
    const el = document.getElementById('footer-online-status');
    const update = () => {
        if (el) el.textContent = navigator.onLine ? 'Online' : 'Offline';
    };
    window.addEventListener('online', update);
    window.addEventListener('offline', update);
    update();
}

// ============ Performance Metrics ============
function initPerformance() {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const perf = performance.getEntriesByType('navigation')[0];
            if (perf) {
                const loadTime = Math.round(perf.loadEventEnd - perf.startTime);
                const el = document.getElementById('footer-perf');
                if (el) el.textContent = `Load: ${loadTime}ms`;
            }
        }, 100);
    });
}

// ============ Handle 404 redirect ============
function handle404Redirect() {
    const params = new URLSearchParams(window.location.search);
    const redirectPath = params.get('p');
    if (redirectPath) {
        // Replace URL to the intended path (from 404.html redirect)
        history.replaceState(null, '', redirectPath);
    }
}

// ============ Init ============
async function init() {
    // Handle SPA redirect from 404.html
    handle404Redirect();

    // Remove loader
    setTimeout(() => {
        document.getElementById('loader')?.classList.add('done');
    }, 500);

    // Init systems
    new ThemeManager();
    initHeader();
    initNetworkStatus();
    initPerformance();
    initHero();

    // Start router
    const router = new Router();
    router.init();

    // Register SW
    await registerSW();
}

// Boot
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
