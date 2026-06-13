// Konstanta berita — modul biasa (bukan "use client") agar aman diimpor
// baik dari Server Component maupun Client Component.

export const KATEGORI_BERITA = [
  "Umum",
  "Pembangunan",
  "Kesehatan",
  "Pendidikan",
  "Ekonomi & UMKM",
  "Sosial & Budaya",
  "Kegiatan Desa",
  "Perikanan & Kelautan",
] as const;
