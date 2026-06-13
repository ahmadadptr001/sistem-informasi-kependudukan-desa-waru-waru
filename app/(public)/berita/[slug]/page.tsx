import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { beritaCover } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, CalendarDays, Eye, Newspaper, Tag } from "lucide-react";

type BeritaDetail = {
  id: string;
  judul: string;
  slug: string;
  ringkasan: string | null;
  isi: string;
  kategori: string;
  gambar_url: string | null;
  dilihat: number;
  published_at: string | null;
};

const formatTanggal = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

async function getBerita(slug: string) {
  const supabase = await createServerSupabaseClient();
  const { data } = await supabase
    .from("berita")
    .select(
      "id, judul, slug, ringkasan, isi, kategori, gambar_url, dilihat, published_at",
    )
    .eq("slug", slug)
    .eq("status", "publikasi")
    .maybeSingle();
  return data as BeritaDetail | null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const berita = await getBerita(slug);
  if (!berita) return { title: "Berita tidak ditemukan" };
  return {
    title: `${berita.judul} - Berita Desa Waru-Waru`,
    description: berita.ringkasan ?? berita.judul,
  };
}

export default async function BeritaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createServerSupabaseClient();
  const berita = await getBerita(slug);
  if (!berita) notFound();

  // Tambah jumlah dilihat (fungsi SECURITY DEFINER, aman dari RLS)
  await supabase.rpc("increment_berita_view", { berita_slug: slug });

  const { data: lainnya } = await supabase
    .from("berita")
    .select("id, judul, slug, kategori, published_at")
    .eq("status", "publikasi")
    .eq("kategori", berita.kategori)
    .neq("slug", slug)
    .order("published_at", { ascending: false })
    .limit(4);

  const paragraf = berita.isi.split(/\n{2,}/).filter((p) => p.trim());

  return (
    <div className="container max-w-3xl py-10 md:py-14">
      <Link href="/berita">
        <Button variant="ghost" size="sm" className="mb-6 -ml-2 cursor-pointer">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Semua Berita
        </Button>
      </Link>

      <article>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Tag className="h-3.5 w-3.5" aria-hidden />
          {berita.kategori}
        </span>
        <h1 className="mt-3 text-3xl md:text-4xl font-bold tracking-tight leading-tight">
          {berita.judul}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="h-4 w-4" aria-hidden />
            {formatTanggal(berita.published_at)}
          </span>
          <span className="flex items-center gap-1.5">
            <Eye className="h-4 w-4" aria-hidden />
            {(berita.dilihat + 1).toLocaleString("id-ID")} dilihat
          </span>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={beritaCover(berita.gambar_url, berita.slug)}
          alt={berita.judul}
          className="mt-6 w-full rounded-2xl border object-cover max-h-[28rem]"
        />

        {berita.ringkasan ? (
          <p className="mt-6 text-lg font-medium leading-relaxed text-foreground/90 border-l-4 border-primary pl-4">
            {berita.ringkasan}
          </p>
        ) : null}

        <div className="mt-6 space-y-4 text-base leading-relaxed text-foreground/90">
          {paragraf.map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>

        <p className="mt-8 border-t pt-4 text-sm text-muted-foreground">
          Sumber: Pemerintah Desa Waru-Waru, Kecamatan Bungku Selatan.
        </p>
      </article>

      {/* Berita lainnya */}
      {lainnya && lainnya.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Newspaper className="h-5 w-5 text-primary" aria-hidden />
            Berita Lainnya
          </h2>
          <ul className="divide-y rounded-xl border bg-card">
            {lainnya.map((b) => (
              <li key={b.id}>
                <Link
                  href={`/berita/${b.slug}`}
                  className={cn(
                    "flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent",
                  )}
                >
                  <span className="font-medium truncate">{b.judul}</span>
                  <span className="text-xs text-muted-foreground whitespace-nowrap">
                    {b.published_at
                      ? new Date(b.published_at).toLocaleDateString("id-ID")
                      : ""}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
