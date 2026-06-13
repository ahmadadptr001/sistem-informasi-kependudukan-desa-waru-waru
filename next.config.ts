import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Seluruh gambar kini lokal (public/desa & public/logo-desa.png),
  // tidak ada lagi sumber gambar eksternal.
  async redirects() {
    // URL lama /public/* dipindah ke URL publik yang bersih
    return [
      {
        source: "/public/pengumuman",
        destination: "/pengumuman",
        permanent: true,
      },
      {
        source: "/public/antrian",
        destination: "/antrian",
        permanent: true,
      },
      {
        source: "/public/profil-desa",
        destination: "/profil-desa",
        permanent: true,
      },
      {
        source: "/public/verifikasi/:token",
        destination: "/verifikasi/:token",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
