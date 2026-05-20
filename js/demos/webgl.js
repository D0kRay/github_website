/**
 * WebGL Demo — Raw 3D rendering without libraries
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('webgl-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>🧊 Rotating Cube</h3>
            <p>A 3D cube rendered with raw WebGL shaders — no Three.js, no libraries. Drag to rotate.</p>
            <div class="demo-controls">
                <label>Speed: <input type="range" id="gl-speed" min="0" max="5" step="0.1" value="1"></label>
                <label>Color:
                    <select id="gl-color">
                        <option value="rainbow">Rainbow</option>
                        <option value="neon">Neon</option>
                        <option value="mono">Monochrome</option>
                    </select>
                </label>
                <label><input type="checkbox" id="gl-wireframe"> Wireframe</label>
            </div>
            <div class="demo-canvas-wrap">
                <canvas id="webgl-canvas"></canvas>
            </div>
        </div>

        <div class="demo-card">
            <h3>🌀 Fragment Shader Art</h3>
            <p>Real-time procedural graphics generated entirely in a fragment shader (GPU).</p>
            <div class="demo-controls">
                <label>Shader:
                    <select id="shader-select">
                        <option value="plasma">Plasma</option>
                        <option value="tunnel">Tunnel</option>
                        <option value="voronoi">Voronoi</option>
                    </select>
                </label>
            </div>
            <div class="demo-canvas-wrap">
                <canvas id="shader-canvas"></canvas>
            </div>
        </div>
    `;

    initCube();
    initShaderArt();
}

function initCube() {
    const canvas = document.getElementById('webgl-canvas');
    if (!canvas) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;

    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
        canvas.parentElement.innerHTML = '<p style="padding:2rem;color:#ff006a;">WebGL not supported in this browser.</p>';
        return;
    }

    // Vertex shader
    const vsSource = `
        attribute vec4 aPosition;
        attribute vec4 aColor;
        uniform mat4 uModelView;
        uniform mat4 uProjection;
        varying lowp vec4 vColor;
        void main() {
            gl_Position = uProjection * uModelView * aPosition;
            vColor = aColor;
        }
    `;

    // Fragment shader
    const fsSource = `
        precision mediump float;
        varying lowp vec4 vColor;
        void main() {
            gl_FragColor = vColor;
        }
    `;

    function createShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error(gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    const vs = createShader(gl.VERTEX_SHADER, vsSource);
    const fs = createShader(gl.FRAGMENT_SHADER, fsSource);

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error(gl.getProgramInfoLog(program));
        return;
    }

    // Cube vertices
    const positions = new Float32Array([
        // Front
        -1,-1, 1,  1,-1, 1,  1, 1, 1, -1, 1, 1,
        // Back
        -1,-1,-1, -1, 1,-1,  1, 1,-1,  1,-1,-1,
        // Top
        -1, 1,-1, -1, 1, 1,  1, 1, 1,  1, 1,-1,
        // Bottom
        -1,-1,-1,  1,-1,-1,  1,-1, 1, -1,-1, 1,
        // Right
         1,-1,-1,  1, 1,-1,  1, 1, 1,  1,-1, 1,
        // Left
        -1,-1,-1, -1,-1, 1, -1, 1, 1, -1, 1,-1,
    ]);

    const colors = new Float32Array([
        // Front - cyan
        0,1,1,1, 0,1,1,1, 0,1,1,1, 0,1,1,1,
        // Back - magenta
        0.7,0,1,1, 0.7,0,1,1, 0.7,0,1,1, 0.7,0,1,1,
        // Top - green
        0,1,0.5,1, 0,1,0.5,1, 0,1,0.5,1, 0,1,0.5,1,
        // Bottom - red
        1,0,0.4,1, 1,0,0.4,1, 1,0,0.4,1, 1,0,0.4,1,
        // Right - yellow
        1,0.9,0,1, 1,0.9,0,1, 1,0.9,0,1, 1,0.9,0,1,
        // Left - blue
        0,0.5,1,1, 0,0.5,1,1, 0,0.5,1,1, 0,0.5,1,1,
    ]);

    const indices = new Uint16Array([
        0,1,2, 0,2,3,       // front
        4,5,6, 4,6,7,       // back
        8,9,10, 8,10,11,    // top
        12,13,14, 12,14,15, // bottom
        16,17,18, 16,18,19, // right
        20,21,22, 20,22,23, // left
    ]);

    // Buffers
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const colBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
    gl.bufferData(gl.ARRAY_BUFFER, colors, gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(program, 'aPosition');
    const aCol = gl.getAttribLocation(program, 'aColor');
    const uMV = gl.getUniformLocation(program, 'uModelView');
    const uProj = gl.getUniformLocation(program, 'uProjection');

    // Matrix math (minimal, no library)
    function perspective(fov, aspect, near, far) {
        const f = 1 / Math.tan(fov / 2);
        const nf = 1 / (near - far);
        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (far + near) * nf, -1,
            0, 0, 2 * far * near * nf, 0,
        ]);
    }

    function multiply(a, b) {
        const out = new Float32Array(16);
        for (let i = 0; i < 4; i++) {
            for (let j = 0; j < 4; j++) {
                out[i * 4 + j] = a[i*4]*b[j] + a[i*4+1]*b[4+j] + a[i*4+2]*b[8+j] + a[i*4+3]*b[12+j];
            }
        }
        return out;
    }

    function rotateX(angle) {
        const c = Math.cos(angle), s = Math.sin(angle);
        return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
    }

    function rotateY(angle) {
        const c = Math.cos(angle), s = Math.sin(angle);
        return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
    }

    function translate(x, y, z) {
        return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]);
    }

    let rotX = 0.5, rotY = 0;
    let dragging = false;
    let lastMouse = { x: 0, y: 0 };

    canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastMouse = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        rotY += (e.clientX - lastMouse.x) * 0.01;
        rotX += (e.clientY - lastMouse.y) * 0.01;
        lastMouse = { x: e.clientX, y: e.clientY };
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });

    let t = 0;
    function render() {
        const speed = parseFloat(document.getElementById('gl-speed')?.value || 1);
        if (!dragging) {
            rotY += 0.01 * speed;
        }
        t += 0.016;

        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        gl.viewport(0, 0, canvas.width, canvas.height);

        gl.clearColor(0.04, 0.04, 0.06, 1);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);

        gl.useProgram(program);

        const aspect = canvas.width / canvas.height;
        const proj = perspective(Math.PI / 4, aspect, 0.1, 100);

        const model = multiply(multiply(translate(0, 0, -5), rotateY(rotY)), rotateX(rotX));

        gl.uniformMatrix4fv(uProj, false, proj);
        gl.uniformMatrix4fv(uMV, false, model);

        gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, colBuf);
        gl.enableVertexAttribArray(aCol);
        gl.vertexAttribPointer(aCol, 4, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
        gl.drawElements(gl.TRIANGLES, 36, gl.UNSIGNED_SHORT, 0);

        requestAnimationFrame(render);
    }
    render();
}

function initShaderArt() {
    const canvas = document.getElementById('shader-canvas');
    if (!canvas) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;

    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return;

    const vsSource = `
        attribute vec2 aPosition;
        void main() {
            gl_Position = vec4(aPosition, 0.0, 1.0);
        }
    `;

    const shaders = {
        plasma: `
            precision mediump float;
            uniform float uTime;
            uniform vec2 uResolution;
            void main() {
                vec2 uv = gl_FragCoord.xy / uResolution;
                float v = sin(uv.x * 10.0 + uTime) + sin(uv.y * 10.0 + uTime);
                v += sin((uv.x + uv.y) * 10.0 + uTime * 0.5);
                v += sin(length(uv - 0.5) * 20.0 - uTime * 2.0);
                v = v / 4.0 + 0.5;
                vec3 col = vec3(
                    sin(v * 3.14159 * 2.0) * 0.5 + 0.5,
                    sin(v * 3.14159 * 2.0 + 2.094) * 0.5 + 0.5,
                    sin(v * 3.14159 * 2.0 + 4.189) * 0.5 + 0.5
                );
                gl_FragColor = vec4(col, 1.0);
            }
        `,
        tunnel: `
            precision mediump float;
            uniform float uTime;
            uniform vec2 uResolution;
            void main() {
                vec2 uv = (gl_FragCoord.xy - uResolution * 0.5) / min(uResolution.x, uResolution.y);
                float a = atan(uv.y, uv.x);
                float r = length(uv);
                float t = uTime;
                vec2 tc = vec2(a / 3.14159, 1.0 / r + t * 0.5);
                float v = sin(tc.x * 8.0 + t) * sin(tc.y * 8.0);
                vec3 col = vec3(v * 0.3 + 0.2, v * 0.5, v + 0.5) * (1.0 - r);
                gl_FragColor = vec4(col, 1.0);
            }
        `,
        voronoi: `
            precision mediump float;
            uniform float uTime;
            uniform vec2 uResolution;
            vec2 hash(vec2 p) {
                p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
                return fract(sin(p) * 43758.5453);
            }
            void main() {
                vec2 uv = gl_FragCoord.xy / uResolution * 5.0;
                vec2 g = floor(uv);
                vec2 f = fract(uv);
                float minDist = 1.0;
                for (int y = -1; y <= 1; y++) {
                    for (int x = -1; x <= 1; x++) {
                        vec2 neighbor = vec2(float(x), float(y));
                        vec2 point = hash(g + neighbor);
                        point = 0.5 + 0.5 * sin(uTime + 6.2831 * point);
                        float d = length(neighbor + point - f);
                        minDist = min(minDist, d);
                    }
                }
                vec3 col = vec3(0.0, minDist * 0.9, minDist) * 1.5;
                gl_FragColor = vec4(col, 1.0);
            }
        `
    };

    function createShader(type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error(gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }
        return shader;
    }

    // Fullscreen quad
    const quad = new Float32Array([-1,-1, 1,-1, -1,1, 1,1]);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STATIC_DRAW);

    let currentProgram = null;
    let uTime, uRes;

    function buildProgram(shaderName) {
        const fs = shaders[shaderName];
        if (!fs) return;
        const vShader = createShader(gl.VERTEX_SHADER, vsSource);
        const fShader = createShader(gl.FRAGMENT_SHADER, fs);
        if (!vShader || !fShader) return;

        const prog = gl.createProgram();
        gl.attachShader(prog, vShader);
        gl.attachShader(prog, fShader);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

        currentProgram = prog;
        gl.useProgram(prog);
        uTime = gl.getUniformLocation(prog, 'uTime');
        uRes = gl.getUniformLocation(prog, 'uResolution');

        const aPos = gl.getAttribLocation(prog, 'aPosition');
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    }

    buildProgram('plasma');

    document.getElementById('shader-select')?.addEventListener('change', (e) => {
        buildProgram(e.target.value);
    });

    let startTime = performance.now();
    function render() {
        if (!currentProgram) { requestAnimationFrame(render); return; }

        canvas.width = canvas.offsetWidth * 2;
        canvas.height = canvas.offsetHeight * 2;
        gl.viewport(0, 0, canvas.width, canvas.height);

        const time = (performance.now() - startTime) / 1000;
        gl.uniform1f(uTime, time);
        gl.uniform2f(uRes, canvas.width, canvas.height);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        requestAnimationFrame(render);
    }
    render();
}
