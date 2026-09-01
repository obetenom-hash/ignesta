import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/format";
import { Navbar } from "@/app/components/Navbar";
import { Footer } from "@/app/components/Footer";
import { AddToBagForm } from "@/app/shop/[slug]/AddToBagForm";

export const revalidate = 0;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });
  if (!product) return { title: "Product Not Found — Ignesta" };
  return {
    title: `${product.name} — Ignesta Natural Hair Salon`,
    description: product.description,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug } });

  if (!product) notFound();

  const ingredientList = product.ingredients
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      <Navbar solid />
      <main className="flex-1 bg-white pt-32 pb-24">
        <div className="mx-auto max-w-6xl px-6 lg:px-10">
          <Link
            href="/shop"
            className="text-xs tracking-wide text-off-black/50 uppercase hover:text-black"
          >
            &larr; Back to Shop
          </Link>

          <div className="mt-8 grid grid-cols-1 gap-14 lg:grid-cols-2">
            <div className="relative aspect-square w-full overflow-hidden bg-mist">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 45vw, 90vw"
                className="object-cover"
                priority
              />
            </div>

            <div>
              <span className="text-xs tracking-[0.25em] text-off-black/45 uppercase">
                {product.category}
              </span>
              <h1 className="mt-3 font-serif text-3xl text-black sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-4 text-lg text-black">{formatPrice(product.price)}</p>
              <p className="mt-6 leading-relaxed text-off-black/75">
                {product.description}
              </p>

              <AddToBagForm
                product={{
                  id: product.id,
                  name: product.name,
                  slug: product.slug,
                  price: product.price,
                  imageUrl: product.imageUrl,
                  stock: product.stock,
                }}
              />

              <div className="mt-12 space-y-8 border-t border-line pt-8">
                <div>
                  <h2 className="text-xs tracking-[0.2em] text-black uppercase">
                    Ingredients
                  </h2>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {ingredientList.map((ingredient) => (
                      <li
                        key={ingredient}
                        className="bg-mist px-3 py-1.5 text-xs text-off-black/80"
                      >
                        {ingredient}
                      </li>
                    ))}
                  </ul>
                </div>

                {product.usageDirections && (
                  <div>
                    <h2 className="text-xs tracking-[0.2em] text-black uppercase">
                      Usage Directions
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-off-black/75">
                      {product.usageDirections}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
