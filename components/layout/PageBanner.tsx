import Image from "next/image";

type PageBannerProps = {
  eyebrow: string;
  title: string;
  description?: string;
  image: string;
  imageAlt?: string;
};

// Banner halaman publik dengan foto desa + overlay gelap agar teks tetap kontras
export function PageBanner({
  eyebrow,
  title,
  description,
  image,
  imageAlt = "",
}: PageBannerProps) {
  return (
    <section className="relative isolate overflow-hidden">
      <Image
        src={image}
        alt={imageAlt}
        fill
        priority
        sizes="100vw"
        className="object-cover -z-10"
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-b from-slate-950/75 via-slate-950/60 to-slate-950/80"
        aria-hidden
      />
      <div className="container py-16 md:py-24 text-white">
        <p className="text-sm font-semibold uppercase tracking-wider text-sky-300 mb-3">
          {eyebrow}
        </p>
        <h1 className="text-3xl md:text-5xl font-bold tracking-tight max-w-3xl">
          {title}
        </h1>
        {description && (
          <p className="text-white/85 mt-4 text-lg leading-relaxed max-w-2xl">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
