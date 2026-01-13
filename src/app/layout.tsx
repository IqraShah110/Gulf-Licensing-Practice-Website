import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Navbar from "@/components/Navbar";
import ConditionalFooter from "@/components/ConditionalFooter";
import { ClerkProvider } from "@clerk/nextjs";
import { ExamStatsProvider } from "@/contexts/ExamStatsContext";
import { Analytics } from "@vercel/analytics/next"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gulf Medical License Exam Preparation",
  description: "Practice 5000+ MCQs for Gulf Medical License exams based on past papers. Exam-wise, subject-wise practice and mock tests for medical professionals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
        >
          {/* Google Analytics */}
          <Script
            src="https://www.googletagmanager.com/gtag/js?id=G-317T27HD05"
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-317T27HD05');
            `}
          </Script>
          
          {/* Iubenda Cookie Solution */}
          <Script id="iubenda-config" strategy="afterInteractive">
            {`
              var _iub = _iub || [];
              _iub.csConfiguration = {"siteId":4381220,"cookiePolicyId":63321227,"lang":"en","storage":{"useSiteId":true}};
            `}
          </Script>
          <Script
            src="https://cs.iubenda.com/autoblocking/4381220.js"
            strategy="afterInteractive"
          />
          <Script
            src="https://cdn.iubenda.com/cs/gpp/stub.js"
            strategy="afterInteractive"
          />
          <Script
            src="https://cdn.iubenda.com/cs/iubenda_cs.js"
            strategy="afterInteractive"
          />
          
          <Navbar />
          <ExamStatsProvider>
            <main className="flex-grow pt-16">
              {children}
            </main>
          </ExamStatsProvider>
          <ConditionalFooter />
          <Analytics />
        </body>
      </html>
    </ClerkProvider>
  );
}
