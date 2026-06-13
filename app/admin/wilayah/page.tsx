"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import { ChevronRight, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

type Dusun = { id: number; nama_dusun: string };
type Rw = { id: number; dusun_id: number; no_rw: string };
type Rt = { id: number; rw_id: number; no_rt: string };
type Mode = "dusun" | "rw" | "rt";

const MODE_LABEL: Record<Mode, string> = {
  dusun: "Dusun",
  rw: "RW",
  rt: "RT",
};

export default function WilayahPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [dusun, setDusun] = useState<Dusun[]>([]);
  const [rw, setRw] = useState<Rw[]>([]);
  const [rt, setRt] = useState<Rt[]>([]);
  const [selectedDusun, setSelectedDusun] = useState<Dusun | null>(null);
  const [selectedRw, setSelectedRw] = useState<Rw | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [mode, setMode] = useState<Mode>("dusun");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  const fetchDusun = useCallback(async () => {
    const { data } = await supabase
      .from("dusun")
      .select("id, nama_dusun")
      .order("id");
    setDusun((data as Dusun[]) || []);
  }, [supabase]);

  const fetchRw = useCallback(
    async (dusunId: number) => {
      const { data } = await supabase
        .from("rw")
        .select("id, dusun_id, no_rw")
        .eq("dusun_id", dusunId)
        .order("no_rw");
      setRw((data as Rw[]) || []);
    },
    [supabase],
  );

  const fetchRt = useCallback(
    async (rwId: number) => {
      const { data } = await supabase
        .from("rt")
        .select("id, rw_id, no_rt")
        .eq("rw_id", rwId)
        .order("no_rt");
      setRt((data as Rt[]) || []);
    },
    [supabase],
  );

  useEffect(() => {
    fetchDusun();
  }, [fetchDusun]);

  const refreshAll = () => {
    fetchDusun();
    if (selectedDusun) fetchRw(selectedDusun.id);
    if (selectedRw) fetchRt(selectedRw.id);
  };

  const openAdd = (newMode: Mode) => {
    setMode(newMode);
    setEditingId(null);
    setInputValue("");
    setOpenDialog(true);
  };

  const openEdit = (newMode: Mode, id: number, currentValue: string) => {
    setMode(newMode);
    setEditingId(id);
    setInputValue(currentValue);
    setOpenDialog(true);
  };

  const handleSave = async () => {
    const value = inputValue.trim();
    if (!value) {
      toast({ title: "Isian tidak boleh kosong", variant: "destructive" });
      return;
    }
    setSaving(true);
    let error = null;
    if (mode === "dusun") {
      ({ error } = editingId
        ? await supabase
            .from("dusun")
            .update({ nama_dusun: value })
            .eq("id", editingId)
        : await supabase.from("dusun").insert({ nama_dusun: value }));
    } else if (mode === "rw" && selectedDusun) {
      ({ error } = editingId
        ? await supabase.from("rw").update({ no_rw: value }).eq("id", editingId)
        : await supabase
            .from("rw")
            .insert({ dusun_id: selectedDusun.id, no_rw: value }));
    } else if (mode === "rt" && selectedRw) {
      ({ error } = editingId
        ? await supabase.from("rt").update({ no_rt: value }).eq("id", editingId)
        : await supabase
            .from("rt")
            .insert({ rw_id: selectedRw.id, no_rt: value }));
    }

    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Berhasil disimpan" });
      setOpenDialog(false);
      setEditingId(null);
      refreshAll();
    }
    setSaving(false);
  };

  const handleDeleteDusun = async (d: Dusun) => {
    if (
      !confirm(
        `Hapus ${d.nama_dusun}? Seluruh RW dan RT di dalamnya ikut terhapus.`,
      )
    )
      return;
    setDeletingKey(`dusun-${d.id}`);

    // Tolak jika masih ada penduduk/KK yang terdaftar di dusun ini
    const [{ count: pendudukCount }, { count: kkCount }] = await Promise.all([
      supabase
        .from("penduduk")
        .select("*", { count: "exact", head: true })
        .eq("dusun_id", d.id),
      supabase
        .from("kartu_keluarga")
        .select("*", { count: "exact", head: true })
        .eq("dusun_id", d.id),
    ]);
    if (pendudukCount || kkCount) {
      toast({
        title: "Tidak dapat menghapus dusun",
        description: `Masih ada ${pendudukCount ?? 0} penduduk dan ${kkCount ?? 0} KK yang terdaftar di dusun ini. Pindahkan dahulu datanya.`,
        variant: "destructive",
      });
      setDeletingKey(null);
      return;
    }

    const { error } = await supabase.from("dusun").delete().eq("id", d.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Dusun dihapus" });
      if (selectedDusun?.id === d.id) {
        setSelectedDusun(null);
        setSelectedRw(null);
        setRw([]);
        setRt([]);
      }
      fetchDusun();
    }
    setDeletingKey(null);
  };

  const handleDeleteRw = async (r: Rw) => {
    if (!confirm(`Hapus RW ${r.no_rw}? Seluruh RT di dalamnya ikut terhapus.`))
      return;
    setDeletingKey(`rw-${r.id}`);
    const { error } = await supabase.from("rw").delete().eq("id", r.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "RW dihapus" });
      if (selectedRw?.id === r.id) {
        setSelectedRw(null);
        setRt([]);
      }
      if (selectedDusun) fetchRw(selectedDusun.id);
    }
    setDeletingKey(null);
  };

  const handleDeleteRt = async (r: Rt) => {
    if (!confirm(`Hapus RT ${r.no_rt}?`)) return;
    setDeletingKey(`rt-${r.id}`);
    const { error } = await supabase.from("rt").delete().eq("id", r.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "RT dihapus" });
      if (selectedRw) fetchRt(selectedRw.id);
    }
    setDeletingKey(null);
  };

  const RowActions = ({
    onEdit,
    onDelete,
    deleting,
    label,
  }: {
    onEdit: () => void;
    onDelete: () => void;
    deleting: boolean;
    label: string;
  }) => (
    <span className="flex items-center gap-0.5 shrink-0">
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 cursor-pointer"
        aria-label={`Ubah ${label}`}
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
      >
        <Pencil className="h-3.5 w-3.5" />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="h-7 w-7 cursor-pointer text-destructive hover:text-destructive"
        aria-label={`Hapus ${label}`}
        disabled={deleting}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        {deleting ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <Trash2 className="h-3.5 w-3.5" />
        )}
      </Button>
    </span>
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Wilayah</h1>
          <p className="text-muted-foreground mt-1">
            Kelola dusun, RW, dan RT. Pilih dusun untuk melihat RW, lalu pilih
            RW untuk melihat RT.
          </p>
        </div>
        <Button onClick={() => openAdd("dusun")} className="cursor-pointer">
          <Plus className="mr-2 h-4 w-4" /> Tambah Dusun
        </Button>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Dusun</CardTitle>
            <CardDescription>{dusun.length} dusun terdaftar</CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {dusun.map((d) => (
              <div
                key={d.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedDusun(d);
                  setSelectedRw(null);
                  setRt([]);
                  fetchRw(d.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedDusun(d);
                    setSelectedRw(null);
                    setRt([]);
                    fetchRw(d.id);
                  }
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary",
                  selectedDusun?.id === d.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-accent",
                )}
              >
                <span className="flex-1 truncate text-left">
                  {d.nama_dusun}
                </span>
                <RowActions
                  label={d.nama_dusun}
                  deleting={deletingKey === `dusun-${d.id}`}
                  onEdit={() => openEdit("dusun", d.id, d.nama_dusun)}
                  onDelete={() => handleDeleteDusun(d)}
                />
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
              </div>
            ))}
            {dusun.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Belum ada dusun.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>RW</CardTitle>
            <CardDescription>
              {selectedDusun
                ? `RW di ${selectedDusun.nama_dusun}`
                : "Pilih dusun terlebih dahulu"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {selectedDusun && (
              <Button
                size="sm"
                variant="outline"
                className="mb-2 cursor-pointer"
                onClick={() => openAdd("rw")}
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Tambah RW
              </Button>
            )}
            {rw.map((r) => (
              <div
                key={r.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setSelectedRw(r);
                  fetchRt(r.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedRw(r);
                    fetchRt(r.id);
                  }
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-1 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-primary",
                  selectedRw?.id === r.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-accent",
                )}
              >
                <span className="flex-1 truncate text-left">RW {r.no_rw}</span>
                <RowActions
                  label={`RW ${r.no_rw}`}
                  deleting={deletingKey === `rw-${r.id}`}
                  onEdit={() => openEdit("rw", r.id, r.no_rw)}
                  onDelete={() => handleDeleteRw(r)}
                />
                <ChevronRight className="h-4 w-4 shrink-0" aria-hidden />
              </div>
            ))}
            {selectedDusun && rw.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Belum ada RW di dusun ini.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>RT</CardTitle>
            <CardDescription>
              {selectedRw
                ? `RT di RW ${selectedRw.no_rw}`
                : "Pilih RW terlebih dahulu"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-1">
            {selectedRw && (
              <Button
                size="sm"
                variant="outline"
                className="mb-2 cursor-pointer"
                onClick={() => openAdd("rt")}
              >
                <Plus className="mr-1 h-3.5 w-3.5" /> Tambah RT
              </Button>
            )}
            {rt.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-1 rounded-lg px-3 py-2 text-sm font-medium border"
              >
                <span className="flex-1 truncate">RT {r.no_rt}</span>
                <RowActions
                  label={`RT ${r.no_rt}`}
                  deleting={deletingKey === `rt-${r.id}`}
                  onEdit={() => openEdit("rt", r.id, r.no_rt)}
                  onDelete={() => handleDeleteRt(r)}
                />
              </div>
            ))}
            {selectedRw && rt.length === 0 && (
              <p className="text-sm text-muted-foreground py-4 text-center">
                Belum ada RT di RW ini.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingId ? "Ubah" : "Tambah"} {MODE_LABEL[mode]}
              {!editingId && mode === "rw"
                ? ` di ${selectedDusun?.nama_dusun ?? ""}`
                : ""}
              {!editingId && mode === "rt"
                ? ` di RW ${selectedRw?.no_rw ?? ""}`
                : ""}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="wilayah-input">
              {mode === "dusun"
                ? "Nama Dusun"
                : mode === "rw"
                  ? "Nomor RW"
                  : "Nomor RT"}
            </Label>
            <Input
              id="wilayah-input"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={mode === "dusun" ? "Dusun Mekar" : "001"}
            />
          </div>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="cursor-pointer"
          >
            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Simpan
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
