"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart3,
  FileSpreadsheet,
  Heart,
  Printer,
  Users,
} from "lucide-react";

const LAPORAN = [
  {
    jenis: "rekap-penduduk",
    title: "Rekapitulasi Kependudukan",
    desc: "Ringkasan jumlah penduduk, KK, jenis kelamin, serta sebaran per dusun, agama, dan pendidikan.",
    icon: BarChart3,
  },
  {
    jenis: "daftar-penduduk",
    title: "Daftar Penduduk (Buku Induk)",
    desc: "Daftar lengkap seluruh penduduk: NIK, nama, jenis kelamin, tempat/tanggal lahir, pekerjaan, dan dusun.",
    icon: Users,
  },
  {
    jenis: "rekap-surat",
    title: "Rekap Permohonan Surat",
    desc: "Rekapitulasi seluruh permohonan surat beserta status dan jumlah per status.",
    icon: FileSpreadsheet,
  },
  {
    jenis: "rekap-bansos",
    title: "Rekap Bantuan Sosial",
    desc: "Daftar penerima bantuan sosial (PKH, BPNT, BLT) beserta program, tahun, dan status.",
    icon: Heart,
  },
];

export default function CetakLaporanPage() {
  const cetak = (jenis: string) =>
    window.open(`/api/laporan/cetak?jenis=${jenis}`, "_blank");

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Cetak Laporan</h1>
        <p className="text-muted-foreground mt-1">
          Pilih laporan untuk dibuka sebagai dokumen siap cetak (ber-kop desa).
          Gunakan tombol cetak pada pratinjau untuk mencetak atau menyimpan
          sebagai PDF.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {LAPORAN.map((l) => (
          <Card
            key={l.jenis}
            className="flex flex-col transition-shadow duration-200 hover:shadow-md hover:border-primary/30"
          >
            <CardHeader>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <l.icon className="h-5 w-5" aria-hidden />
              </div>
              <CardTitle className="text-lg">{l.title}</CardTitle>
              <CardDescription className="leading-relaxed">
                {l.desc}
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-auto">
              <Button
                className="cursor-pointer"
                onClick={() => cetak(l.jenis)}
              >
                <Printer className="mr-2 h-4 w-4" />
                Buka &amp; Cetak
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
