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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { PageBanner } from "@/components/layout/PageBanner";
import { DESA_IMAGES } from "@/lib/images";
import { Loader2, Megaphone, TicketCheck } from "lucide-react";

type Antrian = {
  id: string;
  no_antrian: number;
  layanan: string;
  nama_warga: string | null;
  status: "menunggu" | "dipanggil" | "selesai" | "batal";
  created_at: string;
};

const LAYANAN_OPTIONS = [
  { value: "umum", label: "Layanan Umum" },
  { value: "surat", label: "Pengajuan Surat" },
  { value: "adminduk", label: "Administrasi Kependudukan" },
];

const startOfToday = () => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return now.toISOString();
};

export default function AntrianPage() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [nama, setNama] = useState("");
  const [layanan, setLayanan] = useState("umum");
  const [loading, setLoading] = useState(false);
  const [nomorSaya, setNomorSaya] = useState<number | null>(null);
  const [antrianList, setAntrianList] = useState<Antrian[]>([]);

  const fetchAntrian = useCallback(async () => {
    const { data } = await supabase
      .from("antrian")
      .select("*")
      .gte("created_at", startOfToday())
      .order("no_antrian", { ascending: true });
    setAntrianList((data as Antrian[]) || []);
  }, [supabase]);

  useEffect(() => {
    fetchAntrian();
    const channel = supabase
      .channel("antrian_changes")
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

  const ambilAntrian = async () => {
    if (!nama.trim()) {
      toast({ title: "Nama harus diisi", variant: "destructive" });
      return;
    }
    setLoading(true);
    // Nomor antrian di-reset setiap hari
    const { data: last } = await supabase
      .from("antrian")
      .select("no_antrian")
      .gte("created_at", startOfToday())
      .order("no_antrian", { ascending: false })
      .limit(1)
      .maybeSingle();
    const nextNumber = (last?.no_antrian || 0) + 1;
    const { error } = await supabase.from("antrian").insert({
      no_antrian: nextNumber,
      layanan,
      nama_warga: nama.trim(),
      status: "menunggu",
    });
    if (error) {
      toast({
        title: "Gagal mengambil antrian",
        description: error.message,
        variant: "destructive",
      });
    } else {
      setNomorSaya(nextNumber);
      toast({
        title: "Berhasil",
        description: `Nomor antrian Anda: ${nextNumber}`,
      });
      setNama("");
      fetchAntrian();
    }
    setLoading(false);
  };

  const dipanggil = antrianList.filter((a) => a.status === "dipanggil");
  const menunggu = antrianList.filter((a) => a.status === "menunggu");

  return (
    <>
    <PageBanner
      eyebrow="Pelayanan"
      title="Antrian Online"
      description="Ambil nomor antrian pelayanan kantor desa dari rumah. Nomor antrian berlaku untuk hari ini."
      image={DESA_IMAGES.pelayanan}
    />
    <div className="container max-w-5xl py-12">

      {dipanggil.length > 0 && (
        <Card className="mb-6 border-primary/40 bg-primary/5">
          <CardContent className="p-5 flex items-center gap-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-foreground">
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

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ambil Antrian</CardTitle>
            <CardDescription>
              Isi nama dan pilih layanan yang dibutuhkan
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nama-antrian">Nama Lengkap</Label>
              <Input
                id="nama-antrian"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Masukkan nama Anda"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="layanan-antrian">Jenis Layanan</Label>
              <Select value={layanan} onValueChange={setLayanan}>
                <SelectTrigger id="layanan-antrian">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {LAYANAN_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={ambilAntrian}
              disabled={loading}
              className="w-full cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Memproses...
                </>
              ) : (
                "Ambil Nomor Antrian"
              )}
            </Button>
            {nomorSaya !== null && (
              <div className="rounded-lg border border-primary/40 bg-primary/5 p-4 flex items-center gap-3">
                <TicketCheck className="h-6 w-6 text-primary" aria-hidden />
                <p className="text-sm">
                  Nomor antrian Anda hari ini:{" "}
                  <span className="font-bold text-lg text-primary">
                    #{nomorSaya}
                  </span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Daftar Tunggu Hari Ini</CardTitle>
            <CardDescription>
              {menunggu.length} antrian sedang menunggu
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-80 overflow-y-auto">
              {menunggu.map((a) => (
                <div
                  key={a.id}
                  className="flex items-center justify-between gap-3 border-b py-2.5 last:border-0"
                >
                  <span className="font-bold tabular-nums text-primary">
                    #{a.no_antrian}
                  </span>
                  <span className="flex-1 truncate">{a.nama_warga}</span>
                  <Badge variant="secondary" className="capitalize">
                    {LAYANAN_OPTIONS.find((o) => o.value === a.layanan)?.label ??
                      a.layanan}
                  </Badge>
                </div>
              ))}
              {menunggu.length === 0 && (
                <p className="text-muted-foreground text-sm py-6 text-center">
                  Belum ada antrian hari ini.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
    </>
  );
}
