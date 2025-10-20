"use client";

import { ProductCard } from "@/entities/product/ui/ProductCard";
import { useUserStore } from "@/entities/user/store";
import type { Product } from "@/shared/model/types/product";

const sampleProducts: Product[] = [
  { id: "1", title: "Кружка", price: 499 },
  { id: "2", title: "Футболка", price: 1499 },
  { id: "3", title: "Наклейки", price: 199 },
];

export default function HomePage() {
  const { user } = useUserStore((store) => store);
  console.log("user 14", user);

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <h2 style={{ margin: 0 }}>Товары</h2>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 16,
        }}>
        {sampleProducts.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
          />
        ))}
      </div>
    </div>
  );
}
