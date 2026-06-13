"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import {
  Eye,
  Loader2,
  Newspaper,
  Pencil,
  Plus,
  Tags,
  Trash2,
} from "lucide-react";

type Berita = {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  status: "draft" | "publikasi";
  dilihat: number;
  published_at: string | null;
  created_at: string;
};

export default function AdminBeritaPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [list, setList] = useState<Berita[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    const { data } = await supabase
      .from("berita")
      .select("id, judul, slug, kategori, status, dilihat, published_at, created_at")
      .order("created_at", { ascending: false });
    setList((data as Berita[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleDelete = async (item: Berita) => {
    if (!confirm(`Hapus berita "${item.judul}"?`)) return;
    setDeletingId(item.id);
    const { error } = await supabase.from("berita").delete().eq("id", item.id);
    if (error) {
      toast({
        title: "Gagal menghapus",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({ title: "Berita dihapus" });
      fetchData();
    }
    setDeletingId(null);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Berita</h1>
          <p className="text-muted-foreground mt-1">
            Kelola artikel berita desa. Hanya berita berstatus publikasi yang
            tampil di situs publik.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/berita/kategori">
            <Button variant="outline" className="cursor-pointer">
              <Tags className="mr-2 h-4 w-4" /> Kelola Kategori
            </Button>
          </Link>
          <Link href="/admin/berita/tambah">
            <Button className="cursor-pointer">
              <Plus className="mr-2 h-4 w-4" /> Tulis Berita
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Judul</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Dilihat</TableHead>
                  <TableHead>Tanggal</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="font-medium max-w-xs truncate">
                      {b.judul}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{b.kategori}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={b.status === "publikasi" ? "default" : "outline"}
                      >
                        {b.status === "publikasi" ? "Publikasi" : "Draf"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {b.dilihat.toLocaleString("id-ID")}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {new Date(
                        b.published_at || b.created_at,
                      ).toLocaleDateString("id-ID")}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {b.status === "publikasi" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="cursor-pointer"
                            aria-label="Lihat di situs"
                            onClick={() =>
                              window.open(`/berita/${b.slug}`, "_blank")
                            }
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        )}
                        <Link href={`/admin/berita/${b.id}/edit`}>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="cursor-pointer"
                            aria-label="Ubah berita"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="cursor-pointer text-destructive hover:text-destructive"
                          aria-label="Hapus berita"
                          disabled={deletingId === b.id}
                          onClick={() => handleDelete(b)}
                        >
                          {deletingId === b.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {list.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-12 text-center text-muted-foreground"
                    >
                      <Newspaper
                        className="h-8 w-8 mx-auto mb-2 opacity-40"
                        aria-hidden
                      />
                      Belum ada berita. Klik &ldquo;Tulis Berita&rdquo; untuk
                      memulai.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
