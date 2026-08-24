import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { CartDrawer } from "@/app/components/CartDrawer";
import "./globals.css";

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ignesta Natural Hair Salon",
  description:
    "Ignesta Natural Hair Salon — chemical-free natural hair care, protective styling, and clean hair products in Gwagwalada, FCT.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${inter.variable} h-full scroll-smooth antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-black font-sans">
        {children}
        <CartDrawer />
      </body>
    </html>
  );
}
