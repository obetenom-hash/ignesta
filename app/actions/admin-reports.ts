"use server";

import {
  startOfToday,
  endOfToday,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
} from "date-fns";
import { prisma } from "@/lib/prisma";

export type ReportRange =
  | { kind: "preset"; preset: "today" | "week" | "month" | "all" }
  | { kind: "custom"; from: string; to: string };

/**
 * Preset boundaries are computed here (server clock), not on the client —
 * the admin's device clock/timezone shouldn't decide what "this month" means.
 */
function rangeToDates(range: ReportRange): { gte: Date; lte: Date } | null {
  if (range.kind === "custom") {
    return {
      gte: new Date(`${range.from}T00:00:00.000`),
      lte: new Date(`${range.to}T23:59:59.999`),
    };
  }

  const now = new Date();
  switch (range.preset) {
    case "today":
      return { gte: startOfToday(), lte: endOfToday() };
    case "week":
      return { gte: startOfWeek(now), lte: endOfWeek(now) };
    case "month":
      return { gte: startOfMonth(now), lte: endOfMonth(now) };
    case "all":
      return null;
  }
}

const ORDER_REVENUE_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;

export type StatusBreakdown = { status: string; count: number };

export async function getBookingStatusBreakdown(
  range: ReportRange
): Promise<StatusBreakdown[]> {
  const dates = rangeToDates(range);
  const groups = await prisma.booking.groupBy({
    by: ["status"],
    where: dates ? { appointmentDate: dates } : undefined,
    _count: { _all: true },
  });

  const order = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];
  return order.map((status) => ({
    status,
    count: groups.find((g) => g.status === status)?._count._all ?? 0,
  }));
}

export type RevenueReport = {
  bookingRevenue: number;
  productRevenue: number;
  totalRevenue: number;
  completedBookings: number;
  revenueOrders: number;
};

export async function getRevenueReport(range: ReportRange): Promise<RevenueReport> {
  const dates = rangeToDates(range);

  const [completedBookings, revenueOrders] = await Promise.all([
    prisma.booking.findMany({
      where: {
        status: "COMPLETED",
        ...(dates ? { appointmentDate: dates } : {}),
      },
      select: { service: { select: { price: true } } },
    }),
    prisma.order.findMany({
      where: {
        status: { in: [...ORDER_REVENUE_STATUSES] },
        ...(dates ? { createdAt: dates } : {}),
      },
      select: { totalAmount: true },
    }),
  ]);

  const bookingRevenue = completedBookings.reduce((sum, b) => sum + b.service.price, 0);
  const productRevenue = revenueOrders.reduce((sum, o) => sum + o.totalAmount, 0);

  return {
    bookingRevenue,
    productRevenue,
    totalRevenue: bookingRevenue + productRevenue,
    completedBookings: completedBookings.length,
    revenueOrders: revenueOrders.length,
  };
}

export type StylistReportRow = {
  stylistId: string;
  name: string;
  completedCount: number;
  completedRevenue: number;
  pendingCount: number;
  confirmedCount: number;
  cancelledCount: number;
};

export async function getStylistReport(range: ReportRange): Promise<StylistReportRow[]> {
  const dates = rangeToDates(range);

  const stylists = await prisma.stylist.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      bookings: {
        where: dates ? { appointmentDate: dates } : undefined,
        select: { status: true, service: { select: { price: true } } },
      },
    },
  });

  return stylists
    .map((s) => {
      const completed = s.bookings.filter((b) => b.status === "COMPLETED");
      return {
        stylistId: s.id,
        name: s.name,
        completedCount: completed.length,
        completedRevenue: completed.reduce((sum, b) => sum + b.service.price, 0),
        pendingCount: s.bookings.filter((b) => b.status === "PENDING").length,
        confirmedCount: s.bookings.filter((b) => b.status === "CONFIRMED").length,
        cancelledCount: s.bookings.filter((b) => b.status === "CANCELLED").length,
      };
    })
    .sort((a, b) => b.completedRevenue - a.completedRevenue);
}

export type CustomerReportRow = {
  customerId: string;
  name: string;
  email: string;
  phone: string | null;
  bookingsCount: number;
  ordersCount: number;
  totalSpend: number;
  lastActivity: string | null;
};

export async function getCustomerReport(range: ReportRange): Promise<CustomerReportRow[]> {
  const dates = rangeToDates(range);

  const customers = await prisma.customer.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      bookings: {
        where: dates ? { appointmentDate: dates } : undefined,
        select: { status: true, appointmentDate: true, createdAt: true, service: { select: { price: true } } },
      },
      orders: {
        where: dates ? { createdAt: dates } : undefined,
        select: { status: true, totalAmount: true, createdAt: true },
      },
    },
  });

  return customers
    .map((c) => {
      const completedBookings = c.bookings.filter((b) => b.status === "COMPLETED");
      const revenueOrders = c.orders.filter((o) =>
        (ORDER_REVENUE_STATUSES as readonly string[]).includes(o.status)
      );

      const lastBookingDate = c.bookings.reduce<Date | null>(
        (latest, b) => (!latest || b.createdAt > latest ? b.createdAt : latest),
        null
      );
      const lastOrderDate = c.orders.reduce<Date | null>(
        (latest, o) => (!latest || o.createdAt > latest ? o.createdAt : latest),
        null
      );
      const lastActivity =
        lastBookingDate && lastOrderDate
          ? (lastBookingDate > lastOrderDate ? lastBookingDate : lastOrderDate)
          : (lastBookingDate ?? lastOrderDate);

      return {
        customerId: c.id,
        name: c.name,
        email: c.email,
        phone: c.phone,
        bookingsCount: c.bookings.length,
        ordersCount: c.orders.length,
        totalSpend:
          completedBookings.reduce((sum, b) => sum + b.service.price, 0) +
          revenueOrders.reduce((sum, o) => sum + o.totalAmount, 0),
        lastActivity: lastActivity ? lastActivity.toISOString() : null,
      };
    })
    .filter((c) => c.bookingsCount > 0 || c.ordersCount > 0)
    .sort((a, b) => b.totalSpend - a.totalSpend);
}
