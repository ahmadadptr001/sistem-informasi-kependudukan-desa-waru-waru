"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  PendudukForm,
  type PendudukFormValues,
} from "@/components/penduduk/PendudukForm";

export default function EditPendudukPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const supabase = useMemo(() => createClient(), []);
  const [initial, setInitial] = useState<Partial<PendudukFormValues> | null>(
    null,
  );
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    supabase
      .from("penduduk")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setNotFound(true);
          return;
        }
        setInitial({
          nik: data.nik ?? "",
          no_kk: data.no_kk ?? "",
          hubungan_keluarga: data.hubungan_keluarga ?? "Anak",
          nama_lengkap: data.nama_lengkap ?? "",
          tempat_lahir: data.tempat_lahir ?? "",
          tanggal_lahir: data.tanggal_lahir ?? "",
          jenis_kelamin: data.jenis_kelamin ?? "L",
          gol_darah: data.gol_darah ?? "",
          agama: data.agama ?? "",
          status_perkawinan: data.status_perkawinan ?? "Belum Kawin",
          pendidikan: data.pendidikan ?? "",
          pekerjaan: data.pekerjaan ?? "",
          nama_ayah: data.nama_ayah ?? "",
          nama_ibu: data.nama_ibu ?? "",
          alamat: data.alamat ?? "",
          dusun_id: data.dusun_id ? String(data.dusun_id) : "",
          rw: data.rw ?? "",
          rt: data.rt ?? "",
          status_tinggal: data.status_tinggal ?? "Tetap",
        });
      });
  }, [supabase, id]);

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/penduduk">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full cursor-pointer"
            aria-label="Kembali ke daftar penduduk"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Edit Penduduk</h1>
      </div>
      {notFound ? (
        <p className="py-10 text-center text-muted-foreground">
          Data penduduk tidak ditemukan.
        </p>
      ) : initial ? (
        <PendudukForm
          pendudukId={id}
          initialValues={initial}
          title="Form Edit Data Penduduk"
        />
      ) : (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
    </div>
  );
}
