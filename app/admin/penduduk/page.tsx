import { createServerSupabaseClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PendudukTable } from "@/components/penduduk/PendudukTable";

export default async function PendudukPage() {
  const supabase = await createServerSupabaseClient();
  const { data: penduduk } = await supabase
    .from("penduduk")
    .select("*, dusun:dusun_id(nama_dusun)")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Data Penduduk</h1>
          <p className="text-muted-foreground mt-1">
            Kelola data kependudukan desa
          </p>
        </div>
        <Link href="/admin/penduduk/tambah">
          <Button className="cursor-pointer">
            <Plus className="mr-2 h-4 w-4" /> Tambah Penduduk
          </Button>
        </Link>
      </div>
      <PendudukTable data={penduduk || []} />
    </div>
  );
}
