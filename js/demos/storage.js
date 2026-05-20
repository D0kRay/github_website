/**
 * Storage Demo — IndexedDB + LocalStorage CRUD
 */

let isInitialized = false;

export function init() {
    if (isInitialized) return;
    isInitialized = true;

    const container = document.getElementById('storage-content');
    if (!container) return;

    container.innerHTML = `
        <div class="demo-card">
            <h3>💾 LocalStorage</h3>
            <p>Simple key-value storage that persists across sessions (up to ~5MB).</p>
            <div class="demo-controls">
                <input type="text" id="ls-key" placeholder="Key" style="width:120px;">
                <input type="text" id="ls-value" placeholder="Value" style="width:200px;">
                <button class="btn btn-sm btn-primary" id="ls-set">Set</button>
                <button class="btn btn-sm btn-secondary" id="ls-get">Get</button>
                <button class="btn btn-sm btn-secondary" id="ls-del">Delete</button>
                <button class="btn btn-sm btn-secondary" id="ls-clear">Clear All</button>
            </div>
            <div class="demo-output" id="ls-output" style="max-height:200px;">
                <em>Stored items will appear here.</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>🗄️ IndexedDB</h3>
            <p>A full NoSQL database in the browser — supports structured data, indexes, and transactions.</p>
            <div class="demo-controls">
                <input type="text" id="idb-name" placeholder="Name" style="width:150px;">
                <input type="text" id="idb-email" placeholder="Email" style="width:200px;">
                <input type="number" id="idb-age" placeholder="Age" style="width:80px;">
                <button class="btn btn-sm btn-primary" id="idb-add">Add Record</button>
                <button class="btn btn-sm btn-secondary" id="idb-list">List All</button>
                <button class="btn btn-sm btn-secondary" id="idb-clear">Clear DB</button>
            </div>
            <div class="demo-output" id="idb-output" style="max-height:300px;">
                <em>Add records to the IndexedDB database.</em>
            </div>
        </div>

        <div class="demo-card">
            <h3>📊 Storage Quota</h3>
            <p>Check how much storage is available to this origin.</p>
            <div id="quota-info" class="demo-output">
                <em>Loading storage info...</em>
            </div>
        </div>
    `;

    initLocalStorage();
    initIndexedDB();
    initQuota();
}

function initLocalStorage() {
    const keyInput = document.getElementById('ls-key');
    const valInput = document.getElementById('ls-value');
    const output = document.getElementById('ls-output');

    function renderAll() {
        let html = '<table style="width:100%;font-size:var(--font-size-sm);">';
        html += '<tr style="color:var(--neon-primary);"><th style="text-align:left;">Key</th><th style="text-align:left;">Value</th></tr>';
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            // Skip internal keys
            if (key.startsWith('dokray-')) continue;
            const val = localStorage.getItem(key);
            html += `<tr><td>${escapeHtml(key)}</td><td>${escapeHtml(val)}</td></tr>`;
        }
        html += '</table>';
        output.innerHTML = html || '<em>No items stored.</em>';
    }

    document.getElementById('ls-set')?.addEventListener('click', () => {
        const key = keyInput.value.trim();
        const val = valInput.value;
        if (!key) { window.showToast('Enter a key'); return; }
        localStorage.setItem(key, val);
        renderAll();
        window.showToast(`Stored: ${key}`);
    });

    document.getElementById('ls-get')?.addEventListener('click', () => {
        const key = keyInput.value.trim();
        if (!key) { window.showToast('Enter a key'); return; }
        const val = localStorage.getItem(key);
        if (val !== null) {
            valInput.value = val;
            window.showToast(`Found: ${key} = ${val}`);
        } else {
            window.showToast('Key not found');
        }
    });

    document.getElementById('ls-del')?.addEventListener('click', () => {
        const key = keyInput.value.trim();
        if (!key) return;
        localStorage.removeItem(key);
        renderAll();
        window.showToast(`Deleted: ${key}`);
    });

    document.getElementById('ls-clear')?.addEventListener('click', () => {
        const theme = localStorage.getItem('dokray-theme');
        localStorage.clear();
        if (theme) localStorage.setItem('dokray-theme', theme);
        renderAll();
        window.showToast('LocalStorage cleared');
    });

    renderAll();
}

