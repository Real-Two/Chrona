import type { Metadata } from "next";
import { Inter, DM_Serif_Display } from "next/font/google"; 
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ 
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["300", "400", "500", "600", "700", "800", "900"]
});

const dmSerif = DM_Serif_Display({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "CHRONA | Magistrate Intelligence Suite",
  description: "Advanced trauma-informed evidence reconstruction for high-fidelity legal narratives.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSerif.variable}`}>
      <body className="bg-[#F8FAFC] text-[#1E293B] min-h-screen antialiased selection:bg-slate-200 selection:text-slate-900 font-sans">
        {children}
        <Toaster position="top-center" richColors theme="light" />
      </body>
    </html>
  );
}
