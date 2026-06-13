import Link from "next/link";
import Image from "next/image";
import { DESA_IMAGES } from "@/lib/images";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Panel foto desa (desktop) */}
      <div className="relative hidden lg:block">
        <Image
          src={DESA_IMAGES.hero}
          alt="Pemandangan sawah Desa Waru-Waru"
          fill
          priority
          sizes="50vw"
          className="object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-slate-950/30"
          aria-hidden
        />
        <div className="absolute inset-0 flex flex-col justify-between p-10 text-white">
          <Link href="/" className="flex items-center gap-3 font-bold w-fit">
            <Image
              src="/logo-desa.png"
              alt="Lambang Kabupaten Morowali"
              width={44}
              height={50}
              className="h-11 w-auto"
            />
            <span className="flex flex-col leading-tight">
              <span className="uppercase tracking-wide">Desa Waru-Waru</span>
              <span className="text-[11px] font-normal text-white/75">
                Kabupaten Morowali
              </span>
            </span>
          </Link>
          <div className="max-w-md space-y-4">
            <h2 className="text-3xl font-bold leading-snug">
              Layanan desa kini dalam genggaman Anda
            </h2>
            <p className="text-white/80 leading-relaxed">
              Urus surat, pantau data keluarga, dan terima kabar resmi desa —
              kapan saja, di mana saja.
            </p>
            <p className="flex items-center gap-2 text-sm text-sky-300">
              <ShieldCheck className="h-4 w-4" aria-hidden />
              Data Anda dilindungi dan hanya dipakai untuk layanan desa
            </p>
          </div>
        </div>
      </div>

      {/* Panel formulir */}
      <div className="flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-background to-secondary p-4 py-10">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </Link>
            <Link href="/" className="flex items-center gap-2 font-bold lg:hidden">
              <Image
                src="/logo-desa.png"
                alt="Lambang Kabupaten Morowali"
                width={36}
                height={41}
                className="h-9 w-auto"
              />
              <span className="text-primary uppercase tracking-wide text-sm">
                Desa Waru-Waru
              </span>
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
