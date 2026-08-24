"use client";

import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { formatPrice } from "@/lib/format";
import { BANK_DETAILS, SALON_WHATSAPP_NUMBER } from "@/lib/business-info";
import { claimOrderPayment } from "@/app/actions/checkout";

export function OrderPaymentClaim({
  orderId,
  reference,
  totalAmount,
  alreadyClaimed,
}: {
  orderId: string;
  reference: string;
  totalAmount: number;
  alreadyClaimed: number | null;
}) {
  const [amount, setAmount] = useState(totalAmount);
  const [claimed, setClaimed] = useState(alreadyClaimed !== null);
  const [claimedAmount, setClaimedAmount] = useState(alreadyClaimed ?? totalAmount);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const whatsappHref = `https://wa.me/${SALON_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hi Ignesta! I've paid ${formatPrice(claimedAmount)} for order ${reference}. Sending payment evidence now.`
  )}`;

  const handleClaim = async () => {
    if (amount <= 0 || amount > totalAmount) {
      setError(`Enter an amount up to ${formatPrice(totalAmount)}.`);
      return;
    }
    setSaving(true);
    setError(null);
    const result = await claimOrderPayment(orderId, amount);
    setSaving(false);
    if (result.ok) {
      setClaimedAmount(amount);
      setClaimed(true);
    } else {
      setError(result.error);
    }
  };

  if (claimed) {
    return (
      <div className="mt-8 border border-black p-6 text-left">
        <p className="text-sm text-black">
          Thanks — please send your payment evidence via WhatsApp so we can
          confirm your order.
        </p>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex w-full items-center justify-center gap-2 bg-black px-6 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black"
        >
          <MessageCircle size={16} />
          Open WhatsApp to Send Payment Evidence
        </a>
      </div>
    );
  }

  return (
    <div className="mt-8 border border-black p-6 text-left">
      <span className="text-sm font-medium tracking-wide text-black">
        Make Payment
      </span>

      {BANK_DETAILS ? (
        <dl className="mt-3 space-y-1 text-sm text-off-black/80">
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
        <p className="mt-3 text-sm text-off-black/70">
          We&apos;ll share bank transfer details with you over WhatsApp.
        </p>
      )}

      <div className="mt-4 flex items-center gap-3">
        <label htmlFor="orderAmount" className="text-xs tracking-wide text-off-black/60 uppercase">
          Amount Paid
        </label>
        <input
          id="orderAmount"
          type="number"
          min={1}
          max={totalAmount}
          step={100}
          value={amount}
          onChange={(e) => {
            setAmount(Number(e.target.value));
            setError(null);
          }}
          className="w-40 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
        />
      </div>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

      <button
        type="button"
        onClick={handleClaim}
        disabled={saving}
        className="mt-4 inline-flex items-center justify-center bg-black px-6 py-3 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black disabled:opacity-60"
      >
        {saving ? "Saving..." : "I've Made This Payment"}
      </button>
    </div>
  );
}
