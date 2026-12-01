// --- 1. INITIAL MOCK DATA & STATE ---
// Pengaturan awal website. Setelah database dibuat, ubah lewat Panel Admin.
const DEFAULT_SETTINGS = {
    clubs: [
        {
            id: 'kemang',
            name: 'Kemang Padel Club',
            area: 'Kemang, Jakarta Selatan',
            rating: '4.9',
            facilities: ['Indoor AC', 'Panoramic Glass', 'Shower & Cafe'],
            courts: [
                { id: 'c1', name: 'Court 1 — Indoor Panoramic', type: 'Indoor', pricePerHour: 280000 },
                { id: 'c2', name: 'Court 2 — Indoor Standard', type: 'Indoor', pricePerHour: 250000 },
                { id: 'c3', name: 'Court 3 — Semi-Outdoor', type: 'Outdoor', pricePerHour: 220000 }
            ]
        },
        {
            id: 'bsd',
            name: 'BSD Padel Arena',
            area: 'BSD City, Tangerang Selatan',
            rating: '4.8',
            facilities: ['Full Outdoor', 'Pro Turf', 'Free Parking'],
            courts: [
                { id: 'b1', name: 'Center Court — Panoramic', type: 'Outdoor', pricePerHour: 240000 },
                { id: 'b2', name: 'Court B — Outdoor Club', type: 'Outdoor', pricePerHour: 200000 }
            ]
        },
        {
            id: 'senayan',
            name: 'Senayan Padel Court',
            area: 'Gelora Senayan, Jakarta Pusat',
            rating: '5.0',
            facilities: ['VIP Lounge', 'Indoor Pro', 'Pro Shop'],
            courts: [
                { id: 's1', name: 'VIP Arena — WPT Panoramic', type: 'Indoor', pricePerHour: 350000 },
                { id: 's2', name: 'Court 2 — Indoor Glass', type: 'Indoor', pricePerHour: 300000 }
            ]
        }
    ],
    timeSlots: [
        { time: '08:00', available: true },
        { time: '09:00', available: true },
        { time: '10:00', available: false },
        { time: '11:00', available: true },
        { time: '16:00', available: true },
        { time: '17:00', available: false },
        { time: '18:00', available: true },
        { time: '19:00', available: true },
        { time: '20:00', available: true },
        { time: '21:00', available: false }
    ],
    prices: { racket: 50000, ball: 95000, serviceFee: 5000 },
    payments: [
        { id: 'pay-qris', code: 'QRIS', name: 'QRIS Instan', desc: 'Scan via BCA Mobile, GoPay, OVO, Dana', active: true },
        { id: 'pay-bca', code: 'BCA', name: 'BCA Virtual Account', desc: 'Verifikasi cepat tanpa upload bukti', active: true },
        { id: 'pay-va', code: 'VA', name: 'Mandiri / BNI Virtual Account', desc: 'Transfer antar bank online 24 jam', active: true }
    ],
    content: {
        heroBadge: 'Platform Komunitas & Booking Padel #1 di Jakarta & BSD',
        heroTitleStart: 'Booking Lapangan & Cari Lawan',
        heroTitleHighlight: 'Mabar Padel',
        heroTitleEnd: 'dalam Hitungan Detik.',
        heroDescription: 'Cek jadwal real-time klub favoritmu di Kemang, Senayan, hingga BSD. Gabung sesi Open Match sesuai level permainanmu tanpa ribet!',
        stat1Value: '12+', stat1Label: 'Klub & Arena Padel',
        stat2Value: '3.400+', stat2Label: 'Pemain Aktif',
        stat3Value: '45+', stat3Label: 'Open Match / Hari',
        footerText: '© 2026 PadelHub Indonesia — Prototipe Simulasi Komunitas & Reservasi Lapangan.',
        footerCities: 'Jakarta • Tangerang • Bandung • Bali',
        bookingTitle: 'Pilih Klub & Jadwal Bermain',
        bookingSubtitle: 'Harga transparan per jam, tersedia opsi sewa raket karbon & bola baru.',
        promoText: 'Promo: Gratis 1 kaleng bola untuk booking 2 jam!',
        matchTitle: 'Join Open Match',
        matchSubtitle: 'Gabung permainan bersama pemain lain yang selevel. Patungan lapangan lebih hemat & seru!',
        racketName: 'Sewa Raket Padel', racketDesc: 'Bullpadel / Babolat',
        ballName: 'Tabung Bola Baru (Isi 3)', ballDesc: 'Head Padel Pro',
        showDemo: true
    }
};

// Generate next 7 days
const DATES_DATA = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    return {
        id: i,
        dayName: i === 0 ? 'Hari Ini' : days[d.getDay()],
        dateNum: d.getDate(),
        monthName: months[d.getMonth()],
        fullLabel: `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`
    };
});

