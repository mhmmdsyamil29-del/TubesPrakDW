// =====================================================================
// DASHBOARD ADMIN — kontrol penuh atas data dan isi website
// =====================================================================
let adminTab = 'bookings';
let adminFormHandler = null;

const LEVELS = ['Beginner', 'Intermediate', 'Advanced / Pro'];
const HANDS = ['Tangan Kanan', 'Tangan Kiri (Kidal)'];
const SIDES = ['Left Side (Revés)', 'Right Side (Drive)'];
const CELL = 'px-4 py-3 align-top';

// --- Hak akses ---
function isAdmin() {
    state.user = getSessionUser();
    if (state.user && state.user.role === 'admin') return true;
    closeAdminForm();
    navigateTo('login');
    return false;
}

function commit(message) {
    saveDb();
    renderAdmin();
    applySiteContent();
    lucide.createIcons();
    if (message) showToast(message);
}

// --- Utilitas ---
const newId = prefix => prefix + '-' + createSalt().slice(0, 10);
const options = list => list.map(item => Array.isArray(item) ? item : [item, item]);
const findClub = id => db.settings.clubs.find(c => c.id === id);
const findUser = id => db.users.find(u => u.id === id);
const findMatch = id => db.openMatches.find(m => m.id === id);
const findBooking = id => db.bookings.find(b => b.ticketId === id);

function courtOptions() {
    return db.settings.clubs.flatMap(club => club.courts.map(court =>
        [`${club.id}|${court.id}`, `${club.name} — ${court.name}`]
    ));
}

function parseCourt(value) {
    const [clubId, courtId] = value.split('|');
    const club = findClub(clubId);
    return { club, court: club && club.courts.find(c => c.id === courtId) };
}

// Angka bulat >= 0, atau null jika tidak valid
function toAmount(value) {
    const number = Number(value);
    return String(value).trim() !== '' && Number.isInteger(number) && number >= 0 ? number : null;
}

// Samakan tiket dengan data open match setelah sesi diubah
function syncMatchBookings(match) {
    db.bookings.filter(b => b.matchId === match.id).forEach(b => {
        b.title = `${match.club} — ${match.court}`;
        b.schedule = match.time;
    });
}

// --- Komponen tampilan ---
function adminTable(headers, rows, emptyText) {
    return `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <table class="w-full text-left text-xs sm:text-sm">
                <thead class="bg-slate-100 text-slate-500 uppercase text-[11px]">
                    <tr>${headers.map(h => `<th class="px-4 py-3 font-bold whitespace-nowrap">${h}</th>`).join('')}</tr>
                </thead>
                <tbody class="divide-y divide-slate-100">
                    ${rows.length ? rows.join('') : `<tr><td colspan="${headers.length}" class="px-4 py-10 text-center text-slate-400">${emptyText}</td></tr>`}
                </tbody>
            </table>
        </div>
    `;
}

function adminButton(label, action, id = '', sub = '', style = 'plain') {
    const styles = {
        plain: 'text-navy-900 bg-white hover:bg-slate-100 border-slate-300',
        danger: 'text-rose-600 bg-white hover:bg-rose-50 border-rose-200',
        primary: 'text-white bg-navy-900 hover:bg-navy-800 border-navy-900'
    };
    return `<button type="button" data-act="${action}" data-id="${escapeHtml(id)}" data-sub="${escapeHtml(sub)}" class="px-3 py-2 rounded-lg border text-xs font-bold whitespace-nowrap transition ${styles[style]}">${label}</button>`;
}

function statusBadge(text, good) {
    return `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${good ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}">${escapeHtml(text)}</span>`;
}

function adminCard(title, actions, body) {
    return `
        <div class="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
                <h3 class="font-display font-bold text-base text-navy-900">${title}</h3>
                <div class="flex flex-wrap gap-2">${actions}</div>
            </div>
            ${body}
        </div>
    `;
}

function adminRow(main, actions) {
    return `
        <div class="flex flex-wrap items-center justify-between gap-2 py-2 border-t border-slate-100">
            <div class="text-sm text-navy-900 min-w-0 break-words">${main}</div>
            <div class="flex flex-wrap gap-2">${actions}</div>
        </div>
    `;
}

const rowActions = html => `<div class="flex gap-2">${html}</div>`;

// --- Form serbaguna ---
function openAdminForm({ title, fields, submitLabel = 'Simpan', onSubmit }) {
    const inputClass = 'w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-court-500 disabled:bg-slate-100 disabled:text-slate-400';
    document.getElementById('admin-form-title').textContent = title;
    document.getElementById('admin-form-submit').textContent = submitLabel;
    document.getElementById('admin-form-fields').innerHTML = fields.map(field => {
        const { name, label, type = 'text', value = '', hint = '', disabled = false } = field;
        const attrs = `name="${name}" id="af-${name}" ${disabled ? 'disabled' : ''}`;
        if (type === 'checkbox') {
            return `<label class="flex items-center gap-2 text-sm font-semibold text-navy-900"><input type="checkbox" ${attrs} class="w-4 h-4" ${value ? 'checked' : ''}> ${label}</label>`;
        }
        let control;
        if (type === 'select') {
            control = `<select ${attrs} class="${inputClass}">${field.options.map(([v, text]) =>
                `<option value="${escapeHtml(v)}" ${String(v) === String(value) ? 'selected' : ''}>${escapeHtml(text)}</option>`).join('')}</select>`;
        } else if (type === 'textarea') {
            control = `<textarea ${attrs} rows="3" class="${inputClass}">${escapeHtml(value)}</textarea>`;
        } else {
            control = `<input type="${type}" ${attrs} value="${escapeHtml(value)}" class="${inputClass}" autocomplete="${type === 'password' ? 'new-password' : 'off'}">`;
        }
        return `<div>
            <label for="af-${name}" class="block text-xs font-bold uppercase text-slate-500 mb-1">${label}</label>
            ${control}
            ${hint ? `<p class="text-[11px] text-slate-400 mt-1">${hint}</p>` : ''}
        </div>`;
    }).join('');
    showFormError('admin-form-error', '');
    adminFormHandler = { fields, onSubmit };
    document.getElementById('modal-admin').classList.remove('hidden');
}

