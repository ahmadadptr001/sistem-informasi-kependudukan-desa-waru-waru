"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import { KkForm, type KkFormValues } from "@/components/kk/KkForm";

export default function EditKkPage() {
  const params = useParams<{ no_kk: string }>();
  const no_kk = params.no_kk;
  const supabase = useMemo(() => createClient(), []);
  const [initial, setInitial] = useState<Partial<KkFormValues> | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    supabase
      .from("kartu_keluarga")
      .select("*")
      .eq("no_kk", no_kk)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) {
          setNotFound(true);
          return;
        }
        setInitial({
          no_kk: data.no_kk,
          alamat: data.alamat ?? "",
          dusun_id: data.dusun_id ? String(data.dusun_id) : "",
          rw: data.rw ?? "",
          rt: data.rt ?? "",
          kepala_keluarga_id: data.kepala_keluarga_id ?? "",
          tgl_terbit: data.tgl_terbit ?? "",
          status: data.status ?? "Aktif",
        });
      });
  }, [supabase, no_kk]);

  return (
    <div className="max-w-3xl mx-auto animate-fade-in-up">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/kk">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full cursor-pointer"
            aria-label="Kembali ke daftar KK"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Edit Kartu Keluarga</h1>
      </div>
      {notFound ? (
        <p className="py-10 text-center text-muted-foreground">
          Kartu keluarga tidak ditemukan.
        </p>
      ) : initial ? (
        <KkForm
          editNoKk={no_kk}
          initialValues={initial}
          title="Form Edit Kartu Keluarga"
        />
      ) : (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      )}
    </div>
  );
}