// Data awal (dipakai sekali saat database lokal dibuat)
const SEED_OPEN_MATCHES = [
    {
        id: 'om-1',
        club: 'Kemang Padel Club',
        court: 'Court 1 — Indoor Panoramic',
        time: 'Hari Ini, 20:00 - 22:00 WIB',
        level: 'Intermediate',
        feePerPerson: 145000,
        maxPlayers: 4,
        players: [
            { name: 'Reza Pratama', level: 'Intermediate', side: 'Left', initials: 'RP' },
            { name: 'Nadia Putri', level: 'Intermediate', side: 'Right', initials: 'NP' },
            { name: 'Arif Kusuma', level: 'Intermediate', side: 'Left', initials: 'AK' }
        ]
    },
    {
        id: 'om-2',
        club: 'BSD Padel Arena',
        court: 'Center Court — Panoramic',
        time: 'Besok, 18:00 - 20:00 WIB',
        level: 'Beginner',
        feePerPerson: 120000,
        maxPlayers: 4,
        players: [
            { name: 'Sinta Bella', level: 'Beginner', side: 'Right', initials: 'SB' },
            { name: 'Kevin Tan', level: 'Beginner', side: 'Left', initials: 'KT' }
        ]
    },
    {
        id: 'om-3',
        club: 'Senayan Padel Court',
        court: 'VIP Arena — WPT Panoramic',
        time: 'Besok, 19:00 - 21:00 WIB',
        level: 'Advanced / Pro',
        feePerPerson: 175000,
        maxPlayers: 4,
        players: [
            { name: 'Marco Wijaya', level: 'Advanced / Pro', side: 'Left', initials: 'MW' },
            { name: 'Dina Mariana', level: 'Advanced / Pro', side: 'Right', initials: 'DM' },
            { name: 'Bima Sakti', level: 'Advanced / Pro', side: 'Right', initials: 'BS' }
        ]
    },
    {
        id: 'om-4',
        club: 'Kemang Padel Club',
        court: 'Court 3 — Semi-Outdoor',
        time: 'Kamis, 17:00 - 19:00 WIB',
        level: 'Beginner',
        feePerPerson: 110000,
        maxPlayers: 4,
        players: [
            { name: 'Tara Basro', level: 'Beginner', side: 'Left', initials: 'TB' }
        ]
    }
];

const SEED_BOOKINGS = [
    {
        ticketId: 'PDL-2026-904',
        userId: 'u-demo',
        type: 'Open Match',
        title: 'Senayan Padel Court — Court 2',
        schedule: 'Sabtu, 21 Nov 2026 • 09:00 - 11:00 WIB',
        details: 'Sesi Mabar Intermediate • 4/4 Pemain Terkonfirmasi',
        totalPaid: 155000,
        paymentMethod: 'QRIS Instan',
        status: 'LUNAS'
    }
];

// Application State
const DEFAULT_BOOKING = {
    clubId: 'kemang',
    dateIdx: 0,
    duration: 2,
    courtId: 'c1',
    selectedTime: '19:00',
    rackets: 0,
    balls: 0
};

let state = {
    user: null,
    booking: { ...DEFAULT_BOOKING },
    matchFilter: 'ALL',
    pendingCheckout: null
};

// Jaga pilihan tetap valid jika admin mengubah klub, lapangan, atau jam
function ensureValidSelection() {
    const clubs = db.settings.clubs;
    const club = clubs.find(c => c.id === state.booking.clubId) || clubs[0];
    state.booking.clubId = club.id;
    if (!club.courts.some(c => c.id === state.booking.courtId)) state.booking.courtId = club.courts[0].id;
    const open = db.settings.timeSlots.filter(slot => slot.available);
    if (!open.some(slot => slot.time === state.booking.selectedTime)) {
        state.booking.selectedTime = open.length ? open[0].time : null;
    }
}

function formatTimeRange(start, duration) {
    const [hour, minute] = start.split(':');
    const endHour = String((Number(hour) + duration) % 24).padStart(2, '0');
    return `${start} - ${endHour}:${minute} WIB`;
}

// Isi teks, harga, dan kartu beranda sesuai pengaturan admin
function applySiteContent() {
    const { content, prices } = db.settings;
    document.querySelectorAll('[data-content]').forEach(el => {
        el.textContent = content[el.dataset.content];
    });
    document.querySelectorAll('[data-price]').forEach(el => {
        el.textContent = formatRupiah(prices[el.dataset.price]);
    });
    document.querySelectorAll('[data-demo]').forEach(el => {
        el.style.display = content.showDemo ? '' : 'none';
    });
    document.getElementById('promo-box').style.display = content.promoText ? '' : 'none';
    document.getElementById('landing-login-btn').textContent = state.user ? 'Ke Dashboard' : 'Masuk';
    renderLandingPreview();
}

function renderLandingPreview() {
    const match = db.openMatches[0];
    document.getElementById('landing-preview').style.display = match ? '' : 'none';
    if (!match) return;
    const isFull = match.players.length >= match.maxPlayers;
    document.getElementById('preview-venue').textContent = `${match.club} • ${match.court}`;
    document.getElementById('preview-slots').textContent = `${match.players.length}/${match.maxPlayers} Slot`;
    document.getElementById('preview-fee').textContent = formatRupiah(match.feePerPerson);
    document.getElementById('preview-time').textContent = match.time;
    document.getElementById('preview-players').innerHTML = match.players.map(p => `
        <div class="bg-navy-900/90 p-3 rounded-2xl border border-white/5 flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 shrink-0 rounded-full bg-blue-500 text-white text-xs font-bold flex items-center justify-center">${escapeHtml(p.initials)}</div>
            <div class="min-w-0">
                <p class="text-xs font-semibold text-white truncate">${escapeHtml(p.name)}</p>
                <p class="text-[11px] text-court-400 truncate">${escapeHtml(p.level)} • ${escapeHtml(p.side)}</p>
            </div>
        </div>
    `).join('') + (isFull ? '' : `
        <button onclick="navigateTo('register')" class="bg-court-500/15 hover:bg-court-500/25 border border-dashed border-court-400 p-3 rounded-2xl flex items-center justify-center gap-1.5 text-court-400 text-xs font-bold transition">
            <i data-lucide="plus-circle" class="w-4 h-4"></i>
            <span>Gabung Slot Ini</span>
        </button>
    `);
}

