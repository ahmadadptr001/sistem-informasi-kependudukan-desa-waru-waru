"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

type JenisSurat = { id: number; nama_surat: string; syarat: string | null };
type Permohonan = {
  id: string;
  status: string;
  tujuan: string | null;
  created_at: string;
  jenis_surat: { nama_surat: string } | null;
};

const STATUS_VARIANT: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  menunggu: "secondary",
  diproses: "outline",
  disetujui: "default",
  ditolak: "destructive",
};

export default function SuratWarga() {
  const supabase = useMemo(() => createClient(), []);
  const { toast } = useToast();
  const [jenisSurat, setJenisSurat] = useState<JenisSurat[]>([]);
  const [pendudukId, setPendudukId] = useState<string | null>(null);
  const [riwayat, setRiwayat] = useState<Permohonan[]>([]);
  const [form, setForm] = useState({
    jenis_surat_id: "",
    tujuan: "",
    keterangan: "",
  });
  const [loading, setLoading] = useState(false);

  const fetchRiwayat = useCallback(
    async (pid: string) => {
      const { data } = await supabase
        .from("permohonan_surat")
        .select("id, status, tujuan, created_at, jenis_surat(nama_surat)")
        .eq("penduduk_id", pid)
        .order("created_at", { ascending: false });
      setRiwayat((data as unknown as Permohonan[]) || []);
    },
    [supabase],
  );

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("penduduk_id")
          .eq("id", user.id)
          .single();
        if (profile?.penduduk_id) {
          setPendudukId(profile.penduduk_id);
          fetchRiwayat(profile.penduduk_id);
        }
      }
      const { data: jenis } = await supabase
        .from("jenis_surat")
        .select("id, nama_surat, syarat")
        .eq("aktif", true)
        .order("nama_surat");
      setJenisSurat((jenis as JenisSurat[]) || []);
    };
    init();
  }, [supabase, fetchRiwayat]);

  const selectedJenis = jenisSurat.find(
    (j) => String(j.id) === form.jenis_surat_id,
  );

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
    if (!form.jenis_surat_id) {
      toast({ title: "Pilih jenis surat dahulu", variant: "destructive" });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from("permohonan_surat").insert({
      penduduk_id: pendudukId,
      jenis_surat_id: Number(form.jenis_surat_id),
      tujuan: form.tujuan || null,
      keterangan: form.keterangan || null,
      status: "menunggu",
    });
    if (error) {
      toast({
        title: "Gagal mengajukan surat",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Permohonan terkirim",
        description: "Pantau statusnya di riwayat permohonan.",
      });
      setForm({ jenis_surat_id: "", tujuan: "", keterangan: "" });
      fetchRiwayat(pendudukId);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Pengajuan Surat</h1>
        <p className="text-muted-foreground mt-1">
          Ajukan surat keterangan secara online tanpa harus datang ke kantor
          desa
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Ajukan Surat Baru</CardTitle>
            <CardDescription>
              Pilih jenis surat dan lengkapi keterangan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>Jenis Surat</Label>
                <Select
                  value={form.jenis_surat_id || undefined}
                  onValueChange={(v) => setForm({ ...form, jenis_surat_id: v })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis surat" />
                  </SelectTrigger>
                  <SelectContent>
                    {jenisSurat.map((js) => (
                      <SelectItem key={js.id} value={String(js.id)}>
                        {js.nama_surat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedJenis?.syarat && (
                  <p className="text-xs text-muted-foreground">
                    Syarat: {selectedJenis.syarat}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="tujuan-surat">Tujuan</Label>
                <Input
                  id="tujuan-surat"
                  placeholder="Contoh: melamar pekerjaan"
                  value={form.tujuan}
                  onChange={(e) => setForm({ ...form, tujuan: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="keterangan-surat">Keterangan</Label>
                <Textarea
                  id="keterangan-surat"
                  placeholder="Keterangan tambahan (opsional)"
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
                  "Ajukan Surat"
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
            <CardTitle>Riwayat Permohonan</CardTitle>
            <CardDescription>
              {riwayat.length} permohonan tercatat
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 max-h-[420px] overflow-y-auto">
              {riwayat.map((r) => (
                <div key={r.id} className="border-b py-3 last:border-0">
                  <div className="flex justify-between items-center gap-3">
                    <span className="font-semibold truncate">
                      {r.jenis_surat?.nama_surat ?? "-"}
                    </span>
                    <Badge
                      variant={STATUS_VARIANT[r.status] ?? "secondary"}
                      className="capitalize shrink-0"
                    >
                      {r.status}
                    </Badge>
                  </div>
                  {r.tujuan && (
                    <p className="text-sm text-muted-foreground truncate mt-0.5">
                      {r.tujuan}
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
                  Belum ada riwayat permohonan.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
