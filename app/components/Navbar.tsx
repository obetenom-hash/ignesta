"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { cartItemCount, useCartStore } from "@/lib/cart-store";

const NAV_LINKS = [
  { href: "#about", label: "About" },
  { href: "#services", label: "Services" },
  { href: "#gallery", label: "Gallery" },
  { href: "#reviews", label: "Reviews" },
  { href: "#contact", label: "Contact" },
];

export function Navbar({ solid = false }: { solid?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const itemCount = useCartStore((s) => cartItemCount(s.items));
  const openCart = useCartStore((s) => s.openCart);

  useEffect(() => {
    if (solid) return;
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [solid]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        solid || scrolled || menuOpen
          ? "bg-black/95 backdrop-blur border-b border-white/10"
          : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <Link href="/" className="flex items-center gap-3" onClick={closeMenu}>
          <span className="relative h-9 w-9 overflow-hidden rounded-full ring-1 ring-white/30">
            <Image
              src="/media/ignesta-logo.jpeg"
              alt="Ignesta Natural Hair Salon logo"
              fill
              sizes="36px"
              className="object-cover"
              priority
            />
          </span>
          <span className="font-serif text-lg tracking-[0.15em] text-white uppercase">
            Ignesta
          </span>
        </Link>

        <nav className="hidden items-center gap-9 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              className="text-sm tracking-wide text-white/80 transition-colors hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/shop"
            className="text-sm tracking-wide text-white/80 transition-colors hover:text-white"
          >
            Shop
          </Link>
        </nav>

        <div className="flex items-center gap-5">
          <button
            type="button"
            onClick={openCart}
            aria-label="Open cart"
            className="relative text-white"
          >
            <ShoppingBag size={22} />
            {itemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white text-[10px] font-medium text-black">
                {itemCount}
              </span>
            )}
          </button>

          <div className="hidden lg:block">
            <Link
              href="/book"
              className="inline-flex items-center bg-white px-6 py-2.5 text-sm font-medium tracking-wide text-black transition-colors hover:bg-mist"
            >
              Book Now
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="text-white lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="flex flex-col gap-1 border-t border-white/10 bg-black px-6 py-6 lg:hidden">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={closeMenu}
              className="py-3 text-base tracking-wide text-white/85 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <Link
            href="/shop"
            onClick={closeMenu}
            className="py-3 text-base tracking-wide text-white/85 hover:text-white"
          >
            Shop
          </Link>
          <Link
            href="/book"
            onClick={closeMenu}
            className="mt-3 inline-flex items-center justify-center bg-white px-6 py-3 text-sm font-medium tracking-wide text-black"
          >
            Book Now
          </Link>
        </div>
      )}
    </header>
  );
}
