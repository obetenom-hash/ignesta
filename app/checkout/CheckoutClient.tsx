"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cartSubtotal, useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/format";
import { submitOrder } from "@/app/actions/checkout";

export function CheckoutClient() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const router = useRouter();

  const [form, setForm] = useState({
    customerName: "",
    customerEmail: "",
    customerPhone: "",
    shippingAddress: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subtotal = cartSubtotal(items);

  const update = (field: keyof typeof form, value: string) =>
    setForm((f) => ({ ...f, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await submitOrder({
      ...form,
      items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
    });

    setSubmitting(false);

    if (result.ok) {
      clearCart();
      router.push(`/order-success/${result.orderId}`);
    } else {
      setError(result.error);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg py-24 text-center">
        <h1 className="font-serif text-2xl text-black">Your bag is empty</h1>
        <p className="mt-3 text-sm text-off-black/60">
          Add something from the shop before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-8 inline-flex items-center justify-center bg-black px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-16 lg:px-10">
      <h1 className="font-serif text-3xl text-black sm:text-4xl">Checkout</h1>

      <div className="mt-12 grid grid-cols-1 gap-14 lg:grid-cols-2">
        <form onSubmit={handleSubmit} className="order-2 lg:order-1">
          <h2 className="text-xs tracking-[0.2em] text-black uppercase">
            Shipping Details
          </h2>

          <div className="mt-6 space-y-5">
            <div>
              <label htmlFor="customerName" className="text-xs tracking-wide text-off-black/60 uppercase">
                Full Name
              </label>
              <input
                id="customerName"
                type="text"
                required
                value={form.customerName}
                onChange={(e) => update("customerName", e.target.value)}
                className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="customerEmail" className="text-xs tracking-wide text-off-black/60 uppercase">
                  Email
                </label>
                <input
                  id="customerEmail"
                  type="email"
                  required
                  value={form.customerEmail}
                  onChange={(e) => update("customerEmail", e.target.value)}
                  className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
                />
              </div>
              <div>
                <label htmlFor="customerPhone" className="text-xs tracking-wide text-off-black/60 uppercase">
                  Phone Number
                </label>
                <input
                  id="customerPhone"
                  type="tel"
                  required
                  value={form.customerPhone}
                  onChange={(e) => update("customerPhone", e.target.value)}
                  className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
                />
              </div>
            </div>

            <div>
              <label htmlFor="shippingAddress" className="text-xs tracking-wide text-off-black/60 uppercase">
                Shipping Address
              </label>
              <textarea
                id="shippingAddress"
                rows={3}
                required
                value={form.shippingAddress}
                onChange={(e) => update("shippingAddress", e.target.value)}
                className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
              />
            </div>
          </div>

          {error && <p className="mt-5 text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="mt-8 w-full bg-black px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black disabled:opacity-60"
          >
            {submitting ? "Placing Order..." : `Place Order — ${formatPrice(subtotal)}`}
          </button>
        </form>

        <div className="order-1 bg-mist p-6 lg:order-2">
          <h2 className="text-xs tracking-[0.2em] text-black uppercase">
            Order Summary
          </h2>
          <ul className="mt-6 space-y-5">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-4">
                <span className="relative h-16 w-16 flex-shrink-0 overflow-hidden bg-white">
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-black text-[10px] text-white">
                    {item.quantity}
                  </span>
                </span>
                <div className="flex-1">
                  <span className="block text-sm text-black">{item.name}</span>
                  <span className="text-xs text-off-black/50">
                    {formatPrice(item.price)} each
                  </span>
                </div>
                <span className="text-sm text-black">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4 text-sm">
            <span className="text-off-black/60">Subtotal</span>
            <span className="font-medium text-black">{formatPrice(subtotal)}</span>
          </div>
          <p className="mt-1 text-xs text-off-black/45">
            Shipping fees are arranged directly with the salon after ordering.
          </p>
        </div>
      </div>
    </div>
  );
}
