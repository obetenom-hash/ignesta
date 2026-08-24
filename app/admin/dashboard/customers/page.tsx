import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CustomersTable } from "@/app/admin/dashboard/customers/CustomersTable";

export const metadata: Metadata = { title: "Customers — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminCustomersPage() {
  const customers = await prisma.customer.findMany({
    include: {
      bookings: { select: { status: true, service: { select: { price: true } } } },
      orders: { select: { totalAmount: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const rows = customers.map((c) => {
    const completedBookingSpend = c.bookings
      .filter((b) => b.status === "COMPLETED")
      .reduce((sum, b) => sum + b.service.price, 0);
    const orderSpend = c.orders.reduce((sum, o) => sum + o.totalAmount, 0);

    return {
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      createdAt: c.createdAt.toISOString(),
      bookingCount: c.bookings.length,
      orderCount: c.orders.length,
      totalSpent: completedBookingSpend + orderSpend,
    };
  });

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">Customers</h1>
      <p className="mt-2 text-sm text-off-black/60">
        Every unique customer who has booked a service or placed an order,
        deduplicated by email.
      </p>
      <CustomersTable customers={rows} />
    </div>
  );
}
