"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTheme } from "@/components/theme-provider";
import {
  AlertTriangle,
  BarChart3,
  Bell,
  ChevronDown,
  ClipboardList,
  FileText,
  GitBranch,
  Globe,
  Heart,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Moon,
  Newspaper,
  Printer,
  Receipt,
  ShieldCheck,
  Sun,
  Ticket,
  UserRound,
  Users,
  X,
} from "lucide-react";

type LucideIcon = typeof Users;
type MenuItem = { name: string; href: string; icon: LucideIcon };
// label null = item lepas tanpa kategori (mis. Dashboard);
// label terisi = kategori yang bisa dilipat (collapsible)
type MenuGroup = { label: string | null; icon?: LucideIcon; items: MenuItem[] };

const MENU_GROUPS: Record<string, MenuGroup[]> = {
  admin: [
    {
      label: null,
      items: [{ name: "Dashboard", href: "/admin", icon: LayoutDashboard }],
    },
    {
      label: "Kependudukan",
      icon: Users,
      items: [
        { name: "Data Penduduk", href: "/admin/penduduk", icon: Users },
        { name: "Kartu Keluarga", href: "/admin/kk", icon: Home },
        { name: "Wilayah (Dusun/RW/RT)", href: "/admin/wilayah", icon: GitBranch },
      ],
    },
    {
      label: "Layanan Surat",
      icon: FileText,
      items: [
        { name: "Jenis Surat", href: "/admin/surat/jenis", icon: FileText },
        {
          name: "Permohonan Surat",
          href: "/admin/surat/permohonan",
          icon: ClipboardList,
        },
      ],
    },
    {
      label: "Pelayanan & Informasi",
      icon: Megaphone,
      items: [
        { name: "Antrian Pelayanan", href: "/admin/antrian", icon: Ticket },
        {
          name: "Laporan Perubahan",
          href: "/admin/laporan-perubahan",
          icon: AlertTriangle,
        },
        { name: "Bantuan Sosial", href: "/admin/bansos", icon: Heart },
        { name: "Berita", href: "/admin/berita", icon: Newspaper },
        { name: "Pengumuman", href: "/admin/pengumuman", icon: Megaphone },
      ],
    },
    {
      label: "Analitik & Sistem",
      icon: BarChart3,
      items: [
        { name: "Statistik", href: "/admin/statistik", icon: BarChart3 },
        { name: "Cetak Laporan", href: "/admin/cetak-laporan", icon: Printer },
        { name: "Peta Wilayah", href: "/admin/peta", icon: MapPin },
        { name: "Log Aktivitas", href: "/admin/log-aktivitas", icon: Receipt },
      ],
    },
  ],
  operator: [
    {
      label: null,
      items: [{ name: "Dashboard", href: "/admin", icon: LayoutDashboard }],
    },
    {
      label: "Kependudukan",
      icon: Users,
      items: [
        { name: "Data Penduduk", href: "/admin/penduduk", icon: Users },
        { name: "Kartu Keluarga", href: "/admin/kk", icon: Home },
      ],
    },
    {
      label: "Pelayanan",
      icon: ClipboardList,
      items: [
        { name: "Antrian Pelayanan", href: "/admin/antrian", icon: Ticket },
        {
          name: "Permohonan Surat",
          href: "/admin/surat/permohonan",
          icon: ClipboardList,
        },
        {
          name: "Laporan Perubahan",
          href: "/admin/laporan-perubahan",
          icon: AlertTriangle,
        },
        { name: "Berita", href: "/admin/berita", icon: Newspaper },
        { name: "Pengumuman", href: "/admin/pengumuman", icon: Megaphone },
        { name: "Cetak Laporan", href: "/admin/cetak-laporan", icon: Printer },
      ],
    },
  ],
  kadus: [
    {
      label: null,
      items: [{ name: "Dashboard", href: "/admin", icon: LayoutDashboard }],
    },
    {
      label: "Wilayah Saya",
      icon: Users,
      items: [
        {
          name: "Data Penduduk (Dusun Saya)",
          href: "/admin/penduduk",
          icon: Users,
        },
        {
          name: "Permohonan Surat",
          href: "/admin/surat/permohonan",
          icon: ClipboardList,
        },
      ],
    },
  ],
  warga: [
    {
      label: null,
      items: [{ name: "Dashboard", href: "/warga", icon: LayoutDashboard }],
    },
    {
      label: "Data Saya",
      icon: UserRound,
      items: [
        { name: "Profil Saya", href: "/warga/profil", icon: UserRound },
        { name: "Keluarga Saya", href: "/warga/keluarga", icon: Home },
      ],
    },
    {
      label: "Layanan",
      icon: FileText,
      items: [
        { name: "Ajukan Surat", href: "/warga/surat", icon: FileText },
        {
          name: "Laporan Perubahan",
          href: "/warga/laporan",
          icon: AlertTriangle,
        },
      ],
    },
    {
      label: null,
      items: [{ name: "Notifikasi", href: "/warga/notifikasi", icon: Bell }],
    },
  ],
};

