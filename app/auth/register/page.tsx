"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/components/ui/use-toast";
import { CheckCircle2, Loader2 } from "lucide-react";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nik, setNik] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [checkingNik, setCheckingNik] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  // Verifikasi NIK terhadap database desa saat 16 digit terisi
  const handleNikBlur = async () => {
    if (nik.length !== 16) {
      setNamaLengkap("");
      return;
    }
    setCheckingNik(true);
    try {
      const res = await fetch("/api/verify-nik", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nik }),
      });
      const data = await res.json();
      if (res.ok) {
        setNamaLengkap(data.penduduk.nama_lengkap);
      } else {
        setNamaLengkap("");
        toast({
          title: "NIK tidak dapat digunakan",
          description:
            data.error ||
            "Pastikan NIK sudah terdaftar di database desa dan belum memiliki akun.",
          variant: "destructive",
        });
      }
    } finally {
      setCheckingNik(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({
        title: "Password terlalu pendek",
        description: "Gunakan minimal 6 karakter.",
        variant: "destructive",
      });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nik, email, password }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: "Berhasil",
          description: "Akun berhasil dibuat. Silakan masuk.",
        });
        router.push("/auth/login");
      } else {
        toast({
          title: "Gagal mendaftar",
          description: data.error || "Terjadi kesalahan",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Daftar Akun Warga</CardTitle>
        <CardDescription>
          Akun hanya dapat dibuat jika NIK Anda sudah terdaftar di database
          desa
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleRegister}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="nik">NIK (16 digit)</Label>
            <Input
              id="nik"
              inputMode="numeric"
              maxLength={16}
              value={nik}
              onChange={(e) => setNik(e.target.value.replace(/\D/g, ""))}
              onBlur={handleNikBlur}
              placeholder="Contoh: 7402xxxxxxxxxxxx"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="nama">Nama Lengkap</Label>
            <div className="relative">
              <Input
                id="nama"
                value={
                  checkingNik ? "Memeriksa NIK..." : namaLengkap
                }
                readOnly
                className="bg-muted pr-9"
                placeholder="Terisi otomatis setelah NIK valid"
              />
              {namaLengkap && !checkingNik && (
                <CheckCircle2
                  className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary"
                  aria-hidden
                />
              )}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground">Minimal 6 karakter</p>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4 pt-2">
          <Button
            type="submit"
            className="w-full cursor-pointer"
            disabled={loading || !namaLengkap}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memproses...
              </>
            ) : (
              "Daftar"
            )}
          </Button>
          <p className="text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link
              href="/auth/login"
              className="text-primary font-medium hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
