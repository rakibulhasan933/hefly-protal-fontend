"use client";

import Link from "next/link";
import { Archivo } from "next/font/google";
import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-sans",
});

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="min-h-screen bg-[#cde3fe] font-sans text-black antialiased">
        <main className="mx-auto flex min-h-screen max-w-xl items-center px-4 py-12">
          <div className="w-full space-y-4 rounded-2xl border border-black/15 bg-white p-6 text-center shadow-[0_6px_20px_-8px_rgba(0,0,0,0.10)] ring-1 ring-inset ring-white sm:p-8">
            <div className="mx-auto inline-flex size-12 items-center justify-center rounded-xl border border-black/15 bg-[#cde3fe]/60">
              <AlertTriangle className="size-6 text-black" strokeWidth={1.8} />
            </div>
            <h1 className="text-xl font-black uppercase tracking-tight text-black sm:text-2xl">
              Something went wrong
            </h1>
            <p className="text-sm text-neutral-600">
              We hit an unexpected issue loading Hefly. Please try again.
            </p>
            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={reset}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border-[1.5px] border-black bg-black px-6 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-white hover:text-black"
              >
                <RefreshCw className="size-4" strokeWidth={1.9} />
                <span>Try Again</span>
              </button>
              <Link
                href="/"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-black/20 bg-white px-6 text-xs font-bold uppercase tracking-wider text-black transition-colors hover:border-black"
              >
                <Home className="size-4" strokeWidth={1.9} />
                <span>Back to Home</span>
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
