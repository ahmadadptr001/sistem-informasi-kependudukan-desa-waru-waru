// lib/supabase/client.ts
import { createBrowserClient } from "@supabase/ssr";
import { Database } from "./types";

export const createClient = () => {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Missing Supabase env variables");
  return createBrowserClient<Database>(url, key);
};
