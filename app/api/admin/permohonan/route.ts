import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

// Operator/admin membuat permohonan surat atas nama warga yang datang ke loket
// (mis. warga tanpa akun). RLS hanya mengizinkan warga membuat permohonan untuk
// dirinya sendiri, sehingga pembuatan oleh petugas dilakukan via service role
// setelah peran diverifikasi di sini.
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
  const jenis_surat_id = Number(body?.jenis_surat_id);
  const tujuan = body?.tujuan?.trim() || null;
  const keterangan = body?.keterangan?.trim() || null;

  if (!penduduk_id || !jenis_surat_id) {
    return NextResponse.json(
      { error: "Penduduk dan jenis surat wajib dipilih" },
      { status: 400 },
    );
  }

  const { error } = await supabaseAdmin.from("permohonan_surat").insert({
    penduduk_id,
    jenis_surat_id,
    tujuan,
    keterangan,
    status: "menunggu",
    operator_id: user.id,
  });
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Beri tahu warga jika punya akun
  const { data: pemohon } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("penduduk_id", penduduk_id)
    .maybeSingle();
  if (pemohon) {
    await supabaseAdmin.from("notifikasi").insert({
      user_id: pemohon.id,
      judul: "Permohonan surat dibuat",
      pesan: "Petugas desa membuat permohonan surat atas nama Anda di loket.",
    });
  }

  return NextResponse.json({ success: true });
}
