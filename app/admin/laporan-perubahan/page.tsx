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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle2, Loader2, Plus, XCircle } from "lucide-react";

type Laporan = {
  id: string;
  penduduk_id: string;
  jenis_laporan: string;
  data_json: { keterangan?: string } | null;
  status: "menunggu" | "diverifikasi" | "ditolak";
  catatan_operator: string | null;
  created_at: string;
  penduduk: { nama_lengkap: string } | null;
};

type PendudukOption = { id: string; nik: string; nama_lengkap: string };

const JENIS_LAPORAN = [
  { value: "kelahiran", label: "Kelahiran" },
  { value: "kematian", label: "Kematian" },
  { value: "pindah", label: "Pindah Domisili" },
  { value: "perubahan_data", label: "Perubahan Data" },
];

const EMPTY_CREATE = { penduduk_id: "", jenis_laporan: "", keterangan: "" };

export default function LaporanPerubahanAdmin() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [data, setData] = useState<Laporan[]>([]);
  const [selected, setSelected] = useState<Laporan | null>(null);
  const [aksi, setAksi] = useState<"diverifikasi" | "ditolak">("diverifikasi");
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);
  const [pendudukList, setPendudukList] = useState<PendudukOption[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createForm, setCreateForm] = useState(EMPTY_CREATE);

  const fetchData = useCallback(async () => {
    const { data: rows } = await supabase
      .from("laporan_perubahan")
      .select("*, penduduk(nama_lengkap)")
      .order("created_at", { ascending: false });
    setData((rows as Laporan[]) || []);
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
  }, [fetchData, supabase]);

  const handleCreate = async () => {
    if (!createForm.penduduk_id || !createForm.jenis_laporan) {
      toast({
        title: "Penduduk dan jenis laporan wajib dipilih",
        variant: "destructive",
      });
      return;
    }
    if (!createForm.keterangan.trim()) {
      toast({ title: "Keterangan wajib diisi", variant: "destructive" });
      return;
    }
    setCreating(true);
    const res = await fetch("/api/admin/laporan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createForm),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({
        title: "Gagal membuat laporan",
        description: json.error,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Laporan dibuat",
        description: "Laporan loket berhasil ditambahkan.",
      });
      setCreateOpen(false);
      setCreateForm(EMPTY_CREATE);
      fetchData();
    }
    setCreating(false);
  };

  const openDialog = (laporan: Laporan, status: "diverifikasi" | "ditolak") => {
    setSelected(laporan);
    setAksi(status);
    setCatatan(laporan.catatan_operator ?? "");
  };

  const handleSubmit = async () => {
    if (!selected) return;
    setSaving(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("laporan_perubahan")
      .update({
        status: aksi,
        catatan_operator: catatan || null,
        operator_id: user?.id ?? null,
      })
      .eq("id", selected.id);

    if (error) {
      toast({
        title: "Gagal memperbarui laporan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      // Kirim notifikasi ke warga pelapor (jika punya akun)
      const { data: pelapor } = await supabase
        .from("profiles")
        .select("id")
        .eq("penduduk_id", selected.penduduk_id)
        .maybeSingle();
      if (pelapor) {
        await supabase.from("notifikasi").insert({
          user_id: pelapor.id,
          judul: `Laporan ${selected.jenis_laporan.replace("_", " ")} ${
            aksi === "diverifikasi" ? "diverifikasi" : "ditolak"
          }`,
          pesan:
            catatan ||
            (aksi === "diverifikasi"
              ? "Laporan Anda telah diverifikasi oleh operator desa."
              : "Laporan Anda ditolak. Silakan hubungi kantor desa."),
        });
      }
      toast({ title: "Berhasil", description: "Status laporan diperbarui" });
      setSelected(null);
      fetchData();
    }
    setSaving(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Laporan Perubahan</h1>
          <p className="text-muted-foreground mt-1">
            Laporan masuk dari warga (menu Laporan Perubahan) atau dibuat
            petugas di loket. Verifikasi kelahiran, kematian, pindah, dan
            perubahan data.
          </p>
        </div>
        <Dialog
          open={createOpen}
          onOpenChange={(o) => {
            setCreateOpen(o);
            if (!o) setCreateForm(EMPTY_CREATE);
          }}
        >
          <DialogTrigger asChild>
            <Button className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" /> Buat Laporan (Loket)
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Buat Laporan untuk Warga</DialogTitle>
              <DialogDescription>
                Untuk warga yang melapor langsung ke kantor desa.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Penduduk</Label>
                <Select
                  value={createForm.penduduk_id || undefined}
                  onValueChange={(v) =>
                    setCreateForm({ ...createForm, penduduk_id: v })
                  }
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
                <Label>Jenis Laporan</Label>
                <Select
                  value={createForm.jenis_laporan || undefined}
                  onValueChange={(v) =>
                    setCreateForm({ ...createForm, jenis_laporan: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis laporan" />
                  </SelectTrigger>
                  <SelectContent>
                    {JENIS_LAPORAN.map((j) => (
                      <SelectItem key={j.value} value={j.value}>
                        {j.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ket-laporan-loket">Keterangan</Label>
                <Textarea
                  id="ket-laporan-loket"
                  value={createForm.keterangan}
                  onChange={(e) =>
                    setCreateForm({ ...createForm, keterangan: e.target.value })
                  }
                  placeholder="Uraian peristiwa/perubahan yang dilaporkan..."
                />
              </div>
              <Button
                onClick={handleCreate}
                disabled={creating}
                className="w-full cursor-pointer"
              >
                {creating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Simpan Laporan
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Pelapor</TableHead>
              <TableHead>Jenis</TableHead>
              <TableHead>Keterangan</TableHead>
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
                <TableCell className="capitalize">
                  {item.jenis_laporan?.replace("_", " ")}
                </TableCell>
                <TableCell className="max-w-xs truncate">
                  {item.data_json?.keterangan || item.catatan_operator || "-"}
                </TableCell>
                <TableCell>
                  {new Date(item.created_at).toLocaleDateString("id-ID")}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      item.status === "diverifikasi"
                        ? "default"
                        : item.status === "ditolak"
                          ? "destructive"
                          : "secondary"
                    }
                    className="capitalize"
                  >
                    {item.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-primary cursor-pointer"
                    aria-label="Verifikasi laporan"
                    disabled={item.status === "diverifikasi"}
                    onClick={() => openDialog(item, "diverifikasi")}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive cursor-pointer"
                    aria-label="Tolak laporan"
                    disabled={item.status === "ditolak"}
                    onClick={() => openDialog(item, "ditolak")}
                  >
                    <XCircle className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  Belum ada laporan perubahan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog
        open={!!selected}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {aksi === "diverifikasi" ? "Verifikasi" : "Tolak"} Laporan
            </DialogTitle>
            <DialogDescription>
              {selected?.penduduk?.nama_lengkap} —{" "}
              <span className="capitalize">
                {selected?.jenis_laporan?.replace("_", " ")}
              </span>
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="catatan-operator">Catatan operator (opsional)</Label>
            <Textarea
              id="catatan-operator"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Catatan untuk warga pelapor..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              className="cursor-pointer"
              onClick={() => setSelected(null)}
            >
              Batal
            </Button>
            <Button
              className="cursor-pointer"
              variant={aksi === "ditolak" ? "destructive" : "default"}
              disabled={saving}
              onClick={handleSubmit}
            >
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {aksi === "diverifikasi" ? "Verifikasi" : "Tolak"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
