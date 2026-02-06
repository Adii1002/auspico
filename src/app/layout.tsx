import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";

export const metadata: Metadata = {
  title: "Digital Cafe Platform",
  description: "Premium multi-tenant QR menu platform for cafes",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body className="antialiased">
          <div className="min-h-screen bg-white">
            {children}
          </div>
        </body>
      </html>
    </ClerkProvider>
  );
}
