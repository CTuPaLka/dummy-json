"use client";

import Image from "next/image";

import type { Product } from "@/shared/model/types/product";
import { Button } from "@/shared/ui/Button";

type ProductCardProps = {
  product: Product;
  onAddToCart?: (product: Product) => void;
};

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <div
      style={{
        border: "1px solid rgba(0,0,0,0.1)",
        borderRadius: 12,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}>
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.title}
          width={280}
          height={180}
          style={{ objectFit: "cover", borderRadius: 8 }}
        />
      ) : null}
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
        <h3 style={{ margin: 0, fontSize: 16 }}>{product.title}</h3>
        <span style={{ fontWeight: 600 }}>{product.price.toFixed(2)} ₽</span>
      </div>
      <Button onClick={() => onAddToCart?.(product)}>В корзину</Button>
    </div>
  );
}
