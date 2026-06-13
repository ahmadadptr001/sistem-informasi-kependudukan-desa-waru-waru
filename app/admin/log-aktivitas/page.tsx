import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ScrollText } from "lucide-react";
import { format } from "date-fns";

export default async function LogAktivitasPage() {
  const supabase = await createServerSupabaseClient();
  const { data: logs } = await supabase
    .from("log_aktivitas")
    .select("*, profiles(nama_lengkap)")
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div>
        <h1 className="text-3xl font-bold">Log Aktivitas</h1>
        <p className="text-muted-foreground mt-1">
          100 aktivitas terakhir pengguna sistem
        </p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Riwayat Aktivitas Pengguna</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Waktu</TableHead>
                <TableHead>Pengguna</TableHead>
                <TableHead>Aksi</TableHead>
                <TableHead>Deskripsi</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs?.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap">
                    {format(new Date(log.created_at), "dd/MM/yyyy HH:mm")}
                  </TableCell>
                  <TableCell>
                    {log.profiles?.nama_lengkap || log.user_id || "-"}
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {log.aksi}
                  </TableCell>
                  <TableCell>{log.deskripsi}</TableCell>
                </TableRow>
              ))}
              {(!logs || logs.length === 0) && (
                <TableRow>
                  <TableCell
                    colSpan={4}
                    className="py-12 text-center text-muted-foreground"
                  >
                    <ScrollText
                      className="h-8 w-8 mx-auto mb-2 opacity-40"
                      aria-hidden
                    />
                    Belum ada aktivitas tercatat.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
