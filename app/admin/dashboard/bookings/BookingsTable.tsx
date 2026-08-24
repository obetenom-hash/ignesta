"use client";

import { useMemo, useState } from "react";
import { Download, FileText } from "lucide-react";
import { StatusBadge } from "@/app/admin/dashboard/components/StatusBadge";
import { DeclineReasonModal } from "@/app/admin/dashboard/components/DeclineReasonModal";
import { downloadCSV, downloadTablePDF } from "@/lib/export";
import { formatPrice } from "@/lib/format";
import {
  confirmBooking,
  declineBooking,
  updateBookingStatus,
} from "@/app/actions/admin-bookings";

const STATUS_OPTIONS = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export type BookingRow = {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  serviceName: string;
  price: number;
  stylistId: string;
  stylistName: string;
  appointmentDate: string;
  startTime: string;
  endTime: string;
  status: string;
  declineReason: string | null;
  notes: string | null;
  createdAt: string;
};

export function BookingsTable({
  bookings,
  stylists,
}: {
  bookings: BookingRow[];
  stylists: { id: string; name: string }[];
}) {
  const [rows, setRows] = useState(bookings);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [stylistId, setStylistId] = useState("All");
  const [status, setStatus] = useState("All");
  const [actionId, setActionId] = useState<string | null>(null);
  const [declineTargetId, setDeclineTargetId] = useState<string | null>(null);
  const [declineReason, setDeclineReason] = useState("");
  const [declineSubmitting, setDeclineSubmitting] = useState(false);
  const [declineError, setDeclineError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return rows.filter((b) => {
      const date = b.appointmentDate.slice(0, 10);
      if (fromDate && date < fromDate) return false;
      if (toDate && date > toDate) return false;
      if (stylistId !== "All" && b.stylistId !== stylistId) return false;
      if (status !== "All" && b.status !== status) return false;
      return true;
    });
  }, [rows, fromDate, toDate, stylistId, status]);

  const completedTotal = useMemo(
    () =>
      filtered
        .filter((b) => b.status === "COMPLETED")
        .reduce((sum, b) => sum + b.price, 0),
    [filtered]
  );

  const handleConfirm = async (bookingId: string) => {
    setActionId(bookingId);
    const result = await confirmBooking(bookingId);
    setActionId(null);
    if (result.ok) {
      setRows((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: "CONFIRMED", declineReason: null } : b
        )
      );
    } else {
      window.alert(result.error);
    }
  };

  const handleMarkCompleted = async (bookingId: string) => {
    setActionId(bookingId);
    const result = await updateBookingStatus(bookingId, "COMPLETED");
    setActionId(null);
    if (result.ok) {
      setRows((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "COMPLETED" } : b))
      );
    } else {
      window.alert(result.error);
    }
  };

  const openDecline = (bookingId: string) => {
    setDeclineTargetId(bookingId);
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
    const result = await declineBooking(declineTargetId, declineReason);
    setDeclineSubmitting(false);
    if (result.ok) {
      setRows((prev) =>
        prev.map((b) =>
          b.id === declineTargetId
            ? { ...b, status: "CANCELLED", declineReason: declineReason.trim() }
            : b
        )
      );
      closeDecline();
    } else {
      setDeclineError(result.error);
    }
  };

  const handleExportCSV = () => {
    downloadCSV(
      "ignesta-bookings.csv",
      filtered.map((b) => ({
        Client: b.clientName,
        Email: b.clientEmail,
        Phone: b.clientPhone,
        Service: b.serviceName,
        Stylist: b.stylistName,
        "Booked On": b.createdAt.slice(0, 10),
        Date: b.appointmentDate.slice(0, 10),
        Time: `${b.startTime}-${b.endTime}`,
        Status: b.status,
        "Decline Reason": b.declineReason ?? "",
      }))
    );
  };

  const handleExportPDF = () => {
    downloadTablePDF(
      "ignesta-bookings-manifest.pdf",
      "Ignesta — Bookings Manifest",
      ["Client", "Service", "Stylist", "Date", "Time", "Status"],
      filtered.map((b) => [
        b.clientName,
        b.serviceName,
        b.stylistName,
        b.appointmentDate.slice(0, 10),
        `${b.startTime}-${b.endTime}`,
        b.status,
      ])
    );
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-xs tracking-wide text-off-black/60 uppercase">
            From
          </label>
          <input
            type="date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="mt-2 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-off-black/60 uppercase">
            To
          </label>
          <input
            type="date"
            value={toDate}
            onChange={(e) => setToDate(e.target.value)}
            className="mt-2 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-off-black/60 uppercase">
            Stylist
          </label>
          <select
            value={stylistId}
            onChange={(e) => setStylistId(e.target.value)}
            className="mt-2 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          >
            <option value="All">All</option>
            {stylists.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs tracking-wide text-off-black/60 uppercase">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-2 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          >
            <option value="All">All</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="ml-auto flex gap-3">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-2 border border-black px-4 py-2.5 text-xs font-medium tracking-wide text-black uppercase hover:bg-black hover:text-white"
          >
            <Download size={14} />
            CSV
          </button>
          <button
            type="button"
            onClick={handleExportPDF}
            className="flex items-center gap-2 border border-black px-4 py-2.5 text-xs font-medium tracking-wide text-black uppercase hover:bg-black hover:text-white"
          >
            <FileText size={14} />
            PDF Manifest
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between bg-mist px-5 py-4">
        <span className="text-xs tracking-wide text-off-black/60 uppercase">
          Revenue from Completed ({filtered.filter((b) => b.status === "COMPLETED").length})
        </span>
        <span className="font-serif text-lg text-black">{formatPrice(completedTotal)}</span>
      </div>

      <div className="mt-4 overflow-x-auto bg-white">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wide text-off-black/50 uppercase">
              <th className="px-5 py-3 font-medium">Client</th>
              <th className="px-5 py-3 font-medium">Service</th>
              <th className="px-5 py-3 font-medium">Stylist</th>
              <th className="px-5 py-3 font-medium">Booked On</th>
              <th className="px-5 py-3 font-medium">Appointment Date</th>
              <th className="px-5 py-3 font-medium">Time</th>
              <th className="px-5 py-3 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id} className="border-b border-line last:border-0">
                <td className="px-5 py-4">
                  <span className="block text-black">{b.clientName}</span>
                  <span className="text-xs text-off-black/50">{b.clientPhone}</span>
                </td>
                <td className="px-5 py-4 text-black">{b.serviceName}</td>
                <td className="px-5 py-4 text-black">{b.stylistName}</td>
                <td className="px-5 py-4 text-off-black/70">
                  {new Date(b.createdAt).toLocaleDateString("en-NG", {
                    dateStyle: "medium",
                  })}
                </td>
                <td className="px-5 py-4 text-black">
                  {b.appointmentDate.slice(0, 10)}
                </td>
                <td className="px-5 py-4 text-black">
                  {b.startTime}&ndash;{b.endTime}
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col items-start gap-2">
                    <StatusBadge status={b.status} />
                    {b.status === "CANCELLED" && b.declineReason && (
                      <span
                        className="max-w-[16rem] truncate text-xs text-off-black/50"
                        title={b.declineReason}
                      >
                        {b.declineReason}
                      </span>
                    )}
                    {b.status === "PENDING" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleConfirm(b.id)}
                          disabled={actionId === b.id}
                          className="bg-black px-2.5 py-1.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black disabled:opacity-50"
                        >
                          {actionId === b.id ? "..." : "Confirm"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openDecline(b.id)}
                          disabled={actionId === b.id}
                          className="border border-line px-2.5 py-1.5 text-xs font-medium tracking-wide text-red-600 uppercase hover:border-red-600 disabled:opacity-50"
                        >
                          Decline
                        </button>
                      </div>
                    )}
                    {b.status === "CONFIRMED" && (
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleMarkCompleted(b.id)}
                          disabled={actionId === b.id}
                          className="bg-black px-2.5 py-1.5 text-xs font-medium tracking-wide text-white uppercase hover:bg-off-black disabled:opacity-50"
                        >
                          {actionId === b.id ? "..." : "Mark Completed"}
                        </button>
                        <button
                          type="button"
                          onClick={() => openDecline(b.id)}
                          disabled={actionId === b.id}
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
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-10 text-center text-off-black/50">
                  No bookings match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <DeclineReasonModal
        open={declineTargetId !== null}
        title="Decline Booking"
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
