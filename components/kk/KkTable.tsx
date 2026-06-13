"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ui/use-toast";
import { useRouter } from "next/navigation";

type KkRow = {
  no_kk: string;
  alamat: string | null;
  kepala?: { nama_lengkap: string } | null;
  dusun?: { nama_dusun: string } | null;
};

export function KkTable({ data }: { data: KkRow[] }) {
  const { toast } = useToast();
  const router = useRouter();
  const [deletingNoKk, setDeletingNoKk] = useState<string | null>(null);

  const handleDelete = async (no_kk: string) => {
    if (!confirm(`Yakin ingin menghapus KK ${no_kk}?`)) return;
    setDeletingNoKk(no_kk);
    try {
      const res = await fetch(`/api/kk/${no_kk}`, { method: "DELETE" });
      if (res.ok) {
        toast({ title: "Berhasil", description: "Kartu keluarga dihapus" });
        router.refresh();
      } else {
        const err = await res.json();
        toast({
          title: "Gagal",
          description: err.error,
          variant: "destructive",
        });
      }
    } finally {
      setDeletingNoKk(null);
    }
  };

  return (
    <div className="rounded-md border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>No KK</TableHead>
            <TableHead>Kepala Keluarga</TableHead>
            <TableHead>Alamat</TableHead>
            <TableHead>Dusun</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((kk) => (
            <TableRow key={kk.no_kk}>
              <TableCell className="font-mono text-xs">{kk.no_kk}</TableCell>
              <TableCell className="font-medium">
                {kk.kepala?.nama_lengkap || "-"}
              </TableCell>
              <TableCell>{kk.alamat || "-"}</TableCell>
              <TableCell>{kk.dusun?.nama_dusun || "-"}</TableCell>
              <TableCell className="text-right space-x-1">
                <Link href={`/admin/kk/${kk.no_kk}/edit`}>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="cursor-pointer"
                    aria-label={`Edit KK ${kk.no_kk}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive cursor-pointer"
                  aria-label={`Hapus KK ${kk.no_kk}`}
                  disabled={deletingNoKk === kk.no_kk}
                  onClick={() => handleDelete(kk.no_kk)}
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
                Belum ada data kartu keluarga.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
