import type { Metadata } from "next";
import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PageBanner } from "@/components/layout/PageBanner";
import { DESA_IMAGES, beritaCover } from "@/lib/images";
import { KATEGORI_BERITA } from "@/lib/berita";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowRight, CalendarDays, Eye, Newspaper, Tag } from "lucide-react";

export const metadata: Metadata = {
  title: "Berita - Desa Waru-Waru",
  description: "Berita dan kabar terbaru dari Desa Waru-Waru, Morowali.",
};

const formatTanggal = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

type BeritaCard = {
  id: string;
  judul: string;
  slug: string;
  ringkasan: string | null;
  kategori: string;
  gambar_url: string | null;
  dilihat: number;
  published_at: string | null;
};

function Cover({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={cn("object-cover", className)} />;
}

export default async function BeritaPage({
  searchParams,
}: {
  searchParams: Promise<{ kategori?: string }>;
}) {
  const { kategori } = await searchParams;
  const supabase = await createServerSupabaseClient();

  let query = supabase
    .from("berita")
    .select(
      "id, judul, slug, ringkasan, kategori, gambar_url, dilihat, published_at",
    )
    .eq("status", "publikasi")
    .order("published_at", { ascending: false });
  if (kategori) query = query.eq("kategori", kategori);

  const { data } = await query;
  const berita = (data as BeritaCard[]) ?? [];
  const [featured, ...rest] = berita;

  // Daftar kategori dari master (fallback ke daftar bawaan)
  const { data: katRows } = await supabase
    .from("kategori_berita")
    .select("nama")
    .order("nama");
  const kategoriList =
    katRows && katRows.length > 0
      ? katRows.map((k) => k.nama)
      : [...KATEGORI_BERITA];

  return (
    <>
      <PageBanner
        eyebrow="Kabar Desa"
        title="Berita Desa Waru-Waru"
        description="Kabar terbaru kegiatan, pembangunan, dan kehidupan masyarakat desa."
        image={DESA_IMAGES.pantai}
      />

      <div className="container py-10 md:py-14 space-y-8">
        {/* Filter kategori */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/berita"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              !kategori
                ? "border-primary bg-primary text-primary-foreground"
                : "hover:bg-accent",
            )}
          >
            Semua
          </Link>
          {kategoriList.map((k) => (
            <Link
              key={k}
              href={`/berita?kategori=${encodeURIComponent(k)}`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
                kategori === k
                  ? "border-primary bg-primary text-primary-foreground"
                  : "hover:bg-accent",
              )}
            >
              <Tag className="h-3.5 w-3.5" aria-hidden />
              {k}
            </Link>
          ))}
        </div>

        {berita.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center text-muted-foreground">
              <Newspaper className="h-10 w-10 mx-auto mb-3 opacity-40" aria-hidden />
              {kategori
                ? `Belum ada berita pada kategori "${kategori}".`
                : "Belum ada berita yang dipublikasikan."}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Berita utama */}
            <Link href={`/berita/${featured.slug}`} className="group block">
              <Card className="overflow-hidden pt-0 transition-shadow duration-200 hover:shadow-lg">
                <div className="grid md:grid-cols-2">
                  <Cover
                    src={beritaCover(featured.gambar_url, featured.slug)}
                    alt={featured.judul}
                    className="h-56 w-full md:h-full"
                  />
                  <div className="p-6 md:p-8 flex flex-col justify-center">
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      <Tag className="h-3.5 w-3.5" aria-hidden />
                      {featured.kategori}
                    </span>
                    <h2 className="mt-3 text-2xl font-bold leading-snug group-hover:text-primary transition-colors">
                      {featured.judul}
                    </h2>
                    <p className="mt-3 text-muted-foreground line-clamp-3 leading-relaxed">
                      {featured.ringkasan}
                    </p>
                    <div className="mt-4 flex items-center gap-4 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                        {formatTanggal(featured.published_at)}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Eye className="h-3.5 w-3.5" aria-hidden />
                        {featured.dilihat.toLocaleString("id-ID")} dilihat
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            </Link>

            {/* Daftar berita lain */}
            {rest.length > 0 && (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((b) => (
                  <Link key={b.id} href={`/berita/${b.slug}`} className="group">
                    <Card className="h-full overflow-hidden pt-0 transition-shadow duration-200 hover:shadow-md hover:border-primary/30">
                      <Cover
                        src={beritaCover(b.gambar_url, b.slug)}
                        alt={b.judul}
                        className="h-44 w-full"
                      />
                      <CardHeader>
                        <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                          {b.kategori}
                        </span>
                        <CardTitle className="text-base leading-snug group-hover:text-primary transition-colors">
                          {b.judul}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                          {b.ringkasan}
                        </p>
                        <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                            {formatTanggal(b.published_at)}
                          </span>
                          <span className="inline-flex items-center gap-1 text-primary font-medium">
                            Baca
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                              aria-hidden
                            />
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
