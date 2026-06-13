import { z } from "zod";

export const pendudukSchema = z.object({
  nik: z.string().length(16, "NIK harus 16 digit"),
  nama_lengkap: z.string().min(3, "Nama minimal 3 karakter"),
  tempat_lahir: z.string().optional(),
  tanggal_lahir: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal YYYY-MM-DD"),
  jenis_kelamin: z.enum(["L", "P"]),
  agama: z.string().optional(),
  status_perkawinan: z.string().optional(),
  pekerjaan: z.string().optional(),
  alamat: z.string().optional(),
});

export const permohonanSuratSchema = z.object({
  jenis_surat_id: z.number(),
  tujuan: z.string().optional(),
  keterangan: z.string().optional(),
});

export const laporanPerubahanSchema = z.object({
  jenis_laporan: z.enum(["kelahiran", "kematian", "pindah", "perubahan_data"]),
  data_json: z.any(),
});
