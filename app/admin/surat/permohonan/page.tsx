"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Plus, Printer } from "lucide-react";

type Permohonan = {
  id: string;
  penduduk_id: string;
  status: "menunggu" | "diproses" | "disetujui" | "ditolak";
  tujuan: string | null;
  created_at: string;
  penduduk: { nama_lengkap: string } | null;
  jenis_surat: { nama_surat: string } | null;
};

type PendudukOption = { id: string; nik: string; nama_lengkap: string };
type JenisOption = { id: number; nama_surat: string };

const EMPTY_FORM = {
  penduduk_id: "",
  jenis_surat_id: "",
  tujuan: "",
  keterangan: "",
};

const STATUS_VARIANT: Record<
  Permohonan["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  menunggu: "secondary",
  diproses: "outline",
  disetujui: "default",
  ditolak: "destructive",
};

export default function PermohonanPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [data, setData] = useState<Permohonan[]>([]);
  const [pendudukList, setPendudukList] = useState<PendudukOption[]>([]);
  const [jenisList, setJenisList] = useState<JenisOption[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = useCallback(async () => {
    const { data: rows } = await supabase
      .from("permohonan_surat")
      .select("*, penduduk(nama_lengkap), jenis_surat(nama_surat)")
      .order("created_at", { ascending: false });
    setData((rows as Permohonan[]) || []);
  }, [supabase]);

  useEffect(() => {
    fetchData();
    supabase
      .from("penduduk")
      .select("id, nik, nama_lengkap")
      .order("nama_lengkap")
      .then(({ data: rows }) =>
        setPendudukList((rows as PendudukOption[]) || []),
      );
    supabase
      .from("jenis_surat")
      .select("id, nama_surat")
      .eq("aktif", true)
      .order("nama_surat")
      .then(({ data: rows }) => setJenisList((rows as JenisOption[]) || []));
  }, [fetchData, supabase]);

  const handleCreate = async () => {
    if (!form.penduduk_id || !form.jenis_surat_id) {
      toast({
        title: "Penduduk dan jenis surat wajib dipilih",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    const res = await fetch("/api/admin/permohonan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({
        title: "Gagal membuat permohonan",
        description: json.error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Permohonan dibuat",
        description: "Permohonan loket berhasil ditambahkan.",
      });
      setOpen(false);
      setForm(EMPTY_FORM);
      fetchData();
    }
    setSaving(false);
  };

  const updateStatus = async (item: Permohonan, status: string) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("permohonan_surat")
      .update({ status, operator_id: user?.id ?? null })
      .eq("id", item.id);
    if (error) {
      toast({
        title: "Gagal memperbarui status",
        description: error.message,
        variant: "destructive",
      });
      return;
    }

    // Beri tahu warga pemohon (jika punya akun)
    const { data: pemohon } = await supabase
      .from("profiles")
      .select("id")
      .eq("penduduk_id", item.penduduk_id)
      .maybeSingle();
    if (pemohon) {
      await supabase.from("notifikasi").insert({
        user_id: pemohon.id,
        judul: `Permohonan surat ${status}`,
        pesan: `Permohonan ${item.jenis_surat?.nama_surat ?? "surat"} Anda kini berstatus "${status}".`,
      });
    }

    toast({ title: "Berhasil", description: `Status diubah ke ${status}` });
    fetchData();
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Permohonan Surat</h1>
          <p className="text-muted-foreground mt-1">
            Permohonan masuk dari warga (menu Ajukan Surat) atau dibuat petugas
            di loket. Proses lalu cetak surat yang disetujui.
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) setForm(EMPTY_FORM);
          }}
        >
          <DialogTrigger asChild>
            <Button className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" /> Buat Permohonan (Loket)
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Buat Permohonan untuk Warga</DialogTitle>
              <DialogDescription>
                Untuk warga yang datang langsung ke kantor desa.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Penduduk</Label>
                <Select
                  value={form.penduduk_id || undefined}
                  onValueChange={(v) => setForm({ ...form, penduduk_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih penduduk" />
                  </SelectTrigger>
                  <SelectContent>
                    {pendudukList.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        {p.nama_lengkap} ({p.nik})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Jenis Surat</Label>
                <Select
                  value={form.jenis_surat_id || undefined}
                  onValueChange={(v) => setForm({ ...form, jenis_surat_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis surat" />
                  </SelectTrigger>
                  <SelectContent>
                    {jenisList.map((j) => (
                      <SelectItem key={j.id} value={String(j.id)}>
                        {j.nama_surat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="tujuan-loket">Tujuan / Keperluan</Label>
                <Input
                  id="tujuan-loket"
                  value={form.tujuan}
                  onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
                  placeholder="mis. Melamar pekerjaan"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ket-loket">Keterangan (opsional)</Label>
                <Input
                  id="ket-loket"
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                />
              </div>
              <Button
                onClick={handleCreate}
                disabled={saving}
                className="w-full cursor-pointer"
              >
                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Simpan Permohonan
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pemohon</TableHead>
              <TableHead>Jenis Surat</TableHead>
              <TableHead>Tujuan</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">
                  {item.penduduk?.nama_lengkap ?? "-"}
                </TableCell>
                <TableCell>{item.jenis_surat?.nama_surat ?? "-"}</TableCell>
                <TableCell className="max-w-[200px] truncate">
                  {item.tujuan || "-"}
                </TableCell>
                <TableCell>
                  {new Date(item.created_at).toLocaleDateString("id-ID")}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={STATUS_VARIANT[item.status]}
                    className="capitalize"
                  >
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex items-center justify-end gap-1.5">
                    <Select
                      value={item.status}
                      onValueChange={(v) => updateStatus(item, v)}
                    >
                      <SelectTrigger
                        className="w-32"
                        aria-label="Ubah status permohonan"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="menunggu">Menunggu</SelectItem>
                        <SelectItem value="diproses">Diproses</SelectItem>
                        <SelectItem value="disetujui">Disetujui</SelectItem>
                        <SelectItem value="ditolak">Ditolak</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      variant="outline"
                      size="icon"
                      className="cursor-pointer shrink-0"
                      aria-label="Cetak surat"
                      title={
                        item.status === "disetujui"
                          ? "Cetak surat"
                          : "Surat hanya bisa dicetak setelah disetujui"
                      }
                      disabled={item.status !== "disetujui"}
                      onClick={() =>
                        window.open(
                          `/api/surat/generate?id=${item.id}`,
                          "_blank",
                        )
                      }
                    >
                      <Printer className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  Belum ada permohonan surat.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
