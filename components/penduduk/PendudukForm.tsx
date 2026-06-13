"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Save } from "lucide-react";

const AGAMA_OPTIONS = [
  "Islam",
  "Kristen",
  "Katolik",
  "Hindu",
  "Buddha",
  "Khonghucu",
];

const PENDIDIKAN_OPTIONS = [
  "Tidak/Belum Sekolah",
  "SD/Sederajat",
  "SMP/Sederajat",
  "SMA/SMK/Sederajat",
  "Diploma (D1-D3)",
  "Sarjana (S1)",
  "Magister (S2)",
  "Doktor (S3)",
];

export type PendudukFormValues = {
  nik: string;
  no_kk: string;
  hubungan_keluarga: string;
  nama_lengkap: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  gol_darah: string;
  agama: string;
  status_perkawinan: string;
  pendidikan: string;
  pekerjaan: string;
  nama_ayah: string;
  nama_ibu: string;
  alamat: string;
  dusun_id: string;
  rw: string;
  rt: string;
  status_tinggal: string;
};

const EMPTY: PendudukFormValues = {
  nik: "",
  no_kk: "",
  hubungan_keluarga: "Anak",
  nama_lengkap: "",
  tempat_lahir: "",
  tanggal_lahir: "",
  jenis_kelamin: "L",
  gol_darah: "",
  agama: "",
  status_perkawinan: "Belum Kawin",
  pendidikan: "",
  pekerjaan: "",
  nama_ayah: "",
  nama_ibu: "",
  alamat: "",
  dusun_id: "",
  rw: "",
  rt: "",
  status_tinggal: "Tetap",
};

