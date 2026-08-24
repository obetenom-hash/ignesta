import type { Metadata } from "next";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { CheckoutClient } from "@/app/checkout/CheckoutClient";

export const metadata: Metadata = {
  title: "Checkout — Ignesta Natural Hair Salon",
};

export default function CheckoutPage() {
  return (
    <>
      <Navbar solid />
      <main className="flex-1 bg-white pt-20">
        <CheckoutClient />
      </main>
      <Footer />
    </>
  );
}
