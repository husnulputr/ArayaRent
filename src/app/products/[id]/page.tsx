import React from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { products as staticProducts } from "@/data/products";
import { getServerProducts } from "@/lib/supabase/products-server";
import ProductDetailClient from "./ProductDetailClient";

export const instant = false;

export async function generateStaticParams() {
  return staticProducts.map((p) => ({
    id: p.id,
  }));
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const allProducts = await getServerProducts({ allowCookies: false });
  const product = allProducts.find((p) => p.id === id || p.slug === id || p.sku === id);

  if (!product) {
    return {
      title: "Busana Tidak Ditemukan",
    };
  }

  return {
    title: product.name,
    description: product.description || product.shortDescription,
    openGraph: {
      title: product.name,
      description: product.shortDescription,
      images: [product.image],
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const { id } = await params;
  const allProducts = await getServerProducts({ allowCookies: false });
  const product = allProducts.find((p) => p.id === id || p.slug === id || p.sku === id);

  if (!product) {
    notFound();
  }

  // Related products from the same category or popular products
  const related = allProducts
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.categorySlug === product.categorySlug || p.category === product.category)
    )
    .slice(0, 3);

  const fallbackRelated =
    related.length < 3
      ? [
          ...related,
          ...allProducts.filter(
            (p) => p.id !== product.id && !related.some((r) => r.id === p.id)
          ),
        ].slice(0, 3)
      : related;

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={fallbackRelated}
      allProducts={allProducts}
    />
  );
}
