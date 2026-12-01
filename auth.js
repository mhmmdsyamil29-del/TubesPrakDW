// =====================================================================
// AUTENTIKASI & PENYIMPANAN DATA (SIMULASI SISI BROWSER)
// PERINGATAN: semua data dan pengecekan peran berjalan di browser, jadi
// bisa diubah oleh pengguna. Untuk produksi, pindahkan ke server.
// =====================================================================
const DB_KEY = 'padelhub_db_v1';
const SESSION_KEY = 'padelhub_session_v1';

// Akun demo. Hapus atau ganti sebelum dipakai di luar demo.
const DEMO_ACCOUNTS = {
    admin: { loginId: 'admin@padelhub.id', password: 'Admin123!' },
    user: { loginId: 'dimas@padelhub.id', password: 'User123!' }
};

let db = null; // { users, openMatches, bookings, settings }

// --- Penyimpanan ---
const memoryStore = {}; // cadangan jika localStorage tidak tersedia

function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return memoryStore[key] ?? null; }
}

function storageSet(key, value) {
    memoryStore[key] = value;
    try { localStorage.setItem(key, value); } catch (e) { /* pakai memoryStore */ }
}

function storageRemove(key) {
    delete memoryStore[key];
    try { localStorage.removeItem(key); } catch (e) { /* abaikan */ }
}

// Lengkapi data dari versi sebelumnya tanpa menghapus akun dan booking
function upgradeDb(data) {
    const defaults = structuredClone(DEFAULT_SETTINGS);
    const saved = data.settings || {};
    data.settings = {
        ...defaults, ...saved,
        prices: { ...defaults.prices, ...saved.prices },
        content: { ...defaults.content, ...saved.content }
    };
    data.users.forEach(u => {
        if (u.level === '-') u.level = 'Intermediate';
        if (u.hand === '-') u.hand = 'Tangan Kanan';
        if (u.side === '-') u.side = 'Right Side (Drive)';
    });
    return data;
}

function readDb() {
    try {
        const data = JSON.parse(storageGet(DB_KEY));
        const valid = data && Array.isArray(data.users) && Array.isArray(data.openMatches) && Array.isArray(data.bookings);
        return valid ? upgradeDb(data) : null;
    } catch (e) {
        return null;
    }
}

function saveDb() {
    storageSet(DB_KEY, JSON.stringify(db));
}

// --- Keamanan dasar ---
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

function toHex(buffer) {
    return Array.from(new Uint8Array(buffer), b => b.toString(16).padStart(2, '0')).join('');
}

function createSalt() {
    return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

async function hashPassword(password, salt) {
    if (!window.crypto || !crypto.subtle) {
        throw new Error('Login membutuhkan HTTPS, localhost, atau file yang dibuka langsung.');
    }
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100000 }, key, 256
    );
    return toHex(bits);
}

// --- Validasi ---
// Email dibuat huruf kecil; nomor HP diseragamkan ke format 08xxxx
function normalizeLoginId(value) {
    const text = value.trim().toLowerCase();
    if (text.includes('@')) return text;
    return text.replace(/[\s\-().]/g, '').replace(/^\+?62/, '0');
}

function isValidLoginId(loginId) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginId) || /^0\d{8,13}$/.test(loginId);
}

