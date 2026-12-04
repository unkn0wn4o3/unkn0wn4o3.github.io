// Initialize Supabase Client
const supabase = window.supabase.createClient(
    SUPABASE_CONFIG.SUPABASE_URL,
    SUPABASE_CONFIG.SUPABASE_ANON_KEY
);

document.addEventListener('DOMContentLoaded', () => {
    const tabPublic = document.getElementById('tab-public');
    const tabPrivate = document.getElementById('tab-private');
    const viewPublic = document.getElementById('public-view');
    const viewPrivate = document.getElementById('private-view');

    tabPublic.addEventListener('click', () => {
        tabPublic.classList.add('active');
        tabPrivate.classList.remove('active');
        viewPublic.classList.remove('hidden');
        viewPrivate.classList.add('hidden');
    });

    tabPrivate.addEventListener('click', () => {
        tabPrivate.classList.add('active');
        tabPublic.classList.remove('active');
        viewPrivate.classList.remove('hidden');
        viewPublic.classList.add('hidden');
    });

    const filterChips = document.querySelectorAll('.filter-chip');
    filterChips.forEach(chip => {
        chip.addEventListener('click', () => {
            filterChips.forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
        });
    });

    const openLoginBtn = document.getElementById('open-login-btn');
    const closeLoginBtn = document.getElementById('close-login-btn');
    const loginModal = document.getElementById('login-modal');

    if (openLoginBtn) openLoginBtn.addEventListener('click', () => loginModal.classList.remove('hidden'));
    if (closeLoginBtn) closeLoginBtn.addEventListener('click', () => loginModal.classList.add('hidden'));

    window.addEventListener('click', (e) => {
        if (e.target === loginModal) loginModal.classList.add('hidden');
    });
});
