// Initialize Supabase Client (Step 8.3 config)
const supabaseClient = (window.supabase && window.SUPABASE_CONFIG)
    ? window.supabase.createClient(SUPABASE_CONFIG.SUPABASE_URL, SUPABASE_CONFIG.SUPABASE_ANON_KEY)
    : null;
const OWNER_LOGIN_URL = `${SUPABASE_CONFIG.SUPABASE_URL}/functions/v1/owner-login`;

async function signInWithEdgeFunction(username, password) {
    if (!supabaseClient) {
        throw new Error("Supabase client isn't initialized bestie.");
    }

    const res = await fetch(OWNER_LOGIN_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "apikey": SUPABASE_CONFIG.SUPABASE_ANON_KEY,
            "Authorization": `Bearer ${SUPABASE_CONFIG.SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
            username: username.trim().toLowerCase(),
            password
        })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || "Invalid username or password.");
    }

    if (!data.access_token || !data.refresh_token) {
        throw new Error("Login response missing session tokens.");
    }

    const { data: sessionData, error: sessionError } = await supabaseClient.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token
    });

    if (sessionError) {
        throw sessionError;
    }

    return sessionData;
}
const STORAGE_KEY = 'unknown403_archive_v2_entries';

const DEFAULT_ENTRIES = [
    {
        id: 'featured-1',
        title: 'the archive 2.0 glow-up',
        date: '2026-12-04',
        category: 'Projects',
        visibility: 'public',
        featured: true,
        tags: ['lore', 'espresso-vibes', 'w'],
        link: 'index.html',
        image: '',
        description: 'built a dedicated space for personal lore, project drops & random brain waves. warm espresso aesthetic, zero corporate cringe, straight vibes.'
    },
    {
        id: 'entry-2',
        title: 'AFTERHOURS era locked in',
        date: '2026-11-28',
        category: 'Projects',
        visibility: 'public',
        featured: false,
        tags: ['music', 'afterhours', 'late-night'],
        link: 'afterhours.html',
        image: '',
        description: 'late night sessions & forest beats. kept the whole vibe atmospheric and smooth.'
    },
    {
        id: 'entry-3',
        title: 'survived another week of overthinking',
        date: '2026-11-15',
        category: 'Memories',
        visibility: 'public',
        featured: false,
        tags: ['real', 'coffee', 'side-quest'],
        link: '',
        image: '',
        description: 'lowkey proud of getting stuff done even when my brain had 47 tabs open.'
    }
];

let entries = loadEntries();
let activeCategory = 'All';
let isOwnerUnlocked = false;

function loadEntries() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ENTRIES));
            return [...DEFAULT_ENTRIES];
        }
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [...DEFAULT_ENTRIES];
    } catch (_) {
        return [...DEFAULT_ENTRIES];
    }
}

function saveEntries() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function escapeHtml(str) {
    return String(str || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function updateDashboard() {
    const publicEntries = entries.filter(e => e.visibility === 'public');
    const projectsCount = entries.filter(e => e.category === 'Projects').length;
    const memoriesCount = entries.filter(e => e.category === 'Memories').length;

    document.getElementById('stat-total').textContent = String(entries.length).padStart(3, '0');
    document.getElementById('stat-projects').textContent = String(projectsCount).padStart(3, '0');
    document.getElementById('stat-memories').textContent = String(memoriesCount).padStart(3, '0');
}

function renderCard(entry, showOwnerControls = false) {
    const tagsHtml = (entry.tags || [])
        .filter(Boolean)
        .map(t => `<span class="tag-pill">#${escapeHtml(t.trim())}</span>`)
        .join('');

    const visBadge = `<span class="badge-amber">${escapeHtml(entry.visibility)}</span>`;
    const linkHtml = entry.link
        ? `<a href="${escapeHtml(entry.link)}" class="text-link-btn" style="margin-left:10px;">open link &rarr;</a>`
        : '';

    const ownerButtons = showOwnerControls
        ? `<div class="card-actions">
             <div>
               <button class="btn-ghost" onclick="editEntry('${entry.id}')">edit</button>
               <button class="btn-ghost" onclick="deleteEntry('${entry.id}')">delete</button>
             </div>
             <button class="text-link-btn" onclick="openEntryModal('${entry.id}')">view full &rarr;</button>
           </div>`
        : `<div class="card-actions">
             <button class="text-link-btn" onclick="openEntryModal('${entry.id}')">read entry &rarr;</button>
             ${linkHtml}
           </div>`;

    return `
        <article class="entry-item">
            <div class="card-top-row">
                <span class="mono-meta">${escapeHtml(entry.date)} • ${escapeHtml(entry.category)}</span>
                ${visBadge}
            </div>
            <h3 class="entry-item-title">${escapeHtml(entry.title)}</h3>
            <p class="body-copy">${escapeHtml(entry.description)}</p>
            <div class="entry-tags">${tagsHtml}</div>
            ${ownerButtons}
        </article>
    `;
}

function renderTimeline() {
    const query = (document.getElementById('search-input').value || '').toLowerCase().trim();
    const sortOrder = document.getElementById('sort-order').value;
    const yearFilter = document.getElementById('year-filter').value;

    let filtered = entries.filter(e => {
        if (!isOwnerUnlocked && e.visibility !== 'public') return false;
        if (yearFilter !== 'all' && !String(e.date || '').startsWith(yearFilter)) return false;
        if (!query) return true;
        const hay = `${e.title} ${e.description} ${e.category} ${(e.tags || []).join(' ')}`.toLowerCase();
        return hay.includes(query);
    });

    filtered.sort((a, b) => {
        return sortOrder === 'newest'
            ? String(b.date).localeCompare(String(a.date))
            : String(a.date).localeCompare(String(b.date));
    });

    const container = document.getElementById('timeline-list');
    if (!filtered.length) {
        container.innerHTML = `<div class="vault-card"><p class="body-copy">nothing matched that search bestie. try another word.</p></div>`;
        return;
    }
    container.innerHTML = filtered.map(e => renderCard(e, false)).join('');
}

function renderCategories() {
    const filtered = entries.filter(e => {
        if (!isOwnerUnlocked && e.visibility !== 'public') return false;
        if (activeCategory === 'All') return true;
        return e.category === activeCategory;
    });

    const container = document.getElementById('category-results');
    if (!filtered.length) {
        container.innerHTML = `<div class="vault-card"><p class="body-copy">no entries in this vibe yet.</p></div>`;
        return;
    }
    container.innerHTML = filtered.map(e => renderCard(e, false)).join('');
}

function renderOwnerList() {
    const container = document.getElementById('owner-entries-list');
    container.innerHTML = entries.map(e => renderCard(e, true)).join('');
}

function openEntryModal(id) {
    const item = entries.find(e => e.id === id);
    if (!item) return;
    const modal = document.getElementById('reader-modal');
    const content = document.getElementById('reader-content');
    const imgHtml = item.image
        ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" style="max-width:100%;border-radius:8px;margin:14px 0;">`
        : '';

    content.innerHTML = `
        <div class="mono-meta" style="margin-bottom:8px;">${escapeHtml(item.date)} • ${escapeHtml(item.category)} • ${escapeHtml(item.visibility)}</div>
        <h2 style="font-size:1.6rem;margin-bottom:10px;">${escapeHtml(item.title)}</h2>
        ${imgHtml}
        <p class="body-copy" style="white-space:pre-line;">${escapeHtml(item.description)}</p>
    `;
    modal.classList.remove('hidden');
}

function editEntry(id) {
    const item = entries.find(e => e.id === id);
    if (!item) return;
    document.getElementById('entry-id').value = item.id;
    document.getElementById('entry-title').value = item.title;
    document.getElementById('entry-date').value = item.date;
    document.getElementById('entry-category').value = item.category;
    document.getElementById('entry-visibility').value = item.visibility;
    document.getElementById('entry-tags').value = (item.tags || []).join(', ');
    document.getElementById('entry-link').value = item.link || '';
    document.getElementById('entry-image').value = item.image || '';
    document.getElementById('entry-desc').value = item.description;
    document.getElementById('entry-featured').checked = Boolean(item.featured);
    document.getElementById('editor-mode-label').textContent = 'editing entry';
}

function deleteEntry(id) {
    if (!confirm('fr delete this entry? cannot undo unless u got a backup.')) return;
    entries = entries.filter(e => e.id !== id);
    saveEntries();
    updateDashboard();
    renderTimeline();
    renderCategories();
    renderOwnerList();
}

document.addEventListener('DOMContentLoaded', () => {
    // Tab switching
    const pills = document.querySelectorAll('.nav-pill');
    const panels = document.querySelectorAll('.panel-section');

    function switchTab(tabName) {
        pills.forEach(p => p.classList.toggle('active', p.dataset.tab === tabName));
        panels.forEach(sec => sec.classList.toggle('hidden', sec.id !== `tab-${tabName}`));
    }

    pills.forEach(pill => {
        pill.addEventListener('click', () => switchTab(pill.dataset.tab));
    });

    document.getElementById('quick-new-entry-btn').addEventListener('click', () => {
        switchTab('private');
        if (!isOwnerUnlocked) {
            document.getElementById('auth-modal').classList.remove('hidden');
        }
    });

    // Category chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeCategory = chip.dataset.cat;
            renderCategories();
        });
    });

    // Search & filters
    document.getElementById('search-input').addEventListener('input', renderTimeline);
    document.getElementById('sort-order').addEventListener('change', renderTimeline);
    document.getElementById('year-filter').addEventListener('change', renderTimeline);

    // Modals
    const authModal = document.getElementById('auth-modal');
    const readerModal = document.getElementById('reader-modal');

    document.getElementById('open-auth-modal-btn').addEventListener('click', () => authModal.classList.remove('hidden'));
    document.getElementById('close-auth-btn').addEventListener('click', () => authModal.classList.add('hidden'));
    document.getElementById('close-reader-btn').addEventListener('click', () => readerModal.classList.add('hidden'));

    window.addEventListener('click', (e) => {
        if (e.target === authModal) authModal.classList.add('hidden');
        if (e.target === readerModal) readerModal.classList.add('hidden');
    });

    // Owner login form (Step 8.4 hooks full backend auth)
    document.getElementById('const loginForm = document.getElementById('owner-login-form');
const submitBtn = loginForm ? loginForm.querySelector('button[type="submit"]') : null;

function setLoginError(msg) {
    let errEl = document.getElementById('auth-error-msg');
    if (!errEl && loginForm) {
        errEl = document.createElement('p');
        errEl.id = 'auth-error-msg';
        errEl.className = 'mono-meta';
        errEl.style.color = '#e07a5f';
        errEl.style.marginTop = '10px';
        loginForm.appendChild(errEl);
    }
    if (errEl) errEl.textContent = msg || '';
}

if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        setLoginError('');

        const username = document.getElementById('auth-username').value;
        const password = document.getElementById('auth-password').value;

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'signing in...';
        }

        try {
            await signInWithEdgeFunction(username, password);
            isOwnerUnlocked = true;
            loginForm.reset();
            document.getElementById('auth-modal').classList.add('hidden');
            document.getElementById('private-locked-box').classList.add('hidden');
            document.getElementById('private-unlocked-box').classList.remove('hidden');
            renderOwnerList();
            renderTimeline();
            renderCategories();
        } catch (err) {
            setLoginError(err.message || "Couldn't sign in rn.");
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'sign in';
            }
        }
    });
}').addEventListener('submit', (e) => {
        e.preventDefault();
        isOwnerUnlocked = true;
        authModal.classList.add('hidden');
        document.getElementById('private-locked-box').classList.add('hidden');
        document.getElementById('private-unlocked-box').classList.remove('hidden');
        renderOwnerList();
        renderTimeline();
        renderCategories();
    });

    // Editor form submit
    document.getElementById('journal-editor-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const existingId = document.getElementById('entry-id').value;
        const record = {
            id: existingId || `entry-${Date.now()}`,
            title: document.getElementById('entry-title').value.trim(),
            date: document.getElementById('entry-date').value,
            category: document.getElementById('entry-category').value,
            visibility: document.getElementById('entry-visibility').value,
            tags: document.getElementById('entry-tags').value.split(',').map(s => s.trim()).filter(Boolean),
            link: document.getElementById('entry-link').value.trim(),
            image: document.getElementById('entry-image').value.trim(),
            description: document.getElementById('entry-desc').value.trim(),
            featured: document.getElementById('entry-featured').checked
        };

        if (existingId) {
            entries = entries.map(item => item.id === existingId ? record : item);
        } else {
            entries.unshift(record);
        }

        saveEntries();
        document.getElementById('journal-editor-form').reset();
        document.getElementById('entry-id').value = '';
        document.getElementById('editor-mode-label').textContent = 'create new entry';

        updateDashboard();
        renderTimeline();
        renderCategories();
        renderOwnerList();
    });

    document.getElementById('cancel-edit-btn').addEventListener('click', () => {
        document.getElementById('journal-editor-form').reset();
        document.getElementById('entry-id').value = '';
        document.getElementById('editor-mode-label').textContent = 'create new entry';
    });

    // Export / Import JSON backup
    document.getElementById('export-json-btn').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'the-archive-backup.json';
        a.click();
        URL.revokeObjectURL(url);
        document.getElementById('backup-status').textContent = 'exported backup JSON successfully.';
    });

    document.getElementById('import-json-input').addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const imported = JSON.parse(ev.target.result);
                if (!Array.isArray(imported)) throw new Error('invalid format');
                entries = imported;
                saveEntries();
                updateDashboard();
                renderTimeline();
                renderCategories();
                renderOwnerList();
                document.getElementById('backup-status').textContent = 'imported backup successfully bestie!';
            } catch (_) {
                document.getElementById('backup-status').textContent = 'bruh that JSON file was invalid.';
            }
        };
        reader.readAsText(file);
    });

    updateDashboard();
    renderTimeline();
    renderCategories();
});
