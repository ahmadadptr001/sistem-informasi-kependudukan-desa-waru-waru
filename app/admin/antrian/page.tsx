"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { useToast } from "@/components/ui/use-toast";
import { Loader2, Megaphone, Ticket, Trash2 } from "lucide-react";

type AntrianStatus = "menunggu" | "dipanggil" | "selesai" | "batal";
type Antrian = {
  id: string;
  no_antrian: number;
  layanan: string;
  nama_warga: string | null;
  status: AntrianStatus;
  created_at: string;
};

const LAYANAN_LABEL: Record<string, string> = {
  umum: "Layanan Umum",
  surat: "Pengajuan Surat",
  adminduk: "Administrasi Kependudukan",
};

const STATUS_OPTIONS: { value: AntrianStatus; label: string }[] = [
  { value: "menunggu", label: "Belum dipanggil" },
  { value: "dipanggil", label: "Sedang dilayani" },
  { value: "selesai", label: "Selesai" },
  { value: "batal", label: "Batal" },
];

const startOfToday = () => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString();
};

export default function AdminAntrianPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [list, setList] = useState<Antrian[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  const fetchAntrian = useCallback(async () => {
    const { data } = await supabase
      .from("antrian")
      .select("*")
      .gte("created_at", startOfToday())
      .order("no_antrian", { ascending: true });
    setList((data as Antrian[]) || []);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    fetchAntrian();
    const channel = supabase
      .channel("antrian_admin")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "antrian" },
        () => fetchAntrian(),
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchAntrian]);

  const changeStatus = async (item: Antrian, status: AntrianStatus) => {
    const previous = item.status;
    // Optimistic update: ubah UI lebih dulu tanpa menunggu database.
    setList((cur) =>
      cur.map((a) => (a.id === item.id ? { ...a, status } : a)),
    );
    const { error } = await supabase
      .from("antrian")
      .update({ status })
      .eq("id", item.id);
    if (error) {
      // Kembalikan ke status semula bila gagal.
      setList((cur) =>
        cur.map((a) =>
          a.id === item.id ? { ...a, status: previous } : a,
        ),
      );
      toast({
        title: "Gagal memperbarui status",
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (item: Antrian) => {
    if (!confirm(`Hapus antrian #${item.no_antrian} (${item.nama_warga ?? "-"})?`))
      return;
    setBusyId(item.id);
    const res = await fetch(`/api/admin/antrian/${item.id}`, {
      method: "DELETE",
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      toast({
        title: "Gagal menghapus antrian",
        description: json.error,
        variant: "destructive",
      });
    } else {
      toast({ title: "Antrian dihapus" });
      fetchAntrian();
    }
    setBusyId(null);
  };

  const dipanggil = list.filter((a) => a.status === "dipanggil");
  const menunggu = list.filter((a) => a.status === "menunggu");
  const selesai = list.filter((a) => a.status === "selesai");
  const layananLabel = (v: string) => LAYANAN_LABEL[v] ?? v;

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Antrian Pelayanan</h1>
        <p className="text-muted-foreground mt-1">
          Atur status tiap antrian hari ini. Perubahan status langsung tampil di
          layar antrian publik.
        </p>
      </div>

      {/* Ringkasan */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Belum dipanggil</p>
            <p className="text-3xl font-bold tabular-nums">{menunggu.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Sedang dilayani</p>
            <p className="text-3xl font-bold tabular-nums">{dipanggil.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Selesai</p>
            <p className="text-3xl font-bold tabular-nums">{selesai.length}</p>
          </CardContent>
        </Card>
      </div>

      {/* Sedang dilayani */}
      {dipanggil.length > 0 && (
        <Card className="border-primary/40 bg-primary/5">
          <CardContent className="p-5 flex items-center gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Megaphone className="h-5 w-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm text-muted-foreground">Sedang dilayani</p>
              <p className="font-bold text-lg">
                {dipanggil
                  .map((a) => `#${a.no_antrian} ${a.nama_warga ?? ""}`)
                  .join(", ")}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Daftar antrian hari ini */}
      <Card>
        <CardHeader>
          <CardTitle>Antrian Hari Ini</CardTitle>
          <CardDescription>{list.length} antrian tercatat</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : list.length === 0 ? (
            <div className="py-10 text-center text-muted-foreground">
              <Ticket className="h-8 w-8 mx-auto mb-2 opacity-40" aria-hidden />
              Belum ada antrian hari ini.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-16">No.</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Layanan</TableHead>
                  <TableHead className="w-48">Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((a) => (
                  <TableRow
                    key={a.id}
                    className={a.status === "dipanggil" ? "bg-primary/5" : ""}
                  >
                    <TableCell className="font-bold tabular-nums text-primary">
                      #{a.no_antrian}
                    </TableCell>
                    <TableCell className="font-medium">
                      {a.nama_warga ?? "-"}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {layananLabel(a.layanan)}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={a.status}
                        onValueChange={(v) =>
                          changeStatus(a, v as AntrianStatus)
                        }
                        disabled={busyId === a.id}
                      >
                        <SelectTrigger
                          className="w-44"
                          aria-label={`Status antrian #${a.no_antrian}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {STATUS_OPTIONS.map((o) => (
                            <SelectItem key={o.value} value={o.value}>
                              {o.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="cursor-pointer text-destructive hover:text-destructive"
                        aria-label={`Hapus antrian #${a.no_antrian}`}
                        disabled={busyId === a.id}
                        onClick={() => handleDelete(a)}
                      >
                        {busyId === a.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
