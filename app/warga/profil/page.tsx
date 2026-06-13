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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, UserRound } from "lucide-react";

type Penduduk = {
  id: string;
  nik: string;
  nama_lengkap: string;
  tempat_lahir: string | null;
  tanggal_lahir: string;
  jenis_kelamin: "L" | "P" | null;
  agama: string | null;
  pekerjaan: string | null;
  alamat: string | null;
};

export default function ProfilWarga() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [penduduk, setPenduduk] = useState<Penduduk | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState<string>("");
  const [namaAkun, setNamaAkun] = useState<string>("");
  const [initializing, setInitializing] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ no_hp: "", alamat: "" });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        setUserId(user.id);
        setEmail(user.email ?? "");

        const { data: profile } = await supabase
          .from("profiles")
          .select("penduduk_id, no_hp, nama_lengkap")
          .eq("id", user.id)
          .single();
        setNamaAkun(profile?.nama_lengkap ?? "");
        if (!profile?.penduduk_id) return;

        const { data: p } = await supabase
          .from("penduduk")
          .select(
            "id, nik, nama_lengkap, tempat_lahir, tanggal_lahir, jenis_kelamin, agama, pekerjaan, alamat",
          )
          .eq("id", profile.penduduk_id)
          .single();
        setPenduduk((p as Penduduk) ?? null);
        setForm({
          no_hp: profile.no_hp ?? "",
          alamat: p?.alamat ?? "",
        });
      } finally {
        setInitializing(false);
      }
    };
    fetchProfile();
  }, [supabase]);

  const handleUpdate = async () => {
    if (!penduduk || !userId) return;
    setSaving(true);
    // no_hp tersimpan di tabel profiles, alamat di tabel penduduk
    const [{ error: errorProfil }, { error: errorPenduduk }] =
      await Promise.all([
        supabase
          .from("profiles")
          .update({ no_hp: form.no_hp || null })
          .eq("id", userId),
        supabase
          .from("penduduk")
          .update({ alamat: form.alamat || null })
          .eq("id", penduduk.id),
      ]);

    if (errorProfil || errorPenduduk) {
      toast({
        title: "Gagal memperbarui profil",
        description: (errorProfil ?? errorPenduduk)?.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Profil diperbarui" });
    }
    setSaving(false);
  };

  if (initializing) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!penduduk) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card>
          <CardHeader>
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UserRound className="h-6 w-6" aria-hidden />
            </div>
            <CardTitle>Data Tidak Ditemukan</CardTitle>
            <CardDescription>
              Akun Anda belum terhubung dengan data penduduk. Silakan hubungi
              operator desa.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Profil Saya</h1>
        <p className="text-muted-foreground mt-1">
          Data akun dan data kependudukan Anda
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Data Akun</CardTitle>
          <CardDescription>
            Identitas akun untuk masuk ke layanan desa
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">Email</dt>
              <dd className="font-medium break-all">{email || "-"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Nama Akun</dt>
              <dd className="font-medium">{namaAkun || "-"}</dd>
            </div>
          </dl>
          <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
            Nama akun mengikuti data kependudukan resmi Anda. Untuk
            memperbaikinya, ajukan lewat menu{" "}
            <span className="font-medium text-foreground">
              Laporan Perubahan
            </span>{" "}
            — petugas desa akan memperbarui data, dan nama akun ikut menyesuaikan
            otomatis.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Kependudukan</CardTitle>
          <CardDescription>
            Untuk koreksi data, gunakan menu Laporan Perubahan
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-muted-foreground">NIK</dt>
              <dd className="font-mono font-medium">{penduduk.nik}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Nama Lengkap</dt>
              <dd className="font-medium">{penduduk.nama_lengkap}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">
                Tempat, Tanggal Lahir
              </dt>
              <dd className="font-medium">
                {penduduk.tempat_lahir ?? "-"},{" "}
                {new Date(penduduk.tanggal_lahir).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Jenis Kelamin</dt>
              <dd className="font-medium">
                {penduduk.jenis_kelamin === "L"
                  ? "Laki-laki"
                  : penduduk.jenis_kelamin === "P"
                    ? "Perempuan"
                    : "-"}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Agama</dt>
              <dd className="font-medium">{penduduk.agama ?? "-"}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted-foreground">Pekerjaan</dt>
              <dd className="font-medium">{penduduk.pekerjaan ?? "-"}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Kontak &amp; Alamat</CardTitle>
          <CardDescription>Bagian ini dapat Anda perbarui sendiri</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="no_hp">Nomor HP</Label>
            <Input
              id="no_hp"
              inputMode="tel"
              placeholder="08xxxxxxxxxx"
              value={form.no_hp}
              onChange={(e) => setForm({ ...form, no_hp: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="alamat">Alamat</Label>
            <Input
              id="alamat"
              value={form.alamat}
              onChange={(e) => setForm({ ...form, alamat: e.target.value })}
            />
          </div>
          <Button
            onClick={handleUpdate}
            disabled={saving}
            className="cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Menyimpan...
              </>
            ) : (
              "Simpan Perubahan"
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
