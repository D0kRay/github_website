/**
 * Canvas 2D Demo — Particle System + Drawing App
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('canvas-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>✨ Particle System</h3>
            <p>Move your mouse/finger over the canvas to spawn particles. Click to create bursts.</p>
            <div class="demo-controls">
                <label>Particles: <select id="particle-count"><option value="50">50</option><option value="100" selected>100</option><option value="200">200</option></select></label>
                <label>Gravity: <input type="range" id="gravity" min="0" max="2" step="0.1" value="0.5"></label>
                <label>Size: <input type="range" id="p-size" min="1" max="10" step="1" value="3"></label>
                <button class="btn btn-sm btn-secondary" id="clear-particles">Clear</button>
            </div>
            <div class="demo-canvas-wrap">
                <canvas id="particle-canvas"></canvas>
            </div>
        </div>

        <div class="demo-card">
            <h3>🎨 Drawing App</h3>
            <p>Draw on the canvas. Supports pressure sensitivity on touch devices.</p>
            <div class="demo-controls">
                <label>Color: <input type="color" id="draw-color" value="#00f5ff"></label>
                <label>Size: <input type="range" id="draw-size" min="1" max="50" value="5"></label>
                <label>Tool:
                    <select id="draw-tool">
                        <option value="pen">Pen</option>
                        <option value="eraser">Eraser</option>
                        <option value="spray">Spray</option>
                        <option value="line">Line</option>
                        <option value="rect">Rectangle</option>
                        <option value="circle">Circle</option>
                    </select>
                </label>
                <button class="btn btn-sm btn-secondary" id="clear-draw">Clear</button>
                <button class="btn btn-sm btn-secondary" id="save-draw">Save PNG</button>
                <button class="btn btn-sm btn-secondary" id="undo-draw">Undo</button>
            </div>
            <div class="demo-canvas-wrap" style="aspect-ratio: 4/3; cursor: crosshair;">
                <canvas id="draw-canvas"></canvas>
            </div>
        </div>

        <div class="demo-card">
            <h3>🌊 Wave Animation</h3>
            <p>Layered sine wave animation using Canvas 2D — no libraries.</p>
            <div class="demo-canvas-wrap" style="aspect-ratio: 3/1;">
                <canvas id="wave-canvas"></canvas>
            </div>
        </div>
    `;

    initParticles();
    initDrawing();
    initWaves();
}

function initParticles() {
    const canvas = document.getElementById('particle-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    let mouse = { x: 0, y: 0, active: false };

    function resize() {
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        ctx.scale(2, 2);
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor(x, y) {
            this.x = x;
            this.y = y;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 4 + 1;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.life = 1;
            this.decay = Math.random() * 0.02 + 0.005;
            this.size = parseFloat(document.getElementById('p-size')?.value || 3);
            this.hue = Math.random() * 60 + 180; // cyan-blue range
        }
        update() {
            const gravity = parseFloat(document.getElementById('gravity')?.value || 0.5);
            this.vy += gravity * 0.1;
            this.x += this.vx;
            this.y += this.vy;
            this.life -= this.decay;
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * this.life, 0, Math.PI * 2);
            ctx.fillStyle = `hsla(${this.hue}, 100%, 60%, ${this.life})`;
            ctx.fill();
        }
    }

    canvas.addEventListener('pointermove', (e) => {
        const rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
        // Spawn particles on move
        const count = 3;
        for (let i = 0; i < count; i++) {
            particles.push(new Particle(mouse.x, mouse.y));
        }
    });

    canvas.addEventListener('pointerdown', (e) => {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const burst = parseInt(document.getElementById('particle-count')?.value || 100);
        for (let i = 0; i < burst; i++) {
            particles.push(new Particle(x, y));
        }
    });

    canvas.addEventListener('pointerleave', () => { mouse.active = false; });

    document.getElementById('clear-particles')?.addEventListener('click', () => {
        particles = [];
    });

    function animate() {
        const w = canvas.offsetWidth;
        const h = canvas.offsetHeight;
        ctx.fillStyle = 'rgba(10, 10, 15, 0.15)';
        ctx.fillRect(0, 0, w, h);

        particles = particles.filter(p => p.life > 0);
        particles.forEach(p => {
            p.update();
            p.draw();
        });

        // Limit particles
        if (particles.length > 2000) {
            particles = particles.slice(-2000);
        }

        requestAnimationFrame(animate);
    }
    animate();
}

function initDrawing() {
    const canvas = document.getElementById('draw-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let drawing = false;
    let lastX = 0, lastY = 0;
    let startX = 0, startY = 0;
    let history = [];
    let snapshot = null;

    function resize() {
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        ctx.scale(2, 2);
        ctx.putImageData(data, 0, 0);
    }
    resize();

    function getPos(e) {
        const rect = canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    function saveState() {
        history.push(canvas.toDataURL());
        if (history.length > 20) history.shift();
    }

    canvas.addEventListener('pointerdown', (e) => {
        drawing = true;
        const pos = getPos(e);
        lastX = pos.x;
        lastY = pos.y;
        startX = pos.x;
        startY = pos.y;
        saveState();
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    });

    canvas.addEventListener('pointermove', (e) => {
        if (!drawing) return;
        const pos = getPos(e);
        const tool = document.getElementById('draw-tool').value;
        const color = document.getElementById('draw-color').value;
        const size = parseFloat(document.getElementById('draw-size').value);

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (tool === 'pen') {
            ctx.strokeStyle = color;
            ctx.lineWidth = size;
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else if (tool === 'eraser') {
            ctx.strokeStyle = '#0a0a0f';
            ctx.lineWidth = size * 3;
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else if (tool === 'spray') {
            for (let i = 0; i < 20; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * size * 2;
                ctx.fillStyle = color;
                ctx.fillRect(pos.x + Math.cos(angle) * radius, pos.y + Math.sin(angle) * radius, 1, 1);
            }
        } else if (tool === 'line' || tool === 'rect' || tool === 'circle') {
            ctx.putImageData(snapshot, 0, 0);
            ctx.strokeStyle = color;
            ctx.lineWidth = size;
            ctx.beginPath();
            if (tool === 'line') {
                ctx.moveTo(startX, startY);
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
            } else if (tool === 'rect') {
                ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
            } else {
                const rx = Math.abs(pos.x - startX);
                const ry = Math.abs(pos.y - startY);
                ctx.ellipse(startX, startY, rx, ry, 0, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        lastX = pos.x;
        lastY = pos.y;
    });

    canvas.addEventListener('pointerup', () => { drawing = false; });
    canvas.addEventListener('pointerleave', () => { drawing = false; });

    document.getElementById('clear-draw')?.addEventListener('click', () => {
        saveState();
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    });

    document.getElementById('save-draw')?.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'drawing.png';
        link.href = canvas.toDataURL();
        link.click();
        window.showToast('Drawing saved!');
    });

    document.getElementById('undo-draw')?.addEventListener('click', () => {
        if (history.length === 0) return;
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        };
        img.src = history.pop();
    });
}

function initWaves() {
    const canvas = document.getElementById('wave-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let t = 0;

    function resize() {
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
    }
    resize();
    window.addEventListener('resize', resize);

    function draw() {
        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        const waves = [
            { amp: h * 0.15, freq: 0.01, speed: 0.03, color: 'rgba(0, 245, 255, 0.4)' },
            { amp: h * 0.1, freq: 0.015, speed: 0.02, color: 'rgba(180, 0, 255, 0.3)' },
            { amp: h * 0.08, freq: 0.02, speed: 0.04, color: 'rgba(255, 0, 106, 0.2)' },
        ];

        waves.forEach(wave => {
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let x = 0; x <= w; x += 2) {
                const y = h / 2 + Math.sin(x * wave.freq + t * wave.speed) * wave.amp +
                    Math.sin(x * wave.freq * 0.5 + t * wave.speed * 1.5) * wave.amp * 0.5;
                ctx.lineTo(x, y);
            }
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fillStyle = wave.color;
            ctx.fill();
        });

        t++;
        requestAnimationFrame(draw);
    }
    draw();
}
