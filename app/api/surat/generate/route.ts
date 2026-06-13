import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";

const NAMA_DESA = "Waru-Waru";
const KECAMATAN = "Bungku Selatan";
const KABUPATEN = "Morowali";
const PROVINSI = "Sulawesi Tengah";
const KODE_POS = "94974";
const KEPALA_DESA = "Hasanuddin Lamida, S.Sos.";

function escapeHtml(value: string | null | undefined): string {
  return (value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTanggal(value: string | null | undefined): string {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export async function GET(req: NextRequest) {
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

  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json(
      { error: "Parameter id wajib diisi" },
      { status: 400 },
    );
  }

  // supabaseAdmin agar embed tidak terhalang RLS; akses sudah dibatasi role di atas
  const { data: permohonan, error } = await supabaseAdmin
    .from("permohonan_surat")
    .select(
      "id, tujuan, keterangan, status, created_at, jenis_surat(nama_surat, kode), penduduk(nik, nama_lengkap, tempat_lahir, tanggal_lahir, jenis_kelamin, agama, status_perkawinan, pekerjaan, alamat, rw, rt, dusun:dusun_id(nama_dusun))",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !permohonan) {
    return NextResponse.json(
      { error: "Permohonan tidak ditemukan" },
      { status: 404 },
    );
  }
  if (permohonan.status !== "disetujui") {
    return NextResponse.json(
      { error: "Surat hanya dapat dicetak setelah permohonan disetujui" },
      { status: 400 },
    );
  }

  type Embed = {
    jenis_surat: { nama_surat: string; kode: string } | null;
    penduduk: {
      nik: string;
      nama_lengkap: string;
      tempat_lahir: string | null;
      tanggal_lahir: string;
      jenis_kelamin: "L" | "P" | null;
      agama: string | null;
      status_perkawinan: string | null;
      pekerjaan: string | null;
      alamat: string | null;
      rw: string | null;
      rt: string | null;
      dusun: { nama_dusun: string } | null;
    } | null;
  };
  const row = permohonan as unknown as Embed & {
    tujuan: string | null;
    keterangan: string | null;
    created_at: string;
  };
  const p = row.penduduk;
  const jenis = row.jenis_surat;
  if (!p || !jenis) {
    return NextResponse.json(
      { error: "Data penduduk atau jenis surat tidak lengkap" },
      { status: 422 },
    );
  }

  const now = new Date();
  const nomorSurat = `470/${jenis.kode}/${String(now.getMonth() + 1).padStart(2, "0")}/${now.getFullYear()}`;
  const alamatLengkap = [
    p.alamat,
    p.dusun?.nama_dusun ? `Dusun ${p.dusun.nama_dusun}` : null,
    p.rw ? `RW ${p.rw}` : null,
    p.rt ? `RT ${p.rt}` : null,
    `Desa ${NAMA_DESA}`,
  ]
    .filter(Boolean)
    .join(", ");

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(jenis.nama_surat)} - ${escapeHtml(p.nama_lengkap)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: "Times New Roman", Times, serif; color: #000; margin: 0; background: #e5e7eb; }
  .sheet { background: #fff; max-width: 210mm; min-height: 297mm; margin: 24px auto; padding: 20mm 22mm; box-shadow: 0 2px 12px rgba(0,0,0,.15); }
  .kop { display: flex; align-items: center; gap: 16px; border-bottom: 4px double #000; padding-bottom: 12px; }
  .kop .logo { width: 80px; height: 82px; object-fit: contain; flex-shrink: 0; }
  .kop .teks { flex: 1; text-align: center; line-height: 1.35; }
  .kop h1 { font-size: 16px; margin: 0; text-transform: uppercase; letter-spacing: .5px; }
  .kop h2 { font-size: 20px; margin: 2px 0; text-transform: uppercase; }
  .kop p { font-size: 12px; margin: 2px 0 0; font-style: italic; }
  .judul { text-align: center; margin: 28px 0 6px; }
  .judul h3 { font-size: 16px; text-decoration: underline; text-transform: uppercase; margin: 0; letter-spacing: 1px; }
  .judul .nomor { font-size: 13px; margin-top: 4px; }
  .isi { font-size: 13.5px; line-height: 1.7; text-align: justify; margin-top: 24px; }
  table.data { font-size: 13.5px; line-height: 1.7; margin: 12px 0 12px 36px; border-collapse: collapse; }
  table.data td { vertical-align: top; padding: 1px 4px; }
  table.data td:first-child { width: 180px; }
  .ttd { margin-top: 48px; display: flex; justify-content: flex-end; }
  .ttd .blok { text-align: center; font-size: 13.5px; line-height: 1.6; min-width: 240px; }
  .ttd .nama { margin-top: 72px; font-weight: bold; text-decoration: underline; }
  .toolbar { position: sticky; top: 0; background: #0f172a; color: #fff; padding: 10px 16px; display: flex; gap: 12px; align-items: center; justify-content: center; font-family: system-ui, sans-serif; font-size: 14px; }
  .toolbar button { background: #2563eb; color: #fff; border: 0; border-radius: 6px; padding: 8px 20px; font-size: 14px; font-weight: 600; cursor: pointer; }
  .toolbar button:hover { background: #1d4ed8; }
  @media print {
    body { background: #fff; }
    .sheet { margin: 0; box-shadow: none; max-width: none; min-height: auto; padding: 10mm 14mm; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <div class="toolbar no-print">
    <span>Pratinjau surat — gunakan tombol berikut untuk mencetak.</span>
    <button type="button" onclick="window.print()">Cetak Surat</button>
  </div>
  <div class="sheet">
    <header class="kop">
      <img class="logo" src="/logo-desa.png" alt="Lambang Kabupaten Morowali" />
      <div class="teks">
        <h1>Pemerintah Kabupaten ${escapeHtml(KABUPATEN)}</h1>
        <h1>Kecamatan ${escapeHtml(KECAMATAN)}</h1>
        <h2>Pemerintah Desa ${escapeHtml(NAMA_DESA)}</h2>
        <p>Provinsi ${escapeHtml(PROVINSI)} &mdash; Kode Pos ${escapeHtml(KODE_POS)}</p>
      </div>
    </header>

    <div class="judul">
      <h3>${escapeHtml(jenis.nama_surat)}</h3>
      <div class="nomor">Nomor: ${escapeHtml(nomorSurat)}</div>
    </div>

    <div class="isi">
      <p>Yang bertanda tangan di bawah ini, Kepala Desa ${escapeHtml(NAMA_DESA)}, Kecamatan ${escapeHtml(KECAMATAN)}, Kabupaten ${escapeHtml(KABUPATEN)}, dengan ini menerangkan bahwa:</p>
      <table class="data">
        <tr><td>Nama Lengkap</td><td>:</td><td><strong>${escapeHtml(p.nama_lengkap)}</strong></td></tr>
        <tr><td>NIK</td><td>:</td><td>${escapeHtml(p.nik)}</td></tr>
        <tr><td>Tempat, Tanggal Lahir</td><td>:</td><td>${escapeHtml(p.tempat_lahir)}, ${formatTanggal(p.tanggal_lahir)}</td></tr>
        <tr><td>Jenis Kelamin</td><td>:</td><td>${p.jenis_kelamin === "L" ? "Laki-laki" : p.jenis_kelamin === "P" ? "Perempuan" : "-"}</td></tr>
        <tr><td>Agama</td><td>:</td><td>${escapeHtml(p.agama)}</td></tr>
        <tr><td>Status Perkawinan</td><td>:</td><td>${escapeHtml(p.status_perkawinan)}</td></tr>
        <tr><td>Pekerjaan</td><td>:</td><td>${escapeHtml(p.pekerjaan)}</td></tr>
        <tr><td>Alamat</td><td>:</td><td>${escapeHtml(alamatLengkap)}</td></tr>
      </table>
      <p>Adalah benar penduduk Desa ${escapeHtml(NAMA_DESA)} yang berdomisili pada alamat tersebut di atas.${
        row.tujuan
          ? ` Surat keterangan ini dibuat untuk keperluan <strong>${escapeHtml(row.tujuan)}</strong>.`
          : ""
      }${row.keterangan ? ` ${escapeHtml(row.keterangan)}.` : ""}</p>
      <p>Demikian surat keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.</p>
    </div>

    <div class="ttd">
      <div class="blok">
        <div>Desa ${escapeHtml(NAMA_DESA)}, ${formatTanggal(now.toISOString())}</div>
        <div>Kepala Desa ${escapeHtml(NAMA_DESA)}</div>
        <div class="nama">${escapeHtml(KEPALA_DESA)}</div>
      </div>
    </div>
  </div>
</body>
</html>`;

  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
