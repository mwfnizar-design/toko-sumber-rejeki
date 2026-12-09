/* =====================================================================
   config.js — sambungan ke Supabase
   Isi dua nilai di bawah dari: Supabase Dashboard > Project Settings > API
   (atau tombol "Connect" di halaman utama proyek).

   BOLEH dipublikasikan : Project URL dan kunci "anon" / "publishable".
   JANGAN PERNAH ditulis: kunci "service_role" / "secret".
   Keamanan data dijaga oleh aturan RLS di supabase/schema.sql dan login.
   ===================================================================== */
window.APP_CONFIG = {
  SUPABASE_URL: 'https://ztofozhdjxpylmwysbpc.supabase.co',   // contoh: https://abcdefghijklmnop.supabase.co
  SUPABASE_KEY: 'sb_publishable_LS8leFX0Pjhc9yJSbOGaJw_CSKZIniX'
};
