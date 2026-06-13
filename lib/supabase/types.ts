export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json }
  | Json[];

// Kolom nullable boleh dilewatkan saat insert (DB punya default/NULL)
type NullableOptional<T> = {
  [K in keyof T as null extends T[K] ? never : K]: T[K];
} & {
  [K in keyof T as null extends T[K] ? K : never]?: T[K];
};

type InsertRow<R, K extends keyof R> = NullableOptional<Omit<R, K>>;

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: "admin" | "operator" | "kadus" | "warga";
          penduduk_id: string | null;
          nama_lengkap: string | null;
          no_hp: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["profiles"]["Row"],
          "created_at" | "updated_at"
        >;
        Update: Partial<Database["public"]["Tables"]["profiles"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "fk_profiles_penduduk";
            columns: ["penduduk_id"];
            isOneToOne: false;
            referencedRelation: "penduduk";
            referencedColumns: ["id"];
          },
        ];
      };
      dusun: {
        Row: {
          id: number;
          nama_dusun: string;
          kadus_id: string | null;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["dusun"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["dusun"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "dusun_kadus_id_fkey";
            columns: ["kadus_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      rw: {
        Row: {
          id: number;
          dusun_id: number;
          no_rw: string;
          created_at?: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["rw"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["rw"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "rw_dusun_id_fkey";
            columns: ["dusun_id"];
            isOneToOne: false;
            referencedRelation: "dusun";
            referencedColumns: ["id"];
          },
        ];
      };
      rt: {
        Row: { id: number; rw_id: number; no_rt: string; created_at?: string };
        Insert: InsertRow<
          Database["public"]["Tables"]["rt"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["rt"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "rt_rw_id_fkey";
            columns: ["rw_id"];
            isOneToOne: false;
            referencedRelation: "rw";
            referencedColumns: ["id"];
          },
        ];
      };
      kartu_keluarga: {
        Row: {
          no_kk: string;
          alamat: string | null;
          dusun_id: number | null;
          rw: string | null;
          rt: string | null;
          kepala_keluarga_id: string | null;
          tgl_terbit: string | null;
          status: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["kartu_keluarga"]["Row"],
          "created_at" | "updated_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["kartu_keluarga"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "kartu_keluarga_dusun_id_fkey";
            columns: ["dusun_id"];
            isOneToOne: false;
            referencedRelation: "dusun";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_kepala_keluarga";
            columns: ["kepala_keluarga_id"];
            isOneToOne: false;
            referencedRelation: "penduduk";
            referencedColumns: ["id"];
          },
        ];
      };
      penduduk: {
        Row: {
          id: string;
          nik: string;
          no_kk: string | null;
          hubungan_keluarga: string | null;
          nama_lengkap: string;
          tempat_lahir: string | null;
          tanggal_lahir: string;
          jenis_kelamin: "L" | "P" | null;
          gol_darah: string | null;
          agama: string | null;
          status_perkawinan: string | null;
          pendidikan: string | null;
          pekerjaan: string | null;
          nama_ayah: string | null;
          nama_ibu: string | null;
          alamat: string | null;
          dusun_id: number | null;
          rw: string | null;
          rt: string | null;
          status_tinggal: string | null;
          foto_url: string | null;
          qr_token: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["penduduk"]["Row"],
          "id" | "created_at" | "updated_at" | "qr_token"
        >;
        Update: Partial<Database["public"]["Tables"]["penduduk"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "penduduk_dusun_id_fkey";
            columns: ["dusun_id"];
            isOneToOne: false;
            referencedRelation: "dusun";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "fk_penduduk_kk";
            columns: ["no_kk"];
            isOneToOne: false;
            referencedRelation: "kartu_keluarga";
            referencedColumns: ["no_kk"];
          },
        ];
      };
      jenis_surat: {
        Row: {
          id: number;
          nama_surat: string;
          kode: string;
          template_dokumen: string | null;
          syarat: string | null;
          aktif: boolean;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["jenis_surat"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<Database["public"]["Tables"]["jenis_surat"]["Insert"]>;
        Relationships: [];
      };
      permohonan_surat: {
        Row: {
          id: string;
          penduduk_id: string;
          jenis_surat_id: number;
          tujuan: string | null;
          keterangan: string | null;
          dokumen_pendukung_url: string[] | null;
          status: string;
          operator_id: string | null;
          file_surat_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["permohonan_surat"]["Row"],
          "id" | "created_at" | "updated_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["permohonan_surat"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "permohonan_surat_penduduk_id_fkey";
            columns: ["penduduk_id"];
            isOneToOne: false;
            referencedRelation: "penduduk";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "permohonan_surat_jenis_surat_id_fkey";
            columns: ["jenis_surat_id"];
            isOneToOne: false;
            referencedRelation: "jenis_surat";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "permohonan_surat_operator_id_fkey";
            columns: ["operator_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      laporan_perubahan: {
        Row: {
          id: string;
          penduduk_id: string;
          jenis_laporan: string;
          data_json: Json | null;
          file_pendukung_url: string[] | null;
          status: string;
          operator_id: string | null;
          catatan_operator: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["laporan_perubahan"]["Row"],
          "id" | "created_at" | "updated_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["laporan_perubahan"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "laporan_perubahan_penduduk_id_fkey";
            columns: ["penduduk_id"];
            isOneToOne: false;
            referencedRelation: "penduduk";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "laporan_perubahan_operator_id_fkey";
            columns: ["operator_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      antrian: {
        Row: {
          id: string;
          no_antrian: number;
          layanan: string;
          warga_id: string | null;
          nama_warga: string | null;
          status: string;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["antrian"]["Row"],
          "id" | "created_at" | "warga_id"
        > & { warga_id?: string | null };
        Update: Partial<Database["public"]["Tables"]["antrian"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "antrian_warga_id_fkey";
            columns: ["warga_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      notifikasi: {
        Row: {
          id: string;
          user_id: string;
          judul: string;
          pesan: string | null;
          dibaca: boolean;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["notifikasi"]["Row"],
          "id" | "created_at" | "dibaca"
        > & { dibaca?: boolean };
        Update: Partial<Database["public"]["Tables"]["notifikasi"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "notifikasi_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      log_aktivitas: {
        Row: {
          id: string;
          user_id: string | null;
          aksi: string;
          deskripsi: string | null;
          ip_address: string | null;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["log_aktivitas"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["log_aktivitas"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "log_aktivitas_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      pengumuman: {
        Row: {
          id: string;
          judul: string;
          isi: string | null;
          created_by: string | null;
          published_at: string;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["pengumuman"]["Row"],
          "id" | "created_at" | "created_by"
        > & { created_by?: string | null };
        Update: Partial<Database["public"]["Tables"]["pengumuman"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "pengumuman_created_by_fkey";
            columns: ["created_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      bantuan_sosial: {
        Row: {
          id: string;
          penduduk_id: string;
          program: string;
          tahun: number | null;
          status_penerima: string;
          keterangan: string | null;
          created_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["bantuan_sosial"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["bantuan_sosial"]["Insert"]
        >;
        Relationships: [
          {
            foreignKeyName: "bantuan_sosial_penduduk_id_fkey";
            columns: ["penduduk_id"];
            isOneToOne: false;
            referencedRelation: "penduduk";
            referencedColumns: ["id"];
          },
        ];
      };
      berita: {
        Row: {
          id: string;
          judul: string;
          slug: string;
          ringkasan: string | null;
          isi: string;
          kategori: string;
          gambar_url: string | null;
          status: "draft" | "publikasi";
          penulis_id: string | null;
          dilihat: number;
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: InsertRow<
          Database["public"]["Tables"]["berita"]["Row"],
          "id" | "created_at" | "updated_at" | "dilihat"
        > & { dilihat?: number };
        Update: Partial<Database["public"]["Tables"]["berita"]["Insert"]>;
        Relationships: [
          {
            foreignKeyName: "berita_penulis_id_fkey";
            columns: ["penulis_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      kategori_berita: {
        Row: { id: string; nama: string; created_at: string };
        Insert: InsertRow<
          Database["public"]["Tables"]["kategori_berita"]["Row"],
          "id" | "created_at"
        >;
        Update: Partial<
          Database["public"]["Tables"]["kategori_berita"]["Insert"]
        >;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      get_my_role: { Args: Record<PropertyKey, never>; Returns: string };
      get_my_penduduk_id: { Args: Record<PropertyKey, never>; Returns: string };
      get_my_dusun_id: { Args: Record<PropertyKey, never>; Returns: number };
      get_agama_count: {
        Args: Record<PropertyKey, never>;
        Returns: { agama: string | null; count: number }[];
      };
      get_pendidikan_count: {
        Args: Record<PropertyKey, never>;
        Returns: { pendidikan: string | null; count: number }[];
      };
      increment_berita_view: {
        Args: { berita_slug: string };
        Returns: undefined;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
