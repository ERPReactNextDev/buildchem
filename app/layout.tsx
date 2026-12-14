import React from "react";
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Toaster } from "react-hot-toast";
import "./globals.css";

import { FloatingMenu } from "@/components/floating-menu";
import { CartProvider } from "@/lib/cart-context";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const interTight = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-inter-tight",
});

export const metadata: Metadata = {
  title: "Buildchem Solutions Inc. | Concrete Made Better",
  description:
    "A leading provider of construction chemicals and building materials solutions.",
  generator: "v0.app",
  icons: {
    icon: "/images/buildchem-logo-favicon.png",
    apple: "/images/buildchem-logo-favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${interTight.variable} font-sans antialiased`}
      >
        <CartProvider>
          {children}
          <FloatingMenu />
          <Toaster />
          <Analytics />
        </CartProvider>
      </body>
    </html>
  );
}