function myActiveBookings() {
    return db.bookings.filter(b => b.userId === state.user.id && b.status === 'LUNAS');
}

function toPlayer(user) {
    return {
        userId: user.id,
        name: user.name,
        level: user.level,
        side: user.side.includes('Left') ? 'Left' : 'Right',
        initials: user.initials
    };
}

function createOrderId() {
    let id;
    do {
        id = 'PDL-' + Math.floor(1000 + Math.random() * 9000);
    } while (db.bookings.some(b => b.ticketId === id));
    return '#' + id;
}

function cancelBookingRecord(ticketId) {
    const booking = db.bookings.find(b => b.ticketId === ticketId);
    if (!booking) return null;
    booking.status = 'DIBATALKAN';
    // Kosongkan lagi slot pemain di open match
    const match = db.openMatches.find(m => m.id === booking.matchId);
    if (match) match.players = match.players.filter(p => p.userId !== booking.userId);
    return booking;
}

// --- 2. HELPER FUNCTIONS ---
function formatRupiah(num) {
    return 'Rp ' + num.toLocaleString('id-ID');
}

function getInitials(name) {
    return name.trim().split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase();
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const colors = type === 'success' 
        ? 'bg-navy-900 text-white border-court-500' 
        : 'bg-rose-900 text-white border-rose-500';
    const icon = type === 'success' ? 'check-circle-2' : 'info';
    const iconColor = type === 'success' ? 'text-court-400' : 'text-rose-400';

    toast.className = `pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-2xl border-l-4 shadow-xl ${colors} pop-in`;
    toast.innerHTML = `
        <i data-lucide="${icon}" class="w-5 h-5 ${iconColor} shrink-0"></i>
        <p class="text-xs sm:text-sm font-medium leading-snug"></p>
    `;
    toast.querySelector('p').textContent = message;
    container.appendChild(toast);
    lucide.createIcons();

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-10px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}

// --- 3. NAVIGATION & ONBOARDING ---
function navigateTo(viewName) {
    const view = resolveView(viewName);
    ['landing', 'login', 'register', 'dashboard', 'admin'].forEach(v => {
        document.getElementById(`view-${v}`).classList.add('hidden');
    });
    document.getElementById(`view-${view}`).classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (view === 'login') {
        document.getElementById('login-form').reset();
        showFormError('login-error', '');
    }
    if (view === 'register') setupRegisterForm();
    if (view === 'dashboard') {
        updateUserUI();
        renderAllDashboard();
    }
    if (view === 'admin') renderAdmin();
    if (db) applySiteContent();
    lucide.createIcons();
}

