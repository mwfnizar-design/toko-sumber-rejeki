/* Toko Sumber Rejeki — logika aplikasi (akuntansi, kasir, stok, laporan) */
'use strict';
const UIKEY = 'sr_ui_v1';
const LOGO = 'assets/logo.webp';

/* ---------- utils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = n => { n = Math.round(+n || 0); return (n < 0 ? '-' : '') + 'Rp ' + Math.abs(n).toLocaleString('id-ID'); };
const nf = n => (+n || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 });
const parseRp = s => { const d = String(s ?? '').replace(/[^\d]/g, ''); return d ? parseInt(d, 10) : 0; };
const parseNum = s => { const v = parseFloat(String(s ?? '').replace(/\./g, '').replace(',', '.')); return isFinite(v) ? v : 0; };
const pad = n => String(n).padStart(2, '0');
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const fromISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = fromISO(s); d.setDate(d.getDate() + n); return toISO(d); };
const daysBetween = (a, b) => Math.round((fromISO(b) - fromISO(a)) / 864e5);
const monthEnd = (y, m) => toISO(new Date(y, m, 0));
const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BLN3 = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const fd = s => { if (!s) return ''; const [y, m, d] = s.split('-'); return +d + ' ' + BLN3[m - 1] + ' ' + y; };
const fdl = s => { const [y, m, d] = s.split('-'); return +d + ' ' + BLN[m - 1] + ' ' + y; };
const compact = n => { const a = Math.abs(n), s = n < 0 ? '-' : ''; if (a >= 1e9) return s + (a / 1e9).toFixed(1).replace('.', ',') + ' M'; if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.', ',') + ' jt'; if (a >= 1e3) return s + Math.round(a / 1e3) + ' rb'; return s + Math.round(a); };
const debounce = (f, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };
const todayISO = () => toISO(new Date());

const ICON = {
  dash: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  cart: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
  file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  pkg: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  ledger: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
  search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  edit: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/><path d="m15 5 4 4"/>',
  dl: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
  ul: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
  print: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
  cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  menu: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  up: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
  down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  disk: '<line x1="22" x2="2" y1="12" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" x2="6.01" y1="16" y2="16"/><line x1="10" x2="10.01" y1="16" y2="16"/>',
  tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>'
};
const ic = (n, s = 18) => `<svg class="ico" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`;
const tip = t => `<span class="tip" tabindex="0" role="note" data-tip="${esc(t)}">?</span>`;
const TIPS = {
  hpp: 'HPP (Harga Pokok Penjualan) = modal/harga kulakan dari barang yang berhasil terjual.',
  lk: 'Laba Kotor = Penjualan dikurangi modal barang yang terjual (HPP), sebelum biaya toko.',
  lb: 'Laba Bersih = untung sebenarnya setelah dikurangi modal barang dan semua biaya toko (listrik, gaji, dll.).',
  beban: 'Beban = biaya menjalankan toko, misalnya listrik, gaji, plastik, dan penyusutan.',
  piutang: 'Piutang = uang pelanggan yang belum dibayar (kasbon).',
  utang: 'Utang Dagang = barang yang sudah diambil dari pemasok tetapi belum dibayar.',
  prive: 'Prive = uang toko yang diambil pemilik untuk keperluan pribadi.',
  ekuitas: 'Ekuitas/Modal = hak pemilik: modal yang disetor ditambah laba yang ditahan.',
  neraca: 'Neraca (Posisi Keuangan) = foto kondisi toko pada satu tanggal: apa yang dimiliki, dihutang, dan modal pemilik.',
  coa: 'COA (Chart of Accounts) = daftar akun/pos pencatatan keuangan, masing-masing punya kode.',
  susut: 'Penyusutan = nilai peralatan/bangunan yang berkurang karena dipakai, dicatat sebagai biaya tiap bulan.',
  persediaan: 'Persediaan = barang dagangan yang masih ada di rak/gudang, dihitung dengan harga modal.',
  hpprata: 'Dihitung rata-rata dari nilai persediaan dibagi jumlah stok.'
};

/* ---------- jenis akun (dari sheet Jenis di Excel) ---------- */
const J = (pos, nrm, grp) => ({ pos, nrm, grp });
const JENIS = {
  'Kas': J('N', 'D', 'ASET_KAS'), 'Bank': J('N', 'D', 'ASET_KAS'), 'Akun Piutang': J('N', 'D', 'ASET_KAS'),
  'Persediaan': J('N', 'D', 'PERSEDIAAN'), 'Aktiva Lancar Lainnya': J('N', 'D', 'ASET_LANCAR_LAIN'),
  'Aktiva Tetap': J('N', 'D', 'ASET_TETAP'), 'Akumulasi Penyusutan': J('N', 'K', 'ASET_TETAP'), 'Aktiva Lainnya': J('N', 'D', 'ASET_TETAP'),
  'Akun Hutang': J('N', 'K', 'LIABILITAS'), 'Kewajiban Lancar Lainnya': J('N', 'K', 'LIABILITAS'), 'Kewajiban Jangka Panjang': J('N', 'K', 'LIABILITAS'),
  'Ekuitas': J('N', 'K', 'EKUITAS'),
  'Pendapatan': J('LR', 'K', 'PENDAPATAN'), 'Pendapatan Lainnya': J('LR', 'K', 'PENDAPATAN'),
  'HPP': J('LR', 'D', 'HPP'), 'Beban/Biaya': J('LR', 'D', 'BEBAN'), 'Beban/Biaya Lainnya': J('LR', 'D', 'BEBAN'),
  'Akun Penutup': J('-', 'D', 'PENUTUP')
};
const KATEGORI_OF_GRP = { ASET_KAS: 'Aset', PERSEDIAAN: 'Aset', ASET_LANCAR_LAIN: 'Aset', ASET_TETAP: 'Aset', LIABILITAS: 'Liabilitas', EKUITAS: 'Ekuitas', PENDAPATAN: 'Pendapatan', HPP: 'HPP', BEBAN: 'Beban', PENUTUP: 'Penutup' };
// kategori -> [jenis, kode awal]  (pemetaan form "Tambah Akun Baru" di Excel)
const FORM_JENIS = {
  'Aset': [['Kas', 111], ['Bank', 112], ['Akun Piutang', 115], ['Aktiva Lancar Lainnya', 114], ['Aktiva Tetap', 121], ['Akumulasi Penyusutan', 1211], ['Aktiva Lainnya', 131]],
  'Liabilitas': [['Akun Hutang', 211], ['Kewajiban Lancar Lainnya', 212], ['Kewajiban Jangka Panjang', 221]],
  'Ekuitas': [['Ekuitas', 311]],
  'Pendapatan': [['Pendapatan', 411], ['Pendapatan Lainnya', 421]],
  'HPP': [['HPP', 511]],
  'Beban': [['Beban/Biaya', 611], ['Beban/Biaya Lainnya', 621]]
};
const PERSEDIAAN_START = 1131;

/* kategori barang (pengelompokan otomatis dari nama) */
const KAT_RULES = [
  [/beras|minyak goreng|gula|telur|tepung|garam/i, 'Sembako'], [/galon|air mineral|lpg/i, 'Air & Gas'],
  [/mi instan|bumbu|kecap|saos/i, 'Mi & Bumbu Dapur'], [/rokok/i, 'Rokok'], [/aice|es krim/i, 'Es Krim'],
  [/snack|biskuat|oreo|keju/i, 'Snack & Biskuit'],
  [/susu|yogurt|cimory|pocari|teh|floridina|milo|chocolatos|golda|kopi/i, 'Minuman & Susu'],
  [/shampoo|sabun mandi|pasta gigi/i, 'Perawatan Diri'], [/deterjen|sabun cuci|tisu|obat nyamuk/i, 'Kebersihan Rumah'],
  [/obat|mixagrip|antangin|tolakangin|larutan|kayu putih|oskadon|paracetamol/i, 'Obat & Kesehatan']
];
const katOf = n => { for (const [re, k] of KAT_RULES) if (re.test(n)) return k; return 'Lainnya'; };

/* ---------- penyimpanan (database online Supabase, lihat js/cloud.js) ---------- */
let DB = null;
/* daftar akun standar untuk toko baru (tanpa saldo) */
const BASE_COA = [[111,"Kas Tunai","Kas"],[112,"Bank Mandiri","Bank"],[114,"Perlengkapan Toko","Aktiva Lancar Lainnya"],[121,"Peralatan Toko","Aktiva Tetap"],[1211,"Akumulasi Penyusutan Peralatan Toko","Akumulasi Penyusutan"],[122,"Bangunan","Aktiva Tetap"],[1221,"Akumulasi Penyusutan Bangunan","Akumulasi Penyusutan"],[123,"Tanah","Aktiva Tetap"],[211,"Utang Dagang","Akun Hutang"],[311,"Modal Pemilik","Ekuitas"],[312,"Prive","Ekuitas"],[411,"Penjualan Barang Dagang","Pendapatan"],[511,"Harga Pokok Penjualan","HPP"],[611,"Beban Air & Listrik","Beban/Biaya"],[612,"Beban Perlengkapan Toko","Beban/Biaya"],[613,"Beban Penyusutan Peralatan Toko","Beban/Biaya"],[614,"Beban Penyusutan Bangunan","Beban/Biaya"],[711,"Ikhtisar Rugi Laba","Akun Penutup"],[811,"Laba Bersih","Akun Penutup"],[115,"Piutang Usaha","Akun Piutang"],[615,"Beban Gaji dan Upah","Beban/Biaya"],[616,"Beban Lain-lain","Beban/Biaya"]];
function freshDB() {
  return {
    v: 1, meta: { pemilik: '', user: '', pwHash: null, stokAwalTgl: addDays(todayISO(), -1), minBaru: 5, id: 0 },
    coa: BASE_COA.map(a => ({ kode: a[0], nama: a[1], jenis: a[2], sd: 0, sk: 0 })).sort((a, b) => a.kode - b.kode),
    items: [], jurnal: [], seq: { JL: 0, KL: 0, BY: 0 }
  };
}
/* rapikan data dari cadangan lama sebelum dipakai */
function normDB(d) {
  d.meta = Object.assign({ pemilik: '', user: '', pwHash: null, stokAwalTgl: addDays(todayISO(), -1), minBaru: 5, id: 0 }, d.meta || {});
  d.coa = (d.coa || []).slice().sort((a, b) => a.kode - b.kode);
  d.items = (d.items || []).slice().sort((a, b) => a.kode - b.kode);
  d.jurnal = (d.jurnal || []).slice().sort((a, b) => a.id - b.id);
  d.seq = d.seq || { JL: 0, KL: 0, BY: 0 };
  return d;
}
/* data yang hanya berlaku di perangkat ini (tidak disimpan ke server) */
function prep(d) {
  const u = Cloud.user();
  d.meta.pwHash = null;
  d.meta.user = u && u.email ? u.email.split('@')[0] : (d.meta.user || 'pemilik');
  return d;
}
let UI = { period: { mode: 'rentang', date: '2026-11-25', month: '2026-11', year: 2026, from: '2026-09-01', to: '2026-11-30' } };
function loadUI() { try { const s = localStorage.getItem(UIKEY); if (s) UI = Object.assign(UI, JSON.parse(s)); } catch (e) { } }
function saveUI() { try { localStorage.setItem(UIKEY, JSON.stringify(UI)); } catch (e) { } }
/* ID unik antar perangkat: waktu (ms) x 1000 + acak, selalu naik di perangkat ini */
let _lastId = 0;
function nextId() { let n = Date.now() * 1000 + Math.floor(Math.random() * 1000); if (n <= _lastId) n = _lastId + 1; _lastId = n; return n; }
/* kode perangkat 2 karakter agar nomor bukti dari dua perangkat tidak pernah kembar */
function devTag() {
  try { let t = localStorage.getItem('sr_dev'); if (!t) { t = Math.random().toString(36).replace(/[^a-z0-9]/g, '').slice(0, 2).padEnd(2, 'x'); localStorage.setItem('sr_dev', t); } return t; }
  catch (e) { return 'xx'; }
}
function nextBukti(p) {
  let mx = DB.seq[p] || 0;
  for (const j of DB.jurnal) if (j.bukti.indexOf(p + '-') === 0) { const n = parseInt(j.bukti.slice(3), 10); if (n > mx) mx = n; }
  DB.seq[p] = mx + 1;
  return p + '-' + String(mx + 1).padStart(4, '0') + '-' + devTag();
}
/* semua perubahan data memanggil saveDB(): hanya baris yang berubah dikirim ke server */
function saveDB() { Cloud.markDirty(); }


/* ---------- akuntansi: saldo, mutasi, laporan ---------- */
const coaMap = () => { const m = {}; DB.coa.forEach(a => m[a.kode] = a); return m; };
const itemMap = () => { const m = {}; DB.items.forEach(a => m[a.kode] = a); return m; };
const jinfo = a => JENIS[a.jenis] || JENIS['Beban/Biaya'];
const isPL = a => jinfo(a).pos === 'LR';
/* mutasi bertanda (debet +, kredit -) pada rentang tanggal */
function movement(from, to) {
  const m = {};
  for (const j of DB.jurnal) {
    if (from && j.tgl < from) continue; if (to && j.tgl > to) continue;
    m[j.d] = (m[j.d] || 0) + j.jml; m[j.k] = (m[j.k] || 0) - j.jml;
  }
  return m;
}
/* saldo bertanda = saldo awal COA + mutasi s.d. tanggal */
function balances(to) {
  const mv = movement(null, to), b = {};
  DB.coa.forEach(a => { b[a.kode] = (a.sd || 0) - (a.sk || 0) + (mv[a.kode] || 0); });
  return b;
}
const nat = (a, signed) => jinfo(a).nrm === 'K' ? -signed : signed;

function stockMap(upto) {
  const s = {}; DB.items.forEach(i => s[i.kode] = i.stok || 0);
  for (const j of DB.jurnal) {
    if (!j.item || j.tgl <= DB.meta.stokAwalTgl) continue; if (upto && j.tgl > upto) continue;
    if (s[j.item] !== undefined) s[j.item] += (j.qin || 0) - (j.qout || 0);
  }
  return s;
}
function itemState() {
  const st = stockMap(), bal = balances(), cm = coaMap();
  return DB.items.map(i => {
    const stok = st[i.kode], nilai = bal[i.kode] || 0;
    const hpp = stok > 0 ? nilai / stok : i.hb;
    const status = stok <= 0 ? 'habis' : (stok <= i.min ? 'menipis' : 'aman');
    return Object.assign({}, i, { stokNow: stok, nilai, hppAvg: hpp, status });
  });
}

function periodRange() {
  const p = UI.period; let from, to, label, prev;
  if (p.mode === 'harian') { from = to = p.date; label = fdl(from); prev = [addDays(from, -1), addDays(from, -1)]; }
  else if (p.mode === 'bulanan') {
    const [y, m] = p.month.split('-').map(Number); from = y + '-' + pad(m) + '-01'; to = monthEnd(y, m); label = BLN[m - 1] + ' ' + y;
    const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1; prev = [py + '-' + pad(pm) + '-01', monthEnd(py, pm)];
  } else if (p.mode === 'tahunan') { from = p.year + '-01-01'; to = p.year + '-12-31'; label = 'Tahun ' + p.year; prev = [(p.year - 1) + '-01-01', (p.year - 1) + '-12-31']; }
  else {
    from = p.from <= p.to ? p.from : p.to; to = p.from <= p.to ? p.to : p.from;
    label = fd(from) + ' s.d. ' + fd(to); const n = daysBetween(from, to) + 1; prev = [addDays(from, -n), addDays(from, -1)];
  }
  return { from, to, label, prev };
}

function plStats(from, to) {
  const cm = coaMap(), mv = movement(from, to);
  let penj = 0, pendLain = 0, hpp = 0, beban = 0;
  DB.coa.forEach(a => {
    const v = mv[a.kode] || 0, g = jinfo(a).grp;
    if (a.jenis === 'Pendapatan') penj += -v; else if (g === 'PENDAPATAN') pendLain += -v;
    else if (g === 'HPP') hpp += v; else if (g === 'BEBAN') beban += v;
  });
  const bukti = new Set();
  for (const j of DB.jurnal) { if (j.tgl < from || j.tgl > to) continue; const a = cm[j.k]; if (a && a.jenis === 'Pendapatan') bukti.add(j.bukti); }
  return { penj, pendLain, hpp, beban, lk: penj + pendLain - hpp, lb: penj + pendLain - hpp - beban, trx: bukti.size };
}
function groupSum(bal, jenisList) { const cm = DB.coa; return cm.filter(a => jenisList.includes(a.jenis)).reduce((s, a) => s + (bal[a.kode] || 0), 0); }

