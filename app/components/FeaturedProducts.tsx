import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";

type ProductCard = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  imageUrl: string;
};

export function FeaturedProducts({ products }: { products: ProductCard[] }) {
  return (
    <section className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
              The Shop
            </span>
            <h2 className="mt-4 font-serif text-3xl text-black sm:text-4xl">
              Featured Products
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-sm font-medium tracking-wide text-black underline underline-offset-4"
          >
            Shop All Products
          </Link>
        </div>

        <div className="mt-14 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 sm:grid sm:grid-cols-3 sm:overflow-visible sm:pb-0">
          {products.map((product) => (
            <Link
              key={product.id}
              href={`/shop/${product.slug}`}
              className="group w-[80vw] flex-shrink-0 snap-start sm:w-auto"
            >
              <div className="relative aspect-square w-full overflow-hidden bg-mist">
                <Image
                  src={product.imageUrl}
                  alt={product.name}
                  fill
                  sizes="(min-width: 640px) 33vw, 80vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="mt-4">
                <h3 className="font-serif text-lg text-black">{product.name}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-off-black/70">
                  {product.description}
                </p>
                <span className="mt-2 block text-sm font-medium text-black">
                  {formatPrice(product.price)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
