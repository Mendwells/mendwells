import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "Mendwell",
  description: "Repair shop management system",
};

// Placeholder root layout so `next build` works in CI. Replace with the real shell (owner: SaBo4K).
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
