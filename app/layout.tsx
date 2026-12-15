import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { AtomicGrainMist } from "@/components/ui/AtomicGrainMist";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Healthify — Evidence-Based Biometric & Longevity Intelligence",
  description:
    "Clinical-grade body composition, visceral adiposity, VO2 max estimation, and peer-reviewed wellbeing protocols.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col healthify-ambient-bg text-foreground selection:bg-emerald-500/20 selection:text-emerald-700 dark:selection:text-emerald-300">
        <AtomicGrainMist />
        <div className="relative z-10 flex-1 flex flex-col">{children}</div>
      </body>
    </html>
  );
}
