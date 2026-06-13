import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Hanya admin/operator yang boleh menghapus data penduduk
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile?.role || !["admin", "operator"].includes(profile.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Tolak hapus jika masih menjadi kepala KK
  const { data: kepalaKK } = await supabase
    .from("kartu_keluarga")
    .select("no_kk")
    .eq("kepala_keluarga_id", id)
    .maybeSingle();

  if (kepalaKK) {
    return NextResponse.json(
      {
        error:
          "Tidak dapat menghapus penduduk yang menjadi Kepala Keluarga. Ubah kepala keluarga terlebih dahulu.",
      },
      { status: 400 },
    );
  }

  // Tolak hapus jika masih punya data terkait (riwayat layanan)
  const [{ count: suratCount }, { count: laporanCount }, { count: bansosCount }] =
    await Promise.all([
      supabase
        .from("permohonan_surat")
        .select("*", { count: "exact", head: true })
        .eq("penduduk_id", id),
      supabase
        .from("laporan_perubahan")
        .select("*", { count: "exact", head: true })
        .eq("penduduk_id", id),
      supabase
        .from("bantuan_sosial")
        .select("*", { count: "exact", head: true })
        .eq("penduduk_id", id),
    ]);

  if (suratCount) {
    return NextResponse.json(
      { error: "Penduduk memiliki riwayat permohonan surat. Tidak dapat dihapus." },
      { status: 400 },
    );
  }
  if (laporanCount) {
    return NextResponse.json(
      { error: "Penduduk memiliki riwayat laporan perubahan. Tidak dapat dihapus." },
      { status: 400 },
    );
  }
  if (bansosCount) {
    return NextResponse.json(
      { error: "Penduduk terdaftar sebagai penerima bantuan sosial. Tidak dapat dihapus." },
      { status: 400 },
    );
  }

  const { error } = await supabase.from("penduduk").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
