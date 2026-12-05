const OWNER_LOGIN_URL = `${SUPABASE_CONFIG.SUPABASE_URL}/functions/v1/owner-login`;
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
});