function labaRugi(from, to) {
  const mv = movement(from, to);
  const pick = fn => DB.coa.filter(fn).map(a => ({ kode: a.kode, nama: a.nama, jml: (jinfo(a).nrm === 'K' ? -1 : 1) * (mv[a.kode] || 0) })).sort((a, b) => a.kode - b.kode);
  const pend = pick(a => jinfo(a).grp === 'PENDAPATAN'), hpp = pick(a => jinfo(a).grp === 'HPP'), beban = pick(a => jinfo(a).grp === 'BEBAN');
  const s = l => l.reduce((x, r) => x + r.jml, 0);
  const tp = s(pend), th = s(hpp), tb = s(beban);
  return { pend, hpp, beban, tp, th, tb, lk: tp - th, lb: tp - th - tb };
}
function labaSampai(date) {
  const b = balances(date); let s = 0;
  DB.coa.forEach(a => { if (isPL(a)) s += -(b[a.kode] || 0); }); return s;
}
function neraca(from, to) {
  const b0 = balances(addDays(from, -1)), b1 = balances(to);
  const mk = (a, sign) => { const s0 = sign * (b0[a.kode] || 0), s1 = sign * (b1[a.kode] || 0); return { kode: a.kode, nama: a.nama, a0: s0, mv: s1 - s0, a1: s1 }; };
  const by = (grps, sign) => DB.coa.filter(a => grps.includes(jinfo(a).grp) && jinfo(a).pos === 'N').sort((x, y) => x.kode - y.kode).map(a => mk(a, sign));
  const sumR = (l) => ({ a0: l.reduce((s, r) => s + r.a0, 0), mv: l.reduce((s, r) => s + r.mv, 0), a1: l.reduce((s, r) => s + r.a1, 0) });
  const kas = DB.coa.filter(a => a.jenis === 'Kas' || a.jenis === 'Bank' || a.jenis === 'Akun Piutang').sort((x, y) => x.kode - y.kode).map(a => mk(a, 1));
  const persRows = DB.coa.filter(a => a.jenis === 'Persediaan').map(a => mk(a, 1));
  const pers = Object.assign({ kode: '', nama: 'Persediaan Barang Dagang' }, sumR(persRows));
  const lancarLain = DB.coa.filter(a => a.jenis === 'Aktiva Lancar Lainnya').sort((x, y) => x.kode - y.kode).map(a => mk(a, 1));
  const tetap = DB.coa.filter(a => ['Aktiva Tetap', 'Akumulasi Penyusutan', 'Aktiva Lainnya'].includes(a.jenis)).sort((x, y) => x.kode - y.kode).map(a => mk(a, 1));
  const lancar = [...kas, pers, ...lancarLain];
  const kew = DB.coa.filter(a => jinfo(a).grp === 'LIABILITAS').sort((x, y) => x.kode - y.kode).map(a => mk(a, -1));
  const modal = DB.coa.filter(a => a.jenis === 'Ekuitas').sort((x, y) => x.kode - y.kode).map(a => mk(a, -1));
  const l0 = labaSampai(addDays(from, -1)), l1 = labaSampai(to);
  const laba = { kode: '', nama: 'Laba (Rugi) Bersih s.d. periode', a0: l0, mv: l1 - l0, a1: l1 };
  const tl = sumR(lancar), tt = sumR(tetap), ta = { a0: tl.a0 + tt.a0, mv: tl.mv + tt.mv, a1: tl.a1 + tt.a1 };
  const tk = sumR(kew), tm0 = sumR(modal), tm = { a0: tm0.a0 + l0, mv: tm0.mv + (l1 - l0), a1: tm0.a1 + l1 };
  const tkm = { a0: tk.a0 + tm.a0, mv: tk.mv + tm.mv, a1: tk.a1 + tm.a1 };
  return { lancar, tetap, kew, modal, laba, tl, tt, ta, tk, tm, tkm, selisih: Math.round(ta.a1 - tkm.a1) };
}

/* periode -> ember grafik: harian (<=31 hari), mingguan (<=150 hari), bulanan */
function buckets(from, to) {
  if (from === to) { from = addDays(to, -13); }
  const days = daysBetween(from, to) + 1, out = [];
  if (days > 150) {
    let d = fromISO(from); d = new Date(d.getFullYear(), d.getMonth(), 1);
    while (toISO(d) <= to) { const y = d.getFullYear(), m = d.getMonth() + 1; out.push({ key: y + '-' + pad(m), label: BLN3[m - 1] + (m === 1 ? ' ' + String(y).slice(2) : ''), full: BLN[m - 1] + ' ' + y }); d = new Date(y, m, 1); }
    return { list: out, by: 'm', from, to };
  }
  if (days > 31) {
    for (let i = 0; i * 7 < days; i++) { const a = addDays(from, i * 7), b = addDays(a, 6) > to ? to : addDays(a, 6); out.push({ key: i, label: fd(a).replace(/ \d{4}$/, ''), full: 'Minggu ' + fd(a) + ' – ' + fd(b) }); }
    return { list: out, by: 'w', from, to };
  }
  for (let i = 0; i < days; i++) { const s = addDays(from, i); out.push({ key: s, label: String(+s.slice(8)), full: fdl(s) }); }
  return { list: out, by: 'd', from, to };
}
function series(from, to) {
  const bk = buckets(from, to), idx = {}; bk.list.forEach((b, i) => idx[b.key] = i);
  const cm = coaMap(), n = bk.list.length;
  const sales = Array(n).fill(0), trx = Array(n).fill(0), cin = Array(n).fill(0), cout = Array(n).fill(0), seen = Array.from({ length: n }, () => new Set());
  for (const j of DB.jurnal) {
    if (j.tgl < bk.from || j.tgl > bk.to) continue;
    const i = bk.by === 'm' ? idx[j.tgl.slice(0, 7)] : bk.by === 'w' ? Math.floor(daysBetween(bk.from, j.tgl) / 7) : idx[j.tgl]; if (i === undefined || i >= n) continue;
    const a = cm[j.d], c = cm[j.k]; if (!a || !c) continue;
    if (c.jenis === 'Pendapatan') { sales[i] += j.jml; seen[i].add(j.bukti); }
    const dc = a.jenis === 'Kas' || a.jenis === 'Bank', kc = c.jenis === 'Kas' || c.jenis === 'Bank';
    if (dc && !kc) cin[i] += j.jml; else if (kc && !dc) cout[i] += j.jml;
  }
  seen.forEach((s, i) => trx[i] = s.size);
  return { bk, sales, trx, cin, cout };
}
function topSellers(from, to, n = 5) {
  const im = itemMap(), t = {};
  for (const j of DB.jurnal) { if (j.tgl < from || j.tgl > to || j.d !== 511 || !im[j.k]) continue; t[j.k] = (t[j.k] || 0) + j.jml; }
  return Object.entries(t).map(([k, v]) => ({ item: im[k], v })).sort((a, b) => b.v - a.v).slice(0, n);
}

/* =====================================================================
   UI: modal, toast, file helpers, charts
   ===================================================================== */
const ACT = {}, INP = {};
function toast(msg, bad) {
  let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
  const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.setAttribute('role', 'status');
  t.innerHTML = (bad ? ic('alert') : ic('check')) + '<span>' + esc(msg) + '</span>'; box.appendChild(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, 3200);
}
function modal({ title, body, foot, wide }) {
  const ov = document.createElement('div'); ov.className = 'ov';
  ov.innerHTML = `<div class="md ${wide ? 'w' : ''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="md-h"><h3>${esc(title)}</h3><button class="ib" data-act="closeModal" aria-label="Tutup">${ic('x')}</button></div><div class="md-b">${body}</div>${foot ? `<div class="md-f">${foot}</div>` : ''}</div>`;
  document.body.appendChild(ov);
  ov.addEventListener('mousedown', e => { if (e.target === ov) closeModal(ov); });
  const f = $('input:not([type=hidden]),select,textarea', ov); if (f && !matchMedia('(pointer:coarse)').matches) setTimeout(() => f.focus(), 60);
  return ov;
}
function closeModal(ov) {
  ov = ov && ov.classList ? ov : $$('.ov').pop(); if (!ov) return;
  ov.style.transition = 'opacity 200ms'; ov.style.opacity = 0; setTimeout(() => ov.remove(), 200);
}
ACT.closeModal = () => closeModal();
function confirmBox({ title = 'Konfirmasi', msg, ok = 'Ya, Lanjutkan', danger = false, cancel = 'Batal' }) {
  return new Promise(res => {
    const ov = modal({ title, body: `<p style="margin:0">${msg}</p>`, foot: `<button class="btn sec" data-cf="0">${cancel}</button><button class="btn ${danger ? 'rose' : ''}" data-cf="1">${ok}</button>` });
    ov.addEventListener('click', e => { const b = e.target.closest('[data-cf]'); if (!b) return; res(b.dataset.cf === '1'); closeModal(ov); });
    ov.querySelector('[data-act=closeModal]').addEventListener('click', () => res(false));
    ov.addEventListener('mousedown', e => { if (e.target === ov) res(false); });
  });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const o = $$('.ov'); if (o.length) closeModal(o.pop()); } });

/* ---------- unduh / simpan file ---------- */
let _dl;
async function getDL() {
  if (_dl !== undefined) return _dl;
  try { _dl = (window.claude && window.claude.use) ? await window.claude.use('downloads') : null; } catch (e) { _dl = null; }
  return _dl;
}
async function saveFile(name, data, mime) {
  const blob = data instanceof Blob ? data : new Blob([data], { type: mime });
  const dl = await getDL();
  if (dl && dl.save) {
    try { await dl.save({ filename: name, data: blob }); toast('File ' + name + ' siap disimpan'); return true; }
    catch (e1) {
      try { const buf = typeof data === 'string' ? data : (data instanceof Blob ? new Uint8Array(await data.arrayBuffer()) : data); await dl.save({ filename: name, data: buf }); toast('File ' + name + ' siap disimpan'); return true; }
      catch (e2) { toast('Penyimpanan file dibatalkan atau gagal', true); return false; }
    }
  }
  try { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('File ' + name + ' diunduh'); return true; }
  catch (e) { toast('Browser ini tidak mengizinkan unduhan', true); return false; }
}
let _xl;
function loadXLSX() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  if (_xl) return _xl;
  _xl = new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'; s.onload = () => res(window.XLSX); s.onerror = () => { _xl = null; rej(new Error('xlsx')); }; document.head.appendChild(s); });
  return _xl;
}
async function exportXLSX(filename, sheets) { // sheets: [{name, rows, widths}]
  let X; try { X = await loadXLSX(); } catch (e) { toast('Pustaka Excel gagal dimuat. Periksa koneksi internet.', true); return; }
  const wb = X.utils.book_new();
  sheets.forEach(s => { const ws = X.utils.aoa_to_sheet(s.rows); if (s.widths) ws['!cols'] = s.widths.map(w => ({ wch: w })); X.utils.book_append_sheet(wb, ws, s.name.slice(0, 31)); });
  const out = X.write(wb, { bookType: 'xlsx', type: 'array' });
  await saveFile(filename, new Uint8Array(out), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
}
function printableDoc(title, html) {
  return `<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>${esc(title)}</title><style>
body{font-family:Poppins,Arial,sans-serif;color:#222;margin:28px;font-size:13px}table{border-collapse:collapse;width:100%}
th,td{padding:6px 10px;border-bottom:1px solid #ddd;text-align:left}td.r,th.r{text-align:right}th{background:#f3f0d8}
tr.grp td{font-weight:700;background:#e9f0dc}tr.tot td,tr.sum td{font-weight:700;background:#f7f4dc}tr.grand td{font-weight:700;background:#8EA66B}
.rpt-h{text-align:center;margin-bottom:14px}.rpt-h .a,.rpt-h .b{font-weight:700;text-transform:uppercase;font-size:16px}.rpt-h .c{color:#555}
.tip,.status,.nop{display:none}h1{font-size:20px}@media print{.hint-print{display:none}}</style></head><body>
<p class="hint-print" style="background:#fff9d6;padding:8px 12px;border-radius:8px">Jendela cetak akan terbuka otomatis. Pilih “Simpan sebagai PDF” untuk membuat file PDF.</p>
${html}<script>window.onload=function(){setTimeout(function(){window.print()},400)}<\/script></body></html>`;
}
async function printReport(title, el) {
  const clone = el.cloneNode(true); $$('.nop,.tip', clone).forEach(n => n.remove());
  await saveFile(title.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + '.html', printableDoc(title, clone.innerHTML), 'text/html');
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); toast('Tersalin ke clipboard'); return true; } catch (e) { }
  const ta = document.createElement('textarea'); ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = 0; document.body.appendChild(ta); ta.select();
  let ok = false; try { ok = document.execCommand('copy'); } catch (e) { } ta.remove(); toast(ok ? 'Tersalin ke clipboard' : 'Tidak dapat menyalin', !ok); return ok;
}

/* ---------- input uang ---------- */
INP.money = el => { const n = parseRp(el.value); el.value = n ? 'Rp ' + n.toLocaleString('id-ID') : ''; };
const qn = s => { const v = parseFloat(String(s ?? '').replace(',', '.')); return isFinite(v) && v > 0 ? Math.round(v * 1000) / 1000 : 0; };
const mval = id => parseRp($(id).value);
const moneyField = (id, val, ph = 'Rp 0', inn = 'money') => `<input class="in num" id="${id}" data-in="${inn}" inputmode="numeric" autocomplete="off" placeholder="${ph}" value="${val ? 'Rp ' + Math.round(val).toLocaleString('id-ID') : ''}">`;

