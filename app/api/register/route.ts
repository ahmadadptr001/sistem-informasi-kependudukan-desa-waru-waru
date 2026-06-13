import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  console.log("=== API /api/register dipanggil ===");
  try {
    const body = await req.json();
    const { nik, email, password } = body;

    if (!nik || !email || !password) {
      return NextResponse.json(
        { error: "Data tidak lengkap" },
        { status: 400 },
      );
    }

    // 1. Verifikasi NIK
    const { data: penduduk, error: nikError } = await supabaseAdmin
      .from("penduduk")
      .select("id, nik, nama_lengkap")
      .eq("nik", nik)
      .maybeSingle();

    if (nikError) {
      console.error("Error verifikasi NIK:", nikError);
      return NextResponse.json(
        { error: "Error verifikasi NIK" },
        { status: 500 },
      );
    }
    if (!penduduk) {
      return NextResponse.json(
        { error: "NIK tidak ditemukan" },
        { status: 404 },
      );
    }

    // 2. Cegah satu NIK punya lebih dari satu akun
    const { data: existingAccount } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("penduduk_id", penduduk.id)
      .maybeSingle();

    if (existingAccount) {
      return NextResponse.json(
        {
          error:
            "NIK ini sudah terdaftar dengan akun lain. Silakan masuk atau hubungi operator desa.",
        },
        { status: 409 },
      );
    }

    // 3. Buat user auth
    const { data: authUser, error: signUpError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          nik: penduduk.nik,
          nama_lengkap: penduduk.nama_lengkap,
        },
      });

    if (signUpError) {
      console.error("Error createUser:", signUpError);
      return NextResponse.json({ error: signUpError.message }, { status: 400 });
    }

    // 4. Cek apakah profile sudah dibuat oleh trigger
    const { data: existingProfile } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("id", authUser.user.id)
      .maybeSingle();

    if (!existingProfile) {
      // Insert profile jika belum ada
      const { error: profileError } = await supabaseAdmin
        .from("profiles")
        .insert({
          id: authUser.user.id,
          role: "warga",
          penduduk_id: penduduk.id,
          nama_lengkap: penduduk.nama_lengkap,
          is_active: true,
        });

      if (profileError) {
        // Rollback: hapus user auth
        await supabaseAdmin.auth.admin.deleteUser(authUser.user.id);
        console.error("Error insert profile:", profileError);
        return NextResponse.json(
          { error: "Gagal membuat profil" },
          { status: 500 },
        );
      }
    } else {
      console.log("Profile sudah ada (dari trigger), skip insert");
    }

    return NextResponse.json({
      success: true,
      message: "Akun berhasil dibuat",
    });
  } catch (error: any) {
    console.error("Registrasi error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
