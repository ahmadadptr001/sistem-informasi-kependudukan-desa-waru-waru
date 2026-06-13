import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { nik } = await req.json();
    if (!nik || typeof nik !== "string" || nik.length !== 16) {
      return NextResponse.json({ error: "NIK tidak valid" }, { status: 400 });
    }

    const { data: penduduk, error } = await supabaseAdmin
      .from("penduduk")
      .select("id, nik, nama_lengkap")
      .eq("nik", nik)
      .single();

    if (error || !penduduk) {
      return NextResponse.json(
        { error: "NIK tidak ditemukan" },
        { status: 404 },
      );
    }

    // Beri tahu lebih awal jika NIK ini sudah punya akun
    const { data: existingAccount } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("penduduk_id", penduduk.id)
      .maybeSingle();

    if (existingAccount) {
      return NextResponse.json(
        { error: "NIK ini sudah terdaftar dengan akun lain. Silakan masuk." },
        { status: 409 },
      );
    }

    return NextResponse.json({ penduduk });
  } catch (err) {
    return NextResponse.json(
      { error: "Terjadi kesalahan server" },
      { status: 500 },
    );
  }
}
