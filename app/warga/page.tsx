import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  FileText,
  Megaphone,
} from "lucide-react";

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  menunggu: "secondary",
  diproses: "outline",
  disetujui: "default",
  ditolak: "destructive",
};

export default async function WargaDashboard() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("penduduk_id, nama_lengkap")
    .eq("id", user.id)
    .single();
  const pendudukId = profile?.penduduk_id ?? null;

  if (!pendudukId) {
    return (
      <div className="max-w-xl mx-auto py-12 animate-fade-in-up">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertTriangle className="h-6 w-6" aria-hidden />
            </div>
            <CardTitle>Akun Belum Terhubung</CardTitle>
            <CardDescription>
              Akun Anda belum terhubung dengan data penduduk desa. Silakan
              hubungi operator desa agar akun Anda dikaitkan dengan NIK yang
              terdaftar.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button variant="outline" className="cursor-pointer">
                Kembali ke Beranda
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const countSurat = async (status?: string) => {
    let query = supabase
      .from("permohonan_surat")
      .select("*", { count: "exact", head: true })
      .eq("penduduk_id", pendudukId);
    if (status) query = query.eq("status", status);
    const { count } = await query;
    return count ?? 0;
  };

  const [total, diproses, selesai, { data: riwayat }, { data: pengumuman }] =
    await Promise.all([
      countSurat(),
      countSurat("diproses"),
      countSurat("disetujui"),
      supabase
        .from("permohonan_surat")
        .select("id, status, created_at, jenis_surat(nama_surat)")
        .eq("penduduk_id", pendudukId)
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("pengumuman")
        .select("id, judul, published_at")
        .order("published_at", { ascending: false })
        .limit(3),
    ]);

  const statCards = [
    { label: "Total Permohonan", value: total, icon: FileText },
    { label: "Sedang Diproses", value: diproses, icon: Clock },
    { label: "Disetujui", value: selesai, icon: CheckCircle },
  ];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">
            Halo, {profile?.nama_lengkap?.split(" ")[0] ?? "Warga"}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Pantau layanan administrasi Anda di sini
          </p>
        </div>
        <Link href="/warga/surat">
          <Button className="cursor-pointer">
            <FileText className="mr-2 h-4 w-4" />
            Ajukan Surat
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {statCards.map((s) => (
          <Card key={s.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {s.label}
              </CardTitle>
              <s.icon className="h-4 w-4 text-primary" aria-hidden />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tabular-nums">
                {s.value.toLocaleString("id-ID")}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Permohonan Surat Terakhir</CardTitle>
            <CardDescription>
              Status 5 permohonan terakhir Anda
            </CardDescription>
          </CardHeader>
          <CardContent>
            {riwayat && riwayat.length > 0 ? (
              <ul className="divide-y">
                {riwayat.map((r) => (
                  <li
                    key={r.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {r.jenis_surat?.nama_surat ?? "-"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(r.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <Badge
                      variant={STATUS_VARIANT[r.status] ?? "secondary"}
                      className="capitalize shrink-0"
                    >
                      {r.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Anda belum pernah mengajukan surat.
              </p>
            )}
            <Link
              href="/warga/surat"
              className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
            >
              Lihat semua permohonan
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-primary" aria-hidden />
              Pengumuman Desa
            </CardTitle>
            <CardDescription>Informasi terbaru dari desa</CardDescription>
          </CardHeader>
          <CardContent>
            {pengumuman && pengumuman.length > 0 ? (
              <ul className="divide-y">
                {pengumuman.map((p) => (
                  <li key={p.id} className="py-3">
                    <Link
                      href={`/pengumuman/${p.id}`}
                      className="font-medium hover:text-primary transition-colors"
                    >
                      {p.judul}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(p.published_at).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada pengumuman.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
