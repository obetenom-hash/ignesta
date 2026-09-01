import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { ShopGrid } from "@/app/shop/ShopGrid";

export const metadata: Metadata = {
  title: "Shop — Ignesta Natural Hair Salon",
  description: "Chemical-free hair care products from Ignesta Natural Hair Salon.",
};

// Product list / stock changes from the admin dashboard must show immediately,
// and this avoids needing a database connection during `next build`.
export const revalidate = 0;

export default async function ShopPage() {
  const products = await prisma.product.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      price: true,
      stock: true,
      category: true,
      imageUrl: true,
    },
    orderBy: { name: "asc" },
  });

  await prisma.analyticsEvent.create({
    data: { eventType: "SHOP_VIEW", path: "/shop" },
  });

  return (
    <>
      <Navbar solid />
      <main className="flex-1 bg-white pt-32 pb-24">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="max-w-2xl">
            <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
              The Shop
            </span>
            <h1 className="mt-4 font-serif text-3xl text-black sm:text-4xl">
              Hair Care, Made Honest
            </h1>
            <p className="mt-3 text-sm text-off-black/60">
              Clean, chemical-free formulas for natural hair — crafted to
              complement your salon visit.
            </p>
          </div>

          <div className="mt-12">
            <ShopGrid products={products} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
