import type { Metadata } from "next";
import { getPublicStats, type GroupCount } from "@/lib/data/public-stats";
import { PageBanner } from "@/components/layout/PageBanner";
import { DESA_IMAGES } from "@/lib/images";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { StatBars, type StatBarItem } from "@/components/ui/statistics-card";
import { AnimatedNumber } from "@/components/ui/animated-number";
import { Home, MapPin, UsersRound, Venus, Mars } from "lucide-react";

export const metadata: Metadata = {
  title: "Statistik Penduduk - SIPENDUK Desa Waru-Waru",
  description:
    "Statistik kependudukan Desa Waru-Waru: jumlah penduduk, kartu keluarga, agama, dan pendidikan.",
};

const toBars = (data: GroupCount[]): StatBarItem[] =>
  data.map((d) => ({ label: d.label, value: d.count }));

export default async function StatistikPublikPage() {
  const stats = await getPublicStats();

  const ringkas = [
    { label: "Total Penduduk", value: stats.totalPenduduk, icon: UsersRound },
    { label: "Kartu Keluarga", value: stats.totalKK, icon: Home },
    { label: "Laki-laki", value: stats.totalLaki, icon: Mars },
    { label: "Perempuan", value: stats.totalPerempuan, icon: Venus },
    { label: "Jumlah Dusun", value: stats.totalDusun, icon: MapPin },
  ];

  return (
    <>
      <PageBanner
        eyebrow="Data Terbuka"
        title="Statistik Kependudukan"
        description="Data agregat kependudukan Desa Waru-Waru yang diperbarui secara berkala."
        image={DESA_IMAGES.senja}
      />
      <div className="container py-12 md:py-16 space-y-10">
        {/* Kartu ringkasan dengan angka beranimasi */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5 -mt-20 md:-mt-24 relative z-10">
          {ringkas.map((s) => (
            <Card
              key={s.label}
              className="bg-card/95 backdrop-blur shadow-lg shadow-black/5"
            >
              <CardContent className="p-5 flex flex-col gap-1.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <s.icon className="h-4.5 w-4.5" aria-hidden />
                </span>
                <AnimatedNumber
                  value={s.value}
                  className="text-3xl font-bold tabular-nums"
                />
                <span className="text-sm text-muted-foreground">{s.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Grafik batang beranimasi */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>Berdasarkan Agama</CardTitle>
              <CardDescription>Jumlah penduduk per agama</CardDescription>
            </CardHeader>
            <CardContent>
              <StatBars data={toBars(stats.agama)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Berdasarkan Pendidikan</CardTitle>
              <CardDescription>Jumlah penduduk per jenjang</CardDescription>
            </CardHeader>
            <CardContent>
              <StatBars data={toBars(stats.pendidikan)} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Penduduk per Dusun</CardTitle>
              <CardDescription>Sebaran jiwa tiap dusun</CardDescription>
            </CardHeader>
            <CardContent>
              <StatBars data={toBars(stats.dusun)} />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
