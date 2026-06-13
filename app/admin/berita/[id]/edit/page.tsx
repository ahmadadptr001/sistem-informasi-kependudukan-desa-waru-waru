"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { BeritaForm, type BeritaFormValues } from "@/components/berita/BeritaForm";
import { Loader2 } from "lucide-react";

export default function EditBeritaPage() {
  const params = useParams<{ id: string }>();
  const supabase = useMemo(() => createClient(), []);
  const [initial, setInitial] = useState<BeritaFormValues | null>(null);
  const [slug, setSlug] = useState<string>("");
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "notfound">(
    "loading",
  );

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from("berita")
        .select(
          "judul, slug, kategori, ringkasan, isi, gambar_url, status, published_at",
        )
        .eq("id", params.id)
        .maybeSingle();
      if (!data) {
        setStatus("notfound");
        return;
      }
      setInitial({
        judul: data.judul,
        kategori: data.kategori,
        ringkasan: data.ringkasan ?? "",
        isi: data.isi,
        gambar_url: data.gambar_url ?? "",
        status: data.status,
      });
      setSlug(data.slug);
      setPublishedAt(data.published_at);
      setStatus("ready");
    };
    load();
  }, [supabase, params.id]);

  if (status === "loading") {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  if (status === "notfound") {
    return (
      <p className="py-16 text-center text-muted-foreground">
        Berita tidak ditemukan.
      </p>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Ubah Berita</h1>
        <p className="text-muted-foreground mt-1">
          Perbarui artikel berita desa.
        </p>
      </div>
      <BeritaForm
        beritaId={params.id}
        initial={initial!}
        initialSlug={slug}
        initialPublishedAt={publishedAt}
      />
    </div>
  );
}
