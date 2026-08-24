"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { ShopProduct } from "@/app/shop/types";

export function ShopGrid({ products }: { products: ShopProduct[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category))).sort()],
    [products]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCategory = category === "All" || p.category === category;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, query, category]);

  return (
    <div>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-off-black/40"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products…"
            className="w-full border border-line bg-white py-3 pr-4 pl-10 text-base text-black outline-none focus:border-black sm:text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`border px-4 py-2 text-xs tracking-wide uppercase transition-colors ${
                category === c
                  ? "border-black bg-black text-white"
                  : "border-line text-black hover:border-black"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="mt-16 text-center text-sm text-off-black/50">
          No products match your search.
        </p>
      ) : (
        <div className="mt-12 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((product) => (
            <Link key={product.id} href={`/shop/${product.slug}`} className="group">
              <div className="relative aspect-square w-full overflow-hidden bg-mist">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {product.stock === 0 && (
                  <span className="absolute top-3 left-3 bg-white px-3 py-1 text-[10px] tracking-wide text-black uppercase">
                    Sold Out
                  </span>
                )}
              </div>
              <div className="mt-4">
                <span className="text-[11px] tracking-[0.2em] text-off-black/45 uppercase">
                  {product.category}
                </span>
                <h3 className="mt-1 font-serif text-lg text-black">{product.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-off-black/70">
                  {product.description}
                </p>
                <span className="mt-2 block text-sm font-medium text-black">
                  {formatPrice(product.price)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
