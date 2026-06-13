import { createServerSupabaseClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ no_kk: string }> },
) {
  const { no_kk } = await params;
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

  // Tolak hapus jika masih ada anggota keluarga yang terikat
  const { count: pendudukCount } = await supabase
    .from("penduduk")
    .select("*", { count: "exact", head: true })
    .eq("no_kk", no_kk);

  if (pendudukCount && pendudukCount > 0) {
    return NextResponse.json(
      {
        error:
          "Tidak dapat menghapus KK karena masih memiliki anggota keluarga. Pindahkan atau hapus anggota terlebih dahulu.",
      },
      { status: 400 },
    );
  }

  const { error } = await supabase
    .from("kartu_keluarga")
    .delete()
    .eq("no_kk", no_kk);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
