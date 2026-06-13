import Link from "next/link";
import Image from "next/image";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getPublicStats } from "@/lib/data/public-stats";
import { DESA_IMAGES, GALERI_DESA, beritaCover } from "@/lib/images";
import { DESA, MAPS_EMBED_URL } from "@/lib/desa";
import { AparaturSection } from "@/components/home/AparaturSection";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowRight,
  BadgeCheck,
  Bell,
  CalendarDays,
  ClipboardList,
  Clock,
  FileText,
  Heart,
  Home,
  LayoutDashboard,
  Mail,
  MapPin,
  Phone,
  Send,
  Tag,
  UserPlus,
  UsersRound,
} from "lucide-react";

const formatTanggal = (value: string) =>
  new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

function SectionHeading({
  title,
  description,
  center = false,
}: {
  title: string;
  description?: string;
  center?: boolean;
}) {
  return (
    <div className={center ? "text-center" : ""}>
      <h2 className="text-2xl md:text-3xl font-bold text-foreground">
        {title}
      </h2>
      <div
        className={`mt-3 h-1 w-16 rounded-full bg-primary ${center ? "mx-auto" : ""}`}
        aria-hidden
      />
      {description && (
        <p
          className={`text-muted-foreground mt-4 ${center ? "max-w-2xl mx-auto" : "max-w-2xl"}`}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export default async function HomePage() {
  const supabase = await createServerSupabaseClient();
  const [
    {
      data: { user },
    },
    stats,
    { data: pengumuman },
    { data: berita },
  ] = await Promise.all([
    supabase.auth.getUser(),
    getPublicStats(),
    supabaseAdmin
      .from("pengumuman")
      .select("id, judul, isi, published_at")
      .order("published_at", { ascending: false })
      .limit(3),
    supabaseAdmin
      .from("berita")
      .select("id, judul, slug, ringkasan, kategori, gambar_url, published_at")
      .eq("status", "publikasi")
      .order("published_at", { ascending: false })
      .limit(4),
  ]);

  let dashboardHref = "/warga";
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (["admin", "operator", "kadus"].includes(profile?.role ?? "")) {
      dashboardHref = "/admin";
    }
  }

  const layanan = [
    {
      icon: FileText,
      title: "Permohonan Surat",
      desc: "Ajukan surat keterangan secara online dan pantau status penerbitannya.",
      href: "/warga/surat",
    },
    {
      icon: UsersRound,
      title: "Data Keluarga",
      desc: "Akses kartu keluarga digital beserta seluruh anggota keluarga.",
      href: "/warga/keluarga",
    },
    {
      icon: ClipboardList,
      title: "Laporan Perubahan",
      desc: "Laporkan kelahiran, kematian, atau pindah domisili secara daring.",
      href: "/warga/laporan",
    },
    {
      icon: Clock,
      title: "Antrian Online",
      desc: "Ambil nomor antrian pelayanan kantor desa tanpa harus menunggu.",
      href: "/antrian",
    },
    {
      icon: Heart,
      title: "Bantuan Sosial",
      desc: "Informasi penerima program PKH, BPNT, dan BLT di desa.",
      href: "/statistik",
    },
    {
      icon: Bell,
      title: "Pemberitahuan",
      desc: "Terima informasi resmi dan status layanan langsung dari desa.",
      href: "/warga/notifikasi",
    },
  ];

  const statCards = [
    { label: "Penduduk", value: stats.totalPenduduk, icon: UsersRound },
    { label: "Kartu Keluarga", value: stats.totalKK, icon: Home },
    { label: "Laki-laki", value: stats.totalLaki, icon: UsersRound },
    { label: "Perempuan", value: stats.totalPerempuan, icon: UsersRound },
  ];

  const alurLayanan = [
    {
      icon: UserPlus,
      title: "Daftar Akun",
      desc: "Verifikasi NIK Anda untuk mengaktifkan akun warga.",
    },
    {
      icon: Send,
      title: "Ajukan Permohonan",
      desc: "Pilih jenis layanan dan lengkapi data yang diperlukan.",
    },
    {
      icon: ClipboardList,
      title: "Diproses Petugas",
      desc: "Operator desa memverifikasi dan menyiapkan dokumen.",
    },
    {
      icon: BadgeCheck,
      title: "Surat Terbit",
      desc: "Dokumen yang telah disahkan siap dicetak dan digunakan.",
    },
  ];

  return (
    <>
      {/* ===== HERO ===== */}
      <section className="relative isolate overflow-hidden">
        <Image
          src={DESA_IMAGES.hero}
          alt="Pemandangan sawah Desa Waru-Waru"
          fill
          priority
          sizes="100vw"
          className="object-cover -z-10"
        />
        <div
          className="absolute inset-0 -z-10 bg-slate-950/70"
          aria-hidden
        />
        <div className="container py-20 md:py-28 text-white">
          <div className="max-w-3xl space-y-5">
            <Image
              src="/logo-desa.png"
              alt=""
              width={72}
              height={74}
              className="h-16 w-auto md:h-20 drop-shadow"
            />
            <div>
              <p className="text-sm md:text-base font-medium text-white/80">
                Website Resmi Pemerintah Desa
              </p>
              <h1 className="mt-1 text-3xl font-bold sm:text-4xl md:text-5xl leading-tight">
                Desa Waru-Waru
              </h1>
              <p className="mt-2 text-sm md:text-base text-white/80">
                Kecamatan Bungku Selatan, Kabupaten Morowali, Provinsi
                Sulawesi Tengah
              </p>
            </div>
            <p className="text-base md:text-lg text-white/90 max-w-2xl leading-relaxed">
              Media informasi, transparansi, dan pelayanan publik pemerintah
              desa. Urus administrasi kependudukan secara online, kapan saja.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              {user ? (
                <Link href={dashboardHref}>
                  <Button size="lg" className="cursor-pointer">
                    <LayoutDashboard className="mr-2 h-4 w-4" />
                    Buka Dashboard
                  </Button>
                </Link>
              ) : (
                <Link href="/auth/register">
                  <Button size="lg" className="cursor-pointer">
                    Daftar Akun Warga
                  </Button>
                </Link>
              )}
              <Link href="/antrian">
                <Button
                  size="lg"
                  variant="outline"
                  className="cursor-pointer border-white/50 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  Ambil Antrian
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATISTIK RINGKAS ===== */}
      <section aria-label="Statistik singkat desa" className="border-b bg-card">
        <div className="container grid grid-cols-2 lg:grid-cols-4 divide-x divide-border">
          {statCards.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-4 px-4 sm:px-6 py-6"
            >
              <span className="hidden sm:flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <s.icon className="h-5 w-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-xl md:text-2xl font-bold tabular-nums leading-tight">
                  {s.value.toLocaleString("id-ID")}
                </p>
                <p className="text-xs md:text-sm text-muted-foreground truncate">
                  {s.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ===== LAYANAN ===== */}
      <section id="layanan" className="py-14 md:py-20">
        <div className="container">
          <SectionHeading
            center
            title="Layanan Masyarakat"
            description="Pelayanan administrasi kependudukan yang dapat diakses secara online oleh seluruh warga desa."
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {layanan.map((s) => (
              <Link href={s.href} key={s.title} className="group">
                <Card className="h-full cursor-pointer transition-shadow duration-200 hover:shadow-md hover:border-primary/30">
                  <CardHeader>
                    <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <s.icon className="h-5 w-5" aria-hidden />
                    </div>
                    <CardTitle className="text-base group-hover:text-primary transition-colors">
                      {s.title}
                    </CardTitle>
                    <CardDescription className="leading-relaxed">
                      {s.desc}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== ALUR LAYANAN ===== */}
      <section className="py-14 md:py-20 bg-primary-900 text-white">
        <div className="container">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-2xl md:text-3xl font-bold">
              Alur Pelayanan Online
            </h2>
            <div
              className="mt-3 h-1 w-16 rounded-full bg-sky-300 mx-auto"
              aria-hidden
            />
            <p className="text-white/75 mt-4">
              Empat langkah mudah menyelesaikan urusan administrasi desa tanpa
              perlu antre lama.
            </p>
          </div>
          <ol className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 relative">
            {alurLayanan.map((step, i) => (
              <li key={step.title} className="relative text-center">
                {/* garis penghubung antar langkah (desktop) */}
                {i < alurLayanan.length - 1 && (
                  <span
                    className="hidden lg:block absolute top-7 left-[calc(50%+2rem)] right-[calc(-50%+2rem)] h-px bg-white/20"
                    aria-hidden
                  />
                )}
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25">
                  <step.icon className="h-6 w-6 text-sky-300" aria-hidden />
                  <span className="absolute -top-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-sky-300 text-xs font-bold text-primary-900">
                    {i + 1}
                  </span>
                </div>
                <h3 className="mt-4 font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-sm text-white/70 leading-relaxed">
                  {step.desc}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ===== SAMBUTAN APARATUR ===== */}
      <section
        aria-label="Sambutan aparatur pemerintah desa"
        className="py-14 md:py-20 bg-muted/40 border-y"
      >
        <div className="container">
          <SectionHeading
            center
            title="Sambutan Aparatur Desa"
            description="Komitmen pelayanan dari perangkat Desa Waru-Waru untuk seluruh warga."
          />
          <div className="mt-6">
            <AparaturSection />
          </div>
        </div>
      </section>

      {/* ===== BERITA TERKINI ===== */}
      {berita && berita.length > 0 && (
        <section className="py-14 md:py-20">
          <div className="container">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading
                title="Berita Terkini"
                description="Kabar terbaru kegiatan dan pembangunan Desa Waru-Waru."
              />
              <Link
                href="/berita"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
              >
                Lihat semua berita
                <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {berita.map((b) => (
                <Link key={b.id} href={`/berita/${b.slug}`} className="group">
                  <Card className="h-full overflow-hidden pt-0 transition-shadow duration-200 hover:shadow-md hover:border-primary/30">
                    <div className="relative h-40 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={beritaCover(b.gambar_url, b.slug)}
                        alt={b.judul}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-primary">
                        <Tag className="h-3 w-3" aria-hidden />
                        {b.kategori}
                      </span>
                    </div>
                    <CardHeader>
                      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {formatTanggal(b.published_at ?? "")}
                      </p>
                      <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors line-clamp-2">
                        {b.judul}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                        {b.ringkasan}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ===== PENGUMUMAN ===== */}
      <section className="py-14 md:py-20">
        <div className="container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading title="Pengumuman" />
            <Link
              href="/pengumuman"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:underline"
            >
              Lihat semua
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
          {pengumuman && pengumuman.length > 0 ? (
            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {pengumuman.map((p) => (
                <Link key={p.id} href={`/pengumuman/${p.id}`} className="group">
                  <Card className="h-full cursor-pointer transition-shadow duration-200 hover:shadow-md hover:border-primary/30">
                    <CardHeader>
                      <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {formatTanggal(p.published_at)}
                      </p>
                      <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
                        {p.judul}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="line-clamp-4 text-sm text-muted-foreground leading-relaxed">
                        {p.isi}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                        Selengkapnya
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                          aria-hidden
                        />
                      </span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <Card className="mt-8">
              <CardContent className="py-10 text-center text-muted-foreground">
                Belum ada pengumuman.
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      {/* ===== TENTANG DESA ===== */}
      <section className="py-14 md:py-20 bg-muted/40 border-y">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-2 items-center">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border shadow-sm">
              <Image
                src={DESA_IMAGES.perahu}
                alt="Perahu nelayan dan rumah panggung warga Desa Waru-Waru"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <SectionHeading title="Tentang Desa Waru-Waru" />
              <p className="mt-5 text-muted-foreground leading-relaxed">
                Desa Waru-Waru merupakan salah satu desa di kawasan kepulauan
                Kecamatan Bungku Selatan, Kabupaten Morowali, yang berhadapan
                langsung dengan perairan Laut Banda. Kehidupan warga erat dengan
                laut — perikanan dan pelayaran rakyat — dengan budaya gotong
                royong yang kuat. Pemerintah desa berkomitmen mewujudkan
                pelayanan publik yang transparan berbasis digital.
              </p>
              <div className="mt-6 grid gap-2.5">
                {stats.dusun.map((d) => (
                  <div
                    key={d.label}
                    className="flex items-center justify-between rounded-lg border bg-card px-4 py-3"
                  >
                    <span className="flex items-center gap-3 text-sm font-medium">
                      <MapPin className="h-4 w-4 text-primary" aria-hidden />
                      {d.label}
                    </span>
                    <span className="text-sm text-muted-foreground tabular-nums">
                      {d.count.toLocaleString("id-ID")} jiwa
                    </span>
                  </div>
                ))}
                {stats.dusun.length === 0 && (
                  <div className="rounded-lg border bg-card px-4 py-6 text-center text-sm text-muted-foreground">
                    Data dusun belum tersedia.
                  </div>
                )}
              </div>
              <Link href="/profil-desa" className="inline-block mt-6">
                <Button variant="outline" className="cursor-pointer">
                  Profil Lengkap Desa
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ===== GALERI ===== */}
      <section className="py-14 md:py-20">
        <div className="container">
          <SectionHeading
            center
            title="Galeri Desa"
            description="Potret laut, pesisir, dan kehidupan warga di kawasan kepulauan Laut Banda."
          />
          <div className="mt-10 grid grid-cols-2 md:grid-cols-3 gap-3">
            {GALERI_DESA.map((g, i) => (
              <div
                key={g.src}
                className={
                  i === 0
                    ? "relative col-span-2 row-span-2 aspect-square md:aspect-auto overflow-hidden rounded-xl"
                    : "relative aspect-square overflow-hidden rounded-xl"
                }
              >
                <Image
                  src={g.src}
                  alt={g.alt}
                  fill
                  sizes={
                    i === 0
                      ? "(min-width: 768px) 66vw, 100vw"
                      : "(min-width: 768px) 33vw, 50vw"
                  }
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== KONTAK & PETA ===== */}
      <section id="kontak" className="py-14 md:py-20 bg-muted/40 border-t">
        <div className="container">
          <div className="grid gap-10 lg:grid-cols-2 items-start">
            <div>
              <SectionHeading
                title="Kantor Desa Waru-Waru"
                description="Balai desa melayani warga setiap hari kerja."
              />
              <ul className="mt-7 space-y-4 text-sm md:text-base">
                <li className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MapPin className="h-4 w-4" aria-hidden />
                  </span>
                  {DESA.alamatKantor}
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Phone className="h-4 w-4" aria-hidden />
                  </span>
                  {DESA.telepon}
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Mail className="h-4 w-4" aria-hidden />
                  </span>
                  {DESA.email}
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Clock className="h-4 w-4" aria-hidden />
                  </span>
                  {DESA.jamPelayanan}
                </li>
              </ul>
              <a href={`mailto:${DESA.email}`} className="inline-block mt-7">
                <Button className="cursor-pointer">
                  <Mail className="mr-2 h-4 w-4" />
                  Hubungi Kantor Desa
                </Button>
              </a>
            </div>
            <div className="overflow-hidden rounded-xl border shadow-sm h-[340px] lg:h-[420px]">
              <iframe
                title="Peta lokasi Desa Waru-Waru"
                src={MAPS_EMBED_URL}
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: 340 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== AJAKAN MENDAFTAR ===== */}
      {!user && (
        <section className="bg-primary-900 text-white">
          <div className="container py-14 md:py-16 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">
                Aktifkan Akun Warga Anda
              </h2>
              <p className="mt-2 text-white/80 max-w-xl">
                Daftar dengan NIK untuk mengakses layanan surat online, data
                keluarga digital, dan pemberitahuan resmi desa.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link href="/auth/register">
                <Button
                  size="lg"
                  className="cursor-pointer bg-white text-primary-900 hover:bg-white/90"
                >
                  Daftar Sekarang
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button
                  size="lg"
                  variant="outline"
                  className="cursor-pointer border-white/50 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  Masuk
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
