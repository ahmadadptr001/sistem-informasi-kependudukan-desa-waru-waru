<div align="center">

# 🏝️ SIPENDUK — Sistem Informasi Kependudukan Desa Waru-Waru

**Website resmi & sistem pelayanan administrasi kependudukan digital**
Desa Waru-Waru · Kecamatan Bungku Selatan · Kabupaten Morowali · Sulawesi Tengah

<br/>

![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Postgres-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)

<br/>

<img src="public/preview.png" alt="Pratinjau SIPENDUK Desa Waru-Waru" width="100%" />

</div>

---

## 📖 Tentang

**SIPENDUK** adalah platform layanan desa bergaya OpenSID modern: sebuah **website informasi publik** sekaligus **dashboard administrasi** berbasis peran (RBAC). Warga dapat mengakses berita, statistik, pengumuman, dan layanan mandiri (surat online, antrian, lapor perubahan data); sementara perangkat desa mengelola seluruh data kependudukan dari satu dasbor.

Dibangun di atas **Next.js 16 (App Router)** dan **Supabase** dengan keamanan berbasis **Row Level Security**.

> Desa Waru-Waru adalah desa pesisir/kepulauan Bajo di perairan Laut Banda — nuansa visual dan data administratif pada aplikasi ini disesuaikan dengan kondisi tersebut.

---

## ✨ Fitur Utama

### 🌐 Situs Publik
- **Beranda** — hero foto desa, statistik ringkas, layanan, alur pelayanan, sambutan & perangkat desa, berita terkini, galeri, peta & kontak.
- **Profil Desa** — sejarah, visi-misi, pemerintahan, wilayah, dan letak geografis.
- **Berita** — daftar berita berkategori dengan berita utama, filter, gambar sampul, penghitung dilihat, dan halaman detail ber-SEO.
- **Statistik** — grafik batang beranimasi (NumberFlow) untuk sebaran agama, pendidikan, dan dusun.
- **Pengumuman** — informasi resmi desa.
- **Antrian Online** — ambil nomor antrian pelayanan secara realtime.
- **Verifikasi Dokumen** — pengecekan data via token/QR.

### 🛡️ Dashboard (berbasis peran)
| Modul | Keterangan |
|---|---|
| **Data Penduduk** | CRUD penduduk + sinkron nama ke akun |
| **Kartu Keluarga** | CRUD KK beserta anggota |
| **Wilayah** | CRUD Dusun / RW / RT |
| **Jenis & Permohonan Surat** | Kelola jenis surat, proses permohonan, **buat di loket**, **cetak surat ber-kop** |
| **Laporan Perubahan** | Verifikasi kelahiran/kematian/pindah/perubahan data + **input loket** |
| **Antrian Pelayanan** | Atur status antrian (optimistic UI) + hapus |
| **Bantuan Sosial** | CRUD penerima PKH/BPNT/BLT |
| **Berita & Kategori** | CRUD berita (slug otomatis) + CRUD kategori berita |
| **Pengumuman** | CRUD pengumuman |
| **Statistik & Peta** | Ringkasan data & peta wilayah |
| **Cetak Laporan** | Rekap kependudukan, daftar penduduk, rekap surat & bansos (siap cetak / PDF) |
| **Log Aktivitas** | Jejak aktivitas pengguna |

### 👤 Layanan Warga
Profil & data akun, kartu keluarga digital, pengajuan surat online, lapor perubahan data, dan notifikasi status layanan.

---

## 🧩 Teknologi

| Kategori | Tools |
|---|---|
| **Framework** | Next.js 16 (App Router, Turbopack, `proxy.ts`), React 19 |
| **Bahasa** | TypeScript 5 |
| **Styling** | Tailwind CSS v4, shadcn/ui (Radix UI), `tw-animate-css` |
| **Animasi** | Framer Motion, `@number-flow/react` |
| **Ikon** | lucide-react |
| **Backend** | Supabase (Auth, PostgreSQL, RLS, RPC, Storage) via `@supabase/ssr` |
| **Form & Validasi** | React Hook Form + Zod |
| **Tipografi** | Public Sans (teks) + Plus Jakarta Sans (judul) |

---

## 🗂️ Struktur Proyek

```
app/
├─ (public)/            # Situs publik: beranda, profil, berita, statistik, pengumuman, antrian
├─ admin/               # Dashboard admin/operator/kadus
├─ warga/               # Dashboard warga
├─ auth/                # Login & registrasi
└─ api/                 # Route handler (register, verifikasi NIK, cetak surat/laporan, dll.)
components/
├─ ui/                  # Komponen shadcn/ui
├─ layout/              # SiteHeader, SiteFooter, DashboardShell, PageBanner
├─ berita/ · penduduk/ · kk/ · home/
lib/
├─ supabase/            # Client, server, admin (service role), types
├─ data/                # Query agregat (public-stats)
├─ desa.ts              # Sumber data tunggal identitas desa
├─ images.ts · berita.ts · slug.ts
proxy.ts                # Middleware Next 16 (proteksi rute + refresh sesi)
lib/schema.sql          # Skema database lengkap (sumber kebenaran)
```

---

## 🚀 Menjalankan Secara Lokal

### 1. Prasyarat
- Node.js 18.18+ (disarankan 20+)
- Akun & proyek **Supabase**

### 2. Instalasi
```bash
git clone <repo-url>
cd sistem-informasi-kependudukan-desa-waru-waru
npm install
```

### 3. Konfigurasi environment
Buat berkas `.env` di root proyek:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key>   # khusus server, jangan diekspos ke klien
```

### 4. Siapkan database
Buka **Supabase → SQL Editor**, lalu jalankan isi berkas:
```
lib/schema.sql
```
Ini membuat seluruh tabel (penduduk, KK, wilayah, surat, laporan, antrian, bansos, **berita**, **kategori_berita**, dll.), **Row Level Security**, trigger, dan fungsi RPC.

### 5. Jalankan
```bash
npm run dev      # mode pengembangan → http://localhost:3000
npm run build    # build produksi
npm run start    # jalankan hasil build
npm run lint     # pemeriksaan lint
```

---

## 🔐 Peran & Hak Akses

| Peran | Akses |
|---|---|
| **admin** | Seluruh modul dashboard |
| **operator** | Kependudukan & pelayanan (tanpa wilayah/log) |
| **kadus** | Data penduduk dusunnya & permohonan surat |
| **warga** | Layanan mandiri (surat, laporan, keluarga, profil, notifikasi) |

Proteksi rute ditangani `proxy.ts` (redirect sesuai peran) dan diperkuat **RLS** di tingkat database.

---

## 🖼️ Kredit Foto
Foto bertema pesisir/kepulauan Sulawesi Tengah bersumber dari **Wikimedia Commons** (CC0 / Public Domain / CC BY / CC BY-SA). Rincian atribusi: lihat [`public/desa/CREDITS.md`](public/desa/CREDITS.md). Lambang daerah merupakan **Lambang Kabupaten Morowali**.

## 🛠️ Utilitas
- `scripts/screenshot-dashboard.mjs` — memotret dashboard via `puppeteer-core` + Chrome sistem.

---

<div align="center">

Dibuat untuk pelayanan publik Desa Waru-Waru yang cepat, transparan, dan akurat.
<br/>
<sub>Tepe Asa Maroso — bersatu kita kuat.</sub>

</div>
