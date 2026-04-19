import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ATS Forge | AI-Powered Resume Optimizer",
  description: "Beat the ATS Filter. AI-powered resume rewriting to match exact job descriptions.",
  openGraph: {
    title: "ATS Forge | AI-Powered Resume Optimizer",
    description: "Beat the ATS Filter. AI-powered resume rewriting to match exact job descriptions.",
    url: "https://resume-ai-saas-jade.vercel.app",
    siteName: "ATS Forge",
    images: [
      {
        url: "/opengraph-image.png", // Make sure to drop a 1200x630 image named opengraph-image.png in your app/ or public/ folder!
        width: 1200,
        height: 630,
        alt: "ATS Forge Preview",
      },
    ],
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}