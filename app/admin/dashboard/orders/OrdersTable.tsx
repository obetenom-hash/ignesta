"use client";

import { useState, useTransition } from "react";
import { Download } from "lucide-react";
import { StatusBadge } from "@/app/admin/dashboard/components/StatusBadge";
import { DeclineReasonModal } from "@/app/admin/dashboard/components/DeclineReasonModal";
import { downloadCSV } from "@/lib/export";
import { formatPrice } from "@/lib/format";
import {
  confirmOrder,
  declineOrder,
  updateOrderStatus,
} from "@/app/actions/admin-orders";

const PROGRESS_STATUSES = ["PAID", "SHIPPED", "DELIVERED"] as const;

export type OrderRow = {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  items: string;
  totalAmount: number;
  paymentAmount: number | null;
  status: string;
  declineReason: string | null;
  createdAt: string;
};

export function OrdersTable({ orders }: { orders: OrderRow[] }) {
  const [rows, setRows] = useState(orders);
  const [isPending, startTransition] = useTransition();
  const [actionId, setActionId] = useState<string | null>(null);
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [declineSubmitting, setDeclineSubmitting] = useState(false);
  const [declineError, setDeclineError] = useState<string | null>(null);

  const handleExportCSV = () => {
    downloadCSV(
      "ignesta-orders.csv",
      rows.map((o) => ({
        Customer: o.customerName,
        Email: o.customerEmail,
        Phone: o.customerPhone,
        Items: o.items,
        Total: o.totalAmount,
        Status: o.status,
        "Decline Reason": o.declineReason ?? "",
        Date: o.createdAt.slice(0, 10),
      }))
    );
  };

  const handleStatusChange = (orderId: string, status: string) => {
    const previousStatus = rows.find((o) => o.id === orderId)?.status;
    setRows((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    startTransition(async () => {
      const result = await updateOrderStatus(
        orderId,
        status as (typeof PROGRESS_STATUSES)[number]
      );
      if (!result.ok && previousStatus) {
        setRows((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: previousStatus } : o))
        );
      }
    });
  };

  const handleConfirm = async (orderId: string) => {
    setActionId(orderId);
    const result = await confirmOrder(orderId);
    setActionId(null);
    if (result.ok) {
      setRows((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status: "PAID", declineReason: null } : o
        )
      );
    } else {
      window.alert(result.error);
    }
  };

  const openDecline = (orderId: string) => {
    setDeclineTargetId(orderId);
    setDeclineReason("");
    setDeclineError(null);
  };

  const closeDecline = () => {
    setDeclineTargetId(null);
    setDeclineReason("");
    setDeclineError(null);
  };

  const submitDecline = async () => {
    if (!declineTargetId) return;
    setDeclineSubmitting(true);
    setDeclineError(null);
    const result = await declineOrder(declineTargetId, declineReason);
    setDeclineSubmitting(false);
    if (result.ok) {
      setRows((prev) =>
        prev.map((o) =>
          o.id === declineTargetId
            ? { ...o, status: "CANCELLED", declineReason: declineReason.trim() }
            : o
        )
      );
      closeDecline();
    } else {
      setDeclineError(result.error);
    }
  };

  return (
    <div className="mt-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={handleExportCSV}
          className="flex items-center gap-2 border border-black px-4 py-2.5 text-xs font-medium tracking-wide text-black uppercase hover:bg-black hover:text-white"
        >
          <Download size={14} />
          CSV
        </button>
      </div>

      <div className="mt-6 overflow-x-auto bg-white">
        <table className="w-full min-w-[800px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wide text-off-black/50 uppercase">
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Items</th>
              <th className="px-5 py-3 font-medium">Total</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-line last:border-0">
                <td className="px-5 py-4">
                  <span className="block text-black">{o.customerName}</span>
                  <span className="text-xs text-off-black/50">{o.customerEmail}</span>
                  <span className="block text-xs text-off-black/50">
                    {o.customerPhone}
                  </span>
                </td>
                <td className="max-w-xs px-5 py-4 text-black">{o.items}</td>
                <td className="px-5 py-4 text-black">
                  {formatPrice(o.totalAmount)}
                  {o.paymentAmount != null && (
                    <span className="block text-xs text-off-black/50">
                      {formatPrice(o.paymentAmount)} claimed paid
                    </span>
                  )}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col items-start gap-2">
                    <StatusBadge status={o.status} />
                    {o.status === "CANCELLED" && o.declineReason && (
                      <span
                        className="max-w-[16rem] truncate text-xs text-off-black/50"
                        title={o.declineReason}
                      >
                        {o.declineReason}
                      </span>
                    )}
                    {o.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirm(o.id)}
                          disabled={actionId === o.id}
                          className="bg-black px-2.5 py-1.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black disabled:opacity-50"
                        >
                          {actionId === o.id ? "..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openDecline(o.id)}
                          disabled={actionId === o.id}
                          className="border border-line px-2.5 py-1.5 text-xs font-medium tracking-wide text-red-600 uppercase hover:border-red-600 disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    {(o.status === "PAID" || o.status === "SHIPPED") && (
                      <div className="flex items-center gap-2">
                        <select
                          value={o.status}
                          disabled={isPending}
                          onChange={(e) => handleStatusChange(o.id, e.target.value)}
                          className="border border-line bg-white px-2 py-1.5 text-xs text-black outline-none focus:border-black"
                        >
                          {PROGRESS_STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => openDecline(o.id)}
                          disabled={actionId === o.id}
                          className="border border-line px-2.5 py-1.5 text-xs font-medium tracking-wide text-red-600 uppercase hover:border-red-600 disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-off-black/50">
                  No orders yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <DeclineReasonModal
        open={declineTargetId !== null}
        title="Decline Order"
        reason={declineReason}
        onReasonChange={setDeclineReason}
        onClose={closeDecline}
        onSubmit={submitDecline}
        submitting={declineSubmitting}
        error={declineError}
      />
    </div>
  );
}
