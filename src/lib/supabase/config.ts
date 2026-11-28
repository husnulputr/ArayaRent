export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    return false;
  }

  // Check if still placeholder
  if (
    url.includes("your-project.supabase.co") ||
    anonKey.includes("your-anon-key-here") ||
    url.trim() === ""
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
