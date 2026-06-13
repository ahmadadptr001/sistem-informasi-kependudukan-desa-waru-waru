import Link from "next/link";
import Image from "next/image";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { DESA } from "@/lib/desa";

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="container py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/logo-desa.png"
                alt="Lambang Kabupaten Morowali"
                width={44}
                height={50}
                className="h-11 w-auto"
              />
              <span className="flex flex-col leading-tight">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Pemerintah Desa
                </span>
                <span className="font-bold uppercase tracking-wide text-primary">
                  Waru-Waru
                </span>
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
              Sistem Informasi Kependudukan Desa Waru-Waru, Kecamatan Bungku
              Selatan, Kabupaten Morowali. Pelayanan administrasi yang cepat,
              transparan, dan akurat.
            </p>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Jelajahi</h4>
            <ul className="text-sm space-y-2 text-muted-foreground">
              <li>
                <Link href="/" className="hover:text-primary transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link
                  href="/profil-desa"
                  className="hover:text-primary transition-colors"
                >
                  Profil Desa
                </Link>
              </li>
              <li>
                <Link
                  href="/statistik"
                  className="hover:text-primary transition-colors"
                >
                  Statistik Penduduk
                </Link>
              </li>
              <li>
                <Link
                  href="/pengumuman"
                  className="hover:text-primary transition-colors"
                >
                  Pengumuman
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Layanan</h4>
            <ul className="text-sm space-y-2 text-muted-foreground">
              <li>
                <Link
                  href="/warga/surat"
                  className="hover:text-primary transition-colors"
                >
                  Pengajuan Surat Online
                </Link>
              </li>
              <li>
                <Link
                  href="/antrian"
                  className="hover:text-primary transition-colors"
                >
                  Antrian Online
                </Link>
              </li>
              <li>
                <Link
                  href="/warga/laporan"
                  className="hover:text-primary transition-colors"
                >
                  Lapor Perubahan Data
                </Link>
              </li>
              <li>
                <Link
                  href="/auth/register"
                  className="hover:text-primary transition-colors"
                >
                  Daftar Akun Warga
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-3">Kontak Kantor Desa</h4>
            <ul className="text-sm space-y-2.5 text-muted-foreground">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
                <span>{DESA.alamatKantor}</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <span>{DESA.telepon}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-primary" />
                <span>{DESA.email}</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 shrink-0 text-primary" />
                <span>{DESA.jamPelayanan}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t mt-8 pt-6 text-center text-sm text-muted-foreground space-y-1">
          <p>
            © {new Date().getFullYear()} Pemerintah Desa Waru-Waru, Kabupaten
            Morowali. Hak cipta dilindungi.
          </p>
          <p className="text-xs">
            Foto: Wikimedia Commons (kawasan Sulawesi Tengah) — CC0/CC BY/CC
            BY-SA.
          </p>
        </div>
      </div>
    </footer>
  );
}
