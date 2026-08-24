"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { formatDuration, formatPrice } from "@/lib/format";
import { BANK_DETAILS } from "@/lib/business-info";
import type { ResolvedItem } from "@/app/book/types";

export function PaymentStep({
  items,
  submitting,
  onSubmit,
}: {
  items: ResolvedItem[];
  submitting: boolean;
  onSubmit: (method: "whatsapp" | "pay_later", paymentAmount?: number) => void;
}) {
  const total = items.reduce((sum, i) => sum + i.price, 0);
  const minDeposit = Math.round(total * 0.5);

  const [amount, setAmount] = useState(minDeposit);
  const [amountError, setAmountError] = useState<string | null>(null);

  const handleClaimPayment = () => {
    if (amount < minDeposit) {
      setAmountError(`Minimum payment is ${formatPrice(minDeposit)} (50% of total).`);
      return;
    }
    if (amount > total) {
      setAmountError(`Amount can't exceed the total, ${formatPrice(total)}.`);
      return;
    }
    setAmountError(null);
    onSubmit("whatsapp", amount);
  };

  return (
    <div>
      <h2 className="font-serif text-2xl text-black sm:text-3xl">
        Review &amp; Payment
      </h2>
      <p className="mt-2 text-sm text-off-black/60">
        Confirm your services, then choose how you&apos;d like to handle payment.
      </p>

      <div className="mt-8 border border-line bg-mist p-6">
        {items[0] && (
          <p className="mb-4 text-xs tracking-[0.2em] text-off-black/50 uppercase">
            {items[0].date}
          </p>
        )}
        <ul className="space-y-4">
          {items.map((item) => (
            <li
              key={item.serviceId}
              className="flex items-center justify-between border-b border-line pb-4 text-sm last:border-0 last:pb-0"
            >
              <div>
                <span className="block text-black">{item.serviceName}</span>
                <span className="text-xs text-off-black/50">
                  {item.stylistName} &middot; {item.startTime}
                  &ndash;{item.endTime} &middot; {formatDuration(item.durationMinutes)}
                </span>
              </div>
              <span className="text-black">{formatPrice(item.price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-base font-medium">
          <span className="text-black">Total</span>
          <span className="text-black">{formatPrice(total)}</span>
        </div>
      </div>

      <div className="mt-8 border border-black p-6">
        <span className="flex items-center gap-2 text-sm font-medium tracking-wide text-black">
          <MessageCircle size={16} />
          Pay Now &amp; Send Evidence via WhatsApp
        </span>
        <p className="mt-2 text-xs text-off-black/60">
          A deposit of at least 50% ({formatPrice(minDeposit)}) is required to
          secure your booking. You may pay the full amount instead.
        </p>

        {BANK_DETAILS ? (
          <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm text-off-black/80">
            <div className="flex justify-between">
              <dt>Bank</dt>
              <dd className="text-black">{BANK_DETAILS.bankName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Account Name</dt>
              <dd className="text-black">{BANK_DETAILS.accountName}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Account Number</dt>
              <dd className="text-black">{BANK_DETAILS.accountNumber}</dd>
            </div>
          </dl>
        ) : (
          <p className="mt-4 border-t border-line pt-4 text-sm text-off-black/70">
            We&apos;ll share bank transfer details with you over WhatsApp.
          </p>
        )}

        <div className="mt-4 flex items-center gap-3">
          <label htmlFor="paymentAmount" className="text-xs tracking-wide text-off-black/60 uppercase">
            Amount
          </label>
          <input
            id="paymentAmount"
            type="number"
            min={minDeposit}
            max={total}
            step={100}
            value={amount}
            onChange={(e) => {
              setAmount(Number(e.target.value));
              setAmountError(null);
            }}
            className="w-40 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          />
        </div>
        {amountError && <p className="mt-2 text-sm text-red-600">{amountError}</p>}

        <button
          type="button"
          disabled={submitting}
          onClick={handleClaimPayment}
          className="mt-4 inline-flex items-center justify-center bg-black px-6 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black disabled:opacity-60"
        >
          I&apos;ve Made This Payment
        </button>
      </div>

      <div className="mt-6 text-center">
        <button
          type="button"
          disabled={submitting}
          onClick={() => onSubmit("pay_later")}
          className="text-sm text-off-black/60 underline underline-offset-4 hover:text-black disabled:opacity-60"
        >
          Or just submit my booking and pay in person at the salon
        </button>
      </div>

      {submitting && (
        <p className="mt-4 text-center text-sm text-off-black/60">
          Submitting your booking…
        </p>
      )}
    </div>
  );
}
