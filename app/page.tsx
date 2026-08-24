import { prisma } from "@/lib/prisma";
import { getHoursDisplay } from "@/lib/business-hours-db";
import { Navbar } from "@/app/components/Navbar";
import { Hero } from "@/app/components/Hero";
import { About } from "@/app/components/About";
import { Services } from "@/app/components/Services";
import { FeaturedProducts } from "@/app/components/FeaturedProducts";
import { Lookbook } from "@/app/components/Lookbook";
import { Testimonials } from "@/app/components/Testimonials";
import { Contact } from "@/app/components/Contact";
import { Footer } from "@/app/components/Footer";

export const revalidate = 0;

export default async function Home() {
  const [services, products, reviews, hours] = await Promise.all([
    prisma.service.findMany({
      where: { isFeatured: true },
      take: 4,
      orderBy: { name: "asc" },
    }),
    prisma.product.findMany({
      where: { isFeatured: true },
      take: 3,
      orderBy: { name: "asc" },
    }),
    prisma.review.findMany({
      where: { isFeatured: true },
      orderBy: { createdAt: "desc" },
    }),
    getHoursDisplay(),
    prisma.analyticsEvent.create({
      data: { eventType: "PAGE_VIEW", path: "/" },
    }),
  ]);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <About />
        <Services services={services} />
        <FeaturedProducts products={products} />
        <Lookbook />
        <Testimonials reviews={reviews} />
        <Contact hours={hours} />
      </main>
      <Footer />
    </>
  );
}
