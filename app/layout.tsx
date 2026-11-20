import type { Metadata } from "next";
import { Suspense } from "react";
import "./compiled.css";
import ReduxProvider from "../redux/ReduxProvider";

export const metadata: Metadata = {
  title: "VYQEN | Executive Admin Atelier",
  description:
    "Management console for Vyqen products, categories, customer orders, and customer inquiries.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased dark" suppressHydrationWarning>
      <body className="min-h-full flex flex-col warm-mesh text-stone-100 selection:bg-orange-500 selection:text-white" suppressHydrationWarning>
        <Suspense fallback={null}>
          <ReduxProvider>{children}</ReduxProvider>
        </Suspense>
      </body>
    </html>
  );
}
