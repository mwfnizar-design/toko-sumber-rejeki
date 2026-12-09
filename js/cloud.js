/* =====================================================================
   cloud.js — lapisan database online (Supabase) untuk Toko Sumber Rejeki
   - Login: Supabase Auth (email + password)
   - Data : satu tabel "records" (collection, id, data jsonb)
   - Sinkron: hanya baris yang berubah dikirim; perubahan perangkat lain
              diterima lewat Realtime + muat ulang berkala.
   ===================================================================== */
(function () {
  'use strict';
  var CFG = window.APP_CONFIG || {};
  var PAGE = 1000, CHUNK = 300, DEL_CHUNK = 80;
  var sb = null, userObj = null, B = { getDB: function () { return null; }, onRemote: function () { }, onSignedOut: function () { } };
  var synced = new Map();          // kunci -> json kanonik yang terakhir dikonfirmasi server
  var flushing = null, again = false, retryT = null, status = 'ok', live = false, chan = null, remoteT = null, reloading = false;

  /* ---------- util ---------- */
  function canon(v) {                          // JSON dengan urutan kunci tetap (jsonb mengacak urutan kunci)
    if (v === null || v === undefined) return 'null';
    if (typeof v !== 'object') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map(canon).join(',') + ']';
    return '{' + Object.keys(v).filter(function (k) { return v[k] !== undefined; }).sort().map(function (k) { return JSON.stringify(k) + ':' + canon(v[k]); }).join(',') + '}';
  }
  var key = function (c, id) { return c + '|' + id; };
  function metaOf(DB) { return { pemilik: DB.meta.pemilik || '', stokAwalTgl: DB.meta.stokAwalTgl, minBaru: DB.meta.minBaru }; }
  function snapshot(DB) {
    var m = new Map();
    function add(c, id, data) { m.set(key(c, id), { c: c, id: String(id), data: data, json: canon(data) }); }
    add('meta', 'main', metaOf(DB));
    DB.coa.forEach(function (a) { add('coa', a.kode, a); });
    DB.items.forEach(function (a) { add('items', a.kode, a); });
    DB.jurnal.forEach(function (a) { add('jurnal', a.id, a); });
    return m;
  }
  function buildDB(rows) {
    var m = rows.find(function (r) { return r.collection === 'meta'; });
    if (!m) return null;
    var by = function (c) { return rows.filter(function (r) { return r.collection === c; }).map(function (r) { return r.data; }); };
    var md = m.data || {};
    return {
      v: 1,
      meta: { pemilik: md.pemilik || '', user: '', pwHash: null, stokAwalTgl: md.stokAwalTgl || '2026-01-01', minBaru: (md.minBaru === undefined || md.minBaru === null) ? 5 : md.minBaru, id: 0 },
      coa: by('coa').sort(function (a, b) { return a.kode - b.kode; }),
      items: by('items').sort(function (a, b) { return a.kode - b.kode; }),
      jurnal: by('jurnal').sort(function (a, b) { return a.id - b.id; }),
      seq: { JL: 0, KL: 0, BY: 0 }
    };
  }
  function diff(DB) {
    var cur = snapshot(DB), up = [], del = [];
    cur.forEach(function (r, k) { if (synced.get(k) !== r.json) up.push(r); });
    synced.forEach(function (_, k) { if (!cur.has(k)) del.push(k); });
    return { cur: cur, up: up, del: del };
  }
  function explain(err) {
    var m = String((err && (err.message || err.error_description)) || err || '');
    if (/invalid login|invalid_credentials/i.test(m)) return 'Email atau password belum cocok. Silakan periksa lagi, ya.';
    if (/not confirmed/i.test(m)) return 'Akun belum aktif. Minta pemilik toko mengaktifkan akun Anda (Auto Confirm User) di Supabase.';
    if (/failed to fetch|network|load failed|timeout/i.test(m)) return 'Tidak dapat terhubung ke internet atau ke server. Periksa koneksi lalu coba lagi.';
    if (/rate limit|too many/i.test(m)) return 'Terlalu banyak percobaan. Tunggu beberapa menit lalu coba lagi.';
    if (/same password|different from the old/i.test(m)) return 'Kata sandi baru harus berbeda dari yang lama.';
    if (/weak|at least|should be/i.test(m)) return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
    return m || 'Terjadi kesalahan tak dikenal.';
  }

  /* ---------- penyimpanan sesi: "Ingat saya" ---------- */
  var storage = {
    getItem: function (k) { try { var a = localStorage.getItem(k); return a !== null ? a : sessionStorage.getItem(k); } catch (e) { return null; } },
    setItem: function (k, v) {
      try {
        var remember = localStorage.getItem('sr_remember') !== '0';
        (remember ? localStorage : sessionStorage).setItem(k, v);
        (remember ? sessionStorage : localStorage).removeItem(k);
      } catch (e) { }
    },
    removeItem: function (k) { try { localStorage.removeItem(k); sessionStorage.removeItem(k); } catch (e) { } }
  };

  /* ---------- status sinkron ---------- */
  function setStatus(s) { status = s; paint(); }
  function paint() {
    var w = document.getElementById('syncwarn'); if (w) w.hidden = status !== 'err';
    var el = document.getElementById('sync'); if (!el) return;
    var t = { ok: ['ok', '● Tersinkron'], saving: ['saving', '↻ Menyimpan…'], err: ['err', '⚠ Belum tersimpan — mencoba lagi'] }[status] || ['ok', ''];
    el.className = 'sync ' + t[0]; el.textContent = t[1];
    el.title = status === 'ok' ? 'Semua perubahan sudah tersimpan di database online.' : status === 'saving' ? 'Sedang mengirim perubahan ke database online.' : 'Koneksi bermasalah. Jangan tutup halaman; aplikasi akan mengirim ulang otomatis.';
  }

  /* ---------- kirim perubahan ---------- */
  function flush() {
    if (flushing) { again = true; return flushing; }
    flushing = (async function () {
      do {
        again = false;
        var DB = B.getDB(); if (!DB) break;
        var d = diff(DB);
        if (!d.up.length && !d.del.length) break;
        setStatus('saving');
        try {
          for (var i = 0; i < d.up.length; i += CHUNK) {
            var part = d.up.slice(i, i + CHUNK);
            var r = await sb.from('records').upsert(part.map(function (x) { return { collection: x.c, id: x.id, data: x.data }; }), { onConflict: 'collection,id' });
            if (r.error) throw r.error;
            part.forEach(function (x) { synced.set(key(x.c, x.id), x.json); });
          }
          var byC = {};
          d.del.forEach(function (k) { var p = k.split('|'); (byC[p[0]] = byC[p[0]] || []).push(p.slice(1).join('|')); });
          for (var c in byC) {
            var ids = byC[c], remain = 0;
            d.cur.forEach(function (x) { if (x.c === c) remain++; });
            if (remain === 0 && c !== 'meta') {           // seluruh koleksi dikosongkan: satu permintaan saja
              var r0 = await sb.from('records').delete().eq('collection', c); if (r0.error) throw r0.error;
              Array.from(synced.keys()).forEach(function (k) { if (k.indexOf(c + '|') === 0) synced.delete(k); });
            } else {
              for (var j = 0; j < ids.length; j += DEL_CHUNK) {
                var ch = ids.slice(j, j + DEL_CHUNK);
                var r2 = await sb.from('records').delete().eq('collection', c).in('id', ch); if (r2.error) throw r2.error;
                ch.forEach(function (id) { synced.delete(key(c, id)); });
              }
            }
          }
        } catch (e) {
          console.warn('Sinkron gagal:', e);
          setStatus('err'); clearTimeout(retryT); retryT = setTimeout(function () { flush(); }, 8000);
          return;
        }
      } while (again);
      setStatus('ok');
    })().then(function () { flushing = null; }, function () { flushing = null; });
    return flushing;
  }
  function pending() { var DB = B.getDB(); if (!DB) return false; var d = diff(DB); return d.up.length > 0 || d.del.length > 0; }

  /* ---------- baca semua data ---------- */
  async function fetchAll() {
    var rows = [], from = 0;
    for (;;) {
      var r = await sb.from('records').select('collection,id,data').order('collection', { ascending: true }).order('id', { ascending: true }).range(from, from + PAGE - 1);
      if (r.error) throw r.error;
      rows = rows.concat(r.data || []);
      if (!r.data || r.data.length < PAGE) break;
      from += PAGE;
    }
    return rows;
  }
  function rowsToMap(rows) { var m = new Map(); rows.forEach(function (r) { m.set(key(r.collection, r.id), canon(r.data)); }); return m; }

  /* ---------- terima perubahan dari perangkat lain ---------- */
  function schedRemote() { clearTimeout(remoteT); remoteT = setTimeout(function () { B.onRemote(); }, 350); }
  function applyRemote(p) {
    var DB = B.getDB(); if (!DB) return;
    var ev = p.eventType, row = ev === 'DELETE' ? p.old : p.new; if (!row) return;
    var c = row.collection, id = String(row.id); if (!c || row.id === undefined) return;
    var k = key(c, id);
    var arr = c === 'coa' ? DB.coa : c === 'items' ? DB.items : c === 'jurnal' ? DB.jurnal : null, f = c === 'jurnal' ? 'id' : 'kode';
    if (ev === 'DELETE') {
      if (c === 'meta' || !arr) return;
      synced.delete(k);
      var di = arr.findIndex(function (x) { return String(x[f]) === id; });
      if (di >= 0) { arr.splice(di, 1); schedRemote(); }
      return;
    }
    var data = row.data; if (!data) return;
    var json = canon(data);
    if (c === 'meta') {
      synced.set(k, json);
      if (canon(metaOf(DB)) !== json) { DB.meta.pemilik = data.pemilik || ''; DB.meta.stokAwalTgl = data.stokAwalTgl || DB.meta.stokAwalTgl; DB.meta.minBaru = (data.minBaru === undefined || data.minBaru === null) ? 5 : data.minBaru; schedRemote(); }
      return;
    }
    if (!arr) return;
    var i = arr.findIndex(function (x) { return String(x[f]) === id; });
    if (i >= 0) {
      if (canon(arr[i]) === json) { synced.set(k, json); return; }     // gema dari perubahan kita sendiri
      arr[i] = data;
    } else {
      arr.push(data); arr.sort(function (a, b) { return a[f] - b[f]; });
    }
    synced.set(k, json); schedRemote();
  }
  async function reload() {
    if (reloading || !sb || !userObj || flushing) return;
    var DB = B.getDB(); if (!DB || pending()) return;
    reloading = true;
    try {
      var rows = await fetchAll();
      var theirs = rowsToMap(rows), same = theirs.size === synced.size;
      if (same) theirs.forEach(function (v, k) { if (synced.get(k) !== v) same = false; });
      if (!same && !pending() && !flushing) {
        var nd = buildDB(rows);
        if (nd) { synced = rowsToMapKeep(rows); B.setDB(nd); B.onRemote(); }
      }
    } catch (e) { console.warn('Muat ulang gagal:', e); }
    reloading = false;
  }
  function rowsToMapKeep(rows) { return rowsToMap(rows); }

  function ensureLive() {
    if (live || !sb) return; live = true;
    try {
      chan = sb.channel('records-sync').on('postgres_changes', { event: '*', schema: 'public', table: 'records' }, applyRemote).subscribe();
    } catch (e) { console.warn('Realtime tidak aktif:', e); }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { reload(); if (status === 'err') flush(); } });
    window.addEventListener('online', function () { flush(); reload(); });
    setInterval(reload, 5 * 60 * 1000);
    window.addEventListener('beforeunload', function (e) { if (status !== 'ok' || flushing || pending()) { e.preventDefault(); e.returnValue = ''; } });
  }

  /* ---------- API publik ---------- */
  window.Cloud = {
    explain: explain,
    configured: function () {
      var u = String(CFG.SUPABASE_URL || ''), k = String(CFG.SUPABASE_KEY || '');
      return /^https:\/\/[a-z0-9-]+\.supabase\.(co|in)\/?$/i.test(u) && k.length > 20 && !/GANTI|PASTE|ISI_/i.test(u + k);
    },
    bind: function (b) { B = Object.assign(B, b); },
    init: async function () {
      if (!window.supabase || !window.supabase.createClient) throw new Error('Pustaka Supabase gagal dimuat.');
      sb = window.supabase.createClient(CFG.SUPABASE_URL.replace(/\/$/, ''), CFG.SUPABASE_KEY, {
        auth: { storage: storage, storageKey: 'sr_auth_v2', persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
      });
      sb.auth.onAuthStateChange(function (ev, session) {
        if (ev === 'SIGNED_OUT' && userObj) { userObj = null; B.onSignedOut(); }
        else if (session) userObj = session.user;
      });
    },
    restore: async function () { var r = await sb.auth.getSession(); userObj = r.data && r.data.session ? r.data.session.user : null; return userObj; },
    signIn: async function (email, pw, remember) {
      try { localStorage.setItem('sr_remember', remember ? '1' : '0'); } catch (e) { }
      var r = await sb.auth.signInWithPassword({ email: email, password: pw });
      if (r.error) throw r.error;
      userObj = r.data.user; return userObj;
    },
    signOut: async function () {
      try { if (pending()) await flush(); } catch (e) { }
      try { if (chan) { await sb.removeChannel(chan); chan = null; } } catch (e) { }
      live = false; synced = new Map(); userObj = null;
      try { await sb.auth.signOut(); } catch (e) { }
    },
    updatePassword: async function (pw) { var r = await sb.auth.updateUser({ password: pw }); if (r.error) throw r.error; },
    user: function () { return userObj; },
    load: async function () { var rows = await fetchAll(); var db = buildDB(rows); synced = db ? rowsToMap(rows) : new Map(); return db; },
    markDirty: function () { flush(); },
    flushNow: flush,
    ensureLive: ensureLive,
    paint: paint,
    status: function () { return status; },
    pending: pending
  };
})();
