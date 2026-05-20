# D0kRay.github.io — Web API Showcase

A comprehensive demonstration of **every browser API and web capability** possible on a free GitHub Pages site.

**No server. No build tools. No dependencies. Pure browser power.**

## 🌐 Live Site

[https://D0kRay.github.io](https://D0kRay.github.io)

## ✨ Features Demonstrated

| Category | APIs |
|----------|------|
| **Audio** | Web Audio API, AudioContext, AnalyserNode, OscillatorNode |
| **Graphics** | Canvas 2D, WebGL, Fragment Shaders, Particle Systems |
| **Speech** | Speech Recognition, Speech Synthesis, Voice Commands |
| **Media** | getUserMedia, MediaRecorder, Picture-in-Picture |
| **Location** | Geolocation API, Leaflet Maps |
| **Sensors** | Battery, Network Info, DeviceOrientation, Vibration |
| **Storage** | IndexedDB, LocalStorage, Storage Quota API |
| **Compute** | Web Workers, Inline Workers, Mandelbrot Renderer |
| **Communication** | WebRTC Data Channels, Fetch API |
| **Components** | Custom Elements, Shadow DOM, HTML Templates |
| **PWA** | Service Worker, Manifest, Install Prompt, Offline Cache |
| **Modern CSS** | Container Queries, :has(), Scroll Animations, View Transitions |
| **Utilities** | Clipboard, Notifications, Drag & Drop, Web Share, Wake Lock, EyeDropper |
| **Input** | Gamepad API, Pointer Lock, Touch Events |
| **Integration** | GitHub REST API, Open-Meteo Weather API |

## 🏗️ Architecture

- **Pure static** — no server, no Jekyll, no bundler
- **SPA** — client-side routing via History API
- **ES Modules** — dynamic `import()` for code-splitting
- **PWA** — installable, works offline
- **Progressive Enhancement** — each demo detects API support

## 📂 Structure

```
├── index.html          # SPA shell
├── 404.html            # GitHub Pages SPA routing hack
├── manifest.json       # PWA manifest
├── sw.js               # Service Worker
├── robots.txt
├── sitemap.xml
├── css/
│   └── style.css       # Full design system
├── js/
│   ├── app.js          # Router, theme, feature detection
│   └── demos/          # Lazy-loaded demo modules
│       ├── audio.js
│       ├── canvas.js
│       ├── webgl.js
│       ├── speech.js
│       ├── camera.js
│       ├── geolocation.js
│       ├── sensors.js
│       ├── storage.js
│       ├── workers.js
│       ├── webrtc.js
│       ├── more-apis.js
│       ├── webcomponents.js
│       ├── github-api.js
│       └── css-demos.js
└── assets/
    └── icons/
        └── favicon.svg
```

## 🚀 Deploy

1. Create a repository named `D0kRay.github.io`
2. Push this code to the `main` branch
3. Enable GitHub Pages in Settings → Pages → Source: `main` branch
4. Visit https://D0kRay.github.io

## 📱 PWA Install

Visit the site in Chrome/Edge and click the install button in the header (or the browser's install prompt) to add it as a standalone app.

## 🎨 Theme

- Dark mode with glassmorphism and neon accents (default)
- Light mode available via toggle
- Respects `prefers-color-scheme`
- Respects `prefers-reduced-motion`

## 📝 License

MIT
