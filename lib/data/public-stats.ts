import { supabaseAdmin } from "@/lib/supabase/admin";

export type GroupCount = { label: string; count: number };

export type PublicStats = {
  totalPenduduk: number;
  totalKK: number;
  totalLaki: number;
  totalPerempuan: number;
  totalDusun: number;
  agama: GroupCount[];
  pendidikan: GroupCount[];
  dusun: GroupCount[];
};

/**
 * Statistik agregat untuk halaman publik.
 * Memakai service role karena RLS menutup tabel penduduk/KK dari anon —
 * hanya angka agregat yang keluar dari fungsi ini, bukan data pribadi.
 */
export async function getPublicStats(): Promise<PublicStats> {
  const count = async (
    table: "penduduk" | "kartu_keluarga" | "dusun",
    filter?: { column: string; value: string },
  ) => {
    let query = supabaseAdmin
      .from(table)
      .select("*", { count: "exact", head: true });
    if (filter) query = query.eq(filter.column, filter.value);
    const { count: result } = await query;
    return result ?? 0;
  };

  const [totalPenduduk, totalKK, totalLaki, totalPerempuan, totalDusun] =
    await Promise.all([
      count("penduduk"),
      count("kartu_keluarga"),
      count("penduduk", { column: "jenis_kelamin", value: "L" }),
      count("penduduk", { column: "jenis_kelamin", value: "P" }),
      count("dusun"),
    ]);

  const [{ data: agamaRaw }, { data: pendidikanRaw }, { data: dusunRows }] =
    await Promise.all([
      supabaseAdmin.rpc("get_agama_count"),
      supabaseAdmin.rpc("get_pendidikan_count"),
      supabaseAdmin.from("dusun").select("id, nama_dusun"),
    ]);

  const dusun: GroupCount[] = await Promise.all(
    (dusunRows ?? []).map(async (d: { id: number; nama_dusun: string }) => {
      const { count: jumlah } = await supabaseAdmin
        .from("penduduk")
        .select("*", { count: "exact", head: true })
        .eq("dusun_id", d.id);
      return { label: d.nama_dusun, count: jumlah ?? 0 };
    }),
  );

  const normalize = (
    rows: { count: number }[] | null,
    key: string,
  ): GroupCount[] =>
    (rows ?? [])
      .map((row) => ({
        label:
          ((row as Record<string, unknown>)[key] as string) || "Tidak diisi",
        count: Number(row.count) || 0,
      }))
      .sort((a, b) => b.count - a.count);

  return {
    totalPenduduk,
    totalKK,
    totalLaki,
    totalPerempuan,
    totalDusun,
    agama: normalize(agamaRaw, "agama"),
    pendidikan: normalize(pendidikanRaw, "pendidikan"),
    dusun,
  };
}