/* ---------- grafik SVG ---------- */
let CHARTS = [];
function niceMax(v) { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
function ticks(max, n = 4) { const m = niceMax(max), out = []; for (let i = 0; i <= n; i++) out.push(m / n * i); return { max: m, list: out }; }
function mono(xs, ys) { // monotone cubic path
  const n = xs.length; if (n < 2) return ''; const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; } else { const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const t = 3 / Math.sqrt(s); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; } } }
  let p = `M${xs[0].toFixed(1)},${ys[0].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) { const h = xs[i + 1] - xs[i]; p += `C${(xs[i] + h / 3).toFixed(1)},${(ys[i] + m[i] * h / 3).toFixed(1)} ${(xs[i + 1] - h / 3).toFixed(1)},${(ys[i + 1] - m[i + 1] * h / 3).toFixed(1)} ${xs[i + 1].toFixed(1)},${ys[i + 1].toFixed(1)}`; }
  return p;
}
function chartTip(el, W, show) { // returns handlers
  let tt = $('.tt', el); if (!tt) { tt = document.createElement('div'); tt.className = 'tt'; el.appendChild(tt); }
  return { move(i, x, y, html) { tt.innerHTML = html; tt.style.left = Math.max(70, Math.min(W - 70, x)) + 'px'; tt.style.top = y + 'px'; tt.classList.add('on'); }, hide() { tt.classList.remove('on'); } };
}
function drawLine(el, cfg) { // cfg: labels, full, S:[{name,color,data,axis,fmt}]
  const { labels, full, S } = cfg, n = labels.length, W = Math.max(280, el.clientWidth || 600), H = 270;
  const two = S.some(s => s.axis === 1), m = { l: 50, r: two ? 40 : 14, t: 14, b: 30 }, w = W - m.l - m.r, h = H - m.t - m.b;
  const mx = [0, 1].map(a => Math.max(0, ...S.filter(s => (s.axis || 0) === a).flatMap(s => s.data)));
  const tk = [ticks(mx[0]), ticks(mx[1])];
  const X = i => m.l + (n === 1 ? w / 2 : i * w / (n - 1)), Y = (v, a) => m.t + h - (v / tk[a].max) * h;
  let g = '';
  tk[0].list.forEach((v, i) => { const y = m.t + h - i * h / 4; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#ECE6C6" stroke-dasharray="${i ? '3 4' : '0'}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6A6A5C">${compact(v)}</text>`; if (two) g += `<text x="${W - m.r + 8}" y="${y + 4}" font-size="11" fill="#6A6A5C">${Math.round(tk[1].list[i])}</text>`; });
  const step = Math.ceil(n / Math.max(2, Math.floor(w / 62)));
  labels.forEach((l, i) => { if (i % step === 0) g += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#444">${esc(l)}</text>`; });
  S.forEach((s, si) => {
    const a = s.axis || 0, xs = s.data.map((_, i) => X(i)), ys = s.data.map(v => Y(v, a));
    if (n > 1) { const p = mono(xs, ys); if (si === 0) g += `<path d="${p}L${xs[n - 1]},${m.t + h}L${xs[0]},${m.t + h}Z" fill="${s.color}" opacity=".16"/>`; g += `<path d="${p}" fill="none" stroke="${s.color}" stroke-width="2.4" stroke-linecap="round"/>`; }
    if (n <= 40) s.data.forEach((v, i) => g += `<circle cx="${xs[i]}" cy="${ys[i]}" r="${n > 20 ? 2.4 : 3.4}" fill="#fff" stroke="${s.color}" stroke-width="2"/>`);
  });
  g += `<line id="cx" x1="0" x2="0" y1="${m.t}" y2="${m.t + h}" stroke="#8EA66B" stroke-dasharray="3 3" opacity="0"/>`;
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik">${g}<rect x="${m.l}" y="${m.t}" width="${w}" height="${h}" fill="transparent" class="hit"/></svg>`;
  const T = chartTip(el, W), svg = $('svg', el), cx = $('#cx', el);
  const mv = ev => { const r = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left; let i = n === 1 ? 0 : Math.round((px - m.l) / (w / (n - 1))); i = Math.max(0, Math.min(n - 1, i)); cx.setAttribute('x1', X(i)); cx.setAttribute('x2', X(i)); cx.setAttribute('opacity', 1); const ymin = Math.min(...S.map(s => Y(s.data[i], s.axis || 0))); T.move(i, X(i), ymin, `<b>${esc(full[i])}</b><br>` + S.map(s => `<span style="color:${s.color === '#D8A2A2' ? '#F2C4C4' : '#C9DDA8'}">●</span> ${s.fmt(s.data[i])} ${esc(s.name)}`).join('<br>')); };
  const hit = $('.hit', el); hit.addEventListener('pointermove', mv); hit.addEventListener('pointerdown', mv); hit.addEventListener('pointerleave', () => { T.hide(); cx.setAttribute('opacity', 0); });
}
function drawBars(el, cfg) {
  const { labels, full, S } = cfg, n = labels.length, W = Math.max(280, el.clientWidth || 600), H = 260, m = { l: 50, r: 10, t: 12, b: 30 }, w = W - m.l - m.r, h = H - m.t - m.b;
  const tk = ticks(Math.max(0, ...S.flatMap(s => s.data))), slot = w / n, bw = Math.max(2, Math.min(18, slot / (S.length + .8)));
  let g = '';
  tk.list.forEach((v, i) => { const y = m.t + h - i * h / 4; g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y}" y2="${y}" stroke="#ECE6C6" stroke-dasharray="${i ? '3 4' : '0'}"/><text x="${m.l - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#6A6A5C">${compact(v)}</text>`; });
  const step = Math.ceil(n / Math.max(2, Math.floor(w / 62)));
  labels.forEach((l, i) => { if (i % step === 0) g += `<text x="${m.l + slot * i + slot / 2}" y="${H - 8}" text-anchor="middle" font-size="11" fill="#444">${esc(l)}</text>`; });
  S.forEach((s, si) => s.data.forEach((v, i) => { const bh = v / tk.max * h, x = m.l + slot * i + slot / 2 - bw * S.length / 2 + si * bw; g += `<rect x="${x.toFixed(1)}" y="${(m.t + h - bh).toFixed(1)}" width="${(bw - 1).toFixed(1)}" height="${Math.max(0, bh).toFixed(1)}" rx="${Math.min(3, bw / 2)}" fill="${s.color}"/>`; }));
  el.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik batang">${g}<rect x="${m.l}" y="${m.t}" width="${w}" height="${h}" fill="transparent" class="hit"/></svg>`;
  const T = chartTip(el, W), svg = $('svg', el);
  const mv = ev => { const r = svg.getBoundingClientRect(), px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left; const i = Math.max(0, Math.min(n - 1, Math.floor((px - m.l) / slot))); const top = Math.max(...S.map(s => s.data[i])) / tk.max * h; T.move(i, m.l + slot * i + slot / 2, m.t + h - top, `<b>${esc(full[i])}</b><br>` + S.map(s => `<span style="color:${s.color === '#D8A2A2' ? '#F2C4C4' : '#C9DDA8'}">●</span> ${esc(s.name)}: ${rp(s.data[i])}`).join('<br>')); };
  const hit = $('.hit', el); hit.addEventListener('pointermove', mv); hit.addEventListener('pointerdown', mv); hit.addEventListener('pointerleave', () => T.hide());
}
function mountChart(id, kind, cfg) { CHARTS = CHARTS.filter(c => document.body.contains(c.el)); const el = $('#' + id); if (!el) return; const c = { el, kind, cfg }; CHARTS.push(c); (kind === 'line' ? drawLine : drawBars)(el, cfg); }
window.addEventListener('resize', debounce(() => { CHARTS = CHARTS.filter(c => document.body.contains(c.el)); CHARTS.forEach(c => (c.kind === 'line' ? drawLine : drawBars)(c.el, c.cfg)); }, 150));

/* =====================================================================
   Shell, login, router, dashboard
   ===================================================================== */
const ROUTES = {
  dashboard: { t: 'Dashboard', i: 'dash', sec: 'Ringkasan' },
  kasir: { t: 'Kasir (Uang Masuk)', i: 'cart', sec: 'Transaksi Harian' },
  kulakan: { t: 'Kulakan (Beli Stok)', i: 'truck' },
  pengeluaran: { t: 'Pengeluaran & Lainnya', i: 'wallet' },
  riwayat: { t: 'Riwayat Transaksi', i: 'file' },
  stok: { t: 'Stok Barang', i: 'pkg', sec: 'Barang & Akun' },
  restock: { t: 'Barang Harus Dibeli', i: 'alert' },
  akun: { t: 'Daftar Akun (COA)', i: 'book' },
  bukubesar: { t: 'Buku Besar', i: 'ledger' },
  labarugi: { t: 'Laba Rugi', i: 'trend', sec: 'Laporan Keuangan' },
  neraca: { t: 'Posisi Keuangan', i: 'scale' },
  pengaturan: { t: 'Pengaturan & Backup', i: 'gear', sec: 'Lainnya' }
};
const QTABS = [['kasir', 'Kasir'], ['kulakan', 'Kulakan'], ['pengeluaran', 'Pengeluaran'], ['restock', 'Harus Dibeli']];
const VIEWS = {}, INIT = {};
let CUR = 'dashboard';

function logoImg(cls) { return `<img class="${cls}" src="${LOGO}" alt="Logo Toko Sumber Rejeki">`; }
const initials = s => (s || 'P').trim().split(/\s+/).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const ownerName = () => DB.meta.pemilik || DB.meta.user;

/* ---------- login (Supabase Auth) ---------- */
function showLoading(msg) {
  $('#root').innerHTML = `<div class="lg-wrap"><div style="text-align:center">${logoImg('')}<p style="margin:14px 0 0;color:var(--mut)">${esc(msg || 'Memuat…')}</p></div></div>`;
  const i = $('#root img'); if (i) i.style.cssText = 'width:150px;height:auto;opacity:.9';
}
function showFatal(title, msg, actions) {
  $('#root').innerHTML = `<div class="lg-wrap"><div class="lgc" style="grid-template-columns:1fr;width:min(620px,100%)"><div class="lg-body">
    <h1 style="font-size:28px">${esc(title)}</h1><div class="lead" style="margin-bottom:16px">${msg}</div>
    <div style="display:flex;gap:10px;flex-wrap:wrap">${(actions || []).map(a => `<button class="btn ${a.sec ? 'sec' : ''}" data-act="${a.act}">${esc(a.t)}</button>`).join('')}</div></div></div></div>`;
}
function showConfigHelp() {
  showFatal('Aplikasi belum tersambung ke database',
    'Buka file <b>config.js</b> di repositori GitHub Anda, lalu isi <b>SUPABASE_URL</b> dan <b>SUPABASE_KEY</b> dengan nilai dari Supabase (Project Settings → API). Setelah disimpan (commit), tunggu 1–3 menit lalu muat ulang halaman ini. Langkah lengkap ada di <b>PANDUAN_LENGKAP.md</b>.',
    [{ t: 'Muat ulang', act: 'reloadPage' }]);
}
ACT.reloadPage = () => location.reload();
function showLogin(msg) {
  $('#root').innerHTML = `<div class="lg-wrap"><div class="lgc">
  <div class="lg-hero">${logoImg('')}<div class="t">Toko Sumber Rejeki</div><p>Murah &amp; Lengkap — menyediakan kebutuhan sehari-hari</p></div>
  <form class="lg-body" id="lf" novalidate>
    <h1>Selamat datang!</h1><p class="lead">Masuk untuk mencatat penjualan, mengecek stok, dan melihat laporan keuangan toko Anda.</p>
    <div class="lg-err" id="lerr" role="alert" ${msg ? '' : 'hidden'}>${esc(msg || '')}</div>
    <div class="pill-in"><span class="l">${ic('user')}</span><input id="lu" type="email" inputmode="email" autocomplete="username" placeholder="Email" aria-label="Email" autocapitalize="none" spellcheck="false"></div>
    <div class="pill-in"><span class="l">${ic('lock')}</span><input id="lp" type="password" autocomplete="current-password" placeholder="Password" aria-label="Password"><button type="button" class="r" id="leye" aria-label="Lihat atau sembunyikan kata sandi">${ic('eye')}</button></div>
    <label class="chk" style="margin:2px 0 16px"><input type="checkbox" id="lr" checked> Ingat saya di perangkat ini</label>
    <button class="btn lg" type="submit" id="lbtn">Login</button>
    <div class="lg-hint">Belum punya akun? Minta pemilik toko menambahkan email Anda.</div>
  </form></div></div>`;
  const f = $('#lf'), eye = $('#leye');
  eye.onclick = () => { const p = $('#lp'), s = p.type === 'password'; p.type = s ? 'text' : 'password'; eye.innerHTML = ic(s ? 'eyeoff' : 'eye'); };
  f.onsubmit = async e => {
    e.preventDefault(); const u = $('#lu').value.trim(), p = $('#lp').value, er = $('#lerr'), btn = $('#lbtn');
    const bad = t => { er.textContent = t; er.hidden = false; er.style.animation = 'none'; void er.offsetWidth; er.style.animation = ''; };
    if (!u || !p) return bad('Mohon isi email dan password terlebih dahulu.');
    btn.disabled = true; btn.textContent = 'Memeriksa…';
    try { await Cloud.signIn(u, p, $('#lr').checked); }
    catch (err) { btn.disabled = false; btn.textContent = 'Login'; return bad(Cloud.explain(err)); }
    enterApp();
  };
  setTimeout(() => $('#lu') && $('#lu').focus(), 50);
}
ACT.logout = async () => {
  showLoading('Menyimpan dan keluar…');
  await Cloud.signOut(); DB = null; location.hash = ''; showLogin();
};
ACT.retryLoad = () => enterApp();

/* masuk setelah login: ambil seluruh data dari server */
async function enterApp() {
  showLoading('Memuat data toko…');
  let d;
  try { d = await Cloud.load(); }
  catch (e) {
    return showFatal('Data belum bisa dimuat', esc(Cloud.explain(e)) + '<br><small style="color:var(--mut)">Pastikan skema database (supabase/schema.sql) sudah dijalankan dan koneksi internet aktif.</small>',
      [{ t: 'Coba lagi', act: 'retryLoad' }, { t: 'Keluar', act: 'logout', sec: true }]);
  }
  if (!d) { DB = null; return showSetup(); }
  DB = prep(normDB(d)); startApp();
}

/* database masih kosong: pilih cara memulai */
function showSetup() {
  $('#root').innerHTML = `<div class="lg-wrap"><div class="lgc" style="grid-template-columns:1fr;width:min(640px,100%)"><div class="lg-body">
    <h1 style="font-size:30px">Database masih kosong</h1>
    <p class="lead">Ini pertama kalinya database ini dipakai. Pilih cara memulai. Pilihan ini hanya muncul sekali.</p>
    <button class="btn lg" data-act="setupFresh">Mulai baru dengan daftar akun standar</button>
    <p class="hint" style="margin:6px 0 16px">Berisi akun kas, bank, modal, penjualan, beban, dll. dengan saldo 0. Barang dan saldo awal Anda isi sendiri.</p>
    <label class="btn sec lg" style="cursor:pointer">${ic('ul', 16)} Impor dari file cadangan (.json / .xlsx)<input type="file" accept=".json,.xlsx,application/json" hidden data-ch="bkRestore"></label>
    <p class="hint" style="margin:6px 0 16px">Pakai file cadangan dari aplikasi ini, misalnya <b>Data_Awal_Toko_Sumber_Rejeki.json</b>.</p>
    <button class="btn sec sm" data-act="logout" style="align-self:flex-start">Keluar</button></div></div></div>`;
}
ACT.setupFresh = () => { DB = prep(freshDB()); saveDB(); toast('Database baru dibuat'); startApp(); };

/* perubahan dari perangkat lain */
let _lastRemoteToast = 0;
function remoteChanged() {
  if (!DB || !$('#view')) return;
  updateBadge();
  const ae = document.activeElement, typing = ae && /^(INPUT|SELECT|TEXTAREA)$/.test(ae.tagName);
  const auto = ['dashboard', 'labarugi', 'neraca', 'riwayat', 'stok', 'restock', 'akun', 'bukubesar'].includes(CUR);
  if (auto && !$('.ov') && !typing) render(true);
  if (Date.now() - _lastRemoteToast > 20000) { _lastRemoteToast = Date.now(); toast('Data diperbarui dari perangkat lain'); }
}


/* ---------- shell ---------- */
function pfHTML() {
  const p = UI.period, yrs = []; for (let y = 2024; y <= 2030; y++) yrs.push(y);
  let f = '';
  if (p.mode === 'harian') f = `<input type="date" data-ch="pDate" value="${p.date}" aria-label="Tanggal">`;
  else if (p.mode === 'bulanan') f = `<input type="month" data-ch="pMonth" value="${p.month}" aria-label="Bulan">`;
  else if (p.mode === 'tahunan') f = `<select data-ch="pYear" aria-label="Tahun">${yrs.map(y => `<option ${y == p.year ? 'selected' : ''}>${y}</option>`).join('')}</select>`;
  else f = `<input type="date" data-ch="pFrom" value="${p.from}" aria-label="Dari tanggal"><span class="sep">s.d.</span><input type="date" data-ch="pTo" value="${p.to}" aria-label="Sampai tanggal">`;
  return `${ic('cal')}<select data-ch="pMode" aria-label="Jenis periode"><option value="harian" ${p.mode === 'harian' ? 'selected' : ''}>Harian</option><option value="bulanan" ${p.mode === 'bulanan' ? 'selected' : ''}>Bulanan</option><option value="tahunan" ${p.mode === 'tahunan' ? 'selected' : ''}>Tahunan</option><option value="rentang" ${p.mode === 'rentang' ? 'selected' : ''}>Rentang Tanggal</option></select>${f}`;
}
function startApp() {
  const nav = Object.entries(ROUTES).map(([k, r]) => `${r.sec ? `<div class="nav-sec">${r.sec}</div>` : ''}<a href="#${k}" data-nav="${k}">${ic(r.i)}<span>${r.t}</span>${k === 'restock' ? '<span class="badge" id="rsb" hidden></span>' : ''}</a>`).join('');
  $('#root').innerHTML = `<div class="app">
   <aside class="side" id="side"><div class="side-top">${logoImg('side-logo')}<div class="side-brand">TOKO<br>SUMBER REJEKI</div></div>
     <div class="outlet">${ic('store', 22)}<div><span style="opacity:.75">Outlet aktif</span><b>Toko Sumber Rejeki</b></div></div>
     <nav class="nav" aria-label="Menu utama">${nav}</nav>
     <div class="side-foot">Murah &amp; Lengkap<br>Menyediakan kebutuhan sehari-hari</div></aside>
   <div class="scrim" id="scrim" data-act="closeNav"></div>
   <div class="main"><header class="top">
     <button class="burger" data-act="openNav" aria-label="Buka menu">${ic('menu', 22)}</button>
     <nav class="qtabs" aria-label="Pintasan">${QTABS.map(([k, t]) => `<a href="#${k}" data-q="${k}">${t}</a>`).join('')}</nav>
     <div class="top-r"><span class="sync" id="sync" role="status" aria-live="polite"></span><div class="pf" id="pf">${pfHTML()}</div>
       <div class="me"><button class="me-btn" data-act="toggleMe" aria-haspopup="true"><span class="avatar">${esc(initials(ownerName()))}</span><span class="me-t"><b>${esc(ownerName())}</b>Pemilik Toko</span>${ic('chev', 16)}</button>
        <div class="menu" id="meMenu"><button data-act="gotoSet">${ic('gear')} Pengaturan</button><button data-act="logout">${ic('out')} Keluar (Logout)</button></div></div></div>
   </header><main class="content" id="view" tabindex="-1"></main></div></div>`;
  render();
  Cloud.paint(); Cloud.ensureLive();
}
ACT.openNav = () => { $('#side').classList.add('open'); $('#scrim').classList.add('open'); };
ACT.closeNav = () => { const s = $('#side'); if (s) { s.classList.remove('open'); $('#scrim').classList.remove('open'); } };
ACT.toggleMe = () => $('#meMenu').classList.toggle('open');
ACT.gotoSet = () => { $('#meMenu').classList.remove('open'); location.hash = 'pengaturan'; };
document.addEventListener('click', e => { if (!e.target.closest('.me')) { const m = $('#meMenu'); if (m) m.classList.remove('open'); } });

function render(keepScroll) {
  if (!$('#view')) return;
  const h = (location.hash || '#dashboard').slice(1); CUR = ROUTES[h] ? h : 'dashboard';
  $$('[data-nav]').forEach(a => a.classList.toggle('on', a.dataset.nav === CUR));
  $$('[data-q]').forEach(a => a.classList.toggle('on', a.dataset.q === CUR));
  const y = window.scrollY;
  $('#view').innerHTML = `<div class="view">${VIEWS[CUR]()}</div>`;
  if (INIT[CUR]) INIT[CUR]();
  updateBadge(); ACT.closeNav();
  if (keepScroll) window.scrollTo(0, y); else window.scrollTo(0, 0);
  document.title = ROUTES[CUR].t + ' — Toko Sumber Rejeki';
}
function updateBadge() { const b = $('#rsb'); if (!b) return; const n = itemState().filter(i => i.status !== 'aman').length; b.textContent = n; b.hidden = !n; }
window.addEventListener('hashchange', () => { if (Cloud.user() && DB && $('#view')) render(); });
const PERIOD_FREE = ['kasir', 'kulakan', 'pengeluaran', 'restock', 'pengaturan', 'stok'];
const CH = {};
CH.pMode = el => { UI.period.mode = el.value; saveUI(); $('#pf').innerHTML = pfHTML(); periodChanged(); };
CH.pDate = el => { if (el.value) { UI.period.date = el.value; saveUI(); periodChanged(); } };
CH.pMonth = el => { if (el.value) { UI.period.month = el.value; saveUI(); periodChanged(); } };
CH.pYear = el => { UI.period.year = +el.value; saveUI(); periodChanged(); };
CH.pFrom = el => { if (el.value) { UI.period.from = el.value; saveUI(); periodChanged(); } };
CH.pTo = el => { if (el.value) { UI.period.to = el.value; saveUI(); periodChanged(); } };
function periodChanged() { if (!PERIOD_FREE.includes(CUR)) render(true); }

/* ---------- delegasi event ---------- */
document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (t && ACT[t.dataset.act]) ACT[t.dataset.act](t, e); });
document.addEventListener('input', e => { const t = e.target.closest('[data-in]'); if (t && INP[t.dataset.in]) INP[t.dataset.in](t, e); });
document.addEventListener('change', e => { const t = e.target.closest('[data-ch]'); if (t && CH[t.dataset.ch]) CH[t.dataset.ch](t, e); });

