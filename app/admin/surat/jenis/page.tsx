"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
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
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Loader2, Plus, Trash2 } from "lucide-react";

type JenisSurat = {
  id: number;
  nama_surat: string;
  kode: string;
  syarat: string | null;
  aktif: boolean;
};

const EMPTY_FORM = { nama_surat: "", kode: "", syarat: "", aktif: true };

export default function JenisSuratPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [data, setData] = useState<JenisSurat[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<JenisSurat | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data: rows } = await supabase
      .from("jenis_surat")
      .select("id, nama_surat, kode, syarat, aktif")
      .order("id");
    setData((rows as JenisSurat[]) || []);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleSave = async () => {
    if (!form.nama_surat.trim() || !form.kode.trim()) {
      toast({
        title: "Nama surat dan kode harus diisi",
        variant: "destructive",
      });
      return;
    }
    setSaving(true);
    const payload = {
      nama_surat: form.nama_surat.trim(),
      kode: form.kode.trim().toUpperCase(),
      syarat: form.syarat || null,
      aktif: form.aktif,
    };
    const { error } = editing
      ? await supabase.from("jenis_surat").update(payload).eq("id", editing.id)
      : await supabase
          .from("jenis_surat")
          .insert({ ...payload, template_dokumen: null });

    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Berhasil", description: "Jenis surat tersimpan" });
      setOpen(false);
      setEditing(null);
      setForm(EMPTY_FORM);
      fetchData();
    }
    setSaving(false);
  };

  const handleDelete = async (item: JenisSurat) => {
    if (!confirm(`Hapus jenis surat "${item.nama_surat}"?`)) return;
    const { error } = await supabase
      .from("jenis_surat")
      .delete()
      .eq("id", item.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description:
          "Jenis surat ini kemungkinan sudah dipakai pada permohonan warga.",
        variant: "destructive",
      });
    } else {
      toast({ title: "Jenis surat dihapus" });
      fetchData();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Jenis Surat</h1>
          <p className="text-muted-foreground mt-1">
            Daftar layanan surat yang dapat diajukan warga
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(value) => {
            setOpen(value);
            if (!value) {
              setEditing(null);
              setForm(EMPTY_FORM);
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" /> Tambah Jenis Surat
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit" : "Tambah"} Jenis Surat
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nama-surat">Nama Surat</Label>
                <Input
                  id="nama-surat"
                  placeholder="Surat Keterangan Domisili"
                  value={form.nama_surat}
                  onChange={(e) =>
                    setForm({ ...form, nama_surat: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kode-surat">Kode</Label>
                <Input
                  id="kode-surat"
                  placeholder="SKD"
                  value={form.kode}
                  onChange={(e) => setForm({ ...form, kode: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="syarat-surat">Syarat</Label>
                <Textarea
                  id="syarat-surat"
                  placeholder="Fotokopi KTP, Fotokopi KK, ..."
                  value={form.syarat}
                  onChange={(e) => setForm({ ...form, syarat: e.target.value })}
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
              <TableHead>Nama Surat</TableHead>
              <TableHead>Kode</TableHead>
              <TableHead>Syarat</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.id}>
                <TableCell className="font-medium">{item.nama_surat}</TableCell>
                <TableCell className="font-mono text-xs">{item.kode}</TableCell>
                <TableCell className="max-w-xs truncate">
                  {item.syarat || "-"}
                </TableCell>
                <TableCell>
                  <Badge variant={item.aktif ? "default" : "secondary"}>
                    {item.aktif ? "Aktif" : "Nonaktif"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    aria-label={`Edit ${item.nama_surat}`}
                    onClick={() => {
                      setEditing(item);
                      setForm({
                        nama_surat: item.nama_surat,
                        kode: item.kode,
                        syarat: item.syarat ?? "",
                        aktif: item.aktif,
                      });
                      setOpen(true);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive cursor-pointer"
                    aria-label={`Hapus ${item.nama_surat}`}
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
                  Belum ada jenis surat. Tambahkan dulu agar warga bisa
                  mengajukan permohonan.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
