import React, { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { products } from "@/data/products";
import ProductDetailClient from "./ProductDetailClient";
import { Product } from "@/types";

export const instant = false;

export async function generateStaticParams() {
  return products.map((p) => ({
    id: p.id,
  }));
}

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const product = products.find((p) => p.id === id || p.slug === id);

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
  const product = products.find((p) => p.id === id || p.slug === id);

  if (!product) {
    notFound();
  }

  // Related products from the same category or popular products
  const related = products
    .filter((p) => p.id !== product.id && (p.categorySlug === product.categorySlug || p.category === product.category))
    .slice(0, 3);

  const fallbackRelated = related.length < 3
    ? [...related, ...products.filter((p) => p.id !== product.id && !related.some(r => r.id === p.id))].slice(0, 3)
    : related;

  return (
    <ProductDetailClient
      product={product}
      relatedProducts={fallbackRelated}
      allProducts={products}
    />
  );
}

