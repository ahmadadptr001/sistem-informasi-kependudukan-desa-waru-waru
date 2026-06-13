"use client";

import NumberFlow from "@number-flow/react";
import { motion } from "framer-motion";
import React from "react";

import { cn } from "@/lib/utils";

// Latar "permen" bergaris diagonal untuk lajur (track) batang grafik.
const css = `
.candy-bg {
  background-color: hsl(var(--muted));
  background-image: linear-gradient(
    135deg,
    hsl(var(--muted)) 25%,
    transparent 25.5%,
    transparent 50%,
    hsl(var(--muted)) 50.5%,
    hsl(var(--muted)) 75%,
    transparent 75.5%,
    transparent
  );
  background-size: 10px 10px;
}`;

export type StatBarItem = { label: string; value: number };

/**
 * Grafik batang vertikal beranimasi untuk data agregat (mis. jumlah penduduk
 * per agama/pendidikan/dusun). Angka dianimasikan dengan NumberFlow dan tinggi
 * batang proporsional terhadap nilai terbesar.
 */
export function StatBars({
  data,
  suffix = "",
  unit = "jiwa",
}: {
  data: StatBarItem[];
  suffix?: string;
  unit?: string;
}) {
  if (!data || data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Belum ada data.
      </p>
    );
  }
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <>
      <style>{css}</style>
      <div className="flex h-72 items-end justify-center gap-2 sm:gap-3 overflow-x-auto pb-1">
        {data.map((item, index) => (
          <Bar
            key={item.label}
            value={item.value}
            heightPct={(item.value / max) * 100}
            label={item.label}
            highlight={item.value === max}
            suffix={suffix}
            unit={unit}
            delay={index * 0.12}
          />
        ))}
      </div>
    </>
  );
}

function Bar({
  value,
  heightPct,
  label,
  highlight,
  suffix,
  unit,
  delay,
}: {
  value: number;
  heightPct: number;
  label: string;
  highlight: boolean;
  suffix: string;
  unit: string;
  delay: number;
}) {
  return (
    <div className="group flex h-full min-w-16 flex-1 max-w-28 flex-col items-center">
      {/* Lajur batang */}
      <div className="candy-bg relative flex-1 w-full overflow-hidden rounded-3xl">
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          whileInView={{ opacity: 1, height: `${Math.max(heightPct, 8)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, type: "spring", damping: 18, delay }}
          className={cn(
            "absolute bottom-0 w-full rounded-3xl p-2 text-primary-foreground flex items-start justify-center",
            highlight ? "bg-primary" : "bg-primary/70",
          )}
        >
          <span className="mt-1 inline-flex items-center justify-center rounded-full bg-white/15 px-2 py-1 text-sm font-semibold tabular-nums">
            <NumberFlow value={value} suffix={suffix} />
          </span>
        </motion.div>
      </div>
      {/* Label */}
      <p
        className="mt-2 w-full truncate text-center text-xs font-medium text-muted-foreground"
        title={`${label}: ${value.toLocaleString("id-ID")} ${unit}`}
      >
        {label}
      </p>
    </div>
  );
}