function closeAdminForm() {
    adminFormHandler = null;
    document.getElementById('modal-admin').classList.add('hidden');
    document.getElementById('admin-form-fields').innerHTML = '';
}

async function submitAdminForm(e) {
    e.preventDefault();
    const handler = adminFormHandler;
    if (!handler || !isAdmin()) return;
    const elements = e.target.elements;
    const values = {};
    handler.fields.forEach(({ name, type }) => {
        const el = elements.namedItem(name);
        values[name] = type === 'checkbox' ? el.checked : type === 'password' ? el.value : el.value.trim();
    });
    const button = document.getElementById('admin-form-submit');
    button.disabled = true;
    try {
        // onSubmit mengembalikan teks error, atau kosong jika berhasil
        const error = await handler.onSubmit(values);
        if (error) showFormError('admin-form-error', error);
        else if (adminFormHandler === handler) closeAdminForm();
    } catch (err) {
        showFormError('admin-form-error', err.message);
    } finally {
        button.disabled = false;
    }
}

// =====================================================================
// TAMPILAN SETIAP TAB
// =====================================================================
const adminViews = {
    bookings() {
        return adminButton('+ Tambah Reservasi', 'bookingAdd', '', '', 'primary') +
            adminTable(['Tiket', 'Pemain', 'Jadwal', 'Total', 'Status', 'Aksi'], db.bookings.map(b => {
                const owner = findUser(b.userId);
                const paid = b.status === 'LUNAS';
                return `
                    <tr>
                        <td class="${CELL} font-mono whitespace-nowrap">#${escapeHtml(b.ticketId)}</td>
                        <td class="${CELL} font-semibold text-navy-900">${escapeHtml(owner ? owner.name : 'Akun dihapus')}</td>
                        <td class="${CELL} min-w-[220px]">
                            <p class="font-semibold text-navy-900">${escapeHtml(b.title)}</p>
                            <p class="text-xs text-slate-500">${escapeHtml(b.schedule)}</p>
                        </td>
                        <td class="${CELL} whitespace-nowrap">${formatRupiah(b.totalPaid)}</td>
                        <td class="${CELL}">${statusBadge(b.status, paid)}</td>
                        <td class="${CELL}">${rowActions(
                            adminButton('Ubah', 'bookingEdit', b.ticketId) +
                            adminButton(paid ? 'Batalkan' : 'Pulihkan', 'bookingToggle', b.ticketId) +
                            adminButton('Hapus', 'bookingDelete', b.ticketId, '', 'danger'))}</td>
                    </tr>
                `;
            }), 'Belum ada reservasi.');
    },

    matches() {
        return adminButton('+ Buat Open Match', 'matchAdd', '', '', 'primary') +
            (db.openMatches.map(m => adminCard(
                `${escapeHtml(m.club)} <span class="text-xs font-semibold text-slate-500">• ${escapeHtml(m.level)}</span>`,
                adminButton('Ubah', 'matchEdit', m.id) + adminButton('Hapus', 'matchDelete', m.id, '', 'danger'),
                `<p class="text-xs text-slate-500">${escapeHtml(m.court)} • ${escapeHtml(m.time)} • ${formatRupiah(m.feePerPerson)}/orang</p>
                 <p class="text-xs font-bold text-navy-900">Pemain ${m.players.length}/${m.maxPlayers}</p>
                 ${m.players.map((p, i) => adminRow(
                     `${escapeHtml(p.name)} <span class="text-xs text-slate-400">${p.userId ? 'akun terdaftar' : 'tamu'}</span>`,
                     adminButton('Keluarkan', 'playerRemove', m.id, i, 'danger'))).join('')}
                 ${m.players.length < m.maxPlayers ? adminButton('+ Tambah Pemain', 'playerAdd', m.id) : ''}`
            )).join('') || '<p class="text-sm text-slate-400 py-8 text-center">Belum ada sesi open match.</p>');
    },

    users() {
        return adminButton('+ Tambah Akun', 'userAdd', '', '', 'primary') +
            adminTable(['Nama', 'Email / WhatsApp', 'Peran', 'Level', 'Status', 'Aksi'], db.users.map(u => {
                const self = u.id === state.user.id;
                return `
                    <tr>
                        <td class="${CELL} font-semibold text-navy-900">${escapeHtml(u.name)}${self ? ' <span class="text-xs text-court-600">(Anda)</span>' : ''}</td>
                        <td class="${CELL}">${escapeHtml(u.contact)}</td>
                        <td class="${CELL}">${u.role === 'admin' ? 'Admin' : 'Pemain'}</td>
                        <td class="${CELL} whitespace-nowrap">${escapeHtml(u.level)}</td>
                        <td class="${CELL}">${statusBadge(u.active ? 'Aktif' : 'Nonaktif', u.active)}</td>
                        <td class="${CELL}">${rowActions(
                            adminButton('Ubah', 'userEdit', u.id) + (self ? '' :
                            adminButton(u.active ? 'Nonaktifkan' : 'Aktifkan', 'userToggle', u.id) +
                            adminButton('Hapus', 'userDelete', u.id, '', 'danger')))}</td>
                    </tr>
                `;
            }), 'Belum ada akun.');
    },

    clubs() {
        return adminButton('+ Tambah Klub', 'clubAdd', '', '', 'primary') +
            db.settings.clubs.map(club => adminCard(
                escapeHtml(club.name),
                adminButton('+ Lapangan', 'courtAdd', club.id) + adminButton('Ubah Klub', 'clubEdit', club.id) +
                adminButton('Hapus Klub', 'clubDelete', club.id, '', 'danger'),
                `<p class="text-xs text-slate-500">${escapeHtml(club.area)} • Rating ${escapeHtml(club.rating)} • ${escapeHtml(club.facilities.join(', '))}</p>` +
                club.courts.map(court => adminRow(
                    `${escapeHtml(court.name)} <span class="text-xs text-slate-500">• ${escapeHtml(court.type)} • ${formatRupiah(court.pricePerHour)}/jam</span>`,
                    adminButton('Ubah', 'courtEdit', club.id, court.id) + adminButton('Hapus', 'courtDelete', club.id, court.id, 'danger')
                )).join('')
            )).join('');
    },

    schedule() {
        const { prices, timeSlots } = db.settings;
        return adminCard('Harga Tambahan', adminButton('Ubah Harga', 'priceEdit'),
            adminRow(`Sewa raket: <b>${formatRupiah(prices.racket)}</b>`, '') +
            adminRow(`Tabung bola: <b>${formatRupiah(prices.ball)}</b>`, '') +
            adminRow(`Biaya layanan: <b>${formatRupiah(prices.serviceFee)}</b>`, '') +
            '<p class="text-xs text-slate-400">Harga sewa lapangan diatur di tab Klub &amp; Lapangan.</p>') +
        adminCard('Jam Main', adminButton('+ Tambah Jam', 'slotAdd'),
            '<p class="text-xs text-slate-400">Berlaku untuk semua klub dan tanggal.</p>' +
            (timeSlots.map(slot => adminRow(
                `<b>${slot.time} WIB</b> ${statusBadge(slot.available ? 'Tersedia' : 'Penuh', slot.available)}`,
                adminButton(slot.available ? 'Tandai Penuh' : 'Buka', 'slotToggle', slot.time) +
                adminButton('Hapus', 'slotDelete', slot.time, '', 'danger')
            )).join('') || '<p class="text-sm text-slate-400">Belum ada jam.</p>'));
    },

    payments() {
        return adminButton('+ Tambah Metode', 'paymentAdd', '', '', 'primary') +
            adminCard('Metode Pembayaran', '', db.settings.payments.map(p => adminRow(
                `<b>${escapeHtml(p.name)}</b> ${statusBadge(p.active ? 'Aktif' : 'Nonaktif', p.active)}<p class="text-xs text-slate-500">${escapeHtml(p.desc)}</p>`,
                adminButton('Ubah', 'paymentEdit', p.id) +
                adminButton(p.active ? 'Nonaktifkan' : 'Aktifkan', 'paymentToggle', p.id) +
                adminButton('Hapus', 'paymentDelete', p.id, '', 'danger')
            )).join(''));
    },

    content() {
        return Object.entries(CONTENT_GROUPS).map(([key, group]) => adminCard(
            group.title, adminButton('Ubah', 'contentEdit', key),
            group.fields.map(([name, label]) => adminRow(
                `<span class="text-xs font-bold text-slate-400">${label}</span><p>${escapeHtml(db.settings.content[name]) || '—'}</p>`, ''
            )).join('')
        )).join('') + adminCard('Akses Demo', '', adminRow(
            `Tombol akun demo &amp; masuk cepat tanpa password ${statusBadge(db.settings.content.showDemo ? 'Ditampilkan' : 'Disembunyikan', db.settings.content.showDemo)}`,
            adminButton(db.settings.content.showDemo ? 'Sembunyikan' : 'Tampilkan', 'demoToggle')
        ));
    },

    data() {
        return adminCard('Cadangkan Data', adminButton('Unduh Backup', 'backupExport', '', '', 'primary'),
            '<p class="text-xs text-slate-500">File backup berisi data akun termasuk hash password. Simpan di tempat aman.</p>') +
        adminCard('Pulihkan dari Backup', '<input type="file" id="backup-file" accept=".json,application/json" class="text-xs max-w-full">',
            '<p class="text-xs text-slate-500">Seluruh data saat ini akan diganti isi file. Hanya gunakan file backup milik Anda sendiri.</p>') +
        adminCard('Reset Website', adminButton('Reset ke Data Awal', 'dataReset', '', '', 'danger'),
            '<p class="text-xs text-slate-500">Menghapus semua akun, reservasi, dan perubahan. Password akun demo kembali seperti semula.</p>');
    }
};

