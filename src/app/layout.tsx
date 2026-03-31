import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Apron KYB Onboarding",
  description: "Next.js 14 App Router application simulating the Apron KYB onboarding verification flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,200..800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col font-extrabold bg-[#FDFCFA] text-gray-900" style={{ fontFamily: '"Bricolage Grotesque", sans-serif' }}>{children}</body>
    </html>
  );
}
