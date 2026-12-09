-- =====================================================================
--  Toko Sumber Rejeki — skema database Supabase
--  Cara pakai: Supabase Dashboard > SQL Editor > New query >
--  tempel SELURUH isi file ini > klik Run. Aman dijalankan ulang.
-- =====================================================================

-- 1) Tabel tunggal penyimpan data aplikasi ----------------------------
create table if not exists public.records (
  collection text        not null check (collection in ('meta', 'coa', 'items', 'jurnal')),
  id         text        not null,
  data       jsonb       not null,
  updated_at timestamptz not null default now(),
  updated_by uuid        default auth.uid(),
  primary key (collection, id)
);

comment on table public.records is
  'Data aplikasi Toko Sumber Rejeki: meta (pengaturan), coa (akun), items (barang), jurnal (transaksi).';

-- 2) Catat waktu & pengguna yang mengubah baris ----------------------
create or replace function public.records_touch()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end;
$$;

drop trigger if exists records_touch on public.records;
create trigger records_touch
  before insert or update on public.records
  for each row execute function public.records_touch();

-- 3) Keamanan: hanya pengguna yang sudah login yang boleh akses -------
--    (Pendaftaran umum dimatikan di Dashboard, jadi "pengguna login"
--     = akun yang Anda buat sendiri.)
alter table public.records enable row level security;

drop policy if exists "staf boleh baca"   on public.records;
drop policy if exists "staf boleh tambah" on public.records;
drop policy if exists "staf boleh ubah"   on public.records;
drop policy if exists "staf boleh hapus"  on public.records;

create policy "staf boleh baca"   on public.records for select to authenticated using (true);
create policy "staf boleh tambah" on public.records for insert to authenticated with check (true);
create policy "staf boleh ubah"   on public.records for update to authenticated using (true) with check (true);
create policy "staf boleh hapus"  on public.records for delete to authenticated using (true);

-- Pengunjung tanpa login (anon) tidak mendapat izin apa pun.
revoke all on public.records from anon;
grant select, insert, update, delete on public.records to authenticated;

-- 4) Aktifkan sinkron langsung (Realtime) antar perangkat -------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'records'
  ) then
    alter publication supabase_realtime add table public.records;
  end if;
end;
$$;

-- Selesai. Periksa: select count(*) from public.records;  (hasil awal 0)
