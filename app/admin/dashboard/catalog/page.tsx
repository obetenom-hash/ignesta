import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { CatalogManager } from "@/app/admin/dashboard/catalog/CatalogManager";

export const metadata: Metadata = { title: "Services & Products — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminCatalogPage() {
  const [services, products] = await Promise.all([
    prisma.service.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">
        Services &amp; Products
      </h1>
      <CatalogManager services={services} products={products} />
    </div>
  );
}
