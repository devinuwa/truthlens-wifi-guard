import type { Metadata, Viewport } from "next";
import Nav from "@/components/Nav";
import ServiceWorkerRegister from "@/components/ServiceWorkerRegister";
import "./globals.css";

export const metadata: Metadata = {
  title: "TruthLens Wi-Fi Guard",
  description:
    "Check whether the Wi-Fi network you joined looks safe, and learn why.",
  applicationName: "TruthLens Wi-Fi Guard",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Wi-Fi Guard",
  },
};

export const viewport: Viewport = {
  themeColor: "#0e7c61",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Nav />
        <main className="mx-auto w-full max-w-2xl px-4 pb-16 pt-6">
          {children}
        </main>
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
