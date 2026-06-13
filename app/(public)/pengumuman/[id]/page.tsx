import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DESA_IMAGES } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CalendarDays, Megaphone } from "lucide-react";

export default async function PengumumanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: pengumuman } = await supabase
    .from("pengumuman")
    .select("id, judul, isi, published_at")
    .eq("id", id)
    .maybeSingle();

  if (!pengumuman) notFound();

  return (
    <div className="container max-w-3xl py-12">
      <Link href="/pengumuman">
        <Button variant="ghost" size="sm" className="mb-6 cursor-pointer -ml-2">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Semua Pengumuman
        </Button>
      </Link>
      <article>
        <div className="relative mb-8 h-56 md:h-72 overflow-hidden rounded-2xl">
          <Image
            src={DESA_IMAGES.laut}
            alt=""
            fill
            priority
            sizes="(min-width: 768px) 768px, 100vw"
            className="object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent"
            aria-hidden
          />
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium text-slate-900">
            <Megaphone className="h-3.5 w-3.5" aria-hidden />
            Pengumuman Resmi Desa
          </span>
        </div>
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground mb-3">
          <CalendarDays className="h-4 w-4" aria-hidden />
          {new Date(pengumuman.published_at).toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
          {pengumuman.judul}
        </h1>
        <div className="text-base leading-relaxed whitespace-pre-line text-foreground/90">
          {pengumuman.isi}
        </div>
      </article>
    </div>
  );
}
