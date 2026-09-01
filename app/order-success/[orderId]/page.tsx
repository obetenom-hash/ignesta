import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { OrderPaymentClaim } from "@/app/order-success/[orderId]/OrderPaymentClaim";

export const metadata: Metadata = {
  title: "Order Confirmed — Ignesta Natural Hair Salon",
};

export const revalidate = 0;

type LineItem = { productId: string; name: string; price: number; quantity: number };

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  const order = await prisma.order.findUnique({ where: { id: orderId } });

  if (!order) notFound();

  const items: LineItem[] = JSON.parse(order.itemsJson);
  const reference = order.id.slice(-8).toUpperCase();
  const dateLabel = order.createdAt.toLocaleDateString("en-NG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <>
      <Navbar solid />
      <main className="flex-1 bg-white pt-32 pb-24">
        <div className="mx-auto max-w-2xl px-6 text-center lg:px-10">
          <CheckCircle2 size={48} className="mx-auto text-black" />
          <h1 className="mt-6 font-serif text-3xl text-black sm:text-4xl">
            Order Confirmed
          </h1>
          <p className="mt-2 text-sm text-off-black/60">
            Thank you, {order.customerName.split(" ")[0]}. A receipt has been
            recorded for your order.
          </p>

          <div className="mt-8 border border-line bg-mist p-6 text-left text-sm">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <span className="text-off-black/60">Order Reference</span>
              <span className="font-mono text-base font-medium tracking-wider text-black">
                {reference}
              </span>
            </div>

            <ul className="mt-4 space-y-3 border-b border-line pb-4">
              {items.map((item) => (
                <li key={item.productId} className="flex items-center justify-between">
                  <span className="text-off-black/80">
                    {item.name} &times; {item.quantity}
                  </span>
                  <span className="text-black">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex items-center justify-between text-base font-medium">
              <span className="text-black">Total</span>
              <span className="text-black">{formatPrice(order.totalAmount)}</span>
            </div>

            <dl className="mt-6 space-y-2 border-t border-line pt-4 text-off-black/70">
              <div className="flex justify-between">
                <dt>Date</dt>
                <dd className="text-black">{dateLabel}</dd>
              </div>
              <div className="flex justify-between">
                <dt>Shipping To</dt>
                <dd className="max-w-[70%] text-right text-black">
                  {order.shippingAddress}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt>Status</dt>
                <dd className="text-black">{order.status}</dd>
              </div>
            </dl>
          </div>

          <OrderPaymentClaim
            orderId={order.id}
            reference={reference}
            totalAmount={order.totalAmount}
            alreadyClaimed={order.paymentAmount}
          />

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/shop"
              className="inline-flex items-center justify-center border border-black px-6 py-3.5 text-sm font-medium tracking-wide text-black transition-colors hover:bg-mist"
            >
              Continue Shopping
            </Link>
            <Link
              href="/"
              className="inline-flex items-center justify-center bg-black px-6 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