function initIndexedDB() {
    const output = document.getElementById('idb-output');
    let db = null;

    const request = indexedDB.open('DokrayDemoDB', 1);

    request.onupgradeneeded = (e) => {
        db = e.target.result;
        if (!db.objectStoreNames.contains('contacts')) {
            const store = db.createObjectStore('contacts', { keyPath: 'id', autoIncrement: true });
            store.createIndex('name', 'name', { unique: false });
            store.createIndex('email', 'email', { unique: true });
        }
    };

    request.onsuccess = (e) => {
        db = e.target.result;
        listRecords();
    };

    request.onerror = () => {
        output.innerHTML = '<span style="color:var(--neon-tertiary)">Failed to open IndexedDB.</span>';
    };

    document.getElementById('idb-add')?.addEventListener('click', () => {
        if (!db) return;
        const name = document.getElementById('idb-name').value.trim();
        const email = document.getElementById('idb-email').value.trim();
        const age = parseInt(document.getElementById('idb-age').value) || 0;

        if (!name || !email) { window.showToast('Name and email required'); return; }

        const tx = db.transaction('contacts', 'readwrite');
        const store = tx.objectStore('contacts');
        store.add({ name, email, age, created: new Date().toISOString() });

        tx.oncomplete = () => {
            window.showToast('Record added!');
            document.getElementById('idb-name').value = '';
            document.getElementById('idb-email').value = '';
            document.getElementById('idb-age').value = '';
            listRecords();
        };
        tx.onerror = () => {
            window.showToast('Error: email might already exist');
        };
    });

    document.getElementById('idb-list')?.addEventListener('click', listRecords);

    document.getElementById('idb-clear')?.addEventListener('click', () => {
        if (!db) return;
        const tx = db.transaction('contacts', 'readwrite');
        tx.objectStore('contacts').clear();
        tx.oncomplete = () => {
            window.showToast('Database cleared');
            listRecords();
        };
    });

    function listRecords() {
        if (!db) return;
        const tx = db.transaction('contacts', 'readonly');
        const store = tx.objectStore('contacts');
        const request = store.getAll();

        request.onsuccess = () => {
            const records = request.result;
            if (records.length === 0) {
                output.innerHTML = '<em>No records. Add some data above.</em>';
                return;
            }
            let html = '<table style="width:100%;font-size:var(--font-size-sm);">';
            html += '<tr style="color:var(--neon-primary);"><th>ID</th><th>Name</th><th>Email</th><th>Age</th><th>Actions</th></tr>';
            records.forEach(r => {
                html += `<tr>
                    <td>${r.id}</td>
                    <td>${escapeHtml(r.name)}</td>
                    <td>${escapeHtml(r.email)}</td>
                    <td>${r.age || '-'}</td>
                    <td><button class="btn btn-sm" style="color:var(--neon-tertiary);font-size:0.7rem;" data-idb-del="${r.id}">Delete</button></td>
                </tr>`;
            });
            html += '</table>';
            output.innerHTML = html;

            // Delete buttons
            output.querySelectorAll('[data-idb-del]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = parseInt(btn.dataset.idbDel);
                    const tx = db.transaction('contacts', 'readwrite');
                    tx.objectStore('contacts').delete(id);
                    tx.oncomplete = () => listRecords();
                });
            });
        };
    }
}

async function initQuota() {
    const el = document.getElementById('quota-info');
    if (!el) return;

    if ('storage' in navigator && 'estimate' in navigator.storage) {
        const est = await navigator.storage.estimate();
        const used = (est.usage / 1024 / 1024).toFixed(2);
        const total = (est.quota / 1024 / 1024).toFixed(0);
        const pct = ((est.usage / est.quota) * 100).toFixed(2);

        el.innerHTML = `
            <div style="margin-bottom:var(--space-sm);">
                <div style="background:var(--bg-tertiary);border-radius:var(--radius-full);height:20px;overflow:hidden;">
                    <div style="width:${pct}%;height:100%;background:linear-gradient(90deg,var(--neon-primary),var(--neon-secondary));border-radius:var(--radius-full);transition:width 0.5s;"></div>
                </div>
            </div>
            <div><strong>Used:</strong> ${used} MB / ${total} MB (${pct}%)</div>
            <div><strong>Persistent:</strong> ${(await navigator.storage.persisted?.()) ? 'Yes' : 'No'}</div>
        `;
    } else {
        el.innerHTML = '<em>Storage API not available.</em>';
    }
}

function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}
