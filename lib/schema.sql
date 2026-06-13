-- ============================================================
-- SIPENDUK - Sistem Informasi Kependudukan Desa Waru-Waru
-- PostgreSQL Schema (Supabase) - Versi Final dengan Perbaikan
-- ============================================================

-- Aktifkan ekstensi yang diperlukan
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. TABEL PROFILES (terhubung ke auth.users)
-- ============================================================
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('admin', 'operator', 'kadus', 'warga')) DEFAULT 'warga',
  penduduk_id UUID, -- akan diisi jika role = warga
  nama_lengkap TEXT,
  no_hp TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_penduduk_id ON public.profiles(penduduk_id);
CREATE INDEX idx_profiles_role ON public.profiles(role);

-- ============================================================
-- 2. TABEL WILAYAH (DUSUN, RW, RT)
-- ============================================================
CREATE TABLE public.dusun (
  id SERIAL PRIMARY KEY,
  nama_dusun VARCHAR(50) NOT NULL UNIQUE,
  kadus_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.rw (
  id SERIAL PRIMARY KEY,
  dusun_id INTEGER NOT NULL REFERENCES public.dusun(id) ON DELETE CASCADE,
  no_rw VARCHAR(3) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(dusun_id, no_rw)
);

CREATE TABLE public.rt (
  id SERIAL PRIMARY KEY,
  rw_id INTEGER NOT NULL REFERENCES public.rw(id) ON DELETE CASCADE,
  no_rt VARCHAR(3) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(rw_id, no_rt)
);

-- ============================================================
-- 3. TABEL KARTU KELUARGA (perbaikan circular reference)
-- ============================================================
CREATE TABLE public.kartu_keluarga (
  no_kk VARCHAR(16) PRIMARY KEY,
  alamat TEXT,
  dusun_id INTEGER REFERENCES public.dusun(id),
  rw VARCHAR(3),
  rt VARCHAR(3),
  kepala_keluarga_id UUID, -- NOT NULL dihapus, diisi setelah penduduk tersedia
  tgl_terbit DATE,
  status VARCHAR(10) DEFAULT 'Aktif' CHECK (status IN ('Aktif', 'Tidak Aktif')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. TABEL PENDUDUK (Individu)
-- ============================================================
CREATE TABLE public.penduduk (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nik VARCHAR(16) UNIQUE NOT NULL CHECK (nik ~ '^[0-9]{16}$'),
  no_kk VARCHAR(16) NOT NULL,
  hubungan_keluarga VARCHAR(20) NOT NULL CHECK (hubungan_keluarga IN ('Kepala Keluarga', 'Istri', 'Anak', 'Famili Lain')),
  nama_lengkap VARCHAR(100) NOT NULL,
  tempat_lahir VARCHAR(50),
  tanggal_lahir DATE NOT NULL,
  jenis_kelamin CHAR(1) CHECK (jenis_kelamin IN ('L', 'P')),
  gol_darah VARCHAR(2),
  agama VARCHAR(20),
  status_perkawinan VARCHAR(20) CHECK (status_perkawinan IN ('Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati')),
  pendidikan VARCHAR(30),
  pekerjaan VARCHAR(50),
  nama_ayah VARCHAR(100),
  nama_ibu VARCHAR(100),
  alamat TEXT,
  dusun_id INTEGER REFERENCES public.dusun(id),
  rw VARCHAR(3),
  rt VARCHAR(3),
  status_tinggal VARCHAR(15) DEFAULT 'Tetap' CHECK (status_tinggal IN ('Tetap', 'Sementara', 'Tidak Aktif')),
  foto_url TEXT,
  qr_token VARCHAR(64) UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. TAMBAHKAN FOREIGN KEY YANG SEMULA CIRCULAR (PERBAIKAN)
-- ============================================================

-- FK penduduk.no_kk -> kartu_keluarga.no_kk (RESTRICT karena NOT NULL)
ALTER TABLE public.penduduk
  ADD CONSTRAINT fk_penduduk_kk
  FOREIGN KEY (no_kk) REFERENCES public.kartu_keluarga(no_kk) ON DELETE RESTRICT;

-- FK kartu_keluarga.kepala_keluarga_id -> penduduk.id (DEFERRABLE)
ALTER TABLE public.kartu_keluarga
  ADD CONSTRAINT fk_kepala_keluarga
  FOREIGN KEY (kepala_keluarga_id)
  REFERENCES public.penduduk(id)
  ON DELETE SET NULL
  DEFERRABLE INITIALLY DEFERRED;

-- FK profiles.penduduk_id -> penduduk.id
ALTER TABLE public.profiles
  ADD CONSTRAINT fk_profiles_penduduk
  FOREIGN KEY (penduduk_id) REFERENCES public.penduduk(id) ON DELETE SET NULL;

-- ============================================================
-- 6. TABEL JENIS SURAT
-- ============================================================
CREATE TABLE public.jenis_surat (
  id SERIAL PRIMARY KEY,
  nama_surat VARCHAR(100) NOT NULL,
  kode VARCHAR(10) UNIQUE NOT NULL,
  template_dokumen TEXT,
  syarat TEXT,
  aktif BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. TABEL PERMOHONAN SURAT
-- ============================================================
CREATE TABLE public.permohonan_surat (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  penduduk_id UUID NOT NULL REFERENCES public.penduduk(id),
  jenis_surat_id INTEGER NOT NULL REFERENCES public.jenis_surat(id),
  tujuan TEXT,
  keterangan TEXT,
  dokumen_pendukung_url TEXT[],
  status VARCHAR(20) DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'diproses', 'disetujui', 'ditolak')),
  operator_id UUID REFERENCES public.profiles(id),
  file_surat_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_permohonan_penduduk ON public.permohonan_surat(penduduk_id);
CREATE INDEX idx_permohonan_status ON public.permohonan_surat(status);
CREATE INDEX idx_permohonan_surat_created_at ON public.permohonan_surat(created_at);

-- ============================================================
-- 8. TABEL LAPORAN PERUBAHAN DATA
-- ============================================================
CREATE TABLE public.laporan_perubahan (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  penduduk_id UUID NOT NULL REFERENCES public.penduduk(id),
  jenis_laporan VARCHAR(20) CHECK (jenis_laporan IN ('kelahiran', 'kematian', 'pindah', 'perubahan_data')),
  data_json JSONB,
  file_pendukung_url TEXT[],
  status VARCHAR(20) DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'diverifikasi', 'ditolak')),
  operator_id UUID REFERENCES public.profiles(id),
  catatan_operator TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_laporan_perubahan_penduduk ON public.laporan_perubahan(penduduk_id);
CREATE INDEX idx_laporan_perubahan_status ON public.laporan_perubahan(status);

-- ============================================================
-- 9. TABEL ANTRIAN
-- ============================================================
CREATE TABLE public.antrian (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  no_antrian INTEGER NOT NULL,
  layanan VARCHAR(50) NOT NULL,
  warga_id UUID REFERENCES public.profiles(id),
  nama_warga TEXT,
  status VARCHAR(10) DEFAULT 'menunggu' CHECK (status IN ('menunggu', 'dipanggil', 'selesai', 'batal')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_antrian_status_created ON public.antrian(status, created_at);

-- ============================================================
-- 10. TABEL NOTIFIKASI
-- ============================================================
CREATE TABLE public.notifikasi (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  judul TEXT NOT NULL,
  pesan TEXT,
  dibaca BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifikasi_user ON public.notifikasi(user_id);
CREATE INDEX idx_notifikasi_user_dibaca ON public.notifikasi(user_id, dibaca);

-- ============================================================
-- 11. TABEL LOG AKTIVITAS (ip_address dihapus)
-- ============================================================
CREATE TABLE public.log_aktivitas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  aksi VARCHAR(50) NOT NULL,
  deskripsi TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_log_user ON public.log_aktivitas(user_id);
CREATE INDEX idx_log_created ON public.log_aktivitas(created_at);

-- ============================================================
-- 12. TABEL PENGUMUMAN
-- ============================================================
CREATE TABLE public.pengumuman (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul TEXT NOT NULL,
  isi TEXT,
  created_by UUID REFERENCES public.profiles(id),
  published_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. TABEL BANTUAN SOSIAL
-- ============================================================
CREATE TABLE public.bantuan_sosial (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  penduduk_id UUID NOT NULL REFERENCES public.penduduk(id),
  program VARCHAR(50) NOT NULL,
  tahun INTEGER,
  status_penerima VARCHAR(20) DEFAULT 'Aktif' CHECK (status_penerima IN ('Aktif', 'Non Aktif')),
  keterangan TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 14. FUNGSI HELPER & TRIGGER
-- ============================================================

-- Update updated_at otomatis
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_penduduk_updated_at BEFORE UPDATE ON public.penduduk
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_kk_updated_at BEFORE UPDATE ON public.kartu_keluarga
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_permohonan_updated_at BEFORE UPDATE ON public.permohonan_surat
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_laporan_updated_at BEFORE UPDATE ON public.laporan_perubahan
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Generate QR token unik
CREATE OR REPLACE FUNCTION generate_unique_qr_token()
RETURNS TRIGGER AS $$
DECLARE
  token_exists BOOLEAN;
BEGIN
  LOOP
    NEW.qr_token := encode(gen_random_bytes(32), 'hex');
    SELECT EXISTS (SELECT 1 FROM public.penduduk WHERE qr_token = NEW.qr_token) INTO token_exists;
    EXIT WHEN NOT token_exists;
  END LOOP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER penduduk_qr_token BEFORE INSERT ON public.penduduk
  FOR EACH ROW EXECUTE FUNCTION generate_unique_qr_token();

-- Fungsi untuk mendapatkan role user saat ini
CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT COALESCE(
    (SELECT role FROM public.profiles WHERE id = auth.uid()),
    'anon'
  );
$$;

-- Mendapatkan penduduk_id jika user adalah warga
CREATE OR REPLACE FUNCTION get_my_penduduk_id()
RETURNS UUID
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT penduduk_id FROM public.profiles WHERE id = auth.uid();
$$;

-- Mendapatkan dusun_id jika user adalah kadus
CREATE OR REPLACE FUNCTION get_my_dusun_id()
RETURNS INTEGER
LANGUAGE sql STABLE SECURITY DEFINER
AS $$
  SELECT d.id FROM public.dusun d
  JOIN public.profiles p ON d.kadus_id = p.id
  WHERE p.id = auth.uid();
$$;

-- ============================================================
-- 15. LOG OTOMATIS UNTUK PERUBAHAN PENDUDUK (diperbaiki)
-- ============================================================
CREATE OR REPLACE FUNCTION log_penduduk_changes()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.log_aktivitas (user_id, aksi, deskripsi)
  VALUES (
    auth.uid(),
    TG_OP,
    CASE TG_OP
      WHEN 'INSERT' THEN 'Menambah penduduk: ' || NEW.nama_lengkap || ' (' || NEW.nik || ')'
      WHEN 'UPDATE' THEN 'Mengubah penduduk: ' || NEW.nama_lengkap || ' (' || NEW.nik || ')'
      WHEN 'DELETE' THEN 'Menghapus penduduk: ' || OLD.nama_lengkap || ' (' || OLD.nik || ')'
    END
  );
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER log_penduduk AFTER INSERT OR UPDATE OR DELETE ON public.penduduk
  FOR EACH ROW EXECUTE FUNCTION log_penduduk_changes();

-- Sinkronisasi nama tampilan akun:
-- profiles.nama_lengkap adalah salinan dari penduduk.nama_lengkap yang dipakai
-- untuk menyapa pengguna di antarmuka. Jika nama pada data penduduk diubah,
-- nama tampilan akun yang tertaut ikut diperbarui otomatis.
CREATE OR REPLACE FUNCTION sync_profile_nama_lengkap()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.nama_lengkap IS DISTINCT FROM OLD.nama_lengkap THEN
    UPDATE public.profiles
      SET nama_lengkap = NEW.nama_lengkap
      WHERE penduduk_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER penduduk_sync_profile_nama AFTER UPDATE ON public.penduduk
  FOR EACH ROW EXECUTE FUNCTION sync_profile_nama_lengkap();

-- ============================================================
-- 16. AKTIFKAN ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dusun ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rw ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rt ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kartu_keluarga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.penduduk ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jenis_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.permohonan_surat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.laporan_perubahan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.antrian ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifikasi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.log_aktivitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pengumuman ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bantuan_sosial ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- 17. KEBIJAKAN RLS PER TABEL (SINTAKS DIPERBAIKI)
-- ============================================================

-- 17a. PROFILES
CREATE POLICY "Admin/Operator bisa semua profiles" ON public.profiles
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'))
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "User bisa lihat & ubah profil sendiri" ON public.profiles
  FOR SELECT TO authenticated
  USING (id = auth.uid());

CREATE POLICY "User bisa update profil sendiri" ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid() AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- 17b. DUSUN
CREATE POLICY "Admin/Operator all dusun" ON public.dusun
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Kadus lihat dusun sendiri" ON public.dusun
  FOR SELECT TO authenticated
  USING (id = get_my_dusun_id());

CREATE POLICY "Warga lihat semua dusun" ON public.dusun
  FOR SELECT TO authenticated
  USING (get_my_role() = 'warga');

-- 17c. RW
CREATE POLICY "Admin/Operator all rw" ON public.rw
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Kadus lihat rw di dusunnya" ON public.rw
  FOR SELECT TO authenticated
  USING (dusun_id = get_my_dusun_id());

CREATE POLICY "Warga lihat semua rw" ON public.rw
  FOR SELECT TO authenticated
  USING (get_my_role() = 'warga');

-- 17d. RT
CREATE POLICY "Admin/Operator all rt" ON public.rt
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Kadus lihat rt di dusunnya" ON public.rt
  FOR SELECT TO authenticated
  USING (rw_id IN (SELECT id FROM public.rw WHERE dusun_id = get_my_dusun_id()));

CREATE POLICY "Warga lihat semua rt" ON public.rt
  FOR SELECT TO authenticated
  USING (get_my_role() = 'warga');

-- 17e. KARTU KELUARGA
CREATE POLICY "Admin/Operator all KK" ON public.kartu_keluarga
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Kadus lihat KK di dusunnya" ON public.kartu_keluarga
  FOR SELECT TO authenticated
  USING (dusun_id = get_my_dusun_id());

CREATE POLICY "Warga lihat KK sendiri" ON public.kartu_keluarga
  FOR SELECT TO authenticated
  USING (no_kk = (SELECT no_kk FROM public.penduduk WHERE id = get_my_penduduk_id()));

-- 17f. PENDUDUK
CREATE POLICY "Admin/Operator all penduduk" ON public.penduduk
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Kadus lihat penduduk dusunnya" ON public.penduduk
  FOR SELECT TO authenticated
  USING (dusun_id = get_my_dusun_id());

CREATE POLICY "Warga lihat data diri sendiri" ON public.penduduk
  FOR SELECT TO authenticated
  USING (id = get_my_penduduk_id());

CREATE POLICY "Warga update data sendiri terbatas" ON public.penduduk
  FOR UPDATE TO authenticated
  USING (id = get_my_penduduk_id())
  WITH CHECK (id = get_my_penduduk_id());

-- 17g. JENIS SURAT (diperbaiki: pisah INSERT, UPDATE, DELETE)
CREATE POLICY "Semua role lihat jenis surat" ON public.jenis_surat
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admin/Operator insert jenis surat" ON public.jenis_surat
  FOR INSERT TO authenticated
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Admin/Operator update jenis surat" ON public.jenis_surat
  FOR UPDATE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'))
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Admin/Operator delete jenis surat" ON public.jenis_surat
  FOR DELETE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

-- 17h. PERMOHONAN SURAT
CREATE POLICY "Warga lihat permohonan sendiri" ON public.permohonan_surat
  FOR SELECT TO authenticated
  USING (penduduk_id = get_my_penduduk_id());
CREATE POLICY "Warga buat permohonan" ON public.permohonan_surat
  FOR INSERT TO authenticated
  WITH CHECK (penduduk_id = get_my_penduduk_id());
CREATE POLICY "Operator lihat semua permohonan" ON public.permohonan_surat
  FOR SELECT TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));
CREATE POLICY "Operator update status permohonan" ON public.permohonan_surat
  FOR UPDATE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'))
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

-- 17i. LAPORAN PERUBAHAN
CREATE POLICY "Warga lihat laporan sendiri" ON public.laporan_perubahan
  FOR SELECT TO authenticated
  USING (penduduk_id = get_my_penduduk_id());
CREATE POLICY "Warga buat laporan" ON public.laporan_perubahan
  FOR INSERT TO authenticated
  WITH CHECK (penduduk_id = get_my_penduduk_id());
CREATE POLICY "Operator lihat semua laporan" ON public.laporan_perubahan
  FOR SELECT TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));
CREATE POLICY "Operator update status laporan" ON public.laporan_perubahan
  FOR UPDATE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

-- 17j. ANTRIAN (anon diizinkan insert & select)
CREATE POLICY "Siapa saja bisa ambil antrian" ON public.antrian
  FOR INSERT TO authenticated, anon
  WITH CHECK (true);
CREATE POLICY "Semua lihat antrian" ON public.antrian
  FOR SELECT TO authenticated, anon
  USING (true);
CREATE POLICY "Operator update antrian" ON public.antrian
  FOR UPDATE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Operator hapus antrian" ON public.antrian
  FOR DELETE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

-- 17k. NOTIFIKASI
CREATE POLICY "User lihat notifikasi sendiri" ON public.notifikasi
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());
CREATE POLICY "Admin lihat semua notifikasi" ON public.notifikasi
  FOR SELECT TO authenticated
  USING (get_my_role() = 'admin');
CREATE POLICY "Sistem insert notifikasi" ON public.notifikasi
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- 17l. LOG AKTIVITAS
CREATE POLICY "Admin/Operator lihat semua log" ON public.log_aktivitas
  FOR SELECT TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));
CREATE POLICY "User lihat log sendiri" ON public.log_aktivitas
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

-- 17m. PENGUMUMAN (diperbaiki: pisah INSERT, UPDATE, DELETE)
CREATE POLICY "Semua lihat pengumuman" ON public.pengumuman
  FOR SELECT TO authenticated, anon USING (true);

CREATE POLICY "Operator insert pengumuman" ON public.pengumuman
  FOR INSERT TO authenticated
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Operator update pengumuman" ON public.pengumuman
  FOR UPDATE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'))
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

CREATE POLICY "Operator delete pengumuman" ON public.pengumuman
  FOR DELETE TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));

