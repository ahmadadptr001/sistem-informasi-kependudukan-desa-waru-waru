import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { KkForm } from "@/components/kk/KkForm";

export default function TambahKkPage() {
  return (
    <div className="max-w-3xl mx-auto animate-fade-in-up">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/kk">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full cursor-pointer"
            aria-label="Kembali ke daftar KK"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold">Tambah Kartu Keluarga</h1>
      </div>
      <KkForm title="Form Kartu Keluarga Baru" />
    </div>
  );
}
