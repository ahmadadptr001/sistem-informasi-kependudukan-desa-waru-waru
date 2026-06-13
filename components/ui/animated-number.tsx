"use client";

import NumberFlow from "@number-flow/react";

// Angka beranimasi (count-up) untuk kartu statistik.
export function AnimatedNumber({
  value,
  className,
}: {
  value: number;
  className?: string;
}) {
  return (
    <NumberFlow
      value={value}
      locales="id-ID"
      className={className}
      transformTiming={{ duration: 800, easing: "ease-out" }}
    />
  );
}
