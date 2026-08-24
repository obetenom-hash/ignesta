"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sendCustomerEmail } from "@/lib/mailer";
import { sendCustomerSms } from "@/lib/sms";
import { formatPrice } from "@/lib/format";
import { SALON_NAME, SALON_PHONE } from "@/lib/business-info";

const VALID_STATUSES = ["PENDING", "PAID", "SHIPPED", "DELIVERED", "CANCELLED"] as const;
type OrderStatusValue = (typeof VALID_STATUSES)[number];

function summarizeItems(itemsJson: string): string {
  try {
    const items = JSON.parse(itemsJson) as { name: string; quantity: number }[];
    return items.map((i) => `${i.name} x${i.quantity}`).join(", ");
  } catch {
    return "";
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: OrderStatusValue
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!VALID_STATUSES.includes(status)) {
    return { ok: false, error: "Invalid status." };
  }
  try {
    await prisma.order.update({ where: { id: orderId }, data: { status } });
    revalidatePath("/admin/dashboard/orders");
    return { ok: true };
  } catch {
    return { ok: false, error: "Could not update order status." };
  }
}

export async function confirmOrder(
  orderId: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: "PAID", declineReason: null },
    });

    revalidatePath("/admin/dashboard/orders");

    const itemsLabel = summarizeItems(order.itemsJson);

    await Promise.all([
      sendCustomerEmail({
        to: order.customerEmail,
        subject: `Your order is confirmed — ${SALON_NAME}`,
        html: `
          <h2>Your Order is Confirmed</h2>
          <p>Hi ${order.customerName},</p>
          <p>We've confirmed your payment. Your order:</p>
          <ul>
            <li><strong>Items:</strong> ${itemsLabel}</li>
            <li><strong>Total:</strong> ${formatPrice(order.totalAmount)}</li>
            <li><strong>Delivery Address:</strong> ${order.shippingAddress}</li>
          </ul>
          <p>We'll be in touch about delivery. Questions? Call or WhatsApp us at ${SALON_PHONE}.</p>
        `,
      }),
      sendCustomerSms({
        to: order.customerPhone,
        message: `Ignesta: Your order (${itemsLabel}) totaling ${formatPrice(order.totalAmount)} is CONFIRMED. We'll be in touch about delivery.`,
      }),
    ]);

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not confirm order." };
  }
}

export async function declineOrder(
  orderId: string,
  reason: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const trimmedReason = reason.trim();
  if (!trimmedReason) {
    return { ok: false, error: "Please provide a reason for declining." };
  }

  try {
    const order = await prisma.order.update({
      where: { id: orderId },
      data: { status: "CANCELLED", declineReason: trimmedReason },
    });

    revalidatePath("/admin/dashboard/orders");

    const itemsLabel = summarizeItems(order.itemsJson);

    await Promise.all([
      sendCustomerEmail({
        to: order.customerEmail,
        subject: `Update on your order — ${SALON_NAME}`,
        html: `
          <h2>Your Order Could Not Be Confirmed</h2>
          <p>Hi ${order.customerName},</p>
          <p>We're sorry, but we're unable to fulfill your order:</p>
          <ul>
            <li><strong>Items:</strong> ${itemsLabel}</li>
            <li><strong>Total:</strong> ${formatPrice(order.totalAmount)}</li>
          </ul>
          <p><strong>Reason:</strong> ${trimmedReason}</p>
          <p>If you've already made a payment, please contact us at ${SALON_PHONE} so we can help.</p>
        `,
      }),
      sendCustomerSms({
        to: order.customerPhone,
        message: `Ignesta: Your order (${itemsLabel}) could not be confirmed. Reason: ${trimmedReason}. Call ${SALON_PHONE} for help.`,
      }),
    ]);

    return { ok: true };
  } catch {
    return { ok: false, error: "Could not decline order." };
  }
}
