/**
 * Web Components Demo — Custom Elements + Shadow DOM
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('components-content');
    if (!container) return;

    // Register custom elements
    registerComponents();

    container.innerHTML = `
        <div class="demo-card">
            <h3>🧩 Custom Elements</h3>
            <p>Reusable HTML elements with encapsulated styles and behavior via Shadow DOM.</p>
            <div style="display:grid;gap:var(--space-md);">
                <neon-card title="Shadow DOM Card" icon="✨">
                    This card is a Web Component with its own Shadow DOM.
                    Styles inside cannot leak out, and external styles cannot affect it.
                </neon-card>
                <neon-card title="Another Component" icon="🔒">
                    Each instance is independent. Change the attributes and the component updates reactively.
                </neon-card>
            </div>
        </div>

        <div class="demo-card">
            <h3>📊 Progress Ring Component</h3>
            <p>A custom &lt;progress-ring&gt; element with animated SVG.</p>
            <div style="display:flex;gap:var(--space-xl);flex-wrap:wrap;align-items:center;">
                <progress-ring value="75" size="120" color="#00f5ff"></progress-ring>
                <progress-ring value="50" size="100" color="#b400ff"></progress-ring>
                <progress-ring value="90" size="80" color="#00ff88"></progress-ring>
                <div>
                    <label>Value: <input type="range" id="ring-val" min="0" max="100" value="75"></label>
                    <p style="font-size:var(--font-size-sm);color:var(--text-muted);">Drag to update the first ring</p>
                </div>
            </div>
        </div>

        <div class="demo-card">
            <h3>🎨 Color Swatch Component</h3>
            <p>Custom &lt;color-swatch&gt; element that shows a color with its value.</p>
            <div style="display:flex;gap:var(--space-sm);flex-wrap:wrap;">
                <color-swatch color="#00f5ff" label="Neon Cyan"></color-swatch>
                <color-swatch color="#b400ff" label="Neon Purple"></color-swatch>
                <color-swatch color="#ff006a" label="Neon Pink"></color-swatch>
                <color-swatch color="#00ff88" label="Neon Green"></color-swatch>
                <color-swatch color="#ffdd00" label="Neon Yellow"></color-swatch>
            </div>
        </div>

        <div class="demo-card">
            <h3>💬 Tooltip Component</h3>
            <p>Custom &lt;tool-tip&gt; element with pure Shadow DOM positioning.</p>
            <p>
                Hover over 
                <tool-tip text="This tooltip is a Web Component!"><span style="color:var(--neon-primary);text-decoration:underline;cursor:help;">this text</span></tool-tip>
                to see the tooltip, or over 
                <tool-tip text="Shadow DOM encapsulates styles completely."><span style="color:var(--neon-secondary);text-decoration:underline;cursor:help;">this one</span></tool-tip>
                for another.
            </p>
        </div>

        <div class="demo-card">
            <h3>📝 Source Code</h3>
            <p>The components above are defined with just a few lines of JavaScript:</p>
            <div class="demo-output" style="white-space:pre;font-size:var(--font-size-xs);line-height:1.4;">class NeonCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }
  connectedCallback() {
    const title = this.getAttribute('title');
    const icon = this.getAttribute('icon') || '◈';
    this.shadowRoot.innerHTML = \`
      &lt;style&gt;
        :host { display: block; }
        .card { ... }
      &lt;/style&gt;
      &lt;div class="card"&gt;
        &lt;h3&gt;\${icon} \${title}&lt;/h3&gt;
        &lt;slot&gt;&lt;/slot&gt;
      &lt;/div&gt;
    \`;
  }
}</div>
        </div>
    `;

    // Bind range to first progress-ring
    document.getElementById('ring-val')?.addEventListener('input', (e) => {
        const ring = document.querySelector('progress-ring');
        if (ring) ring.setAttribute('value', e.target.value);
    });
}

function registerComponents() {
    // === Neon Card ===
    if (!customElements.get('neon-card')) {
        class NeonCard extends HTMLElement {
            constructor() {
                super();
                this.attachShadow({ mode: 'open' });
            }
            connectedCallback() {
                const title = this.getAttribute('title') || 'Card';
                const icon = this.getAttribute('icon') || '◈';
                this.shadowRoot.innerHTML = `
                    <style>
                        :host { display: block; }
                        .card {
                            background: rgba(255,255,255,0.03);
                            border: 1px solid rgba(255,255,255,0.08);
                            border-radius: 16px;
                            padding: 1.5rem;
                            backdrop-filter: blur(10px);
                            transition: border-color 0.2s;
                        }
                        .card:hover {
                            border-color: rgba(0,245,255,0.3);
                        }
                        h3 {
                            margin: 0 0 0.75rem;
                            font-size: 1.1rem;
                            color: #e8e8f0;
                        }
                        ::slotted(*) {
                            color: #a0a0b8;
                            line-height: 1.6;
                        }
                    </style>
                    <div class="card">
                        <h3>${icon} ${title}</h3>
                        <slot></slot>
                    </div>
                `;
            }
        }
        customElements.define('neon-card', NeonCard);
    }

    // === Progress Ring ===
    if (!customElements.get('progress-ring')) {
        class ProgressRing extends HTMLElement {
            static get observedAttributes() { return ['value']; }
            constructor() {
                super();
                this.attachShadow({ mode: 'open' });
            }
            connectedCallback() { this.render(); }
            attributeChangedCallback() { this.render(); }
            render() {
                const value = parseInt(this.getAttribute('value')) || 0;
                const size = parseInt(this.getAttribute('size')) || 100;
                const color = this.getAttribute('color') || '#00f5ff';
                const radius = (size - 10) / 2;
                const circumference = 2 * Math.PI * radius;
                const offset = circumference - (value / 100) * circumference;

                this.shadowRoot.innerHTML = `
                    <style>
                        :host { display: inline-block; }
                        svg { transform: rotate(-90deg); }
                        .bg { fill: none; stroke: rgba(255,255,255,0.05); }
                        .progress { fill: none; stroke: ${color}; stroke-linecap: round; transition: stroke-dashoffset 0.5s ease; }
                        .label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: ${size * 0.22}px; color: ${color}; font-family: monospace; }
                        .wrap { position: relative; width: ${size}px; height: ${size}px; }
                    </style>
                    <div class="wrap">
                        <svg width="${size}" height="${size}">
                            <circle class="bg" cx="${size/2}" cy="${size/2}" r="${radius}" stroke-width="6"/>
                            <circle class="progress" cx="${size/2}" cy="${size/2}" r="${radius}" stroke-width="6"
                                stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"/>
                        </svg>
                        <div class="label">${value}%</div>
                    </div>
                `;
            }
        }
        customElements.define('progress-ring', ProgressRing);
    }

    // === Color Swatch ===
    if (!customElements.get('color-swatch')) {
        class ColorSwatch extends HTMLElement {
            constructor() {
                super();
                this.attachShadow({ mode: 'open' });
            }
            connectedCallback() {
                const color = this.getAttribute('color') || '#000';
                const label = this.getAttribute('label') || color;
                this.shadowRoot.innerHTML = `
                    <style>
                        :host { display: inline-block; cursor: pointer; }
                        .swatch {
                            display: flex; flex-direction: column; align-items: center; gap: 4px;
                            padding: 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);
                            transition: transform 0.2s, border-color 0.2s;
                        }
                        .swatch:hover { transform: scale(1.05); border-color: ${color}; }
                        .color { width: 48px; height: 48px; border-radius: 8px; background: ${color}; }
                        .label { font-size: 0.7rem; color: #a0a0b8; }
                        .hex { font-size: 0.65rem; color: #6a6a82; font-family: monospace; }
                    </style>
                    <div class="swatch">
                        <div class="color"></div>
                        <span class="label">${label}</span>
                        <span class="hex">${color}</span>
                    </div>
                `;
                this.addEventListener('click', () => {
                    navigator.clipboard?.writeText(color);
                    window.showToast?.(`Copied: ${color}`);
                });
            }
        }
        customElements.define('color-swatch', ColorSwatch);
    }

    // === Tooltip ===
    if (!customElements.get('tool-tip')) {
        class ToolTip extends HTMLElement {
            constructor() {
                super();
                this.attachShadow({ mode: 'open' });
            }
            connectedCallback() {
                const text = this.getAttribute('text') || '';
                this.shadowRoot.innerHTML = `
                    <style>
                        :host { position: relative; display: inline; }
                        .tip {
                            position: absolute;
                            bottom: 100%;
                            left: 50%;
                            transform: translateX(-50%) translateY(-4px);
                            background: #1a1a2e;
                            border: 1px solid rgba(0,245,255,0.3);
                            color: #e8e8f0;
                            padding: 6px 12px;
                            border-radius: 8px;
                            font-size: 0.75rem;
                            white-space: nowrap;
                            opacity: 0;
                            pointer-events: none;
                            transition: opacity 0.2s, transform 0.2s;
                            z-index: 100;
                        }
                        :host(:hover) .tip {
                            opacity: 1;
                            transform: translateX(-50%) translateY(-8px);
                        }
                    </style>
                    <span class="tip">${text}</span>
                    <slot></slot>
                `;
            }
        }
        customElements.define('tool-tip', ToolTip);
    }
}
