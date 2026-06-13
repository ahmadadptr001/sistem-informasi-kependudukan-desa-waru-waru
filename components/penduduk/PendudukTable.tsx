"use client";

import { useMemo, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Edit, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";

type PendudukRow = {
  id: string;
  nik: string;
  nama_lengkap: string;
  jenis_kelamin: "L" | "P" | null;
  status_tinggal: string | null;
  dusun?: { nama_dusun: string } | null;
};

export function PendudukTable({ data }: { data: PendudukRow[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter(
      (p) =>
        p.nama_lengkap.toLowerCase().includes(q) || p.nik.includes(q),
    );
  }, [data, query]);

  const handleDelete = async (id: string, nama: string) => {
    if (!confirm(`Yakin ingin menghapus penduduk ${nama}?`)) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/penduduk/${id}`, { method: "DELETE" });
      const result = await res.json();
      if (res.ok) {
        toast({
          title: "Berhasil",
          description: "Data penduduk berhasil dihapus",
        });
        router.refresh();
      } else {
        toast({
          title: "Gagal",
          description: result.error || "Terjadi kesalahan",
          variant: "destructive",
        });
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="relative max-w-sm">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama atau NIK..."
          className="pl-9"
          aria-label="Cari penduduk"
        />
      </div>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>NIK</TableHead>
              <TableHead>Nama Lengkap</TableHead>
              <TableHead>Jenis Kelamin</TableHead>
              <TableHead>Dusun</TableHead>
              <TableHead>Status Tinggal</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-mono text-xs">{p.nik}</TableCell>
                <TableCell className="font-medium">{p.nama_lengkap}</TableCell>
                <TableCell>
                  {p.jenis_kelamin === "L"
                    ? "Laki-laki"
                    : p.jenis_kelamin === "P"
                      ? "Perempuan"
                      : "-"}
                </TableCell>
                <TableCell>{p.dusun?.nama_dusun || "-"}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      p.status_tinggal === "Tetap" ? "default" : "secondary"
                    }
                  >
                    {p.status_tinggal ?? "-"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-1">
                  <Link href={`/admin/penduduk/${p.id}/edit`}>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="cursor-pointer"
                      aria-label={`Edit ${p.nama_lengkap}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive cursor-pointer"
                    aria-label={`Hapus ${p.nama_lengkap}`}
                    disabled={deletingId === p.id}
                    onClick={() => handleDelete(p.id, p.nama_lengkap)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="py-10 text-center text-muted-foreground"
                >
                  {data.length === 0
                    ? "Belum ada data penduduk."
                    : "Tidak ada hasil yang cocok dengan pencarian."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
