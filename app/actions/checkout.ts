"use server";

import { prisma } from "@/lib/prisma";
import { sendAdminNotification } from "@/lib/mailer";
import { formatPrice } from "@/lib/format";

export type CheckoutItemInput = { productId: string; quantity: number };

export type SubmitOrderInput = {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  items: CheckoutItemInput[];
};

export type SubmitOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; error: string };

export async function submitOrder(
  input: SubmitOrderInput
): Promise<SubmitOrderResult> {
  const customerName = input.customerName.trim();
  const customerEmail = input.customerEmail.trim();
  const customerPhone = input.customerPhone.trim();
  const shippingAddress = input.shippingAddress.trim();

  if (!customerName || !customerEmail || !customerPhone || !shippingAddress) {
    return { ok: false, error: "Please fill in all shipping details." };
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(customerEmail)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (!input.items.length) {
    return { ok: false, error: "Your bag is empty." };
  }

  try {
    const order = await prisma.$transaction(async (tx) => {
      const customer = await tx.customer.upsert({
        where: { email: customerEmail },
        update: { name: customerName, phone: customerPhone },
        create: { name: customerName, email: customerEmail, phone: customerPhone },
      });

      const productIds = input.items.map((i) => i.productId);
      const products = await tx.product.findMany({
        where: { id: { in: productIds } },
      });
      const productMap = new Map(products.map((p) => [p.id, p]));

      let totalAmount = 0;
      const lineItems: {
        productId: string;
        name: string;
        price: number;
        quantity: number;
      }[] = [];

      for (const item of input.items) {
        const product = productMap.get(item.productId);
        if (!product) {
          throw new Error("One of the items in your bag is no longer available.");
        }
        if (item.quantity < 1) {
          throw new Error("Invalid item quantity.");
        }
        if (product.stock < item.quantity) {
          throw new Error(
            `Only ${product.stock} left of "${product.name}" — please adjust your bag.`
          );
        }
        totalAmount += product.price * item.quantity;
        lineItems.push({
          productId: product.id,
          name: product.name,
          price: product.price,
          quantity: item.quantity,
        });
      }

      for (const item of input.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      return tx.order.create({
        data: {
          customerName,
          customerEmail,
          customerPhone,
          customerId: customer.id,
          shippingAddress,
          itemsJson: JSON.stringify(lineItems),
          totalAmount,
          status: "PENDING",
        },
      });
    });

    await prisma.analyticsEvent.create({
      data: { eventType: "PRODUCT_PURCHASE", path: "/checkout" },
    });

    const lineItems: { name: string; price: number; quantity: number }[] = JSON.parse(
      order.itemsJson
    );
    await sendAdminNotification({
      subject: `New order — ${customerName} (${formatPrice(order.totalAmount)})`,
      html: `
        <h2>New Order Received</h2>
        <p><strong>Order ID:</strong> ${order.id}</p>
        <p><strong>Customer:</strong> ${customerName} — ${customerEmail} — ${customerPhone}</p>
        <p><strong>Shipping Address:</strong> ${shippingAddress}</p>
        <ul>
          ${lineItems
            .map((i) => `<li>${i.name} x${i.quantity} — ${formatPrice(i.price * i.quantity)}</li>`)
            .join("")}
        </ul>
        <p><strong>Total:</strong> ${formatPrice(order.totalAmount)}</p>
        <p><strong>Status:</strong> Pending — awaiting payment confirmation.</p>
        <p>Log in to the admin dashboard to confirm payment: <a href="${process.env.SITE_URL || "http://localhost:3000"}/admin/login">${process.env.SITE_URL || "http://localhost:3000"}/admin/login</a></p>
      `,
    });

    return { ok: true, orderId: order.id };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Could not place your order.";
    return { ok: false, error: message };
  }
}

export async function claimOrderPayment(
  orderId: string,
  amount: number
): Promise<{ ok: true } | { ok: false; error: string }> {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) return { ok: false, error: "Order not found." };
  if (amount <= 0 || amount > order.totalAmount) {
    return { ok: false, error: "Enter a valid payment amount." };
  }

  await prisma.order.update({
    where: { id: orderId },
    data: { paymentAmount: amount },
  });

  await sendAdminNotification({
    subject: `Payment claimed — order ${order.id.slice(-8).toUpperCase()}`,
    html: `
      <h2>Customer Claims Payment</h2>
      <p><strong>Order:</strong> ${order.id}</p>
      <p><strong>Customer:</strong> ${order.customerName} — ${order.customerEmail}</p>
      <p><strong>Amount claimed:</strong> ${formatPrice(amount)} of ${formatPrice(order.totalAmount)}</p>
      <p>They will send payment evidence via WhatsApp. Log in to confirm once verified: <a href="${process.env.SITE_URL || "http://localhost:3000"}/admin/login">${process.env.SITE_URL || "http://localhost:3000"}/admin/login</a></p>
    `,
  });

  return { ok: true };
}