const CONTENT_GROUPS = {
    hero: { title: 'Beranda', fields: [
        ['heroBadge', 'Label atas'], ['heroTitleStart', 'Judul (awal)'], ['heroTitleHighlight', 'Judul (disorot)'],
        ['heroTitleEnd', 'Judul (akhir)'], ['heroDescription', 'Deskripsi']
    ] },
    stats: { title: 'Angka Statistik Beranda', fields: [
        ['stat1Value', 'Angka 1'], ['stat1Label', 'Keterangan 1'], ['stat2Value', 'Angka 2'],
        ['stat2Label', 'Keterangan 2'], ['stat3Value', 'Angka 3'], ['stat3Label', 'Keterangan 3']
    ] },
    footer: { title: 'Footer', fields: [['footerText', 'Teks footer'], ['footerCities', 'Daftar kota']] },
    dashboard: { title: 'Halaman Pemain', fields: [
        ['bookingTitle', 'Judul booking'], ['bookingSubtitle', 'Subjudul booking'], ['promoText', 'Teks promo (kosongkan untuk menyembunyikan)'],
        ['matchTitle', 'Judul open match'], ['matchSubtitle', 'Subjudul open match']
    ] },
    addons: { title: 'Perlengkapan Tambahan', fields: [
        ['racketName', 'Nama raket'], ['racketDesc', 'Keterangan raket'], ['ballName', 'Nama bola'], ['ballDesc', 'Keterangan bola']
    ] }
};

