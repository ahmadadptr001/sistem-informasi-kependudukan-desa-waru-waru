import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PendudukForm } from "@/components/penduduk/PendudukForm";

export default function TambahPendudukPage() {
  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/penduduk">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full cursor-pointer"
            aria-label="Kembali ke daftar penduduk"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Tambah Penduduk</h1>
      </div>
      <PendudukForm title="Form Data Penduduk Baru" />
    </div>
  );
}
