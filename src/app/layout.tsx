import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "เจริญพร COFFEE",
  description: "เว็บร้านกาแฟ เจริญพร COFFEE"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}

