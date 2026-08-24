"use client";

import { Modal } from "@/app/admin/dashboard/components/Modal";

export function DeclineReasonModal({
  open,
  title,
  reason,
  onReasonChange,
  onClose,
  onSubmit,
  submitting,
  error,
}: {
  open: boolean;
  title: string;
  reason: string;
  onReasonChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
  submitting: boolean;
  error?: string | null;
}) {
  return (
    <Modal title={title} open={open} onClose={onClose}>
      <div className="space-y-4">
        <div>
          <label className="text-xs tracking-wide text-off-black/60 uppercase">
            Reason (sent to the customer by email and SMS)
          </label>
          <textarea
            rows={3}
            value={reason}
            onChange={(e) => onReasonChange(e.target.value)}
            placeholder="e.g. Fully booked at that time, requested stylist unavailable..."
            className="mt-2 w-full border border-line bg-white px-4 py-2.5 text-sm text-black outline-none focus:border-black"
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="button"
          disabled={submitting || !reason.trim()}
          onClick={onSubmit}
          className="w-full bg-black px-6 py-3 text-sm font-medium tracking-wide text-white hover:bg-off-black disabled:opacity-60"
        >
          {submitting ? "Sending..." : "Decline & Notify Customer"}
        </button>
      </div>
    </Modal>
  );
}
