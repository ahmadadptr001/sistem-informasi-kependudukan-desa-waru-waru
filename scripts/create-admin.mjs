// Membuat akun admin (auth user + baris profiles dengan role 'admin').
// API /api/register hanya untuk warga (wajib NIK), jadi admin dibuat lewat sini.
//   node scripts/create-admin.mjs [email] [password] [nama]
//
// Aman dijalankan ulang: kalau email sudah terdaftar, password & profilnya
// diselaraskan, bukan dibuat ganda.
import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "node:fs";

const EMAIL = process.argv[2] || "admin@waruwaru.desa.id";
const PASSWORD = process.argv[3] || "admin123456";
const NAMA = process.argv[4] || "Administrator Desa Waru-Waru";

// .env dibaca manual — script ini jalan di luar Next.js
const loadEnv = (file = ".env") => {
  for (const line of readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (!m) continue;
    const value = (m[2] || "").trim().replace(/^(['"])(.*)\1$/, "$2");
    if (!process.env[m[1]]) process.env[m[1]] = value;
  }
};

const main = async () => {
  loadEnv();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY tidak ada di .env",
    );
  }

  const supabase = createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 1. Buat user auth (email langsung dianggap terverifikasi)
  let userId;
  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email: EMAIL,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { nama_lengkap: NAMA },
    });

  if (createError) {
    // Email sudah dipakai → pakai user yang ada, samakan password & metadata
    const sudahAda = /already/i.test(createError.message);
    if (!sudahAda) throw createError;

    const { data: list, error: listError } =
      await supabase.auth.admin.listUsers({ perPage: 1000 });
    if (listError) throw listError;

    const existing = list.users.find(
      (u) => u.email?.toLowerCase() === EMAIL.toLowerCase(),
    );
    if (!existing) throw createError;

    const { error: updateError } = await supabase.auth.admin.updateUserById(
      existing.id,
      { password: PASSWORD, user_metadata: { nama_lengkap: NAMA } },
    );
    if (updateError) throw updateError;

    userId = existing.id;
    console.log(`• User auth sudah ada, password diperbarui (${EMAIL})`);
  } else {
    userId = created.user.id;
    console.log(`• User auth dibuat (${EMAIL})`);
  }

  // 2. Pastikan profil ber-role admin. Tidak ada trigger handle_new_user di
  //    schema.sql, tapi tetap dicek supaya aman kalau nanti ditambahkan.
  const { error: profileError } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        role: "admin",
        penduduk_id: null,
        nama_lengkap: NAMA,
        is_active: true,
      },
      { onConflict: "id" },
    );

  if (profileError) {
    // Rollback hanya kalau user-nya memang baru dibuat barusan
    if (!createError) await supabase.auth.admin.deleteUser(userId);
    throw profileError;
  }

  console.log(`• Profil di-set role 'admin'`);
  console.log(`\n✓ Akun admin siap dipakai`);
  console.log(`  email    : ${EMAIL}`);
  console.log(`  password : ${PASSWORD}`);
  console.log(`  user id  : ${userId}`);
};

main().catch((e) => {
  console.error("✗ Gagal:", e.message || e);
  process.exit(1);
});
