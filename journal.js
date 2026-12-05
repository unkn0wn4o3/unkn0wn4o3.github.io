// Digital Journal 2.0 — Theme 04: Dark Amber / Warm Espresso
// Clean client controller with Supabase Edge Function auth, session restore & logout

const OWNER_LOGIN_URL = `${SUPABASE_CONFIG.SUPABASE_URL}/functions/v1/owner-login`;
const STORAGE_KEY = 'unknown403_archive_v2_entries';

const supabaseClient = (window.supabase && window.SUPABASE_CONFIG)
    ? window.supabase.createClient(SUPABASE_CONFIG.SUPABASE_URL, SUPABASE_CONFIG.SUPABASE_ANON_KEY)
    : null;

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
        description: 'built a dedicated space for personal lore, project drops & random brain waves. warm espresso aesthetic, zero corporate cringe.'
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
        title: '3am brain dump that actually made sense',
        date: '2026-11-15',
        category: 'Personal',
        visibility: 'private',
        featured: false,
        tags: ['3am', 'private', 'thoughts'],
        link: '',
        image: '',
        description: 'locked inside the vault so only owner mode can peep this one.'
    }
];

let entries = [];
let isOwnerUnlocked = false;
let activeSection = 'overview';
let activeCategory = 'All';
let searchQuery = '';

function loadEntries() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            entries = [...DEFAULT_ENTRIES];
            saveEntries();
            return;
        }
        const parsed = JSON.parse(raw);
        entries = Array.isArray(parsed) && parsed.length ? parsed : [...DEFAULT_ENTRIES];
    } catch (_) {
        entries = [...DEFAULT_ENTRIES];
    }
}

function saveEntries() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch (_) {
        // Ignore storage quota issues
    }
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function openEntryModal(entryId = '') {
    const editorModal = document.getElementById('editor-modal')
        || document.getElementById('entry-modal')
        || document.getElementById('journal-editor-modal');
    const editorForm = document.getElementById('journal-editor-form');

    if (editorForm) {
        editorForm.reset();
    }

    const setVal = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.value = val;
    };

    if (entryId) {
        const target = entries.find((item) => item.id === entryId);
        if (target) {
            setVal('entry-id', target.id);
            setVal('entry-title', target.title || '');
            setVal('entry-date', target.date || '');
            setVal('entry-category', target.category || 'Projects');
            setVal('entry-visibility', target.visibility || 'public');
            setVal('entry-tags', Array.isArray(target.tags) ? target.tags.join(', ') : '');
            setVal('entry-link', target.link || '');
            setVal('entry-image', target.image || '');
            setVal('entry-desc', target.description || '');
            const featEl = document.getElementById('entry-featured');
            if (featEl) featEl.checked = Boolean(target.featured);
        }
    } else {
        setVal('entry-id', '');
        const dateEl = document.getElementById('entry-date');
        if (dateEl && !dateEl.value) {
            dateEl.value = new Date().toISOString().slice(0, 10);
        }
    }

    if (editorModal) {
        editorModal.classList.remove('hidden');
        editorModal.classList.add('open');
        if (editorModal.style.display === 'none') {
            editorModal.style.display = 'flex';
        }
    } else {
        switchSection('private');
        const titleInput = document.getElementById('entry-title');
        if (titleInput) titleInput.focus();
    }
}

function closeEntryModal() {
    const editorModal = document.getElementById('editor-modal')
        || document.getElementById('entry-modal')
        || document.getElementById('journal-editor-modal');
    if (editorModal) {
        editorModal.classList.add('hidden');
        editorModal.classList.remove('open');
    }
}

window.openEntryModal = openEntryModal;
window.closeEntryModal = closeEntryModal;

function getVisibleEntries() {
    return entries.filter((item) => {
        if (item.visibility === 'private' && !isOwnerUnlocked) {
            return false;
        }
        if (activeCategory && activeCategory !== 'All' && item.category !== activeCategory) {
            return false;
        }
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            const haystack = [
                item.title,
                item.category,
                item.description,
                Array.isArray(item.tags) ? item.tags.join(' ') : ''
            ].join(' ').toLowerCase();
            if (!haystack.includes(q)) return false;
        }
        return true;
    });
}

