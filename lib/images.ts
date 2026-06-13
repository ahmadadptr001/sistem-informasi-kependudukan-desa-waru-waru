// Foto otentik kawasan Sulawesi Tengah (Morowali & sekitarnya) dari Wikimedia
// Commons — bukan stok generik. Desa Waru-Waru adalah desa pesisir/kepulauan
// Bajo di Kecamatan Bungku Selatan, sehingga gambar difokuskan pada kampung
// laut rumah panggung, Teluk Tomori (Morowali), perahu nelayan, dan pesisir
// Sulawesi Tengah.
//
// Kredit & lisensi (lihat juga public/desa/CREDITS.md):
//  - hero-kabalutan  : "Kabalutan Bajau village" — CC0
//  - teluk-tomori    : "Teluk Tomori Morowali Utara" — Public Domain
//  - panggung-togian : "Stilt house bajau Togian" — CC0
//  - perahu-panggung : "Perahu nelayan dan rumah panggung" — Marwan Mohamad, CC BY-SA 4.0
//  - pantai-sulteng  : "Pantai Tanjung Karang Sulawesi Tengah" — Sponresponse, CC BY-SA 4.0
//  - senja-togean    : "Sunset, Harmony Bay, Togean Islands" — Luke Price, CC BY 2.0

const img = (file: string) => `/desa/${file}`;

export const DESA_IMAGES = {
  hero: img("hero-kabalutan.jpg"), // kampung laut Bajo + jembatan titian
  laut: img("teluk-tomori.jpg"), // Teluk Tomori, Morowali
  teluk: img("teluk-tomori.jpg"),
  pantai: img("pantai-sulteng.jpg"), // pesisir Sulawesi Tengah
  pulau: img("panggung-togian.jpg"), // rumah panggung di atas laut jernih
  perahu: img("perahu-panggung.jpg"), // perahu nelayan & rumah panggung
  pesisir: img("hero-kabalutan.jpg"), // kampung pesisir
  senja: img("senja-togean.jpg"), // perahu katir saat senja
  // Banner halaman layanan/antrian — gunakan suasana teluk yang tenang
  pelayanan: img("teluk-tomori.jpg"),
} as const;

// Gambar sampul cadangan untuk berita yang belum punya gambar sendiri —
// memakai foto desa lokal agar tetap relevan & menarik.
const BERITA_FALLBACKS = [
  DESA_IMAGES.laut,
  DESA_IMAGES.perahu,
  DESA_IMAGES.pantai,
  DESA_IMAGES.pulau,
  DESA_IMAGES.pesisir,
  DESA_IMAGES.senja,
] as const;

// Kembalikan gambar berita: pakai gambar_url bila ada, jika tidak pilih
// fallback secara deterministik berdasarkan kunci (slug/id) agar konsisten.
export function beritaCover(
  gambarUrl: string | null | undefined,
  key: string,
): string {
  if (gambarUrl) return gambarUrl;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return BERITA_FALLBACKS[h % BERITA_FALLBACKS.length];
}

// Galeri: enam foto berbeda yang menggambarkan kehidupan pesisir desa
export const GALERI_DESA = [
  {
    src: img("hero-kabalutan.jpg"),
    alt: "Kampung laut rumah panggung khas masyarakat Bajo",
  },
  {
    src: img("perahu-panggung.jpg"),
    alt: "Perahu nelayan bersandar di depan rumah panggung warga",
  },
  {
    src: img("teluk-tomori.jpg"),
    alt: "Perairan Teluk Tomori di kawasan Morowali",
  },
  {
    src: img("panggung-togian.jpg"),
    alt: "Rumah panggung warga di atas perairan jernih",
  },
  {
    src: img("pantai-sulteng.jpg"),
    alt: "Pesisir berpasir dengan perahu di Sulawesi Tengah",
  },
  {
    src: img("senja-togean.jpg"),
    alt: "Perahu katir nelayan saat matahari terbenam",
  },
] as const;
