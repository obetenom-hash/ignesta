import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { logBookingStart } from "@/app/actions/booking";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { BookingWizard } from "@/app/book/BookingWizard";

export const metadata: Metadata = {
  title: "Book an Appointment — Ignesta Natural Hair Salon",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ serviceId?: string }>;
}) {
  const { serviceId } = await searchParams;

  const [services] = await Promise.all([
    prisma.service.findMany({
      include: { stylists: { where: { isActive: true } } },
      orderBy: { name: "asc" },
    }),
    logBookingStart(),
  ]);

  return (
    <>
      <Navbar solid />
      <main className="flex-1 bg-white pt-20">
        <BookingWizard services={services} initialServiceId={serviceId ?? null} />
      </main>
      <Footer />
    </>
  );
}
