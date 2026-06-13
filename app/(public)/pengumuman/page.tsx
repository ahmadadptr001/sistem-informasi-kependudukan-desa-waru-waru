import type { Metadata } from "next";
import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { PageBanner } from "@/components/layout/PageBanner";
import { DESA_IMAGES } from "@/lib/images";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, CalendarDays, Megaphone } from "lucide-react";

export const metadata: Metadata = {
  title: "Pengumuman - SIPENDUK Desa Waru-Waru",
  description: "Pengumuman dan informasi resmi Pemerintah Desa Waru-Waru.",
};

export default async function PengumumanPage() {
  const supabase = await createServerSupabaseClient();
  const { data: pengumuman } = await supabase
    .from("pengumuman")
    .select("id, judul, isi, published_at")
    .order("published_at", { ascending: false });

  return (
    <>
      <PageBanner
        eyebrow="Kabar Desa"
        title="Pengumuman Desa"
        description="Informasi resmi dari Pemerintah Desa Waru-Waru untuk seluruh warga."
        image={DESA_IMAGES.laut}
      />
      <div className="container max-w-5xl py-12 md:py-16">
        <div className="space-y-5">
          {pengumuman?.map((p) => (
            <Link
              key={p.id}
              href={`/pengumuman/${p.id}`}
              className="block group"
            >
              <Card className="cursor-pointer border-l-4 border-l-primary/60 transition-all duration-200 hover:border-l-primary hover:shadow-md">
                <CardHeader>
                  <p className="flex items-center gap-1.5 text-xs font-medium text-primary">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden />
                    {new Date(p.published_at).toLocaleDateString("id-ID", {
                      weekday: "long",
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                  <CardTitle className="group-hover:text-primary transition-colors text-xl">
                    {p.judul}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="line-clamp-2 text-sm text-muted-foreground leading-relaxed">
                    {p.isi}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                    Baca selengkapnya
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
          {(!pengumuman || pengumuman.length === 0) && (
            <Card>
              <CardContent className="py-16 text-center text-muted-foreground">
                <Megaphone
                  className="h-10 w-10 mx-auto mb-3 opacity-40"
                  aria-hidden
                />
                Belum ada pengumuman.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
