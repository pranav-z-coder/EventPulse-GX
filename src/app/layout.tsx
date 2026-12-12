import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "EventPulse GX — Unified Event Management System",
  description:
    "Discover upcoming & past events, get instant QR passes with smart waitlists, and manage registrations, check-ins, and live broadcasts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-gx-theme="gx-classic" data-gx-mode="dark">
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
