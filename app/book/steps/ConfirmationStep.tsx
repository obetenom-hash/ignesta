"use client";

import Link from "next/link";
import { CheckCircle2, Download, MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { buildICS, downloadICS } from "@/lib/ics";
import { SALON_ADDRESS, SALON_NAME, SALON_WHATSAPP_NUMBER } from "@/lib/business-info";
import type { SubmitBookingResult } from "@/app/actions/booking";

type Confirmed = Extract<SubmitBookingResult, { ok: true }>;

export function ConfirmationStep({
  result,
  onBookAnother,
}: {
  result: Confirmed;
  onBookAnother: () => void;
}) {
  const handleDownload = () => {
    const ics = buildICS(
      result.items.map((item, i) => ({
        uid: `${result.reference}-${i}`,
        summary: `${item.serviceName} at ${SALON_NAME}`,
        description: `Appointment reference ${result.reference}. Please arrive 5 minutes early.`,
        location: SALON_ADDRESS,
        dateISO: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
      }))
    );
    downloadICS(`ignesta-booking-${result.reference}.ics`, ics);
  };

  const whatsappHref = `https://wa.me/${SALON_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Ignesta! I've paid ${formatPrice(result.paymentAmount ?? 0)} toward my booking (ref ${result.reference}, total ${formatPrice(result.total)}). Sending payment evidence now.`
  )}`;

  const formatDateLabel = (dateISO: string) =>
    new Date(`${dateISO}T00:00:00`).toLocaleDateString("en-NG", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

  return (
    <div className="mx-auto max-w-lg text-center">
      <CheckCircle2 size={48} className="mx-auto text-black" />
      <h2 className="mt-6 font-serif text-3xl text-black">Booking Confirmed</h2>
      <p className="mt-2 text-sm text-off-black/60">
        A confirmation has been recorded. We look forward to seeing you.
      </p>

      <div className="mt-8 border border-line bg-mist p-6 text-left text-sm">
        <div className="flex items-center justify-between border-b border-line pb-4">
          <span className="text-off-black/60">Reference</span>
          <span className="font-mono text-base font-medium tracking-wider text-black">
            {result.reference}
          </span>
        </div>

        <ul className="mt-4 space-y-3 border-b border-line pb-4">
          {result.items.map((item, i) => (
            <li key={i} className="flex items-center justify-between">
              <div>
                <span className="block text-black">{item.serviceName}</span>
                <span className="text-xs text-off-black/50">
                  {item.stylistName} &middot; {formatDateLabel(item.date)} &middot;{" "}
                  {item.startTime}&ndash;{item.endTime}
                </span>
              </div>
              <span className="text-black">{formatPrice(item.price)}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex items-center justify-between text-base font-medium">
          <span className="text-black">Total</span>
          <span className="text-black">{formatPrice(result.total)}</span>
        </div>
        {result.paymentMethod === "whatsapp" && (
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-sm">
            <span className="text-off-black/60">Amount Paid</span>
            <span className="text-black">{formatPrice(result.paymentAmount ?? 0)}</span>
          </div>
        )}
      </div>

      {result.paymentMethod === "whatsapp" && (
        <>
          <p className="mt-6 text-sm text-off-black/70">
            Please send your payment evidence via WhatsApp so we can confirm your
            booking.
          </p>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 bg-black px-6 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black"
          >
            <MessageCircle size={16} />
            Open WhatsApp to Send Payment Evidence
          </a>
        </>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={handleDownload}
          className="inline-flex items-center justify-center gap-2 border border-black px-6 py-3.5 text-sm font-medium tracking-wide text-black transition-colors hover:bg-mist"
        >
          <Download size={16} />
          Add to Calendar (.ics)
        </button>
        <button
          type="button"
          onClick={onBookAnother}
          className="inline-flex items-center justify-center border border-black px-6 py-3.5 text-sm font-medium tracking-wide text-black transition-colors hover:bg-mist"
        >
          Book Another
        </button>
      </div>

      <Link
        href="/"
        className="mt-6 inline-block text-sm text-off-black/60 underline underline-offset-4 hover:text-black"
      >
        Return to Home
      </Link>
    </div>
  );
}
