"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";

export function AddToBagForm({
  product,
}: {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    imageUrl: string;
    stock: number;
  };
}) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    addItem(
      {
        productId: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      quantity
    );
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 2000);
  };

  if (outOfStock) {
    return (
      <button
        type="button"
        disabled
        className="mt-8 w-full max-w-xs bg-mist px-8 py-3.5 text-sm font-medium tracking-wide text-off-black/40"
      >
        Sold Out
      </button>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          aria-label="Decrease quantity"
          className="flex h-10 w-10 items-center justify-center border border-line text-black hover:border-black"
        >
          <Minus size={14} />
        </button>
        <span className="w-8 text-center text-sm text-black">{quantity}</span>
        <button
          type="button"
          onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
          disabled={quantity >= product.stock}
          aria-label="Increase quantity"
          className="flex h-10 w-10 items-center justify-center border border-line text-black hover:border-black disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
        <span className="ml-2 text-xs text-off-black/50">
          {product.stock} in stock
        </span>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        className="mt-5 w-full max-w-xs bg-black px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black"
      >
        {justAdded ? "Added to Bag" : "Add to Bag"}
      </button>
    </div>
  );
}
