import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import NavSidebar from "@/components/NavSidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Shipment Tracker",
  description: "Track shipment status by Master B/L number",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {/* Top header */}
        <header className="bg-brand-900 text-white shadow-md sticky top-0 z-40">
          <div className="max-w-screen-xl mx-auto px-6 py-4 flex items-center gap-3">
            <svg
              className="w-7 h-7 text-brand-100"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.8}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7"
              />
            </svg>
            <span className="text-lg font-semibold tracking-wide">
              Shipment Tracker
            </span>
          </div>
        </header>

        {/* Two-column body */}
        <div className="max-w-screen-xl mx-auto px-6 py-8 flex gap-6 items-start">
          {/* Left sidebar */}
          <NavSidebar />

          {/* Main content */}
          <main className="flex-1 min-w-0">
            {children}
          </main>
        </div>

        <footer className="text-center text-xs text-slate-400 py-6">
          Internal use only &mdash; data is fetched in real time
        </footer>
      </body>
    </html>
  );
}
