import { notFound } from "next/navigation";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck } from "lucide-react";

export default async function VerifikasiPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // Pencarian via service role: RLS menutup tabel penduduk untuk anon,
  // sedangkan QR token memang dirancang untuk verifikasi publik.
  // Hanya field non-sensitif yang ditampilkan.
  const { data: penduduk } = await supabaseAdmin
    .from("penduduk")
    .select("nik, nama_lengkap, jenis_kelamin, status_tinggal, alamat")
    .eq("qr_token", token)
    .maybeSingle();

  if (!penduduk) notFound();

  const maskNik = (nik: string) =>
    nik.length === 16 ? `${nik.slice(0, 6)}******${nik.slice(12)}` : nik;

  return (
    <div className="container max-w-2xl py-12">
      <Card>
        <CardHeader>
          <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <ShieldCheck className="h-6 w-6" aria-hidden />
          </div>
          <CardTitle>Data Terverifikasi</CardTitle>
          <CardDescription>
            Data berikut tercatat resmi dalam Sistem Informasi Kependudukan
            Desa Waru-Waru.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="divide-y">
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">NIK</dt>
              <dd className="font-mono font-medium">{maskNik(penduduk.nik)}</dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Nama Lengkap</dt>
              <dd className="font-medium text-right">
                {penduduk.nama_lengkap}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Jenis Kelamin</dt>
              <dd className="font-medium">
                {penduduk.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3">
              <dt className="text-muted-foreground">Alamat</dt>
              <dd className="font-medium text-right">
                {penduduk.alamat ?? "-"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 py-3 items-center">
              <dt className="text-muted-foreground">Status Tinggal</dt>
              <dd>
                <Badge
                  variant={
                    penduduk.status_tinggal === "Tetap"
                      ? "default"
                      : "secondary"
                  }
                >
                  {penduduk.status_tinggal}
                </Badge>
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
