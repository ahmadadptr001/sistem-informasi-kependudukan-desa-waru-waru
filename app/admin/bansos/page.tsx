"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";

type Bansos = {
  id: string;
  penduduk_id: string;
  program: string;
  tahun: number | null;
  status_penerima: string;
  keterangan: string | null;
  penduduk: { nik: string; nama_lengkap: string } | null;
};

type PendudukOption = { id: string; nik: string; nama_lengkap: string };

const EMPTY_FORM = {
  penduduk_id: "",
  program: "",
  tahun: String(new Date().getFullYear()),
  status_penerima: "Aktif",
  keterangan: "",
};

export default function BansosPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [data, setData] = useState<Bansos[]>([]);
  const [pendudukList, setPendudukList] = useState<PendudukOption[]>([]);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState<Bansos | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const fetchData = useCallback(async () => {
    const { data: rows } = await supabase
      .from("bantuan_sosial")
      .select("*, penduduk(nik, nama_lengkap)")
      .order("created_at", { ascending: false });
    setData((rows as Bansos[]) || []);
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
  }, [supabase, fetchData]);

  const handleSave = async () => {
    if (!form.penduduk_id || !form.program.trim()) {
      toast({
        title: "Penduduk dan program harus diisi",
        variant: "destructive",
      });
      return;
    }
    const tahun = parseInt(form.tahun, 10);
    if (Number.isNaN(tahun) || tahun < 2000 || tahun > 2100) {
      toast({ title: "Tahun tidak valid", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload = {
      penduduk_id: form.penduduk_id,
      program: form.program.trim(),
      tahun,
      status_penerima: form.status_penerima,
      keterangan: form.keterangan || null,
    };
    const { error } = editing
      ? await supabase
          .from("bantuan_sosial")
          .update(payload)
          .eq("id", editing.id)
      : await supabase.from("bantuan_sosial").insert(payload);
    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Berhasil",
        description: editing
          ? "Data penerima diperbarui"
          : "Penerima bansos ditambahkan",
      });
      setOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      fetchData();
    }
    setSaving(false);
  };

  const openEdit = (item: Bansos) => {
    setEditing(item);
    setForm({
      penduduk_id: item.penduduk_id,
      program: item.program,
      tahun: String(item.tahun ?? new Date().getFullYear()),
      status_penerima: item.status_penerima,
      keterangan: item.keterangan ?? "",
    });
    setOpen(true);
  };

  const handleDelete = async (item: Bansos) => {
    if (
      !confirm(
        `Hapus data bansos ${item.program} untuk ${item.penduduk?.nama_lengkap ?? "penduduk ini"}?`,
      )
    )
      return;
    const { error } = await supabase
      .from("bantuan_sosial")
      .delete()
      .eq("id", item.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Data bansos dihapus" });
      fetchData();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Bantuan Sosial</h1>
          <p className="text-muted-foreground mt-1">
            Kelola data penerima PKH, BPNT, BLT, dan program lainnya
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(o) => {
            setOpen(o);
            if (!o) {
              setEditing(null);
              setForm(EMPTY_FORM);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" /> Tambah Penerima
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Ubah Data Penerima" : "Tambah Penerima Bansos"}
              </DialogTitle>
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
                <Label htmlFor="program-bansos">Program</Label>
                <Input
                  id="program-bansos"
                  value={form.program}
                  onChange={(e) => setForm({ ...form, program: e.target.value })}
                  placeholder="PKH / BPNT / BLT"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="tahun-bansos">Tahun</Label>
                <Input
                  id="tahun-bansos"
                  type="number"
                  inputMode="numeric"
                  value={form.tahun}
                  onChange={(e) => setForm({ ...form, tahun: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={form.status_penerima}
                  onValueChange={(v) =>
                    setForm({ ...form, status_penerima: v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Aktif">Aktif</SelectItem>
                    <SelectItem value="Non Aktif">Non Aktif</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ket-bansos">Keterangan</Label>
                <Input
                  id="ket-bansos"
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                />
              </div>
              <Button
                onClick={handleSave}
                disabled={saving}
                className="w-full cursor-pointer"
              >
                {saving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                Simpan
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nama Penduduk</TableHead>
              <TableHead>Program</TableHead>
              <TableHead>Tahun</TableHead>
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
                <TableCell>{item.program}</TableCell>
                <TableCell>{item.tahun ?? "-"}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      item.status_penerima === "Aktif" ? "default" : "secondary"
                    }
                  >
                    {item.status_penerima}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    aria-label="Ubah data bansos"
                    onClick={() => openEdit(item)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive cursor-pointer"
                    aria-label="Hapus data bansos"
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {data.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="py-10 text-center text-muted-foreground"
                >
                  Belum ada data penerima bantuan sosial.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