function updateStats() {
    const publicCount = entries.filter((e) => e.visibility === 'public').length;
    const totalCount = isOwnerUnlocked ? entries.length : publicCount;
    const statTotal = document.getElementById('stat-total');
    const statProjects = document.getElementById('stat-projects');
    const statFeatured = document.getElementById('stat-featured');

    if (statTotal) statTotal.textContent = String(totalCount).padStart(3, '0');
    if (statProjects) {
        const projCount = entries.filter((e) => e.category === 'Projects' && (e.visibility === 'public' || isOwnerUnlocked)).length;
        statProjects.textContent = String(projCount).padStart(3, '0');
    }
    if (statFeatured) {
        const featCount = entries.filter((e) => e.featured && (e.visibility === 'public' || isOwnerUnlocked)).length;
        statFeatured.textContent = String(featCount).padStart(3, '0');
    }
}

function renderEntryCard(item) {
    const tagsHtml = Array.isArray(item.tags) && item.tags.length
        ? `<div class="entry-tags">${item.tags.map((t) => `<span class="tag-pill">#${escapeHtml(t)}</span>`).join('')}</div>`
        : '';
    const linkHtml = item.link
        ? `<a href="${escapeHtml(item.link)}" class="entry-link">open link &rarr;</a>`
        : '';
    const lockBadge = item.visibility === 'private'
        ? `<span class="badge-private">private 🔒</span>`
        : `<span class="badge-public">public</span>`;

    return `
        <article class="entry-card ${item.featured ? 'featured' : ''}" data-id="${escapeHtml(item.id)}">
            <div class="entry-meta">
                <span>${escapeHtml(item.date || '')}</span>
                <span>•</span>
                <span>${escapeHtml(item.category || 'General')}</span>
                ${lockBadge}
            </div>
            <h3 class="entry-title">${escapeHtml(item.title || 'untitled log')}</h3>
            <p class="entry-desc">${escapeHtml(item.description || '')}</p>
            ${tagsHtml}
            ${linkHtml ? `<div class="entry-actions">${linkHtml}</div>` : ''}
        </article>
    `;
}

function renderOverview() {
    const container = document.getElementById('featured-entries') || document.getElementById('overview-featured');
    if (!container) return;
    const visible = getVisibleEntries();
    const featured = visible.filter((e) => e.featured);
    const list = featured.length ? featured : visible.slice(0, 2);
    container.innerHTML = list.length
        ? list.map(renderEntryCard).join('')
        : `<p class="empty-state">no matching logs found rn bestie.</p>`;
}

function renderTimeline() {
    const container = document.getElementById('timeline-list') || document.getElementById('timeline-entries');
    if (!container) return;
    const sorted = [...getVisibleEntries()].sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
    container.innerHTML = sorted.length
        ? sorted.map(renderEntryCard).join('')
        : `<p class="empty-state">nothing matches that filter yet.</p>`;
}

function renderCategories() {
    const container = document.getElementById('category-entries') || document.getElementById('categories-list');
    if (!container) return;
    const visible = getVisibleEntries();
    container.innerHTML = visible.length
        ? visible.map(renderEntryCard).join('')
        : `<p class="empty-state">zero entries in this vibe check.</p>`;
}

function renderOwnerList() {
    const container = document.getElementById('owner-entries-list') || document.getElementById('vault-entries-list');
    if (!container) return;
    if (!isOwnerUnlocked) {
        container.innerHTML = '';
        return;
    }
    container.innerHTML = entries.map((item) => `
        <div class="owner-entry-row" data-id="${escapeHtml(item.id)}">
            <div>
                <strong>${escapeHtml(item.title)}</strong>
                <span class="mono-meta"> [${escapeHtml(item.visibility)} • ${escapeHtml(item.category)}]</span>
            </div>
            <div class="owner-row-actions">
                <button type="button" class="btn-edit-entry" data-edit-id="${escapeHtml(item.id)}">edit</button>
                <button type="button" class="btn-delete-entry" data-delete-id="${escapeHtml(item.id)}">delete</button>
            </div>
        </div>
    `).join('');
}

function syncVaultVisibility() {
    const lockedBox = document.getElementById('private-locked-box');
    const unlockedBox = document.getElementById('private-unlocked-box');
    const authModal = document.getElementById('auth-modal');

    if (isOwnerUnlocked) {
        if (lockedBox) lockedBox.classList.add('hidden');
        if (unlockedBox) unlockedBox.classList.remove('hidden');
        if (authModal) authModal.classList.add('hidden');
    } else {
        if (lockedBox) lockedBox.classList.remove('hidden');
        if (unlockedBox) unlockedBox.classList.add('hidden');
    }

    updateStats();
    renderOverview();
    renderTimeline();
    renderCategories();
    renderOwnerList();
}

function normalizeSectionName(rawName = '') {
    const cleaned = String(rawName).trim().toLowerCase();
    if (cleaned === 'settings' || cleaned === 'backups') return 'backups';
    return cleaned;
}

