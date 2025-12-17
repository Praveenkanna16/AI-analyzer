import type { Metadata } from "next";
import { Inter } from "next/font/google"; // Using Inter as requested/preferred
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "InsightAI - Intelligent Data Analytics",
  description: "AI-powered data visualization and insights dashboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
