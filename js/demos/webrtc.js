/**
 * WebRTC Demo — Peer-to-peer data channel (loopback)
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('webrtc-content');
    if (!container) return;

    const hasRTC = 'RTCPeerConnection' in window;

    container.innerHTML = `
        <div class="demo-card">
            <h3>📡 WebRTC Data Channel</h3>
            <p>${hasRTC ? 'A peer-to-peer data channel between two local connections. Messages travel through WebRTC, not a server.' : '⚠️ WebRTC not supported.'}</p>
            ${hasRTC ? `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-md);">
                <div>
                    <h4 style="color:var(--neon-primary);margin-bottom:var(--space-sm);">Peer A</h4>
                    <input type="text" id="rtc-input-a" placeholder="Type a message..." style="width:100%;margin-bottom:var(--space-sm);">
                    <button class="btn btn-sm btn-primary" id="rtc-send-a">Send →</button>
                    <div class="demo-output" id="rtc-log-a" style="margin-top:var(--space-sm);height:150px;">
                        <em>Messages received here...</em>
                    </div>
                </div>
                <div>
                    <h4 style="color:var(--neon-secondary);margin-bottom:var(--space-sm);">Peer B</h4>
                    <input type="text" id="rtc-input-b" placeholder="Type a message..." style="width:100%;margin-bottom:var(--space-sm);">
                    <button class="btn btn-sm btn-secondary" id="rtc-send-b">← Send</button>
                    <div class="demo-output" id="rtc-log-b" style="margin-top:var(--space-sm);height:150px;">
                        <em>Messages received here...</em>
                    </div>
                </div>
            </div>
            <div class="demo-controls" style="margin-top:var(--space-md);">
                <button class="btn btn-sm btn-primary" id="rtc-connect">Establish Connection</button>
                <span id="rtc-status" style="color:var(--text-muted);font-size:var(--font-size-sm);">Disconnected</span>
            </div>
            ` : ''}
        </div>

        ${hasRTC ? `
        <div class="demo-card">
            <h3>📊 Connection Stats</h3>
            <p>Real-time statistics from the WebRTC peer connection.</p>
            <div id="rtc-stats" class="demo-output">
                <em>Connect peers to see stats.</em>
            </div>
        </div>
        ` : ''}
    `;

    if (hasRTC) initRTC();
}

async function initRTC() {
    const connectBtn = document.getElementById('rtc-connect');
    const sendABtn = document.getElementById('rtc-send-a');
    const sendBBtn = document.getElementById('rtc-send-b');
    const inputA = document.getElementById('rtc-input-a');
    const inputB = document.getElementById('rtc-input-b');
    const logA = document.getElementById('rtc-log-a');
    const logB = document.getElementById('rtc-log-b');
    const status = document.getElementById('rtc-status');
    const statsEl = document.getElementById('rtc-stats');

    let channelA = null;
    let channelB = null;

    connectBtn.addEventListener('click', async () => {
        const config = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
        const pcA = new RTCPeerConnection(config);
        const pcB = new RTCPeerConnection(config);

        // Create data channel on peer A
        channelA = pcA.createDataChannel('chat');
        channelA.onopen = () => {
            status.textContent = '🟢 Connected';
            status.style.color = 'var(--neon-green)';
            logA.innerHTML = '<div style="color:var(--neon-green)">Channel opened!</div>';
            window.showToast('WebRTC peers connected!');
        };
        channelA.onmessage = (e) => {
            logA.innerHTML += `<div><span style="color:var(--neon-secondary)">B:</span> ${escapeHtml(e.data)}</div>`;
            logA.scrollTop = logA.scrollHeight;
        };

        // Peer B receives data channel
        pcB.ondatachannel = (e) => {
            channelB = e.channel;
            channelB.onopen = () => {
                logB.innerHTML = '<div style="color:var(--neon-green)">Channel opened!</div>';
            };
            channelB.onmessage = (e) => {
                logB.innerHTML += `<div><span style="color:var(--neon-primary)">A:</span> ${escapeHtml(e.data)}</div>`;
                logB.scrollTop = logB.scrollHeight;
            };
        };

        // ICE candidates
        pcA.onicecandidate = (e) => {
            if (e.candidate) pcB.addIceCandidate(e.candidate);
        };
        pcB.onicecandidate = (e) => {
            if (e.candidate) pcA.addIceCandidate(e.candidate);
        };

        // Signaling (local, no server needed for loopback)
        const offer = await pcA.createOffer();
        await pcA.setLocalDescription(offer);
        await pcB.setRemoteDescription(offer);

        const answer = await pcB.createAnswer();
        await pcB.setLocalDescription(answer);
        await pcA.setRemoteDescription(answer);

        connectBtn.disabled = true;
        connectBtn.textContent = 'Connected ✓';

        // Stats polling
        setInterval(async () => {
            const stats = await pcA.getStats();
            let html = '';
            stats.forEach(report => {
                if (report.type === 'data-channel') {
                    html += `<div><strong>Messages Sent:</strong> ${report.messagesSent || 0} | <strong>Received:</strong> ${report.messagesReceived || 0}</div>`;
                    html += `<div><strong>Bytes Sent:</strong> ${report.bytesSent || 0} | <strong>Received:</strong> ${report.bytesReceived || 0}</div>`;
                }
                if (report.type === 'candidate-pair' && report.state === 'succeeded') {
                    html += `<div><strong>RTT:</strong> ${report.currentRoundTripTime ? (report.currentRoundTripTime * 1000).toFixed(1) + 'ms' : 'N/A'}</div>`;
                }
            });
            if (html && statsEl) statsEl.innerHTML = html;
        }, 1000);
    });

    sendABtn?.addEventListener('click', () => {
        if (!channelA || channelA.readyState !== 'open') {
            window.showToast('Connect peers first!');
            return;
        }
        const msg = inputA.value.trim();
        if (!msg) return;
        channelA.send(msg);
        logA.innerHTML += `<div><span style="color:var(--neon-primary)">Me:</span> ${escapeHtml(msg)}</div>`;
        logA.scrollTop = logA.scrollHeight;
        inputA.value = '';
    });

    sendBBtn?.addEventListener('click', () => {
        if (!channelB || channelB.readyState !== 'open') {
            window.showToast('Connect peers first!');
            return;
        }
        const msg = inputB.value.trim();
        if (!msg) return;
        channelB.send(msg);
        logB.innerHTML += `<div><span style="color:var(--neon-secondary)">Me:</span> ${escapeHtml(msg)}</div>`;
        logB.scrollTop = logB.scrollHeight;
        inputB.value = '';
    });

    // Send on Enter
    inputA?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendABtn.click(); });
    inputB?.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendBBtn.click(); });
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
