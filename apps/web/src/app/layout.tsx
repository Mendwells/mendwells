import type { ReactNode } from "react";
import "./globals.css";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

export const metadata = {
  title: "Mendwell",
  description: "Repair shop management system",
};

// Placeholder root layout so `next build` works in CI. Replace with the real shell (owner: SaBo4K).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th" className={cn("font-sans", geist.variable)}>
      <body>{children}</body>
    </html>
  );
}
