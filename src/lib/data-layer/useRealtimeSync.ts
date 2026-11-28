"use client";

import { useEffect, useRef } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export type RealtimeEventFilter =
  | "ALL"
  | "CATALOG_UPDATED"
  | "BOOKING_UPDATED"
  | "INVENTORY_UPDATED"
  | "PAYMENT_UPDATED"
  | "RETURN_UPDATED"
  | "CATEGORY_UPDATED"
  | "SETTINGS_UPDATED";

/**
 * Universal hook providing real-time synchronization across:
 * 1. Multi-tab BroadcastChannel & Storage events
 * 2. Intra-window custom events
 * 3. Browser tab focus & visibility recovery
 * 4. Supabase PostgreSQL live change subscriptions (when Supabase is connected)
 */
export function useRealtimeSync(
  onUpdate: (event?: any) => void,
  filterTypes?: RealtimeEventFilter[]
) {
  const callbackRef = useRef(onUpdate);

  useEffect(() => {
    callbackRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    let isMounted = true;
    let debounceTimer: NodeJS.Timeout | null = null;

    const triggerCallback = (detail?: any) => {
      if (!isMounted) return;
      if (filterTypes && filterTypes.length > 0 && detail?.type) {
        if (!filterTypes.includes("ALL") && !filterTypes.includes(detail.type)) {
          return;
        }
      }

      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (isMounted) {
          callbackRef.current(detail);
        }
      }, 50);
    };

    // 1. BroadcastChannel (Cross-tab instant sync)
    let syncChannel: BroadcastChannel | null = null;
    let catalogChannel: BroadcastChannel | null = null;
    try {
      syncChannel = new BroadcastChannel("arayarent_sync_channel");
      syncChannel.onmessage = (e) => triggerCallback(e.data);
    } catch {}

    try {
      catalogChannel = new BroadcastChannel("arayarent_catalog_channel");
      catalogChannel.onmessage = (e) => triggerCallback(e.data);
    } catch {}

    // 2. Intra-window CustomEvents
    const handleStoreUpdated = (e: Event) => {
      const customEvent = e as CustomEvent;
      triggerCallback(customEvent.detail);
    };
    window.addEventListener("arayarent_store_updated", handleStoreUpdated);
    window.addEventListener("arayarent_catalog_updated", handleStoreUpdated);

    // 3. StorageEvent (cross-tab fallback)
    const handleStorageChange = (e: StorageEvent) => {
      if (
        !e.key ||
        e.key.startsWith("arayarent_")
      ) {
        triggerCallback({ type: "STORAGE_CHANGE", key: e.key });
      }
    };
    window.addEventListener("storage", handleStorageChange);

    // 4. Tab Visibility & Focus recovery
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        triggerCallback({ type: "TAB_FOCUSED" });
      }
    };
    window.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleVisibilityChange);

    // 5. Supabase Realtime Channels (when live Supabase is configured)
    let supabaseSubscription: any = null;
    if (isSupabaseConfigured()) {
      try {
        const supabase = getSupabaseBrowserClient();
        if (supabase) {
          const channelName = `realtime-sync-${Math.random().toString(36).substring(7)}`;
          supabaseSubscription = supabase
            .channel(channelName)
            .on(
              "postgres_changes",
              { event: "*", schema: "public" },
              (payload: any) => {
                triggerCallback({ type: "SUPABASE_REALTIME", payload });
              }
            )
            .subscribe();
        }
      } catch (err) {
        console.warn("[RealtimeSync] Supabase subscription warning:", err);
      }
    }

    return () => {
      isMounted = false;
      if (debounceTimer) clearTimeout(debounceTimer);
      if (syncChannel) syncChannel.close();
      if (catalogChannel) catalogChannel.close();
      window.removeEventListener("arayarent_store_updated", handleStoreUpdated);
      window.removeEventListener("arayarent_catalog_updated", handleStoreUpdated);
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleVisibilityChange);

      if (supabaseSubscription && isSupabaseConfigured()) {
        try {
          const supabase = getSupabaseBrowserClient();
          if (supabase) {
            supabase.removeChannel(supabaseSubscription);
          }
        } catch {}
      }
    };
  }, [filterTypes]);
}