function isValidPassword(password) {
    return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

// --- Akun ---
async function createUser({ id, role, name, contact, password, level = 'Intermediate', hand = 'Tangan Kanan', side = 'Right Side (Drive)' }) {
    const salt = createSalt();
    return {
        id: id || 'u-' + createSalt().slice(0, 12),
        role, name, contact,
        loginId: normalizeLoginId(contact),
        level, hand, side,
        initials: getInitials(name),
        salt,
        passwordHash: await hashPassword(password, salt),
        active: true
    };
}

async function initDatabase() {
    db = readDb();
    if (db) {
        saveDb();
        return;
    }

    const admin = await createUser({
        id: 'u-admin', role: 'admin', name: 'Admin PadelHub',
        contact: DEMO_ACCOUNTS.admin.loginId, password: DEMO_ACCOUNTS.admin.password
    });
    const demo = await createUser({
        id: 'u-demo', role: 'user', name: 'Dimas Anggara',
        contact: DEMO_ACCOUNTS.user.loginId, password: DEMO_ACCOUNTS.user.password,
        level: 'Intermediate', hand: 'Tangan Kanan', side: 'Left Side (Revés)'
    });

    db = {
        settings: structuredClone(DEFAULT_SETTINGS),
        users: [admin, demo],
        openMatches: structuredClone(SEED_OPEN_MATCHES),
        bookings: structuredClone(SEED_BOOKINGS)
    };
    saveDb();
}

// --- Sesi & hak akses ---
function getSessionUser() {
    const id = storageGet(SESSION_KEY);
    return db.users.find(u => u.id === id && u.active) || null;
}

function homeViewFor(user) {
    return user.role === 'admin' ? 'admin' : 'dashboard';
}

function startSession(user) {
    resetUiState();
    storageSet(SESSION_KEY, user.id);
    state.user = user;
    navigateTo(homeViewFor(user));
}

function logout() {
    storageRemove(SESSION_KEY);
    state.user = null;
    resetUiState();
    navigateTo('landing');
    showToast('Kamu sudah keluar.');
}

// Menentukan halaman yang boleh dibuka sesuai status login dan peran
function resolveView(viewName) {
    state.user = db ? getSessionUser() : null;
    const user = state.user;

    if ((viewName === 'dashboard' || viewName === 'admin') && !user) return 'login';
    if (viewName === 'admin' && user.role !== 'admin') return 'dashboard';
    if (viewName === 'login' && user) return homeViewFor(user);
    return viewName;
}

// --- Form login ---
function showFormError(id, message) {
    const el = document.getElementById(id);
    el.textContent = message;
    el.classList.toggle('hidden', !message);
}

async function handleLoginSubmit(e) {
    e.preventDefault();
    if (!db) return;
    const button = document.getElementById('login-submit');
    const loginId = normalizeLoginId(document.getElementById('login-id').value);
    const password = document.getElementById('login-password').value;
    showFormError('login-error', '');
    button.disabled = true;

    try {
        const user = db.users.find(u => u.loginId === loginId);
        const matches = user && await hashPassword(password, user.salt) === user.passwordHash;
        if (!matches) {
            showFormError('login-error', 'Email/No. WhatsApp atau password salah.');
        } else if (!user.active) {
            showFormError('login-error', 'Akun ini dinonaktifkan. Hubungi admin.');
        } else {
            startSession(user);
            showToast(`Selamat datang, ${user.name}!`);
        }
    } catch (err) {
        showFormError('login-error', err.message);
    } finally {
        button.disabled = false;
    }
}

function fillDemoAccount(role) {
    document.getElementById('login-id').value = DEMO_ACCOUNTS[role].loginId;
    document.getElementById('login-password').value = DEMO_ACCOUNTS[role].password;
    showFormError('login-error', '');
}

function togglePassword(inputId, button) {
    const input = document.getElementById(inputId);
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? 'Sembunyikan' : 'Lihat';
}

function quickDemoLogin() {
    if (!db) return;
    if (getSessionUser()) {
        navigateTo(homeViewFor(getSessionUser()));
        return;
    }
    // Hanya akun berperan pemain yang boleh dibuka tanpa password
    const user = db.settings.content.showDemo && db.users.find(u => u.id === 'u-demo' && u.active && u.role === 'user');
    if (!user) {
        showToast('Akun demo sedang tidak tersedia.', 'info');
        return;
    }
    startSession(user);
    showToast(`Masuk sebagai Pemain Demo: ${user.name} (${user.level})`);
}

// --- Form daftar / edit profil ---
function setupRegisterForm() {
    const user = state.user;
    const form = document.getElementById('register-form');
    form.reset();
    showFormError('register-error', '');

    document.getElementById('reg-password-group').classList.toggle('hidden', !!user);
    ['reg-password', 'reg-password-confirm'].forEach(id => {
        document.getElementById(id).required = !user;
    });
    document.getElementById('reg-fill-sample').classList.toggle('invisible', !!user);
    document.getElementById('reg-login-link').classList.toggle('hidden', !!user);
    document.getElementById('reg-title').textContent = user ? 'Edit Profil Pemain' : 'Buat Akun Pemain Padel';
    document.getElementById('reg-submit-label').textContent = user ? 'Simpan Perubahan' : 'Daftar & Masuk Dashboard';
    document.getElementById('reg-back-label').textContent = user ? 'Kembali ke Dashboard' : 'Kembali ke Beranda';

    if (user) {
        document.getElementById('reg-name').value = user.name;
        document.getElementById('reg-contact').value = user.contact;
        [['skillLevel', user.level], ['handPref', user.hand], ['courtSide', user.side]].forEach(([field, value]) => {
            form.querySelectorAll(`input[name="${field}"]`).forEach(input => {
                if (input.value === value) input.checked = true;
            });
        });
    }
}

function leaveRegisterForm() {
    navigateTo(state.user ? 'dashboard' : 'landing');
}

function fillSampleProfile() {
    document.getElementById('reg-name').value = 'Raka Mahendra';
    document.getElementById('reg-contact').value = 'raka.padel@gmail.com';
    document.getElementById('reg-password').value = 'Padel123';
    document.getElementById('reg-password-confirm').value = 'Padel123';
    document.querySelector('input[name="skillLevel"][value="Intermediate"]').checked = true;
    showToast('Data contoh terisi. Password contoh: Padel123');
}

async function handleRegisterSubmit(e) {
    e.preventDefault();
    if (!db) return;
    const editingId = state.user ? state.user.id : null;
    const profile = {
        name: document.getElementById('reg-name').value.trim(),
        contact: document.getElementById('reg-contact').value.trim(),
        level: document.querySelector('input[name="skillLevel"]:checked').value,
        hand: document.querySelector('input[name="handPref"]:checked').value,
        side: document.querySelector('input[name="courtSide"]:checked').value
    };
    const password = document.getElementById('reg-password').value;
    const confirmation = document.getElementById('reg-password-confirm').value;
    const loginId = normalizeLoginId(profile.contact);
    const fail = message => showFormError('register-error', message);
    const isTaken = () => db.users.some(u => u.loginId === loginId && u.id !== editingId);
    fail('');

    if (!profile.name) return fail('Nama lengkap wajib diisi.');
    if (!isValidLoginId(loginId)) return fail('Isi satu email atau satu nomor WhatsApp yang valid (diawali 08 atau +62).');
    if (isTaken()) return fail('Email/No. WhatsApp ini sudah terdaftar.');

    if (editingId) {
        const user = db.users.find(u => u.id === editingId);
        Object.assign(user, profile, { loginId, initials: getInitials(profile.name) });
        // Perbarui nama di daftar pemain open match
        db.openMatches.forEach(m => m.players.forEach(p => {
            if (p.userId === user.id) Object.assign(p, toPlayer(user));
        }));
        saveDb();
        showToast('Profil berhasil diperbarui.');
        navigateTo('dashboard');
        return;
    }

    if (!isValidPassword(password)) return fail('Password minimal 8 karakter, berisi huruf dan angka.');
    if (password !== confirmation) return fail('Konfirmasi password tidak sama.');

    const button = document.getElementById('reg-submit');
    button.disabled = true;
    try {
        const user = await createUser({ ...profile, role: 'user', password });
        if (isTaken()) return fail('Email/No. WhatsApp ini sudah terdaftar.');
        db.users.push(user);
        saveDb();
        startSession(user);
        showToast(`Selamat datang, ${user.name}! Akun berhasil dibuat.`);
    } catch (err) {
        fail(err.message);
    } finally {
        button.disabled = false;
    }
}

// Sinkronkan jika data atau sesi berubah di tab lain
window.addEventListener('storage', e => {
    if (!db || (e.key !== DB_KEY && e.key !== SESSION_KEY && e.key !== null)) return;
    db = readDb() || db;
    const current = document.querySelector('section[id^="view-"]:not(.hidden)').id.replace('view-', '');
    const previousId = state.user ? state.user.id : null;
    closeAdminForm();
    const user = getSessionUser();
    if ((user ? user.id : null) !== previousId) {
        resetUiState();
        state.user = user;
        navigateTo(user ? homeViewFor(user) : 'landing');
    } else {
        state.user = user;
        if (current === 'dashboard') renderAllDashboard();
        if (current === 'admin') navigateTo('admin');
        applySiteContent();
        lucide.createIcons();
    }
});
