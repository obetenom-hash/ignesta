export const SALON_NAME = "Ignesta Natural Hair Salon";
export const SALON_ADDRESS =
  "Shop 37, close to ABC Bakery, beside MTN/Airtel Office, opposite Police Barracks, Phase 1, Gwagwalada 902101, Federal Capital Territory";
export const SALON_PHONE = "0901 666 0209";
export const SALON_EMAIL = "ignestanaturalhairsalon@gmail.com";
// wa.me requires the number in international format with no leading zero or symbols.
export const SALON_WHATSAPP_NUMBER = "2349016660209";

// Business hours now live in the database (see lib/business-hours-db.ts) so
// the admin can edit them from the dashboard. This type is kept here since
// it's shared between that module and the slot-calculation logic.
export type DayHours = { open: string; close: string } | null;

// Bank transfer details shown at shop checkout.
export const BANK_DETAILS: { bankName: string; accountName: string; accountNumber: string } | null =
  {
    bankName: "First City Monument Bank (FCMB)",
    accountName: "IGNESTA LTD",
    accountNumber: "2008829226",
  };