/* ---------- dashboard ---------- */
function delta(cur, prev, good = 'up') {
  if (!prev) return `<span class="delta flat" title="Belum ada data pembanding">—</span>`;
  const pc = (cur - prev) / Math.abs(prev) * 100, up = pc >= 0, ok = good === 'up' ? up : !up;
  if (Math.abs(pc) < 0.05) return `<span class="delta flat">0%</span>`;
  return `<span class="delta ${ok ? 'up' : 'down'}">${ic(up ? 'up' : 'down', 12)}${Math.abs(pc).toLocaleString('id-ID', { maximumFractionDigits: 1 })}%</span>`;
}
function greet() { const h = new Date().getHours(); return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 18 ? 'Selamat sore' : 'Selamat malam'; }
VIEWS.dashboard = () => {
  const p = periodRange(), s = plStats(p.from, p.to), pv = plStats(p.prev[0], p.prev[1]);
  const b1 = balances(p.to), b0 = balances(addDays(p.from, -1));
  const sumJ = (b, js) => DB.coa.filter(a => js.includes(a.jenis)).reduce((x, a) => x + (b[a.kode] || 0), 0);
  const inv1 = sumJ(b1, ['Persediaan']), inv0 = sumJ(b0, ['Persediaan']), kas1 = sumJ(b1, ['Kas', 'Bank']), kas0 = sumJ(b0, ['Kas', 'Bank']);
  const keluar = s.hpp + s.beban, keluarP = pv.hpp + pv.beban;
  const K = (l, v, d, t) => `<div class="kpi"><div class="kpi-l">${l}${t ? tip(t) : ''}</div><div class="kpi-v">${v}</div>${d}</div>`;
  const low = itemState().filter(i => i.status !== 'aman').sort((a, b) => (a.status === 'habis' ? 0 : 1) - (b.status === 'habis' ? 0 : 1) || a.stokNow / (a.min || 1) - b.stokNow / (b.min || 1)).slice(0, 6);
  const top = topSellers(p.from, p.to);
  return `
  <div class="banner"><div><b>${greet()}, ${esc(ownerName())}!</b> 👋<small>Selamat datang di Dashboard Toko Sumber Rejeki. Angka di bawah mengikuti periode yang Anda pilih di bagian atas.</small></div>
    <a class="btn sm" href="#kasir" style="text-decoration:none">${ic('cart', 16)} Catat Penjualan</a></div>
  <div class="card"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline"><h2>Penjualan</h2><span class="hint">${ic('cal', 14)} ${esc(p.label)} &nbsp;·&nbsp; % dibandingkan periode sebelumnya</span></div>
   <div class="kpis"><div class="kpi-main"><div class="kpi-l">Total Penjualan ${tip('Total uang masuk dari penjualan barang dagangan pada periode terpilih.')}</div><div class="kpi-v">${rp(s.penj)}</div><div>${delta(s.penj, pv.penj)}</div></div>
    <div class="kpi-grid">
     ${K('Laba Kotor', rp(s.lk), delta(s.lk, pv.lk), TIPS.lk)}
     ${K('Total Pengeluaran', rp(keluar), delta(keluar, keluarP, 'down'), 'Modal barang yang terjual (HPP) ditambah biaya operasional toko.')}
     ${K('Laba Bersih', rp(s.lb), delta(s.lb, pv.lb), TIPS.lb)}
     ${K('Nilai Persediaan', rp(inv1), delta(inv1, inv0), TIPS.persediaan + ' Dibandingkan awal periode.')}
     ${K('Jumlah Transaksi', nf(s.trx), delta(s.trx, pv.trx), 'Banyaknya nota penjualan pada periode ini.')}
     ${K('Saldo Kas &amp; Bank', rp(kas1), delta(kas1, kas0), 'Uang tunai di laci ditambah saldo rekening/QRIS pada akhir periode.')}
    </div></div></div>
  <div class="grid2"><div class="card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>Grafik Penjualan</h2><div class="legend"><span><i style="background:#8EA66B"></i>Total penjualan</span><span><i style="background:#D8A2A2"></i>Jumlah transaksi</span></div></div><div class="chart" id="ch1" style="margin-top:8px"></div></div>
   <div class="card"><h2>Barang Terlaris</h2><p class="sub">Berdasarkan nilai modal barang yang terjual pada periode ini.</p>
    ${top.length ? `<ul class="lst">${top.map((t, i) => `<li><span class="pill gray">${i + 1}</span><div class="n"><b>${esc(t.item.nama)}</b><small>${esc(t.item.kat || '')}</small></div><b>${rp(t.v)}</b></li>`).join('')}</ul>` : `<div class="empty">Belum ada penjualan pada periode ini.</div>`}</div></div>
  <div class="grid2"><div class="card"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><h2>Arus Kas</h2><div class="legend"><span><i style="background:#8EA66B"></i>Uang masuk</span><span><i style="background:#D8A2A2"></i>Uang keluar</span></div></div><div class="chart" id="ch2" style="margin-top:8px;min-height:240px"></div></div>
   <div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h2>Barang Hampir Habis</h2><a href="#restock" class="hint" style="color:var(--sage-d);font-weight:600">Lihat semua</a></div><p class="sub">Stok sudah habis atau di bawah batas aman.</p>
    ${low.length ? `<ul class="lst">${low.map(i => `<li><div class="n"><b>${esc(i.nama)}</b><small>Batas aman ${nf(i.min)} ${esc(i.satuan)}</small></div>${i.status === 'habis' ? '<span class="pill out">Habis</span>' : `<span class="pill warn">Sisa ${nf(i.stokNow)}</span>`}</li>`).join('')}</ul>` : `<div class="empty">Semua stok aman.</div>`}</div></div>
  <p class="hint" style="margin-top:14px">Data tersimpan di database online dan otomatis sama di semua perangkat yang login. Tetap unduh cadangan secara berkala lewat menu Pengaturan.</p>`;
};
INIT.dashboard = () => {
  const p = periodRange(), sr = series(p.from, p.to), lb = sr.bk.list.map(b => b.label), fu = sr.bk.list.map(b => b.full);
  mountChart('ch1', 'line', { labels: lb, full: fu, S: [{ name: 'penjualan', color: '#8EA66B', data: sr.sales, axis: 0, fmt: rp }, { name: 'transaksi', color: '#D8A2A2', data: sr.trx, axis: 1, fmt: v => nf(v) }] });
  mountChart('ch2', 'bars', { labels: lb, full: fu, S: [{ name: 'Uang masuk', color: '#8EA66B', data: sr.cin }, { name: 'Uang keluar', color: '#D8A2A2', data: sr.cout }] });
};

/* =====================================================================
   Transaksi: kasir (jual), kulakan (beli), pengeluaran, riwayat
   ===================================================================== */
