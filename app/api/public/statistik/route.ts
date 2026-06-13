import { getPublicStats } from "@/lib/data/public-stats";
import { NextResponse } from "next/server";

// Statistik agregat publik (tanpa data pribadi) — dihitung lewat service
// role karena RLS memblokir akses anon ke tabel penduduk.
export async function GET() {
  try {
    const stats = await getPublicStats();
    return NextResponse.json(stats, {
      headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600" },
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal memuat statistik" },
      { status: 500 },
    );
  }
}
