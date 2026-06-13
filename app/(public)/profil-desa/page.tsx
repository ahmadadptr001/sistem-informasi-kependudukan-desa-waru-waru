import type { Metadata } from "next";
import Image from "next/image";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { DESA_IMAGES } from "@/lib/images";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Landmark, MapPin, Target, UsersRound } from "lucide-react";

export const metadata: Metadata = {
  title: "Profil Desa - SIPENDUK Desa Waru-Waru",
  description:
    "Sejarah, visi misi, pemerintahan, dan wilayah Desa Waru-Waru.",
};

// Placeholder — isi dengan nama perangkat desa yang sebenarnya.
const PERANGKAT_DESA = [
  { jabatan: "Kepala Desa", nama: "(Nama Kepala Desa)" },
  { jabatan: "Sekretaris Desa", nama: "(Nama Sekretaris Desa)" },
  { jabatan: "Kaur Pemerintahan", nama: "(Nama Kaur Pemerintahan)" },
  { jabatan: "Kaur Pembangunan", nama: "(Nama Kaur Pembangunan)" },
  { jabatan: "Kaur Umum & Keuangan", nama: "(Nama Kaur Umum & Keuangan)" },
];

export default async function ProfilDesaPage() {
  const { data: dusunRows } = await supabaseAdmin
    .from("dusun")
    .select("id, nama_dusun")
    .order("id");

  return (
    <>
      {/* Banner halaman dengan foto desa */}
      <section className="relative isolate overflow-hidden">
        <Image
          src={DESA_IMAGES.laut}
          alt="Perairan Laut Banda di kawasan Desa Waru-Waru"
          fill
          priority
          sizes="100vw"
          className="object-cover -z-10"
        />
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/80"
          aria-hidden
        />
        <div className="container py-20 md:py-28 text-white">
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-300 mb-3">
            Profil Desa
          </p>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight max-w-3xl">
            Mengenal Desa Waru-Waru
          </h1>
          <p className="text-white/85 mt-4 text-lg leading-relaxed max-w-2xl">
            Sejarah, visi misi, pemerintahan, dan wilayah Desa Waru-Waru,
            Kecamatan Bungku Selatan, Kabupaten Morowali, Sulawesi Tengah.
          </p>
        </div>
      </section>

    <div className="container py-12 md:py-16 space-y-14">

      <section className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Landmark className="h-5 w-5" aria-hidden />
            </div>
            <CardTitle>Sejarah Desa</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground leading-relaxed space-y-3">
            <p>
              Desa Waru-Waru tumbuh sebagai perkampungan pesisir di kawasan
              kepulauan Kecamatan Bungku Selatan yang berhadapan dengan perairan
              Laut Banda. Nama &ldquo;Waru-Waru&rdquo; dikaitkan dengan pohon
              waru (Hibiscus tiliaceus) yang lazim tumbuh di sepanjang garis
              pantai.
            </p>
            <p>
              Sebagian besar warga menggantungkan hidup pada laut sebagai
              nelayan dan pelaku pelayaran rakyat. Budaya gotong royong tetap
              menjadi jati diri warga, sejalan dengan semboyan Kabupaten
              Morowali, &ldquo;Tepe Asa Maroso&rdquo; — bersatu kita kuat.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="mb-1 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Target className="h-5 w-5" aria-hidden />
            </div>
            <CardTitle>Visi &amp; Misi</CardTitle>
          </CardHeader>
          <CardContent className="text-muted-foreground leading-relaxed space-y-3">
            <p className="font-medium text-foreground">
              &ldquo;Mewujudkan Desa Waru-Waru yang mandiri dan sejahtera
              berbasis digital.&rdquo;
            </p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Meningkatkan kualitas pelayanan administrasi kependudukan.</li>
              <li>
                Mengembangkan ekonomi kelautan, perikanan, dan UMKM warga.
              </li>
              <li>Mewujudkan tata kelola pemerintahan yang transparan.</li>
              <li>Memperkuat gotong royong dan kearifan lokal pesisir.</li>
            </ul>
          </CardContent>
        </Card>
      </section>

      <section>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UsersRound className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Pemerintahan Desa</h2>
            <p className="text-sm text-muted-foreground">
              Struktur perangkat Desa Waru-Waru
            </p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PERANGKAT_DESA.map((p) => (
            <Card
              key={p.jabatan}
              className="transition-all duration-200 hover:border-primary/40 hover:shadow-md"
            >
              <CardContent className="p-5 flex items-center gap-4">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-primary/10 text-primary font-bold">
                    {p.jabatan
                      .replace(/[()]/g, "")
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((kata) => kata.charAt(0))
                      .join("")
                      .toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                  <p className="text-xs font-medium uppercase tracking-wide text-primary">
                    {p.jabatan}
                  </p>
                  <p className="mt-0.5 font-semibold truncate">{p.nama}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <MapPin className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Wilayah Administratif</h2>
            <p className="text-sm text-muted-foreground">
              Pembagian dusun di Desa Waru-Waru
            </p>
          </div>
        </div>
        {dusunRows && dusunRows.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {dusunRows.map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-3 rounded-xl border bg-card px-5 py-4 font-medium"
              >
                <MapPin className="h-4 w-4 text-primary" aria-hidden />
                {d.nama_dusun}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">Data dusun belum tersedia.</p>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border bg-muted/40 grid lg:grid-cols-2">
        <div className="p-6 md:p-10">
          <h2 className="text-2xl font-bold mb-3">Letak Geografis</h2>
          <p className="text-muted-foreground leading-relaxed">
            Desa Waru-Waru berada di kawasan kepulauan Kecamatan Bungku
            Selatan, Kabupaten Morowali, Sulawesi Tengah, pada koordinat sekitar
            3°02′ LS dan 122°22′ BT di perairan Laut Banda. Bentang alamnya
            berupa pesisir dan laut, dengan mata pencaharian warga yang
            didominasi sektor perikanan dan kelautan.
          </p>
          <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
            <div>
              <dt className="text-muted-foreground">Kecamatan</dt>
              <dd className="font-medium">Bungku Selatan</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Kabupaten</dt>
              <dd className="font-medium">Morowali</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Provinsi</dt>
              <dd className="font-medium">Sulawesi Tengah</dd>
            </div>
            <div>
              <dt className="text-muted-foreground">Kode Pos</dt>
              <dd className="font-medium">94974</dd>
            </div>
          </dl>
        </div>
        <div className="relative min-h-[240px]">
          <Image
            src={DESA_IMAGES.pantai}
            alt="Pesisir laut wilayah Desa Waru-Waru"
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </section>
    </div>
    </>
  );
}