function switchSection(sectionName) {
    const targetKey = normalizeSectionName(sectionName);
    if (!targetKey) return;
    activeSection = targetKey;

    const sections = document.querySelectorAll('[data-section], [data-tab-panel], .journal-section, .archive-section, .tab-panel, .section-panel');
    sections.forEach((sec) => {
        const rawKey = sec.getAttribute('data-section')
            || sec.getAttribute('data-tab-panel')
            || sec.id.replace(/^(section-|tab-panel-|panel-)/, '');
        const key = normalizeSectionName(rawKey);
        if (!key) return;
        if (key === targetKey) {
            sec.classList.remove('hidden');
            sec.classList.add('active');
            if (sec.style.display === 'none') sec.style.display = '';
        } else {
            sec.classList.add('hidden');
            sec.classList.remove('active');
        }
    });

    const navBtns = document.querySelectorAll('[data-tab], [data-nav], .nav-pill, .nav-tab, .section-tab');
    navBtns.forEach((btn) => {
        const rawTarget = btn.getAttribute('data-tab')
            || btn.getAttribute('data-nav')
            || btn.getAttribute('data-section')
            || btn.dataset.target
            || '';
        const btnKey = normalizeSectionName(rawTarget);
        if (!btnKey) return;
        if (btnKey === targetKey) {
            btn.classList.add('active');
            btn.setAttribute('aria-selected', 'true');
        } else {
            btn.classList.remove('active');
            btn.setAttribute('aria-selected', 'false');
        }
    });
}

window.switchSection = switchSection;

