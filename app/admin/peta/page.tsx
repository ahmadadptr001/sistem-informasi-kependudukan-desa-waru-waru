import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MAPS_EMBED_URL } from "@/lib/desa";

export default function PetaPage() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Peta Wilayah Desa</h1>
        <p className="text-muted-foreground mt-1">
          Lokasi kantor desa dan wilayah Desa Waru-Waru
        </p>
      </div>
      <Card className="glass-card">
        <CardHeader>
          <CardTitle>Peta Wilayah</CardTitle>
          <CardDescription>
            Integrasi penanda dusun/RT/RW dan sebaran bansos dapat ditambahkan
            kemudian (Leaflet/Mapbox).
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-xl border h-[500px]">
            <iframe
              title="Peta wilayah Desa Waru-Waru"
              src={MAPS_EMBED_URL}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
