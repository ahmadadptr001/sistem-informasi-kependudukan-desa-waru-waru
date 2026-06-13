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
  CheckCircle,
  ClipboardList,
  Clock,
  FileText,
  Plus,
  Users,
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

export default async function AdminDashboard() {
  const supabase = await createServerSupabaseClient();

  const count = async (table: "penduduk" | "kartu_keluarga") => {
    const { count: result } = await supabase
      .from(table)
      .select("*", { count: "exact", head: true });
    return result ?? 0;
  };

  const countSurat = async (status: string) => {
    const { count: result } = await supabase
      .from("permohonan_surat")
      .select("*", { count: "exact", head: true })
      .eq("status", status);
    return result ?? 0;
  };

  const [
    totalPenduduk,
    totalKK,
    suratMenunggu,
    suratSelesai,
    { data: permohonanTerbaru },
    { data: laporanTerbaru },
  ] = await Promise.all([
    count("penduduk"),
    count("kartu_keluarga"),
    countSurat("menunggu"),
    countSurat("disetujui"),
    supabase
      .from("permohonan_surat")
      .select(
        "id, status, created_at, penduduk(nama_lengkap), jenis_surat(nama_surat)",
      )
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("laporan_perubahan")
      .select("id, jenis_laporan, status, created_at, penduduk(nama_lengkap)")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  const statCards = [
    {
      label: "Total Penduduk",
      value: totalPenduduk,
      icon: Users,
      href: "/admin/penduduk",
    },
    {
      label: "Kartu Keluarga",
      value: totalKK,
      icon: FileText,
      href: "/admin/kk",
    },
    {
      label: "Surat Menunggu",
      value: suratMenunggu,
      icon: Clock,
      href: "/admin/surat/permohonan",
    },
    {
      label: "Surat Disetujui",
      value: suratSelesai,
      icon: CheckCircle,
      href: "/admin/surat/permohonan",
    },
  ];

  const formatTanggal = (value: string) =>
    new Date(value).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard Admin</h1>
          <p className="text-muted-foreground mt-1">
            Ringkasan data kependudukan dan pelayanan desa
          </p>
        </div>
        <Link href="/admin/penduduk/tambah">
          <Button className="cursor-pointer">
            <Plus className="mr-2 h-4 w-4" />
            Tambah Penduduk
          </Button>
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Link key={s.label} href={s.href}>
            <Card className="cursor-pointer transition-all duration-200 hover:border-primary/40 hover:shadow-sm">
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
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" aria-hidden />
              Permohonan Surat Terbaru
            </CardTitle>
            <CardDescription>5 permohonan terakhir yang masuk</CardDescription>
          </CardHeader>
          <CardContent>
            {permohonanTerbaru && permohonanTerbaru.length > 0 ? (
              <ul className="divide-y">
                {permohonanTerbaru.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {p.penduduk?.nama_lengkap ?? "-"}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {p.jenis_surat?.nama_surat ?? "-"} ·{" "}
                        {formatTanggal(p.created_at)}
                      </p>
                    </div>
                    <Badge
                      variant={STATUS_VARIANT[p.status] ?? "secondary"}
                      className="capitalize shrink-0"
                    >
                      {p.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada permohonan surat.
              </p>
            )}
            <Link
              href="/admin/surat/permohonan"
              className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
            >
              Kelola semua permohonan
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" aria-hidden />
              Laporan Perubahan Terbaru
            </CardTitle>
            <CardDescription>
              Laporan kelahiran, kematian, pindah, dan perubahan data
            </CardDescription>
          </CardHeader>
          <CardContent>
            {laporanTerbaru && laporanTerbaru.length > 0 ? (
              <ul className="divide-y">
                {laporanTerbaru.map((l) => (
                  <li
                    key={l.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <p className="font-medium truncate">
                        {l.penduduk?.nama_lengkap ?? "-"}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {l.jenis_laporan?.replace("_", " ")} ·{" "}
                        {formatTanggal(l.created_at)}
                      </p>
                    </div>
                    <Badge
                      variant={
                        l.status === "diverifikasi"
                          ? "default"
                          : l.status === "ditolak"
                            ? "destructive"
                            : "secondary"
                      }
                      className="capitalize shrink-0"
                    >
                      {l.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-6 text-center text-sm text-muted-foreground">
                Belum ada laporan perubahan.
              </p>
            )}
            <Link
              href="/admin/laporan-perubahan"
              className="mt-3 inline-block text-sm font-medium text-primary hover:underline"
            >
              Kelola semua laporan
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
