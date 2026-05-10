import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://ai-spend-audit.vercel.app'),
  title: "AI Spend Audit — Find out if you're overpaying for AI tools",
  description:
    "Free AI spend audit for startups. Enter your AI tool subscriptions and get personalized recommendations to cut costs without sacrificing productivity.",
  openGraph: {
    title: "AI Spend Audit — Stop Overpaying for AI Tools",
    description:
      "Free audit for startups. We analyze your AI tool spend and find savings in minutes.",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "AI Spend Audit — Stop Overpaying for AI Tools",
    description: "Free audit. See exactly where you're overspending on AI.",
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
      className={`${GeistSans.variable} ${GeistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
        {children}
      </body>
    </html>
  );
}
