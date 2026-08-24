import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { StatusBadge } from "@/app/admin/dashboard/components/StatusBadge";
import { BookingStatusChart } from "@/app/admin/dashboard/components/BookingStatusChart";

export const metadata: Metadata = { title: "Overview — Ignesta Admin" };
export const revalidate = 0;

function conversionRate(numerator: number, denominator: number): string {
  if (denominator === 0) return "—";
  return `${((numerator / denominator) * 100).toFixed(1)}%`;
}

function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default async function AdminOverviewPage() {
  const [
    revenueAgg,
    completedBookings,
    totalBookings,
    totalOrders,
    activeStylists,
    pageViews,
    bookingStart,
    bookingComplete,
    shopView,
    productPurchase,
    recentBookings,
    recentOrders,
  ] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
      _sum: { totalAmount: true },
    }),
    prisma.booking.findMany({
      where: { status: "COMPLETED" },
      select: { service: { select: { price: true } } },
    }),
    prisma.booking.count(),
    prisma.order.count(),
    prisma.stylist.count({ where: { isActive: true } }),
    prisma.analyticsEvent.count({ where: { eventType: "PAGE_VIEW" } }),
    prisma.analyticsEvent.count({ where: { eventType: "BOOKING_START" } }),
    prisma.analyticsEvent.count({ where: { eventType: "BOOKING_COMPLETE" } }),
    prisma.analyticsEvent.count({ where: { eventType: "SHOP_VIEW" } }),
    prisma.analyticsEvent.count({ where: { eventType: "PRODUCT_PURCHASE" } }),
    prisma.booking.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: { service: true, stylist: true },
    }),
    prisma.order.findMany({ take: 5, orderBy: { createdAt: "desc" } }),
  ]);

  const completedBookingsRevenue = completedBookings.reduce(
    (sum, b) => sum + b.service.price,
    0
  );
  const totalRevenue = (revenueAgg._sum.totalAmount ?? 0) + completedBookingsRevenue;

  const activity = [
    ...recentBookings.map((b) => ({
      type: "booking" as const,
      createdAt: b.createdAt,
      label: `New booking — ${b.clientName} booked ${b.service.name} with ${b.stylist.name}`,
    })),
    ...recentOrders.map((o) => ({
      type: "order" as const,
      createdAt: o.createdAt,
      label: `New order — ${formatPrice(o.totalAmount)} from ${o.customerName}`,
    })),
  ]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 8);

  const kpis = [
    { label: "Total Revenue", value: formatPrice(totalRevenue) },
    { label: "Total Bookings", value: totalBookings.toLocaleString() },
    { label: "Total Product Orders", value: totalOrders.toLocaleString() },
    { label: "Active Stylists", value: activeStylists.toLocaleString() },
  ];

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">Overview</h1>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white p-6">
            <span className="text-xs tracking-wide text-off-black/50 uppercase">
              {kpi.label}
            </span>
            <p className="mt-2 font-serif text-2xl text-black">{kpi.value}</p>
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-serif text-xl text-black">Booking Status</h2>
      <div className="mt-5">
        <BookingStatusChart />
      </div>

      <h2 className="mt-12 font-serif text-xl text-black">Traffic Funnel</h2>
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="bg-white p-6">
          <span className="text-xs tracking-wide text-off-black/50 uppercase">
            Landing Page Views
          </span>
          <p className="mt-2 font-serif text-2xl text-black">
            {pageViews.toLocaleString()}
          </p>
        </div>

        <div className="bg-white p-6">
          <span className="text-xs tracking-wide text-off-black/50 uppercase">
            Booking Funnel
          </span>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-lg text-black">{bookingStart}</p>
              <span className="text-xs text-off-black/50">Started</span>
            </div>
            <span className="text-off-black/30">&rarr;</span>
            <div>
              <p className="text-lg text-black">{bookingComplete}</p>
              <span className="text-xs text-off-black/50">Completed</span>
            </div>
            <div className="border-l border-line pl-4">
              <p className="text-lg text-black">
                {conversionRate(bookingComplete, bookingStart)}
              </p>
              <span className="text-xs text-off-black/50">Conversion</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6">
          <span className="text-xs tracking-wide text-off-black/50 uppercase">
            Shop Funnel
          </span>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="text-lg text-black">{shopView}</p>
              <span className="text-xs text-off-black/50">Visits</span>
            </div>
            <span className="text-off-black/30">&rarr;</span>
            <div>
              <p className="text-lg text-black">{productPurchase}</p>
              <span className="text-xs text-off-black/50">Orders</span>
            </div>
            <div className="border-l border-line pl-4">
              <p className="text-lg text-black">
                {conversionRate(productPurchase, shopView)}
              </p>
              <span className="text-xs text-off-black/50">Conversion</span>
            </div>
          </div>
        </div>
      </div>

      <h2 className="mt-12 font-serif text-xl text-black">Recent Activity</h2>
      <div className="mt-5 bg-white">
        {activity.length === 0 ? (
          <p className="p-6 text-sm text-off-black/50">No activity yet.</p>
        ) : (
          <ul>
            {activity.map((item, i) => (
              <li
                key={i}
                className="flex items-center justify-between border-b border-line px-6 py-4 text-sm last:border-0"
              >
                <div className="flex items-center gap-3">
                  <StatusBadge status={item.type === "booking" ? "PENDING" : "PAID"} />
                  <span className="text-black">{item.label}</span>
                </div>
                <span className="text-xs text-off-black/45">
                  {timeAgo(item.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
