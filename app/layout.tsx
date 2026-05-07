import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "StackAudit - AI Spend Audit Tool",
  description: "AI spend optimization platform for startups that audits subscriptions, API usage, and infrastructure costs using deterministic pricing logic and personalized optimization insights.",
  metadataBase: new URL("https://your-vercel-url.vercel.app"),
  openGraph: {
    title: "StackAudit - AI Spend Audit Tool",
    description: "StackAudit helps startups reduce unnecessary AI spending through transparent audits, plan optimization, and infrastructure credit recommendations powered by Credex.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "StackAudit - AI Spend Audit Tool",
    description: "StackAudit helps startups reduce unnecessary AI spending through transparent audits, plan optimization, and infrastructure credit recommendations powered by Credex.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full bg-black text-white">
        {/* Background gradient effects */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl opacity-30" />
          <div className="absolute top-1/2 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl opacity-30" />
          <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-indigo-600/5 rounded-full blur-3xl opacity-20" />
        </div>
        
        <div className="relative z-0 flex flex-col min-h-full">
          <Header />
          <main className="flex-1 pt-16">
            {children}
          </main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
