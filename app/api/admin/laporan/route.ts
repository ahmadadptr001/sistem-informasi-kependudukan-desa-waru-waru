import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

const JENIS_VALID = ["kelahiran", "kematian", "pindah", "perubahan_data"];

// Operator/admin membuat laporan perubahan data atas nama warga di loket.
// RLS hanya mengizinkan warga membuat laporan untuk dirinya sendiri, jadi
// pembuatan oleh petugas memakai service role setelah peran diverifikasi.
export async function POST(req: Request) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (!profile?.role || !["admin", "operator"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const penduduk_id = body?.penduduk_id;
  const jenis_laporan = body?.jenis_laporan;
  const keterangan = body?.keterangan?.trim() || null;

  if (!penduduk_id || !JENIS_VALID.includes(jenis_laporan)) {
    return NextResponse.json(
      { error: "Penduduk dan jenis laporan yang valid wajib dipilih" },
      { status: 400 },
    );
  }
  if (!keterangan) {
    return NextResponse.json(
      { error: "Keterangan wajib diisi" },
      { status: 400 },
    );
  }

  const { error } = await supabaseAdmin.from("laporan_perubahan").insert({
    penduduk_id,
    jenis_laporan,
    data_json: { keterangan, sumber: "loket" },
    status: "menunggu",
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const { data: pelapor } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("penduduk_id", penduduk_id)
    .maybeSingle();
  if (pelapor) {
    await supabaseAdmin.from("notifikasi").insert({
      user_id: pelapor.id,
      judul: "Laporan perubahan dibuat",
      pesan: "Petugas desa membuat laporan perubahan data atas nama Anda di loket.",
    });
  }

  return NextResponse.json({ success: true });
}
