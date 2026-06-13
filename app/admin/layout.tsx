import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { DashboardShell } from "@/components/layout/DashboardShell";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/auth/login?redirect=/admin");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, nama_lengkap")
    .eq("id", user.id)
    .single();
  const role = profile?.role || "warga";
  if (!["admin", "operator", "kadus"].includes(role)) redirect("/warga");

  return (
    <DashboardShell
      role={role}
      email={user.email ?? ""}
      namaLengkap={profile?.nama_lengkap ?? ""}
    >
      {children}
    </DashboardShell>
  );
}
