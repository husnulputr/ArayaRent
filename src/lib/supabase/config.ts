export function getSupabaseUrl(): string | undefined {
  return process.env.NEXT_PUBLIC_SUPABASE_URL;
}

export function getSupabaseAnonKey(): string | undefined {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}

export function getSupabaseServiceKey(): string | undefined {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
}

export function isSupabaseConfigured(): boolean {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();

  if (!url || !anonKey) {
    return false;
  }

  // Check if still placeholder
  if (
    url.includes("your-project.supabase.co") ||
    anonKey.includes("your-anon-key-here") ||
    url.trim() === "" ||
    anonKey.trim() === ""
  ) {
    return false;
  }

  return true;
}

export function isMidtransConfigured(): boolean {
  const clientKey = process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY;
  const serverKey = process.env.MIDTRANS_SERVER_KEY;

  if (!clientKey || !serverKey) {
    return false;
  }

  if (
    clientKey.includes("SB-Mid-client-xxxxxxxxxxxx") ||
    serverKey.includes("SB-Mid-server-xxxxxxxxxxxx")
  ) {
    return false;
  }

  return true;
}
