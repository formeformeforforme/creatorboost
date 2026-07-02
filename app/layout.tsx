import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CreatorBoost",
  description: "A safe creator discovery and visibility exchange platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}