import type { Metadata } from "next";
import { Public_Sans, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";

// Public Sans: font standar design system pemerintahan (USWDS), netral dan terbaca.
// Plus Jakarta Sans: untuk judul — dirancang untuk identitas pemerintahan Jakarta.
const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});
const jakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pemerintah Desa Waru-Waru — Kabupaten Morowali",
  description:
    "Website resmi Pemerintah Desa Waru-Waru, Kecamatan Bungku Selatan, Kabupaten Morowali, Sulawesi Tengah. Layanan administrasi kependudukan digital.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${publicSans.variable} ${jakartaSans.variable} font-sans`}
      >
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