-- 17n. BANTUAN SOSIAL
CREATE POLICY "Admin/Operator all bansos" ON public.bantuan_sosial
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'));
CREATE POLICY "Kadus lihat bansos dusunnya" ON public.bantuan_sosial
  FOR SELECT TO authenticated
  USING (penduduk_id IN (SELECT id FROM public.penduduk WHERE dusun_id = get_my_dusun_id()));

-- ============================================================
-- 18. DATA SEED AWAL (Contoh)
-- ============================================================
INSERT INTO public.dusun (nama_dusun) VALUES
  ('Dusun Krajan'),
  ('Dusun Sumberjo'),
  ('Dusun Waru')
ON CONFLICT (nama_dusun) DO NOTHING;

CREATE OR REPLACE FUNCTION get_agama_count()
RETURNS TABLE(agama text, count bigint) AS $$
  SELECT agama, COUNT(*)::bigint FROM penduduk GROUP BY agama;
$$ LANGUAGE sql;

CREATE OR REPLACE FUNCTION get_pendidikan_count()
RETURNS TABLE(pendidikan text, count bigint) AS $$
  SELECT pendidikan, COUNT(*)::bigint FROM penduduk GROUP BY pendidikan;
$$ LANGUAGE sql;

-- ============================================================
-- 18. FITUR BERITA (tabel, indeks, trigger, RLS, RPC)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.berita (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  judul        VARCHAR(200) NOT NULL,
  slug         VARCHAR(220) UNIQUE NOT NULL,
  ringkasan    TEXT,
  isi          TEXT NOT NULL,
  kategori     VARCHAR(50) NOT NULL DEFAULT 'Umum',
  gambar_url   TEXT,
  status       VARCHAR(12) NOT NULL DEFAULT 'draft'
               CHECK (status IN ('draft', 'publikasi')),
  penulis_id   UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  dilihat      INTEGER NOT NULL DEFAULT 0,
  published_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_berita_status_pub
  ON public.berita(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_berita_kategori ON public.berita(kategori);

DROP TRIGGER IF EXISTS update_berita_updated_at ON public.berita;
CREATE TRIGGER update_berita_updated_at BEFORE UPDATE ON public.berita
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

ALTER TABLE public.berita ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Publik lihat berita publikasi" ON public.berita
  FOR SELECT TO anon, authenticated
  USING (status = 'publikasi');

CREATE POLICY "Admin/Operator kelola berita" ON public.berita
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'))
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

CREATE OR REPLACE FUNCTION public.increment_berita_view(berita_slug TEXT)
RETURNS void AS $$
  UPDATE public.berita SET dilihat = dilihat + 1
  WHERE slug = berita_slug AND status = 'publikasi';
$$ LANGUAGE sql SECURITY DEFINER;

GRANT EXECUTE ON FUNCTION public.increment_berita_view(TEXT)
  TO anon, authenticated;

-- Master kategori berita (dapat dikelola dari dashboard)
CREATE TABLE IF NOT EXISTS public.kategori_berita (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nama       VARCHAR(60) UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.kategori_berita ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Publik lihat kategori berita" ON public.kategori_berita
  FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Admin/Operator kelola kategori berita" ON public.kategori_berita
  FOR ALL TO authenticated
  USING (get_my_role() IN ('admin', 'operator'))
  WITH CHECK (get_my_role() IN ('admin', 'operator'));

INSERT INTO public.kategori_berita (nama) VALUES
  ('Umum'), ('Pembangunan'), ('Kesehatan'), ('Pendidikan'),
  ('Ekonomi & UMKM'), ('Sosial & Budaya'), ('Kegiatan Desa'),
  ('Perikanan & Kelautan')
ON CONFLICT (nama) DO NOTHING;

-- ============================================================
-- Selesai. Database siap digunakan.
-- ============================================================