async function signInWithEdgeFunction(username, password) {
    if (!supabaseClient) {
        throw new Error("Supabase client isn't initialized bestie.");
    }

    const res = await fetch(OWNER_LOGIN_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'apikey': SUPABASE_CONFIG.SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_CONFIG.SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
            username: username.trim().toLowerCase(),
            password
        })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(data.error || 'Invalid username or password.');
    }

    if (!data.access_token || !data.refresh_token) {
        throw new Error('Login response missing session tokens.');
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

async function restoreSession() {
    if (!supabaseClient || !supabaseClient.auth) {
        isOwnerUnlocked = false;
        syncVaultVisibility();
        return;
    }

    try {
        const { data, error } = await supabaseClient.auth.getSession();
        if (error) {
            console.warn('Session check failed:', error.message);
            isOwnerUnlocked = false;
        } else {
            isOwnerUnlocked = Boolean(data && data.session);
        }
    } catch (_) {
        isOwnerUnlocked = false;
    }

    syncVaultVisibility();
}

async function signOutOwner() {
    if (supabaseClient && supabaseClient.auth) {
        try {
            await supabaseClient.auth.signOut();
        } catch (_) {
            // Still lock UI locally
        }
    }
    isOwnerUnlocked = false;
    syncVaultVisibility();
}

window.signOutOwner = signOutOwner;

document.addEventListener('DOMContentLoaded', async () => {
    loadEntries();

    // Navigation buttons supporting both data-tab and data-nav
    document.querySelectorAll('[data-tab], [data-nav], .nav-pill').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const target = btn.getAttribute('data-tab')
                || btn.getAttribute('data-nav')
                || btn.getAttribute('data-section')
                || btn.dataset.target;
            if (target) switchSection(target);
        });
    });

    // Category filter chips
    document.querySelectorAll('[data-category]').forEach((chip) => {
        chip.addEventListener('click', () => {
            activeCategory = chip.getAttribute('data-category') || 'All';
            document.querySelectorAll('[data-category]').forEach((c) => c.classList.remove('active'));
            chip.classList.add('active');
            renderOverview();
            renderTimeline();
            renderCategories();
        });
    });

    // Search input
    const searchInput = document.getElementById('journal-search') || document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value.trim();
            renderOverview();
            renderTimeline();
            renderCategories();
        });
    }

    // Auth & editor modal controls
    const authModal = document.getElementById('auth-modal');
    const readerModal = document.getElementById('reader-modal');
    const editorModal = document.getElementById('editor-modal')
        || document.getElementById('entry-modal')
        || document.getElementById('journal-editor-modal');
    const openAuthBtn = document.getElementById('open-auth-modal-btn');
    const closeAuthBtn = document.getElementById('close-auth-btn');
    const closeReaderBtn = document.getElementById('close-reader-btn');
    const closeEditorBtn = document.getElementById('close-editor-btn') || document.getElementById('close-entry-btn');

    if (openAuthBtn && authModal) {
        openAuthBtn.addEventListener('click', () => authModal.classList.remove('hidden'));
    }
    if (closeAuthBtn && authModal) {
        closeAuthBtn.addEventListener('click', () => authModal.classList.add('hidden'));
    }
    if (closeReaderBtn && readerModal) {
        closeReaderBtn.addEventListener('click', () => readerModal.classList.add('hidden'));
    }
    if (closeEditorBtn) {
        closeEditorBtn.addEventListener('click', () => closeEntryModal());
    }

    window.addEventListener('click', (e) => {
        if (authModal && e.target === authModal) authModal.classList.add('hidden');
        if (readerModal && e.target === readerModal) readerModal.classList.add('hidden');
        if (editorModal && e.target === editorModal) closeEntryModal();
    });

    // Owner login form
    const loginForm = document.getElementById('owner-login-form');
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

            const usernameInput = document.getElementById('auth-username');
            const passwordInput = document.getElementById('auth-password');
            const username = usernameInput ? usernameInput.value : '';
            const password = passwordInput ? passwordInput.value : '';

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'signing in...';
            }

            try {
                await signInWithEdgeFunction(username, password);
                isOwnerUnlocked = true;
                loginForm.reset();
                syncVaultVisibility();
            } catch (err) {
                setLoginError(err.message || "Couldn't sign in rn.");
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'sign in';
                }
            }
        });
    }

    // Logout button if present
    const logoutBtn = document.getElementById('owner-logout-btn') || document.getElementById('logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
            await signOutOwner();
        });
    }

    // Editor form submit (create & edit)
    const editorForm = document.getElementById('journal-editor-form');
    if (editorForm) {
        editorForm.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!isOwnerUnlocked) {
                alert('Unlock owner mode first bestie.');
                return;
            }

            const existingIdEl = document.getElementById('entry-id');
            const existingId = existingIdEl ? existingIdEl.value.trim() : '';
            const titleEl = document.getElementById('entry-title');
            const dateEl = document.getElementById('entry-date');
            const categoryEl = document.getElementById('entry-category');
            const visibilityEl = document.getElementById('entry-visibility');
            const tagsEl = document.getElementById('entry-tags');
            const linkEl = document.getElementById('entry-link');
            const imageEl = document.getElementById('entry-image');
            const descEl = document.getElementById('entry-desc');
            const featuredEl = document.getElementById('entry-featured');

            const record = {
                id: existingId || `entry-${Date.now()}`,
                title: titleEl ? titleEl.value.trim() : 'untitled log',
                date: dateEl && dateEl.value ? dateEl.value : new Date().toISOString().slice(0, 10),
                category: categoryEl ? categoryEl.value : 'Projects',
                visibility: visibilityEl ? visibilityEl.value : 'public',
                tags: tagsEl ? tagsEl.value.split(',').map((s) => s.trim()).filter(Boolean) : [],
                link: linkEl ? linkEl.value.trim() : '',
                image: imageEl ? imageEl.value.trim() : '',
                description: descEl ? descEl.value.trim() : '',
                featured: featuredEl ? Boolean(featuredEl.checked) : false
            };

            if (existingId) {
                entries = entries.map((item) => (item.id === existingId ? record : item));
            } else {
                entries.unshift(record);
            }

            saveEntries();
            editorForm.reset();
            if (existingIdEl) existingIdEl.value = '';
            closeEntryModal();
            updateStats();
            renderOverview();
            renderTimeline();
            renderCategories();
            renderOwnerList();
        });
    }

    // Owner edit/delete delegation
    const ownerListEl = document.getElementById('owner-entries-list') || document.getElementById('vault-entries-list');
    if (ownerListEl) {
        ownerListEl.addEventListener('click', (e) => {
            if (!isOwnerUnlocked) return;
            const editId = e.target.getAttribute('data-edit-id');
            const deleteId = e.target.getAttribute('data-delete-id');

            if (editId) {
                openEntryModal(editId);
            } else if (deleteId) {
                entries = entries.filter((item) => item.id !== deleteId);
                saveEntries();
                updateStats();
                renderOverview();
                renderTimeline();
                renderCategories();
                renderOwnerList();
            }
        });
    }

    // Keep UI synced with Supabase auth changes
    if (supabaseClient && supabaseClient.auth && typeof supabaseClient.auth.onAuthStateChange === 'function') {
        supabaseClient.auth.onAuthStateChange((_event, session) => {
            isOwnerUnlocked = Boolean(session);
            syncVaultVisibility();
        });
    }

    await restoreSession();
});