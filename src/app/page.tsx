import React from "react";
import { cacheLife, cacheTag } from "next/cache";
import { getServerProducts } from "@/lib/supabase/products-server";
import HomeClient from "@/components/HomeClient";
import type { Product } from "@/types";

async function getCachedPublishedCatalog(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("minutes");

  const allProducts = await getServerProducts({ allowCookies: false });
  const seenIds = new Set<string>();
  const seenSkus = new Set<string>();

  return allProducts.filter((p) => {
    if (!p || !p.id) return false;
    if ((p.publicationStatus || "published") !== "published") return false;
    if (seenIds.has(p.id)) return false;
    const skuKey = p.sku?.trim().toUpperCase();
    if (skuKey && seenSkus.has(skuKey)) return false;
    seenIds.add(p.id);
    if (skuKey) seenSkus.add(skuKey);
    return true;
  });
}

export default async function HomePage() {
  const initialProducts = await getCachedPublishedCatalog();
  return <HomeClient initialProducts={initialProducts} />;
}
