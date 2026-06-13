"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { ArrowLeft, Loader2, Pencil, Plus, Tag, Trash2 } from "lucide-react";

type Kategori = { id: string; nama: string };

export default function KategoriBeritaPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [list, setList] = useState<Kategori[]>([]);
  const [loading, setLoading] = useState(true);
  const [nama, setNama] = useState("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Kategori | null>(null);
  const [editNama, setEditNama] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from("kategori_berita")
      .select("id, nama")
      .order("nama");
    setList((data as Kategori[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAdd = async () => {
    const value = nama.trim();
    if (!value) {
      toast({ title: "Nama kategori wajib diisi", variant: "destructive" });
      return;
    }
    setAdding(true);
    const { error } = await supabase
      .from("kategori_berita")
      .insert({ nama: value });
    if (error) {
      toast({
        title: "Gagal menambah kategori",
        description: error.message.includes("duplicate")
          ? "Kategori dengan nama itu sudah ada."
          : error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Kategori ditambahkan" });
      setNama("");
      fetchData();
    }
    setAdding(false);
  };

  const handleEdit = async () => {
    if (!editing) return;
    const value = editNama.trim();
    if (!value) return;
    setSavingEdit(true);
    const { error } = await supabase
      .from("kategori_berita")
      .update({ nama: value })
      .eq("id", editing.id);
    if (error) {
      toast({
        title: "Gagal mengubah kategori",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Kategori diperbarui" });
      setEditing(null);
      fetchData();
    }
    setSavingEdit(false);
  };

  const handleDelete = async (k: Kategori) => {
    if (
      !confirm(
        `Hapus kategori "${k.nama}"? Berita lama yang memakai kategori ini tetap tersimpan.`,
      )
    )
      return;
    setBusyId(k.id);
    const { error } = await supabase
      .from("kategori_berita")
      .delete()
      .eq("id", k.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Kategori dihapus" });
      fetchData();
    }
    setBusyId(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <Link href="/admin/berita">
          <Button variant="ghost" size="sm" className="mb-2 -ml-2 cursor-pointer">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Berita
          </Button>
        </Link>
        <h1 className="text-3xl font-bold">Kategori Berita</h1>
        <p className="text-muted-foreground mt-1">
          Kelola daftar kategori yang dapat dipilih saat menulis berita.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tambah Kategori</CardTitle>
          <CardDescription>
            Masukkan nama kategori baru, mis. &ldquo;Pariwisata&rdquo;.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-2">
            <div className="flex-1 space-y-2">
              <Label htmlFor="nama-kategori">Nama Kategori</Label>
              <Input
                id="nama-kategori"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAdd();
                  }
                }}
                placeholder="Nama kategori"
              />
            </div>
            <Button
              onClick={handleAdd}
              disabled={adding}
              className="cursor-pointer"
            >
              {adding ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Tambah
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Kategori</CardTitle>
          <CardDescription>{list.length} kategori</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : list.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Belum ada kategori.
            </p>
          ) : (
            <ul className="divide-y">
              {list.map((k) => (
                <li
                  key={k.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <span className="flex items-center gap-2 font-medium">
                    <Tag className="h-4 w-4 text-primary" aria-hidden />
                    {k.nama}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 cursor-pointer"
                      aria-label={`Ubah ${k.nama}`}
                      onClick={() => {
                        setEditing(k);
                        setEditNama(k.nama);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 cursor-pointer text-destructive hover:text-destructive"
                      aria-label={`Hapus ${k.nama}`}
                      disabled={busyId === k.id}
                      onClick={() => handleDelete(k)}
                    >
                      {busyId === k.id ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Trash2 className="h-4 w-4" />
                      )}
                    </Button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ubah Kategori</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="edit-kategori">Nama Kategori</Label>
            <Input
              id="edit-kategori"
              value={editNama}
              onChange={(e) => setEditNama(e.target.value)}
            />
          </div>
          <Button
            onClick={handleEdit}
            disabled={savingEdit}
            className="cursor-pointer"
          >
            {savingEdit ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Simpan
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