// Dipanggil saat ganti akun agar data akun sebelumnya tidak tertinggal
function resetUiState() {
    state.booking = { ...DEFAULT_BOOKING };
    state.pendingCheckout = null;
    adminTab = 'bookings';
    closeAdminForm();
    ['modal-checkout', 'modal-create-match', 'modal-profile'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    ['login-form', 'register-form'].forEach(id => document.getElementById(id).reset());
    document.getElementById('addon-rackets-qty').textContent = 0;
    document.getElementById('addon-balls-qty').textContent = 0;
    state.matchFilter = 'ALL';
    document.querySelectorAll('.match-filter-btn').forEach(btn => {
        btn.className = btn.dataset.level === 'ALL'
            ? 'match-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-bold bg-navy-900 text-white transition'
            : 'match-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
    });
    setBookingDurationUI(DEFAULT_BOOKING.duration);
    switchTab('booking');
}

function updateUserUI() {
    document.getElementById('nav-user-avatar').textContent = state.user.initials;
    document.getElementById('nav-user-name').textContent = state.user.name;
    document.getElementById('nav-user-level').textContent = state.user.level;

    document.getElementById('modal-prof-avatar').textContent = state.user.initials;
    document.getElementById('modal-prof-name').textContent = state.user.name;
    document.getElementById('modal-prof-contact').textContent = state.user.contact;
    document.getElementById('modal-prof-level').textContent = state.user.level;
    document.getElementById('modal-prof-hand').textContent = state.user.hand;
    document.getElementById('modal-prof-side').textContent = state.user.side;
    document.getElementById('nav-admin-btn').classList.toggle('hidden', state.user.role !== 'admin');
}

function switchTab(tabName) {
    // Hide all tab contents
    ['booking', 'openmatch', 'mybookings'].forEach(t => {
        document.getElementById(`tab-content-${t}`).classList.add('hidden');

        // Desktop button styling
        const btn = document.getElementById(`tab-btn-${t}`);
        if (t === tabName) {
            btn.className = 'nav-tab-btn px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2 bg-court-500 text-navy-950';
        } else {
            btn.className = 'nav-tab-btn px-4 py-2 rounded-lg text-sm font-semibold transition flex items-center gap-2 text-slate-300 hover:text-white';
        }

        // Mobile button styling
        const mobBtn = document.getElementById(`mob-tab-${t}`);
        if (t === tabName) {
            mobBtn.className = 'py-2.5 flex flex-col items-center justify-center gap-1 text-court-400 font-bold border-b-2 border-court-400 relative';
        } else {
            mobBtn.className = 'py-2.5 flex flex-col items-center justify-center gap-1 text-slate-400 font-medium relative';
        }
    });

    document.getElementById(`tab-content-${tabName}`).classList.remove('hidden');
    lucide.createIcons();
}

// --- 4. COURT BOOKING RENDERING & LOGIC ---
function renderAllDashboard() {
    ensureValidSelection();
    renderClubs();
    renderDates();
    renderCourtsAndSlots();
    updateBookingSummary();
    renderOpenMatches();
    renderMyBookings();
}

function renderClubs() {
    const container = document.getElementById('clubs-grid');
    container.innerHTML = db.settings.clubs.map(club => {
        const isSelected = club.id === state.booking.clubId;
        const minPrice = Math.min(...club.courts.map(c => c.pricePerHour));
        return `
            <div onclick="selectClub('${club.id}')" class="cursor-pointer rounded-3xl p-5 border-2 transition relative overflow-hidden ${isSelected ? 'border-court-500 bg-white shadow-md' : 'border-slate-200/80 bg-white hover:border-slate-300'}">
                ${isSelected ? '<div class="absolute top-3 right-3 w-6 h-6 rounded-full bg-court-500 text-white flex items-center justify-center"><i data-lucide="check" class="w-3.5 h-3.5"></i></div>' : ''}
                <div class="flex items-center gap-2 text-xs font-bold text-amber-500 mb-1.5">
                    <i data-lucide="star" class="w-3.5 h-3.5 fill-amber-400"></i>
                    <span>${escapeHtml(club.rating)}</span>
                    <span class="text-slate-300">•</span>
                    <span class="text-slate-500 font-medium">${club.courts.length} Lapangan</span>
                </div>
                <h3 class="font-display font-bold text-lg text-navy-900">${escapeHtml(club.name)}</h3>
                <p class="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <i data-lucide="map-pin" class="w-3.5 h-3.5 text-court-600"></i> ${escapeHtml(club.area)}
                </p>
                <div class="flex flex-wrap gap-1.5 mt-3">
                    ${club.facilities.map(f => `<span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium">${escapeHtml(f)}</span>`).join('')}
                </div>
                <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span class="text-[11px] text-slate-400">Mulai dari</span>
                    <span class="text-sm font-extrabold text-navy-900">${formatRupiah(minPrice)}<span class="text-xs font-normal text-slate-500">/jam</span></span>
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

function selectClub(clubId) {
    state.booking.clubId = clubId;
    const club = db.settings.clubs.find(c => c.id === clubId);
    state.booking.courtId = club.courts[0].id;
    renderClubs();
    renderCourtsAndSlots();
    updateBookingSummary();
}

function renderDates() {
    const container = document.getElementById('date-pills');
    container.innerHTML = DATES_DATA.map(d => {
        const isSelected = d.id === state.booking.dateIdx;
        return `
            <button onclick="selectDate(${d.id})" class="py-2.5 px-2 rounded-2xl border-2 text-center transition ${isSelected ? 'border-navy-900 bg-navy-900 text-white shadow-sm' : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 text-slate-700'}">
                <p class="text-[10px] uppercase font-bold ${isSelected ? 'text-court-400' : 'text-slate-400'}">${d.dayName}</p>
                <p class="font-display text-lg font-extrabold leading-tight my-0.5">${d.dateNum}</p>
                <p class="text-[11px] ${isSelected ? 'text-slate-300' : 'text-slate-500'}">${d.monthName}</p>
            </button>
        `;
    }).join('');
}

function selectDate(idx) {
    state.booking.dateIdx = idx;
    renderDates();
    updateBookingSummary();
}

function setBookingDuration(dur) {
    state.booking.duration = dur;
    setBookingDurationUI(dur);
    updateBookingSummary();
}

function setBookingDurationUI(dur) {
    document.getElementById('dur-btn-1').className = dur === 1 
        ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-navy-900 shadow-sm transition' 
        : 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-navy-900 transition';
    document.getElementById('dur-btn-2').className = dur === 2 
        ? 'px-3.5 py-1.5 rounded-lg text-xs font-bold bg-white text-navy-900 shadow-sm transition' 
        : 'px-3.5 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:text-navy-900 transition';
}

function renderCourtsAndSlots() {
    const club = db.settings.clubs.find(c => c.id === state.booking.clubId);

    // Render court tabs
    const courtTabs = document.getElementById('court-type-tabs');
    courtTabs.innerHTML = club.courts.map(court => {
        const isSelected = court.id === state.booking.courtId;
        return `
            <button onclick="selectCourt('${court.id}')" class="px-4 py-2.5 rounded-xl text-xs font-bold border-2 transition flex items-center gap-2 ${isSelected ? 'border-court-500 bg-court-50 text-court-800' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}">
                <span>${escapeHtml(court.name)}</span>
                <span class="px-2 py-0.5 rounded-md text-[10px] ${court.type === 'Indoor' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}">${escapeHtml(court.type)}</span>
            </button>
        `;
    }).join('');

    // Render time slots
    const slotsGrid = document.getElementById('time-slots-grid');
    slotsGrid.innerHTML = db.settings.timeSlots.map(slot => {
        const isSelected = slot.time === state.booking.selectedTime;
        if (!slot.available) {
            return `
                <button disabled class="py-3 px-3 rounded-xl bg-slate-100 border border-slate-200 text-slate-400 text-xs font-semibold cursor-not-allowed flex flex-col items-center">
                    <span class="line-through">${slot.time} WIB</span>
                    <span class="text-[10px] mt-0.5">Penuh</span>
                </button>
            `;
        }
        return `
            <button onclick="selectTimeSlot('${slot.time}')" class="py-3 px-3 rounded-xl border-2 text-xs font-bold transition flex flex-col items-center ${isSelected ? 'border-court-500 bg-court-500 text-white shadow-md shadow-court-500/20' : 'border-slate-200 bg-white hover:border-court-400 text-navy-900'}">
                <span>${slot.time} WIB</span>
                <span class="text-[10px] font-medium mt-0.5 ${isSelected ? 'text-navy-950 font-bold' : 'text-court-600'}">Tersedia</span>
            </button>
        `;
    }).join('');
}

function selectCourt(courtId) {
    state.booking.courtId = courtId;
    renderCourtsAndSlots();
    updateBookingSummary();
}

function selectTimeSlot(time) {
    state.booking.selectedTime = time;
    renderCourtsAndSlots();
    updateBookingSummary();
}

function updateAddon(type, delta) {
    const nextVal = state.booking[type] + delta;
    if (nextVal >= 0 && nextVal <= 8) {
        state.booking[type] = nextVal;
        document.getElementById(`addon-${type}-qty`).textContent = nextVal;
        updateBookingSummary();
    }
}

function calculateBookingTotals() {
    ensureValidSelection();
    const club = db.settings.clubs.find(c => c.id === state.booking.clubId);
    const court = club.courts.find(c => c.id === state.booking.courtId);
    const dateObj = DATES_DATA[state.booking.dateIdx];
    const prices = db.settings.prices;

    const timeRange = state.booking.selectedTime
        ? formatTimeRange(state.booking.selectedTime, state.booking.duration)
        : 'Tidak ada jam tersedia';

    const courtSubtotal = court.pricePerHour * state.booking.duration;
    const racketsSubtotal = state.booking.rackets * prices.racket;
    const ballsSubtotal = state.booking.balls * prices.ball;
    const serviceFee = prices.serviceFee;
    const grandTotal = courtSubtotal + racketsSubtotal + ballsSubtotal + serviceFee;

    return {
        club, court, dateObj, timeRange,
        courtSubtotal, racketsSubtotal, ballsSubtotal, serviceFee, grandTotal
    };
}

function updateBookingSummary() {
    const calc = calculateBookingTotals();
    const detailsEl = document.getElementById('booking-summary-details');

    detailsEl.innerHTML = `
        <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
            <p class="font-bold text-navy-900">${escapeHtml(calc.club.name)}</p>
            <p class="text-xs text-court-700 font-semibold">${escapeHtml(calc.court.name)}</p>
            <p class="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                <i data-lucide="calendar" class="w-3.5 h-3.5"></i> ${calc.dateObj.fullLabel}
            </p>
            <p class="text-xs text-slate-500 flex items-center gap-1.5">
                <i data-lucide="clock" class="w-3.5 h-3.5"></i> ${calc.timeRange} (${state.booking.duration} Jam)
            </p>
        </div>
        <div class="space-y-1.5 pt-1 text-xs">
            <div class="flex justify-between">
                <span class="text-slate-600">Sewa Lapangan (${state.booking.duration} jam)</span>
                <span class="font-semibold text-navy-900">${formatRupiah(calc.courtSubtotal)}</span>
            </div>
            ${state.booking.rackets > 0 ? `
            <div class="flex justify-between">
                <span class="text-slate-600">Sewa Raket (${state.booking.rackets}x)</span>
                <span class="font-semibold text-navy-900">${formatRupiah(calc.racketsSubtotal)}</span>
            </div>` : ''}
            ${state.booking.balls > 0 ? `
            <div class="flex justify-between">
                <span class="text-slate-600">Tabung Bola Baru (${state.booking.balls}x)</span>
                <span class="font-semibold text-navy-900">${formatRupiah(calc.ballsSubtotal)}</span>
            </div>` : ''}
        </div>
    `;

    document.getElementById('booking-total-price').textContent = formatRupiah(calc.grandTotal);
    document.getElementById('btn-proceed-booking').disabled = !state.booking.selectedTime;
    lucide.createIcons();
}

// --- 5. OPEN MATCH RENDERING & JOIN LOGIC ---
function filterOpenMatches(level) {
    state.matchFilter = level;
    document.querySelectorAll('.match-filter-btn').forEach(btn => {
        if (btn.dataset.level === level) {
            btn.className = 'match-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-bold bg-navy-900 text-white transition';
        } else {
            btn.className = 'match-filter-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
        }
    });
    renderOpenMatches();
}

function renderOpenMatches() {
    const container = document.getElementById('open-matches-grid');
    const filtered = state.matchFilter === 'ALL' 
        ? db.openMatches 
        : db.openMatches.filter(m => m.level === state.matchFilter);

    document.getElementById('open-match-count').textContent = filtered.length;
    document.getElementById('open-match-badge').textContent = db.openMatches.length;

    container.innerHTML = filtered.map(match => {
        const isJoined = match.players.some(p => p.userId === state.user.id);
        const isFull = match.players.length >= match.maxPlayers;
        const remainingSlots = match.maxPlayers - match.players.length;

        const levelBadgeColor = match.level === 'Beginner' 
            ? 'bg-emerald-100 text-emerald-700' 
            : match.level === 'Intermediate' 
                ? 'bg-blue-100 text-blue-700' 
                : 'bg-amber-100 text-amber-700';

        // Render 4 player slots
        const slotsHtml = Array.from({ length: 4 }, (_, idx) => {
            const player = match.players[idx];
            if (player) {
                const isMe = player.userId === state.user.id;
                return `
                    <div class="flex items-center gap-2 p-2.5 rounded-xl border ${isMe ? 'bg-court-50 border-court-400' : 'bg-slate-50 border-slate-100'}">
                        <div class="w-8 h-8 rounded-full ${isMe ? 'bg-court-500 text-white' : 'bg-navy-800 text-white'} text-xs font-bold flex items-center justify-center shrink-0">
                            ${escapeHtml(player.initials)}
                        </div>
                        <div class="min-w-0">
                            <p class="text-xs font-bold text-navy-900 truncate">${escapeHtml(player.name)} ${isMe ? '(Kamu)' : ''}</p>
                            <p class="text-[10px] text-slate-500">${escapeHtml(player.side)}</p>
                        </div>
                    </div>
                `;
            }
            return `
                <div class="flex items-center justify-center gap-1.5 p-2.5 rounded-xl border border-dashed border-slate-300 text-slate-400 text-xs">
                    <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
                    <span>Slot Kosong</span>
                </div>
            `;
        }).join('');

        return `
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between space-y-5">
                <div>
                    <div class="flex items-center justify-between gap-2 mb-2">
                        <span class="px-2.5 py-1 rounded-full text-xs font-bold ${levelBadgeColor}">${escapeHtml(match.level)}</span>
                        <span class="text-xs font-bold ${isFull ? 'text-slate-400' : 'text-court-600'}">
                            ${match.players.length}/${match.maxPlayers} Pemain (${isFull ? 'Penuh' : `Sisa ${remainingSlots} slot`})
                        </span>
                    </div>
                    <h3 class="font-display font-bold text-lg text-navy-900">${escapeHtml(match.club)}</h3>
                    <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(match.court)} • <span class="font-semibold text-slate-700">${escapeHtml(match.time)}</span></p>

                    <div class="grid grid-cols-2 gap-2.5 mt-4">
                        ${slotsHtml}
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                        <p class="text-[11px] text-slate-400">Patungan per Orang</p>
                        <p class="font-display text-lg font-extrabold text-navy-900">${formatRupiah(match.feePerPerson)}</p>
                    </div>
                    ${isJoined ? `
                        <button disabled class="px-5 py-3 rounded-xl bg-court-100 text-court-700 font-bold text-xs flex items-center gap-1.5">
                            <i data-lucide="check-circle-2" class="w-4 h-4"></i> Sudah Bergabung
                        </button>
                    ` : isFull ? `
                        <button disabled class="px-5 py-3 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs">
                            Match Penuh
                        </button>
                    ` : `
                        <button onclick="proceedToCheckout('openmatch', '${match.id}')" class="px-5 py-3 rounded-xl bg-navy-900 hover:bg-court-600 text-white font-bold text-xs shadow-md transition flex items-center gap-1.5">
                            <span>Join Match</span>
                            <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                        </button>
                    `}
                </div>
            </div>
        `;
    }).join('');
    lucide.createIcons();
}

function openCreateMatchModal() {
    document.getElementById('new-match-club').innerHTML = db.settings.clubs.map(c =>
        `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.area)})</option>`
    ).join('');
    document.getElementById('modal-create-match').classList.remove('hidden');
}

function closeCreateMatchModal() {
    document.getElementById('modal-create-match').classList.add('hidden');
}

function handleCreateMatchSubmit(e) {
    e.preventDefault();
    const club = db.settings.clubs.find(c => c.id === document.getElementById('new-match-club').value);
    if (!club) return;
    const time = document.getElementById('new-match-time').value;
    const level = document.getElementById('new-match-level').value;
    const fee = parseInt(document.getElementById('new-match-fee').value, 10);
    if (!time.trim() || !Number.isFinite(fee) || fee < 0) {
        showToast('Waktu main dan biaya patungan harus diisi dengan benar.', 'info');
        return;
    }

    const newMatch = {
        id: 'om-' + Date.now(),
        club: club.name,
        court: club.courts[0].name,
        time: time + ' WIB',
        level,
        feePerPerson: fee,
        maxPlayers: 4,
        players: [toPlayer(state.user)]
    };

    db.openMatches.unshift(newMatch);
    saveDb();
    closeCreateMatchModal();
    filterOpenMatches('ALL');
    showToast('Sesi Open Match baru berhasil dipublikasikan!');
}

// --- 6. CHECKOUT & PAYMENT SIMULATION ---
function proceedToCheckout(type, matchId = null) {
    const orderId = createOrderId();

    if (type === 'court') {
        ensureValidSelection();
        if (!state.booking.selectedTime) return;
        const calc = calculateBookingTotals();
        state.pendingCheckout = {
            type: 'Court Reservation',
            orderId,
            title: `${calc.club.name} — ${calc.court.name}`,
            schedule: `${calc.dateObj.fullLabel} • ${calc.timeRange}`,
            details: `Durasi ${state.booking.duration} Jam` + 
                (state.booking.rackets > 0 ? ` • ${state.booking.rackets} Raket` : '') +
                (state.booking.balls > 0 ? ` • ${state.booking.balls} Tabung Bola` : ''),
            breakdown: [
                { label: `Sewa Lapangan (${state.booking.duration} Jam)`, amount: calc.courtSubtotal },
                ...(state.booking.rackets > 0 ? [{ label: `Sewa Raket (${state.booking.rackets}x)`, amount: calc.racketsSubtotal }] : []),
                ...(state.booking.balls > 0 ? [{ label: `Tabung Bola (${state.booking.balls}x)`, amount: calc.ballsSubtotal }] : []),
                { label: 'Biaya Layanan', amount: calc.serviceFee }
            ],
            total: calc.grandTotal
        };
    } else if (type === 'openmatch') {
        const match = db.openMatches.find(m => m.id === matchId);
        if (!match) return;
        const serviceFee = db.settings.prices.serviceFee;
        state.pendingCheckout = {
            type: 'Open Match',
            matchId: match.id,
            orderId,
            title: `${match.club} — ${match.court}`,
            schedule: match.time,
            details: `Open Match (${match.level}) • Slot Pemain #${match.players.length + 1}`,
            breakdown: [
                { label: 'Patungan Lapangan & Bola (1 Pemain)', amount: match.feePerPerson },
                { label: 'Biaya Layanan', amount: serviceFee }
            ],
            total: match.feePerPerson + serviceFee
        };
    }

    // Populate Checkout Modal
    const p = state.pendingCheckout;
    document.getElementById('checkout-badge').textContent = p.type;
    document.getElementById('checkout-order-id').textContent = p.orderId;
    document.getElementById('checkout-title').textContent = p.title;
    document.getElementById('checkout-subtitle').textContent = p.schedule;
    document.getElementById('checkout-breakdown').innerHTML = p.breakdown.map(b => `
        <div class="flex justify-between">
            <span>${escapeHtml(b.label)}</span>
            <span class="font-semibold text-navy-900">${formatRupiah(b.amount)}</span>
        </div>
    `).join('');
    document.getElementById('checkout-total').textContent = formatRupiah(p.total);

    renderPaymentOptions();

    // Reset modal steps
    document.getElementById('checkout-step-form').classList.remove('hidden');
    document.getElementById('checkout-step-processing').classList.add('hidden');
    document.getElementById('checkout-step-success').classList.add('hidden');

    document.getElementById('modal-checkout').classList.remove('hidden');
    lucide.createIcons();
}

function renderPaymentOptions() {
    document.getElementById('payment-options').innerHTML = db.settings.payments.filter(m => m.active).map((m, i) => `
        <label class="cursor-pointer block">
            <input type="radio" name="paymentMethod" value="${escapeHtml(m.name)}" class="peer sr-only" ${i === 0 ? 'checked' : ''}>
            <div class="p-3.5 rounded-2xl border-2 border-slate-200 peer-checked:border-court-500 flex items-center gap-3 transition">
                <div class="w-10 h-10 shrink-0 rounded-xl bg-navy-900 text-white font-extrabold text-xs flex items-center justify-center overflow-hidden">${escapeHtml(m.code)}</div>
                <div>
                    <p class="text-sm font-bold text-navy-900">${escapeHtml(m.name)}</p>
                    <p class="text-xs text-slate-500">${escapeHtml(m.desc)}</p>
                </div>
            </div>
        </label>
    `).join('');
}

function closeCheckoutModal() {
    document.getElementById('modal-checkout').classList.add('hidden');
}

function simulatePaymentProcess() {
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

    // Show loading step
    document.getElementById('checkout-step-form').classList.add('hidden');
    document.getElementById('checkout-step-processing').classList.remove('hidden');

    const pending = state.pendingCheckout;
    const buyerId = state.user.id;

    setTimeout(() => {
        // Batalkan jika pengguna sudah keluar selama proses berjalan
        const p = state.pendingCheckout;
        if (!p || p !== pending || !state.user || state.user.id !== buyerId) return;

        // If Open Match, add user to match players list
        if (p.type === 'Open Match') {
            const match = db.openMatches.find(m => m.id === p.matchId);
            if (!match || match.players.length >= match.maxPlayers || match.players.some(x => x.userId === buyerId)) {
                closeCheckoutModal();
                renderOpenMatches();
                showToast('Sesi ini sudah tidak bisa diikuti.', 'info');
                return;
            }
            match.players.push(toPlayer(state.user));
        }

        // Add to My Bookings
        db.bookings.unshift({
            ticketId: p.orderId.replace('#', ''),
            userId: buyerId,
            matchId: p.matchId || null,
            type: p.type,
            title: p.title,
            schedule: p.schedule,
            details: p.details,
            totalPaid: p.total,
            paymentMethod,
            status: 'LUNAS'
        });
        state.pendingCheckout = null;
        saveDb();

        // Update UI
        renderOpenMatches();
        renderMyBookings();

        // Show Success step
        document.getElementById('checkout-step-processing').classList.add('hidden');
        document.getElementById('checkout-step-success').classList.remove('hidden');
        lucide.createIcons();
    }, 1300);
}

function finishCheckoutAndViewTicket() {
    closeCheckoutModal();
    switchTab('mybookings');
    showToast('Tiket QR aktif! Siap digunakan saat tiba di klub.');
}

// --- 7. MY BOOKINGS (QR TICKETS) ---
function renderMyBookings() {
    const container = document.getElementById('my-bookings-list');
    const bookings = myActiveBookings();
    document.getElementById('my-bookings-badge').textContent = bookings.length;
    document.getElementById('mob-bookings-badge').textContent = bookings.length;

    if (bookings.length === 0) {
        container.innerHTML = `
            <div class="col-span-2 bg-white rounded-3xl p-10 text-center border border-slate-200 space-y-3">
                <div class="w-14 h-14 rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                    <i data-lucide="calendar-x" class="w-7 h-7"></i>
                </div>
                <h3 class="font-display font-bold text-lg text-navy-900">Belum Ada Jadwal Aktif</h3>
                <p class="text-xs text-slate-500 max-w-sm mx-auto">Kamu belum memiliki reservasi lapangan atau sesi open match. Yuk mulai booking sekarang!</p>
                <button onclick="switchTab('booking')" class="px-5 py-2.5 rounded-xl bg-court-500 text-white font-bold text-xs">Cari Lapangan</button>
            </div>
        `;
        lucide.createIcons();
        return;
    }

    container.innerHTML = bookings.map(item => `
        <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between">
            <!-- Top Ticket Strip -->
            <div class="bg-navy-900 text-white px-5 py-3.5 flex items-center justify-between">
                <div class="flex items-center gap-2">
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${item.type === 'Open Match' ? 'bg-limepadel text-navy-950' : 'bg-court-500 text-navy-950'}">
                        ${escapeHtml(item.type)}
                    </span>
                    <span class="text-xs font-mono text-slate-300">#${escapeHtml(item.ticketId)}</span>
                </div>
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-bold">
                    ● ${escapeHtml(item.status)}
                </span>
            </div>

            <!-- Ticket Body + Simulated SVG QR -->
            <div class="p-5 flex gap-4 items-center justify-between">
                <div class="space-y-1.5">
                    <h3 class="font-display font-bold text-base sm:text-lg text-navy-900 leading-snug">${escapeHtml(item.title)}</h3>
                    <p class="text-xs font-semibold text-court-700 flex items-center gap-1.5">
                        <i data-lucide="calendar-clock" class="w-3.5 h-3.5"></i> ${escapeHtml(item.schedule)}
                    </p>
                    <p class="text-xs text-slate-500">${escapeHtml(item.details)}</p>
                    <div class="pt-2 flex items-center gap-3 text-[11px] text-slate-400">
                        <span>Total: <strong class="text-navy-900">${formatRupiah(item.totalPaid)}</strong></span>
                        <span>•</span>
                        <span>${escapeHtml(item.paymentMethod)}</span>
                    </div>
                </div>

                <!-- Clean SVG QR Code Representation -->
                <div class="shrink-0 p-2.5 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                    <svg class="w-16 h-16 text-navy-900" viewBox="0 0 36 36" fill="currentColor">
                        <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6zm18-4h10v10H24V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6zM2 24h10v10H2V24zm2 2v6h6v-6H4zm2 2h2v2H6v-2zm10-24h2v4h-2V4zm4 2h2v4h-2V6zm-4 6h4v2h-4v-2zm-2 4h2v4h-2v-4zm4 2h4v2h-4v-2zm6-2h2v6h-2v-6zm4 2h2v4h-2v-4zM14 24h4v2h-4v-2zm6 0h2v4h-2v-4zm4 2h4v2h-4v-2zm-8 4h6v4h-6v-4zm8 2h4v2h-4v-2zm6-2h2v4h-2v-4z"/>
                    </svg>
                    <span class="block text-[9px] font-mono text-slate-400 mt-1">SCAN CHECK-IN</span>
                </div>
            </div>

            <!-- Ticket Footer Actions -->
            <div class="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button onclick="copyInviteLink('${escapeHtml(item.ticketId)}')" class="text-xs font-bold text-navy-900 hover:text-court-600 flex items-center gap-1.5 transition">
                    <i data-lucide="share-2" class="w-3.5 h-3.5"></i> Undang Teman Mabar
                </button>
                <button onclick="cancelBooking('${item.ticketId}')" class="text-xs font-semibold text-rose-600 hover:text-rose-700 transition">
                    Batalkan Jadwal
                </button>
            </div>
        </div>
    `).join('');
    lucide.createIcons();
}

function copyInviteLink(ticketId) {
    const booking = myActiveBookings().find(b => b.ticketId === ticketId);
    if (!booking) return;
    const title = booking.title;
    const text = `Yuk mabar padel di ${title}! Cek tiket PadelHub #${ticketId}`;
    const tempInput = document.createElement('input');
    tempInput.value = text;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);
    showToast('Link undangan mabar disalin ke clipboard! Siap kirim ke WhatsApp.');
}

function cancelBooking(ticketId) {
    if (!myActiveBookings().some(b => b.ticketId === ticketId)) return;
    const removed = cancelBookingRecord(ticketId);
    saveDb();
    renderOpenMatches();
    renderMyBookings();
    showToast(`Jadwal ${removed.title} telah dibatalkan (Simulasi Refund).`, 'info');
}

// --- 8. PROFILE MODAL ---
function openProfileModal() {
    document.getElementById('modal-profile').classList.remove('hidden');
}

function closeProfileModal() {
    document.getElementById('modal-profile').classList.add('hidden');
}

// Siapkan data, ikon, dan pulihkan sesi saat halaman dibuka
window.addEventListener('DOMContentLoaded', async () => {
    lucide.createIcons();
    try {
        await initDatabase();
    } catch (err) {
        showToast(err.message, 'info');
        return;
    }
    const user = getSessionUser();
    if (user) navigateTo(homeViewFor(user));
    else applySiteContent();
    lucide.createIcons();
});
