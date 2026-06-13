import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { KkTable } from "@/components/kk/KkTable";

export default async function KkPage() {
  const supabase = await createServerSupabaseClient();
  // KK punya dua relasi ke penduduk (anggota & kepala keluarga),
  // jadi embed kepala keluarga harus menyebut FK-nya secara eksplisit.
  const { data: kk } = await supabase
    .from("kartu_keluarga")
    .select(
      "*, kepala:penduduk!fk_kepala_keluarga(nama_lengkap), dusun(nama_dusun)",
    )
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Kartu Keluarga</h1>
          <p className="text-muted-foreground mt-1">
            Kelola data kartu keluarga desa
          </p>
        </div>
        <Link href="/admin/kk/tambah">
          <Button className="cursor-pointer">
            <Plus className="mr-2 h-4 w-4" />
            Tambah KK
          </Button>
        </Link>
      </div>
      <KkTable data={kk || []} />
    </div>
  );
}
