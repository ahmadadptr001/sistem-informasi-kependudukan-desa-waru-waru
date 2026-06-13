import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Home, Mars, Users, Venus } from "lucide-react";

type GroupRow = { label: string; count: number };

function BarList({ title, data }: { title: string; data: GroupRow[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length === 0 ? (
          <p className="text-sm text-muted-foreground">Belum ada data.</p>
        ) : (
          <ul className="space-y-3">
            {data.map((d) => (
              <li key={d.label}>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="font-medium">{d.label}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {d.count.toLocaleString("id-ID")}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary"
                    style={{ width: `${(d.count / max) * 100}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

export default async function StatistikPage() {
  const supabase = await createServerSupabaseClient();

  const count = async (filter?: { column: string; value: string }) => {
    let query = supabase
      .from("penduduk")
      .select("*", { count: "exact", head: true });
    if (filter) query = query.eq(filter.column, filter.value);
    const { count: result } = await query;
    return result ?? 0;
  };

  const [totalPenduduk, laki, perempuan, { count: totalKK }] =
    await Promise.all([
      count(),
      count({ column: "jenis_kelamin", value: "L" }),
      count({ column: "jenis_kelamin", value: "P" }),
      supabase
        .from("kartu_keluarga")
        .select("*", { count: "exact", head: true }),
    ]);

  const [{ data: agamaRaw }, { data: pendidikanRaw }] = await Promise.all([
    supabase.rpc("get_agama_count"),
    supabase.rpc("get_pendidikan_count"),
  ]);

  const normalize = (
    rows: Record<string, unknown>[] | null,
    key: string,
  ): GroupRow[] =>
    (rows ?? [])
      .map((row) => ({
        label: (row[key] as string) || "Tidak diisi",
        count: Number(row.count) || 0,
      }))
      .sort((a, b) => b.count - a.count);

  const statCards = [
    { label: "Total Penduduk", value: totalPenduduk, icon: Users },
    { label: "Laki-laki", value: laki, icon: Mars },
    { label: "Perempuan", value: perempuan, icon: Venus },
    { label: "Kartu Keluarga", value: totalKK ?? 0, icon: Home },
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Statistik Kependudukan</h1>
        <p className="text-muted-foreground mt-1">
          Rekapitulasi data penduduk desa
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label} className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {s.label}
              </CardTitle>
              <s.icon className="h-5 w-5 text-primary" aria-hidden />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold tabular-nums">
                {s.value.toLocaleString("id-ID")}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <BarList title="Berdasarkan Agama" data={normalize(agamaRaw, "agama")} />
        <BarList
          title="Berdasarkan Pendidikan"
          data={normalize(pendidikanRaw, "pendidikan")}
        />
      </div>
    </div>
  );
}
