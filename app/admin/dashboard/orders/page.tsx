import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { OrdersTable } from "@/app/admin/dashboard/orders/OrdersTable";

export const metadata: Metadata = { title: "Orders — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({ orderBy: { createdAt: "desc" } });

  const rows = orders.map((o) => ({
    id: o.id,
    customerName: o.customerName,
    customerEmail: o.customerEmail,
    customerPhone: o.customerPhone,
    items: (JSON.parse(o.itemsJson) as { name: string; quantity: number }[])
      .map((i) => `${i.name} x${i.quantity}`)
      .join(", "),
    totalAmount: o.totalAmount,
    paymentAmount: o.paymentAmount,
    status: o.status,
    declineReason: o.declineReason,
    createdAt: o.createdAt.toISOString(),
  }));

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">
        E-Commerce Orders
      </h1>
      <OrdersTable orders={rows} />
    </div>
  );
}
