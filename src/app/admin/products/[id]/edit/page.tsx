"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useParams } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { getProductById } from "@/lib/data-layer/store";
import { Product } from "@/types";

function EditProductContent() {
  const params = useParams();
  const id = params?.id as string;
  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getProductById(id).then((p) => {
        setProduct(p);
        setIsLoading(false);
      });
    }
  }, [id]);

  if (isLoading) {
    return (
      <div className="p-12 text-center text-xs text-[#766F70]">
        <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
        <span>Memuat data produk...</span>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="p-12 text-center">
        <p className="text-sm text-red-600 font-bold">Produk tidak ditemukan.</p>
      </div>
    );
  }

  return <ProductForm initialProduct={product} mode="edit" />;
}

export default function EditProductPage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-[#766F70]">
          <div className="w-8 h-8 border-3 border-[#5A294F]/20 border-t-[#5A294F] rounded-full animate-spin mx-auto mb-2" />
          <span>Memuat data busana...</span>
        </div>
      }
    >
      <EditProductContent />
    </Suspense>
  );
}
