"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import type { User } from "@supabase/supabase-js";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { DESA } from "@/lib/desa";
import {
  Bell,
  ChevronDown,
  ClipboardList,
  Clock,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Phone,
  Ticket,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";

const MAIN_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/profil-desa", label: "Profil Desa" },
  { href: "/berita", label: "Berita" },
  { href: "/statistik", label: "Statistik" },
  { href: "/pengumuman", label: "Pengumuman" },
];

const LAYANAN_LINKS = [
  { href: "/antrian", label: "Antrian Online", icon: Ticket },
  { href: "/warga/surat", label: "Ajukan Surat", icon: FileText },
  { href: "/warga/laporan", label: "Lapor Perubahan", icon: ClipboardList },
  { href: "/warga/keluarga", label: "Data Keluarga", icon: UsersRound },
  { href: "/warga/notifikasi", label: "Notifikasi", icon: Bell },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string>("warga");
  const [namaLengkap, setNamaLengkap] = useState<string>("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const loadProfile = async (currentUser: User | null) => {
      setUser(currentUser);
      if (!currentUser) {
        setRole("warga");
        setNamaLengkap("");
        return;
      }
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, nama_lengkap")
        .eq("id", currentUser.id)
        .single();
      setRole(profile?.role || "warga");
      setNamaLengkap(profile?.nama_lengkap || currentUser.email || "");
    };

    supabase.auth.getUser().then(({ data }) => loadProfile(data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      loadProfile(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Navbar mengerut & memunculkan mini-logo setelah di-scroll
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 140);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const dashboardPath = ["admin", "operator", "kadus"].includes(role)
    ? "/admin"
    : "/warga";
  const initials = (namaLengkap || user?.email || "U").charAt(0).toUpperCase();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const layananActive = LAYANAN_LINKS.some((l) => isActive(l.href));

  const userMenu = (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 rounded-full border bg-card py-1 pl-1 pr-2.5 transition-colors hover:bg-accent cursor-pointer"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs bg-primary text-primary-foreground font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>
          <span className="hidden sm:block text-sm font-medium max-w-[140px] truncate text-foreground">
            {namaLengkap || user?.email}
          </span>
          <ChevronDown
            className="hidden sm:block h-4 w-4 text-muted-foreground"
            aria-hidden
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="text-sm font-medium leading-none truncate">
            {namaLengkap || "Pengguna"}
          </p>
          <p className="text-xs leading-none text-muted-foreground truncate mt-1.5">
            {user?.email}
          </p>
          <p className="text-xs leading-none text-muted-foreground capitalize mt-1.5">
            Peran: <span className="font-medium text-primary">{role}</span>
          </p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href={dashboardPath} className="cursor-pointer">
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Buka Dashboard
          </Link>
        </DropdownMenuItem>
        {role === "warga" && (
          <DropdownMenuItem asChild>
            <Link href="/warga/profil" className="cursor-pointer">
              <UserRound className="mr-2 h-4 w-4" />
              Profil Saya
            </Link>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="text-destructive cursor-pointer focus:text-destructive"
        >
          <LogOut className="mr-2 h-4 w-4" />
          Keluar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      {/* ===== Utility bar ===== */}
      <div className="bg-primary-950 text-white/90 text-xs">
        <div className="container flex h-9 items-center justify-between gap-4">
          <p className="flex items-center gap-1.5 truncate">
            <Clock className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden />
            <span className="truncate">Jam Pelayanan: {DESA.jamPelayanan}</span>
          </p>
          <div className="flex items-center divide-x divide-white/15">
            <a
              href={`tel:${DESA.telepon.replace(/\s/g, "")}`}
              className="hidden sm:flex items-center gap-1.5 px-3 hover:text-white transition-colors"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden />
              {DESA.telepon}
            </a>
            <a
              href={`mailto:${DESA.email}`}
              className="flex items-center gap-1.5 px-3 hover:text-white transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden />
              <span className="hidden sm:inline">{DESA.email}</span>
              <span className="sm:hidden">Email</span>
            </a>
          </div>
        </div>
      </div>

      {/* ===== Banner identitas ===== */}
      <div className="border-b bg-background">
        <div className="container flex items-center justify-between gap-4 py-4">
          <Link href="/" className="flex items-center gap-3.5 min-w-0">
            <Image
              src="/logo-desa.png"
              alt="Lambang Kabupaten Morowali"
              width={60}
              height={68}
              priority
              className="h-13 w-auto sm:h-16 shrink-0"
            />
            <span className="flex flex-col leading-tight min-w-0">
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground truncate">
                Pemerintah Kabupaten Morowali
              </span>
              <span className="text-lg sm:text-2xl font-extrabold uppercase tracking-tight text-primary truncate">
                Desa Waru-Waru
              </span>
              <span className="text-[10px] sm:text-xs text-muted-foreground truncate">
                Kecamatan Bungku Selatan · Provinsi Sulawesi Tengah
              </span>
            </span>
          </Link>

          {/* Profil / autentikasi */}
          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              userMenu
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/auth/login">
                  <Button variant="outline" size="sm" className="cursor-pointer">
                    Masuk
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="sm" className="cursor-pointer font-semibold">
                    Daftar Akun
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ===== Navbar sticky ===== */}
      <header
        className={cn(
          "sticky top-0 z-50 w-full bg-primary text-primary-foreground transition-shadow duration-300",
          scrolled ? "shadow-lg shadow-primary-950/20" : "shadow-md",
        )}
      >
        <div className="container flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            {/* Label ringkas (mobile) */}
            <span className="md:hidden py-3 text-sm font-bold uppercase tracking-wide">
              Menu Layanan
            </span>
            {/* Mini-logo saat di-scroll */}
            <AnimatePresence>
              {scrolled && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: "auto" }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.25 }}
                  className="hidden md:flex items-center gap-2 overflow-hidden"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white shrink-0">
                    <Image
                      src="/logo-desa.png"
                      alt=""
                      width={24}
                      height={27}
                      className="h-6 w-auto"
                    />
                  </span>
                  <span className="text-sm font-bold uppercase tracking-wide whitespace-nowrap pr-1">
                    Desa Waru-Waru
                  </span>
                  <span className="h-5 w-px bg-white/20 mr-1" aria-hidden />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Navigasi desktop */}
            <nav
              className="hidden md:flex items-center"
              aria-label="Navigasi utama"
            >
              {MAIN_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative px-4 py-3.5 text-sm font-semibold uppercase tracking-wide transition-colors hover:text-white",
                    isActive(link.href) ? "text-white" : "text-white/75",
                  )}
                >
                  {link.label}
                  {isActive(link.href) && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-sky-300"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              ))}

              {/* Dropdown Layanan */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className={cn(
                      "relative flex items-center gap-1 px-4 py-3.5 text-sm font-semibold uppercase tracking-wide transition-colors hover:text-white cursor-pointer",
                      layananActive ? "text-white" : "text-white/75",
                    )}
                  >
                    Layanan
                    <ChevronDown className="h-4 w-4" aria-hidden />
                    {layananActive && (
                      <motion.span
                        layoutId="nav-underline"
                        className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-sky-300"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                  <DropdownMenuLabel>Layanan Mandiri Warga</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {LAYANAN_LINKS.map((l) => (
                    <DropdownMenuItem key={l.href} asChild>
                      <Link href={l.href} className="cursor-pointer">
                        <l.icon className="mr-2 h-4 w-4 text-primary" />
                        {l.label}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </nav>
          </div>

          {/* Toggle menu (mobile) */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden cursor-pointer text-white hover:bg-white/10 hover:text-white"
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* ===== Drawer mobile ===== */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.nav
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="md:hidden overflow-hidden border-t border-white/15 bg-primary"
              aria-label="Menu mobile"
            >
              <div className="px-4 py-3 space-y-1">
                {MAIN_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "block rounded-md px-3 py-2.5 text-sm font-semibold uppercase tracking-wide hover:bg-white/10",
                      isActive(link.href) ? "bg-white/15" : "text-white/80",
                    )}
                  >
                    {link.label}
                  </Link>
                ))}
                <p className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-white/45">
                  Layanan Mandiri
                </p>
                {LAYANAN_LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-3 py-2.5 text-sm font-medium hover:bg-white/10",
                      isActive(l.href) ? "bg-white/15 text-white" : "text-white/80",
                    )}
                  >
                    <l.icon className="h-4 w-4" aria-hidden />
                    {l.label}
                  </Link>
                ))}
                {!user && (
                  <div className="flex gap-2 pt-3">
                    <Link href="/auth/login" className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full cursor-pointer border-white/40 bg-transparent text-white hover:bg-white/10 hover:text-white"
                      >
                        Masuk
                      </Button>
                    </Link>
                    <Link href="/auth/register" className="flex-1">
                      <Button className="w-full cursor-pointer bg-white text-primary hover:bg-white/90">
                        Daftar Akun
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
