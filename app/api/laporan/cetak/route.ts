import { createServerSupabaseClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getPublicStats } from "@/lib/data/public-stats";
import { DESA } from "@/lib/desa";
import { NextRequest, NextResponse } from "next/server";

const KEPALA_DESA = "(Nama Kepala Desa)";

function esc(v: unknown): string {
  return String(v ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function tanggalIndonesia(d = new Date()): string {
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function shell(judul: string, isi: string): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(judul)} — Desa ${esc(DESA.nama)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: "Times New Roman", Times, serif; color: #000; margin: 0; background: #e5e7eb; }
  .sheet { background: #fff; max-width: 297mm; margin: 24px auto; padding: 16mm 18mm; box-shadow: 0 2px 12px rgba(0,0,0,.15); }
  .kop { display: flex; align-items: center; gap: 16px; border-bottom: 4px double #000; padding-bottom: 10px; }
  .kop img { width: 76px; height: auto; }
  .kop .teks { flex: 1; text-align: center; line-height: 1.3; }
  .kop h1 { font-size: 15px; margin: 0; text-transform: uppercase; }
  .kop h2 { font-size: 19px; margin: 2px 0; text-transform: uppercase; }
  .kop p { font-size: 11px; margin: 2px 0 0; }
  .judul { text-align: center; margin: 18px 0 4px; }
  .judul h3 { font-size: 15px; text-decoration: underline; text-transform: uppercase; margin: 0; letter-spacing: .5px; }
  .judul .sub { font-size: 12px; color: #333; margin-top: 2px; }
  table.data { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 14px; }
  table.data th, table.data td { border: 1px solid #444; padding: 5px 7px; text-align: left; vertical-align: top; }
  table.data th { background: #eef2f7; }
  table.data td.num, table.data th.num { text-align: right; }
  table.data td.ctr, table.data th.ctr { text-align: center; }
  .grid2 { display: flex; gap: 18px; flex-wrap: wrap; }
  .grid2 > div { flex: 1; min-width: 240px; }
  .ringkas { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 14px; }
  .ringkas .box { flex: 1; min-width: 130px; border: 1px solid #444; border-radius: 6px; padding: 8px 12px; }
  .ringkas .box .n { font-size: 22px; font-weight: bold; }
  .ringkas .box .l { font-size: 11px; }
  .ttd { margin-top: 36px; display: flex; justify-content: flex-end; }
  .ttd .blok { text-align: center; font-size: 12.5px; line-height: 1.5; min-width: 240px; }
  .ttd .nama { margin-top: 60px; font-weight: bold; text-decoration: underline; }
  .meta { font-size: 11px; color: #444; margin-top: 6px; }
  .toolbar { position: sticky; top: 0; background: #0f172a; color: #fff; padding: 10px 16px; display: flex; gap: 12px; align-items: center; justify-content: center; font-family: system-ui, sans-serif; font-size: 14px; }
  .toolbar button { background: #2563eb; color: #fff; border: 0; border-radius: 6px; padding: 8px 20px; font-size: 14px; font-weight: 600; cursor: pointer; }
  .toolbar button:hover { background: #1d4ed8; }
  @media print {
    body { background: #fff; }
    .sheet { margin: 0; box-shadow: none; max-width: none; padding: 8mm 10mm; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
  <div class="toolbar no-print">
    <span>Pratinjau laporan — gunakan tombol untuk mencetak atau simpan sebagai PDF.</span>
    <button type="button" onclick="window.print()">Cetak / Simpan PDF</button>
  </div>
  <div class="sheet">
    <header class="kop">
      <img src="/logo-desa.png" alt="Lambang Kabupaten Morowali" />
      <div class="teks">
        <h1>Pemerintah Kabupaten ${esc(DESA.kabupaten)}</h1>
        <h1>Kecamatan ${esc(DESA.kecamatan)}</h1>
        <h2>Pemerintah Desa ${esc(DESA.nama)}</h2>
        <p>${esc(DESA.alamatKantor)} &mdash; Provinsi ${esc(DESA.provinsi)}</p>
      </div>
    </header>
    <div class="judul">
      <h3>${esc(judul)}</h3>
      <div class="sub">Dicetak pada ${tanggalIndonesia()}</div>
    </div>
    ${isi}
    <div class="ttd">
      <div class="blok">
        <div>Desa ${esc(DESA.nama)}, ${tanggalIndonesia()}</div>
        <div>Kepala Desa ${esc(DESA.nama)}</div>
        <div class="nama">${esc(KEPALA_DESA)}</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

function html(body: string) {
  return new Response(body, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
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

  const jenis = req.nextUrl.searchParams.get("jenis") ?? "rekap-penduduk";

  // 1) REKAPITULASI KEPENDUDUKAN
  if (jenis === "rekap-penduduk") {
    const s = await getPublicStats();
    const baris = (rows: { label: string; count: number }[], total: number) =>
      rows
        .map(
          (r, i) =>
            `<tr><td class="ctr">${i + 1}</td><td>${esc(r.label)}</td><td class="num">${r.count.toLocaleString("id-ID")}</td><td class="num">${total ? ((r.count / total) * 100).toFixed(1) : "0"}%</td></tr>`,
        )
        .join("");
    const isi = `
      <div class="ringkas">
        <div class="box"><div class="n">${s.totalPenduduk.toLocaleString("id-ID")}</div><div class="l">Total Penduduk</div></div>
        <div class="box"><div class="n">${s.totalKK.toLocaleString("id-ID")}</div><div class="l">Kartu Keluarga</div></div>
        <div class="box"><div class="n">${s.totalLaki.toLocaleString("id-ID")}</div><div class="l">Laki-laki</div></div>
        <div class="box"><div class="n">${s.totalPerempuan.toLocaleString("id-ID")}</div><div class="l">Perempuan</div></div>
        <div class="box"><div class="n">${s.totalDusun.toLocaleString("id-ID")}</div><div class="l">Jumlah Dusun</div></div>
      </div>
      <div class="grid2" style="margin-top:14px">
        <div>
          <table class="data">
            <thead><tr><th class="ctr">No</th><th>Dusun</th><th class="num">Jiwa</th><th class="num">%</th></tr></thead>
            <tbody>${baris(s.dusun, s.totalPenduduk) || '<tr><td colspan="4" class="ctr">Belum ada data</td></tr>'}</tbody>
          </table>
        </div>
        <div>
          <table class="data">
            <thead><tr><th class="ctr">No</th><th>Agama</th><th class="num">Jiwa</th><th class="num">%</th></tr></thead>
            <tbody>${baris(s.agama, s.totalPenduduk) || '<tr><td colspan="4" class="ctr">Belum ada data</td></tr>'}</tbody>
          </table>
        </div>
      </div>
      <table class="data">
        <thead><tr><th class="ctr">No</th><th>Pendidikan</th><th class="num">Jiwa</th><th class="num">%</th></tr></thead>
        <tbody>${baris(s.pendidikan, s.totalPenduduk) || '<tr><td colspan="4" class="ctr">Belum ada data</td></tr>'}</tbody>
      </table>`;
    return html(shell("Rekapitulasi Data Kependudukan", isi));
  }

  // 2) DAFTAR PENDUDUK
  if (jenis === "daftar-penduduk") {
    const { data: rows } = await supabaseAdmin
      .from("penduduk")
      .select(
        "nik, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir, pekerjaan, dusun:dusun_id(nama_dusun)",
      )
      .order("nama_lengkap");
    type Row = {
      nik: string;
      nama_lengkap: string;
      jenis_kelamin: "L" | "P" | null;
      tempat_lahir: string | null;
      tanggal_lahir: string;
      pekerjaan: string | null;
      dusun: { nama_dusun: string } | null;
    };
    const list = (rows as unknown as Row[]) ?? [];
    const body = list
      .map(
        (p, i) =>
          `<tr><td class="ctr">${i + 1}</td><td>${esc(p.nik)}</td><td>${esc(p.nama_lengkap)}</td><td class="ctr">${p.jenis_kelamin ?? "-"}</td><td>${esc(p.tempat_lahir)}, ${p.tanggal_lahir ? tanggalIndonesia(new Date(p.tanggal_lahir)) : "-"}</td><td>${esc(p.pekerjaan)}</td><td>${esc(p.dusun?.nama_dusun)}</td></tr>`,
      )
      .join("");
    const isi = `
      <p class="meta">Jumlah penduduk terdaftar: ${list.length.toLocaleString("id-ID")} jiwa</p>
      <table class="data">
        <thead><tr><th class="ctr">No</th><th>NIK</th><th>Nama Lengkap</th><th class="ctr">JK</th><th>Tempat, Tgl Lahir</th><th>Pekerjaan</th><th>Dusun</th></tr></thead>
        <tbody>${body || '<tr><td colspan="7" class="ctr">Belum ada data penduduk</td></tr>'}</tbody>
      </table>`;
    return html(shell("Daftar Penduduk (Buku Induk)", isi));
  }

  // 3) REKAP PERMOHONAN SURAT
  if (jenis === "rekap-surat") {
    const { data: rows } = await supabaseAdmin
      .from("permohonan_surat")
      .select(
        "status, tujuan, created_at, penduduk(nama_lengkap), jenis_surat(nama_surat)",
      )
      .order("created_at", { ascending: false });
    type Row = {
      status: string;
      tujuan: string | null;
      created_at: string;
      penduduk: { nama_lengkap: string } | null;
      jenis_surat: { nama_surat: string } | null;
    };
    const list = (rows as unknown as Row[]) ?? [];
    const hitung = (st: string) => list.filter((r) => r.status === st).length;
    const body = list
      .map(
        (r, i) =>
          `<tr><td class="ctr">${i + 1}</td><td>${esc(r.penduduk?.nama_lengkap)}</td><td>${esc(r.jenis_surat?.nama_surat)}</td><td>${esc(r.tujuan)}</td><td class="ctr">${tanggalIndonesia(new Date(r.created_at))}</td><td class="ctr" style="text-transform:capitalize">${esc(r.status)}</td></tr>`,
      )
      .join("");
    const isi = `
      <div class="ringkas">
        <div class="box"><div class="n">${list.length}</div><div class="l">Total Permohonan</div></div>
        <div class="box"><div class="n">${hitung("menunggu")}</div><div class="l">Menunggu</div></div>
        <div class="box"><div class="n">${hitung("diproses")}</div><div class="l">Diproses</div></div>
        <div class="box"><div class="n">${hitung("disetujui")}</div><div class="l">Disetujui</div></div>
        <div class="box"><div class="n">${hitung("ditolak")}</div><div class="l">Ditolak</div></div>
      </div>
      <table class="data">
        <thead><tr><th class="ctr">No</th><th>Pemohon</th><th>Jenis Surat</th><th>Tujuan</th><th class="ctr">Tanggal</th><th class="ctr">Status</th></tr></thead>
        <tbody>${body || '<tr><td colspan="6" class="ctr">Belum ada permohonan</td></tr>'}</tbody>
      </table>`;
    return html(shell("Rekapitulasi Permohonan Surat", isi));
  }

  // 4) REKAP BANTUAN SOSIAL
  if (jenis === "rekap-bansos") {
    const { data: rows } = await supabaseAdmin
      .from("bantuan_sosial")
      .select(
        "program, tahun, status_penerima, keterangan, penduduk(nama_lengkap, nik)",
      )
      .order("tahun", { ascending: false });
    type Row = {
      program: string;
      tahun: number | null;
      status_penerima: string;
      keterangan: string | null;
      penduduk: { nama_lengkap: string; nik: string } | null;
    };
    const list = (rows as unknown as Row[]) ?? [];
    const body = list
      .map(
        (r, i) =>
          `<tr><td class="ctr">${i + 1}</td><td>${esc(r.penduduk?.nama_lengkap)}</td><td>${esc(r.penduduk?.nik)}</td><td>${esc(r.program)}</td><td class="ctr">${esc(r.tahun)}</td><td class="ctr">${esc(r.status_penerima)}</td></tr>`,
      )
      .join("");
    const isi = `
      <p class="meta">Jumlah penerima terdaftar: ${list.length.toLocaleString("id-ID")}</p>
      <table class="data">
        <thead><tr><th class="ctr">No</th><th>Nama Penerima</th><th>NIK</th><th>Program</th><th class="ctr">Tahun</th><th class="ctr">Status</th></tr></thead>
        <tbody>${body || '<tr><td colspan="6" class="ctr">Belum ada data penerima</td></tr>'}</tbody>
      </table>`;
    return html(shell("Rekapitulasi Penerima Bantuan Sosial", isi));
  }

  return NextResponse.json({ error: "Jenis laporan tidak dikenal" }, {
    status: 400,
  });
}
