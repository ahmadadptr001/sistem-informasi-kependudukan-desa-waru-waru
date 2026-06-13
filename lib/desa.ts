// ============================================================
// Data resmi Desa Waru-Waru — satu sumber kebenaran.
// Sumber tervalidasi:
//  - Wikipedia "Waru-Waru, Bungku Selatan, Morowali"
//    (Kode Kemendagri 72.06.06.2014; koordinat 3°2′3″S 122°22′22″E)
//  - Wikipedia "Bungku Selatan, Morowali" (kawasan kepulauan Laut Banda,
//    ibukota kecamatan Desa Kaleroang, luas 403,90 km²)
//  - kodepos.id (kode pos 94974)
//  - morowalikab.go.id (semboyan "Tepe Asa Maroso")
// ============================================================

export const DESA = {
  nama: "Waru-Waru",
  kecamatan: "Bungku Selatan",
  kabupaten: "Morowali",
  provinsi: "Sulawesi Tengah",
  kodePos: "94974",
  kodeWilayah: "72.06.06.2014",
  ibuKotaKecamatan: "Kaleroang",
  semboyanKabupaten: "Tepe Asa Maroso",
  // Koordinat desa (lat, lng) — dipakai untuk embed peta
  lat: -3.0342306,
  lng: 122.3726611,
  // Kontak (contoh — silakan sesuaikan dengan data resmi desa)
  telepon: "+62 812 3456 7890",
  email: "pemdes.waruwaru@morowalikab.go.id",
  jamPelayanan: "Senin–Jumat, 08.00–15.00 WITA",
  alamatKantor: "Desa Waru-Waru, Kec. Bungku Selatan, Kab. Morowali 94974",
} as const;

// Frasa siap pakai
export const DESA_FULL = `Desa ${DESA.nama}, Kecamatan ${DESA.kecamatan}, Kabupaten ${DESA.kabupaten}, Provinsi ${DESA.provinsi}`;
export const KAB_FULL = `Kabupaten ${DESA.kabupaten}`;
export const PROV_FULL = `Provinsi ${DESA.provinsi}`;

// URL embed Google Maps berdasarkan koordinat desa
export const MAPS_EMBED_URL = `https://maps.google.com/maps?q=${DESA.lat},${DESA.lng}&z=12&output=embed`;
