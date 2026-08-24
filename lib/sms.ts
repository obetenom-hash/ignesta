/** Infobip expects Nigerian numbers as 234XXXXXXXXXX, no leading + or 0. */
function formatNigerianPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+234")) return digits.slice(1);
  if (digits.startsWith("234")) return digits;
  if (digits.startsWith("0") && digits.length === 11) return `234${digits.slice(1)}`;
  return null;
}

export async function sendCustomerSms(input: {
  to: string;
  message: string;
}): Promise<void> {
  const baseUrl = process.env.INFOBIP_BASE_URL;
  const apiKey = process.env.INFOBIP_API_KEY;
  const senderId = process.env.INFOBIP_SENDER_ID;

  if (!baseUrl || !apiKey || !senderId) {
    console.warn(
      "[sms] INFOBIP_BASE_URL/INFOBIP_API_KEY/INFOBIP_SENDER_ID not configured — skipping SMS send."
    );
    return;
  }

  const to = formatNigerianPhone(input.to);
  if (!to) {
    console.warn(`[sms] Could not parse phone number "${input.to}" — skipping SMS send.`);
    return;
  }

  try {
    const res = await fetch(`https://${baseUrl}/sms/2/text/advanced`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `App ${apiKey}`,
      },
      body: JSON.stringify({
        messages: [
          {
            destinations: [{ to }],
            from: senderId,
            text: input.message,
          },
        ],
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("[sms] Infobip request failed:", res.status, text);
    }
  } catch (error) {
    console.error("[sms] Failed to send SMS:", error);
  }
}
