import { BeritaForm } from "@/components/berita/BeritaForm";

export default function TambahBeritaPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Tulis Berita</h1>
        <p className="text-muted-foreground mt-1">
          Buat artikel berita baru untuk situs desa.
        </p>
      </div>
      <BeritaForm />
    </div>
  );
}