function renderAdmin() {
    const players = db.users.filter(u => u.role === 'user');
    const activeBookings = db.bookings.filter(b => b.status === 'LUNAS');

    document.getElementById('admin-name').textContent = state.user.name;
    document.getElementById('admin-stat-users').textContent = players.length;
    document.getElementById('admin-stat-bookings').textContent = activeBookings.length;
    document.getElementById('admin-stat-revenue').textContent = formatRupiah(activeBookings.reduce((sum, b) => sum + b.totalPaid, 0));
    document.getElementById('admin-stat-matches').textContent = db.openMatches.length;

    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
        btn.className = 'admin-tab-btn px-4 py-2 rounded-xl text-xs font-bold transition ' +
            (btn.dataset.tab === adminTab ? 'bg-navy-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100');
    });

    document.getElementById('admin-panel').innerHTML = adminViews[adminTab]();
}

// =====================================================================
// FORM TAMBAH / UBAH
// =====================================================================
function bookingForm(ticketId) {
    const booking = ticketId && findBooking(ticketId);
    if (booking) {
        const fields = [
            { name: 'userId', label: 'Pemilik tiket', type: 'select', value: booking.userId, disabled: !!booking.matchId,
              options: db.users.map(u => [u.id, u.name]).concat(findUser(booking.userId) ? [] : [[booking.userId, 'Akun dihapus']]),
              hint: booking.matchId ? 'Tiket open match tidak bisa dipindahkan. Atur lewat daftar pemain.' : '' },
            { name: 'title', label: 'Lapangan / judul', value: booking.title },
            { name: 'schedule', label: 'Jadwal', value: booking.schedule },
            { name: 'details', label: 'Detail', value: booking.details },
            { name: 'totalPaid', label: 'Total (Rp)', type: 'number', value: booking.totalPaid },
            { name: 'paymentMethod', label: 'Metode pembayaran', value: booking.paymentMethod }
        ];
        return openAdminForm({
            title: `Ubah Reservasi #${ticketId}`, fields,
            onSubmit(v) {
                const target = findBooking(ticketId);
                const total = toAmount(v.totalPaid);
                if (!target) return 'Reservasi sudah tidak ada.';
                if (!v.title || !v.schedule) return 'Judul dan jadwal wajib diisi.';
                if (total === null) return 'Total harus angka 0 atau lebih.';
                if (target.matchId) v.userId = target.userId;
                Object.assign(target, v, { totalPaid: total });
                commit('Reservasi diperbarui.');
            }
        });
    }
    openAdminForm({
        title: 'Tambah Reservasi',
        fields: [
            { name: 'userId', label: 'Pemain', type: 'select', options: db.users.filter(u => u.active).map(u => [u.id, `${u.name} (${u.contact})`]) },
            { name: 'court', label: 'Lapangan', type: 'select', options: courtOptions() },
            { name: 'date', label: 'Tanggal', type: 'date' },
            { name: 'time', label: 'Jam mulai', type: 'time', value: '19:00' },
            { name: 'duration', label: 'Durasi (jam)', type: 'number', value: 2 },
            { name: 'total', label: 'Total (Rp)', type: 'number', hint: 'Kosongkan untuk dihitung otomatis.' },
            { name: 'paymentMethod', label: 'Metode pembayaran', type: 'select',
              options: options(db.settings.payments.map(p => p.name).concat('Tunai di Klub')) }
        ],
        onSubmit(v) {
            const { club, court } = parseCourt(v.court);
            const duration = toAmount(v.duration);
            if (!findUser(v.userId) || !court) return 'Pilih pemain dan lapangan.';
            if (!v.date || !v.time) return 'Tanggal dan jam wajib diisi.';
            if (!duration || duration > 12) return 'Durasi harus 1 sampai 12 jam.';
            const total = v.total === '' ? court.pricePerHour * duration + db.settings.prices.serviceFee : toAmount(v.total);
            if (total === null) return 'Total harus angka 0 atau lebih.';
            const dateLabel = new Date(v.date + 'T00:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
            db.bookings.unshift({
                ticketId: createOrderId().slice(1), userId: v.userId, matchId: null, type: 'Court Reservation',
                title: `${club.name} — ${court.name}`,
                schedule: `${dateLabel} • ${formatTimeRange(v.time, duration)}`,
                details: `Durasi ${duration} Jam • Dibuat oleh admin`,
                totalPaid: total, paymentMethod: v.paymentMethod, status: 'LUNAS'
            });
            commit('Reservasi ditambahkan.');
        }
    });
}

// Mengaktifkan lagi tiket yang dibatalkan
function restoreBooking(booking) {
    const owner = findUser(booking.userId);
    if (!owner) return 'Akun pemilik tiket sudah dihapus.';
    if (booking.matchId) {
        const match = findMatch(booking.matchId);
        if (!match) return 'Sesi open match tiket ini sudah dihapus.';
        if (db.bookings.some(b => b !== booking && b.status === 'LUNAS' && b.matchId === match.id && b.userId === owner.id)) {
            return 'Pemain ini sudah punya tiket aktif di sesi tersebut.';
        }
        if (!match.players.some(p => p.userId === owner.id)) {
            if (match.players.length >= match.maxPlayers) return 'Sesi open match sudah penuh.';
            match.players.push(toPlayer(owner));
        }
    }
    booking.status = 'LUNAS';
    return '';
}

function matchForm(matchId) {
    const match = matchId && findMatch(matchId);
    const courts = courtOptions();
    let selected = courts[0][0];
    if (match) {
        const found = courts.find(([, label]) => label === `${match.club} — ${match.court}`);
        if (!found) courts.unshift(['keep', `${match.club} — ${match.court} (saat ini)`]);
        selected = found ? found[0] : 'keep';
    }
    openAdminForm({
        title: match ? 'Ubah Open Match' : 'Buat Open Match',
        fields: [
            { name: 'court', label: 'Klub & lapangan', type: 'select', options: courts, value: selected },
            { name: 'time', label: 'Waktu main', value: match ? match.time : 'Besok, 19:00 - 21:00 WIB' },
            { name: 'level', label: 'Target level', type: 'select', options: options(LEVELS), value: match ? match.level : 'Intermediate' },
            { name: 'fee', label: 'Patungan per orang (Rp)', type: 'number', value: match ? match.feePerPerson : 130000 }
        ],
        onSubmit(v) {
            const target = matchId ? findMatch(matchId) : { id: newId('om'), maxPlayers: 4, players: [] };
            const fee = toAmount(v.fee);
            if (!target) return 'Sesi sudah tidak ada.';
            if (!v.time) return 'Waktu main wajib diisi.';
            if (fee === null) return 'Patungan harus angka 0 atau lebih.';
            const venue = v.court === 'keep' ? { club: target.club, court: target.court } : null;
            const picked = venue ? null : parseCourt(v.court);
            if (!venue && !picked.court) return 'Pilih lapangan.';
            Object.assign(target, venue || { club: picked.club.name, court: picked.court.name },
                { time: v.time, level: v.level, feePerPerson: fee });
            if (!matchId) db.openMatches.unshift(target);
            syncMatchBookings(target);
            commit(matchId ? 'Open match diperbarui.' : 'Open match dibuat.');
        }
    });
}

function playerForm(matchId) {
    const match = findMatch(matchId);
    const available = db.users.filter(u => u.active && !match.players.some(p => p.userId === u.id));
    openAdminForm({
        title: 'Tambah Pemain',
        fields: [
            { name: 'userId', label: 'Akun terdaftar', type: 'select',
              options: [['', '— Pemain tamu (tanpa akun) —']].concat(available.map(u => [u.id, `${u.name} (${u.contact})`])),
              hint: 'Akun terdaftar otomatis mendapat tiket.' },
            { name: 'guestName', label: 'Nama tamu (jika tanpa akun)' }
        ],
        submitLabel: 'Tambahkan',
        onSubmit(v) {
            const target = findMatch(matchId);
            if (!target || target.players.length >= target.maxPlayers) return 'Sesi sudah penuh atau tidak ada.';
            if (v.userId) {
                const user = findUser(v.userId);
                if (!user || target.players.some(p => p.userId === user.id)) return 'Pemain tidak bisa ditambahkan.';
                target.players.push(toPlayer(user));
                db.bookings.unshift({
                    ticketId: createOrderId().slice(1), userId: user.id, matchId: target.id, type: 'Open Match',
                    title: `${target.club} — ${target.court}`, schedule: target.time,
                    details: `Open Match (${target.level}) • Ditambahkan admin`,
                    totalPaid: target.feePerPerson, paymentMethod: 'Dicatat Admin', status: 'LUNAS'
                });
            } else {
                if (!v.guestName) return 'Pilih akun atau isi nama tamu.';
                target.players.push({ name: v.guestName, level: target.level, side: 'Right', initials: getInitials(v.guestName) });
            }
            commit('Pemain ditambahkan.');
        }
    });
}

function userForm(userId) {
    const user = userId && findUser(userId);
    const self = !!user && user.id === state.user.id;
    openAdminForm({
        title: user ? 'Ubah Akun' : 'Tambah Akun',
        fields: [
            { name: 'name', label: 'Nama lengkap', value: user ? user.name : '' },
            { name: 'contact', label: 'Email / No. WhatsApp', value: user ? user.contact : '' },
            { name: 'password', label: user ? 'Password baru' : 'Password', type: 'password',
              hint: (user ? 'Kosongkan jika tidak diganti. ' : '') + 'Minimal 8 karakter, huruf dan angka.' },
            { name: 'role', label: 'Peran', type: 'select', options: [['user', 'Pemain'], ['admin', 'Admin']],
              value: user ? user.role : 'user', disabled: self },
            { name: 'level', label: 'Level', type: 'select', options: options(LEVELS), value: user ? user.level : 'Beginner' },
            { name: 'hand', label: 'Preferensi tangan', type: 'select', options: options(HANDS), value: user ? user.hand : HANDS[0] },
            { name: 'side', label: 'Posisi favorit', type: 'select', options: options(SIDES), value: user ? user.side : SIDES[0] },
            { name: 'active', label: 'Akun aktif', type: 'checkbox', value: user ? user.active : true, disabled: self }
        ],
        async onSubmit({ password, ...profile }) {
            const loginId = normalizeLoginId(profile.contact);
            const isTaken = () => db.users.some(u => u.loginId === loginId && u.id !== userId);
            if (!profile.name) return 'Nama wajib diisi.';
            if (!isValidLoginId(loginId)) return 'Isi email atau nomor WhatsApp yang valid.';
            if (isTaken()) return 'Email/No. WhatsApp ini sudah terdaftar.';
            if ((!user || password) && !isValidPassword(password)) return 'Password minimal 8 karakter, berisi huruf dan angka.';
            // Admin tidak bisa mengunci dirinya sendiri
            if (self) Object.assign(profile, { role: 'admin', active: true });

            const salt = createSalt();
            const passwordHash = password ? await hashPassword(password, salt) : null;
            if (!isAdmin()) return 'Sesi admin berakhir.';
            if (isTaken()) return 'Email/No. WhatsApp ini sudah terdaftar.';

            let target = userId ? findUser(userId) : null;
            if (userId && !target) return 'Akun sudah tidak ada.';
            if (!target) {
                target = { id: newId('u') };
                db.users.push(target);
            }
            Object.assign(target, profile, { loginId, initials: getInitials(profile.name) });
            if (passwordHash) Object.assign(target, { salt, passwordHash });
            db.openMatches.forEach(m => m.players.forEach(p => {
                if (p.userId === target.id) Object.assign(p, toPlayer(target));
            }));
            commit(userId ? 'Akun diperbarui.' : 'Akun ditambahkan.');
        }
    });
}

function courtFields(court) {
    return [
        { name: 'courtName', label: 'Nama lapangan', value: court ? court.name : '' },
        { name: 'type', label: 'Tipe', type: 'select', options: options(['Indoor', 'Outdoor']), value: court ? court.type : 'Indoor' },
        { name: 'price', label: 'Harga per jam (Rp)', type: 'number', value: court ? court.pricePerHour : 250000 }
    ];
}

function readCourt(v) {
    const price = toAmount(v.price);
    if (!v.courtName) return { error: 'Nama lapangan wajib diisi.' };
    if (price === null) return { error: 'Harga harus angka 0 atau lebih.' };
    return { data: { name: v.courtName, type: v.type, pricePerHour: price } };
}

function clubForm(clubId) {
    const club = clubId && findClub(clubId);
    openAdminForm({
        title: club ? 'Ubah Klub' : 'Tambah Klub',
        fields: [
            { name: 'name', label: 'Nama klub', value: club ? club.name : '' },
            { name: 'area', label: 'Lokasi', value: club ? club.area : '' },
            { name: 'rating', label: 'Rating', value: club ? club.rating : '5.0' },
            { name: 'facilities', label: 'Fasilitas', type: 'textarea', value: club ? club.facilities.join(', ') : '', hint: 'Pisahkan dengan koma.' }
        ].concat(club ? [] : courtFields()),
        onSubmit(v) {
            if (!v.name || !v.area) return 'Nama dan lokasi wajib diisi.';
            if (db.settings.clubs.some(c => c.id !== clubId && c.name.toLowerCase() === v.name.toLowerCase())) return 'Nama klub sudah dipakai.';
            const data = { name: v.name, area: v.area, rating: v.rating, facilities: v.facilities.split(',').map(f => f.trim()).filter(Boolean) };
            if (clubId) {
                const target = findClub(clubId);
                if (!target) return 'Klub sudah tidak ada.';
                db.openMatches.filter(m => m.club === target.name).forEach(m => {
                    m.club = data.name;
                    syncMatchBookings(m);
                });
                Object.assign(target, data);
            } else {
                const first = readCourt(v);
                if (first.error) return first.error;
                db.settings.clubs.push({ id: newId('club'), ...data, courts: [{ id: newId('court'), ...first.data }] });
            }
            commit(clubId ? 'Klub diperbarui.' : 'Klub ditambahkan.');
        }
    });
}

function courtForm(clubId, courtId) {
    const court = courtId && findClub(clubId).courts.find(c => c.id === courtId);
    openAdminForm({
        title: court ? 'Ubah Lapangan' : 'Tambah Lapangan',
        fields: courtFields(court),
        onSubmit(v) {
            const club = findClub(clubId);
            const result = readCourt(v);
            if (!club) return 'Klub sudah tidak ada.';
            if (result.error) return result.error;
            if (club.courts.some(c => c.id !== courtId && c.name.toLowerCase() === result.data.name.toLowerCase())) return 'Nama lapangan sudah dipakai.';
            if (courtId) {
                const target = club.courts.find(c => c.id === courtId);
                if (!target) return 'Lapangan sudah tidak ada.';
                db.openMatches.filter(m => m.club === club.name && m.court === target.name).forEach(m => {
                    m.court = result.data.name;
                    syncMatchBookings(m);
                });
                Object.assign(target, result.data);
            } else {
                club.courts.push({ id: newId('court'), ...result.data });
            }
            commit('Data lapangan disimpan.');
        }
    });
}

function priceForm() {
    const labels = { racket: 'Sewa raket (Rp)', ball: 'Tabung bola (Rp)', serviceFee: 'Biaya layanan (Rp)' };
    openAdminForm({
        title: 'Ubah Harga',
        fields: Object.entries(labels).map(([name, label]) => ({ name, label, type: 'number', value: db.settings.prices[name] })),
        onSubmit(v) {
            const prices = Object.fromEntries(Object.keys(labels).map(k => [k, toAmount(v[k])]));
            if (Object.values(prices).includes(null)) return 'Semua harga harus angka 0 atau lebih.';
            db.settings.prices = prices;
            commit('Harga diperbarui.');
        }
    });
}

function slotForm() {
    openAdminForm({
        title: 'Tambah Jam',
        fields: [{ name: 'time', label: 'Jam mulai', type: 'time' }],
        onSubmit({ time }) {
            if (!/^\d{2}:\d{2}$/.test(time)) return 'Isi jam yang valid.';
            if (db.settings.timeSlots.some(s => s.time === time)) return 'Jam tersebut sudah ada.';
            db.settings.timeSlots.push({ time, available: true });
            db.settings.timeSlots.sort((a, b) => a.time.localeCompare(b.time));
            commit('Jam ditambahkan.');
        }
    });
}

function paymentForm(paymentId) {
    const payment = paymentId && db.settings.payments.find(p => p.id === paymentId);
    openAdminForm({
        title: payment ? 'Ubah Metode Pembayaran' : 'Tambah Metode Pembayaran',
        fields: [
            { name: 'name', label: 'Nama', value: payment ? payment.name : '' },
            { name: 'code', label: 'Singkatan ikon (maks. 4 huruf)', value: payment ? payment.code : '' },
            { name: 'desc', label: 'Keterangan', value: payment ? payment.desc : '' }
        ],
        onSubmit(v) {
            if (!v.name || !v.code) return 'Nama dan singkatan wajib diisi.';
            v.code = v.code.slice(0, 4);
            const target = paymentId && db.settings.payments.find(p => p.id === paymentId);
            if (paymentId && !target) return 'Metode sudah tidak ada.';
            if (target) Object.assign(target, v);
            else db.settings.payments.push({ id: newId('pay'), ...v, active: true });
            commit('Metode pembayaran disimpan.');
        }
    });
}

function contentForm(groupKey) {
    const group = CONTENT_GROUPS[groupKey];
    openAdminForm({
        title: `Ubah ${group.title}`,
        fields: group.fields.map(([name, label]) => ({
            name, label, value: db.settings.content[name],
            type: /Description|Subtitle|footerText/.test(name) ? 'textarea' : 'text'
        })),
        onSubmit(v) {
            Object.assign(db.settings.content, v);
            commit('Konten website diperbarui.');
        }
    });
}

// =====================================================================
// BACKUP & RESET
// =====================================================================
function exportBackup() {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' }));
    link.download = `padelhub-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

// Tolak file yang bentuk datanya tidak sesuai
function isValidBackup(data) {
    const isId = v => typeof v === 'string' && /^[\w-]+$/.test(v);
    const isMoney = v => Number.isInteger(v) && v >= 0;
    const hasText = (obj, keys) => !!obj && keys.every(k => typeof obj[k] === 'string');
    const every = (list, test) => Array.isArray(list) && list.every(test);
    const s = data && data.settings;
    return !!s &&
        every(data.users, u => isId(u.id) && ['admin', 'user'].includes(u.role) && typeof u.active === 'boolean' &&
            hasText(u, ['name', 'contact', 'loginId', 'level', 'hand', 'side', 'initials', 'salt', 'passwordHash'])) &&
        data.users.some(u => u.role === 'admin' && u.active) &&
        every(data.openMatches, m => isId(m.id) && isMoney(m.feePerPerson) && m.maxPlayers === 4 &&
            hasText(m, ['club', 'court', 'time', 'level']) &&
            every(m.players, p => hasText(p, ['name', 'level', 'side', 'initials']) && (p.userId === undefined || isId(p.userId)))) &&
        every(data.bookings, b => isId(b.ticketId) && isId(b.userId) && (!b.matchId || isId(b.matchId)) && isMoney(b.totalPaid) &&
            ['LUNAS', 'DIBATALKAN'].includes(b.status) && hasText(b, ['type', 'title', 'schedule', 'details', 'paymentMethod'])) &&
        every(s.clubs, c => isId(c.id) && hasText(c, ['name', 'area', 'rating']) && every(c.facilities, f => typeof f === 'string') &&
            every(c.courts, k => isId(k.id) && hasText(k, ['name', 'type']) && isMoney(k.pricePerHour)) && c.courts.length > 0) &&
        s.clubs.length > 0 &&
        every(s.timeSlots, t => /^\d{2}:\d{2}$/.test(t.time) && typeof t.available === 'boolean') &&
        !!s.prices && ['racket', 'ball', 'serviceFee'].every(k => isMoney(s.prices[k])) &&
        every(s.payments, p => isId(p.id) && hasText(p, ['name', 'code', 'desc']) && typeof p.active === 'boolean') &&
        s.payments.some(p => p.active) &&
        !!s.content && Object.entries(DEFAULT_SETTINGS.content).every(([k, v]) => typeof s.content[k] === typeof v);
}

// Setelah data diganti, keluar jika akun yang dipakai sudah tidak berlaku
function afterDataReplaced(message) {
    saveDb();
    const user = getSessionUser();
    if (user && user.role === 'admin') {
        state.user = user;
        resetUiState();
        navigateTo('admin');
        showToast(message);
    } else {
        storageRemove(SESSION_KEY);
        state.user = null;
        resetUiState();
        navigateTo('login');
        showToast(`${message} Silakan login kembali.`);
    }
}

async function importBackup(file) {
    let data;
    try {
        data = JSON.parse(await file.text());
    } catch (e) {
        data = null;
    }
    if (!isAdmin()) return;
    if (!data || !data.settings || !isValidBackup(data)) {
        showToast('File backup tidak valid. Data tidak diubah.', 'info');
        renderAdmin();
        return;
    }
    if (!confirm('Ganti SEMUA data saat ini dengan isi file backup?')) {
        renderAdmin();
        return;
    }
    db = data;
    afterDataReplaced('Data berhasil dipulihkan.');
}

async function resetData() {
    if (!confirm('Hapus semua data dan kembali ke data awal?')) return;
    if (!confirm('Tindakan ini tidak bisa dibatalkan. Lanjutkan?')) return;
    storageRemove(DB_KEY);
    await initDatabase();
    afterDataReplaced('Website direset ke data awal.');
}

// =====================================================================
// AKSI TOMBOL
// =====================================================================
const adminActions = {
    tab(id) {
        adminTab = id;
        renderAdmin();
    },

    bookingAdd: () => bookingForm(),
    bookingEdit: id => bookingForm(id),
    bookingToggle(id) {
        const booking = findBooking(id);
        if (!booking) return;
        if (booking.status === 'LUNAS') {
            if (!confirm(`Batalkan reservasi #${id}?`)) return;
            cancelBookingRecord(id);
            commit(`Reservasi #${id} dibatalkan.`);
        } else {
            const error = restoreBooking(booking);
            if (error) showToast(error, 'info');
            else commit(`Reservasi #${id} dipulihkan.`);
        }
    },
    bookingDelete(id) {
        const booking = findBooking(id);
        if (!booking || !confirm(`Hapus permanen reservasi #${id}?`)) return;
        if (booking.status === 'LUNAS') cancelBookingRecord(id);
        db.bookings = db.bookings.filter(b => b !== booking);
        commit('Reservasi dihapus.');
    },

    matchAdd: () => matchForm(),
    matchEdit: id => matchForm(id),
    matchDelete(id) {
        if (!confirm('Hapus sesi ini? Tiket pemain di sesi ini ikut dibatalkan.')) return;
        db.openMatches = db.openMatches.filter(m => m.id !== id);
        db.bookings.forEach(b => {
            if (b.matchId === id) b.status = 'DIBATALKAN';
        });
        commit('Sesi open match dihapus.');
    },
    playerAdd: id => playerForm(id),
    playerRemove(id, index) {
        const match = findMatch(id);
        const player = match && match.players[Number(index)];
        if (!player || !confirm(`Keluarkan ${player.name} dari sesi ini? Tiketnya ikut dibatalkan.`)) return;
        match.players.splice(Number(index), 1);
        if (player.userId) {
            db.bookings.forEach(b => {
                if (b.matchId === id && b.userId === player.userId) b.status = 'DIBATALKAN';
            });
        }
        commit('Pemain dikeluarkan.');
    },

    userAdd: () => userForm(),
    userEdit: id => userForm(id),
    userToggle(id) {
        const user = findUser(id);
        if (!user || user.id === state.user.id) return;
        user.active = !user.active;
        commit(`Akun ${user.name} ${user.active ? 'diaktifkan' : 'dinonaktifkan'}.`);
    },
    userDelete(id) {
        const user = findUser(id);
        if (!user || user.id === state.user.id || !confirm(`Hapus akun ${user.name}? Tiket aktifnya akan dibatalkan.`)) return;
        db.bookings.forEach(b => {
            if (b.userId === id) b.status = 'DIBATALKAN';
        });
        db.openMatches.forEach(m => { m.players = m.players.filter(p => p.userId !== id); });
        db.users = db.users.filter(u => u.id !== id);
        commit(`Akun ${user.name} dihapus.`);
    },

    clubAdd: () => clubForm(),
    clubEdit: id => clubForm(id),
    clubDelete(id) {
        const club = findClub(id);
        if (!club) return;
        if (db.settings.clubs.length === 1) return showToast('Minimal harus ada satu klub.', 'info');
        if (!confirm(`Hapus ${club.name}? Reservasi dan open match yang sudah ada tidak ikut terhapus.`)) return;
        db.settings.clubs = db.settings.clubs.filter(c => c !== club);
        commit('Klub dihapus.');
    },
    courtAdd: id => courtForm(id),
    courtEdit: (id, courtId) => courtForm(id, courtId),
    courtDelete(id, courtId) {
        const club = findClub(id);
        if (!club) return;
        if (club.courts.length === 1) return showToast('Klub harus punya minimal satu lapangan.', 'info');
        if (!confirm('Hapus lapangan ini?')) return;
        club.courts = club.courts.filter(c => c.id !== courtId);
        commit('Lapangan dihapus.');
    },

    priceEdit: () => priceForm(),
    slotAdd: () => slotForm(),
    slotToggle(time) {
        const slot = db.settings.timeSlots.find(s => s.time === time);
        if (!slot) return;
        slot.available = !slot.available;
        commit(`Jam ${time} ${slot.available ? 'dibuka' : 'ditandai penuh'}.`);
    },
    slotDelete(time) {
        if (!confirm(`Hapus jam ${time}?`)) return;
        db.settings.timeSlots = db.settings.timeSlots.filter(s => s.time !== time);
        commit('Jam dihapus.');
    },

    paymentAdd: () => paymentForm(),
    paymentEdit: id => paymentForm(id),
    paymentToggle(id) {
        const payment = db.settings.payments.find(p => p.id === id);
        if (!payment) return;
        if (payment.active && db.settings.payments.filter(p => p.active).length === 1) {
            return showToast('Minimal harus ada satu metode pembayaran aktif.', 'info');
        }
        payment.active = !payment.active;
        commit('Metode pembayaran diperbarui.');
    },
    paymentDelete(id) {
        if (!db.settings.payments.some(p => p.active && p.id !== id)) {
            return showToast('Minimal harus ada satu metode pembayaran aktif.', 'info');
        }
        if (!confirm('Hapus metode pembayaran ini?')) return;
        db.settings.payments = db.settings.payments.filter(p => p.id !== id);
        commit('Metode pembayaran dihapus.');
    },

    contentEdit: key => contentForm(key),
    demoToggle() {
        db.settings.content.showDemo = !db.settings.content.showDemo;
        commit('Pengaturan akses demo diperbarui.');
    },

    backupExport: () => exportBackup(),
    dataReset: () => resetData()
};

document.getElementById('view-admin').addEventListener('click', e => {
    const button = e.target.closest('[data-act]');
    if (!button || !isAdmin()) return;
    adminActions[button.dataset.act](button.dataset.id, button.dataset.sub);
});

document.getElementById('view-admin').addEventListener('change', e => {
    if (e.target.id === 'backup-file' && e.target.files[0] && isAdmin()) importBackup(e.target.files[0]);
});

document.getElementById('admin-form').addEventListener('submit', submitAdminForm);
