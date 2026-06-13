"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { slugify } from "@/lib/slug";
import { KATEGORI_BERITA } from "@/lib/berita";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

export type BeritaFormValues = {
  judul: string;
  kategori: string;
  ringkasan: string;
  isi: string;
  gambar_url: string;
  status: "draft" | "publikasi";
};

const EMPTY: BeritaFormValues = {
  judul: "",
  kategori: "Umum",
  ringkasan: "",
  isi: "",
  gambar_url: "",
  status: "draft",
};

export function BeritaForm({
  beritaId,
  initial,
  initialSlug,
  initialPublishedAt,
}: {
  beritaId?: string;
  initial?: BeritaFormValues;
  initialSlug?: string;
  initialPublishedAt?: string | null;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<BeritaFormValues>(initial ?? EMPTY);
  const [kategoriList, setKategoriList] = useState<string[]>([
    ...KATEGORI_BERITA,
  ]);
  const [loading, setLoading] = useState(false);

  // Muat daftar kategori dari database (fallback ke daftar bawaan)
  useEffect(() => {
    supabase
      .from("kategori_berita")
      .select("nama")
      .order("nama")
      .then(({ data }) => {
        if (data && data.length > 0) setKategoriList(data.map((k) => k.nama));
      });
  }, [supabase]);

  const set = (name: keyof BeritaFormValues, value: string) =>
    setForm((f) => ({ ...f, [name]: value }));

  // Slug dibuat otomatis dari judul saat membuat berita baru, dan unik.
  const buatSlugUnik = async (judul: string) => {
    const base = slugify(judul) || "berita";
    const { data } = await supabase
      .from("berita")
      .select("slug")
      .like("slug", `${base}%`);
    const taken = new Set((data ?? []).map((r) => r.slug));
    if (!taken.has(base)) return base;
    let n = 2;
    while (taken.has(`${base}-${n}`)) n++;
    return `${base}-${n}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.judul.trim()) {
      toast({ title: "Judul wajib diisi", variant: "destructive" });
      return;
    }
    if (!form.isi.trim()) {
      toast({ title: "Isi berita wajib diisi", variant: "destructive" });
      return;
    }
    setLoading(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Slug otomatis: saat edit slug dipertahankan agar tautan tidak berubah.
    const slug = beritaId
      ? (initialSlug as string)
      : await buatSlugUnik(form.judul);

    const published_at =
      form.status === "publikasi"
        ? (initialPublishedAt ?? new Date().toISOString())
        : null;

    const payload = {
      judul: form.judul.trim(),
      slug,
      kategori: form.kategori,
      ringkasan: form.ringkasan.trim() || null,
      isi: form.isi.trim(),
      gambar_url: form.gambar_url.trim() || null,
      status: form.status,
      penulis_id: user?.id ?? null,
      published_at,
    };

    const { error } = beritaId
      ? await supabase.from("berita").update(payload).eq("id", beritaId)
      : await supabase.from("berita").insert(payload);

    if (error) {
      toast({
        title: "Gagal menyimpan berita",
        description: error.message,
        variant: "destructive",
      });
      setLoading(false);
      return;
    }
    toast({
      title: "Berhasil",
      description: beritaId ? "Berita diperbarui" : "Berita dibuat",
    });
    router.push("/admin/berita");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{beritaId ? "Ubah Berita" : "Tulis Berita Baru"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="judul">Judul *</Label>
            <Input
              id="judul"
              value={form.judul}
              onChange={(e) => set("judul", e.target.value)}
              placeholder="mis. Gotong Royong Bersihkan Dermaga Desa"
            />
            <p className="text-xs text-muted-foreground">
              Tautan berita dibuat otomatis dari judul.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Kategori</Label>
              <Select
                value={form.kategori}
                onValueChange={(v) => set("kategori", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {kategoriList.map((k) => (
                    <SelectItem key={k} value={k}>
                      {k}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select
                value={form.status}
                onValueChange={(v) => set("status", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Draf (belum tayang)</SelectItem>
                  <SelectItem value="publikasi">Publikasikan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="gambar_url">URL Gambar Sampul</Label>
            <Input
              id="gambar_url"
              value={form.gambar_url}
              onChange={(e) => set("gambar_url", e.target.value)}
              placeholder="https://... (kosongkan untuk pakai gambar desa otomatis)"
            />
            {form.gambar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={form.gambar_url}
                alt="Pratinjau sampul"
                className="mt-2 h-40 w-full rounded-lg border object-cover"
              />
            ) : null}
          </div>

          <div className="space-y-2">
            <Label htmlFor="ringkasan">Ringkasan</Label>
            <Textarea
              id="ringkasan"
              value={form.ringkasan}
              onChange={(e) => set("ringkasan", e.target.value)}
              placeholder="Ringkasan singkat yang tampil di daftar berita."
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="isi">Isi Berita *</Label>
            <Textarea
              id="isi"
              value={form.isi}
              onChange={(e) => set("isi", e.target.value)}
              placeholder="Tulis isi berita di sini. Pisahkan paragraf dengan baris kosong."
              rows={12}
            />
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="cursor-pointer">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              {beritaId ? "Simpan Perubahan" : "Simpan Berita"}
            </Button>
            <Button
              type="button"
              variant="outline"
              className="cursor-pointer"
              onClick={() => router.push("/admin/berita")}
            >
              Batal
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