const ROLE_LABEL: Record<string, string> = {
  admin: "Administrator",
  operator: "Operator Desa",
  kadus: "Kepala Dusun",
  warga: "Warga",
};

interface DashboardShellProps {
  role: string;
  email: string;
  namaLengkap: string;
  children: React.ReactNode;
}

export function DashboardShell({
  role,
  email,
  namaLengkap,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);

  const groups = MENU_GROUPS[role] ?? MENU_GROUPS.warga;
  const rootHref = role === "warga" ? "/warga" : "/admin";

  const isActive = (href: string) =>
    href === rootHref
      ? pathname === href
      : pathname === href || pathname.startsWith(href + "/");

  // Kategori terbuka secara default jika memuat halaman aktif
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const state: Record<string, boolean> = {};
    for (const g of groups) {
      if (g.label) state[g.label] = g.items.some((it) => isActive(it.href));
    }
    return state;
  });

  useEffect(() => {
    setMobileOpen(false);
    // Pastikan kategori yang memuat rute aktif selalu terbuka
    setOpenGroups((prev) => {
      const next = { ...prev };
      for (const g of groups) {
        if (g.label && g.items.some((it) => isActive(it.href))) {
          next[g.label] = true;
        }
      }
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  };

  const itemLink = (item: MenuItem, nested = false) => (
    <Link
      key={item.href}
      href={item.href}
      className={cn(
        "flex items-center gap-2.5 rounded-md py-1.5 text-sm font-medium transition-colors border-l-2",
        nested ? "pl-6 pr-2.5" : "px-2.5",
        isActive(item.href)
          ? "border-sky-300 bg-white/10 text-white"
          : "border-transparent text-white/70 hover:bg-white/5 hover:text-white",
      )}
    >
      <item.icon className="h-4 w-4 shrink-0" aria-hidden />
      <span className="truncate">{item.name}</span>
    </Link>
  );

  const navContent = (
    <nav
      className="flex-1 min-h-0 overflow-y-auto p-2 space-y-0.5"
      aria-label="Navigasi dashboard"
    >
      {groups.map((group, gi) => {
        if (!group.label) {
          return (
            <div key={`free-${gi}`} className="space-y-0.5">
              {group.items.map((item) => itemLink(item))}
            </div>
          );
        }
        const open = openGroups[group.label] ?? false;
        const groupActive = group.items.some((it) => isActive(it.href));
        const GroupIcon = group.icon;
        return (
          <div key={group.label} className="pt-0.5">
            <button
              type="button"
              aria-expanded={open}
              onClick={() =>
                setOpenGroups((prev) => ({
                  ...prev,
                  [group.label as string]: !open,
                }))
              }
              className={cn(
                "flex w-full items-center gap-2 rounded-md px-2.5 py-1 text-[11px] leading-4 font-semibold uppercase tracking-wider transition-colors cursor-pointer",
                groupActive
                  ? "text-white"
                  : "text-white/45 hover:text-white/80",
              )}
            >
              {GroupIcon && <GroupIcon className="h-3.5 w-3.5 shrink-0" aria-hidden />}
              <span className="flex-1 text-left truncate">{group.label}</span>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 transition-transform duration-200",
                  open ? "rotate-180" : "",
                )}
                aria-hidden
              />
            </button>
            {open && (
              <div className="mt-0.5 space-y-0.5">
                {group.items.map((item) => itemLink(item, true))}
              </div>
            )}
          </div>
        );
      })}
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-2.5 border-b border-white/10 px-3 py-2.5 shrink-0">
      <Image
        src="/logo-desa.png"
        alt="Lambang Kabupaten Morowali"
        width={40}
        height={46}
        className="h-9 w-auto shrink-0"
      />
      <span className="flex flex-col leading-tight min-w-0">
        <span className="text-[10px] font-semibold uppercase tracking-wide text-white/55 truncate">
          Pemerintah Desa
        </span>
        <span className="text-sm font-bold uppercase tracking-wide text-white truncate">
          Waru-Waru
        </span>
        <span className="text-[10px] text-white/55 truncate">
          Kabupaten Morowali
        </span>
      </span>
    </div>
  );

  const sidebarFooter = (
    <div className="border-t border-white/10 p-2 shrink-0">
      <Link
        href="/"
        className="flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-white/70 hover:bg-white/5 hover:text-white transition-colors"
      >
        <Globe className="h-4 w-4" aria-hidden />
        Lihat Situs Desa
      </Link>
    </div>
  );

  const initials = (namaLengkap || email || "U").charAt(0).toUpperCase();

  return (
    <div className="flex h-screen bg-muted/30">
      {/* Sidebar desktop — biru tua khas instansi pemerintahan */}
      <aside className="hidden lg:flex w-64 flex-col bg-primary-900 dark:bg-primary-950">
        {brand}
        {navContent}
        {sidebarFooter}
      </aside>

      {/* Sidebar mobile (overlay) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Tutup menu"
            className="absolute inset-0 bg-black/50 cursor-pointer"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col bg-primary-900 shadow-xl">
            <div className="flex items-center justify-between pr-2 shrink-0">
              {brand}
              <Button
                variant="ghost"
                size="icon"
                className="cursor-pointer text-white hover:bg-white/10 hover:text-white"
                aria-label="Tutup menu"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5" />
              </Button>
            </div>
            {navContent}
            {sidebarFooter}
          </aside>
        </div>
      )}

      {/* Area utama */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b bg-background px-4 md:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden cursor-pointer"
              aria-label="Buka menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h2 className="text-base md:text-lg font-semibold truncate leading-tight">
                {role === "warga" ? "Layanan Warga" : "Administrasi Desa"}
              </h2>
              <p className="hidden md:block text-xs text-muted-foreground truncate">
                Sistem Informasi Kependudukan Desa Waru-Waru
              </p>
            </div>
            <Badge
              variant="secondary"
              className="hidden sm:inline-flex capitalize"
            >
              <ShieldCheck className="mr-1 h-3 w-3" aria-hidden />
              {ROLE_LABEL[role] ?? role}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              variant="ghost"
              size="icon"
              className="cursor-pointer"
              aria-label={
                theme === "dark" ? "Aktifkan mode terang" : "Aktifkan mode gelap"
              }
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 h-9 px-2 rounded-full cursor-pointer"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden md:block text-sm font-medium max-w-[140px] truncate">
                    {namaLengkap || email}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="font-normal">
                  <p className="text-sm font-medium truncate">
                    {namaLengkap || "Pengguna"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-1">
                    {email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {role === "warga" && (
                  <DropdownMenuItem asChild>
                    <Link href="/warga/profil" className="cursor-pointer">
                      <UserRound className="mr-2 h-4 w-4" />
                      Profil Saya
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/" className="cursor-pointer">
                    <Globe className="mr-2 h-4 w-4" />
                    Lihat Situs Desa
                  </Link>
                </DropdownMenuItem>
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
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
