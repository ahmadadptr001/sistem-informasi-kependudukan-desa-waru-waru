"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bell, Loader2 } from "lucide-react";

type Notifikasi = {
  id: string;
  judul: string;
  pesan: string | null;
  dibaca: boolean;
  created_at: string;
};

export default function NotifikasiPage() {
  const supabase = useMemo(() => createClient(), []);
  const [notif, setNotif] = useState<Notifikasi[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNotif = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from("notifikasi")
          .select("id, judul, pesan, dibaca, created_at")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        setNotif((data as Notifikasi[]) || []);
      } finally {
        setLoading(false);
      }
    };
    fetchNotif();
  }, [supabase]);

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Notifikasi</h1>
        <p className="text-muted-foreground mt-1">
          Informasi status layanan dan pemberitahuan dari desa
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : notif.length > 0 ? (
        <div className="space-y-3">
          {notif.map((n) => (
            <Card key={n.id} className={n.dibaca ? "" : "border-primary/40"}>
              <CardContent className="p-4">
                <div className="flex justify-between items-start gap-3">
                  <p className="font-semibold">{n.judul}</p>
                  {!n.dibaca && <Badge className="shrink-0">Baru</Badge>}
                </div>
                {n.pesan && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {n.pesan}
                  </p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {new Date(n.created_at).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            <Bell className="h-8 w-8 mx-auto mb-3 opacity-40" aria-hidden />
            Belum ada notifikasi.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
