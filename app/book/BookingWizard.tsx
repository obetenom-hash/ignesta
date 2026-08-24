"use client";

import { useMemo, useState } from "react";
import { submitBookingCart, type SubmitBookingResult } from "@/app/actions/booking";
import { addMinutesToTime } from "@/lib/booking-slots";
import type { ResolvedItem, ServiceWithStylists } from "@/app/book/types";
import { StepIndicator } from "@/app/book/steps/StepIndicator";
import { ServiceStep } from "@/app/book/steps/ServiceStep";
import { StylistStep } from "@/app/book/steps/StylistStep";
import { ChainDateTimeStep } from "@/app/book/steps/ChainDateTimeStep";
import { DetailsStep, type ClientDetails } from "@/app/book/steps/DetailsStep";
import { PaymentStep } from "@/app/book/steps/PaymentStep";
import { ConfirmationStep } from "@/app/book/steps/ConfirmationStep";

type Confirmed = Extract<SubmitBookingResult, { ok: true }>;
type StylistAssignment = { stylistId: string; stylistName: string };

const EMPTY_DETAILS: ClientDetails = {
  clientName: "",
  clientEmail: "",
  clientPhone: "",
  notes: "",
};

export function BookingWizard({
  services,
  initialServiceId,
}: {
  services: ServiceWithStylists[];
  initialServiceId: string | null;
}) {
  const [step, setStep] = useState(1);

  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(
    initialServiceId && services.some((s) => s.id === initialServiceId)
      ? [initialServiceId]
      : []
  );
  const [queueIndex, setQueueIndex] = useState(0);
  const [draftStylistId, setDraftStylistId] = useState<string | null>(null);
  const [perItemStylist, setPerItemStylist] = useState<Record<string, StylistAssignment>>({});

  const [chainDate, setChainDate] = useState<string | null>(null);
  const [chainTime, setChainTime] = useState<string | null>(null);

  const [details, setDetails] = useState<ClientDetails>(EMPTY_DETAILS);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<Confirmed | null>(null);

  const currentServiceId = selectedServiceIds[queueIndex] ?? null;
  const currentService = useMemo(
    () => services.find((s) => s.id === currentServiceId) ?? null,
    [services, currentServiceId]
  );

  const chainItems = useMemo(
    () =>
      selectedServiceIds.map((id) => ({
        serviceId: id,
        stylistId: perItemStylist[id]?.stylistId ?? "any",
      })),
    [selectedServiceIds, perItemStylist]
  );

  const resolvedItems: ResolvedItem[] = useMemo(() => {
    if (!chainDate || !chainTime) return [];
    let cursor = chainTime;
    return selectedServiceIds.map((id) => {
      const service = services.find((s) => s.id === id)!;
      const assign = perItemStylist[id];
      const startTime = cursor;
      const endTime = addMinutesToTime(cursor, service.durationMinutes);
      cursor = endTime;
      return {
        serviceId: id,
        serviceName: service.name,
        serviceImageUrl: service.imageUrl,
        price: service.price,
        durationMinutes: service.durationMinutes,
        stylistId: assign?.stylistId ?? "any",
        stylistName: assign?.stylistName ?? "Any Available",
        date: chainDate,
        startTime,
        endTime,
      };
    });
  }, [selectedServiceIds, perItemStylist, chainDate, chainTime, services]);

  const canContinue =
    (step === 1 && selectedServiceIds.length > 0) ||
    (step === 2 && !!draftStylistId) ||
    (step === 3 && !!chainDate && !!chainTime) ||
    (step === 4 &&
      resolvedItems.length > 0 &&
      !!details.clientName.trim() &&
      !!details.clientEmail.trim() &&
      !!details.clientPhone.trim());

  const resetForNewBooking = () => {
    setStep(1);
    setSelectedServiceIds([]);
    setQueueIndex(0);
    setDraftStylistId(null);
    setPerItemStylist({});
    setChainDate(null);
    setChainTime(null);
    setDetails(EMPTY_DETAILS);
    setSubmitError(null);
    setResult(null);
  };

  const handleToggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  const handleStartStylistLoop = () => {
    setQueueIndex(0);
    setDraftStylistId(perItemStylist[selectedServiceIds[0]]?.stylistId ?? null);
    setStep(2);
  };

  const handleFinishStylistForItem = () => {
    if (!currentService || !draftStylistId) return;

    const stylist = currentService.stylists.find((s) => s.id === draftStylistId);
    const stylistName =
      draftStylistId === "any" ? "Any Available" : (stylist?.name ?? "Stylist");

    setPerItemStylist((prev) => ({
      ...prev,
      [currentService.id]: { stylistId: draftStylistId, stylistName },
    }));

    const nextIndex = queueIndex + 1;
    if (nextIndex < selectedServiceIds.length) {
      setQueueIndex(nextIndex);
      setDraftStylistId(perItemStylist[selectedServiceIds[nextIndex]]?.stylistId ?? null);
    } else {
      setChainDate(null);
      setChainTime(null);
      setStep(3);
    }
  };

  const handleBackFromStylistLoop = () => {
    if (queueIndex === 0) {
      setStep(1);
      return;
    }
    const prevIndex = queueIndex - 1;
    setQueueIndex(prevIndex);
    setDraftStylistId(perItemStylist[selectedServiceIds[prevIndex]]?.stylistId ?? null);
  };

  const handleSubmit = async (
    paymentMethod: "whatsapp" | "pay_later",
    paymentAmount?: number
  ) => {
    if (resolvedItems.length === 0 || !chainDate || !chainTime) return;
    setSubmitting(true);
    setSubmitError(null);

    const response = await submitBookingCart({
      items: chainItems,
      date: chainDate,
      startTime: chainTime,
      clientName: details.clientName,
      clientEmail: details.clientEmail,
      clientPhone: details.clientPhone,
      notes: details.notes,
      paymentMethod,
      paymentAmount,
    });

    setSubmitting(false);

    if (response.ok) {
      setResult(response);
      setStep(6);
    } else {
      setSubmitError(response.error);
    }
  };

  if (step === 6 && result) {
    return (
      <div className="mx-auto max-w-5xl px-6 py-20 lg:px-10">
        <ConfirmationStep result={result} onBookAnother={resetForNewBooking} />
      </div>
    );
  }

  const queueLabel =
    step === 2 && selectedServiceIds.length > 1
      ? `Stylist ${queueIndex + 1} of ${selectedServiceIds.length}`
      : null;

  return (
    <div className="mx-auto max-w-5xl px-6 py-16 lg:px-10">
      <div className="mb-12">
        <StepIndicator step={step} />
      </div>

      {queueLabel && (
        <p className="mb-6 text-xs tracking-[0.2em] text-off-black/50 uppercase">
          {queueLabel} — {currentService?.name}
        </p>
      )}

      {step === 1 && (
        <ServiceStep
          services={services}
          selectedServiceIds={selectedServiceIds}
          onToggle={handleToggleService}
        />
      )}

      {step === 2 && currentService && (
        <StylistStep
          stylists={currentService.stylists}
          selectedStylistId={draftStylistId}
          onSelect={setDraftStylistId}
        />
      )}

      {step === 3 && (
        <ChainDateTimeStep
          items={chainItems}
          selectedDate={chainDate}
          selectedTime={chainTime}
          onSelectDate={(d) => {
            setChainDate(d);
            setChainTime(null);
          }}
          onSelectTime={setChainTime}
        />
      )}

      {step === 4 && <DetailsStep details={details} onChange={setDetails} />}

      {step === 5 && (
        <PaymentStep items={resolvedItems} submitting={submitting} onSubmit={handleSubmit} />
      )}

      {submitError && <p className="mt-6 text-sm text-red-600">{submitError}</p>}

      {step <= 4 && (
        <div className="mt-12 flex items-center justify-between border-t border-line pt-8">
          <button
            type="button"
            onClick={
              step === 1
                ? undefined
                : step === 2
                  ? handleBackFromStylistLoop
                  : () => setStep((s) => s - 1)
            }
            disabled={step === 1}
            className="text-sm font-medium tracking-wide text-black underline underline-offset-4 disabled:opacity-0"
          >
            Back
          </button>

          <button
            type="button"
            onClick={
              step === 1
                ? handleStartStylistLoop
                : step === 2
                  ? handleFinishStylistForItem
                  : () => setStep((s) => s + 1)
            }
            disabled={!canContinue}
            className="inline-flex items-center justify-center bg-black px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black disabled:cursor-not-allowed disabled:opacity-30"
          >
            {step === 2 && queueIndex + 1 < selectedServiceIds.length
              ? "Next Stylist"
              : "Continue"}
          </button>
        </div>
      )}

      {step === 5 && (
        <div className="mt-8 border-t border-line pt-8">
          <button
            type="button"
            onClick={() => setStep(4)}
            className="text-sm font-medium tracking-wide text-black underline underline-offset-4"
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
}