export function PendudukForm({
  pendudukId,
  initialValues,
  title,
}: {
  pendudukId?: string;
  initialValues?: Partial<PendudukFormValues>;
  title: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [dusunList, setDusunList] = useState<
    { id: number; nama_dusun: string }[]
  >([]);
  const [kkList, setKkList] = useState<
    { no_kk: string; alamat: string | null }[]
  >([]);
  const [form, setForm] = useState<PendudukFormValues>({
    ...EMPTY,
    ...initialValues,
  });

  useEffect(() => {
    supabase
      .from("dusun")
      .select("id, nama_dusun")
      .order("id")
      .then(({ data }) => setDusunList(data || []));
    supabase
      .from("kartu_keluarga")
      .select("no_kk, alamat")
      .order("no_kk")
      .then(({ data }) => setKkList(data || []));
  }, [supabase]);

  const set = (name: keyof PendudukFormValues, value: string) =>
    setForm((f) => ({ ...f, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{16}$/.test(form.nik)) {
      toast({ title: "NIK harus 16 digit angka", variant: "destructive" });
      return;
    }
    if (!form.no_kk) {
      toast({
        title: "Kartu keluarga harus dipilih",
        description: "Buat KK terlebih dahulu jika belum ada.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);

    const payload = {
      nik: form.nik,
      no_kk: form.no_kk,
      hubungan_keluarga: form.hubungan_keluarga,
      nama_lengkap: form.nama_lengkap.trim(),
      tempat_lahir: form.tempat_lahir || null,
      tanggal_lahir: form.tanggal_lahir,
      jenis_kelamin: (form.jenis_kelamin || null) as "L" | "P" | null,
      gol_darah: form.gol_darah || null,
      agama: form.agama || null,
      status_perkawinan: form.status_perkawinan || null,
      pendidikan: form.pendidikan || null,
      pekerjaan: form.pekerjaan || null,
      nama_ayah: form.nama_ayah || null,
      nama_ibu: form.nama_ibu || null,
      alamat: form.alamat || null,
      dusun_id: form.dusun_id ? Number(form.dusun_id) : null,
      rw: form.rw || null,
      rt: form.rt || null,
      status_tinggal: form.status_tinggal,
    };

    const { error } = pendudukId
      ? await supabase.from("penduduk").update(payload).eq("id", pendudukId)
      : await supabase.from("penduduk").insert(payload);

    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
      setLoading(false);
    } else {
      // Sinkronkan nama tampilan akun yang tertaut ke data penduduk ini.
      // profiles.nama_lengkap adalah salinan dari penduduk.nama_lengkap yang
      // dipakai untuk menyapa pengguna di header & dashboard — tanpa ini,
      // akun warga akan tetap menampilkan nama lama setelah datanya diubah.
      if (pendudukId) {
        await supabase
          .from("profiles")
          .update({ nama_lengkap: payload.nama_lengkap })
          .eq("penduduk_id", pendudukId);
      }
      toast({
        title: "Berhasil",
        description: pendudukId
          ? "Data penduduk diperbarui"
          : "Penduduk baru ditambahkan",
      });
      router.push("/admin/penduduk");
      router.refresh();
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="nik">NIK *</Label>
              <Input
                id="nik"
                inputMode="numeric"
                maxLength={16}
                value={form.nik}
                onChange={(e) => set("nik", e.target.value.replace(/\D/g, ""))}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nama_lengkap">Nama Lengkap *</Label>
              <Input
                id="nama_lengkap"
                value={form.nama_lengkap}
                onChange={(e) => set("nama_lengkap", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tempat_lahir">Tempat Lahir</Label>
              <Input
                id="tempat_lahir"
                value={form.tempat_lahir}
                onChange={(e) => set("tempat_lahir", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="tanggal_lahir">Tanggal Lahir *</Label>
              <Input
                id="tanggal_lahir"
                type="date"
                value={form.tanggal_lahir}
                onChange={(e) => set("tanggal_lahir", e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Jenis Kelamin</Label>
              <Select
                value={form.jenis_kelamin}
                onValueChange={(v) => set("jenis_kelamin", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="L">Laki-laki</SelectItem>
                  <SelectItem value="P">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="gol_darah">Golongan Darah</Label>
              <Input
                id="gol_darah"
                maxLength={2}
                placeholder="A / B / AB / O"
                value={form.gol_darah}
                onChange={(e) => set("gol_darah", e.target.value.toUpperCase())}
              />
            </div>
            <div className="space-y-2">
              <Label>Agama</Label>
              <Select
                value={form.agama || undefined}
                onValueChange={(v) => set("agama", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  {AGAMA_OPTIONS.map((a) => (
                    <SelectItem key={a} value={a}>
                      {a}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Perkawinan</Label>
              <Select
                value={form.status_perkawinan}
                onValueChange={(v) => set("status_perkawinan", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Belum Kawin">Belum Kawin</SelectItem>
                  <SelectItem value="Kawin">Kawin</SelectItem>
                  <SelectItem value="Cerai Hidup">Cerai Hidup</SelectItem>
                  <SelectItem value="Cerai Mati">Cerai Mati</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Pendidikan</Label>
              <Select
                value={form.pendidikan || undefined}
                onValueChange={(v) => set("pendidikan", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  {PENDIDIKAN_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="pekerjaan">Pekerjaan</Label>
              <Input
                id="pekerjaan"
                value={form.pekerjaan}
                onChange={(e) => set("pekerjaan", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nama_ayah">Nama Ayah</Label>
              <Input
                id="nama_ayah"
                value={form.nama_ayah}
                onChange={(e) => set("nama_ayah", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="nama_ibu">Nama Ibu</Label>
              <Input
                id="nama_ibu"
                value={form.nama_ibu}
                onChange={(e) => set("nama_ibu", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="alamat">Alamat</Label>
              <Input
                id="alamat"
                value={form.alamat}
                onChange={(e) => set("alamat", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Dusun</Label>
              <Select
                value={form.dusun_id || undefined}
                onValueChange={(v) => set("dusun_id", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  {dusunList.map((d) => (
                    <SelectItem key={d.id} value={String(d.id)}>
                      {d.nama_dusun}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="rw">RW</Label>
              <Input
                id="rw"
                maxLength={3}
                value={form.rw}
                onChange={(e) => set("rw", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rt">RT</Label>
              <Input
                id="rt"
                maxLength={3}
                value={form.rt}
                onChange={(e) => set("rt", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Kartu Keluarga *</Label>
              <Select
                value={form.no_kk || undefined}
                onValueChange={(v) => set("no_kk", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih KK" />
                </SelectTrigger>
                <SelectContent>
                  {kkList.map((kk) => (
                    <SelectItem key={kk.no_kk} value={kk.no_kk}>
                      {kk.no_kk}
                      {kk.alamat ? ` — ${kk.alamat.substring(0, 30)}` : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Hubungan Keluarga</Label>
              <Select
                value={form.hubungan_keluarga}
                onValueChange={(v) => set("hubungan_keluarga", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Kepala Keluarga">
                    Kepala Keluarga
                  </SelectItem>
                  <SelectItem value="Istri">Istri</SelectItem>
                  <SelectItem value="Anak">Anak</SelectItem>
                  <SelectItem value="Famili Lain">Famili Lain</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Status Tinggal</Label>
              <Select
                value={form.status_tinggal}
                onValueChange={(v) => set("status_tinggal", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Tetap">Tetap</SelectItem>
                  <SelectItem value="Sementara">Sementara</SelectItem>
                  <SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Link href="/admin/penduduk">
              <Button variant="outline" type="button" className="cursor-pointer">
                Batal
              </Button>
            </Link>
            <Button type="submit" disabled={loading} className="cursor-pointer">
              {loading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              Simpan
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
