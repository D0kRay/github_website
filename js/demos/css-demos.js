/**
 * CSS Demos — Pure CSS capabilities showcase
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('css-demos-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>📐 CSS Grid Playground</h3>
            <p>Responsive grid layout with auto-fill, hover transforms, and CSS custom properties.</p>
            <div class="css-grid-demo">
                ${Array.from({length: 12}, (_, i) => `<div class="cell">${i + 1}</div>`).join('')}
            </div>
        </div>

        <div class="demo-card">
            <h3>🃏 3D CSS Card Flip</h3>
            <p>Pure CSS 3D transform with perspective. Hover to flip.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-md);">
                <div class="card-3d">
                    <div class="card-3d-inner">
                        <div class="card-3d-front">Front Side</div>
                        <div class="card-3d-back">This is the back! Pure CSS 3D transforms with backface-visibility.</div>
                    </div>
                </div>
                <div class="card-3d">
                    <div class="card-3d-inner">
                        <div class="card-3d-front" style="background:linear-gradient(135deg,#00ff88,#00f5ff);">Card 2</div>
                        <div class="card-3d-back" style="background:linear-gradient(135deg,#ffdd00,#ff006a);">Hover any card to flip it over.</div>
                    </div>
                </div>
                <div class="card-3d">
                    <div class="card-3d-inner">
                        <div class="card-3d-front" style="background:linear-gradient(135deg,#ff006a,#b400ff);">Card 3</div>
                        <div class="card-3d-back" style="background:linear-gradient(135deg,#00f5ff,#00ff88);">No JavaScript needed!</div>
                    </div>
                </div>
            </div>
        </div>

        <div class="demo-card">
            <h3>💎 Glassmorphism & Neumorphism</h3>
            <p>Modern design patterns using backdrop-filter and box-shadow.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:var(--space-lg);padding:var(--space-lg);background:linear-gradient(135deg,#1a1a2e,#2a1a3e);border-radius:var(--radius-lg);">
                <div class="glass-card">
                    <h4 style="margin-bottom:var(--space-sm);position:relative;">Glassmorphism</h4>
                    <p style="position:relative;color:var(--text-secondary);font-size:var(--font-size-sm);">Semi-transparent background with backdrop-filter blur and a subtle border glow.</p>
                </div>
                <div class="neumorphic">
                    <h4 style="margin-bottom:var(--space-sm);">Neumorphism</h4>
                    <p style="color:var(--text-secondary);font-size:var(--font-size-sm);">Soft UI using opposing box-shadows to simulate depth on flat surfaces.</p>
                </div>
            </div>
        </div>

        <div class="demo-card">
            <h3>🌈 Animated Gradient Text</h3>
            <p>Animated background-clip text with smooth color transitions.</p>
            <div style="text-align:center;padding:var(--space-xl);">
                <h2 class="gradient-text" style="font-size:clamp(2rem,5vw,3.5rem);font-weight:900;">
                    Maximum Browser Power
                </h2>
                <p class="gradient-text" style="font-size:var(--font-size-lg);margin-top:var(--space-sm);">
                    Pure CSS animation — no JavaScript
                </p>
            </div>
        </div>

        <div class="demo-card">
            <h3>📦 Container Queries</h3>
            <p>Layout changes based on container width (not viewport). Resize the card below.</p>
            <div class="container-query-demo" style="resize:horizontal;overflow:hidden;border:1px dashed var(--border-color);padding:var(--space-md);border-radius:var(--radius-md);min-width:200px;">
                <div class="cq-card" style="background:var(--bg-tertiary);border-radius:var(--radius-md);padding:var(--space-md);">
                    <div style="width:60px;height:60px;background:linear-gradient(135deg,var(--neon-primary),var(--neon-secondary));border-radius:var(--radius-sm);"></div>
                    <div>
                        <h4 style="margin-bottom:var(--space-xs);">Responsive Card</h4>
                        <p style="font-size:var(--font-size-sm);color:var(--text-secondary);">This card changes layout when the container is wider than 400px. Drag the right edge to resize.</p>
                    </div>
                </div>
            </div>
        </div>

        <div class="demo-card">
            <h3>⚡ CSS Animations Showcase</h3>
            <p>Various CSS animation techniques — all pure CSS, no JavaScript.</p>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--space-lg);padding:var(--space-xl);text-align:center;">
                <div>
                    <div style="width:50px;height:50px;margin:0 auto var(--space-sm);background:var(--neon-primary);border-radius:50%;animation:bounce 1s infinite alternate;"></div>
                    <span style="font-size:var(--font-size-sm);color:var(--text-muted);">Bounce</span>
                </div>
                <div>
                    <div style="width:50px;height:50px;margin:0 auto var(--space-sm);background:var(--neon-secondary);animation:spin 2s linear infinite;"></div>
                    <span style="font-size:var(--font-size-sm);color:var(--text-muted);">Spin</span>
                </div>
                <div>
                    <div style="width:50px;height:50px;margin:0 auto var(--space-sm);background:var(--neon-tertiary);border-radius:var(--radius-sm);animation:pulse 1.5s ease-in-out infinite;"></div>
                    <span style="font-size:var(--font-size-sm);color:var(--text-muted);">Pulse</span>
                </div>
                <div>
                    <div style="width:50px;height:50px;margin:0 auto var(--space-sm);background:var(--neon-green);clip-path:polygon(50% 0%,100% 100%,0% 100%);animation:wobble 2s ease-in-out infinite;"></div>
                    <span style="font-size:var(--font-size-sm);color:var(--text-muted);">Wobble</span>
                </div>
                <div>
                    <div style="width:50px;height:50px;margin:0 auto var(--space-sm);border:3px solid var(--neon-yellow);border-radius:50%;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>
                    <span style="font-size:var(--font-size-sm);color:var(--text-muted);">Ping</span>
                </div>
            </div>
        </div>

        <div class="demo-card">
            <h3>🎯 CSS :has() Selector</h3>
            <p>Parent styling based on children — the "parent selector" CSS never had before.</p>
            <div id="has-demo" style="display:flex;flex-direction:column;gap:var(--space-sm);">
                <style>
                    #has-demo .has-card { padding: var(--space-md); border: 1px solid var(--border-color); border-radius: var(--radius-md); transition: all 0.3s; }
                    #has-demo .has-card:has(input:checked) { border-color: var(--neon-primary); background: rgba(0,245,255,0.05); }
                    #has-demo .has-card:has(input:checked) .check-label { color: var(--neon-primary); font-weight: 700; }
                </style>
                <div class="has-card">
                    <label style="display:flex;align-items:center;gap:var(--space-sm);cursor:pointer;">
                        <input type="checkbox">
                        <span class="check-label">Check me — the card will highlight (CSS :has() selector)</span>
                    </label>
                </div>
                <div class="has-card">
                    <label style="display:flex;align-items:center;gap:var(--space-sm);cursor:pointer;">
                        <input type="checkbox">
                        <span class="check-label">Another card with :has() — no JavaScript needed</span>
                    </label>
                </div>
                <div class="has-card">
                    <label style="display:flex;align-items:center;gap:var(--space-sm);cursor:pointer;">
                        <input type="checkbox">
                        <span class="check-label">The parent changes style based on child state</span>
                    </label>
                </div>
            </div>
        </div>

        <div class="demo-card">
            <h3>🔲 CSS Blend Modes</h3>
            <p>mix-blend-mode and background-blend-mode effects.</p>
            <div style="position:relative;height:200px;border-radius:var(--radius-md);overflow:hidden;background:linear-gradient(45deg,#ff006a,#00f5ff,#b400ff);display:flex;align-items:center;justify-content:center;">
                <div style="font-size:clamp(2rem,6vw,4rem);font-weight:900;color:white;mix-blend-mode:overlay;text-shadow:none;">BLEND MODE</div>
            </div>
        </div>

        <div class="demo-card">
            <h3>🌊 CSS Scroll-Driven Animations</h3>
            <p>Elements animate as they enter the viewport (if supported by your browser).</p>
            <div style="display:flex;flex-direction:column;gap:var(--space-md);">
                ${Array.from({length: 5}, (_, i) => `
                    <div class="scroll-reveal" style="padding:var(--space-lg);background:var(--bg-tertiary);border-radius:var(--radius-md);border-left:3px solid var(--neon-primary);">
                        <strong>Scroll Item ${i + 1}</strong> — This animates into view as you scroll (using animation-timeline: view())
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    // Add animation keyframes dynamically
    const style = document.createElement('style');
    style.textContent = `
        @keyframes bounce { from { transform: translateY(0); } to { transform: translateY(-20px); } }
        @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.15); opacity: 0.7; } }
        @keyframes wobble { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(10deg); } 75% { transform: rotate(-10deg); } }
        @keyframes ping { 75%, 100% { transform: scale(2); opacity: 0; } }
    `;
    document.head.appendChild(style);
}
