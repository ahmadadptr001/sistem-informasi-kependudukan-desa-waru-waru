"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, UsersRound } from "lucide-react";

type Kk = {
  no_kk: string;
  alamat: string | null;
  rw: string | null;
  rt: string | null;
  dusun: { nama_dusun: string } | null;
  kepala: { nama_lengkap: string } | null;
};

type Anggota = {
  id: string;
  nik: string;
  nama_lengkap: string;
  hubungan_keluarga: string | null;
  jenis_kelamin: "L" | "P" | null;
};

export default function KeluargaPage() {
  const supabase = useMemo(() => createClient(), []);
  const [kk, setKk] = useState<Kk | null>(null);
  const [anggota, setAnggota] = useState<Anggota[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKk = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;

        const { data: profile } = await supabase
          .from("profiles")
          .select("penduduk_id")
          .eq("id", user.id)
          .single();
        if (!profile?.penduduk_id) return;

        const { data: penduduk } = await supabase
          .from("penduduk")
          .select("no_kk")
          .eq("id", profile.penduduk_id)
          .single();
        if (!penduduk?.no_kk) return;

        // KK punya dua relasi ke penduduk — kepala keluarga harus
        // di-embed dengan FK eksplisit agar tidak ambigu.
        const { data: kkData } = await supabase
          .from("kartu_keluarga")
          .select(
            "no_kk, alamat, rw, rt, dusun(nama_dusun), kepala:penduduk!fk_kepala_keluarga(nama_lengkap)",
          )
          .eq("no_kk", penduduk.no_kk)
          .maybeSingle();
        setKk((kkData as unknown as Kk) ?? null);

        const { data: anggotaData } = await supabase
          .from("penduduk")
          .select("id, nik, nama_lengkap, hubungan_keluarga, jenis_kelamin")
          .eq("no_kk", penduduk.no_kk)
          .order("hubungan_keluarga");
        setAnggota((anggotaData as Anggota[]) || []);
      } finally {
        setLoading(false);
      }
    };
    fetchKk();
  }, [supabase]);

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!kk) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UsersRound className="h-6 w-6" aria-hidden />
            </div>
            <CardTitle>Data Keluarga Tidak Ditemukan</CardTitle>
            <CardDescription>
              Akun Anda belum terhubung dengan kartu keluarga. Silakan hubungi
              operator desa untuk pengecekan data.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Keluarga Saya</h1>
        <p className="text-muted-foreground mt-1">
          Kartu keluarga digital beserta seluruh anggotanya
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Kartu Keluarga</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Nomor KK</dt>
              <dd className="font-mono font-medium">{kk.no_kk}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">
                Kepala Keluarga
              </dt>
              <dd className="font-medium">
                {kk.kepala?.nama_lengkap ?? "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Alamat</dt>
              <dd className="font-medium">{kk.alamat ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Wilayah</dt>
              <dd className="font-medium">
                {kk.dusun?.nama_dusun ?? "-"}
                {kk.rw ? `, RW ${kk.rw}` : ""}
                {kk.rt ? `, RT ${kk.rt}` : ""}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Anggota Keluarga</CardTitle>
          <CardDescription>{anggota.length} anggota terdaftar</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>NIK</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead>Jenis Kelamin</TableHead>
                <TableHead>Hubungan</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {anggota.map((a) => (
                <TableRow key={a.id}>
                  <TableCell className="font-mono text-xs">{a.nik}</TableCell>
                  <TableCell className="font-medium">
                    {a.nama_lengkap}
                  </TableCell>
                  <TableCell>
                    {a.jenis_kelamin === "L"
                      ? "Laki-laki"
                      : a.jenis_kelamin === "P"
                        ? "Perempuan"
                        : "-"}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        a.hubungan_keluarga === "Kepala Keluarga"
                          ? "default"
                          : "secondary"
                      }
                    >
                      {a.hubungan_keluarga ?? "-"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
