"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from "lucide-react";

type Laporan = {
  id: string;
  jenis_laporan: string;
  status: string;
  catatan_operator: string | null;
  created_at: string;
  data_json: { keterangan?: string } | null;
};

const JENIS_OPTIONS = [
  { value: "kelahiran", label: "Kelahiran" },
  { value: "kematian", label: "Kematian" },
  { value: "pindah", label: "Pindah Domisili" },
  { value: "perubahan_data", label: "Perubahan Data" },
];

export default function LaporanPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [pendudukId, setPendudukId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [riwayat, setRiwayat] = useState<Laporan[]>([]);
  const [form, setForm] = useState({ jenis_laporan: "", keterangan: "" });

  const fetchRiwayat = useCallback(
    async (pid: string) => {
      const { data } = await supabase
        .from("laporan_perubahan")
        .select("id, jenis_laporan, status, catatan_operator, created_at, data_json")
        .eq("penduduk_id", pid)
        .order("created_at", { ascending: false });
      setRiwayat((data as Laporan[]) || []);
    },
    [supabase],
  );

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase
        .from("profiles")
        .select("penduduk_id")
        .eq("id", user.id)
        .single()
        .then(({ data }) => {
          if (data?.penduduk_id) {
            setPendudukId(data.penduduk_id);
            fetchRiwayat(data.penduduk_id);
          }
        });
    });
  }, [supabase, fetchRiwayat]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendudukId) {
      toast({
        title: "Akun belum terhubung dengan data penduduk",
        description: "Silakan hubungi operator desa.",
        variant: "destructive",
      });
      return;
    }
    if (!form.jenis_laporan) {
      toast({ title: "Pilih jenis laporan dahulu", variant: "destructive" });
      return;
    }
    if (!form.keterangan.trim()) {
      toast({ title: "Keterangan harus diisi", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("laporan_perubahan").insert({
      penduduk_id: pendudukId,
      jenis_laporan: form.jenis_laporan,
      data_json: { keterangan: form.keterangan.trim() },
      status: "menunggu",
    });
    if (error) {
      toast({
        title: "Gagal mengirim laporan",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Laporan terkirim",
        description: "Operator desa akan memverifikasi laporan Anda.",
      });
      setForm({ jenis_laporan: "", keterangan: "" });
      fetchRiwayat(pendudukId);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Laporan Perubahan Data</h1>
        <p className="text-muted-foreground mt-1">
          Laporkan kelahiran, kematian, pindah domisili, atau perubahan data
          keluarga
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Buat Laporan</CardTitle>
            <CardDescription>
              Laporan akan diverifikasi oleh operator desa
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Jenis Laporan</Label>
                <Select
                  value={form.jenis_laporan || undefined}
                  onValueChange={(v) => setForm({ ...form, jenis_laporan: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis laporan" />
                  </SelectTrigger>
                  <SelectContent>
                    {JENIS_OPTIONS.map((j) => (
                      <SelectItem key={j.value} value={j.value}>
                        {j.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="keterangan-laporan">Keterangan</Label>
                <Textarea
                  id="keterangan-laporan"
                  rows={4}
                  placeholder="Jelaskan detail kejadian/perubahan..."
                  value={form.keterangan}
                  onChange={(e) =>
                    setForm({ ...form, keterangan: e.target.value })
                  }
                />
              </div>
              <Button
                type="submit"
                disabled={loading || !pendudukId}
                className="w-full cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Mengirim...
                  </>
                ) : (
                  "Kirim Laporan"
                )}
              </Button>
              {!pendudukId && (
                <p className="text-xs text-destructive">
                  Akun Anda belum terhubung dengan data penduduk. Hubungi
                  operator desa.
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Riwayat Laporan</CardTitle>
            <CardDescription>{riwayat.length} laporan tercatat</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-[420px] overflow-y-auto">
              {riwayat.map((r) => (
                <div key={r.id} className="border-b py-3 last:border-0">
                  <div className="flex justify-between items-center gap-3">
                    <span className="font-semibold capitalize">
                      {r.jenis_laporan.replace("_", " ")}
                    </span>
                    <Badge
                      variant={
                        r.status === "diverifikasi"
                          ? "default"
                          : r.status === "ditolak"
                            ? "destructive"
                            : "secondary"
                      }
                      className="capitalize shrink-0"
                    >
                      {r.status}
                    </Badge>
                  </div>
                  {r.data_json?.keterangan && (
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">
                      {r.data_json.keterangan}
                    </p>
                  )}
                  {r.catatan_operator && (
                    <p className="text-xs mt-1">
                      <span className="font-medium">Catatan operator:</span>{" "}
                      {r.catatan_operator}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(r.created_at).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ))}
              {riwayat.length === 0 && (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  Belum ada laporan.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
