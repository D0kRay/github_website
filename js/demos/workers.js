/**
 * Web Workers Demo — Mandelbrot Set Generator
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('workers-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>🧮 Mandelbrot Set (Web Worker)</h3>
            <p>Heavy fractal computation runs in a Web Worker, keeping the UI responsive. Click to zoom in.</p>
            <div class="demo-controls">
                <label>Iterations: <input type="range" id="mandel-iter" min="50" max="1000" step="50" value="200"></label>
                <span id="mandel-iter-val">200</span>
                <button class="btn btn-sm btn-primary" id="mandel-render">Render</button>
                <button class="btn btn-sm btn-secondary" id="mandel-reset">Reset View</button>
                <span id="mandel-time" style="color:var(--text-muted);font-size:var(--font-size-sm);"></span>
            </div>
            <div class="demo-canvas-wrap" style="cursor:crosshair;">
                <canvas id="mandel-canvas"></canvas>
            </div>
        </div>

        <div class="demo-card">
            <h3>⚡ Worker vs Main Thread</h3>
            <p>Compare running heavy computation on the main thread (blocks UI) vs in a Web Worker (smooth UI).</p>
            <div class="demo-controls">
                <button class="btn btn-sm btn-primary" id="heavy-main">Run on Main Thread</button>
                <button class="btn btn-sm btn-secondary" id="heavy-worker">Run in Worker</button>
                <div class="spinner" id="heavy-spinner" style="display:inline-block;width:20px;height:20px;border:2px solid var(--border-color);border-top-color:var(--neon-primary);border-radius:50%;animation:spin 1s linear infinite;margin-left:var(--space-md);"></div>
            </div>
            <div class="demo-output" id="heavy-output">
                <em>The spinner above should keep spinning if the UI is responsive during computation.</em>
            </div>
        </div>
    `;

    initMandelbrot();
    initHeavyCompare();
}

function initMandelbrot() {
    const canvas = document.getElementById('mandel-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let view = { xMin: -2.5, xMax: 1, yMin: -1.25, yMax: 1.25 };
    const iterSlider = document.getElementById('mandel-iter');
    const iterVal = document.getElementById('mandel-iter-val');
    const timeEl = document.getElementById('mandel-time');

    iterSlider?.addEventListener('input', () => {
        iterVal.textContent = iterSlider.value;
    });

    function resize() {
        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
    }
    resize();

    // Create worker from inline code (avoids needing a separate file on all browsers)
    const workerCode = `
        self.onmessage = function(e) {
            const { width, height, xMin, xMax, yMin, yMax, maxIter } = e.data;
            const pixels = new Uint8ClampedArray(width * height * 4);

            for (let py = 0; py < height; py++) {
                for (let px = 0; px < width; px++) {
                    const x0 = xMin + (px / width) * (xMax - xMin);
                    const y0 = yMin + (py / height) * (yMax - yMin);

                    let x = 0, y = 0, iter = 0;
                    while (x * x + y * y <= 4 && iter < maxIter) {
                        const tmp = x * x - y * y + x0;
                        y = 2 * x * y + y0;
                        x = tmp;
                        iter++;
                    }

                    const idx = (py * width + px) * 4;
                    if (iter === maxIter) {
                        pixels[idx] = pixels[idx+1] = pixels[idx+2] = 0;
                    } else {
                        const t = iter / maxIter;
                        pixels[idx] = Math.floor(9 * (1-t) * t * t * t * 255);
                        pixels[idx+1] = Math.floor(15 * (1-t) * (1-t) * t * t * 255);
                        pixels[idx+2] = Math.floor(8.5 * (1-t) * (1-t) * (1-t) * t * 255);
                    }
                    pixels[idx+3] = 255;
                }
            }

            self.postMessage({ pixels, width, height });
        };
    `;

    let worker = null;

    function createWorker() {
        const blob = new Blob([workerCode], { type: 'application/javascript' });
        const url = URL.createObjectURL(blob);
        worker = new Worker(url);
        worker.onmessage = (e) => {
            const { pixels, width, height } = e.data;
            const imageData = new ImageData(pixels, width, height);
            ctx.putImageData(imageData, 0, 0);
            const elapsed = performance.now() - renderStart;
            timeEl.textContent = `Rendered in ${elapsed.toFixed(0)}ms`;
        };
    }

    let renderStart = 0;

    function render() {
        resize();
        if (!worker) createWorker();
        renderStart = performance.now();
        worker.postMessage({
            width: canvas.width,
            height: canvas.height,
            xMin: view.xMin,
            xMax: view.xMax,
            yMin: view.yMin,
            yMax: view.yMax,
            maxIter: parseInt(iterSlider?.value || 200)
        });
    }

    // Zoom on click
    canvas.addEventListener('click', (e) => {
        const rect = canvas.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;

        const cx = view.xMin + px * (view.xMax - view.xMin);
        const cy = view.yMin + py * (view.yMax - view.yMin);

        const zoomFactor = 0.5;
        const w = (view.xMax - view.xMin) * zoomFactor;
        const h = (view.yMax - view.yMin) * zoomFactor;

        view = {
            xMin: cx - w / 2,
            xMax: cx + w / 2,
            yMin: cy - h / 2,
            yMax: cy + h / 2
        };

        render();
    });

    document.getElementById('mandel-render')?.addEventListener('click', render);
    document.getElementById('mandel-reset')?.addEventListener('click', () => {
        view = { xMin: -2.5, xMax: 1, yMin: -1.25, yMax: 1.25 };
        render();
    });

    // Initial render
    render();
}

function initHeavyCompare() {
    const mainBtn = document.getElementById('heavy-main');
    const workerBtn = document.getElementById('heavy-worker');
    const output = document.getElementById('heavy-output');

    function heavyWork() {
        let sum = 0;
        for (let i = 0; i < 50000000; i++) {
            sum += Math.sqrt(i) * Math.sin(i);
        }
        return sum;
    }

    mainBtn?.addEventListener('click', () => {
        output.innerHTML = '<em>Running on main thread (UI will freeze)...</em>';
        // Use setTimeout to let the message render first
        setTimeout(() => {
            const start = performance.now();
            const result = heavyWork();
            const elapsed = performance.now() - start;
            output.innerHTML = `<span style="color:var(--neon-tertiary)">Main thread blocked for ${elapsed.toFixed(0)}ms</span><br>Result: ${result.toFixed(4)}<br><em>Notice the spinner stopped during computation!</em>`;
        }, 50);
    });

    workerBtn?.addEventListener('click', () => {
        output.innerHTML = '<em>Running in Web Worker (UI stays responsive)...</em>';
        const code = `
            self.onmessage = function() {
                let sum = 0;
                for (let i = 0; i < 50000000; i++) {
                    sum += Math.sqrt(i) * Math.sin(i);
                }
                self.postMessage({ result: sum });
            };
        `;
        const blob = new Blob([code], { type: 'application/javascript' });
        const worker = new Worker(URL.createObjectURL(blob));
        const start = performance.now();

        worker.onmessage = (e) => {
            const elapsed = performance.now() - start;
            output.innerHTML = `<span style="color:var(--neon-green)">Worker completed in ${elapsed.toFixed(0)}ms (UI never blocked!)</span><br>Result: ${e.data.result.toFixed(4)}<br><em>The spinner kept spinning smoothly!</em>`;
            worker.terminate();
        };
        worker.postMessage(null);
    });
}
