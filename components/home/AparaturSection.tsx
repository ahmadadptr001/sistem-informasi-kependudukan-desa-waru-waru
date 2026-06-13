import { Quote } from "lucide-react";

// Tanpa foto wajah — perangkat ditampilkan dengan inisial agar tidak memakai
// foto orang yang tidak relevan. Ganti nama di bawah dengan data resmi desa.
const KEPALA_DESA = {
  nama: "(Nama Kepala Desa)",
  jabatan: "Kepala Desa Waru-Waru",
  sambutan:
    "Selamat datang di website resmi Desa Waru-Waru. Atas nama pemerintah desa, kami berkomitmen memberikan pelayanan yang cepat, transparan, dan berkeadilan bagi seluruh warga. Melalui sistem informasi ini, urusan administrasi kependudukan dapat warga selesaikan tanpa harus berulang kali datang ke kantor desa. Pintu kantor desa tetap terbuka untuk setiap aspirasi.",
};

const PERANGKAT = [
  { nama: "(Sekretaris Desa)", jabatan: "Sekretaris Desa" },
  { nama: "(Kaur Pemerintahan)", jabatan: "Kaur Pemerintahan" },
  { nama: "(Kaur Pembangunan)", jabatan: "Kaur Pembangunan" },
  { nama: "(Kaur Umum & Keuangan)", jabatan: "Kaur Umum & Keuangan" },
];

function inisial(nama: string) {
  const bersih = nama.replace(/[()]/g, "").trim();
  const kata = bersih.split(/\s+/).filter(Boolean);
  if (kata.length === 0) return "–";
  return (kata[0][0] + (kata[1]?.[0] ?? "")).toUpperCase();
}

export function AparaturSection() {
  return (
    <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] items-stretch">
      {/* Sambutan Kepala Desa */}
      <div className="relative overflow-hidden rounded-2xl bg-primary-900 text-white p-8 md:p-10">
        <Quote
          className="absolute -top-2 right-4 h-24 w-24 text-white/5"
          aria-hidden
        />
        <div className="relative">
          <p className="text-sm font-semibold uppercase tracking-wider text-sky-300">
            Sambutan Kepala Desa
          </p>
          <blockquote className="mt-4 text-base md:text-lg leading-relaxed text-white/90">
            “{KEPALA_DESA.sambutan}”
          </blockquote>
          <div className="mt-6 flex items-center gap-3">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/25 text-sm font-bold">
              {inisial(KEPALA_DESA.nama)}
            </span>
            <div>
              <p className="font-semibold">{KEPALA_DESA.nama}</p>
              <p className="text-sm text-white/70">{KEPALA_DESA.jabatan}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Perangkat desa */}
      <div className="grid gap-3 content-start">
        <p className="text-sm font-semibold uppercase tracking-wider text-primary">
          Perangkat Desa
        </p>
        {PERANGKAT.map((p) => (
          <div
            key={p.jabatan}
            className="flex items-center gap-3 rounded-xl border bg-card px-4 py-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-sm font-bold">
              {inisial(p.nama)}
            </span>
            <div className="min-w-0">
              <p className="font-medium truncate">{p.nama}</p>
              <p className="text-xs text-muted-foreground truncate">
                {p.jabatan}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
