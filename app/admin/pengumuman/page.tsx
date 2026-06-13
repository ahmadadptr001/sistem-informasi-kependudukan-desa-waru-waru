"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { Edit, Loader2, Plus, Trash2 } from "lucide-react";

type Pengumuman = {
  id: string;
  judul: string;
  isi: string | null;
  published_at: string;
};

export default function PengumumanAdmin() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [data, setData] = useState<Pengumuman[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Pengumuman | null>(null);
  const [form, setForm] = useState({ judul: "", isi: "" });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    const { data: rows } = await supabase
      .from("pengumuman")
      .select("id, judul, isi, published_at")
      .order("published_at", { ascending: false });
    setData((rows as Pengumuman[]) || []);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const resetForm = () => {
    setEditing(null);
    setForm({ judul: "", isi: "" });
  };

  const handleSave = async () => {
    if (!form.judul.trim()) {
      toast({ title: "Judul harus diisi", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload = { judul: form.judul.trim(), isi: form.isi };
    const { error } = editing
      ? await supabase.from("pengumuman").update(payload).eq("id", editing.id)
      : await supabase
          .from("pengumuman")
          .insert({ ...payload, published_at: new Date().toISOString() });

    if (error) {
      toast({
        title: "Gagal menyimpan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Berhasil", description: "Pengumuman tersimpan" });
      setOpen(false);
      resetForm();
      fetchData();
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Hapus pengumuman ini?")) return;
    const { error } = await supabase.from("pengumuman").delete().eq("id", id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Pengumuman dihapus" });
      fetchData();
    }
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Pengumuman</h1>
          <p className="text-muted-foreground mt-1">
            Informasi yang tampil di situs publik desa
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(value) => {
            setOpen(value);
            if (!value) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" /> Tambah Pengumuman
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit" : "Tambah"} Pengumuman
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="judul-pengumuman">Judul</Label>
                <Input
                  id="judul-pengumuman"
                  placeholder="Judul pengumuman"
                  value={form.judul}
                  onChange={(e) => setForm({ ...form, judul: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="isi-pengumuman">Isi</Label>
                <Textarea
                  id="isi-pengumuman"
                  rows={6}
                  placeholder="Isi pengumuman"
                  value={form.isi}
                  onChange={(e) => setForm({ ...form, isi: e.target.value })}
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

      <div className="space-y-3">
        {data.map((p) => (
          <Card key={p.id}>
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold">{p.judul}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(p.published_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    aria-label={`Edit ${p.judul}`}
                    onClick={() => {
                      setEditing(p);
                      setForm({ judul: p.judul, isi: p.isi ?? "" });
                      setOpen(true);
                    }}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive cursor-pointer"
                    aria-label={`Hapus ${p.judul}`}
                    onClick={() => handleDelete(p.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <p className="mt-3 text-sm text-muted-foreground whitespace-pre-line line-clamp-4">
                {p.isi}
              </p>
            </CardContent>
          </Card>
        ))}
        {data.length === 0 && (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Belum ada pengumuman. Klik &ldquo;Tambah Pengumuman&rdquo; untuk
              membuat yang pertama.
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
