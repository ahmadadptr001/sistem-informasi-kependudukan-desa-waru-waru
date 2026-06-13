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

export type KkFormValues = {
  no_kk: string;
  alamat: string;
  dusun_id: string;
  rw: string;
  rt: string;
  kepala_keluarga_id: string;
  tgl_terbit: string;
  status: string;
};

const EMPTY: KkFormValues = {
  no_kk: "",
  alamat: "",
  dusun_id: "",
  rw: "",
  rt: "",
  kepala_keluarga_id: "",
  tgl_terbit: "",
  status: "Aktif",
};

export function KkForm({
  editNoKk,
  initialValues,
  title,
}: {
  editNoKk?: string;
  initialValues?: Partial<KkFormValues>;
  title: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [dusunList, setDusunList] = useState<
    { id: number; nama_dusun: string }[]
  >([]);
  const [pendudukList, setPendudukList] = useState<
    { id: string; nama_lengkap: string; nik: string }[]
  >([]);
  const [form, setForm] = useState<KkFormValues>({
    ...EMPTY,
    ...initialValues,
  });

  useEffect(() => {
    supabase
      .from("dusun")
      .select("id, nama_dusun")
      .order("id")
      .then(({ data }) => setDusunList(data || []));
    // Saat edit: kandidat kepala keluarga dibatasi ke anggota KK ini
    let query = supabase
      .from("penduduk")
      .select("id, nama_lengkap, nik")
      .order("nama_lengkap");
    if (editNoKk) query = query.eq("no_kk", editNoKk);
    query.then(({ data }) => setPendudukList(data || []));
  }, [supabase, editNoKk]);

  const set = (name: keyof KkFormValues, value: string) =>
    setForm((f) => ({ ...f, [name]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{16}$/.test(form.no_kk)) {
      toast({
        title: "No KK harus 16 digit angka",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);

    const payload = {
      alamat: form.alamat || null,
      dusun_id: form.dusun_id ? Number(form.dusun_id) : null,
      rw: form.rw || null,
      rt: form.rt || null,
      kepala_keluarga_id: form.kepala_keluarga_id || null,
      tgl_terbit: form.tgl_terbit || null,
      status: form.status,
    };

    const { error } = editNoKk
      ? await supabase
          .from("kartu_keluarga")
          .update(payload)
          .eq("no_kk", editNoKk)
      : await supabase
          .from("kartu_keluarga")
          .insert({ no_kk: form.no_kk, ...payload });

    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
      setLoading(false);
    } else {
      toast({
        title: "Berhasil",
        description: editNoKk ? "Kartu keluarga diperbarui" : "KK ditambahkan",
      });
      router.push("/admin/kk");
      router.refresh();
    }
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="no_kk">No KK *</Label>
            <Input
              id="no_kk"
              inputMode="numeric"
              maxLength={16}
              value={form.no_kk}
              onChange={(e) => set("no_kk", e.target.value.replace(/\D/g, ""))}
              disabled={!!editNoKk}
              className={editNoKk ? "bg-muted" : undefined}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="alamat-kk">Alamat</Label>
            <Input
              id="alamat-kk"
              value={form.alamat}
              onChange={(e) => set("alamat", e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label>Dusun</Label>
              <Select
                value={form.dusun_id || undefined}
                onValueChange={(v) => set("dusun_id", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih Dusun" />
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
              <Label htmlFor="rw-kk">RW</Label>
              <Input
                id="rw-kk"
                maxLength={3}
                value={form.rw}
                onChange={(e) => set("rw", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rt-kk">RT</Label>
              <Input
                id="rt-kk"
                maxLength={3}
                value={form.rt}
                onChange={(e) => set("rt", e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Kepala Keluarga</Label>
            <Select
              value={form.kepala_keluarga_id || undefined}
              onValueChange={(v) => set("kepala_keluarga_id", v)}
            >
              <SelectTrigger>
                <SelectValue
                  placeholder={
                    editNoKk
                      ? "Pilih dari anggota KK ini"
                      : "Opsional — pilih setelah anggota ditambahkan"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {pendudukList.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.nama_lengkap} ({p.nik})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!editNoKk && (
              <p className="text-xs text-muted-foreground">
                Kepala keluarga bisa dikosongkan dulu, lalu dipilih setelah
                anggota keluarga didaftarkan.
              </p>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="tgl_terbit">Tanggal Terbit</Label>
              <Input
                id="tgl_terbit"
                type="date"
                value={form.tgl_terbit}
                onChange={(e) => set("tgl_terbit", e.target.value)}
              />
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
                  <SelectItem value="Aktif">Aktif</SelectItem>
                  <SelectItem value="Tidak Aktif">Tidak Aktif</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Link href="/admin/kk">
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
