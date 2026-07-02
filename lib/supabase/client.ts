import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/types/database";

let browserClient: SupabaseClient<Database> | null = null;

export type SupabaseSessionContext = {
  client: SupabaseClient<Database>;
  userId: string;
};

export function isSupabaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function getSupabaseBrowserClient() {
  if (!isSupabaseConfigured() || typeof window === "undefined") {
    return null;
  }

  if (!browserClient) {
    browserClient = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );
  }

  return browserClient;
}

export async function ensureAnonymousSession(): Promise<SupabaseSessionContext | null> {
  const client = getSupabaseBrowserClient();

  if (!client) {
    return null;
  }

  const { data: sessionData, error: sessionError } = await client.auth.getSession();

  if (sessionError) {
    throw new Error(sessionError.message);
  }

  if (sessionData.session?.user?.id) {
    return {
      client,
      userId: sessionData.session.user.id,
    };
  }

  const { data, error } = await client.auth.signInAnonymously();

  if (error) {
    throw new Error(error.message);
  }

  const userId = data.user?.id ?? data.session?.user.id;

  if (!userId) {
    throw new Error("Supabase anonymous sign-in did not return a user.");
  }

  return {
    client,
    userId,
  };
}