const minDate = () => addDays(DB.meta.stokAwalTgl, 1);
const defDate = () => { const t = todayISO(), m = minDate(); return t < m ? m : t; };
function post(tgl, bukti, ket, d, k, jml, item, qin, qout) { DB.jurnal.push({ id: nextId(), tgl, bukti, ket, d, k, jml: Math.round(jml), item: item || null, qin: qin || 0, qout: qout || 0 }); }
const accsOf = jenis => DB.coa.filter(a => a.jenis === jenis).sort((a, b) => a.kode - b.kode);
const accLabel = a => a.kode + ' — ' + a.nama;
const sel = (id, opts, cur, extra = '') => `<select class="in" id="${id}" ${extra}>${opts.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;

const TS = {
  jual: { cart: [], metode: 'tunai', bayar: 0, q: '', tgl: null, ket: '', cust: '', acc: {} },
  beli: { cart: [], pay: 'kas', q: '', tgl: null, supplier: '', acc: {} }
};
function pickList(m) {
  const S = TS[m], q = S.q.trim().toLowerCase(), st = itemState();
  const list = st.filter(i => !q || (i.nama + ' ' + i.kat + ' ' + i.kode).toLowerCase().includes(q)).slice(0, 80);
  if (!list.length) return `<div class="empty" style="grid-column:1/-1">Barang tidak ditemukan. Coba kata lain, atau tambah barang baru di menu <a href="#stok" style="color:var(--sage-d);font-weight:600">Stok Barang</a>.</div>`;
  return list.map(i => `<button class="pi ${m === 'jual' && i.stokNow <= 0 ? 'off' : ''}" data-act="addLine" data-m="${m}" data-k="${i.kode}"><b>${esc(i.nama)}</b><span class="p">${rp(m === 'jual' ? i.hj : i.hb)}<small> / ${esc(i.satuan)}</small></span><small>Stok: ${nf(i.stokNow)} ${esc(i.satuan)}${i.status === 'habis' ? ' · habis' : ''}</small></button>`).join('');
}
const cartTotal = m => TS[m].cart.reduce((s, l) => s + Math.round(l.qty * l.harga), 0);
function totalsHTML(m) {
  const S = TS[m], tot = cartTotal(m);
  let h = `<div class="ptot"><span>Total ${m === 'jual' ? 'Belanja' : 'Kulakan'}</span><b>${rp(tot)}</b></div>`;
  if (m === 'jual' && S.metode === 'tunai') { const kem = S.bayar - tot; h += `<div class="change"><span>Kembalian</span><b style="color:${S.bayar && kem < 0 ? '#9a3a40' : 'inherit'}">${S.bayar ? (kem >= 0 ? rp(kem) : 'Kurang ' + rp(-kem)) : '—'}</b></div>`; }
  return h;
}
function cartHTML(m) {
  const S = TS[m], im = itemMap(), st = {}; itemState().forEach(i => st[i.kode] = i);
  const lines = S.cart.length ? S.cart.map(l => { const it = st[l.kode], over = m === 'jual' && l.qty > it.stokNow;
    return `<div class="cl"><div><b>${esc(it.nama)}</b><br><small class="${over ? 'err' : 'hint'}">${over ? 'Stok hanya ' : 'Stok '}${nf(it.stokNow)} ${esc(it.satuan)}</small></div><div class="s" id="sub-${m}-${l.kode}">${rp(l.qty * l.harga)}</div>
      <div class="qty"><button data-act="qtyDec" data-m="${m}" data-k="${l.kode}" aria-label="Kurangi">−</button><input data-in="lineQty" data-m="${m}" data-k="${l.kode}" inputmode="decimal" value="${String(l.qty).replace('.', ',')}" aria-label="Jumlah"><button data-act="qtyInc" data-m="${m}" data-k="${l.kode}" aria-label="Tambah">+</button></div>
      <div style="display:flex;gap:4px;align-items:center;justify-content:flex-end"><input class="price-in" data-in="linePrice" data-m="${m}" data-k="${l.kode}" inputmode="numeric" value="Rp ${l.harga.toLocaleString('id-ID')}" aria-label="Harga per ${esc(it.satuan)}"><button class="ib" data-act="rmLine" data-m="${m}" data-k="${l.kode}" aria-label="Hapus dari keranjang">${ic('trash', 16)}</button></div></div>`; }).join('')
    : `<div class="empty">Keranjang masih kosong.<br>Pilih barang di sebelah kiri.</div>`;
  let pay = '';
  if (m === 'jual') {
    const kas = accsOf('Kas'), bank = accsOf('Bank');
    pay = `<div class="lbl" style="margin-top:12px">Cara bayar</div><div class="seg" style="margin:4px 0 8px">${[['tunai', 'Tunai'], ['transfer', 'Transfer'], ['qris', 'QRIS'], ['kasbon', 'Kasbon']].map(([k, t]) => `<button data-act="setMetode" data-v="${k}" class="${S.metode === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    if (S.metode === 'tunai') pay += `<div class="f"><label for="bayar">Uang diterima</label>${moneyField('bayar', S.bayar, 'Rp 0', 'bayar')}</div><div class="chips" style="margin-top:6px"><button data-act="uangPas">Uang pas</button>${[20000, 50000, 100000].map(v => `<button data-act="uangQuick" data-v="${v}">${(v / 1000)}.000</button>`).join('')}</div>`;
    if ((S.metode === 'transfer' || S.metode === 'qris') && bank.length > 1) pay += `<div class="f"><label>Masuk ke rekening</label>${sel('payacc', bank.map(a => [a.kode, accLabel(a)]), S.acc.bank || bank[0].kode, 'data-ch="payAcc"')}</div>`;
    if (S.metode === 'kasbon') pay += `<div class="f"><label for="cust">Nama pelanggan (wajib)</label><input class="in" id="cust" data-in="cust" value="${esc(S.cust)}" placeholder="Contoh: Bu Sari"></div><p class="hint" style="margin:6px 0 0">Uang belum diterima. Dicatat sebagai Piutang ${tip(TIPS.piutang)}</p>`;
  } else {
    pay = `<div class="lbl" style="margin-top:12px">Dibayar dengan</div><div class="seg" style="margin:4px 0 8px">${[['kas', 'Tunai (Kas)'], ['bank', 'Transfer (Bank)'], ['utang', 'Belum dibayar (Utang)']].map(([k, t]) => `<button data-act="setPay" data-v="${k}" class="${S.pay === k ? 'on' : ''}">${t}</button>`).join('')}</div>`;
    if (S.pay === 'utang') pay += `<p class="hint" style="margin:0">Dicatat sebagai Utang Dagang ${tip(TIPS.utang)} — lunasi nanti lewat menu Pengeluaran.</p>`;
  }
  const date = `<div class="row c2" style="margin-top:12px"><div class="f"><label for="tgl">Tanggal</label><input class="in" type="date" id="tgl" data-in="tgl" data-m="${m}" min="${minDate()}" value="${S.tgl}"></div><div class="f"><label for="${m === 'jual' ? 'ket' : 'sup'}">${m === 'jual' ? 'Catatan (opsional)' : 'Nama pemasok'}</label><input class="in" id="${m === 'jual' ? 'ket' : 'sup'}" data-in="${m === 'jual' ? 'ket' : 'sup'}" value="${esc(m === 'jual' ? S.ket : S.supplier)}" placeholder="${m === 'jual' ? 'Contoh: pelanggan tetap' : 'Contoh: Toko Abadi'}"></div></div>`;
  return `<h2>${m === 'jual' ? 'Keranjang' : 'Daftar Kulakan'}</h2><p class="sub">${S.cart.length} jenis barang</p><div>${lines}</div><div id="tots">${totalsHTML(m)}</div>${pay}${date}
   <div style="display:flex;gap:8px;margin-top:14px"><button class="btn sec" data-act="clearCart" data-m="${m}" ${S.cart.length ? '' : 'disabled'}>Kosongkan</button><button class="btn" style="flex:1" data-act="saveTrade" data-m="${m}" ${S.cart.length ? '' : 'disabled'}>${ic('check', 16)} Simpan ${m === 'jual' ? 'Penjualan' : 'Kulakan'}</button></div>`;
}
const drawCart = m => { const c = $('#cart-' + m); if (c) c.innerHTML = cartHTML(m); };
function tradeView(m) {
  const S = TS[m]; if (!S.tgl || S.tgl < minDate()) S.tgl = defDate();
  const jual = m === 'jual';
  return `<div class="ph"><div><h1>${jual ? 'Kasir — Uang Masuk / Penjualan' : 'Kulakan — Beli Stok Barang'}</h1><p>${jual ? 'Ketuk barang untuk memasukkannya ke keranjang. Harga jual muncul otomatis, kembalian dihitung otomatis, stok langsung berkurang.' : 'Catat barang yang Anda beli dari pemasok. Stok langsung bertambah dan nilai persediaan ikut naik.'}</p></div></div>
  <div class="pos"><div class="card"><div class="bar"><div class="search">${ic('search', 18)}<input class="in" data-in="pickQ" data-m="${m}" placeholder="Cari barang (nama / kategori)…" aria-label="Cari barang" value="${esc(S.q)}"></div></div><div class="pick" id="pick-${m}">${pickList(m)}</div></div>
  <div class="card cart" id="cart-${m}">${cartHTML(m)}</div></div>`;
}
VIEWS.kasir = () => tradeView('jual'); VIEWS.kulakan = () => tradeView('beli');
INP.pickQ = (el) => { const m = el.dataset.m; TS[m].q = el.value; $('#pick-' + m).innerHTML = pickList(m); };
INP.tgl = el => { TS[el.dataset.m].tgl = el.value; };
INP.ket = el => TS.jual.ket = el.value; INP.sup = el => TS.beli.supplier = el.value; INP.cust = el => TS.jual.cust = el.value;
INP.bayar = el => { INP.money(el); TS.jual.bayar = parseRp(el.value); $('#tots').innerHTML = totalsHTML('jual'); };
CH.payAcc = el => { TS.jual.acc.bank = +el.value; };
function addLine(m, k) {
  const S = TS[m], it = itemState().find(i => i.kode === k); if (!it) return;
  const ex = S.cart.find(l => l.kode === k);
  if (ex) { ex.qty = Math.round((ex.qty + 1) * 1000) / 1000; } else S.cart.push({ kode: k, qty: 1, harga: m === 'jual' ? it.hj : it.hb });
  drawCart(m);
}
ACT.addLine = t => addLine(t.dataset.m, +t.dataset.k);
ACT.rmLine = t => { const S = TS[t.dataset.m]; S.cart = S.cart.filter(l => l.kode !== +t.dataset.k); drawCart(t.dataset.m); };
ACT.qtyInc = t => { const l = TS[t.dataset.m].cart.find(x => x.kode === +t.dataset.k); if (l) { l.qty = Math.round((l.qty + 1) * 1000) / 1000; drawCart(t.dataset.m); } };
ACT.qtyDec = t => { const l = TS[t.dataset.m].cart.find(x => x.kode === +t.dataset.k); if (l) { l.qty = Math.max(0.001, Math.round((l.qty - 1) * 1000) / 1000); if (l.qty < 1 && l.qty !== 0.001 && false) l.qty = 1; drawCart(t.dataset.m); } };
function lineUpdated(m, l) { const s = $('#sub-' + m + '-' + l.kode); if (s) s.textContent = rp(l.qty * l.harga); $('#tots').innerHTML = totalsHTML(m); }
INP.lineQty = el => { const m = el.dataset.m, l = TS[m].cart.find(x => x.kode === +el.dataset.k); if (!l) return; l.qty = qn(el.value) || 0; lineUpdated(m, l); };
INP.linePrice = el => { const m = el.dataset.m, l = TS[m].cart.find(x => x.kode === +el.dataset.k); if (!l) return; const n = parseRp(el.value); el.value = n ? 'Rp ' + n.toLocaleString('id-ID') : ''; l.harga = n; lineUpdated(m, l); };
ACT.clearCart = t => { TS[t.dataset.m].cart = []; if (t.dataset.m === 'jual') TS.jual.bayar = 0; drawCart(t.dataset.m); };
ACT.setMetode = t => { TS.jual.metode = t.dataset.v; drawCart('jual'); };
ACT.setPay = t => { TS.beli.pay = t.dataset.v; drawCart('beli'); };
ACT.uangPas = () => { TS.jual.bayar = cartTotal('jual'); drawCart('jual'); };
ACT.uangQuick = t => { TS.jual.bayar = +t.dataset.v; drawCart('jual'); };

ACT.saveTrade = async t => {
  const m = t.dataset.m, S = TS[m], cm = coaMap();
  const lines = S.cart.filter(l => l.qty > 0);
  if (!lines.length) return toast('Isi jumlah barang terlebih dahulu', true);
  if (!S.tgl || S.tgl < minDate()) return toast('Tanggal harus setelah ' + fdl(DB.meta.stokAwalTgl) + ' (tanggal stok awal)', true);
  const st = {}; itemState().forEach(i => st[i.kode] = i);
  if (m === 'jual') {
    for (const l of lines) { if (l.harga <= 0) return toast('Harga ' + st[l.kode].nama + ' belum diisi', true); if (l.qty > st[l.kode].stokNow + 1e-9) return toast(`Stok ${st[l.kode].nama} tidak cukup (sisa ${nf(st[l.kode].stokNow)} ${st[l.kode].satuan})`, true); }
    const tot = cartTotal('jual'); let acc;
    if (S.metode === 'tunai') { acc = accsOf('Kas')[0]; if (S.bayar < tot) return toast('Uang diterima masih kurang ' + rp(tot - S.bayar), true); }
    else if (S.metode === 'kasbon') { acc = accsOf('Akun Piutang')[0]; if (!S.cust.trim()) return toast('Nama pelanggan kasbon wajib diisi', true); }
    else { const b = accsOf('Bank'); acc = b.find(a => a.kode === S.acc.bank) || b[0]; }
    if (!acc) return toast('Akun kas/bank/piutang belum ada di Daftar Akun', true);
    const bukti = nextBukti('JL'), lab = { tunai: 'Tunai', transfer: 'Transfer', qris: 'QRIS', kasbon: 'Kasbon ' + S.cust.trim() }[S.metode];
    for (const l of lines) {
      const it = st[l.kode], jml = Math.round(l.qty * l.harga), hpp = Math.round(l.qty * it.hppAvg);
      const ket = `Penjualan ${it.nama} ${nf(l.qty)} ${it.satuan} (${lab})${S.ket.trim() ? ' - ' + S.ket.trim() : ''}`;
      post(S.tgl, bukti, ket, acc.kode, 411, jml, null, 0, 0);
      post(S.tgl, bukti, ket, 511, l.kode, hpp, l.kode, 0, l.qty);
    }
    saveDB();
    const bayar = S.metode === 'tunai' ? S.bayar : tot;
    modal({ title: 'Transaksi Tersimpan', body: `<div class="stat3" style="margin:0 0 10px"><div class="stat"><div class="l">Total belanja</div><div class="v">${rp(tot)}</div></div>${S.metode === 'tunai' ? `<div class="stat"><div class="l">Uang diterima</div><div class="v">${rp(bayar)}</div></div><div class="stat" style="background:var(--cream)"><div class="l">Kembalian</div><div class="v">${rp(bayar - tot)}</div></div>` : `<div class="stat"><div class="l">Cara bayar</div><div class="v" style="font-size:18px">${esc(lab)}</div></div>`}</div><p class="hint" style="margin:0">No. bukti ${bukti} · ${fdl(S.tgl)} · stok otomatis berkurang.</p>`, foot: `<button class="btn" data-act="closeModal">Transaksi Baru</button>` });
    S.cart = []; S.bayar = 0; S.ket = ''; S.cust = '';
  } else {
    for (const l of lines) if (l.harga <= 0) return toast('Harga beli ' + st[l.kode].nama + ' belum diisi', true);
    let kr;
    if (S.pay === 'kas') kr = accsOf('Kas')[0]; else if (S.pay === 'bank') kr = accsOf('Bank')[0]; else kr = accsOf('Akun Hutang')[0];
    if (!kr) return toast('Akun pembayaran belum ada di Daftar Akun', true);
    const bukti = nextBukti('KL'), sup = S.supplier.trim();
    for (const l of lines) {
      const it = st[l.kode], im = itemMap()[l.kode];
      post(S.tgl, bukti, `Kulakan ${it.nama} ${nf(l.qty)} ${it.satuan}${sup ? ' dari ' + sup : ''}`, l.kode, kr.kode, l.qty * l.harga, l.kode, l.qty, 0);
      im.hb = Math.round(l.harga);
    }
    saveDB(); toast(`Kulakan ${rp(cartTotal('beli'))} tersimpan. Stok sudah bertambah.`);
    S.cart = []; S.supplier = '';
  }
  updateBadge(); render(true);
};

/* ---------- pengeluaran & lainnya ---------- */
const TX = [
  { id: 'air', label: 'Bayar Listrik & Air', d: 611, dir: 'out' }, { id: 'gaji', label: 'Bayar Gaji / Upah Karyawan', d: 615, dir: 'out' },
  { id: 'lain', label: 'Biaya Lain-lain', d: 616, dir: 'out' }, { id: 'perl', label: 'Beli Perlengkapan Toko (plastik, nota, dll.)', d: 114, dir: 'out' },
  { id: 'hutang', label: 'Bayar Utang Dagang', d: 211, dir: 'out', tip: 'utang' }, { id: 'prive', label: 'Ambil Uang untuk Pribadi (Prive)', d: 312, dir: 'out', tip: 'prive' },
  { id: 'piut', label: 'Terima Pelunasan Kasbon / Piutang', k: 115, dir: 'in', tip: 'piutang' }, { id: 'modal', label: 'Tambah Modal dari Pemilik', k: 311, dir: 'in' },
  { id: 'masuk', label: 'Uang Masuk Lainnya', dir: 'in', pick: true }, { id: 'keluar', label: 'Uang Keluar Lainnya', dir: 'out', pick: true },
  { id: 'pakai', label: 'Pemakaian Perlengkapan (tanpa uang)', d: 612, k: 114, dir: 'non' },
  { id: 'susutA', label: 'Penyusutan Peralatan Toko (tanpa uang)', d: 613, k: 1211, dir: 'non', tip: 'susut' }, { id: 'susutB', label: 'Penyusutan Bangunan (tanpa uang)', d: 614, k: 1221, dir: 'non', tip: 'susut' }
];
const PX = { type: 'air', tgl: null, acc: null, pick: null, nominal: 0, ket: '' };
function lastNominal(t) {
  const d = t.d, k = t.k; let r = null;
  for (const j of DB.jurnal) { const ok = t.dir === 'out' ? j.d === d : t.dir === 'in' ? j.k === k : (j.d === d && j.k === k); if (ok && (!r || j.tgl >= r.tgl)) r = j; }
  return r ? r.jml : 0;
}
function pxForm() {
  const t = TX.find(x => x.id === PX.type), cash = DB.coa.filter(a => a.jenis === 'Kas' || a.jenis === 'Bank').sort((a, b) => a.kode - b.kode);
  const pickAcc = DB.coa.filter(a => !['Persediaan', 'Kas', 'Bank', 'HPP', 'Akun Penutup'].includes(a.jenis)).sort((a, b) => a.kode - b.kode);
  if (!PX.acc) PX.acc = cash[0] && cash[0].kode; if (t.pick && !PX.pick) PX.pick = pickAcc[0] && pickAcc[0].kode;
  const ln = t.pick ? 0 : lastNominal(t);
  return `<div class="row c2"><div class="f"><label for="pxtype">Jenis pencatatan</label>${sel('pxtype', TX.map(x => [x.id, x.label]), PX.type, 'data-ch="pxType"')}</div>
   <div class="f"><label for="pxtgl">Tanggal</label><input class="in" type="date" id="pxtgl" data-in="pxTgl" value="${PX.tgl}"></div>
   ${t.dir !== 'non' ? `<div class="f"><label for="pxacc">${t.dir === 'out' ? 'Dibayar dari' : 'Diterima ke'}</label>${sel('pxacc', cash.map(a => [a.kode, accLabel(a)]), PX.acc, 'data-ch="pxAcc"')}</div>` : ''}
   ${t.pick ? `<div class="f"><label for="pxpick">Akun yang dipengaruhi</label>${sel('pxpick', pickAcc.map(a => [a.kode, accLabel(a)]), PX.pick, 'data-ch="pxPick"')}</div>` : ''}
   <div class="f"><label for="pxnom">Jumlah uang ${t.tip ? tip(TIPS[t.tip]) : ''}</label>${moneyField('pxnom', PX.nominal, 'Rp 0', 'pxnom')}${ln ? `<span class="hint">Terakhir dicatat: ${rp(ln)} <a href="#" data-act="pxUseLast" data-v="${ln}" style="color:var(--sage-d);font-weight:600">pakai angka ini</a></span>` : ''}</div>
   <div class="f" style="grid-column:1/-1"><label for="pxket">Keterangan</label><input class="in" id="pxket" data-in="pxKet" value="${esc(PX.ket)}" placeholder="Contoh: Bayar listrik bulan Desember"></div></div>
   <p class="hint" style="margin:10px 0 0">${t.dir === 'non' ? 'Pencatatan ini tidak mengubah kas, hanya memindahkan nilai antar akun.' : t.dir === 'out' ? 'Kas/Bank akan berkurang sebesar jumlah di atas.' : 'Kas/Bank akan bertambah sebesar jumlah di atas.'}</p>
   <div style="margin-top:14px"><button class="btn" data-act="savePx">${ic('check', 16)} Simpan Pencatatan</button></div>`;
}
VIEWS.pengeluaran = () => {
  if (!PX.tgl || PX.tgl < minDate()) PX.tgl = defDate();
  const cm = coaMap(), recent = DB.jurnal.filter(j => { const d = cm[j.d], k = cm[j.k]; return d && k && d.jenis !== 'Persediaan' && k.jenis !== 'Pendapatan' && j.d !== 511; }).sort((a, b) => b.tgl.localeCompare(a.tgl) || b.id - a.id).slice(0, 8);
  return `<div class="ph"><div><h1>Pengeluaran &amp; Pencatatan Lainnya</h1><p>Untuk biaya toko (listrik, gaji, plastik), bayar utang, terima pelunasan kasbon, tambah modal, dan pencatatan non-barang lainnya.</p></div></div>
  <div class="grid2"><div class="card"><h2>Catat Baru</h2><div id="pxform" style="margin-top:8px">${pxForm()}</div></div>
  <div class="card"><h2>Terakhir Dicatat</h2><p class="sub">8 pencatatan non-barang terbaru.</p>${recent.length ? `<ul class="lst">${recent.map(j => `<li><div class="n"><b>${esc(j.ket)}</b><small>${fd(j.tgl)} · ${esc(cm[j.d].nama)}</small></div><b>${rp(j.jml)}</b></li>`).join('')}</ul>` : '<div class="empty">Belum ada.</div>'}</div></div>`;
};
CH.pxType = el => { PX.type = el.value; PX.nominal = 0; PX.pick = null; $('#pxform').innerHTML = pxForm(); };
CH.pxAcc = el => PX.acc = +el.value; CH.pxPick = el => PX.pick = +el.value;
INP.pxTgl = el => PX.tgl = el.value; INP.pxKet = el => PX.ket = el.value;
INP.pxnom = el => { INP.money(el); PX.nominal = parseRp(el.value); };
ACT.pxUseLast = (t, e) => { e.preventDefault(); PX.nominal = +t.dataset.v; $('#pxform').innerHTML = pxForm(); };
ACT.savePx = () => {
  const t = TX.find(x => x.id === PX.type), cm = coaMap();
  if (!PX.nominal) return toast('Isi jumlah uangnya dulu', true);
  if (!PX.tgl) return toast('Tanggal belum diisi', true);
  let d, k;
  if (t.dir === 'non') { d = t.d; k = t.k; }
  else {
    const c = PX.acc; if (!c) return toast('Akun kas/bank belum ada', true);
    const other = t.pick ? PX.pick : (t.d || t.k); if (!cm[other]) return toast('Akun ' + other + ' tidak ditemukan di Daftar Akun', true);
    if (t.dir === 'out') { d = other; k = c; } else { d = c; k = other; }
  }
  if (!cm[d] || !cm[k]) return toast('Akun belum lengkap di Daftar Akun', true);
  const bukti = nextBukti('BY'); post(PX.tgl, bukti, PX.ket.trim() || t.label, d, k, PX.nominal, null, 0, 0); saveDB();
  toast('Tersimpan: ' + t.label + ' ' + rp(PX.nominal)); PX.nominal = 0; PX.ket = ''; render(true);
};

/* ---------- riwayat ---------- */
const RW = { q: '', kind: 'all', scope: 'periode', limit: 100 };
function kindOf(j, cm) {
  const d = cm[j.d], k = cm[j.k]; if (!d || !k) return 'lain';
  if (k.jenis === 'Pendapatan' || j.d === 511) return 'jual';
  if (d.jenis === 'Persediaan' && k.jenis !== 'Persediaan') return 'beli';
  if (jinfo(d).grp === 'BEBAN') return 'biaya';
  return 'lain';
}
const KIND_LABEL = { jual: ['Penjualan', 'ok'], beli: ['Kulakan', 'gray'], biaya: ['Biaya', 'warn'], lain: ['Lainnya', 'gray'] };
function rwRows() {
  const cm = coaMap(), p = periodRange(), q = RW.q.trim().toLowerCase();
  return DB.jurnal.filter(j => (RW.scope === 'semua' || (j.tgl >= p.from && j.tgl <= p.to)) && (RW.kind === 'all' || kindOf(j, cm) === RW.kind) &&
    (!q || (j.ket + ' ' + j.bukti + ' ' + (cm[j.d] ? cm[j.d].nama : '') + ' ' + (cm[j.k] ? cm[j.k].nama : '')).toLowerCase().includes(q)))
    .sort((a, b) => b.tgl.localeCompare(a.tgl) || b.id - a.id);
}
function rwTable() {
  const cm = coaMap(), rows = rwRows(), shown = rows.slice(0, RW.limit);
  const tot = rows.reduce((s, j) => s + j.jml, 0);
  return `<div class="hint" style="margin-bottom:8px">${nf(rows.length)} baris jurnal · total nilai ${rp(tot)}</div><div class="tw sc"><table><thead><tr><th>Tanggal</th><th>No. Bukti</th><th>Keterangan</th><th>Jenis</th><th>Akun Debet ${tip('Debet = akun yang bertambah/menerima.')}</th><th>Akun Kredit ${tip('Kredit = akun yang berkurang/memberi.')}</th><th class="r">Jumlah</th><th class="nop"></th></tr></thead><tbody>
  ${shown.map(j => { const kd = KIND_LABEL[kindOf(j, cm)]; return `<tr><td>${fd(j.tgl)}</td><td class="m">${esc(j.bukti)}</td><td>${esc(j.ket)}</td><td><span class="pill ${kd[1]}">${kd[0]}</span></td><td>${esc(cm[j.d] ? cm[j.d].nama : j.d)}</td><td>${esc(cm[j.k] ? cm[j.k].nama : j.k)}</td><td class="r">${rp(j.jml)}</td><td><button class="ib" data-act="delTrx" data-b="${esc(j.bukti)}" aria-label="Hapus transaksi">${ic('trash', 16)}</button></td></tr>`; }).join('') || `<tr><td colspan="8"><div class="empty">Tidak ada transaksi yang cocok.</div></td></tr>`}</tbody></table></div>
  ${rows.length > shown.length ? `<div style="text-align:center;margin-top:12px"><button class="btn sec" data-act="rwMore">Tampilkan lebih banyak (${rows.length - shown.length} lagi)</button></div>` : ''}`;
}
VIEWS.riwayat = () => `<div class="ph"><div><h1>Riwayat Transaksi</h1><p>Semua pencatatan dalam bentuk jurnal. Setiap penjualan tercatat dua baris: uang masuk dan modal barang yang keluar (HPP).</p></div></div>
 <div class="card"><div class="bar"><div class="search">${ic('search', 18)}<input class="in" data-in="rwQ" placeholder="Cari keterangan, no. bukti, akun…" value="${esc(RW.q)}" aria-label="Cari transaksi"></div>
  <div class="seg">${[['all', 'Semua'], ['jual', 'Penjualan'], ['beli', 'Kulakan'], ['biaya', 'Biaya'], ['lain', 'Lainnya']].map(([k, t]) => `<button data-act="rwKind" data-v="${k}" class="${RW.kind === k ? 'on' : ''}">${t}</button>`).join('')}</div>
  <div class="seg">${[['periode', 'Periode terpilih'], ['semua', 'Semua tanggal']].map(([k, t]) => `<button data-act="rwScope" data-v="${k}" class="${RW.scope === k ? 'on' : ''}">${t}</button>`).join('')}</div></div><div id="rwt">${rwTable()}</div></div>`;
INP.rwQ = el => { RW.q = el.value; RW.limit = 100; $('#rwt').innerHTML = rwTable(); };
ACT.rwKind = t => { RW.kind = t.dataset.v; RW.limit = 100; render(true); };
ACT.rwScope = t => { RW.scope = t.dataset.v; RW.limit = 100; render(true); };
ACT.rwMore = () => { RW.limit += 200; $('#rwt').innerHTML = rwTable(); };
ACT.delTrx = async t => {
  const b = t.dataset.b, rows = DB.jurnal.filter(j => j.bukti === b);
  const ok = await confirmBox({ title: 'Hapus transaksi?', msg: `Transaksi <b>${esc(b)}</b> (${rows.length} baris jurnal) akan dihapus. Stok dan laporan ikut berubah. Tindakan ini tidak bisa dibatalkan.`, ok: 'Ya, Hapus', danger: true });
  if (!ok) return; DB.jurnal = DB.jurnal.filter(j => j.bukti !== b); saveDB(); toast('Transaksi ' + b + ' dihapus'); render(true);
};

/* =====================================================================
   Stok, restock, COA, buku besar, laporan, pengaturan
   ===================================================================== */
const ST = { q: '', kat: '', st: 'all' };
const SATUAN = ['Kg', 'Liter', 'Pcs', 'Bungkus', 'Botol', 'Galon', 'Dus', 'Tabung', 'Renteng', 'Strip', 'Pak', 'Sachet', 'Lusin'];
const statusPill = s => s === 'habis' ? '<span class="pill out">Habis</span>' : s === 'menipis' ? '<span class="pill warn">Menipis</span>' : '<span class="pill ok">Aman</span>';
function stokRows() {
  const q = ST.q.trim().toLowerCase();
  return itemState().filter(i => (!q || (i.nama + ' ' + i.kat + ' ' + i.kode).toLowerCase().includes(q)) && (!ST.kat || i.kat === ST.kat) && (ST.st === 'all' || i.status === ST.st));
}
function stokTable() {
  const all = itemState(), rows = stokRows();
  const sum = all.reduce((s, i) => s + i.nilai, 0);
  return `<div class="stat3"><div class="stat"><div class="l">Jenis barang</div><div class="v">${all.length}</div></div><div class="stat"><div class="l">Nilai persediaan ${tip(TIPS.persediaan)}</div><div class="v">${rp(sum)}</div></div><div class="stat"><div class="l">Stok habis</div><div class="v">${all.filter(i => i.status === 'habis').length}</div></div><div class="stat"><div class="l">Stok menipis</div><div class="v">${all.filter(i => i.status === 'menipis').length}</div></div></div>
  <div class="tw sc"><table><thead><tr><th>Kode</th><th>Nama Barang</th><th>Kategori</th><th>Satuan</th><th class="r">HPP/Modal ${tip(TIPS.hpprata)}</th><th class="r">Harga Jual</th><th class="r">Stok</th><th class="r">Batas Min.</th><th>Status</th><th class="r">Nilai</th><th></th></tr></thead><tbody>
  ${rows.map(i => `<tr><td class="m">${i.kode}</td><td><b style="font-weight:500">${esc(i.nama)}</b></td><td>${esc(i.kat)}</td><td>${esc(i.satuan)}</td><td class="r">${rp(i.hppAvg)}</td><td class="r">${rp(i.hj)}</td><td class="r"><b>${nf(i.stokNow)}</b></td><td class="r m">${nf(i.min)}</td><td>${statusPill(i.status)}</td><td class="r">${rp(i.nilai)}</td><td style="white-space:nowrap"><button class="ib ok" data-act="editItem" data-k="${i.kode}" aria-label="Ubah ${esc(i.nama)}">${ic('edit', 16)}</button><button class="ib" data-act="delItem" data-k="${i.kode}" aria-label="Hapus ${esc(i.nama)}">${ic('trash', 16)}</button></td></tr>`).join('') || `<tr><td colspan="11"><div class="empty">Barang tidak ditemukan.</div></td></tr>`}</tbody></table></div>`;
}
VIEWS.stok = () => {
  const kats = [...new Set(DB.items.map(i => i.kat))].sort();
  return `<div class="ph"><div><h1>Stok Barang</h1><p>Daftar barang dagangan beserta harga modal, harga jual, dan sisa stok terkini. Penjualan mengurangi stok, kulakan menambah stok.</p></div><div class="acts"><button class="btn" data-act="addItem">${ic('plus', 16)} Tambah Barang</button></div></div>
  <div class="card"><div class="bar"><div class="search">${ic('search', 18)}<input class="in" data-in="stQ" placeholder="Cari nama, kategori, kode…" value="${esc(ST.q)}" aria-label="Cari barang"></div>
   <select class="in" style="width:auto" data-ch="stKat" aria-label="Kategori"><option value="">Semua kategori</option>${kats.map(k => `<option ${ST.kat === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select>
   <div class="seg">${[['all', 'Semua'], ['aman', 'Aman'], ['menipis', 'Menipis'], ['habis', 'Habis']].map(([k, t]) => `<button data-act="stSt" data-v="${k}" class="${ST.st === k ? 'on' : ''}">${t}</button>`).join('')}</div></div><div id="stt">${stokTable()}</div></div>`;
};
INP.stQ = el => { ST.q = el.value; $('#stt').innerHTML = stokTable(); };
CH.stKat = el => { ST.kat = el.value; $('#stt').innerHTML = stokTable(); };
ACT.stSt = t => { ST.st = t.dataset.v; render(true); };
function nextAccountCode(jenis) {
  const first = jenis === 'Persediaan' ? PERSEDIAAN_START : (Object.values(FORM_JENIS).flat().find(x => x[0] === jenis) || [0, 900])[1];
  const used = new Set(DB.coa.map(a => a.kode)), same = DB.coa.filter(a => a.jenis === jenis).map(a => a.kode);
  let c = same.length ? Math.max(...same) + 1 : first; while (used.has(c)) c++; return c;
}
function itemForm(i) {
  const n = !i;
  return `<div class="row c2"><div class="f" style="grid-column:1/-1"><label for="inama">Nama barang</label><input class="in" id="inama" value="${esc(i ? i.nama : '')}" placeholder="Contoh: Gula Pasir 1 kg"></div>
   <div class="f"><label for="ikat">Kategori</label><input class="in" id="ikat" list="katlist" value="${esc(i ? i.kat : '')}" placeholder="Contoh: Sembako"><datalist id="katlist">${[...new Set(DB.items.map(x => x.kat))].sort().map(k => `<option value="${esc(k)}">`).join('')}</datalist></div>
   <div class="f"><label for="isat">Satuan</label><input class="in" id="isat" list="satlist" value="${esc(i ? i.satuan : '')}" placeholder="Kg, Pcs, Botol…"><datalist id="satlist">${SATUAN.map(k => `<option value="${k}">`).join('')}</datalist></div>
   <div class="f"><label for="ihb">Harga kulakan / modal (Rp)</label>${moneyField('ihb', i ? i.hb : 0)}</div>
   <div class="f"><label for="ihj">Harga jual (Rp)</label>${moneyField('ihj', i ? i.hj : 0)}</div>
   <div class="f"><label for="imin">Batas stok minimum ${tip('Jika stok sama dengan atau di bawah angka ini, barang masuk daftar Barang Harus Dibeli.')}</label><input class="in num" id="imin" inputmode="decimal" value="${i ? i.min : DB.meta.minBaru}"></div>
   <div class="f"><label for="istok">${n ? 'Stok awal (opsional)' : 'Koreksi stok fisik sekarang'}</label><input class="in num" id="istok" inputmode="decimal" value="${i ? String(i.stokNow).replace('.', ',') : ''}" placeholder="0">
   <span class="hint">${n ? 'Jika diisi, dicatat sebagai tambahan modal pemilik senilai stok × harga kulakan.' : 'Ubah hanya jika hasil hitung fisik di rak berbeda. Nilai persediaan di Neraca tidak berubah.'}</span></div></div>
   ${n ? `<p class="hint" style="margin:10px 0 0">Kode barang dan akun persediaan di Daftar Akun dibuat otomatis (kode berikutnya: <b>${nextAccountCode('Persediaan')}</b>).</p>` : ''}`;
}
ACT.addItem = () => { modal({ title: 'Tambah Barang Baru', body: itemForm(null), foot: `<button class="btn sec" data-act="closeModal">Batal</button><button class="btn" data-act="saveItem">Simpan Barang</button>` }); };
ACT.editItem = t => { const i = itemState().find(x => x.kode === +t.dataset.k); modal({ title: 'Ubah Barang', body: itemForm(i), foot: `<button class="btn sec" data-act="closeModal">Batal</button><button class="btn" data-act="saveItem" data-k="${i.kode}">Simpan Perubahan</button>` }); };
ACT.saveItem = t => {
  const nama = $('#inama').value.trim(), kat = $('#ikat').value.trim() || 'Lainnya', sat = $('#isat').value.trim() || 'Pcs', hb = mval('#ihb'), hj = mval('#ihj'), min = qn($('#imin').value) || 0, stokIn = $('#istok').value.trim();
  if (!nama) return toast('Nama barang wajib diisi', true);
  if (!hj) return toast('Harga jual wajib diisi', true);
  if (DB.items.some(x => x.nama.toLowerCase() === nama.toLowerCase() && String(x.kode) !== String(t.dataset.k || ''))) return toast('Barang dengan nama itu sudah ada', true);
  if (t.dataset.k) {
    const it = DB.items.find(x => x.kode === +t.dataset.k), cur = itemState().find(x => x.kode === it.kode);
    it.nama = nama; it.kat = kat; it.satuan = sat; it.hb = hb || it.hb; it.hj = hj; it.min = min;
    const a = DB.coa.find(x => x.kode === it.kode); if (a) a.nama = 'Persediaan Barang Dagang - ' + nama;
    if (stokIn !== '') { const v = parseFloat(stokIn.replace(',', '.')); if (isFinite(v) && v >= 0) it.stok = (it.stok || 0) + (v - cur.stokNow); }
    toast('Barang diperbarui');
  } else {
    const kode = nextAccountCode('Persediaan');
    DB.coa.push({ kode, nama: 'Persediaan Barang Dagang - ' + nama, jenis: 'Persediaan', sd: 0, sk: 0 });
    DB.items.push({ kode, nama, satuan: sat, min, hj, hb: hb || 0, stok: 0, kat });
    const q = qn(stokIn);
    if (q > 0 && hb > 0) { if (!DB.coa.find(a => a.kode === 311)) return toast('Akun Modal Pemilik (311) tidak ada', true); post(defDate(), nextBukti('BY'), 'Stok awal ' + nama + ' ' + nf(q) + ' ' + sat, kode, 311, q * hb, kode, q, 0); }
    toast('Barang baru ditambahkan: kode ' + kode);
  }
  saveDB(); closeModal(); render(true);
};
ACT.delItem = async t => {
  const k = +t.dataset.k, it = DB.items.find(x => x.kode === k), a = DB.coa.find(x => x.kode === k);
  if (DB.jurnal.some(j => j.d === k || j.k === k) || (a && (a.sd || a.sk))) return confirmBox({ title: 'Barang belum bisa dihapus', msg: `<b>${esc(it.nama)}</b> sudah punya transaksi atau saldo awal, sehingga menghapusnya akan merusak laporan. Sebagai gantinya, Anda bisa mengubah stoknya atau menghapus transaksinya terlebih dahulu.`, ok: 'Mengerti', cancel: 'Tutup' });
  if (!await confirmBox({ title: 'Hapus barang?', msg: `Barang <b>${esc(it.nama)}</b> akan dihapus dari daftar. Tindakan ini tidak bisa dibatalkan.`, ok: 'Ya, Hapus', danger: true })) return;
  DB.items = DB.items.filter(x => x.kode !== k); DB.coa = DB.coa.filter(x => x.kode !== k); saveDB(); toast('Barang dihapus'); render(true);
};

/* ---------- restock ---------- */
const RS = { sel: null, qty: {}, hrg: {} };
function restockList() {
  const l = itemState().filter(i => i.status !== 'aman'), tj = {}; const p = periodRange(); topSellers(p.from, p.to, 99).forEach(t => tj[t.item.kode] = t.v);
  return l.sort((a, b) => (a.status === 'habis' ? 0 : 1) - (b.status === 'habis' ? 0 : 1) || (tj[b.kode] || 0) - (tj[a.kode] || 0));
}
const saran = i => Math.max(1, Math.ceil(i.min * 2 - i.stokNow));
function rsInit(list) { if (!RS.sel) RS.sel = new Set(list.map(i => i.kode)); list.forEach(i => { if (RS.qty[i.kode] === undefined) RS.qty[i.kode] = saran(i); if (RS.hrg[i.kode] === undefined) RS.hrg[i.kode] = i.hb; }); }
function rsTotal(list) { return list.filter(i => RS.sel.has(i.kode)).reduce((s, i) => s + Math.round((RS.qty[i.kode] || 0) * (RS.hrg[i.kode] || 0)), 0); }
VIEWS.restock = () => {
  const list = restockList(); rsInit(list);
  if (!list.length) return `<div class="ph"><div><h1>Barang Harus Dibeli</h1><p>Daftar belanja kulakan otomatis dari stok yang habis atau menipis.</p></div></div><div class="card"><div class="empty"><b>Semua stok masih aman.</b><br>Tidak ada barang yang perlu dikulak saat ini.</div></div>`;
  return `<div class="ph"><div><h1>Barang Harus Dibeli</h1><p>Barang di bawah ini sudah habis atau stoknya sama dengan / di bawah batas minimum. Atur jumlah belanja, lalu cetak atau tandai sudah dibeli agar stok otomatis bertambah.</p></div>
   <div class="acts"><button class="btn sec" data-act="rsCopy">${ic('copy', 16)} Salin Daftar</button><button class="btn sec" data-act="rsPrint">${ic('print', 16)} Cetak / PDF</button><button class="btn" data-act="rsBought">${ic('check', 16)} Tandai Sudah Dibeli</button></div></div>
  <div class="card" id="rsbox"><div class="tw sc"><table id="rstable"><thead><tr><th class="nop"><input type="checkbox" data-act="rsAll" checked aria-label="Pilih semua"></th><th>Barang</th><th>Status</th><th class="r">Stok</th><th class="r">Batas</th><th class="r">Jumlah Beli</th><th class="r">Harga Kulakan</th><th class="r">Perkiraan Biaya</th></tr></thead><tbody>
  ${list.map(i => `<tr><td class="nop"><input type="checkbox" data-act="rsOne" data-k="${i.kode}" ${RS.sel.has(i.kode) ? 'checked' : ''} aria-label="Pilih ${esc(i.nama)}"></td><td><b style="font-weight:500">${esc(i.nama)}</b><br><small class="hint">${esc(i.kat)}</small></td><td>${statusPill(i.status)}</td><td class="r">${nf(i.stokNow)} ${esc(i.satuan)}</td><td class="r m">${nf(i.min)}</td>
   <td class="r"><input class="price-in" style="width:80px" data-in="rsQty" data-k="${i.kode}" inputmode="decimal" value="${String(RS.qty[i.kode]).replace('.', ',')}" aria-label="Jumlah beli"> ${esc(i.satuan)}</td>
   <td class="r"><input class="price-in" data-in="rsHrg" data-k="${i.kode}" inputmode="numeric" value="Rp ${(RS.hrg[i.kode] || 0).toLocaleString('id-ID')}" aria-label="Harga kulakan"></td><td class="r" id="rsc-${i.kode}">${rp((RS.qty[i.kode] || 0) * (RS.hrg[i.kode] || 0))}</td></tr>`).join('')}
  </tbody><tfoot><tr class="tot"><td class="nop"></td><td colspan="6">Perkiraan total belanja (barang terpilih)</td><td class="r" id="rstot">${rp(rsTotal(list))}</td></tr></tfoot></table></div></div>`;
};
const rsRefresh = () => { const l = restockList(); l.forEach(i => { const c = $('#rsc-' + i.kode); if (c) c.textContent = rp((RS.qty[i.kode] || 0) * (RS.hrg[i.kode] || 0)); }); const t = $('#rstot'); if (t) t.textContent = rp(rsTotal(l)); };
INP.rsQty = el => { RS.qty[+el.dataset.k] = qn(el.value); rsRefresh(); };
INP.rsHrg = el => { const n = parseRp(el.value); el.value = n ? 'Rp ' + n.toLocaleString('id-ID') : ''; RS.hrg[+el.dataset.k] = n; rsRefresh(); };
ACT.rsOne = t => { const k = +t.dataset.k; t.checked ? RS.sel.add(k) : RS.sel.delete(k); rsRefresh(); };
ACT.rsAll = t => { const l = restockList(); RS.sel = new Set(t.checked ? l.map(i => i.kode) : []); $$('[data-act=rsOne]').forEach(c => c.checked = t.checked); rsRefresh(); };
const rsChosen = () => restockList().filter(i => RS.sel && RS.sel.has(i.kode) && (RS.qty[i.kode] || 0) > 0);
ACT.rsCopy = () => { const l = rsChosen(); if (!l.length) return toast('Pilih barang dulu', true); copyText('DAFTAR BELANJA KULAKAN — Toko Sumber Rejeki\n' + fdl(todayISO()) + '\n\n' + l.map((i, n) => `${n + 1}. ${i.nama} — ${nf(RS.qty[i.kode])} ${i.satuan}`).join('\n') + '\n\nPerkiraan biaya: ' + rp(rsTotal(l))); };
ACT.rsPrint = () => {
  const l = rsChosen(); if (!l.length) return toast('Pilih barang dulu', true);
  const html = `<div class="rpt-h"><div class="a">Toko Sumber Rejeki</div><div class="b">Daftar Belanja Kulakan</div><div class="c">${fdl(todayISO())}</div></div><table><thead><tr><th>No</th><th>Barang</th><th class="r">Stok</th><th class="r">Beli</th><th class="r">Harga</th><th class="r">Perkiraan</th><th>✓</th></tr></thead><tbody>${l.map((i, n) => `<tr><td>${n + 1}</td><td>${esc(i.nama)}</td><td class="r">${nf(i.stokNow)}</td><td class="r"><b>${nf(RS.qty[i.kode])} ${esc(i.satuan)}</b></td><td class="r">${rp(RS.hrg[i.kode])}</td><td class="r">${rp(RS.qty[i.kode] * RS.hrg[i.kode])}</td><td>☐</td></tr>`).join('')}<tr class="tot"><td colspan="5">Perkiraan total</td><td class="r">${rp(rsTotal(l))}</td><td></td></tr></tbody></table>`;
  saveFile('Daftar_Belanja_Kulakan.html', printableDoc('Daftar Belanja Kulakan', html), 'text/html');
};
ACT.rsBought = () => {
  const l = rsChosen(); if (!l.length) return toast('Pilih barang yang sudah dibeli', true);
  modal({ title: 'Tandai Sudah Dibeli', body: `<p style="margin:0 0 10px">${l.length} barang senilai <b>${rp(rsTotal(l))}</b> akan dicatat sebagai kulakan dan stoknya bertambah.</p><div class="row c2"><div class="f"><label for="rbt">Tanggal</label><input class="in" type="date" id="rbt" min="${minDate()}" value="${defDate()}"></div><div class="f"><label for="rbp">Dibayar dengan</label>${sel('rbp', [['kas', 'Tunai (Kas)'], ['bank', 'Transfer (Bank)'], ['utang', 'Belum dibayar (Utang)']], 'kas')}</div><div class="f" style="grid-column:1/-1"><label for="rbs">Nama pemasok (opsional)</label><input class="in" id="rbs" placeholder="Contoh: Toko Abadi"></div></div>`, foot: `<button class="btn sec" data-act="closeModal">Batal</button><button class="btn" data-act="rsConfirm">Simpan &amp; Tambah Stok</button>` });
};
ACT.rsConfirm = () => {
  const tgl = $('#rbt').value, p = $('#rbp').value, sup = $('#rbs').value.trim(); if (!tgl || tgl < minDate()) return toast('Tanggal harus setelah ' + fdl(DB.meta.stokAwalTgl), true);
  const kr = p === 'kas' ? accsOf('Kas')[0] : p === 'bank' ? accsOf('Bank')[0] : accsOf('Akun Hutang')[0]; if (!kr) return toast('Akun pembayaran tidak ada', true);
  const l = rsChosen(), bukti = nextBukti('KL'), im = itemMap(); let tot = 0;
  l.forEach(i => { const q = RS.qty[i.kode], h = RS.hrg[i.kode]; post(tgl, bukti, `Kulakan ${i.nama} ${nf(q)} ${i.satuan}${sup ? ' dari ' + sup : ''}`, i.kode, kr.kode, q * h, i.kode, q, 0); tot += Math.round(q * h); if (h) im[i.kode].hb = Math.round(h); RS.sel.delete(i.kode); delete RS.qty[i.kode]; delete RS.hrg[i.kode]; });
  saveDB(); closeModal(); toast(`${l.length} barang dicatat (${rp(tot)}). Stok sudah bertambah.`); render(true);
};

/* ---------- daftar akun ---------- */
const AK = { q: '', kat: '' };
function akunRows() {
  const p = periodRange(), b = balances(p.to), q = AK.q.trim().toLowerCase();
  return DB.coa.filter(a => (!q || (a.kode + ' ' + a.nama + ' ' + a.jenis).toLowerCase().includes(q)) && (!AK.kat || KATEGORI_OF_GRP[jinfo(a).grp] === AK.kat)).sort((x, y) => x.kode - y.kode).map(a => ({ a, saldo: nat(a, b[a.kode] || 0) }));
}
function akunTable() {
  const rows = akunRows();
  return `<div class="tw sc"><table><thead><tr><th>Kode</th><th>Nama Akun</th><th>Kategori</th><th>Jenis Akun</th><th class="r">Saldo Awal (D)</th><th class="r">Saldo Awal (K)</th><th class="r">Saldo Akhir Periode</th><th></th></tr></thead><tbody>
  ${rows.map(({ a, saldo }) => `<tr><td class="m">${a.kode}</td><td>${esc(a.nama)}</td><td>${KATEGORI_OF_GRP[jinfo(a).grp]}</td><td>${esc(a.jenis)}</td><td class="r">${a.sd ? rp(a.sd) : '—'}</td><td class="r">${a.sk ? rp(a.sk) : '—'}</td><td class="r"><b>${rp(saldo)}</b></td><td style="white-space:nowrap"><button class="ib ok" data-act="editAkun" data-k="${a.kode}" aria-label="Ubah nama akun">${ic('edit', 16)}</button><button class="ib" data-act="delAkun" data-k="${a.kode}" aria-label="Hapus akun">${ic('trash', 16)}</button></td></tr>`).join('') || `<tr><td colspan="8"><div class="empty">Akun tidak ditemukan.</div></td></tr>`}</tbody></table></div>`;
}
VIEWS.akun = () => {
  const sd = DB.coa.reduce((s, a) => s + (a.sd || 0), 0), sk = DB.coa.reduce((s, a) => s + (a.sk || 0), 0);
  return `<div class="ph"><div><h1>Daftar Akun (COA)</h1><p>Kode akun mengikuti aturan di Excel Anda. Akun persediaan barang ditambah otomatis saat Anda menambah barang di menu Stok Barang. ${tip(TIPS.coa)}</p></div><div class="acts"><span class="status ${sd === sk ? 'ok' : 'bad'}">${sd === sk ? 'Saldo awal BALANCE' : 'Saldo awal TIDAK balance'} · ${rp(sd)}</span><button class="btn" data-act="addAkun">${ic('plus', 16)} Tambah Akun</button></div></div>
  <div class="card"><div class="bar"><div class="search">${ic('search', 18)}<input class="in" data-in="akQ" placeholder="Cari kode atau nama akun…" value="${esc(AK.q)}" aria-label="Cari akun"></div>
  <select class="in" style="width:auto" data-ch="akKat" aria-label="Kategori"><option value="">Semua kategori</option>${['Aset', 'Liabilitas', 'Ekuitas', 'Pendapatan', 'HPP', 'Beban', 'Penutup'].map(k => `<option ${AK.kat === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div><div id="akt">${akunTable()}</div></div>`;
};
INP.akQ = el => { AK.q = el.value; $('#akt').innerHTML = akunTable(); };
CH.akKat = el => { AK.kat = el.value; $('#akt').innerHTML = akunTable(); };
function akunForm() {
  const kat = Object.keys(FORM_JENIS).filter(k => k !== 'Aset' || true);
  return `<div class="row c2"><div class="f"><label for="akk">Kategori akun</label>${sel('akk', kat.map(k => [k, k]), 'Beban', 'data-ch="akFormKat"')}</div><div class="f"><label for="akj">Jenis akun</label><select class="in" id="akj" data-ch="akFormJenis"></select></div>
  <div class="f"><label>Kode akun (otomatis)</label><input class="in" id="akcode" readonly></div><div class="f"><label for="akn">Nama akun</label><input class="in" id="akn" placeholder="Contoh: Beban Kemasan"></div></div>
  <p class="hint" style="margin:10px 0 0">Kode otomatis = kode tertinggi pada jenis itu + 1. Saldo awal tidak diisi di sini agar neraca tetap seimbang. Persediaan barang ditambah lewat menu Stok Barang.</p>`;
}
const akFill = () => { const k = $('#akk').value; $('#akj').innerHTML = FORM_JENIS[k].map(([j]) => `<option>${esc(j)}</option>`).join(''); akCode(); };
const akCode = () => { $('#akcode').value = nextAccountCode($('#akj').value); };
CH.akFormKat = akFill; CH.akFormJenis = akCode;
ACT.addAkun = () => { modal({ title: 'Tambah Akun Baru', body: akunForm(), foot: `<button class="btn sec" data-act="closeModal">Batal</button><button class="btn" data-act="saveAkun">Simpan Akun</button>` }); akFill(); };
ACT.saveAkun = () => { const nama = $('#akn').value.trim(), jenis = $('#akj').value, kode = nextAccountCode(jenis); if (!nama) return toast('Nama akun wajib diisi', true); DB.coa.push({ kode, nama, jenis, sd: 0, sk: 0 }); saveDB(); closeModal(); toast(`Akun ${kode} — ${nama} ditambahkan`); render(true); };
ACT.editAkun = t => { const a = DB.coa.find(x => x.kode === +t.dataset.k); modal({ title: 'Ubah Nama Akun', body: `<div class="f"><label>Kode ${a.kode} · ${esc(a.jenis)}</label><input class="in" id="akn" value="${esc(a.nama)}"></div>`, foot: `<button class="btn sec" data-act="closeModal">Batal</button><button class="btn" data-act="saveAkunEdit" data-k="${a.kode}">Simpan</button>` }); };
ACT.saveAkunEdit = t => { const a = DB.coa.find(x => x.kode === +t.dataset.k), n = $('#akn').value.trim(); if (!n) return toast('Nama tidak boleh kosong', true); a.nama = n; saveDB(); closeModal(); toast('Nama akun diperbarui'); render(true); };
ACT.delAkun = async t => {
  const k = +t.dataset.k, a = DB.coa.find(x => x.kode === k);
  if (DB.jurnal.some(j => j.d === k || j.k === k) || a.sd || a.sk || DB.items.some(i => i.kode === k)) return confirmBox({ title: 'Akun belum bisa dihapus', msg: `Akun <b>${a.kode} — ${esc(a.nama)}</b> sudah dipakai transaksi atau punya saldo awal. Akun seperti ini sebaiknya dipertahankan agar laporan tetap benar.`, ok: 'Mengerti', cancel: 'Tutup' });
  if (!await confirmBox({ title: 'Hapus akun?', msg: `Akun <b>${a.kode} — ${esc(a.nama)}</b> akan dihapus.`, ok: 'Ya, Hapus', danger: true })) return;
  DB.coa = DB.coa.filter(x => x.kode !== k); saveDB(); toast('Akun dihapus'); render(true);
};

/* ---------- buku besar ---------- */
const BB = { kode: null };
VIEWS.bukubesar = () => {
  if (!BB.kode || !DB.coa.some(a => a.kode === BB.kode)) BB.kode = 111;
  return `<div class="ph"><div><h1>Buku Besar</h1><p>Riwayat naik-turunnya saldo satu akun pada periode terpilih.</p></div></div><div class="card"><div class="bar"><div class="f" style="min-width:min(100%,420px)"><label for="bbsel">Pilih akun</label>${sel('bbsel', DB.coa.slice().sort((a, b) => a.kode - b.kode).map(a => [a.kode, accLabel(a)]), BB.kode, 'data-ch="bbSel"')}</div></div><div id="bbt">${bbTable()}</div></div>`;
};
CH.bbSel = el => { BB.kode = +el.value; $('#bbt').innerHTML = bbTable(); };
function bbTable() {
  const a = DB.coa.find(x => x.kode === BB.kode), p = periodRange(), b0 = balances(addDays(p.from, -1)), sg = jinfo(a).nrm === 'K' ? -1 : 1;
  let s = sg * (b0[a.kode] || 0); const rows = DB.jurnal.filter(j => (j.d === a.kode || j.k === a.kode) && j.tgl >= p.from && j.tgl <= p.to).sort((x, y) => x.tgl.localeCompare(y.tgl) || x.id - y.id);
  let td = 0, tk = 0; const body = rows.map(j => { const deb = j.d === a.kode ? j.jml : 0, kre = j.k === a.kode ? j.jml : 0; td += deb; tk += kre; s += sg * (deb - kre); return `<tr><td>${fd(j.tgl)}</td><td class="m">${esc(j.bukti)}</td><td>${esc(j.ket)}</td><td class="r">${deb ? rp(deb) : ''}</td><td class="r">${kre ? rp(kre) : ''}</td><td class="r"><b>${rp(s)}</b></td></tr>`; }).join('');
  return `<div class="hint" style="margin-bottom:8px">${esc(p.label)} · saldo normal: ${jinfo(a).nrm === 'K' ? 'Kredit' : 'Debet'}</div><div class="tw sc"><table><thead><tr><th>Tanggal</th><th>No. Bukti</th><th>Keterangan</th><th class="r">Debet</th><th class="r">Kredit</th><th class="r">Saldo</th></tr></thead><tbody><tr class="sum"><td colspan="5">Saldo awal periode</td><td class="r">${rp(sg * (b0[a.kode] || 0))}</td></tr>${body || '<tr><td colspan="6"><div class="empty">Tidak ada mutasi pada periode ini.</div></td></tr>'}<tr class="tot"><td colspan="3">Total mutasi / saldo akhir</td><td class="r">${rp(td)}</td><td class="r">${rp(tk)}</td><td class="r">${rp(s)}</td></tr></tbody></table></div>`;
}

/* ---------- laporan laba rugi ---------- */
const pct = (v, t) => t ? (v / t * 100).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + '%' : '—';
function lrHTML(p, r) {
  const rows = (l, withPct) => l.map(x => `<tr class="${x.jml ? '' : 'zero'}"><td class="m">${x.kode}</td><td>${esc(x.nama)}</td><td class="r">${rp(x.jml)}</td><td class="r m">${pct(x.jml, r.tp)}</td></tr>`).join('');
  return `<div class="rpt-h"><div class="a">Toko Sumber Rejeki</div><div class="b">Laporan Laba Rugi</div><div class="c">Untuk periode ${esc(p.label)}</div></div>
  <div class="tw"><table><thead><tr><th>Kode</th><th>Nama Akun</th><th class="r">Saldo (Rp)</th><th class="r">% Pendapatan</th></tr></thead><tbody>
  <tr class="grp"><td colspan="4">PENDAPATAN</td></tr>${rows(r.pend)}<tr class="tot"><td></td><td>TOTAL PENDAPATAN</td><td class="r">${rp(r.tp)}</td><td class="r">${pct(r.tp, r.tp)}</td></tr>
  <tr class="grp"><td colspan="4">HARGA POKOK PENJUALAN (HPP) ${tip(TIPS.hpp)}</td></tr>${rows(r.hpp)}<tr class="tot"><td></td><td>TOTAL HPP</td><td class="r">${rp(r.th)}</td><td class="r">${pct(r.th, r.tp)}</td></tr>
  <tr class="sum"><td></td><td>LABA KOTOR ${tip(TIPS.lk)}</td><td class="r">${rp(r.lk)}</td><td class="r">${pct(r.lk, r.tp)}</td></tr>
  <tr class="grp"><td colspan="4">BEBAN / BIAYA OPERASIONAL ${tip(TIPS.beban)}</td></tr>${rows(r.beban)}<tr class="tot"><td></td><td>TOTAL BEBAN</td><td class="r">${rp(r.tb)}</td><td class="r">${pct(r.tb, r.tp)}</td></tr>
  <tr class="grand"><td></td><td>LABA (RUGI) BERSIH ${tip(TIPS.lb)}</td><td class="r">${rp(r.lb)}</td><td class="r">${pct(r.lb, r.tp)}</td></tr></tbody></table></div>`;
}
VIEWS.labarugi = () => { const p = periodRange(), r = labaRugi(p.from, p.to); return `<div class="ph"><div><h1>Laporan Laba Rugi</h1><p>Pendapatan dikurangi modal barang terjual (HPP) menjadi Laba Kotor, lalu dikurangi biaya toko menjadi Laba Bersih.</p></div><div class="acts"><button class="btn sec" data-act="lrXls">${ic('dl', 16)} Export Excel</button><button class="btn" data-act="lrPrint">${ic('print', 16)} Cetak / PDF</button></div></div><div class="card rpt" id="rptbox" style="max-width:900px">${lrHTML(p, r)}</div>`; };
ACT.lrXls = () => {
  const p = periodRange(), r = labaRugi(p.from, p.to), rows = [['TOKO SUMBER REJEKI'], ['LAPORAN LABA RUGI'], ['Untuk periode ' + p.label], [], ['KODE', 'NAMA AKUN', 'SALDO (Rp)', '% PENDAPATAN']];
  const add = (l) => l.forEach(x => rows.push([x.kode, x.nama, x.jml, r.tp ? x.jml / r.tp : 0]));
  rows.push(['PENDAPATAN']); add(r.pend); rows.push(['', 'TOTAL PENDAPATAN', r.tp, 1]); rows.push(['HARGA POKOK PENJUALAN']); add(r.hpp); rows.push(['', 'TOTAL HPP', r.th, r.tp ? r.th / r.tp : 0]);
  rows.push(['', 'LABA KOTOR', r.lk, r.tp ? r.lk / r.tp : 0]); rows.push(['BEBAN / BIAYA OPERASIONAL']); add(r.beban); rows.push(['', 'TOTAL BEBAN', r.tb, r.tp ? r.tb / r.tp : 0]); rows.push(['', 'LABA (RUGI) BERSIH', r.lb, r.tp ? r.lb / r.tp : 0]);
  exportXLSX('Laba_Rugi_Toko_Sumber_Rejeki.xlsx', [{ name: 'Laba Rugi', rows, widths: [10, 48, 18, 14] }]);
};
ACT.lrPrint = () => printReport('Laporan Laba Rugi', $('#rptbox'));

/* ---------- neraca ---------- */
function nrHTML(p, n) {
  const row = x => `<tr class="${x.a0 || x.mv || x.a1 ? '' : 'zero'}"><td class="m">${x.kode}</td><td>${esc(x.nama)}</td><td class="r">${rp(x.a0)}</td><td class="r">${rp(x.mv)}</td><td class="r"><b style="font-weight:500">${rp(x.a1)}</b></td></tr>`;
  const tot = (l, x, cls = 'tot') => `<tr class="${cls}"><td></td><td>${l}</td><td class="r">${rp(x.a0)}</td><td class="r">${rp(x.mv)}</td><td class="r">${rp(x.a1)}</td></tr>`;
  return `<div class="rpt-h"><div class="a">Toko Sumber Rejeki</div><div class="b">Laporan Posisi Keuangan (Neraca) ${tip(TIPS.neraca)}</div><div class="c">Untuk periode ${esc(p.label)}</div><div style="margin-top:8px"><span class="status ${n.selisih === 0 ? 'ok' : 'bad'}">${n.selisih === 0 ? 'BALANCE / SEIMBANG' : 'TIDAK SEIMBANG: selisih ' + rp(n.selisih)}</span></div></div>
  <div class="tw"><table><thead><tr><th>Kode</th><th>Nama Akun</th><th class="r">Saldo Awal</th><th class="r">Periode Berjalan</th><th class="r">Saldo Akhir</th></tr></thead><tbody>
  <tr class="grp"><td colspan="5">ASET</td></tr><tr class="sum"><td colspan="5">Aset Lancar</td></tr>${n.lancar.map(row).join('')}${tot('TOTAL ASET LANCAR', n.tl)}
  <tr class="sum"><td colspan="5">Aset Tetap</td></tr>${n.tetap.map(row).join('')}${tot('TOTAL ASET TETAP', n.tt)}${tot('TOTAL ASET', n.ta, 'grand')}
  <tr class="grp"><td colspan="5">KEWAJIBAN / UTANG ${tip(TIPS.utang)}</td></tr>${n.kew.map(row).join('')}${tot('TOTAL KEWAJIBAN', n.tk)}
  <tr class="grp"><td colspan="5">MODAL / EKUITAS ${tip(TIPS.ekuitas)}</td></tr>${n.modal.map(row).join('')}${row(n.laba)}${tot('TOTAL MODAL', n.tm)}
  ${tot('TOTAL KEWAJIBAN DAN MODAL', n.tkm, 'grand')}</tbody></table></div>`;
}
VIEWS.neraca = () => { const p = periodRange(), n = neraca(p.from, p.to); return `<div class="ph"><div><h1>Posisi Keuangan (Neraca)</h1><p>Rincian harta (aset), utang, dan modal pemilik beserta laba berjalan, sesuai pola SAK EMKM. Total aset harus sama dengan total kewajiban + modal.</p></div><div class="acts"><button class="btn sec" data-act="nrXls">${ic('dl', 16)} Export Excel</button><button class="btn" data-act="nrPrint">${ic('print', 16)} Cetak / PDF</button></div></div><div class="card rpt" id="rptbox" style="max-width:980px">${nrHTML(p, n)}</div>`; };
ACT.nrXls = () => {
  const p = periodRange(), n = neraca(p.from, p.to), rows = [['TOKO SUMBER REJEKI'], ['LAPORAN POSISI KEUANGAN (NERACA)'], ['Untuk periode ' + p.label], ['Status: ' + (n.selisih === 0 ? 'BALANCE / SEIMBANG' : 'Selisih ' + n.selisih)], [], ['KODE', 'NAMA AKUN', 'SALDO AWAL', 'PERIODE BERJALAN', 'SALDO AKHIR']];
  const add = l => l.forEach(x => rows.push([x.kode, x.nama, x.a0, x.mv, x.a1])), tot = (l, x) => rows.push(['', l, x.a0, x.mv, x.a1]);
  rows.push(['ASET']); rows.push(['Aset Lancar']); add(n.lancar); tot('TOTAL ASET LANCAR', n.tl); rows.push(['Aset Tetap']); add(n.tetap); tot('TOTAL ASET TETAP', n.tt); tot('TOTAL ASET', n.ta);
  rows.push(['KEWAJIBAN']); add(n.kew); tot('TOTAL KEWAJIBAN', n.tk); rows.push(['MODAL']); add(n.modal); add([n.laba]); tot('TOTAL MODAL', n.tm); tot('TOTAL KEWAJIBAN DAN MODAL', n.tkm);
  exportXLSX('Posisi_Keuangan_Toko_Sumber_Rejeki.xlsx', [{ name: 'Posisi Keuangan', rows, widths: [10, 60, 18, 18, 18] }]);
};
ACT.nrPrint = () => printReport('Laporan Posisi Keuangan', $('#rptbox'));

/* ---------- pengaturan & backup ---------- */
VIEWS.pengaturan = () => {
  const size = JSON.stringify(DB).length, u = Cloud.user(), st = Cloud.status();
  return `<div class="ph"><div><h1>Pengaturan &amp; Backup</h1><p>Data tersimpan di database online dan dipakai bersama oleh semua perangkat yang login. Unduh cadangan secara berkala sebagai pengaman tambahan.</p></div></div>
  <div class="banner" id="syncwarn" ${st === 'err' ? '' : 'hidden'}><div><b>Sebagian perubahan belum tersimpan di server.</b><small>Periksa koneksi internet. Aplikasi mengirim ulang otomatis; jangan tutup halaman dulu.</small></div></div>
  <div class="grid2 eq"><div class="card"><h2>Cadangan Data</h2><p class="sub">${nf(DB.jurnal.length)} baris jurnal · ${DB.items.length} barang · ${DB.coa.length} akun · ±${(size / 1024).toFixed(0)} KB</p>
    <div style="display:flex;flex-direction:column;gap:10px"><button class="btn" data-act="bkJson">${ic('dl', 16)} Unduh Cadangan (.json)</button><button class="btn sec" data-act="bkXls">${ic('dl', 16)} Ekspor Semua Data ke Excel (.xlsx)</button><button class="btn sec" data-act="bkCopy">${ic('copy', 16)} Salin Cadangan ke Clipboard</button>
    <label class="btn sec" style="cursor:pointer">${ic('ul', 16)} Pulihkan dari File (.json / .xlsx)<input type="file" id="bkfile" accept=".json,.xlsx,application/json" hidden data-ch="bkRestore"></label></div>
    <p class="hint" style="margin:12px 0 0">Memulihkan data akan menggantikan seluruh data di database untuk SEMUA perangkat.</p></div>
   <div class="card"><h2>Akun &amp; Identitas</h2><p class="sub">Atur nama pemilik dan kata sandi login Anda sendiri.</p>
    <div class="f" style="margin-bottom:10px"><label for="spn">Nama pemilik (tampil di sapaan)</label><input class="in" id="spn" value="${esc(DB.meta.pemilik)}" placeholder="Contoh: Bu Rahma"></div>
    <div class="f" style="margin-bottom:10px"><label for="spu">Email login</label><input class="in" id="spu" value="${esc(u && u.email || '')}" readonly aria-readonly="true"></div>
    <div class="f" style="margin-bottom:10px"><label for="spp">Kata sandi baru (kosongkan bila tidak diganti)</label><input class="in" id="spp" type="password" autocomplete="new-password" placeholder="Minimal 6 karakter"></div>
    <div class="f" style="margin-bottom:12px"><label for="spm">Batas stok minimum untuk barang baru</label><input class="in" id="spm" inputmode="numeric" value="${DB.meta.minBaru}"></div>
    <button class="btn" data-act="saveSet">Simpan Pengaturan</button>
    <p class="hint" style="margin:10px 0 0">Menambah atau menghapus pengguna dilakukan di Supabase (Authentication → Users).</p></div></div>
  <div class="card" style="margin-top:16px"><h2>Zona Hati-hati</h2><p class="sub">Tindakan di bawah ini mengubah banyak data sekaligus untuk semua perangkat. Buat cadangan lebih dulu.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn danger" data-act="clrTrx">Kosongkan semua transaksi</button></div></div>`;
};
ACT.saveSet = async () => {
  const p = $('#spp').value, m = parseInt($('#spm').value, 10);
  if (p && p.length < 6) return toast('Kata sandi minimal 6 karakter', true);
  if (p) { try { await Cloud.updatePassword(p); } catch (e) { return toast(Cloud.explain(e), true); } }
  DB.meta.pemilik = $('#spn').value.trim(); DB.meta.minBaru = isFinite(m) && m >= 0 ? m : 5;
  saveDB(); toast(p ? 'Pengaturan dan kata sandi disimpan' : 'Pengaturan disimpan'); startApp(); location.hash = 'pengaturan';
};

const backupObj = () => ({ app: 'sumber-rejeki', exportedAt: new Date().toISOString(), data: DB });
ACT.bkJson = () => saveFile('Cadangan_Toko_Sumber_Rejeki_' + todayISO() + '.json', JSON.stringify(backupObj()), 'application/json');
ACT.bkCopy = () => copyText(JSON.stringify(backupObj()));
ACT.bkXls = () => {
  const im = itemMap(), cm = coaMap();
  exportXLSX('Data_Toko_Sumber_Rejeki_' + todayISO() + '.xlsx', [
    { name: 'COA', rows: [['KODE', 'NAMA AKUN', 'JENIS AKUN', 'SALDO AWAL DEBET', 'SALDO AWAL KREDIT'], ...DB.coa.map(a => [a.kode, a.nama, a.jenis, a.sd || 0, a.sk || 0])], widths: [10, 55, 24, 18, 18] },
    { name: 'Barang', rows: [['KODE', 'NAMA BARANG', 'KATEGORI', 'SATUAN', 'BATAS STOK MIN', 'HARGA KULAKAN', 'HARGA JUAL', 'STOK AWAL (Tgl ' + DB.meta.stokAwalTgl + ')', 'STOK SAAT INI', 'NILAI PERSEDIAAN'], ...itemState().map(i => [i.kode, i.nama, i.kat, i.satuan, i.min, i.hb, i.hj, i.stok, i.stokNow, Math.round(i.nilai)])], widths: [10, 36, 20, 10, 12, 14, 14, 14, 14, 16] },
    { name: 'Jurnal', rows: [['ID', 'TANGGAL', 'NO. BUKTI', 'KETERANGAN', 'KODE DEBET', 'AKUN DEBET', 'KODE KREDIT', 'AKUN KREDIT', 'JUMLAH', 'KODE BARANG', 'QTY MASUK', 'QTY KELUAR'], ...DB.jurnal.map(j => [j.id, j.tgl, j.bukti, j.ket, j.d, cm[j.d] ? cm[j.d].nama : '', j.k, cm[j.k] ? cm[j.k].nama : '', j.jml, j.item || '', j.qin || 0, j.qout || 0])], widths: [8, 12, 12, 50, 10, 40, 10, 40, 14, 10, 10, 10] },
    { name: 'Pengaturan', rows: [['kunci', 'nilai'], ['stokAwalTgl', DB.meta.stokAwalTgl], ['pemilik', DB.meta.pemilik], ['user', DB.meta.user], ['minBaru', DB.meta.minBaru]] }
  ]);
};
async function restoreFrom(file) {
  const name = file.name.toLowerCase();
  if (name.endsWith('.json')) { const o = JSON.parse(await file.text()); const d = o.data || o; if (!d.coa || !d.jurnal || !d.items) throw new Error('format'); return d; }
  const X = await loadXLSX(), wb = X.read(await file.arrayBuffer(), { type: 'array' }), g = n => { const ws = wb.Sheets[n]; if (!ws) throw new Error('format'); return X.utils.sheet_to_json(ws, { header: 1, defval: '' }).slice(1); };
  const coa = g('COA').filter(r => r[0] !== '').map(r => ({ kode: +r[0], nama: String(r[1]), jenis: String(r[2]), sd: +r[3] || 0, sk: +r[4] || 0 }));
  const kodeSet = new Set(coa.map(a => a.kode));
  const meta = Object.fromEntries(g('Pengaturan').map(r => [r[0], r[1]]));
  const items = g('Barang').filter(r => r[0] !== '').map(r => ({ kode: +r[0], nama: String(r[1]), kat: String(r[2]), satuan: String(r[3]), min: +r[4] || 0, hb: +r[5] || 0, hj: +r[6] || 0, stok: +r[7] || 0 }));
  const jurnal = g('Jurnal').filter(r => r[0] !== '').map(r => ({ id: +r[0], tgl: String(r[1]), bukti: String(r[2]), ket: String(r[3]), d: +r[4], k: +r[6], jml: +r[8] || 0, item: r[9] === '' ? null : +r[9], qin: +r[10] || 0, qout: +r[11] || 0 }));
  if (!coa.length || jurnal.some(j => !kodeSet.has(j.d) || !kodeSet.has(j.k))) throw new Error('format');
  const seq = { JL: 0, KL: 0, BY: 0 }; jurnal.forEach(j => { const p = j.bukti.slice(0, 2), n = parseInt(j.bukti.slice(3), 10); if (seq[p] !== undefined && n > seq[p]) seq[p] = n; });
  return { v: 1, meta: { pemilik: meta.pemilik || '', user: meta.user || 'pemilik', pwHash: null, stokAwalTgl: meta.stokAwalTgl || '2026-11-25', minBaru: +meta.minBaru || 5, id: Math.max(0, ...jurnal.map(j => j.id)) }, coa, items, jurnal, seq };
}
CH.bkRestore = async el => {
  const f = el.files[0]; if (!f) return; el.value = '';
  let d; try { d = await restoreFrom(f); } catch (e) { return toast('File tidak dikenali. Gunakan file cadangan dari aplikasi ini.', true); }
  if (!await confirmBox({ title: 'Pulihkan data?', msg: `File <b>${esc(f.name)}</b> berisi ${d.jurnal.length} baris jurnal dan ${d.items.length} barang. Seluruh data yang ada sekarang akan <b>diganti</b>.`, ok: 'Ya, Pulihkan', danger: true })) return;
  DB = prep(normDB(d)); saveDB(); toast('Data berhasil dipulihkan'); startApp();
};
ACT.clrTrx = async () => { if (!await confirmBox({ title: 'Kosongkan semua transaksi?', msg: 'Seluruh riwayat jurnal akan dihapus. Daftar akun (beserta saldo awal) dan daftar barang tetap ada. Stok kembali ke stok awal. Tidak bisa dibatalkan.', ok: 'Ya, Kosongkan', danger: true })) return; DB.jurnal = []; DB.seq = { JL: 0, KL: 0, BY: 0 }; saveDB(); toast('Semua transaksi dikosongkan'); render(true); };

/* ---------- boot ---------- */
(async function boot() {
  loadUI();
  Cloud.bind({
    getDB: () => DB,
    setDB: d => { DB = prep(normDB(d)); },
    onRemote: remoteChanged,
    onSignedOut: () => { DB = null; showLogin('Sesi berakhir. Silakan masuk lagi.'); }
  });
  if (!Cloud.configured()) return showConfigHelp();
  showLoading('Menyambungkan…');
  try { await Cloud.init(); }
  catch (e) {
    return showFatal('Pustaka Supabase gagal dimuat', 'Periksa koneksi internet atau matikan pemblokir iklan/skrip untuk situs ini, lalu muat ulang.', [{ t: 'Muat ulang', act: 'reloadPage' }]);
  }
  let u = null; try { u = await Cloud.restore(); } catch (e) { }
  if (u) enterApp(); else showLogin();
})();
